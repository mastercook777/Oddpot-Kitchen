"""Rebuild ART39 trial audio locally from frozen WAVs into an isolated folder.

This script never connects to a generator, edits a source, or writes game files.
Use numpy, soundfile and imageio-ffmpeg. Run with --verify to compare MP3 bytes.
"""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess

from imageio_ffmpeg import get_ffmpeg_exe
import numpy as np
import soundfile as sf


ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / '.playtest' / 'art39'
RATE = 48000
# Match recordings by content. Original download names and continuation files stay private.
SOURCES = {
    'theme': 'ea6ac1d33b3c1d458662690b94878674beff1bed009e09df17b0f2a78db64434',
    'day': 'b1b282d224c5b54d27ed712ff0638d3d84b7a8eb4e218f33c50b258fc988ade0',
    'kett': 'b8a71d087ccc024dc02b6ada8c2882f76996397e187b2303f06d85d5e6338e60',
}
CUES = [
    ('kitchen-alone', 'theme', 0, 30), ('kitchen-together', 'theme', 30, 60),
    ('forest', 'day', 0, 32), ('supper', 'day', 32, 61.9)
]
# In and out in seconds on the original take, then target RMS in dBFS.
LINES = [
    ('dawn', .29, 3.86, -19), ('book', 4.27, 8.33, -19),
    ('smile', 8.86, 12.27, -19), ('open', 12.88, 15.82, -19),
    ('mistake', 20.48, 22.34, -19), ('invite', 22.81, 28.67, -19),
    ('give', 35.74, 40.97, -19), ('musing', 8.91, 9.81, -23),
    ('breath', 23.54, 23.93, -27), ('laugh', 22.84, 23.82, -23)
]


def excerpt(audio, start, end, level, fade_in=.018, fade_out=.045):
    if not 0 <= start < end <= len(audio) / RATE:
        raise ValueError('Cut is outside the recording')
    x = audio[round(start * RATE):round(end * RATE)].copy()
    rms = np.mean(x ** 2) ** .5
    if not np.isfinite(rms) or rms < 1e-6:
        raise ValueError('Empty or invalid recording')
    x *= min(.87 / np.max(abs(x)), 10 ** (level / 20) / rms)
    for step, seconds in [(1, fade_in), (-1, fade_out)]:
        fade = np.linspace(0, 1, round(seconds * RATE))
        x[::step][:len(fade)] *= fade if x.ndim == 1 else fade[:, None]
    return x


def export(dest, name, audio, verify):
    wav, mp3 = dest / (name + '.wav'), dest / (name + '.mp3')
    sf.write(wav, audio, RATE)
    mono = audio.ndim == 1
    subprocess.run([
        get_ffmpeg_exe(), '-loglevel', 'error', '-n', '-i', str(wav),
        '-map_metadata', '-1', '-ar', '24000' if mono else '44100',
        '-codec:a', 'libmp3lame', '-b:a', '80k' if mono else '112k', str(mp3)
    ], check=True)
    decoded, rate = sf.read(mp3)
    if abs(len(decoded) / rate - len(audio) / RATE) > .06:
        raise ValueError('Length changed in ' + name)
    approved = ROOT / 'assets/audio' / mp3.name
    if verify and mp3.read_bytes() != approved.read_bytes():
        raise ValueError(name + ' differs from the runtime file. Check source cuts and encoder version.')
    print(name, mp3.stat().st_size)


def main():
    from tempfile import mkdtemp
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify', action='store_true')
    parser.add_argument('--archive-only-take', action='store_true',
                        help='Also reconstruct the rejected ART39 take for local comparison only')
    args = parser.parse_args()
    wavs = {hashlib.sha256(p.read_bytes()).hexdigest(): p for p in (WORK / 'audio').glob('*.wav')}
    tracks = {}
    for key, digest in SOURCES.items():
        if key == 'kett' and not args.archive_only_take:
            continue
        if digest not in wavs:
            raise FileNotFoundError('Missing local WAV for ' + key)
        tracks[key], rate = sf.read(wavs[digest])
        if rate != RATE or tracks[key].ndim != 2:
            raise ValueError('Expected 48 kHz stereo ' + key)
    dest = Path(mkdtemp(prefix='mix-', dir=WORK))
    print(dest)
    for name, key, start, end in CUES:
        export(dest, name, excerpt(tracks[key], start, end, -20, .007, .25), args.verify)
    if not args.archive_only_take:
        return
    voice = tracks['kett'].mean(axis=1)
    offsets, clips = {}, []
    for name, start, end, level in LINES:
        clips.append(np.zeros(round(.08 * RATE)))
        offsets[name] = [round(sum(map(len, clips)) / RATE, 3), round(end - start, 3)]
        clips.append(excerpt(voice, start, end, level))
    export(dest, 'rejected-art39', np.concatenate(clips), False)
    if args.verify and (dest / 'rejected-art39.mp3').read_bytes() != (WORK / 'retired/kett-zh.mp3').read_bytes():
        raise ValueError('Archived ART39 take differs')
    (dest / 'timings.json').write_text(json.dumps(offsets, indent=2), encoding='utf-8')


if __name__ == '__main__':
    main()
