#!/usr/bin/env bash
# Install the CI toolchain; missing native optional modules must fail here, not in browser tests.
set -euo pipefail
install_args=(--no-save --package-lock=false --include=optional --no-audit --no-fund)
npm install "${install_args[@]}" "$@"
if ! node -e "require('rollup')"; then
  platform="$(node -p 'process.platform + "-" + process.arch')"
  if [[ "$platform" != linux-x64 ]]; then
    echo "Rollup native recovery is defined only for the Linux x64 CI runners; refusing an unknown platform." >&2
    exit 1
  fi
  version="$(node -p "require('./node_modules/rollup/package.json').version")"
  [[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || exit 1
  echo "Explicitly installing the matching Rollup Linux native package: $version"
  npm install "${install_args[@]}" "$@" "@rollup/rollup-linux-x64-gnu@$version"
fi
node -e "require('rollup'); console.log('Rollup native import verified; version', require('./node_modules/rollup/package.json').version)"
node node_modules/vite/bin/vite.js --version
