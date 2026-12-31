<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=f53ecd77568618fd32f4c35561d880f297b8f533 head=e9f97864fa3d5963c8edf218d70599268a271a7f at=2026-12-31T03:50:06.361Z -->
# Review: 2107 Store handoff payloads once and compact the app database (Closing Review, Round 2)
Verdict: ship · risk: low · 3 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Fable 5.2's uncommitted closure edits at umbrella HEAD `f53ecd77568618fd32f4c35561d880f297b8f533` in `~/.specwithcode/worktrees/specweave-umb/faster-install-smaller-footprint`, following round 1 in `reports/review-closing-gemini-4-neon.md`)

## Round 1 resolution check

1. **Finding 1 (medium, `reports/compaction-result.md:90-92` step 1 merge contradiction): Closed.** Line 90 now reads `"Of the steps below, only the merge in step 1 has been done (see the status line near the top). No app was updated and nothing from step 2 on has been done."` This matches line 15 (`2089c0f303` merged December 29, 2026; Release 1.3.54) and leaves the app update in step 1 and all of steps 2 to 9 explicitly unrun.
2. **Finding 2 (medium, kept scratch files and APFS clones): Closed.** `spec.md:57`, `reports/compaction-result.md:93`, and `reports/follow-up-live-compaction-draft.md:11, 24` now all name both the two kept `.sqlite` files (`78 GiB`) and the two scratch data folders holding their APFS clones, and state that disk space returns only when both are removed (consistent with `reports/compaction-result.md:22-24`).
3. **Finding 3 (medium, `.gitignore:40` gitignored `reports/` files): Noted, deferred to commit time.** Not a text change. Confirmed via `git ls-files` and `git status --ignored` that `reports/follow-up-live-compaction-draft.md`, `reports/reviews/review-gemini-4-neon-{1,2,3}.md`, `reports/review-closing-gemini-4-neon.md`, and this report remain ignored/untracked until staged with `git add -f` at commit time.
4. **Finding 4 (low, `reports/compaction-result.md:15` later PR commits scope): Closed.** Line 15 dropped `"only"` and now states `"the later commits changed the command's path checks, the transaction scope of the event store's write and one unused column of a scan, none of which the measurement depends on."` This aligns with the commit history reviewed in `reports/reviews/review-gemini-4-neon-1.md:42, 46`, `review-gemini-4-neon-2.md:8, 11`, and `review-gemini-4-neon-3.md:8-10`.
5. **Finding 5 (low, `spec.md:15, 45` AC-03 test coverage wording): Closed.** `spec.md:15` now carries the inline narrowing for cross-version sync (`"rests on a reading of the code, not on a test with two versions"`). `spec.md:45` limits PR 2246's direct test claim to replay and projections, states that handoff resume is covered through byte-identical handoff projection rows and pre-existing server tests (`"the pull request has no separate resume test"`), and cites `reports/reviews/review-gemini-4-neon-1.md` for sync. Re-verified against `2089c0f303:apps/server/src/persistence/ContextHandoffPayloadStorage.test.ts:484-537` (`assert.strictEqual(yield* handoffProjectionRows, live)`), `reports/compaction-result.md:67`, and `reports/reviews/review-gemini-4-neon-1.md:39`.
6. **Finding 6 (low, `spec.md:17, 46` AC-05 `integrity_check` vs 1.3.49 CLI wording): Closed.** `spec.md:46` now states separately that `PRAGMA integrity_check` ran inside the copy command, that the pre-change 1.3.49 CLI ran `quick_check` and read both files with equal results, and that the handoff resume read was the largest handoff projection row. Matches `reports/compaction-result.md:44-65` without overclaiming (every projection count and named AC-05 read is equal; the `+1` migration row in `effect_sql_migrations` is documented at `reports/compaction-result.md:37, 58`).

No new sentence in `spec.md`, `reports/compaction-result.md`, or `reports/follow-up-live-compaction-draft.md` claims more than the evidence in `reports/compaction-result.md`, `ledger.jsonl`, and `reports/reviews/` supports.

## Unrun items audit

Confirmed that none of the seven unrun items is presented as verified in any criterion or prose sentence:

1. **Installing a release with PR 2246 on any machine**: explicitly not run (`spec.md:51`; `reports/compaction-result.md:15, 90`; `reports/follow-up-live-compaction-draft.md:18`).
2. **Migration 83 on an installed app**: explicitly not run (`spec.md:52`; `reports/follow-up-live-compaction-draft.md:19`).
3. **New-format handoff event written/read by an installed app**: explicitly not run (`spec.md:53`; `reports/follow-up-live-compaction-draft.md:20`).
4. **Server start on a compacted database**: explicitly narrowed out and not run (`spec.md:17, 46, 54, 61`; `reports/compaction-result.md:65`; `reports/follow-up-live-compaction-draft.md:12, 21`).
5. **Live compaction, swap, and rollback**: explicitly out of scope and not run (`spec.md:18, 39, 55, 61`; `reports/compaction-result.md:3, 21, 90`; `reports/follow-up-live-compaction-draft.md:3, 7, 11, 14, 22`).
6. **Other machines' databases**: explicitly not measured or changed (`spec.md:56`; `reports/compaction-result.md:90, 100`; `reports/follow-up-live-compaction-draft.md:23`).
7. **Removal of the kept scratch files and APFS clones**: explicitly kept pending owner decision (`spec.md:36, 57`; `reports/compaction-result.md:3, 22-24, 93`; `reports/follow-up-live-compaction-draft.md:11, 24`).

## Known pending gates (not fixed here)

- `specweave verify` has not passed yet for increment 2107. App CI run `52658292201` on `main` at `ed217cc04e` is queued and unfinished.
- Cited reports under `.specweave/increments/2107-handoff-payload-db-compaction/reports/` are gitignored by `.gitignore:40` and must be staged with `git add -f` when committing closure edits.
- `specweave review --record` was not run in this session per the review's read-only hard limits.

Nits: `reports/compaction-result.md:67` still says `15 for the copy command` (`dbCompact.test.ts` at `2089c0f303` has 17 tests, matching `ledger.jsonl:10`); `ledger.jsonl` records review rounds 1 and 2 (`lines 1-2`) but not round 3 (`reports/reviews/review-gemini-4-neon-3.md` at `1598209277`); `reports/follow-up-live-compaction-draft.md:18` omits `UTC` on `December 30, 2026`.
