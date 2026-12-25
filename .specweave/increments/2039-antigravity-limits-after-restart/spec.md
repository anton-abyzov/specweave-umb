# Antigravity limits survive a restart

## Problem

After a Persi restart the Antigravity quota windows are gone until someone presses Refresh. Seen on m4 on December 25, 2026: the provider status cache held `usageLimits.windows: []` with a current time, and the Usage page showed the account only as a remembered card.

Cause, from the code:

- Quota is read only by a separate `/usage` read in a disposable agent (`publishCatalog` in `AntigravityDriver.ts`). Nothing restores the last reading after a restart.
- An ordinary session with no earlier reading publishes `{ checkedAt: now, windows: [] }` (`AntigravityProvider.onSessionStarted`).
- A read is started only by a pressed Refresh, a composer open on Antigravity, or the model picker. Opening the Usage page asks for nothing fresh.
- Before the first session the driver's own sign-in state is "unknown", so even a pressed Refresh did nothing.

## Scope

In: keep the last reading across restarts for the same sign-in; start a rare background read when no quota shows or a view opens on an old reading; a secret-free log line for a failed email lookup; a headless render of the Subscriptions row and the compact composer limits.

Out: other providers; mobile; a change to how the web marks an old reading.

## Acceptance Criteria

- [x] AC-01: After a restart with the same saved sign-in, method and project, the last reading shows without a session or a Refresh, with the time it was originally read.
- [x] AC-02: After a restart with another saved sign-in, none that can be named, another method or project, or a reading older than 7 days, no saved quota shows.
- [x] AC-03: A restored reading is dropped when the saved sign-in is replaced before the first session, on sign-out, on a finished sign-in, and when the runtime turns out to be the CLI.
- [x] AC-04: An ordinary session, an empty report and a read with no report never replace a real reading with an empty one.
- [x] AC-05: With no quota showing, a session start or an opened view starts one background `/usage` read; an opened view also does so for a reading older than 30 minutes. At most one unasked read per 30 minutes, failed ones included. No model call is made.
- [x] AC-06: A failed email lookup logs its step and an HTTP status or error kind, and never a token, a secret, a body or a header.
- [x] AC-07: The Subscriptions row and the compact composer limits render headless at 4 widths, 2 text sizes and 2 themes with each window's own name whole and inside its cell.

## Approach

- `apps/server/src/provider/antigravitySavedUsage.ts` (new): `persi-usage.json` in the instance profile holds `{ key, usageLimits }`. The key is the one-way hash of the saved sign-in joined with the sign-in method, project and location. It is read back only for the same key and only when younger than 7 days.
- `AntigravityProvider.ts`: `restoreSavedUsage` seeds an untouched provider and remembers the key (`restoredUsage`); `onSessionStarted` keeps a restored reading only while the key still matches, saves each real reading, and keeps the "cannot report" marker for the same agent version; `dropRestoredUsage` for the CLI.
- `Drivers/AntigravityDriver.ts`: restore at creation; `readUnaskedUsage` after a session and as `readStaleUsage` for an opened view; `refreshUsage` may run for an unconfirmed but nameable sign-in, as rarely as an unasked read, and no longer waits behind a read that is running.
- `ws.ts`: an untargeted, non-fresh `server.refreshProviders` calls `readStaleUsage`.
- `antigravityAccountEmail.ts`: `antigravityLookupFailureReason` and one warning line per failed lookup.
- `apps/web`: `WindowLabel` gives the group no width of its own and shows the whole name in the app tooltip; the compact grid's label column is never narrower than the name and its percent.

Rejected: restoring from the provider status cache in the registry (it has no proof the sign-in is the same); matching by email (needs a network call at boot; the sign-in hash is stronger).

Risk: a plan label that changes still drops the reading; the background read then fills it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Same account means the same saved sign-in, method and project → a re-sign-in to the same account is read fresh (reversible).
- D-02 Unasked reads at most every 30 minutes (reversible).
- D-03 A saved reading older than 7 days is not shown (reversible).
### Open
- none

## Tasks

### T-01 Keep and restore the reading for the same sign-in
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravitySavedUsage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravitySavedUsage.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityProvider.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityProvider.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/antigravitySavedUsage.test.ts apps/server/src/provider/AntigravityProvider.test.ts

### T-02 Background reads and the opened-view hook
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AntigravityDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/Drivers/AntigravityDriver.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ProviderDriver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/Drivers/AntigravityDriver.test.ts

### T-03 Secret-free email lookup failure log
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityAccountEmail.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityAccountEmail.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/antigravityAccountEmail.test.ts

### T-04 Headless render of the narrow labels
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/WindowLabel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/usage/UsageLimits.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/usage-identity-layout/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/usage-identity-layout/verify.mjs | Test: node apps/web/tests/usage-identity-layout/verify.mjs <absolute-evidence-directory>
