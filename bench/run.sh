#!/usr/bin/env bash
set -euo pipefail
cd "bench/$1"
case "$1" in
 go)
   go version
   export GOCACHE="$(mktemp -d)"
   trap 'rm -rf "$GOCACHE"' EXIT
   go test -count=1 -v ./...
   ;;
 python)
   python3 --version
   python3 -m venv .venv
   .venv/bin/python -m pip install --disable-pip-version-check --no-cache-dir -r requirements.txt
   .venv/bin/python -m pytest -v --junitxml=reports/junit.xml
   ;;
 typescript)
   node --version
   npm ci --ignore-scripts --no-audit --no-fund
   node_modules/.bin/tsc --strict --target es2020 --outDir dist archive.ts
   node dist/archive.js
   ;;
 *) exit 2 ;;
esac
