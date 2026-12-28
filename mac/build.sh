#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dest=dist/ORIGO.app/Contents
mkdir -p "$dest/MacOS" "$dest/Resources"
cp mac/Info.plist "$dest/"
cp mac/Origo.icns LICENSE ORIGO.html "$dest/Resources/"
xcrun clang -Os -mmacosx-version-min=13.0 mac/Origo.m -framework Cocoa -framework WebKit -o "$dest/MacOS/ORIGO"
codesign --force --sign - dist/ORIGO.app
codesign --verify --strict dist/ORIGO.app
ditto -c -k --keepParent dist/ORIGO.app dist/ORIGO-Mac.zip
