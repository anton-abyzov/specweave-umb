<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=2b60f89d0098dc1d2e6edac90d971b45b8c660f1 head=af26c6c3f137e5be426027f333edf6fb486f1ebf at=2027-01-02T07:42:24.432Z -->
# Review: 2147-auto-continue-box-edit-video (round 3)
Verdict: ship · risk: low · 17 files · 0 findings
Reviewer context: new session
Recorded again on January 2, 2027, after verify: the same round 3 review of the same commit, not a new round.

Reviewed checkout: `/Users/anton/.specwithcode/m4/scratch/2027-01-01-auto-continue-edit-video/app` (branch `2147-edit-video-everywhere`, HEAD `af26c6c3f137e5be426027f333edf6fb486f1ebf`, PR #2289).
Scope: Round 3 diff `7187535f77..af26c6c3f137e5be426027f333edf6fb486f1ebf` (17 files) plus all send, claim, recovery, schema, and overlay callers touched by `draftFileId` and `RightPanelSheet`.

## Round 2 Findings Verification

1. **High, restored composer draft opened like a sent file** — **Closed.** Name-and-size matching (`unsentEditKey`, `draftEditKeys`, `unsentKey`, and the takeover branch in `openVideoEdit`) is deleted. `ChatFileAttachment` now carries `draftFileId: Schema.optional(ChatAttachmentId)` (`packages/contracts/src/chatAttachment.ts:188`), stamped in `getUploadedAttachments` (`apps/web/src/lib/attachmentUploadQueue.ts:632`) and preserved across claim (`apps/server/src/orchestration-v2/AttachmentClaims.ts:113-117`). Restored drafts pass `draftFileId: file.id` on both composer entry paths (`apps/web/src/components/chat/ChatComposer.tsx:2120` via `buildAttachmentVideoPreview`, and `apps/web/src/components/chat/ChatComposer.tsx:8166` via `onFileOpen` -> `FilePreviewPanel.tsx:1129` -> `AttachmentFilePreview.tsx:269`), and `attachedVideoKeys` (`apps/web/src/components/media/videoEdits.ts:166-172`) includes `draft:<id>` on drafts, restored drafts, and sent attachments alike. `PersistedComposerFileAttachment` (`composerDraftStore.ts:235, 2618`) and `durableComposerDraftBindings.ts:416, 569` preserve `file.id` across reloads.
2. **High, `unsentKey` resurrection or forked record fusing separate sent videos** — **Closed.** `UNSENT` keys and takeover logic are gone (`apps/web/src/components/media/videoEdits.ts:343-387`). Every fresh draft attachment mints a new UUID (`ChatComposer.tsx:6678`, `ChatComposer.tsx:4028`, `CoordinatorAttachments.tsx:252`), so sending the same file twice produces disjoint `draft:<id>` keys. A stale "Resume" toast carries only the original `draft:<id>`, and a record forked by a second window (`videoEdits.ts:454`) or left on a full disk (`videoEdits.ts:392`) retains `draft:<id>`, so reopening the sent video joins both records cleanly without ever matching another send.
3. **Low, `announce` missed a live takeover editor** — **Closed.** Both the draft editor and the sent video editor pass `draft:<id>` in `sources` from `attachedVideoKeys`, so `announce(writer, sources)` (`apps/web/src/components/media/videoEdits.ts:366`) immediately registers `draft:<id>` in `liveEditors`, and `isVideoEditOpen(kept)` (`videoEdits.ts:345-346`, `VideoEditor.tsx:169`) sees the live sent editor and avoids a spurious `"Video edit saved"` toast.

## Findings

None.

## Checked and Sound

- **All client file-send paths:** Every generic file send goes through `getUploadedAttachments` (`ChatView.tsx:13665` queued edit, `ChatView.tsx:14219` thread and multi-model send, `ChatView.tsx:15064, 15394` question answers, `CoordinatorAttachments.tsx:308` coordinator send, `projectMessageRouting.tsx:217` project routing, `coordinatorRecovery.ts:162` recovery replay). `image.draftFileId ?? image.id` (`attachmentUploadQueue.ts:632`) and `coordinatorRecovery.ts:153, 338` preserve the original `draftFileId` across coordinator replay receipts, while `persistRecoveryReceipt` (`coordinatorRecovery.ts:253-259`) still writes only the five base fields checked by `restoreRecoveryReceipt` (`coordinatorRecovery.ts:325-327`).
- **Server, MCP, and schema compatibility:** `AttachmentClaims.ts:113-117`, `Orchestrator.ts:10521` (`queued-run.edit`), and `mcp/toolkits/project/route.ts:389` preserve `draftFileId`. `ProjectCoordinatorAttachments.ts:24-31` keeps its deterministic `messageId` hash independent of `draftFileId`. `apps/server/src/mcp/toolkits/attachment/input.ts:10` omits `draftFileId` from agent tool inputs while `handlers.ts:25` recovers canonical stored attachment metadata for already-owned attachments. No `onExcessProperty: "error"` decoder in the repository validates `ChatAttachment` or `ChatFileAttachment`. Verified directly against the checkout's `effect/Schema` that a schema without `draftFileId` ignores and strips the extra field on `decodeUnknownSync` and `encodeSync` and returns `true` on `Schema.is`.
- **Multi-model, repeat-send, queued-edit, and two-window behavior:** Sending the same file twice gets two distinct `draftFileId` UUIDs and stays separate. Editing a queued message keeps `draftFileId` on existing attachments and stamps `draftFileId` on newly added files. One draft sent to multiple models (`ChatView.tsx:14249-14321`) shares its `draftFileId` across the fan-out threads so each receives the pre-send edit; subsequent edits on one model's copy are shared across those copies of the same draft file, consistent with D-05 and D-06.
- **`RightPanelSheet.tsx:17` (`if (useContext(InViewerOverlay)) return null`):** `RightPanelSheet` has one production caller (`ChatView.tsx:17662`) and no other hooks. Inside `ViewerOverlayHost` (`ViewerOverlayHost.tsx:85-108, 658`), `OverlayThread` renders `ChatView` with `layoutMode="embedded"` inside `.viewer-overlay-thread` (`max-width: 34rem <= 980px`), so `chatUsesPanelSheet` is always `true`, and `RightPanelSheet` mounts at `--z-sheet: 46` (`styles/base.css:115`, `sheet.tsx:21, 42`), strictly below `.viewer-overlay` (`z-index: 50`, `index.css:814`). That hidden sheet was never visible or needed and only stole focus, hid `.viewer-overlay-head` from screen readers, and swallowed the first `Escape`.
- **Tests run on `af26c6c3f1`:**
  - `apps/web/src/components/media/videoEdits.test.ts` (13/13 passed)
  - `apps/web/src/components/chat/SavedVideoEdits.test.tsx` (15/15 passed)
  - `apps/web/src/components/ViewerOverlayHost.test.tsx` (3/3 passed)
  - `apps/web/src/lib/attachmentUploadQueue.test.ts` (24/24 passed)
  - `apps/web/src/components/chat/ExpandedImagePreview.test.ts` (8/8 passed)
  - `apps/web/src/components/studio/coordinatorRecovery.test.ts` (49/49 passed)
  - `apps/server/src/orchestration-v2/AttachmentClaims.test.ts` (10/10 passed)
  - `apps/server/src/mcp/toolkits/attachment/handlers.test.ts` (4/4 passed)
  - `packages/contracts/src/chatAttachment.test.ts` (9/9 passed)

Nits: `ChatComposer.tsx:8339` omits `draftFileId: previewFile.id` on the non-video file preview dialog's `asset` prop; unreachable for videos today because `composerOtherFiles` excludes previewable videos and `clearStaleFileUploadMetadata` clears mismatched uploads, though passing it would keep every `AttachmentFilePreview` caller uniform.
