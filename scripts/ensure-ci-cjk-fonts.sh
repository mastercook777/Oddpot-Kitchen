#!/usr/bin/env bash
# Keep CJK browser coverage while avoiding unbounded apt network retries.
set -euo pipefail
installed() {
  [[ "$(dpkg-query -W -f='${Status}' fonts-noto-cjk 2>/dev/null || true)" == "install ok installed" ]]
}
apt_opts=(-o Acquire::Retries=1 -o Acquire::http::Timeout=15 -o Acquire::https::Timeout=15)
# The EC2 apt mirror can stall on the 61 MB CJK package. Use another
# Ubuntu mirror with the exact package path and SHA256 from apt's signed index.
install_verified_mirror() {
  local version metadata filename checksum tmp base
  version="$(apt-cache policy fonts-noto-cjk | awk '$1=="Candidate:" {print $2}')"
  [[ -n "$version" && "$version" != "(none)" ]] || return 1
  metadata="$(apt-cache show "fonts-noto-cjk=$version" 2>/dev/null)" || return 1
  filename="$(awk '$1=="Filename:"&&!seen {print $2;seen=1}' <<< "$metadata")"
  checksum="$(awk '$1=="SHA256:"&&!seen {print $2;seen=1}' <<< "$metadata")"
  [[ "$filename" == pool/* && "$checksum" =~ ^[[:xdigit:]]{64}$ ]] || return 1
  tmp="$(mktemp -d)"
  for base in https://archive.ubuntu.com/ubuntu https://mirrors.edge.kernel.org/ubuntu; do
    echo "Trying checksum-verified CJK package from $base"
    if timeout --kill-after=5s 100s curl --fail --location --silent --show-error --connect-timeout 10 --max-time 90 "$base/$filename" -o "$tmp/fonts.deb" &&
       printf '%s  %s\n' "$checksum" "$tmp/fonts.deb" | sha256sum -c - &&
       sudo dpkg -i "$tmp/fonts.deb"; then
      rm -rf "$tmp"
      return 0
    fi
  done
  rm -rf "$tmp"
  return 1
}
if ! installed; then
  if ! sudo timeout --kill-after=10s 90s apt-get "${apt_opts[@]}" install -y fonts-noto-cjk; then
    if ! install_verified_mirror; then
      sudo timeout --kill-after=10s 90s apt-get "${apt_opts[@]}" update
      if ! sudo timeout --kill-after=10s 90s apt-get "${apt_opts[@]}" install -y fonts-noto-cjk; then
        install_verified_mirror
      fi
    fi
  fi
fi
installed
fc-match 'Noto Sans CJK SC' | grep -i 'Noto'
