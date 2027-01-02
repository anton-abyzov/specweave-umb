<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=../../../.specwithcode/worktrees/specweave-umb/specweave-studio-8e85a561/repositories/anton-abyzov/specwithcode base=8b679abc8a347cd9eb9ee13e185d4f059b509522 head=afe061590f2e9830dc0f7668696357c6730dd12f at=2026-12-12T13:04:32.468Z -->
# Review: 1744-test-suite-signal-cleanup (Round 2: PR #1615 and prior over-cut restorations)
Verdict: ship · risk: low · 1 file · 0 blockers (0 critical, 0 high, 3 medium follow-ups)
Reviewer context: new session (Gemini 4 Neon on Antigravity; independent model family reviewing GPT-6.3-Astra)

- Reviewed repository: `/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-8e85a561/repositories/anton-abyzov/specwithcode`
- Reviewed commit: `afe061590f2e9830dc0f7668696357c6730dd12f` (PR #1615) against base `8b679abc8`
- Prior round 1 commit: `02d0f8e7600b601e2a859a7a262e91598f28520b` (verified ancestor of `afe061590`)
- Date: December 12, 2026

## PR #1615 (`8b679abc8..afe061590`)

Sole changed file: `apps/web/src/components/chat/ExpandedImagePreview.test.ts` (+28 lines).

- **Prior coverage:** `git grep` across the repository confirms zero tests called `buildAttachmentVideoPreview` or `buildAttachmentVideoAsset` (`apps/web/src/components/chat/ExpandedImagePreview.tsx:114-157`) after PR #1467 (`cf76635e9`) deleted the persisted-video test and PR #1497 (`0c4ba6095`) restored only `buildExpandedImagePreview` (local `File`).
- **Branch & regression check:** The new test (`apps/web/src/components/chat/ExpandedImagePreview.test.ts:81-106`) covers the two realistic saved-video access paths:
  1. Persisted downloadable video without `previewUrl` (`ExpandedImagePreview.tsx:135-156`): asserts `src: null`, `type: "video"`, and `actionsSource.asset` targeting the owning `environmentId` with `{ _tag: "attachment", attachmentId, fileName }`, matching the signed-asset lookup in `ExpandedImageDialog.tsx:113-121`.
  2. Non-downloadable video without `previewUrl` (`downloadable: false`, matching optimistic attachments in `ChatView.tsx:14188-14196`): asserts `buildAttachmentVideoPreview` returns `null` rather than minting an attachment asset request for a local optimistic ID.
- **CI:** PR #1615 `Checks/PR Gate (web 1/1)` (5m18s), `PR Gate (packages)` (6m24s), `PR Gate (typecheck)` (6m36s), `No assistant attribution`, and `Security / Secrets in commits (gitleaks)` all passed on `afe061590`. Note: AC-10 still requires a full `Checks` dispatch on the branch before merge.

## Round 1 pilot review recheck (`02d0f8e76` -> PR #1478 `41475c821` -> `afe061590`)

All 15 findings from `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/reviews/review-gemini-4-neon-1.md` are verified fixed in PR #1478 (`41475c8212ac0495a08e3ccc7dee543374b38428`, ancestor of `afe061590`) and remain intact at `afe061590`. All 15 are **closed**:

- Held `restore` (9/9 intact): `packages/shared/src/designRender.test.ts:556`, `packages/shared/src/favicon.test.ts:11-12` (both RFC 5737 IPv4 `198.51.100.1` and IPv6 `2001:db8::1`), `packages/shared/src/gitPatchPath.test.ts:10`, `packages/shared/src/modelTracks.test.ts:785`, `packages/shared/src/observability.test.ts:325`, `packages/shared/src/orchestrationV2ThreadError.test.ts:53`, `packages/shared/src/providerFallback.exclusions.test.ts:268`, `packages/shared/src/providerFallback.test.ts:2139`.
- Held `restore-trim` (5/5 intact with requested trims): `packages/shared/src/assistantCitations.test.ts:271-277`, `packages/shared/src/favicon.test.ts:24-29`, `packages/shared/src/gitPatchPath.test.ts:18-23`, `packages/shared/src/htmlRender.test.ts:363-378`, `packages/shared/src/providerFallback.savedUnavailable.test.ts:141-148`.
- Applied-sample `restore` (1/1 intact): `packages/shared/src/favicon.test.ts:42-55` (`explicitFaviconUrl` protocol allowlist).

## Web coverage restored in PR #1497 (`0c4ba6095`) and PR #1495 (`03da9e595`)

Both commits are ancestors of `afe061590`. All restored guards and conditional-clear companions remain intact:

- PR #1497 (`web-a`, 9/9 intact): `BackgroundWorkStrip.dom.test.tsx:68`, `ExpandedImagePreview.test.ts:109`, `AcpRegistryIcon.test.ts:43`, `AddDeviceDialog.test.tsx`, `ConnectAdminUsage.test.tsx`, `SettingsScopeSentence.test.tsx:131`, `ProjectWorkspace.render.test.tsx:232`, `BoardPane.view.test.tsx:252,281`.
- PR #1495 (`web-b`, 5/5 intact): `ChatMarkdown.pathlist.test.tsx:170`, `selectionActions.test.ts:249,256` (both `scroll` rows), `BranchToolbar.logic.test.ts:681`, `ChatView.logic.test.ts:1555`.
- Conditional-clear companions from `over-cut-web-b-A.md` (4/4 intact): `DesignCanvas.test.tsx:160`, `displayDates.test.ts:58`, `studioThreadLinks.test.ts:36`.
- Held 1519 screen-share guards (3/3 intact): `screenControlInput.logic.test.ts:37`, `screenViewer.logic.test.ts:439,637`.

## Unguarded high-consequence web cuts / gaps (non-blocking follow-ups for 1744)

### [medium] apps/web/src/lib/attachmentUploadQueue.ts:161 upload Content-Type header unguarded after #1473
PR #1473 (`ad8c9db3a`) deleted `uses the fallback MIME type for both the upload claim and request header` from `apps/web/src/lib/attachmentUploadQueue.test.ts`. `TestXmlHttpRequest.headers` (`attachmentUploadQueue.test.ts:82,102`) is still populated by the harness but is never read by any surviving test, leaving `xhr.setRequestHeader("Content-Type", input.mimeType)` for generic binary files (`file.type === ""`) completely unguarded. Fix: restore a focused assertion on `Content-Type` matching the upload claim in `attachmentUploadQueue.test.ts`.

### [medium] apps/web/src/components/settings/AccessGrantsList.tsx:82 list-load failure path unguarded after #1467
PR #1467 (`cf76635e9`) deleted `shows a failed load inline` from `apps/web/src/components/settings/AccessGrantsList.test.tsx` as `copy-style`. Surviving tests cover only `commands.revoke` failure (`AccessGrantsList.test.tsx:125`), leaving `commands.list` failure handling (`setError(copy.loadFailed)` at `AccessGrantsList.tsx:82`) unguarded in the permissions settings panel. Fix: restore a minimal test verifying `role="alert"` renders when `listAccessGrants` fails.

### [medium] apps/web/src/components/chat/AccessRequestCard.tsx:150-204 PendingAccessRequestPanel wiring and accessRequestFailureMessage unguarded
Pre-existing gap already tracked in `reports/missing-coverage.md` (not introduced by PR #1615): `AccessRequestPrompt`'s own `acceptBlockedOn` button-disabling is guarded by `apps/web/src/components/chat/CardAnswerNote.test.tsx:243-292`, but `PendingAccessRequestPanel` (`AccessRequestCard.tsx:150-204`) and `accessRequestFailureMessage` (`packages/client-runtime/src/accessRequest.ts:134`) have zero tests repo-wide. Fix: add a compact unit test covering `answerAccessRequest` failure routing to `accessRequestFailureMessage` and `usePersonOnlyAcceptBlockFor` forwarding.

Nits: `ExpandedImagePreview.test.ts:81-106` does not assert `resource.mimeType` normalization (`ExpandedImagePreview.tsx:124`), non-video rejection (`:134`), or `downloadable: false` with `previewUrl` (`:135-152`); `UsageLimitRecoveryBanner.tsx:576` (`usageApproachingBannerItem`) lost its test in #1467 (presentational builder); `AccessGrantsList.test.tsx:15,33,92` still sets up unused `rows.locked`.
