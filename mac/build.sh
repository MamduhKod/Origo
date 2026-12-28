#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dest=dist/ORIGO.app/Contents
mkdir -p "$dest/MacOS" "$dest/Resources"
cp mac/Info.plist "$dest/"
cp mac/Origo.icns LICENSE ORIGO.html "$dest/Resources/"
xcrun clang -Os -mmacosx-version-min=13.0 mac/Origo.m -framework AppKit -framework Foundation -framework WebKit -o "$dest/MacOS/ORIGO"
codesign --force --sign - dist/ORIGO.app
codesign --verify --strict dist/ORIGO.app
# Catch invalid framework paths before distributing a bundle.
linked=$(otool -L "$dest/MacOS/ORIGO")
for framework in AppKit Foundation WebKit; do
    case "$framework" in
        WebKit) version=A ;;
        *) version=C ;;
    esac
    expected="/System/Library/Frameworks/$framework.framework/Versions/$version/$framework"
    if ! printf '%s\n' "$linked" | grep -Fq "$expected "; then
        echo "Missing expected framework $expected" >&2
        exit 1
    fi
done
ditto -c -k --keepParent dist/ORIGO.app dist/ORIGO-Mac.zip
