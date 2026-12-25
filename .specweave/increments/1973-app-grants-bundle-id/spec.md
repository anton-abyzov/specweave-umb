# 1973 App access grants keyed by bundle id

## Problem

An app access grant is stored under the app's running name (`app:code`, `packages/contracts/src/accessRequest.ts:135`). Every check compares names (`apps/server/src/mcp/toolkits/computer/handlers.ts:207`, `:249`, `:306`), and the Mac reports only names for the app in front and the window under a click (`apps/desktop/src/computerUse/MacComputerUse.ts:431`, `:1250`). So:

- Any process whose window owner carries an allowed app's name matches that app's grant, including a renamed app.
- A grant made while an app is closed names the installed bundle ("Visual Studio Code"), while the gate later sees the running name ("Code"), so the person is asked again (1936 D-04).

The owner approved keying app grants by bundle id on December 19, 2026 (1936 D-04). Code map: `reports/map.md`.

## Scope

In:

- The Mac host reports the bundle id, read from the process id, for the app in front, the window under a point and each captured window.
- App grants are keyed by bundle id.
- The gate, the card and the post-answer recheck compare bundle ids.
- Input actions carry the expected bundle id, and the host checks it at the moment of input.
- Settings shows the bundle id under each app grant.

Out:

- Pinning the code-signing team id. A bundle id stops renamed and same-named apps; it does not prove who published the app, so a second copy that declares the same bundle id still matches. This is recorded as a proof limit.
- Windows and Linux computer-use hosts.
- Device, folder, permission and sign-in grants.

## Acceptance Criteria

- [ ] AC-01: A new app grant is stored as `app-bundle:<bundle id>`, and a check against an app whose process reports that bundle id passes without a card.
- [ ] AC-02: An app whose window owner name equals an allowed app's name but whose process has a different bundle id gets a new card, never the allowed app's grant.
- [ ] AC-03: A grant made with `request_access` while the app is closed covers the app once it runs under a different running name ("Visual Studio Code" closed, "Code" running).
- [ ] AC-04: When the host reports no bundle id for the target, or does not declare that it checks bundle ids (an older host), input is refused with a message that names the cause; nothing is granted by name.
- [ ] AC-05: Input dispatched after an Allow is refused at the host when the app under the point or in front has a different bundle id from the one allowed.
- [ ] AC-06: Persi itself is refused for input when matched by its bundle id, even when renamed.
- [ ] AC-07: Existing name-keyed app grants, thread and machine, stay in the grant file unchanged, are not listed in Settings, and never satisfy a check, including one named `bundle:<id>`.
- [ ] AC-08: Settings lists each app grant with its label and, beneath it, its bundle id.

## Approach

Two PRs, in order, both in `repositories/anton-abyzov/specwithcode`.

**PR 1, host reports bundle ids (additive).**

- Contracts gain optional fields: `frontmostBundleId` on results, `bundleId` on `appAt` and window applications, `bundleId` on `open` and `appInfo`, and `expectedBundleId` / `toBundleId` on input actions.
- The JXA scripts read `NSRunningApplication.runningApplicationWithProcessIdentifier(pid).bundleIdentifier` for the frontmost app, the window owner at a point and each window.
- The host compares `expectedBundleId` when it is sent, and declares `bundleIdChecks: true` in its status so the server knows it does.
- A new `appWindow` query returns the window an explicit app name would act on, with the bundle id read from that window's process, under the broker's usual timeout.
- `open` with a `bundleId` runs `open -b`.
- Nothing on the server changes, so this PR is safe to merge alone.

**PR 2, server keys by bundle id.**

- `appBundleGrantKey(id)` gives `app-bundle:<id>`; `appGrantKey(name)` goes.
- `targetApps` returns `{ name, bundleId }`, and the gate checks bundle keys. An explicit app name resolves through `appWindow`, never through the installed-bundle lookup.
- Input goes only to a host whose status declares `bundleIdChecks`; any other host is refused (AC-04). The check runs on the host that dispatches the action, so a host that reconnects between the Allow and the input is checked again.
- `appTarget` mints the card subject from a bundle id. For an explicit name it uses the running app's pid-read bundle id when the app runs. Only `open` and `request_access`, where the app may be closed, use the installed bundle's id; two installed bundles with one name are refused as ambiguous, and the card shows the bundle id it grants. Card metadata is cached by bundle id.
- The alias guard (`handlers.ts:259-268`) becomes a bundle comparison.
- Captured and selected-field app maps store the bundle id the host reported.
- `withApp` sends `expectedBundleId`.
- Self-control uses `isPersiBundleId`, exported from `@specweave-studio/shared`, with the name pattern as a fallback.
- `listMachineGrants` hides app rows whose key lacks the `app-bundle:` prefix.
- `AccessGrantsList` shows the bundle id under the label.

**Rejected:**

- Honoring old name keys. Machine grants never expire, so the rename hole would stay open for good.
- Converting old grants lazily. That trusts a name once and needs the host running.
- A name fallback key for apps without a bundle id. It reopens the hole.

**Risks:**

- Each app is asked about once more after the update.
- A routine that relied on a machine grant waits at a card, up to 5 minutes, on its first run.
- `lookUpApplication` and the desktop guard callers have no unit test, so AC-02 and AC-05 also get a real check on a Mac with a renamed copy of a test app.

## Decisions

### Asked
- D-01 Key app grants by bundle id? → yes (owner, December 19, 2026, approving 1936 D-04).
### Defaulted (change any before sw-do)
- D-02 Key format → `app-bundle:<lowercased bundle id>`. A prefix outside `app:` keeps old and new keys apart without a schema change: an old name key accepted any string, so `app:bundle:…` could already exist as a name (reversible).
- D-03 Old name-keyed grants → kept in the file, ignored and hidden. Each app is asked about once more; rolling back to an older build restores them. This reverses the "keep them working" default first told to the owner, because machine grants never expire.
- D-04 No bundle id → refuse input, no name fallback.
- D-05 Two PRs: host first (additive), then the server.
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Host reports bundle ids and checks the expected one
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/computerUse.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/computerUse.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseJxaScripts.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseJxaScripts.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseSteps.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseSteps.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseBundleIds.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseBundleIds.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseSystemOverlays.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/computerUseJxaBridge.testing.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/computerUse/MacComputerUse.ts, repositories/anton-abyzov/specwithcode/apps/server/src/computerUse/ComputerUseBroker.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/computerUse.test.ts apps/desktop/src/computerUse/computerUseJxaScripts.test.ts apps/desktop/src/computerUse/computerUseBundleIds.test.ts apps/desktop/src/computerUse/computerUseSteps.test.ts apps/desktop/src/computerUse/computerUseSystemOverlays.test.ts

### T-02 Grants keyed and checked by bundle id
- AC: AC-01, AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/packages/contracts/src/accessRequest.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/accessGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/accessGate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/computer/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/computer/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/computer/handlersBundleIds.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/requestAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/requestAccess.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/computerUse/ComputerUseBroker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/computerUse/ComputerUseBroker.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/access/accessGate.test.ts apps/server/src/mcp/toolkits/computer/handlers.test.ts apps/server/src/mcp/toolkits/computer/handlersBundleIds.test.ts apps/server/src/mcp/toolkits/orchestrator/requestAccess.test.ts apps/server/src/computerUse/ComputerUseBroker.test.ts

### T-03 Old grants hidden, bundle id shown in Settings
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/access/AccessRequests.ts, repositories/anton-abyzov/specwithcode/apps/server/src/access/AccessRequests.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AccessGrantsList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AccessGrantsList.test.tsx, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCWire/AccessRequest.swift, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/AccessRequestCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/AccessRequestCard.test.tsx, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/AccessRequestCard.swift | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/access/AccessRequests.test.ts apps/web/src/components/settings/AccessGrantsList.test.tsx apps/web/src/components/chat/AccessRequestCard.test.tsx

Verify and close 1973.
