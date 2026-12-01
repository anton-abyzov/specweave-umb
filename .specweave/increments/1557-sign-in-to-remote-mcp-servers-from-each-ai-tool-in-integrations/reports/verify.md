# Verify — 1557-sign-in-to-remote-mcp-servers-from-each-ai-tool-in-integrations

FAIL · 2026-12-01T18:16:45.252Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (14s)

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
Ran 13 tests in 13.818s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.365s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.112s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (878s)

```

> verify:pr
> bash scripts/studio-verify/pr-gate.sh --jobs 1 --no-server

PR gate: HEAD a8826d117 against origin/main (merge base a8826d117); logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T//studio-pr-gate.oa3eLt
Stage 1: 18 jobs, 1 at a time
STAGE 1                                      RESULT     SECS
contrast                                     pass          5
typecheck                                    pass         44
fleet                                        pass        256
apps/chrome-extension                        pass          2
apps/desktop                                 pass         24
apps/marketing                               pass          0
apps/mobile                                  pass         22
apps/web                                     pass        397
infra/relay                                  pass         27
oxlint-plugin-studio                         pass         12
packages/client-runtime                      pass         20
packages/contracts                           pass          7
packages/effect-acp                          pass          4
packages/effect-codex-app-server             pass          0
packages/shared                              pass         20
packages/ssh                                 pass          7
packages/tailscale                           pass          1
scripts                                      pass         29
Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 passed, server passed, 878s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 1 (1423s)

```
1      0       568.3    247    3298        0
2      1        1423    261    3737        7
3      1      1099.2    262    3484       23
4      1      1042.4    262    3562        2
5      1      1409.5    263    3982        2
6      1      1202.2    264    3691        1
failed: src/secrets/SecretRequests.test.ts
failed: src/scheduledTasks/ScheduledTaskOwnThread.test.ts
failed: src/project/ProjectActionRequests.test.ts
failed: src/mcp/toolkits/project/createOnMachine.test.ts
failed: src/provision/runner.test.ts
failed: src/mcp/toolkits/orchestrator/personalBoundary.test.ts
failed: src/assets/AssetAccess.test.ts
failed: src/design/import/OfficeDocumentEdit.test.ts
  src/secrets/SecretRequests.test.ts > only a person can save: code, Full access and missing provenance store nothing (1550): undefined
  src/secrets/SecretRequests.test.ts > a refused save names this machine as its owner knows it: undefined
  src/secrets/SecretRequests.test.ts > a person's save records who saved it on the card's record: AssertionError: expected undefined to deeply equal { Object (presence, route) }
  src/secrets/SecretRequests.test.ts > anyone can decline, and the record says who declined: AssertionError: expected undefined to deeply equal { presence: 'code', …(3) }
  src/scheduledTasks/ScheduledTaskOwnThread.test.ts > syncOwnThreadMode (1550 AC-10) records who raised the thread to Full access: TypeError: yield* (intermediate value)(intermediate value) is not iterable
  src/scheduledTasks/ScheduledTaskOwnThread.test.ts > syncOwnThreadMode (1550 AC-10) lowers without asking who: TypeError: yield* (intermediate value)(intermediate value) is not iterable
  src/scheduledTasks/ScheduledTaskOwnThread.test.ts > syncOwnThreadMode (1550 AC-10) changes nothing when the thread is already in the routine's mode: TypeError: yield* (intermediate value)(intermediate value) is not iterable
  src/project/ProjectActionRequests.test.ts > an approved folder change re-points the project and tells the agent: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:408cae8a-7fb2-4ad8-858c-d45cc7e29960).
  src/project/ProjectActionRequests.test.ts > a folder change card and outcome say which threads stay in the old folder: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:1c806aa2-ea5d-437e-84ea-cf5849eb298c).
  src/project/ProjectActionRequests.test.ts > a folder change card counts threads rebound to the same checkout: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:41e4585e-aaa5-4cc5-9cae-7ce621b7c1cb).
  src/project/ProjectActionRequests.test.ts > archiving another project applies first, then reports: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:fac9707a-1c08-40f8-acef-80405e80df9c).
  src/project/ProjectActionRequests.test.ts > archiving the asking thread's own project answers before archiving: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:49e303ca-8979-4105-9238-4c074381b334).
  src/project/ProjectActionRequests.test.ts > delete runs only on approval, with the card exempt from the active-work check: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:41897a1c-f602-4bb8-be58-8d210ef94734).
  src/project/ProjectActionRequests.test.ts > deleting the asking thread's own project leaves no card to resolve: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:093c0696-5d95-4284-a70f-9a3ad52941a6).
  src/project/ProjectActionRequests.test.ts > an approved change that fails says why and records the failure: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:f675771d-3aed-4f38-a565-c62ebc85944c).
  src/project/ProjectActionRequests.test.ts > add_folder approved adds the folder's real path: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:41c8434d-ab93-4dab-bdf1-ddb8ead06863).
  src/project/ProjectActionRequests.test.ts > a secret transfer approval names the file and works once, for its thread: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:00158d00-34dc-4083-92cf-bb2107ead642).
  src/project/ProjectActionRequests.test.ts > a secret transfer approval lapses after an hour: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:39d3951f-bc60-46fc-8d69-d4b81d6c02be).
  src/project/ProjectActionRequests.test.ts > add_folder changes nothing when the folder's real path moved before approval: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:9290fffe-f5f4-44ef-a40e-6cf3e2904c11).
  src/project/ProjectActionRequests.test.ts > a model change shows what is replaced and saves exactly what was approved: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:068eb395-1c23-462a-8493-f69c88d0e988).
  src/project/ProjectActionRequests.test.ts > a coordinator model change is revision-checked and a declined one changes nothing: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:d7b07d94-c613-4c36-bbbe-dce0e63d7ec6).
  src/project/ProjectActionRequests.test.ts > an approval changes nothing when the saved model changed after the card: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:2639eaf8-5e13-461b-bd07-7ad3585da2fe).
  src/project/ProjectActionRequests.test.ts > a Project settings override is the saved thread model the card and approval use: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:845b5b9d-0dbf-4300-a30d-b33bff7d7bab).
  src/project/ProjectActionRequests.test.ts > a coordinator card goes stale when its model changed, and names a first model: OrchestratorDispatchError: Failed to dispatch orchestration command runtime-request.respond (answer:project-action:748f2449-c200-4077-b4b9-f1f0cc03a06b).
  src/mcp/toolkits/project/createOnMachine.test.ts > studio_project_create on another machine 'local' creates it here: UnimplementedError: specweave-studio/project/ManagedProjectFolders: Unimplemented method "isScratch"
  src/mcp/toolkits/project/createOnMachine.test.ts > studio_project_create's specweave (1396 AC-17) a new project starts with SpecWeave by default, and specweave:false leaves it out: UnimplementedError: specweave-studio/project/ManagedProjectFolders: Unimplemented method "isScratch"
  src/mcp/toolkits/project/createOnMachine.test.ts > studio_project_create's specweave (1396 AC-17) a folder the create used as it is says it already existed: UnimplementedError: specweave-studio/project/ManagedProjectFolders: Unimplemented method "isScratch"
  src/mcp/toolkits/project/createOnMachine.test.ts > studio_project_create's specweave (1396 AC-17) a folder used as it is says SpecWeave is set up only where it is on: UnimplementedError: specweave-studio/project/ManagedProjectFolders: Unimplemented method "isScratch"
  src/mcp/toolkits/project/createOnMachine.test.ts > studio_project_create's specweave (1396 AC-17) a failed setup keeps the project and says why: UnimplementedError: specweave-studio/project/ManagedProjectFolders: Unimplemented method "isScratch"
  src/mcp/toolkits/project/createOnMachine.test.ts > studio_project_create's specweave (1396 AC-17) a personal assistant is never given SpecWeave: UnimplementedError: specweave-studio/project/ManagedProjectFolders: Unimplemented method "isScratch"
  src/provision/runner.test.ts > runProvision reads an fnm codex script's version with the agents' PATH, not a per-shell folder: AssertionError: expected 'user-action' to be 'kept-newer' // Object.is equality
  src/mcp/toolkits/orchestrator/personalBoundary.test.ts > project and worktree tools guard the personal assistant studio_project_read serves Percy's own thread, a local client and code projects: Error: Service not found: specweave-studio/project/ManagedProjectFolders
  src/assets/AssetAccess.test.ts > AssetAccess issues exact URLs for media and browser documents outside the workspace: Error: Test timed out in 120000ms.
  src/assets/AssetAccess.test.ts > AssetAccess resolves home-relative media paths independently of the workspace: Error: Test timed out in 120000ms.
  src/design/import/OfficeDocumentEdit.test.ts > document editor RPCs creates, opens, saves with a revision check and refuses a stale save: Error: Test timed out in 120000ms.
Server shards: shard 2, 3, 4, 5, 6 failed in 1423s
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
