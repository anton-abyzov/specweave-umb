<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a head=dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a at=2026-12-29T13:56:35.967Z -->
# Review: 1744-test-suite-signal-cleanup (AC-05 re-read, batch 1: auth, permissions, privacy and secrets)
Verdict: fix first · risk: high · 108 files · 20 findings (0 critical, 20 high)
Reviewer context: new session (Gemini 4 Neon on Antigravity; independent model family re-reading Claude-proposed test cuts)

- Reviewed repository: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/app` (`anton-abyzov/persi`, `main`)
- Reviewed commit: `dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a` (compared against pre-cleanup `268b32b73`)
- Scope: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/cuts/batch-1.md` (185 applied cuts, IDs `1-001` through `1-185`)
- Verdict table: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/cuts/verdicts-1.tsv`
- Date: December 29, 2026
- Summary: 165 `clear`, 20 `restore` (10.8% restore rate across batch 1).

## [high] apps/mobile/src/features/threads/PendingApprovalCard.tsx:121-127 (`1-016`) mobile command approval card detail unguarded
Cut `shows the command monospaced in a bounded well` was the sole test verifying that `approval.detail` renders on a mobile command approval card; removing lines 121-127 leaves Approve/Decline buttons with no visible command text and zero failing tests. Restore a test rendering a command `approval({ detail })` and asserting `aria-label="Command"` and the command text.

## [high] apps/web/src/components/chat/AccessRecommendation.tsx:190 (`1-043`) Full access upgrade explanation unguarded
Cut `rings the chip and shows the callout with the shared explanation, focused on Switch` was the sole test asserting `<FullAccessExplanation />` (`apps/web/src/components/onboarding/FullAccessExplanation.tsx:18-34`) renders inside the "Switch to Full access" callout. Restore a test checking `wizard.access.allowCommands` and `wizard.access.stillStops` appear in the callout.

## [high] apps/web/src/components/chat/AccessRecommendation.tsx:224-231 (`1-044`) focus-steal protection on Full access button unguarded
Cut `leaves focus in the message box when the person is typing` was the sole test of `isTextEntry` / `initialFocus` (`AccessRecommendation.tsx:298-300`), which keeps the auto-opening callout from moving focus from a typing textarea onto the "Switch to Full access" accept button (`primaryRef`, line 197). Restore the focused-textarea test asserting `document.activeElement` stays on the textarea.

## [high] apps/web/src/components/chat/AccessRequestCard.tsx:505-513 (`1-047`) granted capability detail on access prompt unguarded
Cut `shows a device's detail under its name and keeps an app's as the tooltip` was the sole test checking `showDetail` (`AccessRequestCard.tsx:540-547`, `data-access-subject-detail`), which renders a device/folder/machine capability or path visibly instead of hiding it in a tooltip. Restore the static-markup check on `data-access-subject-detail` vs app `title`.

## [high] apps/web/src/components/chat/ClaudeShipDialog.tsx:146-150 (`1-050`) `/ship` advisory mode-change warnings unguarded
Cut `explains full access, plan mode and a new session without blocking` was the sole UI test rendering `advisory` notes (`ClaudeShipDialog.tsx:47-62`) warning that `/ship` leaves read-only plan mode to commit/push and switches `full-access` to `auto`, while keeping `open.disabled === false`. Restore the test checking `[data-kind]` notes and `open.disabled === false`.

## [high] apps/web/src/components/chat/HarnessDescription.tsx:12-38 (`1-052`) per-token billing disclosure unguarded
Cut `shows model facts and per-token billing without inferring missing capabilities` was the sole test exercising `describeModelFacts` for `"paid-router"`/`"api"` (`"Billed per token"`) and `modelBillingNote` returning `null` for reported billing. Restore assertions for `"paid-router"` (`"Billed per token"`), unreported (`""`), and `modelBillingNote` on `"subscription"` vs missing.

## [high] apps/web/src/components/chat/MessagesTimeline.logic.ts:2718-2720 (`1-055`) expanding folded tool-activity group unguarded
Cut `shows the original rows indented when the summary is open` was the sole test exercising `if (expanded)` for `tool-activity` rows; breaking expansion leaves users unable to inspect folded commands, errors, or notes. Restore the `expandedWorkGroupIds: new Set([groupId])` test asserting `summary.expanded === true` and indented `withinToolActivity` rows.

## [high] apps/web/src/components/clerk/clerkAppearance.ts:42-48 (`1-070`) desktop Clerk sign-up hosted link hiding unguarded
Cut `hides only the sign-up step's link to the hosted sign-in page` was the sole test importing or checking `desktopClerkAppearance.elements.footerAction__signUp = { display: "none" }`, which stops Electron sign-up from routing users out to Clerk's hosted page in the system browser. Restore the `desktopClerkAppearance` assertion.

## [high] apps/web/src/components/devices/ConnectDeviceViews.tsx:294-314 (`1-078`) account provenance on 1-device approval prompt unguarded
Cut `keeps the one-device pop-up as it was, plus the ID` was the sole test checking `[data-device-approval-line]` (`ConnectDeviceViews.tsx:297-301`), which shows which authenticated `account` is requesting device approval. Restore a test checking `[data-device-approval-line]` renders the asking device and signed-in account.

## [high] apps/web/src/components/onboarding/ChromeAccessRow.tsx:119-149 (`1-085`) non-Web-Store / outdated Chrome extension warnings unguarded
Cut `paired names its profiles and offers another` was the sole UI test rendering `ChromeAccessRowView` `notes` for `notFromStore` (`"not from the Chrome Web Store."`) and `outdated` (`"an older extension."`). Restore a test rendering paired profiles with `fromStore: false` and older `extensionVersion`.

## [high] apps/web/src/components/onboarding/ChromeAccessRow.tsx:294-305 (`1-086`) unreadable Chrome profile fallback and last-used warning unguarded
Cut `where no profile can be read, the store link opens in the profile Chrome used last` was the sole test where `readChromeProfiles()` resolves to `null`, guarding `setProfilesRead(true)` (line 299) and the fallback `<a href>` + `"It opens in the Chrome profile you used last."` warning (`BrowserExtensionSetup.tsx:156-176`). Restore the `profiles.mockResolvedValue(null)` test.

## [high] apps/web/src/components/settings/AccessGrantsList.tsx:157-168 (`1-092`) expand toggle for permanent access grants #5+ unguarded
Cut `shows four entries until asked for all of them` was the sole test mounting >4 grants and clicking `access-grants-app-toggle`; breaking `showAll` (`AccessGrantsList.tsx:75`) or the toggle leaves permanent `"Always"` grants #5+ invisible and unrevocable. Restore the 6-grant expand test.

## [high] apps/web/src/components/settings/AccessGrantsList.tsx:74-75 (`1-094`) read-only full visibility of permanent access grants unguarded
Cut `shows every entry, with no toggle, to a sign-in that may only look` was the sole test setting `rows.locked = true`, guarding `openFor === environmentId || locked` so read-only viewers can inspect all permanent grants without an unclickable toggle. Restore the `rows.locked = true` 6-grant test.

## [high] apps/web/src/components/settings/CopilotSignInHints.tsx:121-126 (`1-104`) enterprise Copilot sign-in host and existing-sign-ins panel unguarded
Cut `names the sign-ins the machine already has and the enterprise host the code goes to` was the sole test covering single-enterprise-host detection (`hosts.length === 1 && hosts[0] !== "github.com"`) and the `"Other GitHub sign-ins"` panel (`CopilotSignInHints.tsx:207-234`). Restore the single-enterprise-host + `vscodeCopilot: true` render test.

## [high] apps/web/src/components/settings/ProviderStatusRow.tsx:226-227 (`1-114`) fallback message and Check again when no sign-in path exists unguarded
Cut `gives the machine's words and Check again where the app has no sign-in to start` was the sole test exercising `noWayToSignIn` (`ProviderStatusRow.tsx:240,386-388`); the claimed twin in `providerStatus.test.ts:289` tests the opposite branch. Restore the unknown signed-out driver test checking `provider.message` and `["Check again"]`.

## [high] apps/web/src/components/settings/ProviderStatusRow.tsx:620-627 (`1-116`) in-app sign-in panel mount and button disable unguarded
Cut `shows the panel a sign-in runs in` was the sole test setting `mocks.panel.session` non-null, guarding `<AgentSetupPanel>` mounting and disabling `Sign in` at `ProviderStatusRow.tsx:396`. Restore the active-session render test.

## [high] apps/web/src/components/settings/ProviderStatusRow.tsx:430-434 (`1-117`) failed sign-in notice and post-sign-in checking state unguarded
Cut `says so when the sign-in ended and the agent is still signed out` was the sole test setting `endedInstance` and `checkingInstance` (`ProviderStatusRow.tsx:186,378,466-473`). Restore the `endedInstance` -> `checkingInstance` transition test.

## [high] apps/web/src/components/settings/ProviderStatusRow.tsx:163-171 (`1-118`) keeping ClaudeSignIn mounted across background re-probes unguarded
Cut `keeps Claude's sign-in on screen while the machine reads Claude again` was the sole test exercising `signingIn`, `readingAgain`, and `view.state === "ready"` reset (`ProviderStatusRow.tsx:599-608`); the claimed twin (`statusRowShowsSetup`) is not called by `ProviderStatusRow.tsx`. Restore the `signedOut` -> `warning/unknown` -> `ready` transition test.

## [high] apps/web/src/components/settings/SnapShotSettings.tsx:126-156 (`1-121`) Linux portal shortcut permission retry and error toast unguarded
Cut `shows permission errors once in a toast and allows retrying` was the sole test rendering/clicking `"Shortcut permissions"` (`SnapShotSettings.tsx:471-482`) and exercising `setup("retry-shortcut")` error toast + `finally { setSetupBusy(false) }`. Restore the rejection + retry test.

## [high] apps/web/src/onboarding/providerReadiness.logic.ts:132 (`1-166`) Muse Code sign-in command mapping unguarded
Cut `gives %s its own sign-in command [1/row3]` (`["muse", "muse login"]`) left `muse` as the only untested entry in untyped `Record<string, ...>` `SIGN_IN_COMMANDS` (lines 125-135), so deleting or mistyping line 132 breaks Muse Code sign-in with zero test or TypeScript failures. Restore the `["muse", "muse login"]` row in `providerReadiness.logic.test.ts:337-347`.

Nits: none.
