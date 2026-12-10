# Over-cut review: lane `server-c` (pass A)

- Increment: `1744-test-suite-signal-cleanup` (task T-12, round 2)
- Reviewer: Gemini 4 Neon (independent model family; lane audited by Claude)
- App repository: `/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode`
- Reference commits: `origin/main` (`c6b1809d2`) and pre-cut audit commit `529580a60`
- Date: December 9, 2026
- Completed batches (6/17): auth-creds, persistence-handoff, git-vcs, fleet-part1, fleet-part2, fleet-part3
- Full verdicts TSV: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/server-c/over-cut-verdicts-A.tsv`

## Summary counts

| Scope | Total | `clear` | `restore` | `restore-trim` | Restore rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Held rows (`*.over-cut-review.tsv`) | 196 | 176 | 20 | 0 | 10.2% (20/196) |
| Applied sample (`*.tsv` delete, seed 1744) | 0 | 0 | 0 | 0 | pending |
| **Combined** | **196** | **176** | **20** | **0** | |

## Held rows: `restore` and `restore-trim` (20)

| Verdict | File | Describe path | Title | Occ | Reason |
| --- | --- | --- | --- | --- | --- |
| `restore` | `apps/server/src/auth/DeviceSignInRequests.test.ts` | DeviceSignInRequests | reads a typed code the way people write it | `1` | Sole test of whitespace stripping (s) in normalizeDeviceSignInCode at DeviceSignInRequests.ts:84; twin at DeviceSignInRequests.test.ts:37 only tests hyphen and lowercase, never spaces. |
| `restore` | `apps/server/src/auth/EnvironmentAuthAdmin.test.ts` | EnvironmentAuth administrative operations | creates, lists, and revokes client pairing links | `1` | Sole test in the repository calling real EnvironmentAuth.revokePairingLink (EnvironmentAuth.ts:1453) and asserting EnvironmentAuth.listPairingLinks omits credential and drops the revoked link (EnvironmentAuthAdmin.test.ts:45-64). |
| `restore` | `apps/server/src/auth/McpOAuth.test.ts` |  | advertises DPoP-bound MCP grants without requiring them | `1` | Sole test in the repository asserting dpop_signing_alg_values_supported and dpop_bound_access_tokens_required on OAuth discovery endpoints (McpOAuth.test.ts:730-742); ledger marked fold but apply.mjs does not fold, so keep until folded into McpOAuth.test.ts:166. |
| `restore` | `apps/server/src/auth/connectDevicesHttp.test.ts` |  | lists a device linked to one of the owner's machines under this machine's name for it | `1` | Sole test in the repository covering GET /api/auth/connect-devices linked-machine enrichment and omission for unlisted environment IDs at connectDevicesHttp.ts:123-134 (connectDevicesHttp.test.ts:552-595). |
| `restore` | `apps/server/src/auth/dpop.test.ts` | mapDpopFailureReason | maps verifier failures to safe client-facing categories | `1` | Sole test of mapDpopFailureReason at dpop.ts:24-41; downstream client recovery branches on dpopFailureReason (e.g. time_window -> clock hint at packages/client-runtime/src/relay/errorPresentation.ts:18 and connection/errors.ts:261). |
| `restore` | `apps/server/src/auth/SessionStore.test.ts` | SessionStore.layer | verifies session tokens against the Effect clock | `1` | Sole test in SessionStore.test.ts asserting default scopes (AuthStandardClientScopes) on sessions.issue without explicit scopes (SessionStore.test.ts:386); marked fold in ledger, so keep until folded into SessionStore.test.ts:288. |
| `restore` | `apps/server/src/auth/utils.test.ts` | deriveAuthClientMetadata | labels Electron user agents as Electron instead of Chrome | `1` | Surviving twin at utils.test.ts:31 passes presented.deviceType/os which short-circuits inferDeviceType/inferOs at utils.ts:216,227, and utils.test.ts:167 has no UA; this is the sole test of Electron-over-Chrome precedence and UA-inferred deviceType/os at utils.ts:140-183. |
| `restore` | `apps/server/src/handoff/HandoffBatch.test.ts` | the batch is written through the transfer record | a destination that holds another revision refuses, and launches nothing | `1` | HandoffBatchRecovery.test.ts:238-270 tests the revision refusal but omits expect(refused.uncertain).not.toBe(true) (HandoffBatch.test.ts:394), which distinguishes clean refusal from uncertain fencing; marked fold in ledger, so keep until folded into HandoffBatchRecovery.test.ts:238. |
| `restore` | `apps/server/src/handoff/HandoffSetMoves.test.ts` | the members of a set, each measured on its own > built on the other machine | keeps a cut attempt whose copied file is now a link to a file that reads the same | `1` | Group-cut blind spot: sole surviving guard of leaf stat.isSymbolicLink() in copiedFile at HandoffSetMoves.ts:1087 (without lstat + isSymbolicLink, a symlink pointing to an identical file passes the SHA-256 digest check and lets rebuild delete the checkout; HandoffSetMoves.test.ts:1340-1350). |
| `restore` | `apps/server/src/handoff/HandoffSetMoves.test.ts` | the members of a set, each measured on its own > built on the other machine | keeps a cut attempt whose copied file sits under a folder that is now a link | `1` | Group-cut blind spot: sole guard of non-leaf parent-directory lstat + isSymbolicLink() segment walk in copiedFile at HandoffSetMoves.ts:1082-1087 (HandoffSetMoves.test.ts:1352-1362). |
| `restore` | `apps/server/src/persistence/Sqlite.test.ts` |  | sets temp_store = MEMORY in the shared persistence setup | `1` | Sole test in the repository asserting PRAGMA temp_store = MEMORY (Sqlite.ts:60, Sqlite.test.ts:89-103); ledger marked fold but apply.mjs does not fold, so keep until folded into Sqlite.test.ts:181. |
| `restore` | `apps/server/src/vcs/GitVcsDriverCore.test.ts` | GitVcsDriver core integration > structured errors | names $label rather than an unreachable remote | `1/row3` | Ledger claimed same regex alternative as row 1, but 'Permission denied, please try again.' exercises the separate regex alternative '/permission denied, please try again' at GitVcsDriverCore.ts:462 (GitVcsDriverCore.test.ts:1216-1220). |
| `restore` | `apps/server/src/vcs/GitVcsDriverCore.test.ts` | GitVcsDriver core integration > review diff previews | keeps the final path when NUL-separated git output is complete | `1` | Sole test of splitNullSeparatedGitStdoutPaths with stdoutTruncated=false preserving a final non-NUL-terminated token (GitVcsDriverCore.test.ts:1692-1701); marked fold in ledger, so keep until folded into GitVcsDriverCore.test.ts:1681. |
| `restore` | `apps/server/src/vcs/VcsProcess.test.ts` | VcsProcess.run | classifies HTTP 429 responses as rate limits | `1` | Surviving twin at VcsProcess.test.ts:374 only matches 'api rate limit' (VcsProcess.ts:82); VcsProcess.test.ts:399-415 is the sole test covering 'too many requests' and 'http 429' predicates at VcsProcess.ts:85-86. |
| `restore` | `apps/server/src/fleet/FleetWorkerGrants.test.ts` | FleetWorkerGrants | backs off after recovery HTTP %s without destroying consent | `1/row2` | workerGrantMint.ts:443 uses a multi-predicate check (answer.status === 401 // answer.status === 403); deleting row 2 leaves the 403 branch untested (FleetWorkerGrants.test.ts:188). |
| `restore` | `apps/server/src/fleet/RemoteWorkers.test.ts` | RemoteWorkers | names where the user allows workers, then the machine they will run on | `1` | Sole test in RemoteWorkers.test.ts exercising delegation.singleHop=true (RemoteWorkers.test.ts:982) and guarding against swapping the source and target machine names in the On <machine> Allow instruction (RemoteWorkers.test.ts:958-988). |
| `restore` | `apps/server/src/fleet/folderTransfer/agentCopy.test.ts` | agent folder copy | approves only the preview it checked was clean | `1` | Sole assertion in agentCopy.test.ts checking approve forwards previewRevision='revision-seen' (agentCopy.test.ts:354-362); ledger marked fold, so keep until folded into agentCopy.test.ts:323. |
| `restore` | `apps/server/src/fleet/folderTransfer/apply.gitlink.test.ts` | Apply with uninitialized submodules | recreates the empty folders at gitlink paths, so git status matches the source | `1` | Ledger marked fold to assert gitlink folders, clean status and empty/inside after the first copyInto (apply.gitlink.test.ts:150-160); keep until folded into apply.gitlink.test.ts:162. |
| `restore` | `apps/server/src/fleet/folderTransfer/manifestPaths.test.ts` | isSafeDestinationPath | refuses %j on Windows only | `1/row8` | Sole test of colon/drive-letter refusal (C:/x) in paths.ts:20 (/[\\:]/); comment at paths.ts:12 only mentions backslashes, so deleting row 8 leaves Windows drive-letter escape untested (manifestPaths.test.ts:76). |
| `restore` | `apps/server/src/fleet/folderTransfer/twoServer.lan.test.ts` | both machines opt in (AC-30, AC-31) | offers nothing when no interface is eligible | `1` | Surviving twin at twoServer.lan.test.ts:848 asserts only policy.listed===1, omitting control.checks===[] and liveGenerations()===0 (twoServer.lan.test.ts:864-865); ledger marked fold, so keep until folded into L848. |

## Applied sample (seed 1744): `restore` and `restore-trim` (0)

Pending.
