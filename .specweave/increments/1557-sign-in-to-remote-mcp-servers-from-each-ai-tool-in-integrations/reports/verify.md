# Verify — 1557-sign-in-to-remote-mcp-servers-from-each-ai-tool-in-integrations

PASS · 2026-11-29T03:23:44.798Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (13s)

```
test_absent_and_idempotent (__main__.SafetyTests.test_absent_and_idempotent) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests.test_dirty_and_untracked_preserved) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests.test_existing_empty_and_atomic_race_preserved) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests.test_final_readback_detects_descendant_and_staging) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests.test_incomplete_runtime_and_release_never_pass) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests.test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests.test_missing_or_diverged_upstream_is_preserved) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests.test_new_and_legacy_clones_fetch_and_track_future_feature) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests.test_offline_bundle_and_bad_digest) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests.test_remote_drift_preserves_old_checkout) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests.test_scoped_transport_preserves_identity_and_rejects_redirects) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests.test_unpushed_commit_preserved) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests.test_unsafe_paths_urls_and_symlinks) ... ok

----------------------------------------------------------------------
Ran 13 tests in 13.142s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.585s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.142s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (1094s)

```

> verify:pr
> bash scripts/studio-verify/pr-gate.sh --jobs 1 --no-server

PR gate: HEAD 38b48cc3e against origin/main (merge base 38b48cc3e); logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T//studio-pr-gate.5I9REN
Stage 1: 18 jobs, 1 at a time
STAGE 1                                      RESULT     SECS
contrast                                     pass          6
typecheck                                    pass         41
fleet                                        pass        446
apps/chrome-extension                        pass          2
apps/desktop                                 pass         28
apps/marketing                               pass          1
apps/mobile                                  pass         52
apps/web                                     pass        407
infra/relay                                  pass         21
oxlint-plugin-studio                         pass         11
packages/client-runtime                      pass         16
packages/contracts                           pass          5
packages/effect-acp                          pass          3
packages/effect-codex-app-server             pass          1
packages/shared                              pass         13
packages/ssh                                 pass          8
packages/tailscale                           pass          1
scripts                                      pass         31
Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 passed, server passed, 1094s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (1120s)

```

> test:server:sharded
> node scripts/release/test-sharded.mjs --shards 6 --out /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.lH0hdvAKFU

Running the server suite as 6 shards; logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.lH0hdvAKFU
SHARD  EXIT  SECONDS  FILES  TESTS  FAILED
1      0       705.2    243    3203        0
2      0       848.9    257    3906        0
3      0         976    259    3351        0
4      0       696.9    258    3288        0
5      0      1119.5    259    4089        0
6      0       765.2    260    3351        0
Server shards: passed in 1119.5s
```

## Acceptance criteria

7/7 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | In "Compare by AI tool", a "Check sign-in" button runs the check on the selected machine. Each Claude Code and Codex cell of a web-address server then shows "Signed in" (Codex) or "Connected" (Claude Code), "Sign-in needed", "No sign-in needed", "Uses a key", "Could not check" or "Not reported" under the existing mark, with a tooltip, and the bar shows the check time. |
| AC-02 | x (tasks) | met | Gemini CLI, Copilot CLI, OpenCode and other tool cells of a web-address server show "Not checked" with the tool's own instruction (`/mcp auth <name>` in Gemini CLI, `opencode mcp auth <name>`, Copilot asks on first use) and a Copy button where it is a command. Nothing is run for them. |
| AC-03 | x (tasks) | met | A Claude Code or Codex cell that says "Sign-in needed" (or "Could not check") offers "Sign in". It runs `claude mcp login <name> --no-browser` (in a PTY) or `codex mcp login <name> --no-browser` on that machine with no browser opened there, and shows the authorize link in full with its domain highlighted. The link opens in this device's browser only on "Open link". |
| AC-04 | x (tasks) | met | The sign-in card accepts the address the browser shows after approving. Only an `http://localhost`, `127.0.0.1` or `[::1]` address with `code` and `state` is sent to the command; anything else is refused with a reason. The pasted address and the command's output never appear in state, results, errors, logs or telemetry. |
| AC-05 | x (tasks) | met | When the command ends, the server checks that one server again; the card says "Signed in" only if the tool now reports it, otherwise it shows a short scrubbed reason. Cancel stops the command. One sign-in runs per machine; a second window sees the same card. A sign-in stops after 10 minutes. |
| AC-06 | x (tasks) | met | A server whose name team rules refuse cannot be signed in to; the refusal is shown. The probe and sign-in need the machine's settings-write grant (as gh sign-in does); without it, and on a machine whose SpecWithCode predates this, the matrix stays as today with one line saying why. |
| AC-07 | x (tasks) | met | Tests: Codex `auth_status` mapping, Claude `mcp get` status parsing, link parsing from both tools' recorded output (with the OSC 8 hyperlink), callback validation, the flow's start/paste/exit/verify/cancel/timeout, server refusal for team rules and scope, and the matrix cell states and gating. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@antonm5axproled | Merged in anton-abyzov/specwithcode#1053 as 9a42336ad (27 c… |  |
| T-02 | done | claude@antonm5axproled | Merged in anton-abyzov/specwithcode#1053 as 9a42336ad (27 c… |  |
| T-03 | done | claude@antonm5axproled | Merged in anton-abyzov/specwithcode#1053 as 9a42336ad (27 c… |  |
| T-04 | done | claude@antonm5axproled | Merged in anton-abyzov/specwithcode#1053 as 9a42336ad (27 c… |  |

4/4 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
