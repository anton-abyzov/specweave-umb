# 2147 Show auto-continue as on when the machine covers it, and offer Edit video wherever a video can be read

## Problem

Two faults found in Persi 1.3.59 while making the Persi film.

1. Project settings show "Auto-continue this project's threads when limits reset" as off although threads do continue. The machine setting "Auto-resume limited threads" is on by default (`packages/contracts/src/settings.ts:2287`), a project's own value is stored as `false` (`packages/contracts/src/projectWorkspace.ts:297`), and the worker continues a thread when either one is on (`apps/server/src/orchestration-v2/UsageLimitRecoveryWorker.ts:72`). The box reads only the project's value. The usage limit banner already reads both.
2. The video editor of [2117](../2117-persi-video-editor/spec.md) opens only from a video in a sent message. "Edit video" is missing in the coordinator's attachment viewer, in the composer before sending, in artifacts, in saved reports and for a video shown inside a reply.

## Scope

In: the box in project settings, and the "Edit video" action in the five places above, on web and desktop, at desktop and phone width.

Out: what auto-continue runs, stored values and data migrations; new editor features; the iOS and Android apps, which have no video editor.

## Acceptance Criteria

- [ ] AC-01: With the machine setting on and the project's own value off, the auto-continue box in project settings is ticked and locked, and a short line under it says the machine setting covers every project.
- [ ] AC-02: With the machine setting off, the box shows the project's own value and can be changed.
- [ ] AC-03: Saving another field while the machine setting is on leaves the project's own stored value as it was.
- [ ] AC-04: A video attached in the coordinator's composer or in a thread's composer offers "Edit video" before it is sent, in a new thread too.
- [ ] AC-05: A video opened as an artifact of a thread or from a project's Artifacts offers "Edit video".
- [ ] AC-06: A video shown in a reply or in a saved report offers "Edit video" by mouse, keyboard and touch, without covering the player's own controls, also at 390 px.
- [ ] AC-07: Each place opens the same editor: up to eight cuts, the edit kept on the device and offered again for the same video, also once an unsent one is sent, the original file unchanged. A video this connection may not read offers no "Edit video".
- [ ] AC-08: An unfinished edit that is open is saved before another video takes the editor. When it cannot be saved, the app asks first and "no" keeps it open. From an artifact, a saved report or a file linked in one, Back returns from the editor to that same place, and so does Escape while the keyboard is not in the editor. Close closes both.

## Approach

Part 1, one file. `ProjectWorkspaceSettings.tsx` already reads the machine's settings as `hostConfig.settings`. The box shows `autoResume || machine setting` and is locked while the machine setting is on, as `UsageLimitRecoveryBanner.tsx` does, with the banner's own sentence (`limit.project.global`, translated in every language). Saving still sends the project's stored value.

Part 2, one way in. Every guard of an open edit (Close, Escape, another viewer, navigation, quitting) looks for the editor in the viewer overlay's content area. Project pages, dialogs, the lightbox and the right panel are outside it, so an editor mounted there would lose work. The shell already owns a host that opens a saved edit in that area (`SavedVideoEdits.tsx`). It learns to open a video that was just picked, and each place only adds a button that hands its video to it.

The editor opens in front of the report or artifact the video was picked in. That viewer stays mounted behind it, hidden, with its scroll position, its linked file and its focus (`viewerOverlayStore.ts`: `behind`). Rejected: a second overlay, and closing the report and opening it again, which loses the place.

Left out, because the app cannot read the file there: a video inside an HTML page (a locked frame) and a video that plays straight from another website. The quick pop-up window has no viewer, so it offers nothing.

Risks: an address made for an attached file must live as long as the editor; an open edit must be saved before the editor changes hands; the button over an inline video must not move the transcript or cover the native controls.

## Decisions

### Asked

- none

### Defaulted (change any before sw-do)

- D-01 Words under the locked box → the banner's sentence "On for every project in Settings.", then "Change it in Settings > Projects > Threads." (reversible).
- D-02 Two pull requests, one for each part, so each can be reverted alone.
- D-03 Where the editor opens → the app's viewer overlay, never a second kind of window. Over a report or an artifact it opens in front, and Back returns there.
- D-04 The button on a video in a reply → at the top in the middle of the picture, shown on hover and keyboard focus and always on touch. Browsers put their own controls below and in the corners.
- D-05 One file has one edit, whether it is opened from a reply, a linked file or the project's artifacts.
- D-06 An edit made before sending → goes with the file. The server copies each upload to a new id on sending, on purpose, so that a failed send loses nothing. The sent file therefore also carries the id it had in the message box (`draftFileId`, optional), and its edit is found by that exact file. A computer on an older version ignores the field; the edit then stays in the list of saved edits. Rejected: finding it by name and size, which can show the edit of another video; by message and position, which breaks when a file is taken out of a queued message; changing the ids on the server.
- D-07 Escape while the keyboard is in the editor → stays the editor's, as 2106 decided, so a stray press while typing never leaves it.
- D-08 Phone width → the header button is an icon, named "Edit video" for screen readers, so it adds no row to the header.
- D-09 Side panel open when a large view opens → the thread beside the view no longer mounts its own hidden copy of the panel. That copy took the keyboard, so the first Escape closed the panel and not the view. The fault is older than this work. It is fixed here because editing a restored draft in the side panel and then opening the sent message leads straight to it.
- D-10 Criteria joined at closing → the reviews name AC-09. Its text is now the end of AC-08, because an increment closes with at most eight criteria.

### Open

- none

## Tasks

### T-01 Show the machine setting in the project's box
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.test.tsx, repositories/anton-abyzov/specwithcode/docs/user/usage.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/ProjectWorkspaceSettings.test.tsx

### T-02 Open the editor in front of a viewer, from one call
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/viewerOverlayStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/viewerOverlayStore.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ViewerOverlayHost.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/index.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/protectVideoSession.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoEdits.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoEdits.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/VideoEditor.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/SavedVideoEdits.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SavedVideoEdits.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ExpandedImageDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ExpandedImagePreview.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/RightPanelSheet.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/lib/attachmentUploadQueue.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/attachmentUploadQueue.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/chatAttachment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/attachment/input.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/AttachmentClaims.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/viewerOverlayStore.test.tsx apps/web/src/components/ViewerOverlayHost.test.tsx apps/web/src/components/chat/SavedVideoEdits.test.tsx apps/web/src/components/media/videoEdits.test.ts apps/web/src/lib/attachmentUploadQueue.test.ts apps/server/src/orchestration-v2/AttachmentClaims.test.ts

### T-03 Offer "Edit video" in the five places
- AC: AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/media/EditVideoButton.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/MediaVideoPlayer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/AttachmentFilePreview.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/LinkedFileBody.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/hostFilePreview.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ViewerLinkedPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ArtifactViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadArtifacts.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/CoordinatorAttachments.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/LibraryFileViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceAttachments.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/FilePreviewPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/docs/user/composer.md, repositories/anton-abyzov/specwithcode/docs/user/opening-files-and-links.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/ThreadArtifacts.test.tsx apps/web/src/components/studio/shell/LibraryFileViewer.test.tsx apps/web/src/components/files
