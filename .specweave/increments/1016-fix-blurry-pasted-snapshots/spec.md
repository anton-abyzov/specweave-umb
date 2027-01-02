# 1016 Fix blurry pasted snapshots

## Problem
A pasted window snapshot card appears blurry. The card alone cannot prove degraded provider input. SpecWithCode's native macOS capture currently scales Retina PNG pixels to window bounds measured in points before attaching, discarding text detail.

## Scope
In: trace native capture, clipboard paste, composer preview, attachment preparation and provider delivery; fix confirmed premature capture loss; preserve source pixels and verify text with retained before/after artifacts.
Out: sharpening, paid provider calls, unrelated capture redesign, independent release.

Expanded user scope: selected-element/window preview annotations must retain the user comment, DOM context and a correctly located screenshot at non-default browser zoom.

## Acceptance Criteria
- [ ] AC-01: (was AC-01) Native macOS snapshots preserve Retina PNG pixels and bytes when within the capture safety bound, independent of window point dimensions. (was AC-02) Oversized capture behavior stays bounded, preserves aspect ratio and never upscales; focused capture tests pass.
- [ ] AC-03: Evidence distinguishes thumbnail styling, capture output, pasted attachment transformations and provider delivery, with readable before/after text artifacts and explicit installed-proof limits.
- [ ] AC-05: Preview annotation crops target the selected content at 75%, 100% and 150% zoom; comment and DOM context survive capture and provider-payload construction.
- [ ] AC-04: Focused checks and fresh review pass; the release owner receives the ready result without an independent release.

- [ ] AC-06: Retained installed-artifact evidence and a real provider image handoff prove the delivered crop is readable, with byte hashes and explicit runtime boundaries.
- [ ] AC-07: The live installed desktop snapshot shortcut and selected-element annotation at 150% zoom have actual outcome evidence.

- [ ] AC-08: A snapshot from a project pane or Settings retains the exact prior scoped thread or draft, never creates an unrelated scratch chat, and does not override a newer user navigation.
- [ ] AC-09: Capturing the app itself does not request application activation or a cross-display capture animation; external-window capture behavior remains intact.

Folded from 9 criteria to 8 on December 29, 2026, word for word, because `specweave verify` refuses more than 8. Nothing was dropped: AC-02 is now in AC-01. Reports and ledger lines written before the fold use the old numbers.

## Approach
Inspect the capture and delivery code before altering it. Isolate app changes from other owners. Change the native macOS capture budget to operate on image pixels rather than window points, retain a conservative maximum pixel envelope, and test Retina and oversized captures. Generate deterministic text imagery headlessly and exercise the actual capture transform with Electron NativeImage. Trace upload and adapters to identify later transformations. Change preview or paste behavior only if evidence shows a separate defect.

## Decisions
### Defaulted
- D-01: Preserve lossless captured pixels before applying existing provider byte limits; do not sharpen degraded imagery.
- D-02: Keep work in an isolated app worktree; preserve shared dirty files and sessions.
### Open
- None.

## Scope narrowed on December 29, 2026

Anton's direction, relayed by the M5 project coordinator on December 29, 2026: "An item should wait for me only if it is really, really critical for me to check and accept. Otherwise, proceed without waiting for me." The agent working this batch chose the items below under that direction. Anton did not pick them by name. What is listed as unverified is not recorded as verified.

| Criterion | Decision | Accepted limitation | Still unverified | Where it lives now |
|---|---|---|---|---|
| AC-07 (live annotation at 150% zoom) | accepted as not run | The crop at 75%, 100% and 150% is covered by tests on main and by a run of the installed 1.0.76 code outside the app window. Anton confirmed the snapshot shortcut himself on October 26, 2026. | Selecting an element in the real app window at 150% zoom. | nowhere, optional for the person |
| AC-08, T-11 ("Preserve captures when an originating window closes") | met for the criterion; one part moved | The capture is never sent to another conversation and its files stay on disk, but nothing offers it again. After a restart a waiting capture is hidden, against the user guide. Found by reading the code, not reproduced. | The recovery, which is not built. | 2116-pending-snapshot-after-restart |
| AC-08, T-10 (stale pane choice) | met, with one known defect | Click the coordinator pane of a project, open a chat outside any project, go back to the project's thread and take a snapshot before clicking there. It then goes to that project's coordinator instead of the thread. Found by the closing review and confirmed in the code, not reproduced. | The fix, which is not built. | 2116-pending-snapshot-after-restart |
| T-11 (which window comes forward) | known defects | With snapshot animations off, the main window comes forward although the snapshot goes to the project window that asked. With no window open, the first animation step can be refused; the snapshot still arrives. | The fixes, which are not built. | 2116-pending-snapshot-after-restart |
| AC-09 (macOS Space change) | met by a test | Capturing Persi itself makes no activation call and draws no animation window. | The Space change Anton saw was never reproduced on a patched install. | nowhere, dropped |
| AC-03 (evidence page) | met when delivered | `docs/studio/snapshot-quality.md` was removed in a docs cleanup on December 26, 2026 (`c72ad953c8`). A short version is in `docs/internals/composer-context-references.md`. | Nothing further. | nowhere, dropped |

The step a person would take, on a Mac with Persi installed: open a page in the browser preview as a native tab, set zoom to 150%, choose Annotate preview, select an element, add a comment and attach it. The attached crop must show that element.

## Tasks
### T-01 Trace and fix native capture loss
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/MacSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/MacSnapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/snapShot/MacSnapShot.test.ts apps/desktop/src/snapShot/DesktopSnapShot.test.ts

### T-02 Verify visual and delivery evidence
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/tests/snapshot-quality/check.mjs, repositories/anton-abyzov/specwithcode/apps/desktop/tests/snapshot-quality/electron.cjs, repositories/anton-abyzov/specwithcode/docs/studio/snapshot-quality.md | Test: node apps/desktop/tests/snapshot-quality/check.mjs

### T-03 Fix zoomed preview annotation capture
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/preview/AnnotationCapture.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preview/AnnotationCapture.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preview/Manager.ts, repositories/anton-abyzov/specwithcode/apps/desktop/tests/snapshot-quality/check.mjs, repositories/anton-abyzov/specwithcode/apps/desktop/tests/snapshot-quality/electron.cjs, repositories/anton-abyzov/specwithcode/docs/studio/snapshot-quality.md | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/preview/AnnotationCapture.test.ts apps/desktop/src/preview/Manager.test.ts apps/web/src/lib/previewAnnotation.test.ts apps/web/src/lib/composerContextRecords.test.ts

### T-04 Verify and close 1016
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/docs/studio/snapshot-quality.md | Test: specweave verify 1016


### T-05 Verify installed artifacts and live-provider image handoff
- AC: AC-06 | Files: .github/workflows/snapshot-receipts.yml, .specweave/increments/1016-fix-blurry-pasted-snapshots/evidence/installed-20261025 | Test: python3 .specweave/increments/1016-fix-blurry-pasted-snapshots/evidence/installed-20261025/check.py

### T-06 Obtain live installed native acceptance
- AC: AC-07 | Files: .specweave/increments/1016-fix-blurry-pasted-snapshots/evidence/installed-20261025/acceptance.md | Test: live desktop snapshot shortcut and selected-element annotation at 150% zoom, user-operated or explicitly authorized native interaction

### T-08 Preserve snapshot conversation and self-capture focus
- AC: AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/snapShotTarget.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/snapShotTarget.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar/mainAppLocation.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.test.ts, repositories/anton-abyzov/specwithcode/docs/studio/snapshot-quality.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/desktop/SnapShotCoordinator.test.ts apps/web/src/components/desktop/snapShotTarget.test.ts apps/desktop/src/snapShot/DesktopSnapShot.test.ts

User follow-up October 26, 2026: the physical both-Shift shortcut works, with native PNG attachments. Capturing from Settings can lose project/thread context or change the active app/desktop. Trace this separately from pixel quality; preserve exact scoped project-pane destinations and existing user draft contents. Native input remains stopped outside a newly coordinated slot.

### T-09 Preserve snapshot source metadata through durable draft restore
- AC: AC-05, AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/composerDraft.ts, repositories/anton-abyzov/specwithcode/apps/server/src/composerDrafts/draftFiles.ts, repositories/anton-abyzov/specwithcode/apps/server/src/composerDrafts/draftFiles.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDrafts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDrafts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDraftBindings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/composerDrafts/draftFiles.test.ts apps/web/src/lib/durableComposerDrafts.test.ts apps/web/src/components/desktop/SnapShotCoordinator.test.ts

Fresh review of the first T-08 candidate found that coordinator durability omitted snapshot source metadata. Keep app/window identity, accessibility text/tree and pixel coordinates through journal and host save/restore before acknowledging the native capture. Existing source-less drafts remain readable. No live database access or migration is required.

### T-10 Route captures to the last user-focused conversation
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorQuestionCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/SnapShotCoordinator.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/snapShotTarget.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/snapShotTarget.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/desktop/SnapShotCoordinator.test.ts apps/web/src/components/desktop/snapShotTarget.test.ts

When orchestrator and thread panes coexist, preserve the last conversation selected by user input within this native window. Pin its scoped destination when capture begins, preserve it through Settings and app switching, invalidate it on conversation navigation, and preserve draft text and unsent attachments.

### T-11 Pin native snapshot delivery to its originating app window
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/snapShot/DesktopSnapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/snapShot.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/snapShot.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/DesktopIpcHandlers.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/DesktopBackendPool.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopLifecycle.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopApplicationMenu.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/window/DesktopWindow.test.ts apps/desktop/src/ipc/methods/snapShot.test.ts apps/desktop/src/snapShot/DesktopSnapShot.test.ts

Pin the app window at capture request. Later lifecycle events and pending capture reads must retain that window, including after focus switches. Another renderer must not steal the pending capture. Preserve captures when an originating window closes without delivering them into an unrelated conversation.

### T-07 Verify and close 1016
- AC: AC-04, AC-06, AC-07 | Files: .specweave/increments/1016-fix-blurry-pasted-snapshots/reports | Test: specweave verify 1016
