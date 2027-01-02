# Review: 2107 Store handoff payloads once and compact the app database (Closing Review)
Verdict: ship · risk: medium · 5 files · 6 findings (0 critical, 0 high, 3 medium, 3 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Fable 5.2's prepared, uncommitted closure edits at umbrella HEAD `f53ecd77568618fd32f4c35561d880f297b8f533` in `~/.specwithcode/worktrees/specweave-umb/faster-install-smaller-footprint`; app PR #2246 merge commit `2089c0f303be223d5f3b4ed4517db1a8a9034b2a`, confirmed ancestor of tag `v1.3.54` at `f25920c25bc7a18a30877c1b1c049ec400b379f0`, published December 30, 2026 at 00:04:29 UTC)

## Checklist summary

1. **Ticked criteria vs evidence**: Substantially truthful and narrow. AC-01, AC-02, AC-04, and AC-06 are backed by `reports/database-inventory.md`, `reports/compaction-result.md`, and `ledger.jsonl`. AC-05 plainly states the dropped isolated server start (`spec.md:17, 46, 54, 61`, `compaction-result.md:65`, `follow-up-live-compaction-draft.md:12, 21`). AC-03's stated basis for cross-version sync (`spec.md:45`) matches `reports/reviews/review-gemini-4-neon-1.md:39` (machines own local databases, wire/WS paths strip `history`, `delivery`, and `summaryText`, and cross-machine project snapshots exclude `orchestration_events`). Minor precision gaps are logged below as low findings.
2. **Unrun items**: None is presented as verified. All seven items (installing a release with PR #2246, migration 83 on an installed app, writing/reading a new-format event on an installed app, a server start on a compacted database, live compaction/swap/rollback, other machines, and removing the kept scratch files) appear explicitly as not run in both `spec.md:51-57` and `reports/follow-up-live-compaction-draft.md:18-24`.
3. **Follow-up draft**: `reports/follow-up-live-compaction-draft.md` carries every unrun item (`lines 18-24`) and both unanswered owner decisions (`lines 9-14`), with nothing marked decided or done (`lines 3, 14`).
4. **Numbers**: All checked numbers match `reports/compaction-result.md` and pass arithmetic checks: `49.95 GiB` before (`compaction-result.md:9, 22`; `follow-up-live-compaction-draft.md:7`), `28.05 GiB` after (`compaction-result.md:10, 23`; `follow-up-live-compaction-draft.md:7`; delta `21.90 GiB` / `44 %`), `85 GiB` free (`compaction-result.md:93`; `follow-up-live-compaction-draft.md:11`), `78 GiB` kept scratch files (`compaction-result.md:93`; `spec.md:57`; `follow-up-live-compaction-draft.md:11`; `49.95 + 28.05 = 78.00`), and `about 25 minutes` (`compaction-result.md:74`; `follow-up-live-compaction-draft.md:11`; `11 min 44 s + 10 min 16 s = 22 min` plus swap).
5. **Known pending gate (not fixed here)**: `specweave verify` has not passed yet for increment 2107. A CI run of the app's checks on `main` is in progress and will be used as its verification proof before `specweave complete`.

## [medium] .specweave/increments/2107-handoff-payload-db-compaction/reports/compaction-result.md:90-92 proposed live step 1 contradicts line 15 on PR 2246 merge status

Line 15 was updated to state that pull request 2246 was merged to `main` as `2089c0f303` on December 29, 2026 and is in Release 1.3.54, but lines 90-92 still say `"Nothing below has been done"` directly above step 1: `"1. Merge pull request 2246 after review, and let the app update itself to a build that contains it, on every machine that will open the database."` `reports/follow-up-live-compaction-draft.md:22` points directly to this section as the live runbook.

Fix: update step 1 at `compaction-result.md:92` to note that PR 2246 is already merged (`2089c0f303`, Release 1.3.54) and that the unrun part is updating each machine to a build that contains it.

## [medium] .specweave/increments/2107-handoff-payload-db-compaction/reports/follow-up-live-compaction-draft.md:11,24 removing only the two kept scratch files will not free 78 GiB while their APFS clones remain

`reports/compaction-result.md:22-24` records that both `snapshot-2026-12-29.sqlite` (`49.95 GiB`) and `compacted-2026-12-29.sqlite` (`28.05 GiB`) are kept alongside `"Two scratch data folders holding APFS clones of those two files"` (also `Kept`). On APFS, copy-on-write clones share extents with the source files, so deleting only `"the two kept scratch files"` (`spec.md:57`, `compaction-result.md:93`, `follow-up-live-compaction-draft.md:11, 24`) without also removing the two scratch data folders holding their APFS clones frees 0 GiB rather than 78 GiB, breaking the 85 GiB free-space prerequisite in the follow-up run.

Fix: state in `spec.md:57`, `compaction-result.md:93`, and `follow-up-live-compaction-draft.md:11, 24` that reclaiming the 78 GiB requires removing both the two kept `.sqlite` files and the two scratch data folders holding their APFS clones (once the owner approves).

## [medium] .gitignore:40 cited follow-up draft and review reports are gitignored and untracked

`.gitignore:40` ignores `.specweave/increments/*/reports/`. In the worktree, `git ls-files .specweave/increments/2107-handoff-payload-db-compaction/` tracks only `ledger.jsonl`, `metadata.json`, `spec.md`, `reports/compaction-result.md`, and `reports/database-inventory.md`. Neither `reports/follow-up-live-compaction-draft.md` (cited by `spec.md:61`) nor `reports/reviews/review-gemini-4-neon-1.md` (cited by `spec.md:45` as the evidence for AC-03's cross-version sync check, along with rounds 2 and 3) is tracked, and `git status` does not list them. A normal `git add` or `git commit -a` will silently leave those files out of the closure commit, creating dangling references in `spec.md` on `origin/main` and other machines.

Fix: stage `reports/follow-up-live-compaction-draft.md` and `reports/reviews/review-gemini-4-neon-{1,2,3}.md` (and this closing review if kept in Git) with `git add -f` when committing the closure edits.

## [low] .specweave/increments/2107-handoff-payload-db-compaction/reports/compaction-result.md:15 later PR commits changed more than command path checks

Line 15 states `"the later commits changed only the command's path checks."` In `repositories/anton-abyzov/specwithcode`, commits after the first head (`5b3d848852..1598209277`, and earlier `3ab009a513..5b3d848852`) also changed `OrchestrationEventStore.ts` transaction scoping (`5b3d848852` and `8cfcf04da2`, 46 lines) and dropped an unused `bytes` column from `databaseCompactCopySchema.ts` (`8cfcf04da2`). None of these changes affects compaction size or verification output, so the measurements remain valid, but the sentence is slightly inaccurate.

Fix: change to `"the later commits changed only path checks, transaction scoping on writes with no moved list, and an unused scan column; none affects the compacted output."`

## [low] .specweave/increments/2107-handoff-payload-db-compaction/spec.md:15,45 AC-03 checkbox text and scope note slightly overstate direct test coverage

Line 15 ticks AC-03 unchanged (`"Replay, projections, handoff resume and sync with a machine on the previous version give the same result as before, shown by tests..."`), while line 45 correctly qualifies that cross-version sync is covered by code inspection (`reports/reviews/review-gemini-4-neon-1.md:39`), not a two-version test. Line 45 also says `"replay, projections and handoff resume are covered by tests in pull request 2246"`: `2089c0f303:apps/server/src/persistence/ContextHandoffPayloadStorage.test.ts:485-536` directly tests replay (`EventStoreV2.read`), projection rebuild (`ProjectionMaintenance.rebuild`), `orchestration_v2_projection_context_handoffs` byte-equality (the table handoff resume reads), and `projectDomainEventForWire`, while handoff resume itself was exercised only indirectly through those projection rows and existing server tests rather than a new handoff-resume service test in PR #2246.

Fix: mention the sync code-inspection basis inline on AC-03 (matching AC-05's style) or note in line 45 that handoff resume is covered via byte-identical handoff projection rows and existing server tests.

## [low] .specweave/increments/2107-handoff-payload-db-compaction/spec.md:17,46 narrowed AC-05 slightly blurs what ran in `compact-copy` vs the pre-PR 1.3.49 CLI

`spec.md:17` pairs `PRAGMA integrity_check` and `"one handoff resume"` with `"through the released build's read-only CLI"`, and `spec.md:46` says `"The released 1.3.49 CLI read both files with equal results."` Per `reports/compaction-result.md:46, 53-63`, `compact-copy` ran `PRAGMA integrity_check` and byte-for-byte event inflation, while the pre-PR `1.3.49` CLI ran `quick_check`, queried the largest handoff projection row (`"as a resume reads it"`, not a resume execution), and found equal table counts on 71 of 72 pre-existing tables (`effect_sql_migrations` has +1 row for migration 83). Because `spec.md:51-54` already states that 1.3.54 was not installed and new-format reads by an installed app were not run, no false claim is made, but tighter wording would match `compaction-result.md` exactly.

Fix: in `spec.md:17, 46`, write `"one handoff projection row as a resume reads it"` and note the one added migration row in `effect_sql_migrations`.

Nits: `reports/compaction-result.md:67` says `15 for the copy command` (stale after round 3; `dbCompact.test.ts` at `2089c0f303` has 17 tests, matching `ledger.jsonl:10`, plus 1 new test in `liveDatabaseSnapshot.test.ts`); `ledger.jsonl` records review rounds 1 and 2 (`lines 1-2`) but not round 3 (`reports/reviews/review-gemini-4-neon-3.md` at `1598209277`); `reports/follow-up-live-compaction-draft.md:18` writes `December 30, 2026` without `UTC` next to local `December 29, 2026` on line 9; `reports/database-inventory.md:94-100` covers `project copies` (`line 99`) without naming `export` from AC-02 (`spec.md:14`).
