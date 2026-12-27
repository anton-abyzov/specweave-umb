# Coordinator results on desktop and iOS

[Persi #1956](https://github.com/anton-abyzov/persi/pull/1956) at `8d0c5ce969e15a1611bb7db631c873e1d2dd905b` builds on desktop release `v1.3.24`. The release contains #1917, #1941 and #1944. The [identity-checked M5 server](m5-runtime.json) reported 1.3.24 on December 22, 2026 at 9:15 AM EST. The desktop window version is unverified. Its last reported settings used Normal for the conversation and Concise for the agent's writing. Select Results only in Conversation shows for the shortest history. The two preferences remain independent.

## Reproduction

The title of a worker can survive after a retained notice loses its Markdown. The old matcher expected a linked title or the literal word Worker. Standalone progress and elapsed-time text can also arrive as assistant messages. Actual metadata-only buttons and duration labels were already gated out in Results only. Folded steps still exposes activity. This fixture reconstructs the reported case and does not establish the original M5 row types.

[Before on desktop](before-opus-1320-history.png) · [After on desktop](after-opus-1320-history.png) · [Live at phone width](after-opus-390-live.png)

The headless production coordinator component with a mock store and Markdown renderer showed 13 retained receipts before the fix. After the fix, history, a live receipt and reload kept the question, showcase link text and decision. There were no empty articles or activity buttons. [Desktop assertions](after-opus-1320.json) and [narrow assertions](after-opus-390.json) check the rendered text. The mock does not prove navigation to the link.

[Before on iOS](iphone-before.png) · [After on iOS](iphone-after.png)

The offline iPhone 17 Pro simulator fixture exercised production transcript mapping and native rows. It kept the warning, tappable worker name and pending approval. The original history remains available in Everything. No real approvals were answered.

## Checks

86 web tests and 38 Swift tests passed. The long-history case covers 10,000 replies on one wake. The desktop code now indexes runs once per preparation and appends replies without recopying the previous array. Focused lint reported four warnings in the existing React logic. The two new regression tests failed before the change. The native fixture passed after the change.

## Before deployment

The latest App Store Connect build read on December 22, 2026 was 1.0.4 (74). AntonDuo had that build. The iPhone 16 Pro was locked. Both targets were eligible for the signed profile.

## Round one corrections

The independent reviewer identified two regressions in the first revision. New tests reproduced both on the reviewed commit. On iOS, agent progress and wake notices could render as user messages in ordinary threads. On desktop, legacy worker notices could survive as user messages while a real assistant message disappeared. The fixes in `ceb7f65216c7c8d6a9014cef36cda77b5df6fa25` distinguish message authors from their display roles and keep the assistant progress rule specific to coordinators. 94 web tests and 39 Swift tests passed. The next review cleared both findings.

The first signed Release build 75 passed signature validation and its provisioning profile covers both target phones. That artifact was superseded before installation. Only the rebuilt app was installed.


## Merged and deployed on December 22, 2026

[Round two](reviews/review-gemini-4-neon-2.md) approved `ceb7f65216c7c8d6a9014cef36cda77b5df6fa25`. GitHub reported 14 checks passed and 11 skipped, including a successful iPhone width check and a skipped mobile native gate. [Merge 78a718f22](https://github.com/anton-abyzov/persi/commit/78a718f226566cf172bb7f94db301eab53920d95) and the reviewed head have the same Git tree, `09adb53e808bf6d64a85a2c3e710465efa2c3c9e`.

The corrected [iOS simulator screenshot](iphone-reviewed.png) kept the warning and pending approval. Xcode 27.2 produced an optimized development-signed Release build with the existing bundle ID. Signature verification passed. The local build number 75 follows App Store Connect build 74. No upload or TestFlight publication occurred.

| Target | Verified | Remaining |
| --- | --- | --- |
| M5 | Server 1.3.24. Latest published desktop version 1.3.24. | The release script reports the fix is unpublished. Next scheduled window at 12:07 PM EST. Verify the release, running app and Results only view afterward. |
| AntonDuo | In-place installation from 1.0.4 (74) to [1.0.4 (75)](duo-version.txt). No uninstall or reset. | Launch later confirmed with the installed process and on screen. See the follow-up below. |
| iPhoneA, iPhone 16 Pro | Updated in place from 1.0.4 (1890) to [1.0.4 (1992)](iphone16-version.txt). | [Launch refused after relock](iphone16-launch.txt). Retained data and conversation unverified. |

## Follow-up after unlock

On December 22, 2026, the iPhone 16 Pro reported an existing development build 1890 with Watch support. I used the Watch-inclusive Release configuration for this phone and local build number 1992 to preserve its companion support. The reviewed source and merged tree are identical. The signature, device profile and embedded Watch app were checked before installation. A separate Watch installation was not verified. The 16 Pro relocked before launch.

Duo's running process 11861 matched the installed executable path for build 75. Mirroring settings identified AntonDuo, and the app showed the current phone as iPhone Duo. Existing conversations remained available. In the M5 project coordinator, the activity row and Opus worker receipt appeared with steps folded. Mirroring disconnected before the Results only view could be checked. [Local Duo screenshot](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-22-results/duo-folded.jpg). No device requests were approved or dismissed.

## Physical launch verification on December 22, 2026

At 5:29 PM EST, CoreDevice listed Persi 1.0.4 on both targets, returned `Launched application with com.specwithcode.ios bundle identifier.` for each, and showed the app executable running. No reinstall, reset or change to companion apps was needed. This supersedes the earlier launch refusal.

| Target | Build | Main process | Receipt on M4 |
| --- | --- | --- | --- |
| iPhoneA, iPhone 16 Pro | 1992 | 90434 | [Launch and process](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-22-results/iphone16-recheck.txt) |
| AntonDuo | 75 | 11861 | [Launch and process](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-22-results/duo-recheck.txt) |

The [scheduled macOS release](https://github.com/anton-abyzov/persi/actions/runs/51119583625) stopped at `server: src/liveAgent/liveAgent.test.ts failed again on retry`. [PR #1958](https://github.com/anton-abyzov/persi/pull/1958) corrected the expired test fixture. GitHub still listed 1.3.24 as latest at 5:29 PM EST. Desktop publication and M5 verification remain pending.

The physical Results only check is still open. [Mirroring on M4](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-22-results/duo-in-use.jpg) reported “iPhone in Use” and “Lock your iPhone to connect.” The 16 Pro launch establishes process health only.

## AntonDuo visual verification on December 22, 2026

At 5:34 PM EST the phone connected through iPhone Mirroring. This resolves the earlier connection issue. On the M5 specweave coordinator, [the original history](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-22-results/duo-receipts.jpg) showed repeated worker reports including the Opus showcase. [Folded steps](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-22-results/duo-comparison.jpg) showed “Worked · 10 tool calls” and two worker reports below the M1 answer. [Results only](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-22-results/duo-results.jpg) removed those rows. The user request, M1 lock explanation, Remote desktop investigation link and both device review controls remained visible. Neither request was answered or dismissed.

I left Results only selected for [This thread](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-22-results/duo-scope.jpg) on Duo. The default for other threads and agent reply style stayed unchanged. The iPhone 16 Pro has launch evidence only. The latest desktop release was still 1.3.24 at 5:33 PM EST.

## December 24, 2026 release verification

[Persi v1.3.25](https://github.com/anton-abyzov/persi/releases/tag/v1.3.25) shipped December 22, 2026 at 6:59 PM EST. The [release comparison](https://github.com/anton-abyzov/persi/compare/78a718f226566cf172bb7f94db301eab53920d95...v1.3.25) reports the full #1956 merge as its merge base. This supersedes the pending publication notes above.

M5’s current running version and desktop Results only view remain unverified. The December 22 server reading predates publication. Duo displayed the M5 conversation on iOS. Neither establishes the view in the M5 desktop window. No settings were changed during this check.

[Strict verification](verify.md) passed with all four tasks complete. The original app PR skipped the server matrix. I stopped the local server rerun after finding green server and web checks on [Persi #1966](https://github.com/anton-abyzov/persi/pull/1966), which includes the expired test correction. SpecWeave accepted both CI proofs on `7973ab54dca751437d9951425bcfd07d52b57988`. Its tree matches merge `7d4e99500`. All 11 files changed by the [independently reviewed app revision](reviews/review-gemini-4-neon-2.md) are byte-identical there. The ledger result does not imply a new physical device or desktop observation.
