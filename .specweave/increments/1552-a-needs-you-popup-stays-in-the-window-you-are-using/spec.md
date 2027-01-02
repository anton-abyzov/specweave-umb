# A needs-you popup stays in the window you are using

Repo: `anton-abyzov/specwithcode`. Code read on `origin/main` `e86f15885`. `git diff v1.0.467 origin/main` is empty for `ThreadNotificationCoordinator.tsx`, `notificationTarget.ts`, `notificationHistory.ts`, `ui/toast.tsx`, `routes/__root.tsx` and `BackgroundPolicy.ts`, so M5 (1.0.467) ran the code read here.

## Problem

Anton, November 28, 2026, about 3:05 PM EST, on M5:

> "In the top-right corner, I see no pop-up on this machine. I'm on M5, and I switched the coordinator to M1, but I don't see a pop-up. On M3, for example, which is connected to this EasyChamp project, I see a pop-up."

His screenshot (15:04:13 EST) shows M5's only window on the EasyChamp project, coordinator "m1's coordinator", and "Needs you 2" listing two m1 threads with "Reply needed".

## Findings

Timeline from M5's own records (EST, November 28). The sources are M5's `desktop.trace.ndjson`, `server.trace.ndjson` (renderer spans) and the stored delivery history `specwithcode.notifications.events.v1` in the app's Local Storage:

| Time | Event |
|---|---|
| 15:03:34.627 | M5's app reports activity to all six machines (a routine 25 s report) |
| 15:03:41.361 | Target poll: one `getBackgroundPolicy` read per machine (the 25 s counting poller) |
| 15:03:42.083 | `desktop:voice-set-call-active` from M5's window: the dictation control in the composer was used |
| 15:03:42.466 | An off-schedule activity report. It is sent only on focus, blur, visibility change, or the first input after 45 s of quiet. |
| 15:03:42.864 | M5 records the m1 worker `complete-setup-screenshots-2026-11-28` "action" alert as delivered |
| 15:04:13 | Screenshot: no popup on M5 |

1. **M5 had the alert and handled it in the focused-window branch.** The history records a key only when delivery returns true (`notificationHistory.ts`). In the 30 s around 15:03:42 there is no `desktop:show-thread-notification` call (an OS notification) and no `desktop:set-notification-badge` call (a badge). With M5's settings (`notificationMode` off, `inAppNotificationsEnabled` false, `inputNeededAlertsEnabled` true), two branches return true and leave neither trace. One is the unfocused "none" (not target, not owner). The other is the focused window's toast. The off-schedule report and the dictation call 0.8 s earlier mean the window was focused or just refocused, which selects the toast branch (`ThreadNotificationCoordinator.tsx:696-742`). The toast renders in this layout: it carries no thread data, so `shouldRenderThreadScopedToast` keeps it.
2. **That toast lasts 10 s of focused time, then the alert is gone for good.** It uses the provider default `DEFAULT_TOAST_TIMEOUT_MS = 10_000` (`ui/toast.tsx`), and the timer runs while the window has focus. The alert is recorded as delivered, so it is never offered again. No OS notification follows, and a badge is cleared on focus. While he was dictating to the coordinator, the "Input needed on m1" card came and went within 10 s. Thirty seconds later there was nothing to see.
3. **Why m3 "shows one" (unverified).** On a machine nobody is touching, the same toast or OS notification does not time out: toast timers pause while a window is unfocused, and an OS notification stays until dismissed. So the idle machine keeps the popup and the machine in use loses it. m3's settings and logs could not be read from M5: `studio_file_transfer` refuses `~/.specwithcode/userdata` on m3, and a helper thread cannot be started there from this project. Whether m3 was focused (toast, 1278 D-08) or the elected target (OS notification) is unverified.
4. **Not the cause.** M5 had one window (`renderer-history.ndjson`: webContentsId 1, surface main), so window ownership is out. The project-window toast filter is out (finding 1). The election on m1 matters only for an unfocused M5, and the evidence says M5 was focused.

So the popup in the window the person uses is the shortest-lived alert in the fleet. An "Input needed" card behaves like a transient status message even though the thread stays blocked until he answers.

## Scope

In: a needs-you toast (question, approval, sign-in, plan review, held queue) stays in the window until it is opened or dismissed, the question is answered or withdrawn, or the thread is opened. One toast per thread. Tests, including the incident. Out: the election on the serving machine (1278 AC-02); D-07 hold-back for other machines (1436); completion, failure and stall toasts, which keep 10 s; OS notifications; badges and counts.

## Acceptance Criteria

- [ ] AC-01: A toast for a thread that needs the person (`kind === "action"`) is added with no timeout, so it stays until closed. Completion, failure, usage-limit and stall toasts keep the provider default of 10 s.
- [ ] AC-02: The toast closes when the alert is withdrawn: the question is answered or replaced, the run moves on, the thread is archived or deleted, or its machine disconnects. These are the same withdrawals that close an OS notification today (`onWithdraw`).
- [ ] AC-03: The toast closes when that thread becomes the open one, in the main view or a project's right panel, because the person is looking at it.
- [ ] AC-04: A thread has at most one needs-you toast. A new alert for the same thread replaces the earlier toast.
- [ ] AC-05: The incident, as a test: a focused window whose own machine is M5 views m1, mode off, in-app off, input-needed on. An m1 worker asks a question. One toast "Input needed on m1" is added with timeout 0, no OS notification or sound, and the toast is still open after 10 s of focus. Answering closes it. A second scenario: opening that thread closes it.
- [ ] AC-06: Window focus, which clears OS notifications and the dock badge, does not close needs-you toasts.

## Approach

1. `apps/web/src/alertToasts.ts`: a small registry keyed by the alert tag (`environmentId:threadId`). It holds the toast id and the action key, and exposes `remember` (closes an earlier toast for the tag) and `withdraw(tag, actionKey?)`. It uses the same action-key matching as `onWithdraw` for OS notifications.
2. `ThreadNotificationCoordinator.tsx`: own one registry. `onWithdraw` also withdraws toasts. The focused-branch `toastManager.add` passes `timeout: 0` for `kind === "action"` and remembers the toast. `EnvironmentNotifications` closes the toast of the thread that becomes active. The registry is kept separate from `pending`, because `pending` drives the badge and is cleared on every focus.
3. Tests: `src/alertToasts.test.ts` (registry), and `src/components/ThreadNotificationCoordinator.alertToast.test.tsx` (AC-05, AC-06). The existing test file is already over 1,500 lines, so it gets no additions.

Rejected:

- **Post an OS notification as well when focused.** It doubles the alert on the machine in use, and macOS hides banners for the frontmost app.
- **A longer timeout (60 s).** A blocked thread stays blocked, and any fixed time can still fall during dictation or a call.
- **Change the election or hold back other machines (1436 D-07).** The evidence shows the focused branch, which never reads the election. A change to who is elected is a rule change, kept for 1436.

Risks:

- Several blocked threads at once stack up to the toast limit (3), and older cards are hidden behind the newest. The Needs you list still shows all of them.
- m3's side is unverified (finding 3).

## Decisions

### Asked
- none. This changes how long a toast lasts, not who gets the alert, so 1436 D-01 and D-07 and 1278 D-08 hold.
### Defaulted (change any before sw-do)
- D-01 A needs-you toast stays until it is opened, dismissed or answered (reversible).
- D-02 Only needs-you toasts persist. Completions and failures keep 10 s (reversible).
### Open
- Was m3's popup a focused-window toast or an OS notification as the elected target? Not readable from M5.

## Tasks

### T-01 Needs-you toasts stay until answered, opened or dismissed
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/alertToasts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/alertToasts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.alertToast.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/alertToasts.test.ts src/components/ThreadNotificationCoordinator.alertToast.test.tsx src/components/ThreadNotificationCoordinator.test.tsx src/components/ThreadNotificationCoordinator.badge.test.tsx

### T-02 Release and check on M5
- AC: AC-05 | Files: .specweave/increments/1552-a-needs-you-popup-stays-in-the-window-you-are-using/reports/release.md | Test: test -s .specweave/increments/1552-a-needs-you-popup-stays-in-the-window-you-are-using/reports/release.md
