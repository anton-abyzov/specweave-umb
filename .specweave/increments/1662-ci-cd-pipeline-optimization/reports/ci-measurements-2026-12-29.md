# CI speed after the changes, measured December 29, 2026

**1662 stays open.** The target was twice as fast. The app reached 1.49 times at the median, and its slowest runs got slower. The platform unit tests got slower too.

```chart
bars | Median speed-up | times
SpecWeave docs on a pull request | 5.02
SpecWeave docs deploy | 2.63
App pull request | 1.49
Platform unit tests | 0.85
```

A value below 1 means slower than before. The target is 2.

| Criterion | State | Evidence |
|---|---|---|
| AC-01 app | Failed | Time until a green push could merge went from a median of 842 s (381 pushes, December 18 to 25) to 564 s (150 pushes, December 27 to 29). The 95th percentile went from 1,199 s to 2,421 s. |
| AC-02 SpecWeave | Supported | English-only docs check: 730.5 s (16 runs) to 145.5 s (24 runs). Deploy: 723.5 s to 275 s. Deploys in 14 days: 192 to 35. Repeat deploys of the same commit and release: 15 to 1. Watcher runs: 1,786 to 672. |
| AC-03 vskill | Met | One job matrix instead of four. Runner minutes 2.01 times lower on the pull request, 1.88 times on the push. |
| AC-04 platform | Failed | Unit tests: 285 s to 335 s (19 runs), 11.01 minutes to between 10.7 and 13.8. The two end-to-end workflows: 226 s to 202 s and 248 s to 225 s. |
| AC-05 anymodel | Met | New pushes cancel older runs. Still green. |
| AC-06 reports and merges | Partly | Pull requests are reviewed and merged. The billed cost of the private repository is not available. The app was billed $0. |

## What makes the app slow now

- iOS Device Layout has a median of 2,615 s and Android 1,754 s. They set the slowest runs.
- A full run of Checks is 2.15 to 2.33 times faster without a queue and 1.57 times with one. It uses 57% more runner minutes (94.0 to 147.9).

## Limits of these numbers

- The full-locale docs check has one run after the change: 854 s to 661 s.
- The December 12 note counted no repeat deploys, in shorter windows. The count here uses all 520 releases and their asset uploads.
- The app comparison uses different days and different pull requests.

## Next step

1. Shorten iOS Device Layout: build once, then split the device sizes over several runners.
2. Do the same check for Android.
3. Bring the platform unit tests below 143 s, starting with the slowest shard (T-09).
