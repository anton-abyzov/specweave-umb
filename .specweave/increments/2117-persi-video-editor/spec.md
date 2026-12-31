# 2106 Compare agent video edits and build the chosen cut inside Persi

## Problem
[Brown](https://youtu.be/r-36rTcO_h4?t=419) compares three edits, combines two, then reviews versions and notes. Completed 1268 provides streaming in Persi. It lacks the comparison, timed decisions and insert preview needed for [the film](studio://thread/mcp%3A5bfae5f4-ed85-430d-ae37-23c416927ee6). See [source review](reports/reference.md).

## Scope
Web and desktop viewer, responsive review, original implementation. Use existing agent threads for production. No installs, cloud publishing, phone-native rewrite, analytics account access or new rendering service.

## Acceptance Criteria
- [ ] AC-01: Trace both projects, timestamps, coverage, comparison requests and gaps to sources.
- [ ] AC-02: Open footage from Persi, use a common brief for three agent versions, compare at shared time, inspect aspect, duration, sound and frames, choose a cut.
- [ ] AC-03: Place a motion insert over the chosen cut, preserve base audio, preview the transition and timeline, export a new version and replay it.
- [ ] AC-04: Attach timed comments and prompts to versions, seek from notes, reuse decisions in another agent request. Keep source files intact.
- [x] AC-05: Exercise the scenario in headless Chromium including narrow layout. Distinguish fixture evidence from live agent, phone, and account results. A reviewer from a model family that wrote none of the code, and required CI, cover the merge head.

## Approach
Extend the existing viewer with a lazy editor. Review local versions without uploading. Measure media directly. Browser export uses recorded playback with explicit status and limits.

| Choice | UX | License | Maintenance | Size | Release |
| --- | --- | --- | --- | --- | --- |
| Integrated | Same viewer, composer and signed source | Independent implementation, no borrowed code | Existing web tests and media handling | Lazy chunk, no codec bundle | Normal app CI and train |
| Separate repository | Switch windows and transfer files | MIT notice for reused V2 code | Second app, auth and packaging | Separate runtime or installed CLI | Independent updates and compatibility testing |

## Decisions
### Asked
- None.
### Defaulted
- Integrated. Review happens beside the prompt, without another install or new grants.
- Preserve original speech under the insert. Compare versions by elapsed time. Use file and note measurements, never invent view totals.
### Open
- None.

## Review
- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: yes

OpenAI and Claude models both wrote part of this change, so neither counts as independent. The Opus 5.6 rounds stay as extra findings.

## Tasks
### T-01 Verify sources and film priorities
- AC: AC-01 | Files: reports/reference.md | Test: test -s .specweave/increments/2117-persi-video-editor/reports/reference.md
### T-02 Build the comparison and motion editor
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ExpandedImageDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/VideoEditor.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoEditor.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoCut.ts | Test: python /tmp/riley8c20/check.py
### T-03 Verify the end-to-end scenario and review
- AC: AC-05 | Files: reports/verification.md, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/lib/openInFront.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ArtifactViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ViewerLinkedPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/viewerOverlayStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/useMediaPreviews.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/useMediaPreviews.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/lib/openInFront.ts, repositories/anton-abyzov/specwithcode/apps/web/src/browser/useOpenLink.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/HtmlRenderFrame.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ExpandedImageDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/VideoSessionNavigation.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ViewerOverlayHost.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ViewerOverlayRouteGuard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ViewerOverlayRouteGuard.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/protectVideoSession.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ViewerOverlayHost.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ExpandedImageDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/VideoEditor.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoCut.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoEdits.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoEdits.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoCut.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoEditStorage.testing.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/SavedVideoEdits.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/media/videoEditor.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/SavedVideoEdits.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ViewerImageStage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ViewerImageStage.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/conversationMedia.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentPeek.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentPeek.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/AppSidebarLayout.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/index.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ExpandedImagePreview.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.assets.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ViewerLinkedPane.test.tsx | Test: test -s .specweave/increments/2117-persi-video-editor/reports/verification.md
