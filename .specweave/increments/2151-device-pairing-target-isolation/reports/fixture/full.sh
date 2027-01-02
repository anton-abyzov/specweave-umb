#!/bin/bash
# From the umbrella root, pass an empty scratch folder and the absolute app path.
set -euo pipefail
scratch=$1
sourceRepo=$2
ref=444dc80b60e4bd426e9f6c44bcba3827f206cab2
mkdir -p "$scratch/checks-home"
if [ "${3:-}" != inside ]; then
  self=$(cd "$(dirname "$0")" && pwd)/$(basename "$0")
  # The installed shell launcher starts with an empty environment. When the
  # copy is queued, use that same CLI entry inside the gate, so it inherits
  # its own lock. Never take over a different job's copy or change the lock.
  launcher=$(command -v persi)
  entry=$(sed -nE 's|^.* (/[^ ]+/bin\.mjs) "\$@"$|\1|p' "$launcher" | tail -1)
  if [ -n "$entry" ] && [ -f "$entry" ]; then
    checkout=$(persi checks run --label "2151 prepare checks copy" -- node "$entry" checks copy "$sourceRepo" --ref "$ref")
  else
    checkout=$(persi checks copy "$sourceRepo" --ref "$ref")
  fi
  cd "$checkout"
  exec persi checks run --label "2151 pairing builds and suites" --expect-ref "$ref" -- bash "$self" "$scratch" "$sourceRepo" inside
fi
test -n "${STUDIO_HEAVY_CHECKS_LOCK_ID:-}"
test "$(git rev-parse HEAD)" = "$ref"
test "$PWD" != "$sourceRepo"
echo "Verifying $ref"
export HOME="$scratch/checks-home" STUDIO_HOME="$scratch/checks-home/studio"
export PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never VITEST_MAX_WORKERS=4 PR_GATE_TIMEOUT=2700
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
set +e
(cd apps/web && node ../../node_modules/vite-plus/bin/vp build) 2>&1 | tail -7
web=$?
echo "Web build exit $web"
node apps/server/scripts/cli.ts build 2>&1 | tail -8
build=$?
echo "Server build exit $build"
npm run verify:pr -- --jobs 1 --no-server --out "$scratch/pr" --keep-going 2>&1 | perl -pe 's/\e\[[\d;]*m//g' | tail -35
pr=$?
echo "PR gate exit $pr"
npm run test:server:sharded -- --shards 6 --out "$scratch/server" 2>&1 | tail -24
sv=$?
echo "Server gate exit $sv"
exit $((pr || sv || web || build))
