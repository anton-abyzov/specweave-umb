# T-02: test audit tooling and the packages/shared pilot

December 9, 2026.

| | Before | After |
|---|---|---|
| `packages/shared` test files | 211 | 204 |
| Static cases | 2,816 | 2,457 |
| Executed tests | 3,578 | 3,069 |
| Package test wall time | about 20 s | about 20 s (two slow cases are `fix` rows) |

## Delivered

- Tool: `scripts/studio-verify/test-audit/` (`inventory.mjs`, `apply.mjs`, `check-refs.mjs`, `cleanup.mjs`, `lib.mjs`, `README.md`, 10 `node:test` tests). Merged in https://github.com/anton-abyzov/specwithcode/pull/1448 (`25a8793f9`).
- Pilot purge: https://github.com/anton-abyzov/specwithcode/pull/1454.
- Ledger: `reports/ledger/pilot-shared/chunk-01.tsv` to `chunk-16.tsv` (applied) and `chunk-NN.over-cut-review.tsv` (waiting).
- Notes: `reports/pilot-shared.md` (counts, rows that wait, audit time, tool limits, rubric changes), `reports/missing-coverage-pilot-shared.md`.

## Checks on the pilot branch

- `check-refs.mjs --git`: 7 deleted test files, 0 references, 0 packages left without tests.
- Package tests: 3,068 of 3,069 pass. The failure is the `htmlRender.test.ts` 1 s wall-clock case, which fails the same way on main on a loaded machine and has a `fix` row.
- Typecheck gate (`scripts/studio-verify/typecheck-gate.sh`, under the heavy-check gate): 15 packages, 0 new diagnostics.
- knip: the `files,dependencies` stage reports 17 unused files that are all outside this change. The `--exports` stage reported 13 new `packages/shared` exports, which were un-exported or deleted, after which it reports none new against the audited base. The `--exports` stage reports 1,464 exports on main already; that backlog is out of scope.
- PR Gate full matrix and a dispatched `checks.yml` run, both green on `3f097af96` (one `AcpRegistryAdapterV2` server test failed once on an earlier commit and passed on rerun). Merged as `02d0f8e76`.
