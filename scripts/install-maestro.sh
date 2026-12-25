#!/usr/bin/env bash
# Installs a fixed Maestro version into ~/.maestro after checking the download.
# For a new version change both lines; the checksum is in the release's
# checksums_sha256.txt on https://github.com/mobile-dev-inc/Maestro/releases
set -euo pipefail

VERSION=2.10.0
SHA256=29b675e10cc12080e445e9bfb2e2b4e4dfb9c0f2e30d5884120d258b5e1cd991

target="${MAESTRO_DIR:-$HOME/.maestro}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

curl --fail --location --silent --show-error --output "$tmp/maestro.zip" \
  "https://github.com/mobile-dev-inc/Maestro/releases/download/cli-$VERSION/maestro.zip"
echo "$SHA256  $tmp/maestro.zip" | shasum -a 256 --check --quiet
unzip -q "$tmp/maestro.zip" -d "$tmp"

mkdir -p "$target"
rm -rf "$target/lib" "$target/bin"
cp -R "$tmp/maestro/." "$target"

echo "Maestro $VERSION is installed. If the maestro command isn't found, add it to your shell profile:"
echo "  export PATH=\"\$PATH:$target/bin\""
