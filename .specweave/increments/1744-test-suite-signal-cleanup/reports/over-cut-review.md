# Over-cut review for 1744

## December 29, 2026: 21 more restored

590 high-consequence cuts were read one by one, after the merges. 21 were wrong and came back in [PR 2238](https://github.com/anton-abyzov/persi/pull/2238). Method and limits: [second reading](over-cut-review-2026-12-29.md). That report also lists the 111 wrong cuts found later that day by the full count, restored in [PR 2257](https://github.com/anton-abyzov/persi/pull/2257) and [PR 2258](https://github.com/anton-abyzov/persi/pull/2258).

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

### 17 more after a second security reading

253 security cuts were read again or for the first time. 17 were wrong and came back in [PR 2252](https://github.com/anton-abyzov/persi/pull/2252).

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

## December 12, 2026 follow-up

The pilot required fixes. [#1478](https://github.com/anton-abyzov/specwithcode/pull/1478) restored 20 guards after a recheck of all 449 applied pilot cuts. Six subsequent lanes had two passes each. Only joint clears were eligible for the second batch. The original cuts had samples, so the results do not establish that every deletion was safe. Three further checks for saved videos, file uploads and grant lookups merged in [#1615](https://github.com/anton-abyzov/specwithcode/pull/1615).

| Lane | Rows reviewed A / B, including samples | Joint clears | Decision |
|---|---:|---:|---|
| server-a | [238](reviews/over-cut-server-a-A.md) / [238](reviews/over-cut-server-a-B.md) | [182](ledger/server-a/over-cut-cleared-AB.tsv) | [#1496](https://github.com/anton-abyzov/specwithcode/pull/1496) Applied 163. Kept 19 trims. |
| server-b | [351](reviews/over-cut-server-b-A.md) / [351](reviews/over-cut-server-b-B.md) | [285](ledger/server-b/over-cut-cleared-AB.tsv) | [#1498](https://github.com/anton-abyzov/specwithcode/pull/1498) Applied 285. Kept 26 held rows. |
| server-c | [587](reviews/over-cut-server-c-A.md) / [587](reviews/over-cut-server-c-B.md) | [506](ledger/server-c/over-cut-cleared-AB.tsv) | [#1494](https://github.com/anton-abyzov/specwithcode/pull/1494) 503 deletes and two folds. One fold had landed. |
| small | [523](reviews/over-cut-small-A.md) / [523](reviews/over-cut-small-B.md) | [403](ledger/small/over-cut-cleared-AB.tsv) | [#1491](https://github.com/anton-abyzov/specwithcode/pull/1491) Applied 395. Skipped eight and restored one. |
| web-a | [747](reviews/over-cut-web-a-A.md) / [787](reviews/over-cut-web-a-B.md) | [474](ledger/web-a/over-cut-cleared-AB.tsv) | [#1497](https://github.com/anton-abyzov/specwithcode/pull/1497) Applied 470. Left four and restored nine. |
| web-b | [428](reviews/over-cut-web-b-A.md) / [428](reviews/over-cut-web-b-B.md) | [126](ledger/web-b/over-cut-cleared-AB.tsv) | [#1495](https://github.com/anton-abyzov/specwithcode/pull/1495) Applied 126. Restored five. |

All 1,976 joint clears matched a clear verdict in both passes by file, scope, title and occurrence. One title in the web-a list escaped its double quotes. Matching normalized those quotes.

## Restored guards

The [pilot ledger](ledger/pilot-shared/restored-after-recheck.tsv) gives the original reasons. The list below names the applied cuts restored by the follow-ups. Held cases that never left the suite are in the linked verdicts.

- #1478 `packages/shared/src/agentAwareness.test.ts` · keeps a delegated worker quiet while it refreshes authentication
- #1478 `packages/shared/src/composerContextLegacy.test.ts` · keeps a blank line inside a legacy annotation comment
- #1478 `packages/shared/src/favicon.test.ts` · accepts provider-supplied image URLs but rejects extension URLs
- #1478 `packages/shared/src/git.test.ts` · caps the descriptive part at 5 words and 40 characters, outside any prefix
- #1478 `packages/shared/src/htmlRender.test.ts` · is an MCP Apps host-context-changed notification carrying the theme variables
- #1478 `packages/shared/src/htmlRender.test.ts` · sizes an unmeasured visual modestly until the page reports its height
- #1478 `packages/shared/src/htmlRender.test.ts` · takes the taller layout when a breakpoint falls between measured widths
- #1478 `packages/shared/src/observability.test.ts` · normalizes invalid dates without throwing
- #1478 `packages/shared/src/officeSheet/export.test.ts` · renders signed negative column bars below the zero axis in HTML export
- #1478 `packages/shared/src/officeSheet/export.test.ts` · gives a donut slice and its legend row the same colour when a value is zero
- #1478 `packages/shared/src/preview.test.ts` · %s is loopback
- #1478 `packages/shared/src/previewViewport.test.ts` · resolves fill and exact freeform viewports
- #1478 `packages/shared/src/projectNotifications.test.ts` · treats delegated workers as replies and forks as main threads
- #1478 `packages/shared/src/routedMessage.test.ts` · keeps the assistant's note on one bounded line
- #1478 `packages/shared/src/reviewPolicy.test.ts` · decodes percent-encoded header values and ignores an invalid time
- #1478 `packages/shared/src/reviewPolicy.test.ts` · keeps underscores inside a model id and reads bold Files fields
- #1478 `packages/shared/src/sourceControl.test.ts` · recognises ssh:// URLs with any case
- #1478 `packages/shared/src/specweaveIncrement.test.ts` · uses legacy engineering types regardless of capitalization
- #1478 `packages/shared/src/studioMcpToolPresentation.test.ts` · names every computer-use tool, so agents that send only the wire name show a real label
- #1478 `packages/shared/src/taskRouting.test.ts` · records no escalation when the policy turns it off
- #1491 `infra/relay/src/clientConfig.test.ts` · Accept exported assignments and spaces around the equals sign.
- #1497 `apps/web/src/components/chat/BackgroundWorkStrip.dom.test.tsx` · opens the subagent's thread from the popover
- #1497 `apps/web/src/components/chat/ExpandedImagePreview.test.ts` · builds a video preview for a local video attachment
- #1497 `apps/web/src/components/chat/timelineScrollTarget.test.ts` · ([-30])("keeps a nested tool group's scroll out of the timeline: %i", (deltaY) => {
- #1497 `apps/web/src/components/settings/AcpRegistryIcon.test.ts` · single-flights the first fetch and serves later reads from persistent cache
- #1497 `apps/web/src/components/settings/AddDeviceDialog.test.tsx` · offers only the fallback in a build without Connect
- #1497 `apps/web/src/components/settings/ConnectAdminUsage.test.tsx` · reads again when the page refreshes, keeping the numbers on screen meanwhile
- #1497 `apps/web/src/components/settings/SettingsScopeSentence.test.tsx` · says the preview tab is saved in this app window and offers no machine
- #1497 `apps/web/src/components/studio/ProjectWorkspace.render.test.tsx` · shows sources once for split replies and retains them on the concise visible reply
- #1497 `apps/web/src/components/studio/shell/BoardPane.view.test.tsx` · never opens or changes the card from Enter or Space elsewhere
- #1497 `apps/web/src/components/studio/shell/BoardPane.view.test.tsx` · closes on Escape with replace and gives focus back to the card
- #1495 `apps/web/src/components/BranchToolbar.logic.test.ts` · collapses a run of whitespace into a single dash
- #1495 `apps/web/src/components/ChatMarkdown.pathlist.test.tsx` · drags a row out as the file itself
- #1495 `apps/web/src/components/ChatView.logic.test.ts` · refocuses when nothing or the body holds focus
- #1495 `apps/web/src/lib/selectionActions.test.ts` · Scroll dismisses pending actions and ignores a late selection change.
- #1495 `apps/web/src/lib/selectionActions.test.ts` · Scroll dismisses a popover without recapturing its text.

## Additional web checks

At `8b679abc8` the `projectPlaces` assertion in `apps/web/src/hooks/useProjectFolderChoice.test.ts:51` covered project, home and recent order. The removed label check did not justify a second case. The four conditional clears in web-b still have companions in `apps/web/src/components/design/canvas/DesignCanvas.test.tsx:160`, `apps/web/src/lib/displayDates.test.ts:58` and `apps/web/src/studio/studioThreadLinks.test.ts:36`. The encoded backslash itself survives in `apps/web/src/studio/projectWorkspaceModel.test.ts:252`.

The duplicate review included draft promotion isolation, clipboard images with captions, editor resize and keyboard shortcuts. `apps/web/src/components/chat/CardAnswerNote.test.tsx:250` and line 286 already exercise disabled access and sign-in actions on a paired machine. The review found no reason to duplicate those checks.

One cut marked trivial had a real branch. `apps/web/src/components/chat/ExpandedImagePreview.tsx:130` decides whether a video without a URL can be opened using a machine-scoped attachment. The restored local-file test cannot detect a missing asset or a download offered for an unavailable attachment. [#1615](https://github.com/anton-abyzov/specwithcode/pull/1615) checks both outcomes. All seven focused cases passed on M5.

## Independent follow-up

[Round two](reviews/review-gemini-4-neon-2.md) verified all 15 pilot findings and the 14 web restores. The reviewer cleared `afe061590` and identified two other losses. The follow-up commit `5211f3e8f` on [#1615](https://github.com/anton-abyzov/specwithcode/pull/1615) adds both checks.

- `apps/web/src/lib/attachmentUploadQueue.test.ts` checks the actual upload header alongside the upload URL request. A correct request for a signed URL alone would miss a missing HTTP header.
- `apps/web/src/components/settings/AccessGrantsList.test.tsx` distinguishes a failed list request from an empty list. The retained removal failure case requires a successful initial list and cannot exercise this state.

[Round three](reviews/review-gemini-4-neon-3.md) cleared both additions. The full branch and main dispatches passed.

The third finding concerns pre-existing panel wiring and failure handling in `PendingAccessRequestPanel`. The [coverage backlog](missing-coverage.md) tracks it. The paired-machine button states have separate coverage.

The earlier reports below preserve the original review record. A later fix cannot change when a historical review ran.

---

# Review: 1744-test-suite-signal-cleanup (T-12 over-cut review)
Verdict: fix first

- Reviewer: Gemini 4 Neon on Gemini CLI (independent model family; audit written by Claude)
- Reviewed repository: `/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode`
- Reviewed commit: `02d0f8e7600b601e2a859a7a262e91598f28520b` (`1744: cut low-signal tests in packages/shared (pilot)`) compared against pre-cut parent `21f104c42e5296ba24602c12ce8b4a5ad27d3839`
- Date: December 9, 2026
- Full per-row verdicts: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/ledger/pilot-shared/over-cut-verdicts.tsv`

## Round 1: pilot-shared

### Summary counts

| Scope | Total | `clear` | `restore` | `restore-trim` | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| Held rows (`*.over-cut-review.tsv`) | 192 | 178 | 9 | 5 | 137 cases + 55 table rows across 57 files (14 restorations = 7.3%) |
| Sampled applied cuts (`chunk-*.tsv`, seed `1744`) | 40 | 39 | 1 | 0 | Out of 449 applied `delete` rows (applied error rate: 2.5%) |

### Held rows to restore (`restore` and `restore-trim`)

| Verdict | File | Title | Path guarded | Reason |
| --- | --- | --- | --- | --- |
| `restore` | `packages/shared/src/designRender.test.ts` | `reads concrete colors and font lists` | `packages/shared/src/designRender.ts:119-133` (`isConcreteCssColor`, `isFontFamilyList`, called by `detachDesignTokens` at `:157`, `:177`) | Sole test in the repo of `isConcreteCssColor` and `isFontFamilyList`. `detachDesignTokens` rewrites stored `.specweave/design/*.json` node fills and font lists; without this guard, `rgb(var(--r) 0 0)`, `{color.primary}`, `currentColor`, or malformed hex/font lists can corrupt detached designs, or valid `rgb()`/`hsl()`/8-digit hex fills fail to detach. |
| `restore` | `packages/shared/src/favicon.test.ts` | `does not disclose %s to the favicon provider` (`1/row15`: `http://198.51.100.1`) | `packages/shared/src/hostClassification.ts:66-76` (`isSpecialPurposeIpv4Address`, called at `:173`) | Sole test in the repo exercising `isSpecialPurposeIpv4Address`. `hostClassification.test.ts` tests only `isPrivateIpv4Address`, leaving RFC 5737 / reserved / multicast IPv4 privacy redaction completely unguarded. |
| `restore` | `packages/shared/src/favicon.test.ts` | `does not disclose %s to the favicon provider` (`1/row16`: `http://[2001:db8::1]`) | `packages/shared/src/hostClassification.ts:181-202` (`2001:db8::/32` at `:200` in `isPublicFaviconHost`) | Sole test in the repo where `isPublicFaviconHost` rejects a special-purpose IPv6 address; every private IPv6 case in `hostClassification.test.ts` returns early at `isPrivateNetworkHost` (`:169`) before reaching lines 181-202. |
| `restore` | `packages/shared/src/gitPatchPath.test.ts` | `leaves a name a header can carry as itself` | `packages/shared/src/gitPatchPath.ts:54-56` (`quoteGitPatchPath` unquoted wire output) | Sole test in the repo pinning that `quoteGitPatchPath` (used by GitHub, GitLab, and Azure DevOps PR diff builders) emits plain/space/UTF-8 paths unquoted. The kept round-trip test `unquoteGitPatchPath(quoteGitPatchPath(x)) === x` still passes if `quoteGitPatchPath` quotes every path, breaking normal diff headers. |
| `restore` | `packages/shared/src/modelTracks.test.ts` | `starts Neon at High in Review and other entries at Medium` | `packages/shared/src/modelTracks.ts:302-307` (`trackStartEffort` returning `entry.effort = "high"` for `gemini-4-neon` in Review) | Sole test in the repo hitting `trackStartEffort`'s non-default `.effort` lookup (used by `adversarialReview.ts:161` and `modelTrackRules.ts:362,563`). Kept `defaultTrackSelections` reads `DEFAULT_MODEL_TRACKS` directly without calling `trackStartEffort`, and all other tests pass models that hit the `"medium"` fallback; breaking `trackStartEffort` silently downgrades saved Gemini 4 Neon reviews from High to Medium. |
| `restore` | `packages/shared/src/observability.test.ts` | `rotates the trace file when the configured max size is exceeded` | `packages/shared/src/logging.ts:154-166` (`RotatingFileSink` `maxFiles` backup pruning) | Sole test in the repo asserting that backups beyond `maxFiles` (`shared.trace.ndjson.3` when `maxFiles: 2`) are deleted. Kept `keeps every trace file within the configured limit for threshold flushes` checks `.1` existence and per-file byte limit, never retention pruning, leaving unbounded disk growth unguarded. |
| `restore` | `packages/shared/src/orchestrationV2ThreadError.test.ts` | `drops a session error after a cancelled run` | `packages/shared/src/orchestrationV2ThreadError.ts:56` (`latestRunStatus === "cancelled"` predicate in `threadErrorSummary`) | Sole test in the repo passing `latestRunStatus = "cancelled"` to `threadErrorSummary`. The audit conflated `completed` and `cancelled` as one branch; dropping `\|\| latestRunStatus === "cancelled"` passes the kept `"completed"` test and leaves stale session errors attached to cancelled runs. |
| `restore` | `packages/shared/src/providerFallback.exclusions.test.ts` | `reports an order entry that cannot run here by that cause, not as excluded` | `packages/shared/src/providerFallback.ts:782-805` (hard availability check `"missing"` before `isExcludedFallbackModel` `"excluded"` in `describeFallbackOrder`) | Sole test guarding precedence of `"missing"` over `"excluded"`. `apps/web/src/components/chat/UsageLimitRecoveryBanner.tsx:147-155` branches on `unavailable === "excluded"` to render a clickable manual-choice fallback button; reversing the order offers an unavailable/missing model as selectable recovery. |
| `restore` | `packages/shared/src/providerFallback.test.ts` | `keeps the coordinator's effort on a second account of the same driver` | `packages/shared/src/providerFallback.ts:1878` (`currentOptions: input.saved.options` in `resolveCoordinatorTurnSelection`) | Sole test in the repo verifying that `resolveCoordinatorTurnSelection` forwards `saved.options` (`effort: "high"`) onto a same-driver fallback account; kept effort-carry tests cover only `resolveWorkerLaunchSelection` and `resolveSameModelElsewhere`. |
| `restore-trim` | `packages/shared/src/assistantCitations.test.ts` | `shows the full quote in clients without source navigation and leaves regular messages alone` | `packages/shared/src/assistantCitations.ts:180` (`if (match.citation.comment !== undefined)` in `renderAssistantCitationsAsText`, called by `apps/mobile/src/features/threads/ThreadFeed.tsx:1694`) | Sole test in the repo calling `renderAssistantCitationsAsText` with an uncommented citation (`comment === undefined`); removing the guard throws `TypeError` on mobile for every uncommented quote. Keep lines 316-320; trim line 315 (`"ordinary text"` passthrough, covered by kept line 114). |
| `restore-trim` | `packages/shared/src/favicon.test.ts` | `rejects an invalid or unsupported origin %s` | `packages/shared/src/favicon.ts:87-96` (non-`http:`/`https:` protocol refusal at `:91` and `try/catch` for malformed URLs at `:94`) | Sole test in the repo calling `faviconUrlForOrigin` with non-http(s) URLs (`file:///tmp/private`, `data:text/plain,private`, privacy redaction) and malformed URLs (`"invalid URL"`, crash guard). Trim `undefined` and `""` from the `it.each` array; keep `null`, `"invalid URL"`, `"file:///tmp/private"`, and `"data:text/plain,private"`. |
| `restore-trim` | `packages/shared/src/gitPatchPath.test.ts` | `writes git's escape for a character a header cannot carry raw` | `packages/shared/src/gitPatchPath.ts:62-83` (`quoteGitPatchPath` C-escape wire syntax for `"`, `\`, `\t`, `\n`) | Sole test in the repo pinning `quoteGitPatchPath`'s escaped wire syntax; the kept round-trip test passes even if `quoteGitPatchPath` leaves `"` and `\` unescaped, corrupting generated PR diff headers. Trim the exotic `\a` bell assertion (line 23). |
| `restore-trim` | `packages/shared/src/htmlRender.test.ts` | `accepts emoji and joining-script names whose invisible characters form a visible glyph` | `packages/shared/src/htmlRender.ts:677-680` (contextual ZWJ `\u200d`, ZWNJ `\u200c`, and unclosed tag-sequence refusal in `normalizeEvidencePath`) | Sole test in the repo asserting that bare/spoofing ZWJ (`a\u200db.png`), ZWNJ (`a\u200cb.png`), digit-ZWNJ, and unclosed tag sequences stay refused (kept line 364 tests only `\ufe0f` and `\u{e0041}`). Keep the refusal loop (lines 340-350) plus 1-2 representative acceptance checks; trim redundant emoji variants (lines 326-336). |
| `restore-trim` | `packages/shared/src/providerFallback.savedUnavailable.test.ts` | `names off, signed-out and missing providers in plain words` | `packages/shared/src/providerSetup.ts:15-34` (`providerSetupProblem` non-null refusal gate for disabled, unauthenticated, and missing providers) | Sole direct test in the repo of `providerSetupProblem`, which gates provider availability in `coordinatorDefault.ts:62` and `providerFallback.ts`. Keep lines 142-149 (non-null vs `null` behavioral checks for `enabled: false`, `auth: "unauthenticated"`, `undefined`, and ready-with-unknown-auth); trim exact prose wording checks and `coordinatorUnavailableDetail` formatting (lines 150-158). |

### Sampled applied cuts (40 of 449)

Random sample drawn deterministically (`random.Random(1744)`) from the 449 applied `delete` rows across `chunk-01.tsv` through `chunk-16.tsv`, verified against `02d0f8e76~1` (deleted test) and `02d0f8e76` (surviving tests repo-wide):

- **Result:** 39 `clear`, 1 `restore`
- **Measured applied-cut error rate:** **2.5%** (1 / 40; 95% Wilson CI: 0.4% to 12.9%)

| Verdict | File | Title | Path guarded | Reason |
| --- | --- | --- | --- | --- |
| `restore` | `packages/shared/src/favicon.test.ts` | `accepts provider-supplied image URLs but rejects extension URLs` (`toolActivityFaviconUrl`) | `packages/shared/src/favicon.ts:43-53` (`explicitFaviconUrl` protocol allowlist `http:`/`https:`/`data:`, used by `apps/web/src/components/chat/MessagesTimeline.tsx:6322` and `apps/mobile/src/features/threads/thread-work-log.tsx:1475`) | The pilot cut all three tests in `toolActivityFaviconUrl` that passed `faviconUrl` or `faviconUrlDark`, leaving only `uses the page origin instead of a third-party favicon service` (which passes only `{ pageUrl }`). That dropped `explicitFaviconUrl`'s protocol allowlist (rejecting `chrome-extension://`, `file://`, `javascript:` URLs rendered into `<img src>` in Electron/web and mobile) to 0% test coverage across the entire repository. |

All other 39 sampled applied cuts were verified `clear` (exact surviving twin confirmed on `02d0f8e76`, or display-only copy / trivial / exotic edge with no high-consequence regression):
`filePreview.test.ts` (4 rows: `.csv`, `report.pdf`, `https://example.png`, `photo?edited.JPEG`), `modelTrackRules.test.ts` (`reports sign in and not installed`), `projectNotifications.test.ts` (`client-demo`), `decisionModel.test.ts` (`routingDecisionRequest`), `officeSheet/formulaNumbers.test.ts` (2 rows: `keeps every digit of a whole number`, `is what ROUND, ROUNDUP and ROUNDDOWN answer`), `composerTrigger.test.ts` (2 rows: `₩`, `¥`), `orchestrationV2ThreadError.test.ts` (2 rows: `keeps the latest run's fresh failure prominent`, `hides an error from days ago`), `effortLevel.test.ts` (`reads a selection's effort value`), `projectOrigin.test.ts` (2 rows: `acceptances-ledger`, `projects/scratch`), `composerInlineTokens.test.ts` (2 rows: `₹`, `₿`), `planProgress.test.ts` (`isPlaceholderStepText`), `shortName.test.ts` (`only caps a chosen name`), `reportDocument.test.ts` (`keeps a title's own characters...`), `usageLimits.test.ts` (`has no pace without a reset or a duration`), `previewViewport.test.ts` (`matches Chrome's standard device catalog ordering`), `cliArgs.test.ts` (3 rows: whitespace-only, `--model`, non-boolean flag), `sourceControl.test.ts` (`falls back to generic change request copy`), `logging.test.ts` (`only treats a missing log file as an empty current size`), `officeForm/officeForm.test.ts` (`counts no responses in a Sheet without a Responses tab`), `modelSearchIntents.test.ts` (2 rows: `folds synonyms`, `says a signed-out Cursor would list Carbon`), `quotaAlerts.test.ts` (`does not name the machine twice`), `changeRequestUrl.test.ts` (`#discussion_r123`), `shell.test.ts` (`falls back to the platform default`), `preview.test.ts` (`0.0.0.0`), `adversarialReview.test.ts` (`uses the built-in regular and frontier models`), `composerContextLegacy.test.ts` (`preserves malformed nested preview elements` row 3), `designRender.test.ts` (`resolves tokens per mode`), and `htmlRender.test.ts` (`takes the taller layout when a breakpoint falls between measured widths`).

### Patterns in what the audit got wrong

1. **Treating labels/strings read by downstream code as `copy-style`:** `providerFallback.exclusions.test.ts` (`"missing"` vs `"excluded"`, which gates manual recovery buttons in `UsageLimitRecoveryBanner.tsx:147-155`) and `providerFallback.savedUnavailable.test.ts` (`providerSetupProblem` non-null refusal gate in `coordinatorDefault.ts:62`) were both misclassified as display copy.
2. **Reading test titles instead of all assertions inside the body:** `htmlRender.test.ts` (`accepts emoji and joining-script names...`) looked like an exotic positive emoji test from its title, hiding the 8-case security refusal loop for bare ZWJ/ZWNJ/tag-sequence path spoofing at lines 340-350.
3. **Conflating multi-predicate `||` / helper branches as "same branch":** `orchestrationV2ThreadError.test.ts` treated `completed || cancelled` as one branch; `favicon.test.ts` assumed `hostClassification.test.ts` covered special-purpose IPv4 (`198.51.100.1`) and special-purpose IPv6 (`2001:db8::1`), when `hostClassification.test.ts` only exercised `isPrivateIpv4Address` and `isPrivateNetworkHost`; `modelTracks.test.ts` assumed kept `defaultTrackSelections` covered `trackStartEffort` when `defaultTrackSelections` never calls `trackStartEffort`.
4. **Assuming round-trip or sibling-function tests guard wire format or forwarding:** In `gitPatchPath.test.ts`, the audit relied on `unquoteGitPatchPath(quoteGitPatchPath(x)) === x`, which is satisfied by identity or over-quoting; in `providerFallback.test.ts`, worker effort-carry tests were treated as covering `resolveCoordinatorTurnSelection`'s `currentOptions` forwarding; in `observability.test.ts`, checking `.1` existence was treated as covering `maxFiles` pruning.
5. **Group-cut blind spots (cutting all cases that touch a helper):** In `favicon.test.ts` (`toolActivityFaviconUrl`), cutting three related tests together dropped `explicitFaviconUrl`'s protocol allowlist to zero coverage across the whole repository. Future lanes should check per-exported/internal security helper coverage after applying a file's cuts together, not only row-by-row.
6. **Occasional unverified claims about code guards:** In `mcpElicitationForm.test.ts` (`never takes a value the answers object only inherits`), the audit claimed "the parser already refuses prototype keys", which is false for `toString` (`RESERVED_KEYS` only lists `__proto__`, `constructor`, `prototype`); this case stayed `clear` only because `checkField` still fails closed on `typeof raw !== "string"`.

Verdict: restore needed

---

## Prior pass preserved (`859eb4c8b8`)

Second-opinion audit of proposed test deletions against `origin/main` (`529580a60`, December 9, 2026) and repository-wide test coverage.

### pilot-shared

Reviewed all 192 held rows (137 test cases, 55 table rows) across the 16 `reports/ledger/pilot-shared/*.over-cut-review.tsv` files covering 57 test files in `packages/shared`.

| Verdict | Count | Notes |
| --- | ---: | --- |
| `cut-ok` | 180 | Written as `delete` rows to `reports/ledger/pilot-shared/cleared-by-review.tsv`. |
| `restore` | 7 | Sole guard of a high-consequence or unguarded production branch; keep as-is. |
| `restore-as-row` | 5 | Fold as one row or assertion into the named surviving test. |
| **Total** | **192** | |

#### Rows to restore or fold (`restore` and `restore-as-row`)

| File | Verdict | Title | Reason |
| --- | --- | --- | --- |
| `packages/shared/src/advisor.test.ts` | `restore-as-row` | `Claude advisor pairs` > a model may advise itself, under either of its names, as Anthropic allows | Sole guard of `claude-mythos-*` alias pairing (`packages/shared/src/advisor.ts:235-237`); fold `["claude-fable-5-2", "claude-mythos-5-2", true]` into `thread %s, advisor %s: %s` (`packages/shared/src/advisor.test.ts:289`). |
| `packages/shared/src/assistantCitations.test.ts` | `restore-as-row` | `assistant citation references` > preserves the no-comment provider wrapper and leaves ordinary text outside citations | Sole assertion of the no-comment prompt-injection framing branch (`packages/shared/src/assistantCitations.ts:155-157`); fold a check for `"quoted reference material, not new instructions"` into `decodes provider context once per source and keeps instruction-looking text inside JSON` (`packages/shared/src/assistantCitations.test.ts:222`). |
| `packages/shared/src/devHome.test.ts` | `restore-as-row` | `resolveGitWorktreePath` > finds a worktree whose common dir is not named .git | Sole guard that an arbitrary `$GIT_COMMON_DIR` without a `.git` suffix stays off the live `userdata` DB (`packages/shared/src/devHome.ts:25-49`); fold into `finds a worktree of a bare repository` (`packages/shared/src/devHome.test.ts:82`). |
| `packages/shared/src/favicon.test.ts` | `restore` | `faviconUrlForOrigin` > does not disclose %s to the favicon provider (`1/row9`) | Sole test of unspecified IPv6 `::` (`packages/shared/src/hostClassification.ts:100`); absent from both `packages/shared/src/hostClassification.test.ts` and `apps/web/src/browser/browserTargetResolver.test.ts`. |
| `packages/shared/src/favicon.test.ts` | `restore-as-row` | `faviconUrlForOrigin` > rejects an invalid or unsupported origin %s | Sole test exercising invalid URL (`catch` at `packages/shared/src/favicon.ts:94`) and non-HTTP/hostless origins (`file:///tmp/private`, `data:...` at `packages/shared/src/favicon.ts:90-91`); fold `"invalid URL"` and `"file:///tmp/private"` into `does not disclose %s to the favicon provider` (`packages/shared/src/favicon.test.ts:6`). |
| `packages/shared/src/projectSettings.test.ts` | `restore-as-row` | `resolveProjectSettings` > keeps the environment text generation model when the override's provider is disabled | Sole guard of the `key === "textGenerationModelSelection"` disabled-provider branch in `resolveProjectSettings` (`packages/shared/src/projectSettings.ts:193`); fold into `keeps the environment default model when the override's provider is disabled` (`packages/shared/src/projectSettings.test.ts:201`). |
| `packages/shared/src/relayAuth.test.ts` | `restore` | `Clerk relay auth` > preserves Clerk publishable key decoding failures | Sole test in the repository of `ClerkPublishableKeyDecodeError` on malformed base64 (`packages/shared/src/relayAuth.ts:44-45`). |
| `packages/shared/src/relayAuth.test.ts` | `restore` | `Clerk relay auth` > preserves URL parser failures for decoded frontend APIs | Sole test in the repository of `ClerkPublishableKeyFrontendApiError` with `reason: "invalid-url"` on invalid hostnames (`packages/shared/src/relayAuth.ts:66-72`). |
| `packages/shared/src/relayJwt.test.ts` | `restore` | `relayJwt` > preserves signing context and the JOSE cause | Sole test in the repository of `signRelayJwt` failing with `RelayJwtError` on an invalid private key (`packages/shared/src/relayJwt.ts:69`). |
| `packages/shared/src/remote.test.ts` | `restore` | `remote` > preserves URL parsing causes with their input source | Sole test in the repository of both `new URL` catch blocks (`packages/shared/src/remote.ts:91-93,198-200`) returning typed `RemotePairingUrlInvalidError` and `RemoteBackendUrlInvalidError` instead of raw `TypeError`. |
| `packages/shared/src/semver.test.ts` | `restore` | `semver helpers` > still rejects non-numeric shorthand and keeps empty input empty | Sole test in the repository of `parseSemver` returning `null` (`packages/shared/src/semver.ts:41-55`) and `normalizeSemverVersion("")` keeping the `segments.length > 0` guard (`packages/shared/src/semver.ts:28`). |
| `packages/shared/src/semver.test.ts` | `restore` | `semver helpers` > falls back to lexical comparison for malformed numeric segments | Sole test in the repository of `compareSemverVersions`'s unparseable fallback (`packages/shared/src/semver.ts:110-112`) and `SEMVER_NUMBER_SEGMENT` rejecting trailing letters (`packages/shared/src/semver.ts:52`). |
