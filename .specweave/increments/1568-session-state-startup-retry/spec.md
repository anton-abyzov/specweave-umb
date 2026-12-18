# The window never dead-ends on fetch-session-state after an update or restart

## Problem

On November 30, 2026 at 06:03:40 UTC, right after m4 updated to SpecWithCode 1.1.2, the main window showed "Something went wrong. Primary environment request failed during fetch-session-state (no HTTP response)." with Try again, Reload app and Copy error. The owner has seen it before ("still"). The stack is the root route's `beforeLoad` → `resolveInitialServerAuthGateState` → `fetchSessionState`.

What the code does today (`apps/web/src/environments/primary/auth.ts`, `httpClient.ts`, `lib/runtime.ts`, `routes/__root.tsx`):

1. `fetchSessionState` retries transport failures for 60 s (an earlier fix widened it from 15 s), then throws. The root route has no pending view, so that minute is blank, and the throw lands on the generic error screen.
2. The primary HTTP client is a `ManagedRuntime` layer that resolves the service address once (`makeEnvironmentHttpApiClient(resolvePrimaryEnvironmentHttpUrl("/"))`). The desktop follows an installed service that comes back on another port (`followLocalService` → `reattach`), but the window's client keeps calling the old port for its whole life. Every retry, every Try again and every backend-ready wake-up then fails the same way; only Reload app recovers.
3. The error screen retries on its own only when the desktop sends `desktop:backend-ready`, and only while the screen is mounted. A reattach that fires during the 60 s `beforeLoad` loop is missed, and a service that restarts on the same port never sends it (`relocate` returns none for the same origin). The main window has no timer.

Confirmed on m4 (`~/.specwithcode/m4/evidence/fetch-session-state-2026-11-30/` on m4): the server answered HTTP 200 throughout. The 1.1.2 app found a revoked saved login (it read `~/.specwithcode/userdata` while the old app kept its login in `~/.specwithcode/m4/userdata`), so it asked the service for a new one. Before quitting for the idle app update, the old app had taken a 120 s if-idle lease on the service; the server refuses `auth.pairingCredential` under any hold, so all 100 login attempts failed with "SpecWithCode is installing an update" until 06:04:34. The renderer saw the desktop's login failure as a transport error ("no HTTP response"), retried 60 s, and showed the error screen at 06:03:40, 55 s before the lease ran out.

## Scope

In: the window's startup gate waits calmly and recovers by itself; the primary HTTP client follows the service's current address; the desktop tells windows when the attached service answers again after missing; tests that reproduce each race; the m4 log reading that confirms the cause.

Out: changing what counts as a real error (401, 403, 500 and unknown failures still show the error screen); server store-migration speed; remote (non-primary) environments.

## Acceptance Criteria

- [ ] AC-01: The primary HTTP client resolves the service address on every request (cached per address), so after the desktop reattaches to a service on a new port, the next request goes to the new port without a reload.
- [ ] AC-02: When the root gate cannot reach the local service (no HTTP response from a transport failure, or a 502/503/504), the window shows a calm "Starting…" view, never "Something went wrong.", and retries by itself with backoff (1 s doubling to at most 15 s) for as long as it stays open, plus at once on `desktop:backend-ready`. When the service answers, the app loads without a click.
- [ ] AC-03: While the root gate is still waiting on its first attempts, the window shows the same "Starting…" view instead of a blank page.
- [ ] AC-04: After a long wait (2 minutes) the Starting view adds one plain line saying the service on this machine has not answered yet, with Reload app and the error details behind a disclosure; it keeps retrying.
- [ ] AC-05: Real failures keep today's behaviour: HTTP 401, 403, 500 and failures that are not transport errors still show the error screen with Try again.
- [ ] AC-06: The desktop sends `desktop:backend-ready` when the attached installed service answers again after one or more missed checks on the same address.
- [ ] AC-08: While the only hold is an app restart's if-idle lease, the service admits `auth.pairingCredential`, so the restarted app can sign in at once; work commands stay refused, and an install's lease or hold still refuses the login.
- [ ] AC-07: The m4 logs around 06:03 UTC on November 30 are read and the cause is stated with evidence; if the server itself crashed or failed to start after the update, that is fixed too.

## Approach

1. `apps/web/src/environments/primary/httpClient.ts`, `apps/web/src/lib/runtime.ts`: the primary runtime provides only the bearer-aware `HttpClient`; `runPrimaryHttp` provides `PrimaryEnvironmentHttpClient` per call from `resolvePrimaryEnvironmentHttpUrl("/")`, reusing the built client while the address is unchanged.
2. `apps/web/src/environments/primary/auth.ts`: export `isPrimaryEnvironmentStartupError` (the existing transient test). The 60 s in-gate retry stays for the API calls that use it.
3. New `apps/web/src/components/startup/PrimaryServiceStarting.tsx` plus `apps/web/src/lib/startupRetry.ts` (backoff schedule and the level-triggered retry hook). `routes/__root.tsx` renders it from `errorComponent` for startup errors and as the root `pendingComponent`. New modules keep `__root.tsx` and `DesktopWindow.ts` under the line limit.
4. `apps/server/src/serviceUpdate/ServiceUpdateHold.ts`: `acquireIfUnheld` records the caller's reason ("app-restart" from the desktop's idle update, else "install"); `withAdmission` admits `auth.pairingCredential` while the hold is an app-restart one. The pairing row is held only because the install helper compares it; no helper runs for an app-only restart, and an install acquiring the hold sets "install" again.
5. `apps/desktop/src/backend/followLocalService.ts`: a check that answers after misses calls a new `recovered` input; `DesktopApp.ts` wires it to `desktopWindow.handleBackendReady`.
6. Rejected: widening the 60 s window again (the earlier fix did that and the screen came back); retrying forever inside `beforeLoad` (keeps a blank window and hides progress).

Risk: a misclassified permanent failure would spin on "Starting…". Only transport failures and 502/503/504 count; unknown errors still surface, and after 2 minutes the details are one click away.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Backoff 1 s, 2 s, 4 s, 8 s, then every 15 s, with no end while the window is open (reversible).
- D-02 The long-wait hint appears after 2 minutes (reversible).
### Open
- none

## Tasks

### T-01 Primary HTTP client follows the service's current address
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/environments/primary/httpClient.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/runtime.ts, repositories/anton-abyzov/specwithcode/apps/web/src/environments/primary/httpClient.test.ts | Test: `pnpm --dir apps/web exec vp test run src/environments/primary/httpClient.test.ts`

### T-02 Calm Starting view with backoff replaces the dead-end screen at the root gate
- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/environments/primary/auth.ts, repositories/anton-abyzov/specwithcode/apps/web/src/environments/primary/index.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/startupRetry.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/startupRetry.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/startup/PrimaryServiceStarting.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/__root.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/-rootRouteErrorView.test.tsx | Test: `pnpm --dir apps/web exec vp test run src/lib/startupRetry.test.ts src/routes/-rootRouteErrorView.test.tsx src/authBootstrap.test.ts`

### T-03 Desktop wakes windows when the attached service answers again
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/followLocalService.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/followLocalService.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopApp.ts | Test: `pnpm --dir apps/desktop exec vp test run src/backend/followLocalService.test.ts`

### T-05 The restarted app can sign in under its own restart's lease
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdateHold.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdateHold.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serviceUpdate/ServiceUpdatePreparation.test.ts | Test: `pnpm --dir apps/server exec vp test run src/serviceUpdate/ServiceUpdateHold.test.ts src/serviceUpdate/ServiceUpdatePreparation.test.ts`

### T-04 Confirm the cause on m4 and prove the fix there
- AC: AC-07 | Files: .specweave/increments/1568-session-state-startup-retry/reports/m4-cause.md | Test: m4 log excerpts under `~/.specwithcode/m4/evidence/fetch-session-state-2026-11-30/`, then a restart of the service on m4 with the new release showing no error screen
