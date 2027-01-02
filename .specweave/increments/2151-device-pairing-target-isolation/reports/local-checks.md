# Local verification on the pre-rebase head

The [runner](fixture/full.sh) acquired the shared gate with `--expect-ref 444dc80b60e4bd426e9f6c44bcba3827f206cab2`. The [progress record](evidence/progress.json) records two direct Git checks of that verification copy. Both matched the requested commit. No suite was interrupted, repointed or restarted after the conflict.

**Finished with exit 1.** Both builds passed. Sixteen of 18 workspace jobs passed, including the web and typecheck gates. The scripts and fleet jobs each had one failure. In the separate server run, shards 2, 3 and 6 failed to launch Chromium. The 6 shards reported 26,893 passing cases and 103 pending, including 32 in the 3 browser files that could not start. All 32 passed separately on this same commit with a browser cache path. Those targeted controls leave the original run red.

[Build and gate output](evidence/local-gates.txt) · [Workspace and shard counts](evidence/local-counts.json) · [Commands](fixture/full.sh)

The workspace gate prints “server passed” even with `--no-server`. The separately executed six-shard command supplies the actual server result. The rebased product PR has its own independent review and CI.

## Linux executable file mode

`scripts/linux-update-helper.test.ts:220` failed as follows.

```text
FAIL  linux-update-helper.test.ts > update polkit action > ships the helper as an executable with a fixed PATH and the pinned key's path
AssertionError: expected 64 to be 73 // Object.is equality
```

The test masks the on-disk mode with octal `0111`. Git stores `apps/desktop/resources/linux/update-helper` as `100755`. The verification copy under a restrictive `077` umask has mode `0700`, giving `0100` (64) instead of `0111` (73). The same blob, `38bfed7fec2a7231ad636249f58a8baeb63ae348`, passed the same assertion when extracted into a private fixture with mode `0755`. The [one selected test passed](evidence/mode-check.txt), with 13 filtered out. Reproduce it from the umbrella root with [this script](fixture/check-mode.sh) using `bash .specweave/increments/2151-device-pairing-target-isolation/reports/fixture/check-mode.sh`. The shared copy and its permissions were untouched.

## Isolated test home

`scripts/studio-fleet/test-state-backup-prune.py:433` launches a helper. This particular test expects the current operating system account home. The gate deliberately uses a new private home. The helper checks those paths for equality at `scripts/studio-fleet/installation_descriptor.py:119`.

```text
FAIL: test_the_helper_entry_point_reports_ready_and_leaves_a_foreign_receipt_alone (__main__.Spawn.test_the_helper_entry_point_reports_ready_and_leaves_a_foreign_receipt_alone)
AssertionError: Tuples differ: (1, b'ready\n') != (0, b'ready\n')
AssertionError: Installing home differs from OS account home
```

The run kept the private home and the guard. This test was not repeated against a real home. Neither failure was waived or recorded as a passing local gate.

## Chromium executable lookup

Three server test files failed before an assertion ran. The diagnostics below redact the private cache path.

```text
FAIL  src/preview/ServerBrowserPage.test.ts > server browser element refs
Error: browserType.launch: Executable doesn't exist at [private path]
FAIL  src/htmlRender/containScroll.browser.test.ts > contained scrollIntoView in an inline render
Error: browserType.launch: Executable doesn't exist at [private path]
FAIL  src/htmlRender/motionDeck.browser.test.ts > motion deck runtime
Error: browserType.launch: Executable doesn't exist at [private path]
```

All three files use `headless: true` and synthetic page content. With a fresh isolated home and the existing browser cache, the [12 preview tests](evidence/preview-same-head.txt) and [20 rendering tests](evidence/render-same-head.txt) passed. Both runs checked Git HEAD before and after in the original verification copy. These commands reproduce the targeted checks from that copy.

```sh
ref=444dc80b60e4bd426e9f6c44bcba3827f206cab2
test "$(git rev-parse HEAD)" = "$ref" || exit 1
work=$(mktemp -d)
mkdir -p "$work/home" "$work/tmp"
export PLAYWRIGHT_BROWSERS_PATH="$HOME/Library/Caches/ms-playwright"
export PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never
export HOME="$work/home" STUDIO_HOME="$work/home/studio" TMPDIR="$work/tmp"
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
node node_modules/vite-plus/bin/vp test run --no-cache apps/server/src/preview/ServerBrowserPage.test.ts
test "$(git rev-parse HEAD)" = "$ref" || exit 1
node node_modules/vite-plus/bin/vp test run --no-cache apps/server/src/htmlRender/containScroll.browser.test.ts apps/server/src/htmlRender/motionDeck.browser.test.ts
test "$(git rev-parse HEAD)" = "$ref"
```
