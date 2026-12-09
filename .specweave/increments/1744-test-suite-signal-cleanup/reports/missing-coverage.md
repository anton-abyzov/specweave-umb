# Missing coverage found during the audit

Findings from reading tests, not from a coverage run. Each was checked with a search of `apps` and `packages` at `268b32b73`.

## packages/shared (pilot, December 9, 2026)

| Symbol | File | Why it matters | Tests |
|---|---|---|---|
| `oauthScopeSetEquals` | `packages/shared/src/oauthScope.ts` | Guards the relay DPoP token scope check in `packages/client-runtime/src/relay/managedRelay.ts` | none |
| `isTailnetHost`, `isLocalLoopbackHost` | `packages/shared/src/hostClassification.ts` | Decide whether a host counts as local or on the tailnet; used by 5 and 7 production files | none |
| `sanitizeFeatureBranchName` | `packages/shared/src/git.ts` | Builds branch names from user text; used by 5 production files | none |

No test was added in the pilot PR. Each of these needs a short test (under 60 lines) in a later lane.

## Dead code

`packages/shared/src/dateTime.ts` has no importer in `apps`, `packages` or `scripts`. Its only user was `dateTime.test.ts`, removed in the pilot. It stays exported through `packages/shared/package.json` (`./dateTime`), which is why knip does not report it. Removing the file and the export entry is a separate change.
