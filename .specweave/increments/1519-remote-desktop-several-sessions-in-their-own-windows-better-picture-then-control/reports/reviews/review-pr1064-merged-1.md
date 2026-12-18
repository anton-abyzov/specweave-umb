# Review: PR #1064 merged code (`1a5cbcbea`), readiness

Verdict: fix first on the server and web slices; ship on the desktop slice. Three must-fix findings.

The owner asked for Muse Wonder Full 1.0 at high effort, on November 29, 2026, after 7:00 PM EST. It could not run:

- on M5, `model muse-wonder-full-1.0 does not exist or you lack access`;
- on m4, "The provider ended this turn with an error but sent no details";
- on m1, it failed twice.

The m1 thread then fell back to Claude Opus 5.5, which wrote this review. It is the same model family as the author, so it is not the cross-family Muse review the owner asked for. The ship review of the fixes (PR #1089) is by GPT-6.2-Sol.

Source read at `origin/main` = `45f4fdb44`, without running tests. The #1085 changes to the same files were excluded.

## Slice 1, server: fix first

- **Must-fix (AC-18), fixed in #1089:** a 401 refusal is not logged. In `apps/server/src/screenShare/ScreenShareHttp.ts:445-446`, a request that is not signed in, or comes from an unapproved Connect device, leaves no line. Only the `personDeviceOf` refusal is logged.
- Should-fix: `Effect.option` turns `ServerAuthInternalError` into 401, so the web says "not on the approved list" for a server fault.
- Should-fix: the routes do not require `AuthOrchestrationReadScope` or an expiring session, as the view socket does. An approved device is still required, so AC-18 holds.
- Should-fix: the refusal test's "agent worker grant" is refused by `rejectMcpClientAudience` before the coordinator check runs. No management key is tried, and no log line is asserted.
- Should-fix: the route-guard regex in `noAgentPath.test.ts` does not name `SCREEN_SHARE_ASK_SETUP_PATH` and its readiness counterpart.
- Nit: `control` and `controlList` accept any string up to 40 characters.
- Nit: the 10-minute ask window is spent before the send.

## Slice 2, desktop: ship

- Should-fix: "Screen control needs you again" can repeat on every later version while control stays refused, saying "worked before this update". Fix: notify once per `allowedOn`.
- Should-fix: a notification click can be lost when no window is open. `DesktopWindow.ts:1565-1579` sends the action once, and the preload buffers nothing.
- Should-fix: the status can go out before the first readiness check ends. The other device then briefly reads "Update SpecWithCode".
- Nits: one failed probe deletes the version note. The note write is not atomic, but it fails safe. A check in flight at quit can still notify. The fixed notification text truncates a device label over 69 characters.

## Slice 3, web: fix first

- **Must-fix (AC-25), fixed in #1089:** Windows and Linux cards say nothing. `MachineScreenReadiness.tsx` returned `null` unless `capabilities.screenShare === true`, so "{machine} cannot share its screen." was never shown.
- **Must-fix (AC-21), fixed in #1089:** the Screen Recording row is not live. `getMediaAccessStatus("screen")` holds until the app restarts. After a grant the row says "Not allowed", and "Open System Settings" does nothing because the fresh probe says granted.
- Should-fix, fixed in #1089: a Mac whose app predates screen sharing (no capability) showed no line. It now says to update.
- Should-fix: any 401 reads as "not on the approved list", and polling then stops until focus.
- Nit: the remote Screen Recording step omits "turn it off and on".
- Nit: any non-200 ask reads "Could not reach"; "again in 10 minutes" is wrong after 9 minutes.
- Nit: after "Reset and ask again", the row keeps the "switch likely left from an earlier version" hint.

## Checked, no finding

- No route or setup request reaches a session, the screen, the switch or a grant.
- The person check runs first, and a stale app is dropped before either route acts.
- Asks are limited per device and need reported readiness.
- The card reads every 30 s and Settings every 5 s, only while visible, and on focus.
- Every step starts "On <machine>:". The control advice is to toggle first, then reset or re-add. Screen Recording never says "minus button".
