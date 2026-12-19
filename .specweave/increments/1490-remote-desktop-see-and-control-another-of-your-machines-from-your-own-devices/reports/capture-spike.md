# Capture spike (T-01): what is kept

The measured report this increment names was written on November 25, 2026 but never committed: the umbrella ignores `reports/` folders (`.gitignore`), so each report needs a forced add, and this one did not get it. No copy is in the umbrella history (`git log --all` finds none) or on M5's disk. This file replaces it with what the spec and the shipped code still record. It holds no new measurement.

## Numbers kept in `spec.md` (Problem, item 1)

| What | Value |
|---|---|
| Path measured | `/usr/sbin/screencapture` to a temporary file, main display only |
| Time per capture on M5 | 0.5 to 0.8 s |
| Size | 3024x1986, about 750 KB as JPEG |

## Path chosen and shipped

- Electron `desktopCapturer` stills in the main process (ScreenCaptureKit underneath), with `/usr/sbin/screencapture` as the fallback (`plan.md` section 5, spec Approach). Shipped in app PR #955 (`129e0c63f`), `apps/desktop/src/screenShare/ScreenCapture.ts`.
- Frames, not video, for slices 1 and 2 (D-05). 1519 later sized capture to the viewer's window and compared pictures before encoding (1519 AC-05, AC-06).

## Same-user capture (Threat model)

The threat model's point that a process running as the same user can already take screenshots under the app's Screen Recording grant rests on that grant being per app, not per process tree. It is stated, not re-measured here.

## Not the same report

`../1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/reports/capture-spike.md` is a different spike: the viewing Mac's keyboard capture tap (November 30, 2026).
