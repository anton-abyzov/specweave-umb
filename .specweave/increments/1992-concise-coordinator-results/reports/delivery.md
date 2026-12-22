# Coordinator results on desktop and iOS

[Persi #1956](https://github.com/anton-abyzov/persi/pull/1956) at `8d0c5ce969e15a1611bb7db631c873e1d2dd905b` builds on desktop release `v1.3.24`. The release contains #1917, #1941 and #1944. The M5 installed version has not been independently read in this run. Its last reported settings used Normal for the conversation and Concise for the agent's writing. Select Results only in Conversation shows for the shortest history. The two preferences remain independent.

## Reproduction

The title of a worker can survive after a retained notice loses its Markdown. The old matcher expected a linked title or the literal word Worker. Standalone progress and elapsed-time text can also arrive as assistant messages. Actual metadata-only buttons and duration labels were already gated out in Results only. Folded steps still exposes activity. This fixture reconstructs the reported case and does not establish the original M5 row types.

[Before on desktop](before-opus-1320-history.png) · [After on desktop](after-opus-1320-history.png) · [Live at phone width](after-opus-390-live.png)

The headless production coordinator component with a mock store and Markdown renderer showed 13 retained receipts before the fix. After the fix, history, a live receipt and reload kept the question, showcase link text and decision. There were no empty articles or activity buttons. [Desktop assertions](after-opus-1320.json) and [narrow assertions](after-opus-390.json) check the rendered text. The mock does not prove navigation to the link.

[Before on iOS](iphone-before.png) · [After on iOS](iphone-after.png)

The offline iPhone 17 Pro simulator fixture exercised production transcript mapping and native rows. It kept the warning, tappable worker name and pending approval. The original history remains available in Everything. No real approvals were answered.

## Checks

86 web tests and 38 Swift tests passed. The long-history case covers 10,000 replies on one wake. The desktop code now indexes runs once per preparation and appends replies without recopying the previous array. Focused lint reported four warnings in the existing React logic. The two new regression tests failed before the change. The native fixture passed after the change.

## Delivery in progress

The latest App Store Connect build read on December 22, 2026 was 1.0.4 (74). AntonDuo had that build. The iPhone 16 Pro was locked. Physical device acceptance, independent review, CI, merge, publication and M5 runtime confirmation remain separate.

## Round one corrections

The independent reviewer identified two regressions in the first revision. New tests reproduced both on the reviewed commit. On iOS, agent progress and wake notices could render as user messages in ordinary threads. On desktop, legacy worker notices could survive as user messages while a real assistant message disappeared. The fixes in `ceb7f65216c7c8d6a9014cef36cda77b5df6fa25` distinguish message authors from their display roles and keep the assistant progress rule specific to coordinators. 94 web tests and 39 Swift tests passed. The PR remains under review.

The first signed Release build 75 passed signature validation and its provisioning profile covers both target phones. That artifact was superseded before installation. Use the rebuilt app only after the review and CI gates pass.
