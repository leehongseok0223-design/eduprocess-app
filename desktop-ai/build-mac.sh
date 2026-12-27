#!/bin/bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
source_app="${1:-/Applications/Eduprocess.app}"
dest="${2:-$HOME/Applications/Eduprocess AI Preview.app}"
[[ "$(uname -s)" == Darwin && "$dest" == /*.app && ! -e "$dest" && ! -L "$dest" ]] || {
  echo "Use macOS and a new absolute output path ending in .app" >&2
  exit 1
}
command -v node >/dev/null
codesign --verify --deep --strict "$source_app"
mkdir -p "$(dirname "$dest")"
stage="$(mktemp -d "$(dirname "$dest")/.edu-preview.XXXXXXXX")"
copy="$stage/Eduprocess AI Preview.app"
ditto "$source_app" "$copy"
node "$here/build.cjs" "$source_app/Contents/Resources/app" "$copy/Contents/Resources/app" "${3:-}"
version="$(node -p "require(process.argv[1]).version" "$copy/Contents/Resources/app/package.json")"
for key in CFBundleVersion CFBundleShortVersionString; do
  /usr/libexec/PlistBuddy -c "Set :$key $version" "$copy/Contents/Info.plist"
done
cp "$here/icons/Eduprocess.icns" "$copy/Contents/Resources/Eduprocess.icns"
/usr/libexec/PlistBuddy -c 'Set :CFBundleIconFile Eduprocess.icns' "$copy/Contents/Info.plist"
# Keep embedded frameworks intact. Sign just the modified preview bundle locally.
codesign --force --sign - "$copy"
codesign --verify --deep --strict "$copy"
mv "$copy" "$dest"
rmdir "$stage"
printf '%s\n' "$dest"
