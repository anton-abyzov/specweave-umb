<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=deep repo=repositories/anton-abyzov/specwithcode base=02e6cbebe9b47d42d3bd998b0fdddef5dfb3278c head=444dc80b60e4bd426e9f6c44bcba3827f206cab2 at=2027-01-02T06:49:09.348Z -->
# Review: 2151-device-pairing-target-isolation (round 2)
Verdict: ship

- Reviewer: `gemini-4-neon` on Copilot High (Google family)
- Repository: `repositories/anton-abyzov/specwithcode` (`anton-abyzov/persi#2294`)
- Reviewed commit: `444dc80b60e4bd426e9f6c44bcba3827f206cab2`
- Base commit: `02e6cbebe9b47d42d3bd998b0fdddef5dfb3278c`
- Delta reviewed since round 1: `7c809d2dbe92ce51bb221f9dc538f3a15cbc1bf3..444dc80b60e4bd426e9f6c44bcba3827f206cab2` (`7f67641257599874014a37bf3a73378c1db06bb3`, `444dc80b60e4bd426e9f6c44bcba3827f206cab2`)
- Findings: 0 critical, 0 high, 0 medium, 0 low

## Round-1 Finding Verification

All five findings from `review-gemini-4-neon-1.md` are closed at `444dc80b60e4bd426e9f6c44bcba3827f206cab2`, with no regressions found across the delta.

1. **Closed (was High) — Undelivered Allow refusal lost on focus change:**
   - Fixed in `apps/web/src/components/devices/ConnectDeviceViews.tsx:112-156` (`CodeForm`).
   - `CodeForm` now receives `machine`, tracks undelivered error delivery via `pendingError` + `useLayoutEffect`, and falls back to a persistent (`timeout: 0`) machine-labelled error toast (`id: approvalKey`) whenever `!input.current` or the component unmounts before `error` commits. A new Allow attempt closes that toast (`toastManager.close(approvalKey)`) without retaining the prior draft or reopening a hidden dialog.
   - Verified by code inspection and `ConnectDeviceHosts.test.tsx:782-808` (`reports a refusal after losing focus and remounting without bringing the input back`).

2. **Closed (was High) — Silent disappearance when Allow write and follow-up read both fail:**
   - Fixed in `apps/web/src/components/devices/ConnectDeviceHosts.tsx:256-262` and `apps/web/src/components/devices/ConnectDeviceViews.tsx:125-156`.
   - `useConnectDevicesActions.onApprove` now catches transport failures and returns a truthful, machine-labelled uncertain-outcome message (`Could not confirm the answer from {machine}. Refresh Machines and check the result before retrying.`) while running `refresh()` in `finally`. If `refresh()` fails and unmounts either `DeviceApprovalPromptOn` (local) or `RemoteWaitingList` (remote), `CodeForm` delivers that error as a persistent toast keyed by `approvalKey` without triggering an automatic retry.
   - Verified by code inspection and `ConnectDeviceHosts.test.tsx:809-848` (`reports a lost %s answer even when refreshing the list also fails` for both `local` and `remote`).

3. **Closed (was High) — Parameter type mismatch on `isLocalApprovalHost`:**
   - Fixed in `apps/web/src/components/devices/approvalPresentation.ts:3,9` and `apps/web/src/components/devices/ConnectDeviceHosts.tsx:318-329`.
   - `isLocalApprovalHost` now accepts `primary: EnvironmentFacts`, matching `usePrimaryEnvironment({ providers: false })`, with `connected` and `deviceApprovalCode === undefined` guarded in `DeviceApprovalPromptHost` before the call.
   - Verified by `npm --prefix apps/web run typecheck` (`tsc --noEmit`, exit 0, zero errors).

4. **Closed (was High) — Completed-notice regression on an authenticated remote browser primary:**
   - Verdict: **Fixed, ship.**
   - Fixed in `apps/web/src/components/devices/ConnectDeviceHosts.tsx:318-335`.
   - When `DeviceApprovalPromptHost` sees an authenticated, connected primary with `deviceApproval` supported and `!isLocalApprovalHost(primary)`, it now renders `<RemoteApprovalNotices key={environmentId} environmentId={environmentId} />`. That mounts `useConnectDevices(environmentId, true, "notices")` on the 30s/120s notice cadence, delivering completed-approval notices via `announceNotices` without rendering any automatic approval dialog or duplicating polling with `DeviceApprovalNoticesHost` (whose `useRemoteApprovalHosts` excludes `primary`).
   - Verified by code inspection across `ConnectDeviceHosts.tsx:318-335,507-518,554-565` and `routes/__root.tsx:330,408-410`, plus `ConnectDeviceHosts.test.tsx:649-670`.

5. **Closed (was Low) — Stale prompt surviving desktop notification ownership handoff:**
   - Fixed in `apps/web/src/components/devices/ConnectDeviceHosts.tsx:193-209`.
   - In `prompt` mode, `useConnectDevices` subscribes to `window.desktopBridge?.onNotificationOwnerChange`, clearing `loaded` immediately when `owner` becomes `false` and triggering a fresh read via `onVisible()` when `owner` becomes `true`, and unsubscribes on unmount. `apps/desktop/src/preload.ts:603-609` uses `ipcRenderer.on` / `removeListener`, supporting multiple listeners alongside `threadNotifications.ts`.
   - Verified by code inspection and `ConnectDeviceHosts.test.tsx:849-872` (`drops an obsolete prompt immediately on owner change and rechecks before restoring`).

## Verification

All checks ran read-only against `444dc80b60e4bd426e9f6c44bcba3827f206cab2` using synthetic inputs only:

- `git -C repositories/anton-abyzov/specwithcode rev-parse HEAD` -> `444dc80b60e4bd426e9f6c44bcba3827f206cab2` (clean worktree).
- Focused web tests (`vp test run apps/web/src/components/devices/ apps/web/src/connection/desktopLocal.test.ts apps/web/src/components/settings/machineAction.test.ts apps/web/src/components/settings/MachinesSettings.test.tsx`): 11 files, 159 passed, 0 failed.
- Focused server tests (`vp test run ConnectDeviceTrust.test.ts deviceApprover.fleetManager.test.ts connectDevicesHttp.test.ts deviceApproval.test.ts`): 4 files, 72 passed, 0 failed.
- Web TypeScript check (`npm --prefix apps/web run typecheck`): exit 0, 0 errors.
- Synthetic evidence audit (`reports/fixture/services.ts`, `reports/fixture/scene.tsx`, `reports/fixture/verify.mjs`, `reports/evidence/after.json`, `reports/evidence/focused.txt`, `reports/results.md`): synthetic identities only (`Oak`, `Elm`, `TEST23`, `synthetic-handset`), exercises product `ConnectDeviceHosts`/`ConnectDeviceViews`/action-lock code directly, consistent with `444dc80b6`.

Reviewer identification redacted. The author matched the test names and line references to the reviewed commit. The [seven focused cases](../evidence/review-tests.txt) reran separately. Reviewer-reported checks are separate from the full gated run.
