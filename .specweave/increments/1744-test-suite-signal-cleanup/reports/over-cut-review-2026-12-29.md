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

**Correction, December 29, 2026.** This reading did not cover every security cut. The 590 were picked by words in file names and titles. 72 more cuts that touch permissions, sign-in or trust were outside that pick: 17 deleted check scripts or folders, and 55 tests. No reviewer from another model family had read them. They are in a second security reading, together with the 182 security cuts that had one reader. AC-05 is not met.

## Restored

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
