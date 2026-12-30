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

## Everything else, sorted by meaning

Two word searches had missed security cuts, so a full count followed. It found 4,149 deleted test cases and check scripts that no other model family had read. New sessions of Gemini 4 Neon sorted every one by what it protected, not by its name.

```chart
stack | 4,149 cuts nobody else had read | cuts
Outside the areas of AC-05 | 2540
Read, safe | 716
Read, wrong and restored | 111
Data safety, still unread | 782
```

- **Check scripts and folders:** all 254 were opened, and the 123 that touched security or data were read in full. 22 were the only check of a live rule. [PR 2257](https://github.com/anton-abyzov/persi/pull/2257) puts those rules under unit tests.
- **Security test cases:** all 704 were read in full. 89 were wrong cuts, restored in [PR 2258](https://github.com/anton-abyzov/persi/pull/2258). That pull request also brings back 14 cases that guard real behaviour but no security rule. The reader had flagged 18 such cases first and withdrew them later; the reviewer found four of them redundant, and they stayed deleted.
- **Proof:** each restored rule was broken on purpose, and its test failed every time.

Verdicts and evidence are in `2111-test-cleanup-leftovers-jarvis-setup/reports/`: `deleted-scripts-verdicts.tsv`, `deleted-tests-groups.tsv` and `deleted-tests-verdicts.tsv`. A Claude session read the 155 cases outside the areas whose titles sound like security and found none in the wrong group.

**AC-05 is not met and not waived.** The order it asked for, reading before merging, did not happen, and 782 cases about data safety are still unread. 2111 lists each one in `reports/unread-data-tests.md`.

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

## Restored after the full count

- `apps/web/tests/connect-signed-out` · deleted check script, its rule is now a unit test
- `apps/web/tests/cursor-usage-warning` · deleted check script, its rule is now a unit test
- `apps/web/tests/design-canvas` · deleted check script, its rule is now a unit test
- `apps/web/tests/design-systems` · deleted check script, its rule is now a unit test
- `apps/web/tests/design-workspace` · deleted check script, its rule is now a unit test
- `apps/web/tests/design-workspace-1046` · deleted check script, its rule is now a unit test
- `apps/web/tests/increment-traceability` · deleted check script, its rule is now a unit test
- `apps/web/tests/machine-folders` · deleted check script, its rule is now a unit test
- `apps/web/tests/office-document` · deleted check script, its rule is now a unit test
- `apps/web/tests/office-whiteboard` · deleted check script, its rule is now a unit test
- `apps/web/tests/phone-setup` · deleted check script, its rule is now a unit test
- `apps/web/tests/project-folder-choice` · deleted check script, its rule is now a unit test
- `apps/web/tests/replace-model` · deleted check script, its rule is now a unit test
- `apps/web/tests/report-experience` · deleted check script, its rule is now a unit test
- `apps/web/tests/thread-row-meta` · deleted check script, its rule is now a unit test
- `apps/web/tests/umbrella-worktrees` · deleted check script, its rule is now a unit test
- `apps/web/tests/usage-limit-recovery` · deleted check script, its rule is now a unit test
- `scripts/studio-limit-handoff/verify.mjs` · deleted check script, its rule is now a unit test
- `scripts/studio-projects/specweave-on-demand.mjs` · deleted check script, its rule is now a unit test
- `scripts/studio-verify/design-boards-slides.mjs` · deleted check script, its rule is now a unit test
- `scripts/studio-verify/settings-design.mjs` · deleted check script, its rule is now a unit test
- `scripts/studio-workspaces/verify-installed.mjs` · deleted check script, its rule is now a unit test
- `apps/chrome-extension/test/extension.test.js` · never leaves color as the only signal
- `apps/desktop/src/app/DesktopObservability.test.ts` · exports kill switch warnings through the configured logger
- `apps/desktop/src/app/DesktopOpenFile.test.ts` · never treats the executable as a file to open
- `apps/desktop/src/cli/commandLineTool.test.ts` · falls back to the profile's AppData when LOCALAPPDATA is empty
- `apps/desktop/src/screenShare/screenShareWindows.logic.test.ts` · is wide enough for a machine's name, its detail and its ID
- `apps/desktop/src/screenShare/screenShareWindows.logic.test.ts` · sits at the top centre of the work area
- `apps/desktop/src/screenShare/screenShareWindows.logic.test.ts` · says who is viewing and has Stop
- `apps/desktop/src/screenShare/screenViewerWindows.logic.test.ts` · names itself after the machine in one bounded plain line
- `apps/desktop/src/shell/DesktopShellEnvironment.test.ts` · logs command failures with safe probe context and the exact cause
- `apps/desktop/src/snapShot/LinuxSnapShot.test.ts` · does not try the extension or picker after portal rejection %s
- `apps/server/src/claudeModelOptions.test.ts` · keeps control characters out of a background work name
- `apps/server/src/cli/mods.test.ts` · lists installed mods with their status
- `apps/server/src/pathExpansion.test.ts` · does not expand ~user paths
- `apps/server/src/preview/localServerPage.test.ts` · leaves unknown and invalid references alone
- `apps/server/src/preview/localServerPage.test.ts` · strips control characters
- `apps/server/src/review/AdversarialReviewReactor.test.ts` · does not review a worker whose coordinator a routine started
- `apps/server/src/review/AdversarialReviewReactor.test.ts` · never reviews a thread set to Off
- `apps/server/src/terminal/openInTerminal.test.ts` · removes the .command file even when the block replaces the shell with exec
- `apps/web/src/components/artifactApps/artifactAppPage.test.ts` · ignores tools other than page publishing
- `apps/web/src/components/chat/ChatSettingsDialog.test.tsx` · shows a chat's machine, its own folder and model, and no project settings
- `apps/web/src/components/chat/ChromeConnectCard.test.tsx` · links to the thread machine's Chrome settings
- `apps/web/src/components/chat/ComposerSkillsPopover.logic.test.ts` · keeps the selected copy's observed version when a merged row has another lock target
- `apps/web/src/components/chat/ComposerSkillsPopover.logic.test.ts` · says which version the lock holds when the matching file states another
- `apps/web/src/components/chat/ComposerSkillsPopover.logic.test.ts` · shows a lock that names its folder only on the copy inside that folder
- `apps/web/src/components/chat/ComposerSkillsPopover.logic.test.ts` · does not say a user copy has no lock entry when the row keeps the project lock
- `apps/web/src/components/chat/ComposerSkillsPopover.logic.test.ts` · says when no lock of the file's own scope lists it
- `apps/web/src/components/chat/DecisionCard.test.tsx` · *
- `apps/web/src/components/chat/HarnessDescription.test.tsx` · keeps custom instance identity distinct from its runtime and model vendor
- `apps/web/src/components/chat/InlineShellRun.test.tsx` · names the machine on the Run button
- `apps/web/src/components/chat/ModelPickerEffortStrip.test.tsx` · names the cost of Fast on the strip's switch
- `apps/web/src/components/chat/ThreadMetaRow.test.tsx` · names the machine first, even with nothing else to show
- `apps/web/src/components/chat/TraitsPicker.advisor.test.tsx` · names the cost of any described boolean option, not only Ultracode
- `apps/web/src/components/chat/toolOutputPresentation.test.tsx` · formats PowerShell summaries with visible control characters and bounded lines
- `apps/web/src/components/cloud/CloudEnvironmentConnectList.test.tsx` · says Connect is another way in that leaves agents alone
- `apps/web/src/components/design/systems/workspace/FilesBrowser.test.tsx` · groups the files with where each one shows, and hides dot paths
- `apps/web/src/components/files/BrowserDocumentFrame.test.tsx` · opens an HTML report on the shared report page, at the wide measure
- `apps/web/src/components/files/hostFilePreview.test.ts` · leaves a relative path alone without a workspace root
- `apps/web/src/components/onboarding/IPhoneRow.test.tsx` · is ready to try once Mac apps are allowed
- `apps/web/src/components/onboarding/IPhoneRow.test.tsx` · open, it shows the button, the three steps, the stop line and the limits
- `apps/web/src/components/onboarding/MacAppsRow.test.tsx` · allowed shows a chip and no button
- `apps/web/src/components/onboarding/MacAppsRow.test.tsx` · not allowed says so in words beside Allow, and only then
- `apps/web/src/components/onboarding/MacAppsRow.test.tsx` · partly allowed names the one still off
- `apps/web/src/components/onboarding/MacAppsRow.test.tsx` · needs reopening says why and offers Reopen
- `apps/web/src/components/onboarding/MacAppsRow.test.tsx` · could not check offers Retry
- `apps/web/src/components/pullRequest/pullRequestMarkdown.logic.test.ts` · does not let a different fence marker close an open fence
- `apps/web/src/components/pullRequest/pullRequestMarkdown.logic.test.ts` · treats an info-string fence as a nested opener, not a close
- `apps/web/src/components/pullRequest/pullRequestMarkdown.logic.test.ts` · leaves an indented code line alone even when it is only a video link
- `apps/web/src/components/screenShare/screenShareReadiness.logic.test.ts` · names the control list in that Mac's words, with every step on that machine
- `apps/web/src/components/screenShare/screenViewer.logic.test.ts` · has plain words for every reason the machine or the server can give
- `apps/web/src/components/settings/AddDeviceDialog.logic.test.ts` · folds finished setup into one line that counts the phones
- `apps/web/src/components/settings/AddDeviceDialog.test.tsx` · asks one question, a phone or a computer, and starts on the phone
- `apps/web/src/components/settings/AddDeviceDialog.test.tsx` · folds finished setup into one line instead of a checklist
- `apps/web/src/components/settings/AddDeviceWithCodeRow.test.tsx` · Machines > opens the code dialog for this machine from its button
- `apps/web/src/components/settings/AddOpenModelDialog.test.tsx` · lists the six presets with their marks and the no-resale note
- `apps/web/src/components/settings/AddProviderInstanceDialog.environment.test.tsx` · reads and writes settings through the supplied environment
- `apps/web/src/components/settings/BrowserExtensionSettings.test.tsx` · asks a hand-loaded profile to switch to the store install
- `apps/web/src/components/settings/ChatGptWelcomeCoordinator.test.tsx` · shows only for the machine this window signed in, not for other machines
- `apps/web/src/components/settings/CommandLineCard.test.tsx` · names another specwithcode earlier on PATH
- `apps/web/src/components/settings/ConnectAdminSettings.test.tsx` · offers a retry when the owner check could not be made
- `apps/web/src/components/settings/ConnectDevicesSection.test.tsx` · lists approved devices with who approved them and a Remove button
- `apps/web/src/components/settings/FolderCopyLanSettings.test.tsx` · states the three accepted risks in plain words once it shows
- `apps/web/src/components/settings/PhoneConnectSettings.test.tsx` · offers Turn on once signed in
- `apps/web/src/components/settings/PhoneConnectSettings.test.tsx` · waits for the phone with the store code and no primary button once Connect is on
- `apps/web/src/components/settings/PhoneDevices.logic.test.ts` · says what removing does and how to undo it
- `apps/web/src/components/settings/PhoneDevices.logic.test.ts` · confirms the removal, or that the phone was already gone
- `apps/web/src/components/settings/PhoneSetupDialog.test.tsx` · names what to turn on and offers the button that does it
- `apps/web/src/components/settings/PhoneSetupDialog.test.tsx` · says where to go in a window that has no such switches
- `apps/web/src/components/settings/ProviderInstanceCard.test.ts` · says a provider was turned on automatically, with Undo, only while it is on
- `apps/web/src/components/settings/addClaudeAccount.logic.test.ts` · falls back to a plain name when the label has no letters or digits
- `apps/web/src/components/studio/ProjectCreation.test.tsx` · leaves the machine to the row above the form and omits GitHub publishing for Personal
- `apps/web/src/components/studio/ProjectFolderChange.test.ts` · falls back to a plain reason when a refusal has no detail
- `apps/web/src/components/studio/ProjectWorkspaceSettings.test.tsx` · repository entries > marks an allowed folder that is inside the project folder
- `apps/web/src/components/studio/shell/RoutingDecisionChip.test.tsx` · lists the long-audio steps and marks an unmoved, uncertain decision
- `apps/web/src/components/studio/shell/SidebarChatRow.rename.test.tsx` · ends the edit for good when renaming stops being allowed
- `apps/web/src/exactClipboardText.test.ts` · removes zero-width joiners a path never holds
- `apps/web/src/hooks/useCopyToClipboard.test.ts` · writes a fenced path without its trailing newline or invisible characters
- `apps/web/src/openVsxThemes.test.ts` · reports an unavailable search when every detail response is malformed
- `apps/web/src/studio/assistantServices.test.ts` · says how many tools are allowed
- `apps/web/src/studio/copyRoute.test.ts` · names the local network, Connect, or both
- `packages/client-runtime/src/preview/serverBrowserStream.test.ts` · says who is driving the tab
- `packages/client-runtime/src/preview/serverBrowserStream.test.ts` · offers take over, or hand back while you drive
- `packages/client-runtime/src/state/assets.test.ts` · uses the correct environment for $name
- `packages/contracts/src/externalBrowser.test.ts` · adds the folder only to tell same-named profiles apart
- `packages/shared/src/accountIdentity.test.ts` · falls back to the login, then the key's short id, then the machine
- `packages/shared/src/composerInlineTokens.test.ts` · leaves a file link past the label cap as plain text
- `packages/shared/src/filePreview.test.ts` · classifies the decoded pathname of %s
- `packages/shared/src/filePreview.test.ts` · distinguishes authored URLs from literal filenames in %s
- `packages/shared/src/nodeRuntime.test.ts` · rejects a hard-linked node alias pointing back at the standalone app
- `packages/shared/src/projectOrigin.test.ts` · treats %s as a check's folder
