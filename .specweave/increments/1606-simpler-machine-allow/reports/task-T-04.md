# T-04 receipts (recorded December 28, 2026)

- PR: https://github.com/anton-abyzov/persi/pull/1207, merged December 3, 2026 as `d6d23fcc25765e463a0f286ba5444286e3838169`. Reviewed head `d2ded9c88d0287ddeaa9dc9b499b1c2c0e14b607`.
- PR checks on the reviewed head: 13 pass, 11 skipping, 0 failing.
- The 16 changed files are identical between `d2ded9c88` and `d6d23fcc2` (`git diff --stat` is empty), so review round 4 (`Verdict: ship`) covers the merged code.
- Translations: the three new phrases are present in all 8 catalogs (de, es, fr, ja, ko, pt, ru, zh).
- Tests on `d6d23fcc2`, December 28: `vp test run --project unit src/i18n` plus the four settings test files, 6 files, 493 tests passed.
- Release: `git tag --contains d6d23fcc2` lists `v1.1.21` first. https://github.com/anton-abyzov/persi/releases/tag/v1.1.21 was published December 3, 2026 with 46 assets. Persi on M5 is 1.3.46.
- Release runs: the first macOS run, 47050398380, failed. The second, 47050412133, passed and published.

## Not green on the merged commit

`Platform tests` run 47054684863 failed on main at `d6d23fcc2`: Windows server-1 to server-5 and Windows desktop. The failing tests are `apps/desktop/src/artifactApps/ArtifactAppInstaller.icons.test.ts` and `apps/server/src/orchestration-v2/FullAccessApprovals.test.ts`. This increment changed only `apps/web`. The run did not execute on the parent commit, so there is no before reading.
