# 1715 Cross-machine Chrome attention

## Problem

A worker on one SpecWithCode machine can ask to use Chrome on another owner machine,
but the request currently appears only deep in Settings > Chrome. The request can
sit unanswered while the app already shows an "Input needed" popup for other
requests. The owner also sees a raw worker or environment id instead of a clear
machine label.

## Scope

In: pending cross-machine Chrome peer requests in the owner machine's attention
popups and notifications, Allow/Decline actions in that popup, a Chrome settings
badge, machine nickname display, and waiting status on the requesting machine.
Out: changing Chrome pairing, worker grants, provider sign-ins, or unrelated
notifications.

## Acceptance Criteria

- [ ] AC-01: When a machine asks to use Chrome on the owner machine, the owner sees
  an "Input needed" attention popup and system notification on the owner machine
  with the requesting machine label and Allow/Decline actions.
- [ ] AC-02: Allow and Decline update the existing Chrome peer grant immediately;
  the popup disappears only after the answer is recorded.
- [ ] AC-03: Settings > Chrome shows a pending-count badge and keeps the existing
  row and actions as the management surface.
- [ ] AC-04: The Chrome request UI hides internal environment/session ids and shows
  the machine nickname where one is configured.
- [ ] AC-05: The requesting machine shows that its Chrome request is waiting for
  approval and names where to answer or retry, without creating a duplicate card.

## Approach

Add a browser peer attention component beside the existing thread notification
coordinator. It reads the browser extension status for each connected environment,
raises one toast/native notification per pending peer, and routes actions through
the existing `browserExtensionPeer` RPC. Add an owner-machine pending badge to the
Settings sidebar or Chrome navigation item, without moving management out of
Settings > Chrome.

Add the environment id and machine nickname to the peer contract/status where
needed, while preserving compatibility for older servers. Render nicknames with
the existing machine identity helpers and never render peer ids or worker labels
as user-facing identity.

On the requesting side, keep chrome_peer's existing `needs_approval` result but
ensure it remains visible in the thread where it was called, including a clear
waiting/retry line and no separate elevated access card.

Use focused web and server tests, plus a headless browser check for the final
Settings/attention placement.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Keep Settings > Chrome as the answer and management surface; do not move
  the row out of Settings.
- D-02 Use the existing toast/native notification and input-needed settings,
  consistent with the elevated access card pattern.
- D-03 Hide the internal session/environment id; show the configured machine
  nickname, falling back to the host label.
- D-04 Do not create a second access_request card on the requester. Its existing
  Chrome tool result is enough to show waiting and where to retry.

### Open
- none

## Tasks

### T-01 Add peer attention and actions
- AC: AC-01, AC-02 | Files: [apps/web/src/components/ChromePeerNotifications.tsx, apps/web/src/components/ChromePeerNotifications.test.tsx, apps/web/src/components/ThreadNotificationCoordinator.tsx] | Test: npm --prefix repositories/anton-abyzov/specwithcode/apps/web test -- src/components/ChromePeerNotifications.test.tsx

### T-02 Add Chrome settings badge and machine identity
- AC: AC-03, AC-04 | Files: [apps/web/src/components/settings/SettingsSidebarNav.tsx, apps/web/src/components/settings/BrowserExtensionSettings.tsx, apps/web/src/components/settings/BrowserExtensionSettings.test.tsx, packages/contracts/src/browserExtension.ts] | Test: npm --prefix repositories/anton-abyzov/specwithcode/apps/web test -- src/components/settings/BrowserExtensionSettings.test.tsx

### T-03 Clarify requesting-side waiting status
- AC: AC-05 | Files: [apps/server/src/mcp/toolkits/chrome/handlers.ts, apps/server/src/mcp/toolkits/chrome/handlers.test.ts] | Test: npm --prefix repositories/anton-abyzov/specwithcode/apps/server test -- src/mcp/toolkits/chrome/handlers.test.ts
