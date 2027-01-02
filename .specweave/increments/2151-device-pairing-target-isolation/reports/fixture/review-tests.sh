#!/bin/bash
# From the umbrella root. Only allowlisted synthetic case names and totals enter the report.
set -euo pipefail
out="$(cd "$(dirname "$0")"/../evidence && pwd)/review-tests.txt"
work=$(mktemp -d "${TMPDIR:-/tmp}/approval-review.XXXXXX")
cd repositories/anton-abyzov/specwithcode
export PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never HOME="$work" STUDIO_HOME="$work/studio"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
pattern='keeps remote requests quiet|rejects a remote primary|keeps a pending answer visible|reports a refusal after losing focus|reports a lost (local|remote) answer|drops an obsolete prompt'
{
  git rev-parse HEAD
  node node_modules/vite-plus/bin/vp test run ConnectDeviceHosts.test.tsx --reporter=verbose -t "$pattern" 2>&1 |
    perl -pe 's/\e\[[\d;]*m//g' | grep -E '✓|×|^ *(Test Files|Tests )' | sed -E 's,^.* > one active approval surface > ,,'
} | tee "$out"
grep -q '7 passed' "$out"
