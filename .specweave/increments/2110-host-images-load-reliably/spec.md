# Referenced images and artifact thumbnails load from the host

## Problem

On December 29, 2026 the owner opened `meme-2-slack-cleanup.png` (11 of 24) in the Artifacts viewer of a thread that ran on the same machine he was viewing from. The viewer said "meme-2-slack-cleanup.png could not be loaded from the host." and the strip thumbnails were broken images. Every referenced file existed on disk under the machine's evidence folder.

Evidence:

- Server trace, 08:42: 15 of 19 `assets.createUrl` calls failed with `AssetWorkspaceAssetNotFoundError`. Each failing trace ends after `AssetAccess.isProtectedAssetFile` with no `openMediaFile` span, so the protected-file check answered "protected" for files that exist and are allowed. The check took 0.7 to 2.7 s in those traces, against 13 to 43 ms idle.
- `matchesProtectedIdentity` in `apps/server/src/workspace/WorkspaceSensitivePaths.ts` returns true whenever its scan of refused folders is incomplete. A refused folder whose stamp changes on both scan attempts makes the scan incomplete, and so does any file error other than "missing". `userdata/provider-processes` is rewritten every 1 to 2 s while agents run. Run against the live state folder with each file call slowed by 300 ms, the real guard refused 2 of 3 checks and named that folder; at normal speed it refused 0 of 2,088. The trigger at 08:42 is inferred, the refusal is proven.
- One scan is shared by concurrent callers, so one bad scan refuses a whole thumbnail grid.
- The server answered correctly again at 08:43, yet the 08:43:33 screenshot still shows the error. The client keeps a failed URL for up to 30 minutes, drops the error tag, and has no retry in the viewer or strip. A thumbnail `<img>` has no error handler, so a refused byte request shows the browser's broken-image icon.
- The same audit found nearby causes of dead or duplicate references: one file listed twice in the strip under two spellings, placeholder paths such as `/tmp/.../x.png` listed as artifacts, `![x](~/...)` images always blocked although the agent guidance says "~/ is fine", and no guidance to keep linked files in place.

## Scope

In: the guard no longer refuses unrelated files because a refused folder is busy or a file call failed once; a refusal the server could not decide is a retryable error, logged with its reason; the client retries, recovers on reopen, and words missing, busy and load failures differently; thumbnails fall back to an icon and recover; strip entries are deduplicated and placeholders dropped; `~/` images load; guidance names the supported link forms.

Out: treating `evidence` as a project folder inside an app home, device-bound token issuing, html_render evidence links, Library relative image base, worker report context in the coordinator, Windows path splitting in the missing-file notice. Each is listed in the report as a follow-up.

## Acceptance Criteria

- [ ] AC-01: With a refused folder that changes on every scan attempt, an ordinary file is not protected, while a hard link to a file in that folder, a symlink target from it, and an entry seen only in the first listing are still protected, and a folder replaced by another inode is still refused.
- [ ] AC-02: One transient file error (EMFILE, ENFILE, EAGAIN, EINTR, EBUSY, EIO) during the scan does not refuse an ordinary file; a persistent one still does; a non-missing error on the target's own stat refuses the target.
- [ ] AC-03: When the guard cannot decide, `assets.createUrl` fails with `AssetWorkspaceAssetInspectionError`, not "not found", the file is not served, and the server logs the reason. A missing file still answers `AssetWorkspaceAssetNotFoundError` at once.
- [ ] AC-04: A signed asset request the guard cannot decide answers 503 with `Retry-After` and `no-store`, not 404.
- [ ] AC-05: The client retries a transient asset URL failure up to 3 times with backoff, asks a missing file once, exposes the error tag, and a newly mounted view re-asks once when the cached result is a failure.
- [ ] AC-06: A strip thumbnail asks for the `thumb` variant, shows the kind icon instead of a broken image when its bytes fail, and asks for a new URL a bounded number of times.
- [ ] AC-07: The viewer offers "Try again" on a failed image, recovers when the next request succeeds, and says the machine is busy when the failure is transient. Its messages are translated in all 8 catalogs.
- [ ] AC-08: An inline chat image that failed to load offers "Try again".
- [ ] AC-09: The strip lists one entry per file when it is referenced as an absolute path, a `file://` link, a path with `//`, `.` or `..` segments, or a relative name the host settled to the same file. Paths with `<...>`, `$VAR` or `...` segments are not listed.
- [ ] AC-10: `![x](~/path.png)` loads as a host image.
- [ ] AC-11: Agent guidance tells agents to link other files as `[name](/absolute/path)`, to wrap image paths with spaces, and to keep linked files in place; the pinned length caps and phrases are updated.
- [ ] AC-12: A headless fixture shows the viewer and strip with zero broken images for valid host files, and shows recovery after a first failed request.

## Approach

1. `WorkspaceSensitivePaths.ts`: in `scanRefusedDirectory`, keep the entries from both attempts. After a second stamp mismatch with the same device and inode, return the union uncached and complete; with a different inode stay incomplete. Retry the named transient errnos 2 times before failing closed. Refuse on a non-missing error for the target's own stat. Add `protectedIdentityStatus` returning `clear`, `protected` or `unknown` with a reason; `matchesProtectedIdentity` stays boolean and true for both.
2. `AssetAccess.ts`: use the status. `unknown` retries twice with a short delay, then fails with the existing `AssetWorkspaceAssetInspectionError` and logs the reason. `resolveAsset` returns a busy result for `unknown`; `http.ts` answers 503.
3. `packages/client-runtime/src/state/assets.ts`: retry `AssetWorkspaceAssetInspectionError` with `Schedule.exponential("1 second")`, 3 times; add `errorTag` to the Failure state.
4. `apps/web/src/assets/assetUrls.ts`: one refresh per mount for a cached failure; `useAssetUrlRefresh` takes the variant.
5. `ThreadArtifacts.tsx`, `ArtifactViewer.tsx`, `ChatMarkdown.tsx`: error handlers, bounded re-mint, "Try again", translated messages.
6. `threadArtifacts.ts`, `markdownImages.ts`: normalized keys, settled-path dedupe, placeholder rejection, `~/` images.
7. `RuntimeInstructions.ts`, `report/tools.ts`: wording.

Rejected: treating an incomplete scan as allowed (opens the alias check); skipping the busy folder's contents (drops hard-link and symlink protection for it); a new wire error (older clients would not know it); retrying "not found" on the client (delays every truly missing file by 7 s).

Risks: the guard is a security boundary, so every guard change keeps or tightens refusal and has a test that fails before it. An entry added to a busy folder mid-scan can be missed until the next scan, the same window a quiet folder already has for 5 s.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 reuse `AssetWorkspaceAssetInspectionError` for "could not decide" → no contract change (reversible)
- D-02 "Try again" as the retry label → already in all 8 catalogs (reversible)
- D-03 3 client retries at 1, 2 and 4 s → matches the session retry pattern (reversible)
- D-04 `evidence` inside an app home stays subject to app-home rules → out of scope, follow-up (reversible)
### Open
- none

## Tasks

### T-01 Guard survives a busy refused folder and transient file errors
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/workspace/WorkspaceSensitivePaths.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workspace/WorkspaceSensitivePaths.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/workspace/WorkspaceSensitivePaths.test.ts

### T-02 Undecided refusals are retryable, logged, and 503 when served
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/assets/AssetAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/AssetAccess.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/assets/AssetAccess.test.ts

### T-03 Client retries transient asset failures and recovers on mount
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/assets.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/assets.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/assets/assetUrls.ts, repositories/anton-abyzov/specwithcode/apps/web/src/assets/assetUrls.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/assets.test.ts apps/web/src/assets/assetUrls.test.ts

### T-04 Thumbnails, viewer and chat images fall back and offer Try again
- AC: AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadArtifacts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadArtifacts.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ArtifactViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ArtifactViewer.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatMarkdown.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/de.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/es.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/fr.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ja.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ko.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/pt.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ru.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/zh.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/chat/ThreadArtifacts.test.tsx apps/web/src/components/chat/ArtifactViewer.test.tsx apps/web/src/i18n

### T-05 One strip entry per file, no placeholders, home-relative images
- AC: AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/threadArtifacts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/threadArtifacts.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/markdownImages.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/markdownImages.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/threadArtifacts.test.ts packages/client-runtime/src/markdownImages.test.ts

### T-06 Guidance names the link forms and keeps linked files
- AC: AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/report/tools.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/RuntimeInstructions.test.ts

### T-07 Headless fixture proves the viewer and strip load and recover
- AC: AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/artifact-images/vite.config.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/artifact-images/index.html, repositories/anton-abyzov/specwithcode/apps/web/tests/artifact-images/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/artifact-images/verify.mjs, repositories/anton-abyzov/specwithcode/docs/operations/checks.md | Test: node apps/web/tests/artifact-images/verify.mjs <absolute-evidence-directory>
