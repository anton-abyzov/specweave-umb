# Lane small (T-11), December 10, 2026

Audited commit: `origin/main` at `529580a60`. 73 reader batches (about 15 files each), 17 cross-check readers, 7 PRs. Ledgers: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/small/` (`<chunk>.tsv` applied; `<chunk>.over-cut-review.tsv` and `<pkg>-recheck.over-cut-review.tsv` held).

## PRs and counts

| Slice | PR | Merge SHA | Static cases before to after | Executed before to after |
|---|---|---|---|---|
| apps/desktop | #1468 | `600c64b7d33fd827ad7700081a76f56f5321a373` | 3,101 to 2,927 | 3,628 to 3,426 |
| apps/mobile | #1466 | `08c4f5f1b6039fac5b7cf2ce2c127604a865b791` | 1,872 to 1,695 | 2,182 to 1,966 |
| infra/relay | #1475 | `891c672503e81348e4887ba749b9b89b90ac8164` | 709 to 702 | about 767 to 760 |
| packages/client-runtime | #1476 | `077d3db21f158277af9c567276d36dbaf3e285bc` | 1,907 to 1,849 | 2,674 to 2,486 |
| packages/contracts | #1469 | `7c3b9babf4837c10faf0a200c098db3e38c1316c` | 878 to 832 | 1,095 to 1,025 |
| scripts | #1470 | `fbf5805fb33289938c363fa566a35b12f37f25e6` | 1,103 to 942 | 1,156 to 983 |
| ssh, chrome-extension, marketing, .github/scripts | #1474 | `9c4c8e7a938148370be956c229ab1f778477a54b` | 119 to 99 | about 19 fewer |

Executed counts are inventory estimates; CI totals were not collected per package. Wall seconds per file were not measured.

## Held rows

- Over-cut files written by readers: 483 rows (all `delete`/`fold` in high-consequence areas). Not applied.
- Recheck holds (Neon addendum patterns), moved out of the applied ledgers before the final apply: 156 rows (desktop 23, mobile 26, relay 5, client-runtime 78, contracts 7, scripts 13, misc 3 hold files `<pkg>-recheck.over-cut-review.tsv`).
- `fix` rows not applied: desktop 4, mobile 1, contracts 1, scripts 2 (wall-clock and fixed-sleep tests; T-03 style fixes).
- Trims applied by hand: 55 across the PRs. One deviation: mobile `voiceInputFreezesEditor` assertions kept, because the claimed twin does not cover that function.

## Cross-check

17 readers sampled 199 delete rows and reversed 11: agreement 94.5%.

## Categories

Mostly copy-style, each-row, duplicate, trivial and exotic-edge (per ledger `category` column). Desktop update, IPC permission and auth, mobile pairing, relay auth and delivery, contracts wire schemas and client-runtime sync cuts all went to held files.

## Not covered or not done

- Skipped files owned by other open PRs: `scripts/release/verify-built-app.test.mjs` (#1455, since merged; not re-audited) and the five `oxlint-plugin-studio/rules/*.test.ts` of #1452 (still open). Not audited this round.
- `native/kde-snap-shot/src/*.test.ts` (5 cases that run in no job): no wiring or ledger row yet.
- Python tests (`.github/scripts/stage-preview-bundle.test.py` and others) are not parsed by the inventory and were not audited.
- Knip un-exports: none needed in any PR (CI knip clean). Local typecheck-gate ran only for mobile; the rest relied on CI because the shared checks copy was busy.
- `apps/mobile` PR Gate sat about 3 hours on runner capacity; all merged on green PR checks plus a green or near-complete `checks.yml` dispatch (desktop's dispatch run 48416647158 had one runner-starved job pending when #1468 auto-merged; no job failed; scripts had one macOS job pending).
- Missing coverage noted in `reports/missing-coverage.md` (lane small section).
