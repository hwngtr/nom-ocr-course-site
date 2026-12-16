#!/usr/bin/env bash
# DESIGN.md rule: page chrome carries no builder credits or stack provenance.
set -u
cd "$(dirname "$0")/.."
if grep -n "built with" src/site.ts src/view.ts; then
  echo "FAIL: builder credit text in page chrome (src/site.ts / src/view.ts)"
  exit 1
fi
echo "chrome text clean"
