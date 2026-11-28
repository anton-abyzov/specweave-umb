# 1519 proof status, November 28, 2026

## Shipped

| PR | Merge commit | Released in |
|---|---|---|
| #1019, several sessions in their own windows, view count, picture | `ea7668757b3cca5ecb7e3c6e2568ba05d3e03927` | v1.0.465 |
| #1028, control (helper, grant, banner, input rules) | `51d234aec0957f088ff7825a9ad064ec381b7290` | v1.0.466 |

Both were confirmed with `bash scripts/release/request-release.sh --released <commit>`.

## Security review of #1028

Reviewer: Muse Wonder Full 1.0 (meta), reasoning effort high. It ran instead of Gemini 4 Neon and GPT-6.2 Sol, and `spec.md` (Review) records why.

| Round | Commit read | Verdict |
|---|---|---|
| 1 | `0881e4543`, in three slices | helper fix first, session ship, viewer fix first |
| 2 | `8f5989a92` | fix first |
| 3 | `4e2def6b7` | fix first |
| 4 | `6415bb98a` | fix first |
| 5 | `8222aff35` | ship |

Every finding was checked against the code and fixed before the next round. Records are in `reports/reviews/`. CI was green on the merged head, `3b9be8c26` (31 checks). One earlier failure was a LAN timing test that the diff does not touch.

## Not verified yet

The machine-level proofs need M5 unlocked. They are not done.

- **Not done:** the two-window screenshot (m1 plus a machine that shows "off").
  - Why: `CGSSessionScreenIsLocked` read 1 at every check from 06:45 to 08:35 EST.
  - Why: window capture returns nothing while the screen is locked.
- **Not done:** the before and after measurements over Connect from M5 to m1 (AC-07, `reports/picture-measurements.md`).
  - Measurements to take: frames per second, KB per frame, and capture-to-confirm time.
- **Not done:** the control request from M5 to m1.
  - Needs M5 unlocked and on v1.0.466.
  - Needs m1 on v1.0.466 or later.
  - Then the owner approves at m1: Touch ID for "Always allow control", plus the Accessibility grant if macOS asks.
- **Done since:** M5 updated itself to v1.0.467 (contains both PRs), with no update forced. It was unlocked later on November 28.

## Viewer device names (#1038)

Merged as `ef03e17e3` on November 28, 2026. Version 1.0.468 does not contain it. 1.0.469 contains it.

- Run 46179679315 failed in `publish-private` (TLS handshake timeout).
- Run 46185363352 resumed it and failed when the release Mac's runner dropped mid-step, while m1 was unreachable at about 16:00 EST.
- Run 46188349360 is resuming it now.

## Control reasons and trackpad-like scrolling (#1042)

Merged as `0f4ad0a5d` on November 28, 2026, with CI green on `15f6a6ba8` (28 checks). The release request joined run 46185363352, which is queued behind 1.0.469.

- **Root cause of the missing Request control:** macOS denied m1's app at the session start (four `authValue=0` checks at 14:38:10 EST), and 1.0.467 never checked again. See `control-missing-root-cause.md`.
- **Research:** `scroll-gesture-research.md`.
- **Review:** Muse Wonder Full 1.0 at high effort, in `reviews/review-muse-wonder-full-1.0-4.md`.
  - Its one must-fix (web test fixture types) is fixed.
  - Both should-fixes are fixed: control that becomes blocked now stops, and fractional line wheels add up.
  - The nits are fixed.
- **Fixture evidence:** `control-fixture/`.
- **Still to do:** the owner's real check of trackpad scroll, swipe and pinch over control.

## macOS list name and stale switch (#1045)

Merged as `53c9330ad` on November 28, 2026, with CI green on `d2d590237` (30 checks). Its release request joined run 46192567962, queued behind 1.0.469.

PR #1045 makes the messages name the list as each Mac's macOS shows it: "Device Control and Data Access" on macOS 27, "Accessibility" before. When the switch reads as on but macOS refuses the app, the viewer and Settings say so and give the remove-and-re-add step. Settings adds **Reset and ask again**.

- **m1's readings:** the root cause report has the four denied checks, the signing requirement and macOS 27.2.1.
- **Fixture evidence:** `control-list-fixture/`.
- **Review:** Muse Wonder Full 1.0 at high effort, in `reviews/review-muse-wonder-full-1.0-5.md`.
  - Verdict: ship, with no must-fix.
  - Two should-fixes are fixed: a reset note no longer outlives the Mac's answer, and the text names Reset only where it is offered.
  - The third should-fix (more tests) is partly done: the fixture now covers a refused reset and a reset followed by Allowed.
- **Release 1.0.469 (#1038):** run 46188349360 failed on the release Mac's network (`fetch failed`, `ETIMEDOUT`, `ENOTFOUND`). Run 46191913975 is resuming it.

## Released in v1.0.469

Run 46195295965 shipped v1.0.469 on November 28, 2026. `bash scripts/release/request-release.sh --released <commit>` confirms that each of these merge commits is in it:

| PR | Merge commit |
|---|---|
| #1038 viewer device names | `ef03e17e3` |
| #1042 control reasons, trackpad-like scrolling | `0f4ad0a5d` |
| #1045 macOS list name, stale switch | `53c9330ad` |
| #1051 release build retries the SPDX download | `d092cbd32` |

### Why it took four tries

Three runs before it failed on the release Mac's network:

- a TLS handshake timeout in `publish-private`;
- two web builds that died on a bare SPDX license `fetch` (`ETIMEDOUT`), which #1051 now retries;
- an Apple notarization request that timed out.

m1 also rebooted at 16:01 EST. Its Wi-Fi showed gateway pings up to 11.5 s, with 20% packet loss.
