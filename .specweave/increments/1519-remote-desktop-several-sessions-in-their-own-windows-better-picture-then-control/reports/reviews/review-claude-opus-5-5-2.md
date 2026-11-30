<!-- specweave review: reviewer=claude-opus-5-5 model=claude-opus-5-5 family=claude author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=c1c636001e07a7309b4300de505ad5a41d2b2bae head=a3d87a4b88130673558fa7ddd4f7112b7346e72d at=2026-11-30T18:13:58.870Z -->
# Review: 1519 T-12, PR #1100 round 2 (viewer name on the controlled Mac)
Verdict: ship · risk: low · 17 files · 1 finding (1 low)
Reviewer context: new session, Claude Opus 5.5 on Claude. Per the brief the code was written by GPT-6.2 (OpenAI), which makes this the cross-family review.

Reviewed commit: `a3d87a4b88130673558fa7ddd4f7112b7346e72d` (branch `screen-share-viewer-name`). Fixes since round 1: `git diff d5c911045 a3d87a4b8` (`19b431dab`, `a3d87a4b8`), then the whole PR, `git diff origin/main...a3d87a4b8`. Export with its own install: `/Users/anton/.specwithcode/m4/scratch/2026-11-30-pr1100-review-2/` (logs `tsc-web.log`, `tsc-desktop.log`, `test-web.log`, `test-rest.log`, `probe.log`).

## Round 1 findings

1. **[high] web typecheck, fixed.** `apps/web/src/components/screenShare/viewerVouch.logic.test.ts:68-75` now builds both deferreds with `new Promise<void>((resolve) => ...)`; no `withResolvers` is left. `tsc --noEmit --project apps/web/tsconfig.json` exits 0 with no diagnostics, and `PR Gate (typecheck)` passed on GitHub for `a3d87a4b8`.
2. **[low] quote breakout in the banner, mostly fixed.** `apps/desktop/src/screenShare/screenShareWindows.logic.ts:39` removes `"`, `‘ ’ “ ”` and `( )` before cleaning and escaping. The round 1 example (`M5" (Office Mac, ID Q4MX`) now renders `calls itself "M5 Office Mac, ID Q4MX" (ID VEE7)`, covered by the test at `screenShareWindows.logic.test.ts:83-86`. Look-alike characters still pass; see the finding below.
3. **[low, plausible] 6 s wait on every machine request, fixed.** `requestMachine` (`apps/web/src/components/screenShare/screenShareBrowser.ts:189-198`) waits for a prepared connection only when a signal is passed, and only the announce path's `sign` and `deliver` pass one (lines 266 and 270-275). `readMachineReadiness` (line 341) and `askMachineToSetUp` through `postToMachine` (line 242) read the prepared connection at once, as on `main`. `announceFrom` (lines 254-259) returns no announcement when the desktop runs without its local server (`isLocalEnvironmentDisabled`, `apps/web/src/localEnvironment.ts:7-9`), so such a window no longer waits 6 s for a primary that never comes. The new `screenShareBrowser.test.ts` shows both under fake timers: the readiness and setup calls resolve without the clock moving, and the disabled-local window gets no `announce`.

No new problem from the fixes: an abort during the prepared-connection wait rejects inside `attempt`, which resolves `failed` after the timeout has already resolved `timed_out` (`viewerVouch.logic.ts:68-76`), so the result and the socket open are unchanged.

## [low] apps/desktop/src/screenShare/screenShareWindows.logic.ts:39 look-alike quotes and brackets still pass the banner claim

The strip list is exact characters, so fullwidth and other look-alikes survive. Rendered at `a3d87a4b8` (`probe.log`):

```
"M5＂ （Office Mac, ID Q4MX"  => A Mac, calls itself "M5＂ （Office Mac, ID Q4MX" (ID VEE7)
"M5» «Office Mac, ID Q4MX"   => A Mac, calls itself "M5» «Office Mac, ID Q4MX" (ID VEE7)
"M5″ ﹙Office Mac, ID Q4MX"   => A Mac, calls itself "M5″ ﹙Office Mac, ID Q4MX" (ID VEE7)
```

Impact is smaller than round 1's: fullwidth `＂（` and `﹙` read as different glyphs in the banner font, the approved label and "calls itself" still lead the line, the real ID still follows, and nothing is authorized on the claim. The owner rule (a claimed name is never shown as verified) still holds. Fix if wanted: keep only letters, digits, spaces and `-_.,'` in the claim (an allow list), or put the claim in its own styled element instead of inline quotes.

## Whole-PR pass

- **Owner rules.** D-01, D-02 and D-05 paths are untouched by this PR: no change to how sharing turns on, to capture of the lock screen, or to the control grant. No agent path to the screen is added; the new HTTP use is the window's own Connect session to the vouch and link endpoints, unchanged on the server side since round 1.
- **Claimed name shown as verified.** Only in `bannerView` when `standIn && !machine && claimedLabel` (`screenShareSession.logic.ts:1103-1105`), always after the approved label and inside "calls itself" (`screenShareWindows.logic.ts:36-40`). The prompt's "It now calls itself ..." line (`screenShareWindows.logic.ts:52-62`) is unchanged from `main`.
- **Public repository.** No personal paths or new machine names in added lines (`git diff origin/main...a3d87a4b8 | grep '^+'`).
- **File size.** Largest changed file `apps/desktop/src/screenShare/screenShareSession.logic.ts`, 1,416 lines.

## Checks run

- `vp test run` on the 7 changed test files at `a3d87a4b8`: 88 of 88 passed (web 9 of 9, the rest 79 of 79).
- `tsc --noEmit`: `apps/web` exit 0, `apps/desktop` exit 0.
- GitHub checks on `a3d87a4b8`: every required check passed (typecheck, web 1/2 and 2/2, server 1/3 to 3/3, packages, install-and-launch on macOS, Linux and Windows); none failing or pending.

Nits: a claim made only of stripped characters (`""""`) renders as `calls itself "Unnamed device"` (`screenShareWindows.logic.ts:39` with `displayName` line 24), because `bannerView` tests the claim before stripping; the round 1 comment nit at `viewerVouch.logic.ts:8` (no mention of the 6 s give-up) is still there.
