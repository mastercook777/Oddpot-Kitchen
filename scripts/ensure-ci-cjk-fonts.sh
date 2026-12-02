#!/usr/bin/env bash
# Keep CJK browser coverage while avoiding unbounded apt network retries.
set -euo pipefail
installed() {
  [[ "$(dpkg-query -W -f='${Status}' fonts-noto-cjk 2>/dev/null || true)" == "install ok installed" ]]
}
apt_opts=(-o Acquire::Retries=1 -o Acquire::http::Timeout=15 -o Acquire::https::Timeout=15)
if ! installed; then
  if ! sudo timeout --kill-after=10s 90s apt-get "${apt_opts[@]}" install -y fonts-noto-cjk; then
    sudo timeout --kill-after=10s 90s apt-get "${apt_opts[@]}" update
    sudo timeout --kill-after=10s 90s apt-get "${apt_opts[@]}" install -y fonts-noto-cjk
  fi
fi
installed
fc-match 'Noto Sans CJK SC' | grep -i 'Noto'
