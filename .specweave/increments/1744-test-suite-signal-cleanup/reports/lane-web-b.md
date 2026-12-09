# Lane web-b report (increment 1744 T-10)

Scope: `apps/web/src` except `components/studio`, `components/settings`, `components/chat` (lane web-a), plus `apps/web/vite`. Audited against `origin/main` at 529580a60, rebased to current main before the PRs.

| | Before | After |
|---|---|---|
| Test files | 991 | 969 |
| Static cases (lane) | 10,455 | 9,152 |
| of which studio/ | 1,722 | 1,550 |
| of which components/ (outside web-a folders) | see PR #1472 | 4,446 |
| of which rest (root, lib, hooks, cloud, browser...) | | 3,156 |

Executed counts and wall seconds come from the `Checks` run on each PR branch (pending at the time of writing; the runner queue was backed up). Table rows cut (each-row) come on top of the static case count.

Rows: 1,765 delete rows read, 1,585 applied (cases, table rows, 24 whole files), 180 moved to hold by the Neon-pattern re-check (`*.recheck-hold.tsv`, 118 files), 208 held for over-cut review (`*.over-cut-review.tsv`, 54 files), 84 trim rows and 2 fix rows done by hand, 1 fold not applied.

Categories of applied rows are in the ledgers (mostly copy-style, duplicate, each-row, mock-mirror, trivial, exotic-edge).

Cross-check: 22 readers over 5-batch groups sampled about 10% of delete rows; agreement about 95% (one to two reversals per group where a test was the only guard, e.g. `resolveRelayClerkTokenOptions`, `setSlideNotes`, sample-brand names guard). Reversed rows were restored.

Addendum re-check (four Neon patterns: round-trip-only twins, separate enum predicates, address/scheme/path allowlist rows, only direct test of a gated helper): 24 readers re-read all 1,765 delete rows; 180 doubtful rows (10%) are held in `ledger/web-b/*.recheck-hold.tsv`, 114 of them "duplicate", 32 each-row.

Late files (PR #1455 merged): `screenShareClient.test.ts` kept whole (21 cases: key proof, nonce, tamper, refusals); `SheetView.test.tsx` 1 delete and 3 trims (`111-late.tsv`).

Other: `vite/excalidrawAssets.test.ts` (whiteboard frame CSP) wired into the web unit project (`apps/web/vite.config.ts`), 3 tests pass. knip `--include exports`: no new unused exports in apps/web. Typecheck gate on apps/web: 0 new diagnostics. `shardWeights.json` lists no web file. `check-refs`: 0 references, no emptied package.

Ledgers: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/web-b/`

Missing coverage noted: none new from readers beyond what the re-check kept.

PRs (open until CI is green): #1471 studio (76 files), #1472 components (258), #1473 rest (170). Merge SHAs: see below once merged.
