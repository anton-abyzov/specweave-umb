# Second reading of the test cuts, December 29, 2026

**21 of 590 cuts were wrong and are restored.** These 590 cuts touch permissions, sign-in, data, git, handoff or provider rules. Until now they had been checked only by sample. Gemini 4 Neon read each one against app `main` at `dc8dc56cb9`.

```chart
stack | Cuts read one by one | cuts
Safe | 569
Restored | 21
```

20 of the 21 come from the first 185 cuts, which are the permission and sign-in ones. The other three batches of 135 gave one more.

The restored tests merged in [PR 2238](https://github.com/anton-abyzov/persi/pull/2238). Every verdict with its evidence is in `ledger/reread-2026-12-29/verdicts.tsv`.

A Claude session checked that the places cited in batches 2 to 4 exist. Two did not, both in batch 2. It also read 26 of the "safe" verdicts in batches 2 and 3 and agreed with them. The other "safe" verdicts rest on the one reader.

This reading came after the cuts were merged. AC-05 asked for it before.

## Security cuts, read again

The first pick used words in file and test names. It missed 71 security cuts that a second word search found: 24 deleted check scripts, folders or their files, and 47 tests. A new session of Gemini 4 Neon read those, and the 182 security cuts that had one reader. It did not see the earlier verdicts.

| Group | Cuts | Safe | Restored |
|---|---:|---:|---:|
| Not read before | 71 | 65 | 6 |
| Read once before | 182 | 171 | 11 |

The 17 restored checks are in [PR 2252](https://github.com/anton-abyzov/persi/pull/2252). Each one was proved by breaking its rule in the code: the restored test failed. Verdicts: `ledger/reread-2026-12-29/security-second-reading.tsv`. That table also lists one test that turned out not to be deleted.

**How far to trust it.** 20 known mistakes were hidden in the batch. The reader found 15. Both readers are sessions of the same model. A few wrong cuts may remain.

**AC-05 is not met and not waived.** The order it asked for, reading before merging, did not happen. The reading is not complete either: a full count on December 29, 2026 found 4,149 deleted test cases and check scripts that no other model family has read. Word searches picked the ones that were. An independent reader is now sorting all 4,149 by area and reading the security ones. Both facts are in 2111.

## Restored after the first reading

- `apps/mobile/src/features/threads/PendingApprovalCard.test.tsx` · shows the command monospaced in a bounded well
- `apps/web/src/components/chat/AccessRecommendation.test.tsx` · rings the chip and shows the callout with the shared explanation, focused on Switch
- `apps/web/src/components/chat/AccessRecommendation.test.tsx` · leaves focus in the message box when the person is typing
- `apps/web/src/components/chat/AccessRequestCard.test.tsx` · shows a device's detail under its name and keeps an app's as the tooltip
- `apps/web/src/components/chat/ClaudeShipDialog.test.tsx` · explains full access, plan mode and a new session without blocking
- `apps/web/src/components/chat/HarnessDescription.test.tsx` · shows model facts and per-token billing without inferring missing capabilities
- `apps/web/src/components/chat/MessagesTimeline.toolActivity.test.ts` · shows the original rows indented when the summary is open
- `apps/web/src/components/clerk/clerkAppearance.test.ts` · hides only the sign-up step's link to the hosted sign-in page
- `apps/web/src/components/devices/ConnectDeviceViews.test.tsx` · keeps the one-device pop-up as it was, plus the ID
- `apps/web/src/components/onboarding/ChromeAccessRow.test.tsx` · paired names its profiles and offers another
- `apps/web/src/components/onboarding/ChromeAccessRow.test.tsx` · where no profile can be read, the store link opens in the profile Chrome used last
- `apps/web/src/components/settings/AccessGrantsList.test.tsx` · shows four entries until asked for all of them
- `apps/web/src/components/settings/AccessGrantsList.test.tsx` · shows every entry, with no toggle, to a sign-in that may only look
- `apps/web/src/components/settings/CopilotSignInHints.test.tsx` · names the sign-ins the machine already has and the enterprise host the code goes to
- `apps/web/src/components/settings/ProviderStatusRow.test.tsx` · gives the machine's words and Check again where the app has no sign-in to start
- `apps/web/src/components/settings/ProviderStatusRow.test.tsx` · shows the panel a sign-in runs in
- `apps/web/src/components/settings/ProviderStatusRow.test.tsx` · says so when the sign-in ended and the agent is still signed out
- `apps/web/src/components/settings/ProviderStatusRow.test.tsx` · keeps Claude's sign-in on screen while the machine reads Claude again
- `apps/web/src/components/settings/SnapShotSettings.test.tsx` · shows permission errors once in a toast and allows retrying
- `apps/web/src/onboarding/providerReadiness.logic.test.ts` · gives %s its own sign-in command
- `packages/client-runtime/src/connection/registry.test.ts` · publishes network status changes independently of connection state

## Restored after the second reading

- `apps/chrome-extension/test/extension.test.js` · tells an already paired profile what pairing again replaces
- `apps/desktop/scripts/electron-launcher.test.mjs` · declares why the macOS app needs protected access
- `apps/mobile/src/features/threads/pendingApprovalPresentation.test.ts` · names every request kind in words
- `apps/server/src/browserExtension/signInView.test.ts` · leaves a held tab out of the Settings tab count
- `apps/web/src/components/chat/ThreadOriginBadge.test.tsx` · whole test file
- `apps/web/src/components/design/systems/workspace/generatedFiles.test.ts` · starts with a comment saying it is generated
- `apps/web/src/components/settings/CodexSetupSection.onboarding.test.tsx` · moves to the app's ChatGPT sign-in on Use another account
- `apps/web/src/components/settings/ConnectDevicesSection.test.tsx` · shows each notice once per session when localStorage refuses to save
- `apps/web/src/components/settings/EnvironmentRoutesList.test.tsx` · separates the destination from a forwarding host without inventing its topology
- `apps/web/src/components/settings/MachineSummary.test.tsx` · says so on the sign-in step too, and not once the machine is linked again
- `apps/web/src/components/settings/StudioFleetConnections.test.tsx` · does not misrepresent loopback as having no remote access or expose a disabled network toggle
- `apps/web/src/components/studio/ProjectFolderChange.test.tsx` · warns about other projects inside or around the folder, deleted ones included
- `apps/web/src/components/studio/shell/RoutingDecisionChip.test.tsx` · names OpenRouter billing from the detailed value
- `apps/web/src/components/studio/shell/signedOutBannerModel.test.ts` · says when the sign-in ends and which machines it keeps reaching
- `apps/web/src/components/studio/shell/signedOutBannerModel.test.ts` · shows nothing when no saved machine depends on the sign-in
- `apps/web/tests/provider-device-auth` · deleted check script, replaced by a unit test
- `scripts/studio-verify/coordinator-privacy.mjs` · deleted check script, replaced by a unit test
