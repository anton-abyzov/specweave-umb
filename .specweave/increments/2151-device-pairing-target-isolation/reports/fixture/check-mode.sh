#!/bin/bash
# Extract only the pinned test and its three public resources in a private folder.
set -euo pipefail
ref=444dc80b60e4bd426e9f6c44bcba3827f206cab2
cd repositories/anton-abyzov/specwithcode
work=$(mktemp -d "${TMPDIR:-/tmp}/mode-check.XXXXXX")
mkdir "$work/home"
h=apps/desktop/resources/linux/update-helper
git archive "$ref" scripts/linux-update-helper.test.ts "$h" apps/desktop/resources/linux/com.specwithcode.studio.update.policy apps/desktop/resources/linux/update-key.gpg | (umask 022; tar -xf - -C "$work")
test "$(git hash-object "$work/$h")" = "$(git rev-parse "$ref:$h")"
printf '%s\n' "$ref"
stat -f 'Mode inside the private fixture %Lp' "$work/$h"
node --input-type=module -e 'import {fileURLToPath} from "node:url"; console.log("export default "+JSON.stringify({resolve:{alias:{"vite-plus/test":fileURLToPath(import.meta.resolve("vite-plus/test"))}}}))' > "$work/vite.config.mjs"
export PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never
HOME="$work/home" STUDIO_HOME="$work/home/studio" node node_modules/vite-plus/bin/vp test run --root "$work" --config "$work/vite.config.mjs" scripts/linux-update-helper.test.ts -t "ships the helper as an executable" 2>&1 |
  perl -pe 's/\e\[[\d;]*m//g' | grep -E '^ *(Test Files |Tests |Duration )'
