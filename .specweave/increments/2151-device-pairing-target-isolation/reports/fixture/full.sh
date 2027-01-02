#!/bin/bash
set -eu
scratch=$1
sourceRepo=$2
ref=444dc80b60e4bd426e9f6c44bcba3827f206cab2
checkout=$(persi checks copy "$sourceRepo" --ref "$ref")
cd "$checkout"
test "$(git rev-parse HEAD)" = "$ref"
echo "Verifying $ref"
mkdir -p "$scratch/checks-home"
export PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never VITEST_MAX_WORKERS=4 PR_GATE_TIMEOUT=2700
run_selected() {
  persi checks run --label "2151 $1" --expect-ref "$ref" -- env HOME="$scratch/checks-home" STUDIO_HOME="$scratch/checks-home/studio" GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 "${@:2}"
}
set +e
set -o pipefail
run_selected web-build bash -c 'cd apps/web && node ../../node_modules/vite-plus/bin/vp build' 2>&1 | tail -7
web=$?
echo "Web build exit $web"
run_selected server-build node apps/server/scripts/cli.ts build 2>&1 | tail -8
build=$?
echo "Server build exit $build"
run_selected verify:pr npm run verify:pr -- --jobs 1 --no-server --out "$scratch/pr" --keep-going 2>&1 | perl -pe 's/\e\[[\d;]*m//g' | tail -35
pr=$?
echo "PR gate exit $pr"
run_selected server-tests npm run test:server:sharded -- --shards 6 --out "$scratch/server" 2>&1 | tail -24
sv=$?
echo "Server gate exit $sv"
exit $((pr || sv || web || build))
