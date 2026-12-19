<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=deep repo=repositories/anton-abyzov/specwithcode base=a8075446b781ef3950bd33796d89db7cf8be0685 head=a8075446b781ef3950bd33796d89db7cf8be0685 at=2026-12-19T05:24:46.249Z -->
# Review: 1519 Remote desktop sessions, picture, readiness, and control (post-verify closing)
Verdict: ship · risk: low · 25 files · 2 findings (0 critical, 0 high, 0 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity, post-verify closing review)

- **Date**: December 19, 2026
- **Increment**: `1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control`
- **Repository**: `repositories/anton-abyzov/specwithcode`
- **Reviewed range**: `9b7f483f448a7d3a5ba77c75fb524560b895eceb..a8075446b781ef3950bd33796d89db7cf8be0685` (PR #1868 head `a8075446b781ef3950bd33796d89db7cf8be0685`, merged as `98c0cf310491f0f85d244bc3f66ab4e0e216f28b`; confirmed zero diff in `screenShare/`, `native/screen-control/`, `ipc/methods/screenShare.ts`, and `packages/contracts/src/screenShare.ts` between `a8075446b781` and `98c0cf310491`)
- **Prior review**: `reports/reviews/review-gemini-4-neon-1.md` (`ship` at `9b7f483f448a`, December 12, 2026)

## Verification Summary

| Check | Status | Evidence |
| --- | --- | --- |
| `reports/verify.json` | Pass | `ok: true`, `strictClose.errors: []`, ran December 19, 2026 (`2026-12-19T05:18:53.867Z`), 5/5 commands exit 0 (3 local umbrella self-tests + 2 app `ownerCommands` backed by green GitHub CI on `anton-abyzov/persi@a8075446b781`). |
| `spec.md` AC grouping (D-21) | Pass | `AC-G1`..`AC-G5` preserve all 54 original `AC-01`..`AC-54` verbatim as `Detail` lines (0 character differences against `HEAD`); every task retains its original `AC-NN` citations. |
| `ledger.jsonl` and skips | Pass | 12/14 tasks done, 2 skipped (`T-05`, `T-10`) with owner-only justifications (D-16, AC-18); `AC-35` recorded as `accept-skip` (`superseded-by-d17`, authorized by Anton November 30 and December 18, 2026); `ledgerMalformed: 0`. |
| Proof limits honesty | Pass | `spec.md:221-235` explicitly states AC-16/AC-54 were met post-merge, AC-09 used an ad-hoc signed probe, `reports/picture-measurements.md` does not exist, and owner-only live checks (real Touch ID, packaged Stop, AC-07 numbers, AC-37 real `Cmd+Tab`, AC-47 auto-hidden Dock, signed capture) remain open and un-relabeled. |
| Lock boundary & D-19 | Pass | `spec.md:153,233` mark D-02 and lock clauses superseded by D-19 for a future remote-unlock increment ("nothing here does"); `screenShareSession.logic.ts` lock gating and `native/screen-control/` (0 diff since `9b7f483f448a`) are unchanged. |
| Screen-share diff (`9b7f483f448a..a8075446b781`) | Pass | 25 files under `screenShare/` + `ipc/methods/screenShare.ts` + `docs/studio/screen-sharing.md` audited; no regression to control, multi-window, readiness, keyboard, agent refusal, or lock-boundary rules. |

## Diff Review (`9b7f483f448a..a8075446b781`)

- **PR #1868 (`device_removed`, `wrong_machine`, attempt times & expand)** (`ScreenShareHttp.ts:394-470`, `ScreenShareRelay.ts:342-478`, `ScreenShareHost.ts:70-81,285`, `screenShareSession.logic.ts:546-549`, `screenShareClient.ts:441-468`, `screenViewer.logic.ts:71-72,749-751,968-973,1040`, `ScreenViewer.tsx:249-252`, `ScreenShareSettings.tsx:69-97,367,395-396,570-625`, `packages/contracts/src/screenShare.ts:733-737`):
  - Viewer socket races `send`/`receive`/`untilOver` with `auth.watchSessionEnd(session)` and infallible `trust.isApproved(viewerKey)`. Removed devices close both viewer (`4410`/`4403`, `"device_removed"`) and host (`{ t: "closed", sid, reason: "device_removed" }`); sign-in expiry while still approved stays `4401` `"Session ended"`.
  - `ScreenShareHost.ts:70-81` restricts relay-supplied close reasons to `RELAY_END_REASONS` (`device_removed`, `protocol_error`, `viewer_silent`, `handshake_failed`, `time_limit`), preventing a server from spoofing host-owned audit outcomes (`denied`, `wrong_code`, etc.).
  - `screenShareClient.ts:443,468` classifies mismatched `environmentId` in `prove` or `open` as `wrong_machine` (warning styling, non-retryable, nothing signed or shown).
  - `ScreenShareSettings.tsx` displays start/end timestamps and expands stored attempts past 8 without altering AC-21/AC-22 permission recovery rows.
- **Live Control / Ask Persi mutual exclusion (1874, 1884)** (`ScreenControlDeps.ts:114-143`, `ScreenViewerWindows.ts:141-210`, `screenViewing.logic.ts:67-86`, `screenShareSession.logic.ts:145-150,361,452-453,1115-1116`, `ipc/methods/screenShare.ts:207-208,282-284,574-575,748-751`, `ViewScreenButton.tsx:104-111`):
  - `ScreenControlDeps.ts:114-135` reserves `liveControlGate.reserveController()` synchronously before helper spawn and releases via `link.stop().finally(release)` / `started.exited.finally(release)`. All exit paths in `screenShareSession.logic.ts:1423,1426,1635,1642,1690` settle the stop/exited promise (`teardown()` attaches rejection handlers at lines `399-402`), so reservations do not leak.
  - `screenViewing.logic.ts:67-86` adds `beginOpening()` refcounting so `active()` is `true` during async viewer window creation, strengthening AC-03 computer-use pause.
  - `screenShareSession.logic.ts:452-453,1115-1116` takes viewer admission synchronously in `opened()` and releases it after `helperGone` settles.
- **Watchdog clock injection (1906)** (`ScreenCaptureKeys.ts:12-171`): injects `ScreenCaptureKeysClock` defaulting to `performance.now`/`setInterval`/`clearInterval`/`setImmediate`; runtime behavior under `defaultClock` is unchanged and AC-38 disarm semantics are intact.
- **Prior review follow-ups outside 1519's files**: The two non-blocking recovery races in `apps/desktop/src/updates/DesktopUpdates.ts` (now at lines `1495-1501` and `1533-1535`) remain outside 1519's files and do not affect any screen-share security boundary.

## Findings

### [low] `.specweave/increments/1519-remote-desktop-several-sessions-in-their-own-windows-better-picture-then-control/spec.md:172` (and `:232`) — D-20 cites obsolete `computerUse/MacComputerUse.ts` import path

D-20 states that `ScreenControlDeps.ts` and `ipc/methods/screenShare.ts` import `currentPermissions` from `computerUse/MacComputerUse.ts` and lifts 1490 AC-10 for that reader. At `a8075446b781`, both `repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenControlDeps.ts:17` and `repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts:47` instead import `currentPermissions` from `apps/desktop/src/permissions/currentPermissions.ts`, and `apps/desktop/src/screenShare/screenShareImports.test.ts:20-27` enforces that the screen-share host imports nothing from `computerUse`. The code is stricter than D-20 describes; no behavior, data, or security regression.

### [low] `repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerRun.tsx:155-156` — in-window `"busy"` answer renders generic failure text

When Ask Persi holds the screen, `ipc/methods/screenShare.ts:207-208` returns `"busy"` from `beginView`. `ScreenViewerRun.tsx:155-156` maps any non-`"ok"` / non-`"elsewhere"` answer to `"failed"` ("Could not open the screen of {machine}. Try again."), whereas `ViewScreenButton.tsx:104-111` shows a specific toast naming Ask Persi for `openViewer`. The isolation boundary holds (no session opens and no remote screen is shown); this is a minor copy gap introduced by 1884, not a 1519 regression.

Nits: none.
