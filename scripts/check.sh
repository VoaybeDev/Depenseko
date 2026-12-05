#!/usr/bin/env sh
set -eu
cd "$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
npm test
npm run build
git diff --check
git diff --cached --check
