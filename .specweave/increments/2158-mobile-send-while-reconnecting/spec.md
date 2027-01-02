# Send to a coordinator while its machine reconnects, whatever other machines do

## Problem

On January 2, 2027 at 13:53 the owner opened a project coordinator on an iPhone to send one message. The chat belonged to machine A. The screen said that machine B was unreachable, the composer said "Machine unavailable. Your draft is kept.", and Send was off.

Four faults on `main` at `45544b850` combine to produce that screen:

1. **Send is off whenever the phone has no live socket to the chat's own machine.** `ChatComposerControl.blockedReason` (iOS) and `ComposerRules.line` (Android) return a blocking line. The iOS engine below it already waits for a reconnection and delivers once, with the same command id, so the gate hides a recovery that works.
2. **The banner names the wrong machine.** `LinkedCoordinatorBanner` reports the copy that `LinkedProjectResolver.coordinator` ranks first by epoch. Every machine now runs its own coordinator, so that copy is often not the one on screen. The person is told about B while the chat waits for A.
3. **One slow machine delays the others.** `refreshConnectStatuses` starts one status request per machine, then waits for all of them (up to 15 s each) before it wakes any machine the relay reported online. Both platforms do this.
4. **Android waits 10 s for a reconnection and nudges once**, then fails the message. iOS waits 45 s and nudges every 10 s.

The phone had build 1994 (December 26, 2026), the newest one in App Store Connect. The connection fixes merged since then (#2163, #2235, #2288, #2293) are not on it.

## Scope

In: the composer, the linked-project banner and the relay status refresh in the native iPhone, iPad and Android apps, the Android send wait, regression tests, and simulator screenshots. Landing #2281 (increment 2140) first, as its own pull request.

Out: a persistent outbox, sending through another machine, relay or server changes, account or pairing changes, the older Expo app, and store submission.

## Acceptance Criteria

- [ ] AC-01: With the chat's machine connecting or offline but able to reconnect, Send is on in iPhone, iPad and Android, and the line names that machine and says the message goes when it connects.
- [ ] AC-02: Send stays off, with its own reason, for a machine that is switched off, waiting for approval, needs pairing or sign-in again, or runs an unsupported version, and for a read-only connection or an archived, paused or deleted chat.
- [ ] AC-03: A message sent while the machine is offline is delivered exactly once after it reconnects. If the wait ends first, the text and attachments return to the composer with the reason.
- [ ] AC-04: An unreachable peer machine never changes Send, the composer line or the banner of a chat whose own machine is connected.
- [ ] AC-05: The banner describes only the machine of the open copy, in the chat and in the project overview.
- [ ] AC-06: A machine the relay reports online starts connecting as soon as its own answer arrives, while another machine's status request is still pending. Removal and sign-out handling are unchanged.
- [ ] AC-07: Android waits up to 45 s for a reconnection and nudges it every 10 s, like iOS.

## Approach

Derive one "can still reconnect" answer in each sync engine, from the same terminal states `send` refuses, and expose it on the session. The composer reads it: a reconnectable machine gives a status line that does not block, a terminal one keeps a blocking line. Keep the existing send wait and command ids.

Pass the opened copy to the banner instead of ranking copies. Keep the ranking for the screens that list every copy.

Wake each machine in its own status task, on the engine, after checking the sign-in generation. Keep detached tasks on iOS: a task group there crashed at launch before.

Risk: a message could wait on a machine that never returns. The wait is bounded and the draft comes back. A persistent outbox was rejected: it would deliver stale instructions to an agent hours later.

## Review

Adversarial review by another model family through the Review track, until SHIP. Blocking: lost or duplicated messages, a send to a refused machine, a broken removal or sign-out path.

## Decisions

### Asked
- None.
### Defaulted (change any before sw-do)
- D-01: bounded 45 s wait, not a persistent outbox.
- D-02: the message goes only to the chat's own machine, never rerouted to a reachable copy, because each coordinator has its own conversation.
- D-03: 2140 lands as its own pull request first.
### Open
- none

## Tasks

### T-01 Send while the chat's machine reconnects, iPhone and iPad
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Chat, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/Weave/Components/ComposerBar.swift, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync, repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Tests | Test: swift test --package-path apps/ios/SWCKit --filter 'SendRecoveryTests|ComposerConnectionTests'

### T-02 Banner speaks about the open copy
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCFeatures/Linked, repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/linked | Test: swift test --package-path apps/ios/SWCKit --filter LinkedProjectViewTests && cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*LinkedChatTest'

### T-03 Wake each machine on its own status
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Connect.swift, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveConnectSession.kt | Test: swift test --package-path apps/ios/SWCKit --filter ConnectEngineTests && cd apps/android && ./gradlew :sync:test --tests '*ConnectEngineTest'

### T-04 Send while reconnecting, Android
- AC: AC-01, AC-02, AC-03, AC-04, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat, repositories/anton-abyzov/specwithcode/apps/android/sync/src/main/kotlin/com/specwithcode/sync | Test: cd apps/android && ./gradlew :app:testDebugUnitTest --tests '*ChatComposerRulesTest' :sync:test --tests '*LiveEngineTest'
