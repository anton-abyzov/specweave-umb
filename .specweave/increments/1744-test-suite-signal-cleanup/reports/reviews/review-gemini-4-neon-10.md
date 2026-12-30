<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a head=247b5f636545dfe7a1b5ecef451e535af3736c19 at=2026-12-29T21:30:28.340Z -->
# Review: 1744-test-suite-signal-cleanup (closing review)
Verdict: fix first · risk: medium · 8 remaining ACs, 3 moved ACs · 3 findings (0 critical, 2 high, 1 medium)
Reviewer context: new session (Gemini 4 Neon on Antigravity; independent model family reviewing Claude Opus 5.6 closure preparation)

- Reviewed repository: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/umb/repositories/anton-abyzov/specwithcode` (`anton-abyzov/persi`, `main`)
- Reviewed worktree: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/umb` (`5ea6c185b`)
- Reviewed commit: `247b5f636545dfe7a1b5ecef451e535af3736c19` (includes PR `#2235` at `86f2e0928b` and PR `#2238` at `29f8c36b64`, both untouched in later commits up to `247b5f636545`)
- Prior finding closed: `review-gemini-4-neon-7.md` (`4-134`, `packages/client-runtime/src/connection/registry.test.ts` networkStatus guard) was restored in PR `#2238` (`29f8c36b64`), cleared in `review-gemini-4-neon-9.md`, and remains present at `247b5f636545`.
- Date: December 29, 2026

## [high] .specweave/increments/1744-test-suite-signal-cleanup/spec.md:40 false AC-07 claim and two lost verifiers in scripts/studio-verify/

When moving AC-07 to `2111`, `.specweave/increments/1744-test-suite-signal-cleanup/spec.md:40` states `"Every folder and verifier has a documented command. hands-welcome fails."` and `.specweave/increments/2111-test-cleanup-leftovers-jarvis-setup/spec.md:19` carries only `apps/web/tests/hands-welcome/verify.mjs`. At `247b5f636545dfe7a1b5ecef451e535af3736c19`, two files under `scripts/studio-verify/` are neither run by a workflow, nor documented in `docs/operations/checks.md`, nor deleted with a ledger row, nor tracked in `2111`:

1. `repositories/anton-abyzov/specwithcode/scripts/studio-verify/native-proof.mjs:1-110`: kept in T-04 (`.specweave/increments/1744-test-suite-signal-cleanup/reports/harness-map.md:401`) solely because three scripts imported it (`scripts/studio-projects/coordinator-quality.mjs`, `scripts/studio-projects/native-acceptance.mjs`, `scripts/studio-workspaces/verify.mjs`). All three callers were deleted in PR `#1457` (`63546add68`). Today `native-proof.mjs` has zero references anywhere in the repository (`git grep native-proof.mjs` returns empty).
2. `repositories/anton-abyzov/specwithcode/scripts/studio-verify/design-systems-easychamp.mjs:1-40`: an executable verifier kept as `keep-paired` (`reports/harness-map.md:13,383`) for `apps/server/src/design/systems/localSources.test.ts:4,79`, which is `describe.skipIf(receiptPath === undefined)` so CI never runs it. It has no workflow and no entry in `docs/operations/checks.md`.

Fix: Either document or delete both scripts (with a ledger row if deleted) in the app repo, or carry them into `2111-test-cleanup-leftovers-jarvis-setup/spec.md` AC-01 and correct `1744-test-suite-signal-cleanup/spec.md:40` so it does not claim every verifier has a documented command.

## [high] .specweave/increments/1744-test-suite-signal-cleanup/reports/verify.md:70,78,83-85 reports AC-05 as unqualified met, contradicting spec.md:60,65

`.specweave/increments/1744-test-suite-signal-cleanup/spec.md:51` records AC-05 as `"Built late"`, and `spec.md:60,65` states `"Neither row is a pass"` for the two accepted limits (`AC-10, full run before each merge` and `AC-05, second reading`, echoed in `ledger.jsonl:44`). Unlike AC-10 (`ledger.jsonl:43`, `"e":"accept-skip"`), AC-05's accepted limit was written only as a free-text `note` (`ledger.jsonl:44`). Because of that, `.specweave/increments/1744-test-suite-signal-cleanup/reports/verify.md:70,78` reports `8/8 met` and `AC-05 | x (tasks) | met`, `reports/verify.json:156-157` records `"acceptance": "met", "waivers": []`, and `reports/verify.md:83-85` lists only AC-10 under `Accepted skips (not verified)`. The verification report therefore claims AC-05 passed in full without a waiver, contradicting `spec.md:60`.

Fix: Record an `accept-skip` ledger entry on `AC-05` for the post-merge timing and single-reviewer limit on 543 of 569 clear verdicts (matching `ledger.jsonl:43`), then re-run `specweave verify` so `reports/verify.md` and `reports/verify.json` record AC-05 as accepted-with-limit rather than an unqualified `met`.

## [medium] .specweave/increments/1744-test-suite-signal-cleanup/reports/over-cut-review.md:18-58 does not list or link the 21 December 29 restores

AC-05 (`spec.md:28`) specifies that `"every restored sole guard is listed in reports/over-cut-review.md"`. The 21 guards restored in PR `#2238` are listed in `reports/over-cut-review-2026-12-29.md:19-41` and linked from `spec.md:51` and `final-report.md:6`, but `reports/over-cut-review.md` itself still ends its summary at December 12 without linking to or including the December 29 restores.

Fix: Add a brief December 29 addendum at the top of `reports/over-cut-review.md` linking `reports/over-cut-review-2026-12-29.md` (and listing the 21 restored guards).

## Criterion check summary

- **AC-01 (met):** `reports/baseline.md` records per-package executed counts, file counts, and wall time from a full `Checks` dispatch on `main` (documenting the nearest failure artifact `48095141999` for per-package breakdowns), plus a 1,000-run flake ledger (`reports/baseline-data/flake-by-file.tsv`, 515 completed PR runs, exceeding 600 total runs).
- **AC-02 (met):** `reports/rubric.md` states the keep bar, verdicts, and 16 delete categories applied across lanes.
- **AC-03 (met):** `reports/ledger/` holds TSV ledgers across all lanes, every file under 1,500 lines (max 788 lines) with the required schema.
- **AC-04 (met):** `scripts/studio-verify/test-audit/` at `247b5f636545` contains `apply.mjs`, `inventory.mjs`, `lib.mjs`, `cleanup.mjs`, `check-refs.mjs`, `README.md`, and `test-audit.test.mjs`, matching TypeScript AST `(describe path, title, occurrence)` atomically.
- **AC-05 (substantively protective; verify.md/over-cut-review.md gaps above):** All 590 remaining high-consequence applied cuts were read one by one on December 29 by Gemini 4 Neon (an independent model family from Claude) against `dc8dc56cb9` (`reports/ledger/reread-2026-12-29/verdicts.tsv`: 569 `clear`, 21 `restore`). Programmatic verification of all 569 `clear` citations against `dc8dc56cb9` found zero fabricated files (the two batch-2 non-existent paths noted in `over-cut-review-2026-12-29.md:15` are a path typo `projectConnections` for `project/connections` in `2-096` and an inline fixture string `apps/server/src/auth/session.ts` in `2-134`). All 21 restored guards merged in PR `#2238` (`29f8c36b64`) and survive at `247b5f636545`. The prose in `spec.md:51,60,65`, `final-report.md:6,8`, `over-cut-review-2026-12-29.md:15,17`, and `ledger.jsonl:44` is honest about post-merge timing and single-reviewer reliance on 543 of 569 clears; `verify.md` needs the `accept-skip` entry so it stops reporting AC-05 as unqualified `met`.
- **AC-08 (met):** Zero unconditional `.skip` or `.todo` tests remain at `247b5f636545` across TS/JS, `node:test`, Python, and Swift (excluding `.repos/` and rule/audit self-tests); remaining skips are conditional platform/capability guards and `oxlint-plugin-studio/test-signal-baseline.json` has 0 `no-unreasoned-skip` entries.
- **AC-09 (met):** `docs/internals/testing.md` states the keep bar and waiting rules; `AGENTS.md:29` and `.github/pull_request_template.md:38` point to it; all five `oxlint-plugin-studio` rules (`no-real-time-wait-in-tests`, `no-wall-clock-in-tests`, `no-test-timeout-or-retry`, `no-polling-loop-in-tests`, `no-unreasoned-skip`) are wired into `vite.config.ts:216-220` and `.github/workflows/checks.yml:268,358-360` with `oxlint-plugin-studio/test-signal-baseline.json`.
- **AC-11 (met):** `reports/final-report.md` gives before/after counts, wall time and flake rate per package, the PR list, restored guards, tests added, and an updated December 29 closing state.
- **Moved criteria (AC-06, AC-07, AC-10 -> `2111`):**
  - `AC-06 -> 2111 AC-03`: complete; every hard-evidence flaky suite in `baseline-data/flake-by-file.tsv` (`rerun_passed_same_sha >= 1`) was either fixed in `#1455` or carried into `2111 AC-03` (`AcpAdapterV2.test.ts`, `TelegramChannel.test.ts`, plus the two iOS suites).
  - `AC-07 -> 2111 AC-01`: incomplete; all 42 folders under `apps/web/tests/` are accounted for, but `scripts/studio-verify/native-proof.mjs` and `scripts/studio-verify/design-systems-easychamp.mjs` are lost (High finding 1).
  - `AC-10 -> 2111 AC-02 + accepted limit`: complete; full `Checks` dispatch `52552789748` on `main` at `247b5f636545` is green (43 jobs including `PR Gate (typecheck)`), `knip:check` (unused files and exports) moved to `2111 AC-02`, and the 12 missing pre-merge runs are recorded as an accepted limit (`spec.md:64`, `ledger.jsonl:43`, `verify.md:85`).

Nits: `reports/over-cut-review.md:22-57` lists 36 bullets (10 under `#1497` where line 13 says "restored nine" and `final-report.md:64` says "35 restored guards").
