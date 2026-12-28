# Over-cut review: lane `server-a` (pass B)

- Increment: `1744-test-suite-signal-cleanup` (task T-12, round 2, independent pass B)
- Reviewer: Gemini 4 Neon on Gemini CLI (independent second pass; pass A files were not opened until `over-cut-verdicts-B.tsv` was written)
- App repository: `/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode`
- Reference commits: held rows read at `origin/main` (`fe852e37e`, squash merge of PR #1465); sampled applied deletes read at parent `fe852e37e~1` (`217ec1b40`) and checked for surviving coverage on `origin/main`
- Date: December 9, 2026
- Full verdicts TSV: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/server-a/over-cut-verdicts-B.tsv`

## Summary counts

| Scope | Total | `clear` | `restore` | `restore-trim` | Restore + trim rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Held rows (`orchestration-v2/`) | 198 | 190 | 7 | 1 | 4.0% (8/198) |
| Applied sample (`orchestration-v2/`, seed `1744-B`) | 40 | 40 | 0 | 0 | 0.0% (0/40) |
| **Combined** | **238** | **230** | **7** | **1** | **3.4% (8/238)** |

Applied-sample error rate: **0.0%** (0 / 40 sampled applied deletes from seed `1744-B` across `apps/server/src/orchestration-v2/`).

## Patterns caught

- **Explicit switch / allowlist / regex alternatives merged as one branch (2 `restore`, 1 `restore-trim`):** `providerRequestKind` explicit `case "delete"` and `case "move"` -> `"file-change"` (`AcpAdapterV2.ts:1325-1326`) in `AcpAdapterV2.executeGrant.test.ts`; the explicit `["completed", "interrupted", "failed", "cancelled"]` dismissal allowlist (`ProviderEventIngestor.ts:618`) in `ProviderEventIngestor.test.ts`; and the `plan` alternative in `\b(?:weekly|5[- ]hour|five[- ]hour|plan)\s+limits?\b` (`limitLifted.ts:263`) in `limitLifted.test.ts`.
- **Sole guard of a concurrency race, provenance refusal, or authority boundary (4 `restore`):** `diagnosingStdoutClose` broken-pipe stdin race guard (`PiRpc.ts:241,386,433`) in `PiAdapterV2.test.ts`; sole non-tautological test of `fullAccessPersonOnlyMessage` (`CardAnswerIntake.ts:96-101`) in `CardAnswerProvenance.integration.test.ts`; sole test of `withoutStartOnly` stripping runtime `startOnly` and `authorityEndsAt` on steer-restarts (`startOnlyDispatch.ts:194-200`, `Orchestrator.ts:5730`) in `StartOnlyDispatch.test.ts`; and sole test verifying `MachineLimitHandoff` forwards `target.modelLabel` (also flagged for baseline flake history) in `MachineLimitHandoff.test.ts`.
- **Sole non-null wiring test of a discovery helper (1 `restore`):** `resolveProjectForPullRequestDiscovery` (`ThreadPullRequestService.ts:67-83`) populating `repositoryIdentity` and `sourceControlRepositorySelector(repositoryIdentity)` in `ThreadPullRequestService.test.ts` (the only other caller resolves `null`).

## Held rows: `restore` and `restore-trim` (8)

| Verdict | File | Describe path | Title | Occ | Reason |
| --- | --- | --- | --- | --- | --- |
| `restore-trim` | `apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.executeGrant.test.ts` | AcpAdapterV2 client terminal grants | `$label: terminal allowed $terminalAllowed, after the turn $terminalAllowedAfterTurn` | `1` | Keep one row each for `delete` and `move` at `AcpAdapterV2.executeGrant.test.ts:569-570` (sole guard of `case "delete"`/`"move"` -> `"file-change"` in `providerRequestKind` at `AcpAdapterV2.ts:1325-1326`; `git grep -n "file-change" origin/main -- 'apps/server/src/orchestration-v2/Adapters/*test*'`); trim `switch_mode`, `browse` and the second decision rows. |
| `restore` | `apps/server/src/orchestration-v2/Adapters/PiAdapterV2.test.ts` | PiRpc early process exit | keeps the exit-code diagnosis when stdin breaks while exit is still pending | `1` | Sole guard of `diagnosingStdoutClose` race guard at `PiRpc.ts:241,386,433` preventing a broken stdin write from replacing the exit-code diagnosis (`git grep -n "diagnosingStdoutClose\|broken pipe" origin/main -- '*test*'`). |
| `restore` | `apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts` | raising a thread to Full access over the socket | names this machine, never the calling one | `1` | Sole non-tautological test of `fullAccessPersonOnlyMessage` at `CardAnswerIntake.ts:96-101` trimming `machineLabel` and falling back to `"this machine"` (`CardAnswerIntake.test.ts:337` and `ProjectRuntimeAccess.test.ts:192` compare against the function itself; `git grep -n "fullAccessPersonOnlyMessage\|Only you can turn on Full access here" origin/main -- '*test*'`). |
| `restore` | `apps/server/src/orchestration-v2/MachineLimitHandoff.test.ts` | limit handoff in the fallback sweep | asks with the target's model label, for the thread's notice | `1` | Sole test asserting `MachineLimitHandoff` forwards `target.modelLabel` onto emitted handoff requests at `MachineLimitHandoff.test.ts:568-583` (sibling line 178 only checks `undefined`; also carries baseline flake history; `git grep -n "modelLabel" origin/main -- 'apps/server/src/orchestration-v2/*test*'`). |
| `restore` | `apps/server/src/orchestration-v2/ProviderEventIngestor.test.ts` | ProviderEventIngestorV2 | dismisses only native questions and Claude forms when a provider turn ends with %s | `1` | `ProviderEventIngestor.ts:618` checks an explicit 4-status allowlist `["completed", "interrupted", "failed", "cancelled"]`; trimming `interrupted`/`failed`/`cancelled` leaves 3 of 4 terminal statuses unguarded against stuck pending requests (`git grep -n "dismisses only native questions\|claude-form\|dismissNativeUserInputs" origin/main -- '*test*'`). |
| `restore` | `apps/server/src/orchestration-v2/StartOnlyDispatch.test.ts` | | a turn restarted by a steer leaves the start-only restriction behind | `1` | Sole test of `withoutStartOnly` at `startOnlyDispatch.ts:194-200` (called at `Orchestrator.ts:5730`) verifying steered restarts strip runtime `startOnly` and `authorityEndsAt` properties (`git grep -n "withoutStartOnly\|startOnly" origin/main -- '*test*'`). |
| `restore` | `apps/server/src/orchestration-v2/ThreadPullRequestService.test.ts` | ThreadPullRequestServiceV2 project guard | discovers a repository from a project shell without enrichment | `1` | Sole test verifying `resolveProjectForPullRequestDiscovery` at `ThreadPullRequestService.ts:67-83` populates `repositoryIdentity` and `sourceControlRepositorySelector(repositoryIdentity)` (only other caller `ThreadPullRequestService.test.ts:98-99` resolves `null`; `git grep -n "resolveProjectForPullRequestDiscovery" origin/main -- '*test*'`). |
| `restore` | `apps/server/src/orchestration-v2/limitLifted.test.ts` | blockerNamesUsageLimit | takes %s for a usage limit | `1/row14` | Sole test of the `plan` alternative in `(?:weekly|5[- ]hour|five[- ]hour|plan)` limit at `limitLifted.ts:263` (kept rows cover `weekly` at rows 1, 6 and `5-hour` at row 3 only; `git grep -n "blockerNamesUsageLimit\|plan limit" origin/main -- '*test*'`). |

## Applied sample (seed `1744-B`, 40 rows)

All 40 randomly sampled applied `delete` rows (out of 47 total applied `delete` rows in `chunk-*.tsv`, drawn with Python `random.Random("1744-B").sample(...)`) were checked at `fe852e37e~1` against surviving tests and production code on `origin/main`. Every sampled deletion was safe (`40 clear`, `0 restore`, `0 restore-trim`, **0.0% error rate**).

## Disagreements with A

Compared against `reports/ledger/server-a/over-cut-verdicts-A.tsv` after writing `over-cut-verdicts-B.tsv`. Both passes agreed on 186 of 198 held rows (including 4 unanimous restores/trims: `AcpAdapterV2.executeGrant.test.ts`, `PiAdapterV2.test.ts`, `MachineLimitHandoff.test.ts`, and `ProviderEventIngestor.test.ts`) and had **0 disagreements** on overlapping applied-sample rows (both measured a 0.0% applied-sample error rate).

There are **12 disagreements** on held rows, falling into two clear groups:

### 1. Held `fold` rows (7 disagreements: A=`restore-trim` or `restore`, B=`clear`)

Pass A flagged all 7 held `fold` rows because their target tests on `origin/main` do not yet contain the folded assertions, so deleting them without folding first would drop coverage. Pass B marked them `clear` on the convention that clearing a ledger `fold` row authorizes the planned fold (moving the named assertions into the target before removing the standalone case). Under the two-pass rule (cut only if both passes clear), all 7 remain gated until the folds land.

| File | Title | A | B |
| --- | --- | --- | --- |
| `apps/server/src/orchestration-v2/Adapters/AcpAdapterV2.test.ts` | builds a patch per file from ACP v1 oldText/newText, with /dev/null for a new file | `restore-trim` | `clear` |
| `apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.test.ts` | makes accumulated assistant text visible after the bounded flush interval | `restore-trim` | `clear` |
| `apps/server/src/orchestration-v2/ProviderContinuationService.test.ts` | queues a continuation behind an active user run | `restore-trim` | `clear` |
| `apps/server/src/orchestration-v2/ProviderFallbackWorker.unopenable.test.ts` | holds a thread only when it really waits | `restore-trim` | `clear` |
| `apps/server/src/orchestration-v2/ThreadPullRequestService.test.ts` | rejects a pull-request result when the project was deleted before dispatch | `restore-trim` | `clear` |
| `apps/server/src/orchestration-v2/ThreadPullRequestService.test.ts` | accepts a pull-request result while the project root is unchanged | `restore-trim` | `clear` |
| `apps/server/src/orchestration-v2/ThreadTitleRegenerationService.test.ts` | retains at most four attachments from the newest messages | `restore` | `clear` |

### 2. Substantive judgment disagreements (5 disagreements)

| File | Title | A | B | Difference |
| --- | --- | --- | --- | --- |
| `apps/server/src/orchestration-v2/ProviderTurnStartLogging.test.ts` | `*` | `restore` | `clear` | A holds the sole end-to-end `Effect.logError` redaction test of `logProviderTurnStartFailure` (`ProviderTurnStartLogging.ts:6-11`); B treats it as a 5-line wrapper whose redaction logic is tested directly in `ProviderFailure.test.ts:603`. |
| `apps/server/src/orchestration-v2/CardAnswerProvenance.integration.test.ts` | names this machine, never the calling one | `clear` | `restore` | A treats `fullAccessPersonOnlyMessage` trim/fallback as wording (`CardAnswerProvenance.integration.test.ts:673-688` tests the refusal gate); B holds it as the sole non-tautological check of `CardAnswerIntake.ts:96-101` (`CardAnswerIntake.test.ts:337` and `ProjectRuntimeAccess.test.ts:192` compare against `fullAccessPersonOnlyMessage(...)` itself). |
| `apps/server/src/orchestration-v2/limitLifted.test.ts` | takes %s for a usage limit (`1/row14`) | `clear` | `restore` | A treats `Max plan limit reached` as sharing `limitLifted.ts:263` with kept `weekly`/`5-hour` rows; B holds it as the sole test of the `plan` regex alternative at `limitLifted.ts:263`. |
| `apps/server/src/orchestration-v2/StartOnlyDispatch.test.ts` | a turn restarted by a steer leaves the start-only restriction behind | `clear` | `restore` | A treats `withoutStartOnly` as a trivial 2-field destructure; B holds it as the sole test of `startOnlyDispatch.ts:194-200` (called at `Orchestrator.ts:5730`) verifying runtime stripping of `startOnly` and `authorityEndsAt`. |
| `apps/server/src/orchestration-v2/ThreadPullRequestService.test.ts` | discovers a repository from a project shell without enrichment | `clear` | `restore` | A treats `resolveProjectForPullRequestDiscovery` as delegating to `sourceControlRepositorySelector` (tested in `packages/shared/src/sourceControl.test.ts`); B holds it as the sole test verifying `ThreadPullRequestService.ts:67-83` wires non-null `repositoryIdentity` through `sourceControlRepositorySelector` (line 79 resolves `null`). |

## Combined two-pass disposition (held rows)

Under the two-pass rule (cut only if both A and B clear), **182 of 198 held rows** are cleared by both passes and **16 held rows** are held back (4 unanimous + 12 single-pass holds: 7 unlanded folds and 5 single-pass restores).
