#!/bin/sh
# Copy the panel to the phone path. The wall tablet (/) and phones (/phone/) run the same file;
# GitHub Pages can't link one path to the other, so phone/ keeps an exact copy. tests/check.mjs fails if they drift.
set -e
cd "$(dirname "$0")/.."
cp index.html phone/index.html
cp apple-touch-icon.png phone/apple-touch-icon.png
echo "phone/ now matches index.html"
