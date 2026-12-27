# iPhone notifications match Needs you

## Problem

The owner's iPhone showed 31 SpecWithCode notifications while the Threads list showed few or none needing them (December 6, 2026). Investigation: the relay pushes an alert on every attention transition and on every "Done"/"Failed" of a main thread (default project level "Coordinator and requests"). One machine alone finished 141 main-thread turns in 24 hours. Nothing ever removes them:

- the alert push sets no `apns-collapse-id`, so each turn's "Done" stacks as a new notification (`infra/relay/src/agentActivity/ApnsClient.ts`, `makePushNotificationRequest`);
- the push carries no `badge`, so the phone has no Needs-you count;
- the iPhone app never removes delivered notifications or sets the badge (`apps/ios` only requests permission in `App/PushRegistration.swift`).

## Scope

In: relay collapse id per thread; a real Needs-you badge on every alert push plus a badge-only push when a thread's waiting state flips; iPhone app clears a thread's delivered notifications on open, answer and resolve, and on every return to the foreground clears notifications of threads known not to need the person and sets the badge from its own count.

Out: which "Done" pushes are sent by default (step 4, owner decision, follow-up); Android (FCM) notifications; the desktop badge; the 1278 one-owner rule (1278 AC-16 keeps the phone unchanged, and the relay has no notification target).

## Acceptance Criteria

- [ ] AC-01: Every alert push for a thread carries `apns-collapse-id`, a fixed-length hash of environment id and thread id (at most 64 bytes for any id length), so a newer alert for the same thread replaces the older one. A grouped alert without a thread keeps no collapse id. A rejected collapse id never retires the device token.
- [ ] AC-02: Every alert push carries `badge` = the number of distinct (environment, thread) rows waiting for approval or input, not quiet and not expired, across the user's unrevoked links that have notifications or Live Activities on. These are the same links that get the badge refresh, so every counted wait can be cleared. A link with both switches off is out of the count, as it is out of every delivery. The count does not depend on the aggregate's display cap. (Amended after review round 2, December 7, 2026.)
- [ ] AC-03: When a publish or delete moves a thread into or out of a waiting phase, every iOS device of the user with notifications on and a push token gets a badge-only push (no alert, no sound, priority 10) with the count read at send time, including 0. It is queued even when an alert was also queued. Live Activity users get it too. Queued jobs without the field still process (field optional).
- [ ] AC-04: Opening a thread, answering one of its requests or resolving it removes that thread's delivered notifications on the iPhone, matched on the push's `environmentId` and `threadId`.
- [ ] AC-05: After the app comes back from the background (or launches), it trusts a machine only once that machine's thread list has caught up since then. It removes delivered notifications at least 30 seconds old for listed threads of trusted machines that do not need the person, and passes again once fresher ones have settled. It sets the app badge to its own Needs-you count only when every paired machine is trusted and no fresher notification exists. Offline, stale, paused or unloaded machines keep their notifications, and the badge is then left to the relay.
- [ ] AC-06: Relay unit tests cover collapse id length and stability, badge counting (quiet, expired, terminal, duplicates, notification-only users), badge-only pushes on flips, and old jobs without a badge. SWCKit tests cover the clearing decisions through a protocol over the notification center.

## Approach

Relay (`infra/relay/src/agentActivity`):
- `ApnsClient.ts`: `apns-collapse-id` header from a synchronous 64-bit FNV-1a hash of `env/thread` rendered as hex with a short prefix; `badge` on the alert payload when given; a badge-only request builder (`aps: { badge }`, priority 5, push type alert).
- `AgentActivityRows.ts`: `countWaitingForUser` over unrevoked links regardless of the Live Activities flag; `get` of one row's phase before upsert/delete.
- `AgentActivityPublisher.ts`: read the previous phase, upsert/delete, count, attach the badge to alert pushes and enqueue badge-only pushes on a waiting flip.
- `apnsDeliveryJobs.ts` / `ApnsDeliveryQueue.ts`: optional `badge` on push jobs; a `badge_only` kind or a push job with no notification text.

iPhone (`apps/ios`):
- `SWCKit/Sources/SWCSync/NotificationCleanup.swift`: pure decision functions plus a `DeliveredNotificationCenter` protocol; live adapter over `UNUserNotificationCenter`.
- Hooks: thread open, respond/answer, resolve action, and scene becoming active (`App/SpecWithCodeApp.swift`).

Rejected: storing the last badge per device (needs a D1 migration); counting from the aggregate (capped, and empty for notification-only users).

Risks: the relay count covers approvals and questions only; the Threads list also counts sign-ins, plans, held queues and usage-limit stops (1578). The app corrects the badge whenever it is opened; between opens the relay's narrower count shows. Real-device behaviour is a proof limit until checked on the owner's iPhone.

## Decisions

### Asked
- D-01 Leave the default "Done" push policy alone (step 4) → yes, follow-up for the owner (coordinator, December 6).
### Defaulted (change any before sw-do)
- D-02 Badge-only push on a waiting flip instead of a stored last-badge column → no D1 migration (reversible).
- D-03 Foreground cleanup removes "Done"/"Failed" notifications of any thread not waiting, read or not → the Threads list is the record (reversible).
### Open
- none

## Tasks

### T-01 Relay collapse id, badge and badge-only pushes
- AC: AC-01, AC-02, AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/ApnsClient.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/AgentActivityRows.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/AgentActivityPublisher.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/ApnsDeliveries.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/agentActivity/apnsDeliveryJobs.ts | Test: node node_modules/vite-plus/bin/vp test run infra/relay/src/agentActivity

### T-02 iPhone clears delivered notifications and sets the badge
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/DeliveredNotifications.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Support/NotificationReconcile.swift, repositories/anton-abyzov/specwithcode/apps/ios/App/SpecWithCodeApp.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCSyncTests/DeliveredNotificationsTests.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests/SWCFeaturesTests/NotificationReconcileTests.swift | Test: swift test --package-path apps/ios/SWCKit --filter "NotificationReconcileTests|DeliveredNotificationsTests" (CI job iPhone widths)

### T-03 PR, review, merge
- AC: AC-06 | Files: none | Test: PR checks green on the exact head

## Follow-ups

- Step 4 (owner decides): push "Done" only for runs longer than a few minutes, or turn coordinator "Done" off on the phone.
- Android: the same collapse (notification tag) and clearing for FCM.
- Pre-existing: a late APNs 410 for an old token can clear a newly registered one (`invalidateDeliveryToken` matches only user and device).
- Relay count parity: publish sign-in, plan, held-queue and usage-limit waits as attention phases so the background badge equals the Threads list.
