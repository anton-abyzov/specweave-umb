## December 13, 2026. T-11 mobile draft recovery

[App PR 1647](https://github.com/anton-abyzov/specwithcode/pull/1647) merged as `7fb339ae80a819e32dca3f040755b4c596b45e38`. All four changed files match the reviewed head `584a1ade3274f15cbd241524f1c091c0fa1b0360`. The composer binds the saved machine and project after disk hydration. A missing catalog entry disables Start and blocks enqueue until the exact project arrives or the user picks an alternative.

Gemini 4 Neon on Antigravity returned ship, with no critical or high findings. Three medium concerns remain around raw project IDs and title matches, transient fallback and disk errors during hydration, and mounted-screen coverage. The review is in `/Users/antonabyzov/Projects/github/specweave-umb/.specweave/increments/1073-show-only-active-projects-in-pickers/reports/reviews/review-gemini-4-neon-1.md`.

The five focused suites passed 130 tests. The PR had eight successful jobs and thirteen skipped, including native, web and server jobs. See `/Users/antonabyzov/Projects/github/specweave-umb/.specweave/increments/1073-show-only-active-projects-in-pickers/reports/focused.log` and `/Users/antonabyzov/Projects/github/specweave-umb/.specweave/increments/1073-show-only-active-projects-in-pickers/reports/pr-1647-584a1ad.json`.

Headless Persi preview exercised the actual web Code Review menus on the reviewed branch with synthetic data and the fixture from `63546add6^`. The picker sources match the merge. The 1280 × 800 desktop menu retained Archived as checked and disabled. At 390 × 844 the narrow menu retained Automated as unavailable and disabled. Selecting the second laptop checkout produced `machine-a:second`. Accessibility trees and screenshots are saved on m1.

- `/Users/antonabyzov/Projects/github/specweave-umb/.specweave/increments/1073-show-only-active-projects-in-pickers/reports/desktop-archived.png`
- `/Users/antonabyzov/Projects/github/specweave-umb/.specweave/increments/1073-show-only-active-projects-in-pickers/reports/narrow-automated.png`
- `/Users/antonabyzov/Projects/github/specweave-umb/.specweave/increments/1073-show-only-active-projects-in-pickers/reports/narrow-reselected.png`

Closure remains open for the native simulator, strict verification, coordinated deployment and installed acceptance of this fix. The October installed evidence predates T-11.

## Verification on the merge commit

The verification copy on m1 ran both owner commands at `7fb339ae80a819e32dca3f040755b4c596b45e38`. All 18 first-stage jobs passed on retry after restoring the Linux helper's tracked executable permissions. Six server shards covered 1,716 files, with 22,351 tests passed, 70 skipped and zero failures.

- [First-stage log](owner-passed.log)
- [Server results](server-shards-summary.json)
- [Initial failure and correction](verification-mode.md)

The strict verifier recognizes the first-stage result. The configured server command uses `$(mktemp -d)`, so the expanded output directory in the runner receipt does not match the literal command. Strict verification remains separate. The installed version on m1 was `1.1.82`, 53 commits before the merge. No device or release changes were made.
