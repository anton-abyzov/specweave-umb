#!/bin/bash
# Run in the umbrella worktree. Preserve only counts, outcomes and Git commit identities.
set -euo pipefail
app="$PWD/repositories/anton-abyzov/specwithcode"
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/../evidence"
mkdir -p "$out"
work=$(mktemp -d "${TMPDIR:-/tmp}/pairing-checks.XXXXXX")
mkdir -p "$work"/{android,web,server,studio}
export PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never
export GRADLE_USER_HOME="${GRADLE_USER_HOME:-$HOME/.gradle}"
export ANDROID_HOME="${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"
export STUDIO_TEST_CHROMIUM="${STUDIO_TEST_CHROMIUM:-$(find "$HOME/Library/Caches/ms-playwright" -type f -name chrome-headless-shell | sort | tail -1)}"
cd "$app"
export STUDIO_HOME="$work/studio"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
{
  git rev-parse HEAD
  node --version
  echo 'Server trust, approval and authorization'
  HOME="$work/server" node node_modules/vite-plus/bin/vp test run ConnectDeviceTrust.test.ts deviceApprover.fleetManager.test.ts connectDevicesHttp.test.ts deviceApproval.test.ts 2>&1 |
    perl -pe 's/\e\[[\d;]*m//g' | grep -E '^ *(Test Files|Tests |Duration )'
  echo 'Web devices, local routing and machine actions'
  HOME="$work/web" node node_modules/vite-plus/bin/vp test run apps/web/src/components/devices/ apps/web/src/connection/desktopLocal.test.ts apps/web/src/components/settings/machineAction.test.ts apps/web/src/components/settings/MachinesSettings.test.tsx 2>&1 |
    perl -pe 's/\e\[[\d;]*m//g' | grep -E '^ *(Test Files|Tests |Duration )'
  echo 'Android transport JVM, synthetic servers only'
  (
    cd apps/android
    HOME="$work/android" ./gradlew --offline --no-daemon :transport:test --tests '*ConnectDevicesTest*' --rerun-tasks 2>&1 | grep -E '^BUILD (SUCCESSFUL|FAILED)'
    python3 - <<'PY'
import xml.etree.ElementTree as xml
from pathlib import Path
p = Path("transport/build/test-results/test/TEST-com.specwithcode.transport.ConnectDevicesTest.xml")
doc = xml.parse(p)
root = doc.getroot()
print({key:root.attrib[key] for key in ("tests","skipped","failures","errors")})
assert any(t.get("name")=="approvalOnTheNextTicketConnectsOnceWithoutAManualReconnect" for t in root.findall("testcase"))
assert root.get("failures")==root.get("errors")==root.get("skipped")=="0"
PY
  )
} | tee "$out/focused.txt"
HOME="$work/web" node "$here/verify.mjs" both
HOME="$work/web" node "$here/preview.mjs"
