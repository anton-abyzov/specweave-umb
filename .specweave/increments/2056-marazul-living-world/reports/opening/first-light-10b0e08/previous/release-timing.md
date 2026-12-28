# Release timing reference for the old build

[Source](/Users/anton/Projects/github/specweave-umb/tidebreak-run/.specweave/reports/threads/2026-12-26-tidebreak-run-high-preset-startup-4467a7-37a3df.md)

## Results with host load

The values in parentheses are **median host CPU busy % and median one-minute load average** for the named interval. The M5 has 18 logical CPUs. Each run started with all three heavy slots free. After the probe took one slot, the other two stayed free at every sample.

| Measure | Earlier `5b6b6f5` | Later `7ea96ea` |
|---|---:|---:|
| Just before navigation | 8.28% · 1.61 | 6.88% · 3.80 |
| Navigation to ready flag | 286.870 s (13.86% · 4.73) | 305.836 s (13.38% · 4.68) |
| Navigation to front menu | 313.008 s (14.63% · 4.91) | 328.500 s (14.19% · 4.69) |
| Menu to confirmed focus | 38.946 s (27.44% · 5.96) | 25.854 s (30.58% · 6.05) |
| Navigation to confirmed focus, target ≤10 s | 351.953 s (16.17% · 5.13) | 354.355 s (14.67% · 4.74) |
| Free roam selection to movement, target ≤1 s | 23.311 s (55.45% · 7.04) | 21.490 s (55.47% · 6.64) |
| First 60 s after movement | 7 intervals (56.97% · 9.60) | 7 intervals (57.15% · 9.72) |
| First minute p95 / p99 / worst, targets ≤16.7 / ≤33.3 / ≤100 ms | 9295 / 9295 / 9295 ms | 9098.4 / 9098.4 / 9098.4 ms |
| Longest main-thread task in that minute, target ≤100 ms | 9294 ms | 9096 ms |
| Camera preparation | 193.503 s (12.27% · 3.98) | 225.555 s (11.71% · 4.30) |
| Longest task before the menu | 105.658 s (11.30% · 5.27) | 122.054 s (11.55% · 3.85) |

The down arrow was scheduled as a zero-delay task when the probe first saw the front menu. It waited **26.398 s** on the earlier build and **25.485 s** on the later build. The overlapping main-thread tasks lasted 26.397 s and 25.483 s. Once the simulated event ran, focus changed from Play the story to Free roam in 0.6 ms on both builds. The next callback confirmed focus 12.547 s and 0.369 s later. This measures event-loop availability and a DOM response. It cannot give physical input-to-display latency.

Both selections closed the menu immediately. Forward input moved the character 9.69 cm in each run before the probe released W. The later build saved 1.821 s after selection. The full visits reached movement at 385.579 and 392.909 s, so the later visit took 7.331 s longer overall. Those totals include a scheduled 33 s title dwell that overran to different lengths as frames stalled. Use the separate menu and control timings for comparison.
