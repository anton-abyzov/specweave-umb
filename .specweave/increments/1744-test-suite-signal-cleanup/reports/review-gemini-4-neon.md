<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=be4a92461b6cc7b6cf5b0b682047e592b90b9e87 head=be4a92461b6cc7b6cf5b0b682047e592b90b9e87 at=2026-12-29T22:47:41.938Z -->
# Review: 1744-test-suite-signal-cleanup (closing review, round 2)
Verdict: fix first · risk: medium · 7 remaining ACs, 4 moved ACs · 3 findings (0 critical, 1 high, 2 medium)
Reviewer context: new session (Gemini 4 Neon on Antigravity; independent model family reviewing Claude Opus 5.6 closure preparation)

- Reviewed repository: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/umb/repositories/anton-abyzov/specwithcode` (`anton-abyzov/persi`, `main`)
- Reviewed worktree: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/umb` (`68a8bda9537a14b381e453322952ba6ad5970523`)
- Reviewed commit: `be4a92461b6cc7b6cf5b0b682047e592b90b9e87` (PR `#2252`, identical tree to `7f60ad9dde179f565a97faa2e464c30f2dbb4e06` approved in `review-gemini-4-neon-11.md`)
- Prior finding status: `review-gemini-4-neon-7.md` (`4-134`, `packages/client-runtime/src/connection/registry.test.ts:131`) remains restored at `be4a92461b6c`. Round 1 (`review-gemini-4-neon-10.md`) Finding 1 (two lost AC-07 verifiers) and Finding 2 (`verify.md` marking AC-05 `met`) are closed; Finding 3 (`over-cut-review.md` missing December 29 restores) is closed except for one mislabeled bullet (Medium finding 3 below).
- Date: December 29, 2026

## [high] .specweave/increments/2111-test-cleanup-leftovers-jarvis-setup/spec.md:25,40-68 lost deleted check scripts in AC-05's named areas and false "27" completeness claim

When moving AC-05 to `2111`, `.specweave/increments/1744-test-suite-signal-cleanup/spec.md:38`, `.specweave/increments/1744-test-suite-signal-cleanup/reports/over-cut-review-2026-12-29.md:32`, `.specweave/increments/1744-test-suite-signal-cleanup/ledger.jsonl:53`, and `.specweave/increments/2111-test-cleanup-leftovers-jarvis-setup/spec.md:11,25,40-68,99-100` state that 27 deleted check scripts are the remaining unread deleted check scripts in AC-05's named areas and scope `2111 AC-05` / `T-05` strictly to those 27 paths.

Checking all 283 rows of `reports/ledger/harness/web.tsv` (191 rows) and `reports/ledger/harness/scripts.tsv` (92 rows) against the 24 `harness:` rows read in `reports/ledger/reread-2026-12-29/security-second-reading.tsv` and the 27 paths in `2111/spec.md:42-68` shows that additional deleted check scripts directly inside AC-05's six named areas — including auth, permissions and secrets — appear in neither `verdicts.tsv`, nor `security-second-reading.tsv`, nor `2111/spec.md`:

- **Auth, permissions and secrets:** `scripts/studio-verify/dpop-proof.mjs` and `scripts/studio-verify/dpop-proof.test.mjs` (`harness/scripts.tsv:62-63`, ES256 `/oauth/token` DPoP proof signer and tests), `scripts/studio-verify/elevated-run-spike.sh` (`harness/scripts.tsv:65`, macOS administrator password / `sudo -k` verifier), `apps/web/tests/connect-admin-filters` (`harness/web.tsv:31`, 11 assertions on Connect admin accounts), and `apps/web/tests/connect-signed-out` (`harness/web.tsv:34`, Connect signed-out banner fixture).
- **Handoff and fleet sync (and secrets):** `apps/web/tests/project-sync` (`harness/web.tsv:119`, `verify.mjs` has 925 lines and 132 assertions covering the Sync dialog with secrets, findings, file limits and "Add to another machine") and `scripts/studio-folder-transfer/ministorm-verify.mjs` (`harness/scripts.tsv:6`, Mac-to-Linux folder transfer acceptance).
- **Orchestration, provider protocol and workspace safety:** `scripts/studio-verify/coordinator-routing.mjs` (`harness/scripts.tsv:56`, 26 assertions), `scripts/studio-projects/coordinator-quality.mjs` (`harness/scripts.tsv:14`, 14 assertions; `.test.mjs` 70 assertions), `apps/web/tests/coordinator-call-readiness` (21 assertions), `apps/web/tests/coordinator-menu` (18 assertions), `scripts/studio-verify/provider-usability.mjs` (`harness/scripts.tsv:76`, 26 assertions), `apps/web/tests/featured-providers` (21 assertions), `scripts/studio-verify/claude-workflows.mjs` (7 assertions), and `scripts/studio-workspaces/verify.mjs` (`harness/scripts.tsv:92`).

Closing `1744` with `2111 AC-05` scoped only to the current 27 paths would drop these unread deleted check scripts (including security/auth/secrets scripts) from tracking.

Fix: Classify every remaining row of `reports/ledger/harness/web.tsv` and `reports/ledger/harness/scripts.tsv` against all six AC-05 areas, either read the missed security-area check scripts now or add all remaining unread AC-05-area check scripts to `2111/spec.md` AC-05/T-05, and update the unread count in `1744/spec.md:38`, `over-cut-review-2026-12-29.md:32`, and `2111/spec.md:11,25,40-68,99-100`.

## [medium] .specweave/increments/1744-test-suite-signal-cleanup/reports/over-cut-review-2026-12-29.md:21 false "17 deleted check scripts or folders and 54 tests" breakdown

`.specweave/increments/1744-test-suite-signal-cleanup/reports/over-cut-review-2026-12-29.md:21` states: `"It missed 71 security cuts: 17 deleted check scripts or folders and 54 tests."` (`.specweave/increments/1744-test-suite-signal-cleanup/ledger.jsonl:52` similarly states `"72 security cuts (17 check scripts or folders, 55 tests)"`).

In `reports/ledger/reread-2026-12-29/security-second-reading.tsv`, the 72 `not read before` rows (71 deleted cuts plus 1 not-deleted test `5-220` in `apps/server/src/workspace/WorkspaceEntries.test.ts:861`) consist of **24** `harness:` ledger entries (16 `apps/web/tests/*` folders from `harness/web.tsv` and 8 entries from `harness/scripts.tsv`: 3 non-test `.mjs` scripts, 3 `.test.mjs` files, 1 `.md`, 1 `.jsonl`) and **48** lane test rows (**47** deleted plus 1 not-deleted). Even grouping the 3 `harness:*.test.mjs` files with tests yields 21 non-test harness entries and 50 deleted tests (51 raw), not 17 and 54 (or 17 and 55).

Fix: Correct `over-cut-review-2026-12-29.md:21` to match `security-second-reading.tsv` (24 deleted harness/script ledger entries and 47 deleted test cases, or 21 non-test check scripts/folders/fixtures and 50 deleted tests) and append a corrective ledger note.

## [medium] .specweave/increments/1744-test-suite-signal-cleanup/reports/over-cut-review.md:37 and over-cut-review-2026-12-29.md:64 falsely describe ThreadOriginBadge.test.tsx as a deleted check script

Both `.specweave/increments/1744-test-suite-signal-cleanup/reports/over-cut-review.md:37` and `.specweave/increments/1744-test-suite-signal-cleanup/reports/over-cut-review-2026-12-29.md:64` list:

`- apps/web/src/components/chat/ThreadOriginBadge.test.tsx · deleted check script, replaced by a unit test`

In `reports/ledger/reread-2026-12-29/verdicts.tsv` (`1-064`) and `security-second-reading.tsv` (`5-222`), `apps/web/src/components/chat/ThreadOriginBadge.test.tsx` was a whole-file deletion (`* [1]`) of a Vitest unit test in lane `web-a`, not a deleted check script. Only `5-090` (`apps/web/tests/provider-device-auth`) and `5-158` (`scripts/studio-verify/coordinator-privacy.mjs`) were deleted check scripts replaced by unit tests.

Fix: Update line 37 of `over-cut-review.md` and line 64 of `over-cut-review-2026-12-29.md` to describe the restored unit test file accurately (for example, `whole-file unit test restored: threadOriginText, threadOriginTooltip and ThreadOriginBadge`).

## Evaluation of the four review questions

1. **Round 1 findings (`review-gemini-4-neon-10.md`):**
   - Finding 1 (two lost AC-07 verifiers): **Closed.** `scripts/studio-verify/native-proof.mjs` and `scripts/studio-verify/design-systems-easychamp.mjs` are now `2111` AC-04/T-04 (`2111/spec.md:10,24,35,96-97`), and `1744/spec.md:40,66` is corrected.
   - Finding 2 (`verify.md` reporting AC-05 as `met`): **Closed.** `1744/reports/verify.md:70-80` and `verify.json:56-178` report only the 7 remaining criteria as `met`, with no waiver on AC-05 (`verify.json:186-197` lists only `AC-10`).
   - Finding 3 (`over-cut-review.md` omitting December 29 restores): **Closed except for Medium finding 3.** All 38 restores (21 from PR `#2238` + 17 from PR `#2252`) are listed and linked at `over-cut-review.md:3-49`, but line 37 mislabels `ThreadOriginBadge.test.tsx`.
2. **Owner's decision on AC-05:** Moving AC-05 out of `1744` into `2111` as `"not met, not waived"` preserves the unmet history honestly without fabricating a pass or waiving the security hold (`1744/spec.md:32-41,51,60,66`, `1744/ledger.jsonl:52-53`, `final-report.md:6`, `over-cut-review-2026-12-29.md:17,32`, `2111/spec.md:27-40`). A reader opening either `1744` or `2111` clearly sees that AC-05 was never met, why, and that closing `2111` will not turn `1744` AC-05 into a pass. Once the lost deleted check scripts in High finding 1 are added to `2111 AC-05` (or read now) and the two factual errors are corrected, closing `1744` will not hide unmet work or bypass the security hold.
3. **Seven remaining criteria (`AC-01` to `AC-04`, `AC-08`, `AC-09`, `AC-11`):** All seven are supported at `be4a92461b6c` (`reports/baseline.md`, `reports/rubric.md`, `reports/ledger/` max 788 lines < 1,500, `scripts/studio-verify/test-audit/`, 0 `no-unreasoned-skip` baseline entries and no new unconditional skips/todos since Round 1, `docs/internals/testing.md` + `AGENTS.md` + PR template + 5 `oxlint-plugin-studio` rules wired in `vite.config.ts` and `checks.yml`, and `reports/final-report.md`).
4. **Counts and CI check:** Verified against `reports/ledger/reread-2026-12-29/verdicts.tsv` and `security-second-reading.tsv`: `590` (569 clear, 21 restore), `71` (72 `not read before` rows minus 1 not-deleted `5-220` in `WorkspaceEntries.test.ts`: 65 clear, 6 restore; 0 overlap with `verdicts.tsv`), `182` (`read once before`, all matching `verdicts.tsv` clears: 171 clear, 11 restore), `661` (`590 + 71`), `38` (`21 + 17`), `253` (`71 + 182`), and `15` of `20` mixed-in known mistakes are all exact. Full `Checks` run `52624958349` on `be4a92461b6c` failed attempt 1 on `PR Gate (web 5/8)` (`SavedVideoEdits.test.tsx:163:24`, now listed in `2111/spec.md:23,74,94`) and passed attempt 2 (40 jobs passed, 3 skipped, 0 failed). The false numbers/statements found are High finding 1 (`27` unread check scripts) and Medium findings 2 (`17` / `54` split) and 3 (`ThreadOriginBadge.test.tsx`).

Nits: `reports/over-cut-review.md:61` still says `"restored nine"` under `#1497` and `final-report.md:64` says `"35 restored guards"`, while `over-cut-review.md:70-105` lists 36 December 12 bullets (10 under `#1497`).
