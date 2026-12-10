# Over-cut review: lane `server-c` (pass A)

- Increment: `1744-test-suite-signal-cleanup` (task T-12, round 2)
- Reviewer: Gemini 4 Neon (independent model family; lane audited by Claude)
- App repository: `/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode`
- Reference commits: `origin/main` (`c6b1809d2`) and pre-cut audit commit `529580a60`
- Date: December 9, 2026
- Completed batches (1/17): auth-creds
- Full verdicts TSV: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/server-c/over-cut-verdicts-A.tsv`

## Summary counts

| Scope | Total | `clear` | `restore` | `restore-trim` | Restore rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Held rows (`*.over-cut-review.tsv`) | 35 | 28 | 7 | 0 | 20.0% (7/35) |
| Applied sample (`*.tsv` delete, seed 1744) | 0 | 0 | 0 | 0 | pending |
| **Combined** | **35** | **28** | **7** | **0** | |

## Held rows: `restore` and `restore-trim` (7)

| Verdict | File | Describe path | Title | Occ | Reason |
| --- | --- | --- | --- | --- | --- |
| `restore` | `apps/server/src/auth/DeviceSignInRequests.test.ts` | DeviceSignInRequests | reads a typed code the way people write it | `1` | Sole test of whitespace stripping (s) in normalizeDeviceSignInCode at DeviceSignInRequests.ts:84; twin at DeviceSignInRequests.test.ts:37 only tests hyphen and lowercase, never spaces. |
| `restore` | `apps/server/src/auth/EnvironmentAuthAdmin.test.ts` | EnvironmentAuth administrative operations | creates, lists, and revokes client pairing links | `1` | Sole test in the repository calling real EnvironmentAuth.revokePairingLink (EnvironmentAuth.ts:1453) and asserting EnvironmentAuth.listPairingLinks omits credential and drops the revoked link (EnvironmentAuthAdmin.test.ts:45-64). |
| `restore` | `apps/server/src/auth/McpOAuth.test.ts` |  | advertises DPoP-bound MCP grants without requiring them | `1` | Sole test in the repository asserting dpop_signing_alg_values_supported and dpop_bound_access_tokens_required on OAuth discovery endpoints (McpOAuth.test.ts:730-742); ledger marked fold but apply.mjs does not fold, so keep until folded into McpOAuth.test.ts:166. |
| `restore` | `apps/server/src/auth/connectDevicesHttp.test.ts` |  | lists a device linked to one of the owner's machines under this machine's name for it | `1` | Sole test in the repository covering GET /api/auth/connect-devices linked-machine enrichment and omission for unlisted environment IDs at connectDevicesHttp.ts:123-134 (connectDevicesHttp.test.ts:552-595). |
| `restore` | `apps/server/src/auth/dpop.test.ts` | mapDpopFailureReason | maps verifier failures to safe client-facing categories | `1` | Sole test of mapDpopFailureReason at dpop.ts:24-41; downstream client recovery branches on dpopFailureReason (e.g. time_window -> clock hint at packages/client-runtime/src/relay/errorPresentation.ts:18 and connection/errors.ts:261). |
| `restore` | `apps/server/src/auth/SessionStore.test.ts` | SessionStore.layer | verifies session tokens against the Effect clock | `1` | Sole test in SessionStore.test.ts asserting default scopes (AuthStandardClientScopes) on sessions.issue without explicit scopes (SessionStore.test.ts:386); marked fold in ledger, so keep until folded into SessionStore.test.ts:288. |
| `restore` | `apps/server/src/auth/utils.test.ts` | deriveAuthClientMetadata | labels Electron user agents as Electron instead of Chrome | `1` | Surviving twin at utils.test.ts:31 passes presented.deviceType/os which short-circuits inferDeviceType/inferOs at utils.ts:216,227, and utils.test.ts:167 has no UA; this is the sole test of Electron-over-Chrome precedence and UA-inferred deviceType/os at utils.ts:140-183. |

## Applied sample (seed 1744): `restore` and `restore-trim` (0)

Pending.
