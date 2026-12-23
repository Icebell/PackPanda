#!/usr/bin/env bash
# Gibt die nächste Version (X.Y.Z) aus, ausgehend vom höchsten Git-Tag vX.Y.Z.
# Aufruf: scripts/next-version.sh [patch|minor|major]
set -euo pipefail

bump="${1:-patch}"
latest="$(git tag --list | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1 || true)"

if [[ -z "$latest" ]]; then
  echo "1.0.0"
  exit 0
fi

IFS=. read -r major minor patch <<< "${latest#v}"
case "$bump" in
  major) echo "$((major + 1)).0.0" ;;
  minor) echo "$major.$((minor + 1)).0" ;;
  patch) echo "$major.$minor.$((patch + 1))" ;;
  *) echo "Unbekannter Versionssprung: $bump" >&2; exit 1 ;;
esac
