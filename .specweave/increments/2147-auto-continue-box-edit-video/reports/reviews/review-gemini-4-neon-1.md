<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=2b60f89d0098dc1d2e6edac90d971b45b8c660f1 head=b77050969dde1a32f192b10cff6915cd995b9727 at=2027-01-02T05:50:16.703Z -->
# Review: 2147-auto-continue-box-edit-video
Verdict: fix first · 1 high, 2 medium, 1 low
Reviewer context: new session

Reviewed checkout: `/Users/anton/.specwithcode/m4/scratch/2027-01-01-auto-continue-edit-video/app` (branch `2147-edit-video-everywhere`, HEAD `b77050969dde1a32f192b10cff6915cd995b9727`).
Scope: Part 1 (`1da23e93ad..ad5fcf6851`, PR #2287) and Part 2 (`ad5fcf6851..b77050969d`, PR #2289).

## Findings

### [high] apps/web/src/components/media/VideoEditor.tsx:618 — Escape while focus is inside the video editor closes both the editor and the viewer behind it (breaks AC-09)
- Also at: `apps/web/src/components/ViewerOverlayHost.tsx:136-141`, `apps/web/src/components/ViewerOverlayHost.tsx:180`, `apps/web/src/components/ViewerOverlayHost.tsx:598-606`, `apps/web/src/viewerOverlayStore.ts:274-277`.
- Steps that fail:
  1. Open a saved report, artifact, library video, or linked file in the viewer overlay (`behind`).
  2. Click "Edit video" to open `VideoEditor` in front (`active`, `inFront: true`).
  3. Focus any control inside `VideoEditor` (for example Solo/Compare, the timeline, a note textarea, or the `<video>` element) so `document.activeElement` is inside `<section className="ve" data-viewer-escape="own">`.
  4. Press `Escape`.
  5. `useEscapeStepsBack` (`ViewerOverlayHost.tsx:180`) checks `escapeIsTaken(target)`, which matches `[data-viewer-escape="own"]` in `OWNS_ESCAPE` (`ViewerOverlayHost.tsx:137`), and returns early without calling `leave(key)` or stopping propagation. `VideoEditor.tsx` has no Escape handler, and its React synthetic `onKeyDown={(e) => e.stopPropagation()}` (`VideoEditor.tsx:621`) does not stop native DOM propagation to `document`. Base UI's `Dialog` (`useDismiss` `closeOnEscapeKeyDown` on `document`) then triggers `onOpenChange(false)` (`ViewerOverlayHost.tsx:604-606`), which calls `close(active.key)` instead of `leave(active.key)`, clearing both `active` and `behind` and dismissing the underlying viewer.
- Suggested change: Remove `data-viewer-escape="own"` from `<section className="ve">` at `apps/web/src/components/media/VideoEditor.tsx:618`. Any nested menu, listbox, dialog, alertdialog, or expanded popup inside the editor is already matched by `OWNS_ESCAPE` in `ViewerOverlayHost.tsx:136-145`, and removing the attribute lets `useEscapeStepsBack` handle Escape by calling `stepBack()` -> `leave(key)` (with `protectVideoSession` when unsaved).

### [medium] apps/web/src/components/media/protectVideoSession.ts:26-37 — Switching videos from an unmodified in-place video editor parks the first editor in `behind` and mounts two editors at once
- Also at: `apps/web/src/components/media/VideoEditor.tsx:617`, `apps/web/src/viewerOverlayStore.ts:250-265`.
- Steps that fail:
  1. In a thread, open a sent video attachment or unsent composer video (`ExpandedMediaOverlay` with `inFront = false`) and click "Edit video" in the header. Leave it unmodified (`changed === false`, so `data-unsaved-video` is absent at `VideoEditor.tsx:617`).
  2. Pick another video from "Other saved edits" inside `VideoEditor` (`VideoEditor.tsx:1085` -> `resumeVideoEdit`) or click "Edit video" on an inline reply video in the thread pane beside the editor (`editVideo`).
  3. `showInEditor` (`protectVideoSession.ts:28`) checks only `slot?.querySelector?.("[data-unsaved-video]")`, sees nothing, and invokes `show()` without calling `leave(active.key)`.
  4. `SavedVideoEdits` mounts a second `ExpandedMediaOverlay` with `inFront = true`. `useViewerOverlayStore.open(entry, true)` (`viewerOverlayStore.ts:250-265`) parks the first `VideoEditor` in `behind` (hidden by CSS) instead of closing it.
  5. Two `VideoEditor` instances remain mounted simultaneously: the hidden editor keeps its `liveEditors` entry, `open: true` handle, and `<video>` alive; picking the same video from the thread beside it opens two editors on the same video in one window; and clicking Back returns into the old hidden editor instead of closing.
- Suggested change: Add an unconditional marker on `<section className="ve">` (for example `data-video-editor=""` at `VideoEditor.tsx:617`) and check it in `showInEditor`: keep the `protectVideoSession` prompt path when `[data-unsaved-video]` is present, and call `leave(active.key)` before `show()` when `[data-video-editor]` is present without unsaved changes.

### [medium] apps/web/src/components/media/videoEdits.ts:617-646 — Unsent draft video object URL is revoked synchronously before `VideoEditor` unmounts and before `keepCopy()` finishes
- Also at: `apps/web/src/components/media/SavedVideoEdits.tsx:21`, `apps/web/src/components/media/VideoEditor.tsx:350-363`, `apps/web/src/components/media/videoEdits.ts:299-311`, `apps/web/src/components/media/videoEdits.ts:494-510`, `apps/web/src/viewerOverlayStore.ts:517-519`.
- Steps that fail:
  1. Attach a video in the Coordinator composer or a new-thread composer and open "Edit video" (`editVideo` -> `useResumedVideoEdit.pick`, which creates `fileUrl = URL.createObjectURL(video.item.file)`).
  2. Add a note and immediately press Back, Close, or switch to another video while `handle.copySource(fileUrl)` (`copyOf` via `fetch(url)`) is still queued or reading the blob.
  3. `whyVideoEditStays` (`videoEdits.ts:668-672`) awaits `handle.settled()` (metadata write), not `copying`. When `leave`/`close` updates `useViewerOverlayStore`, `useViewerOverlay`'s subscriber (`viewerOverlayStore.ts:517-519`) synchronously runs `SavedVideoEdits`'s `close` -> `resume(null)` -> `addressFile(undefined)` -> `URL.revokeObjectURL(fileUrl)` (`videoEdits.ts:620`) before React unmounts `VideoEditor` and before `handle.close()` runs `keepCopy()`.
  4. `fetch(revokedBlobUrl)` in `copyOf` can fail; because `portableVideoItem` (`videoEdits.ts:191`) strips `blob:` `src` to `null`, the saved edit is persisted with `cuts[0].file === null` and `src === null`, leaving it unplayable when resumed later.
- Suggested change: Pass `item.file` directly to `copySource` when a local `Blob` is already in hand (avoiding `fetch(blobUrl)` and avoiding duplicating the in-memory `Blob`), and/or revoke the object URL from an effect cleanup after the editor unmounts rather than synchronously inside the Zustand `resume`/`pick` action.

### [low] apps/web/src/components/files/LinkedFileBody.tsx:132-136 — Duplicated host-path helper mishandles Windows paths, and `ArtifactViewer.tsx:215` omits `hostArtifactPath` normalization
- Also at: `apps/web/src/components/files/hostFilePreview.ts:43-48`, `apps/web/src/components/chat/ArtifactViewer.tsx:215`, `apps/web/src/components/chat/ArtifactViewer.tsx:429`.
- Steps that fail:
  1. On a Windows workspace (`cwd = "C:\\repo\\"` with relative `path = ".\\clip.mp4"`), `linkedFilePath` (`LinkedFileBody.tsx:132-136`) strips only `/` and always joins with `/`, producing mixed separators (`C:\repo\/.\clip.mp4`) and duplicating `hostArtifactPath(path, cwd)` already defined in `hostFilePreview.ts:43-48`.
  2. In `ArtifactViewer.tsx:215`, `EditVideoButton` passes `mediaFileReference(path, props.cwd)` using raw `artifact.meta.filePath` instead of `hostArtifactPath(path, props.cwd)` (which `ArtifactBody` uses at line 429). If `artifact.meta.filePath` is relative, `videoEditSources` keys `[environmentId, "file", reference.path]` with a relative path that will not match the same file opened from Library or a linked file.
- Suggested change: Delete `linkedFilePath` in `LinkedFileBody.tsx` and call `hostArtifactPath(file.path, file.cwd)`, and pass `hostArtifactPath(path, props.cwd)` to `mediaFileReference` in `ArtifactViewer.tsx:215`.

## Checked and Sound
- Part 1 (`ProjectWorkspaceSettings.tsx`, `i18n.ts`, `SettingsDialog.tsx`): the checkbox reads `hostConfig?.settings?.autoResumeLimitedThreads === true`, displays ticked and disabled with the existing localized `Settings > Projects > Threads` note (present in all 8 phrase catalogs), and `save()` still sends only the project's own `autoResume` state without mutating stored project settings or runtime logic.
- Part 2 read-permission gating, Quick Ask gating, and inline controls: `EditVideoButton`, `AttachmentFilePreview`, `ExpandedImageDialog`, and `MediaVideoPlayer` gate on `hasVideoEditor()` and signed-URL/read-access checks (`useAssetUrlState` uses `assetResourceReadsHostFiles`), non-video files never show "Edit video", and `MediaVideoPlayer`'s top-center overlay button is keyboard-focusable (`group-focus-within/video`), visible on touch (`pointer-coarse:opacity-100` with 44 px target), and pauses the inline video while stopping link click propagation.
