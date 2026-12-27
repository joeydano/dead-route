#!/usr/bin/env bash
# Optional project-local toolchain. No sudo, rpm installation or shell profile edits.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ $# -gt 1 || ( $# -eq 1 && $1 != --fedora-llvm ) ]]; then
  echo "Usage: bash scripts/setup-tools.sh [--fedora-llvm]" >&2
  exit 1
fi
mkdir -p .tools/downloads
version=0.0.25
case "$(uname -s)-$(uname -m)" in
  Linux-x86_64)
    host=linux-x86_64
    digest=0c5e90877eda2a174500dbe02f37b35b0c5e771a7e60919b3eb42cb517fd7e84 ;;
  Linux-aarch64)
    host=linux-arm64
    digest=68a0dd09f4386ee8a39c4120857e015fc94afa1830ca98341bb7a0fb294b2249 ;;
  Darwin-arm64)
    host=macos-arm64
    digest=d480f13c805a11a829297fd5dcc9cb0cef71fbcbbacae87725dd3edaabdbe566 ;;
  *) echo "Install Blood $version manually and put it on PATH." >&2; exit 1 ;;
esac
if [[ ! -x .tools/blood/blood ]]; then
  file="blood-$version-$host.tar.gz"
  curl -fsSL --retry 2 "https://github.com/anomalyco/blood/releases/download/v$version/$file" -o ".tools/downloads/$file"
  if command -v sha256sum >/dev/null; then
    echo "$digest  .tools/downloads/$file" | sha256sum -c -
  else
    echo "$digest  .tools/downloads/$file" | shasum -a 256 -c -
  fi
  mkdir -p .tools/blood
  tar -xzf ".tools/downloads/$file" -C .tools/blood
fi
installed="$(.tools/blood/blood --version)"
echo "$installed"
if [[ "$installed" != "blood $version" && "$installed" != "blood $version "* ]]; then
  echo "Expected Blood $version in .tools/blood. Move the existing toolchain aside before retrying." >&2
  exit 1
fi
if [[ ${1:-} == --fedora-llvm && ( ! -x .tools/llvm/usr/bin/clang || ! -x .tools/llvm/usr/bin/wasm-ld ) ]]; then
  # Fedora 45 x86_64 with the matching system llvm-libs already present.
  if [[ "$host" != linux-x86_64 || ! -e /etc/fedora-release ]]; then
    echo "--fedora-llvm requires Fedora on x86-64." >&2
    exit 1
  fi
  dir="$(mktemp -d "$PWD/.tools/downloads/llvm.XXXXXXXX")"
  dnf --repo=fedora --repo=updates download --destdir="$dir" \
    clang.x86_64 clang-libs.x86_64 clang-resource-filesystem.x86_64 lld.x86_64 lld-libs.x86_64
  mkdir -p .tools/llvm
  rpmkeys --checksig "$dir"/*.rpm
  (cd .tools/llvm && for file in "$dir"/*.rpm; do rpm2cpio "$file" | cpio -id --quiet; done)
fi
if [[ -d .tools/llvm/usr/bin ]]; then
  export PATH="$PWD/.tools/llvm/usr/bin:$PATH"
  export LD_LIBRARY_PATH="$PWD/.tools/llvm/usr/lib64${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
fi
clang --version
wasm-ld --version
