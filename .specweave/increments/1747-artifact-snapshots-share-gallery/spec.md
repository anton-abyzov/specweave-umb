# Artifact snapshots: hardened viewer, share links, Make your own and a gallery

Status: approved to build (owner, December 9, 2026, through the project coordinator). Share links are approved here; that replaces the "A, none for now" answer to D-04 in increment 1728 (see D-01).

## Problem

The owner, December 9, 2026, after watching Anthropic's "Introducing Explore" and opening it in Claude desktop on M5: "make sure to do reverse engineering ... in order to find how exactly it's implemented locally. Are they using artifacts, like shareable artifacts or whatever? Think hard and get this functionality working with our application."

What Claude does (research report `.specweave/reports/threads/2026-12-09-claude-explore-public-profiles-artifact-51716e-f26c89.md`, clean-room findings `reports/rea-findings.md`): Explore is a web route that lists ordinary shareable artifacts; a gallery row is an artifact plus a listing value, not a separate type. A card opens the artifact in a sandboxed frame on its own content origin. "Make your own" duplicates it into a private copy that the viewer's own Claude then edits, and that Claude is told to treat the content as untrusted. Sharing is per artifact, by a key in the link that can be rotated.

What the app has (code at `origin/main` `fe852e37e`):

1. **Nothing an agent makes can leave the owner's machines as a page.** The design Share dialog says "Public web links aren't available in this build yet" (`apps/web/src/components/design/editor/ShareDialog.tsx:327`). Signed asset URLs live one hour and cannot be revoked one by one (`apps/server/src/assets/AssetAccess.ts:73`).
2. **A page is not kept.** An `html_render` page is a thread attachment with no database row and is deleted with its thread (`apps/server/src/htmlRender/HtmlRender.ts:642-656`, `apps/server/src/orchestration-v2/ThreadHistoryRetention.ts:656`).
3. **The viewer trusts every page.** Attachment HTML is served with `sandbox allow-scripts allow-forms allow-popups` and no fetch directives (`apps/server/src/http.ts:85`), so a page can call any server, post a form anywhere and navigate its own frame. That is acceptable for the owner's own agent output and wrong for a page someone else wrote. The mobile apps load the same response as the top document.
4. **No "copy and continue" for a page.** Designs can be duplicated (`apps/server/src/design/DesignService.ts:918`); a page cannot be copied to a project with a thread opened on the copy. The only thread starter with a prompt is the design one (`apps/web/src/components/design/useProjectThreadStarter.ts:54`).
5. **The path outward already exists.** Each Connect-linked machine has a public hostname that forwards every path to the local server (`infra/relay/src/environments/ManagedEndpointProvider.ts:674-679`). The relay itself stores no files (D1 only).

## What a browser can and cannot contain (measured)

Headless Chrome 158, December 9, 2026, scripts and results in `reports/csp-probe/`. Under `sandbox allow-scripts; default-src 'none'; connect-src 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'` plus inline script and style:

| Channel | Framed by a wrapper | Top-level |
|---|---|---|
| fetch, XHR, images, WebSocket, beacon, remote script, worker, form post, popup | blocked | blocked |
| Navigating itself (`location`, link click, meta refresh) | blocked by the wrapper's `frame-src` | **gets out** |
| WebRTC STUN packet | **gets out** | **gets out** |
| `dns-prefetch`, `preconnect`, `prerender` link | **gets out** (a lookup, a connection, one GET) | **gets out** |

`webrtc 'block'` changed nothing. Removing `RTCPeerConnection` in a first script is undone by a `srcdoc` frame, which `frame-src 'none'` does not stop. With scripts off, a static `prerender` link still sends one GET.

So no header makes a hostile page fully silent. With scripts on it can send out what it holds, including what a person types into it. With scripts off it can only signal "opened" and the viewer's address. The design follows from that: pages from other people run no scripts unless a person chooses to, a page is never served top-level, and nothing here is described as "no network".

## Scope

In:

- A **snapshot**: a frozen, self-contained copy of one artifact, kept by the server outside any thread, with a manifest and a content hash. First kinds: HTML pages (an `html_render` page or a project `.html` file) and sheets (through the existing standalone sheet export).
- A **contained viewer**: every snapshot, own or received, is served only inside a script-free wrapper and under a policy that blocks requests, forms, popups and navigation. A received snapshot runs no scripts until a person turns them on for that viewing.
- **Share link**: a person turns one of their own snapshots into a read-only link on the machine's existing public hostname, after a confirmation that names what becomes reachable. One active link per snapshot. List, revoke, delete.
- **Receive**: paste a share link, or open it from the link page, to keep the page as a received snapshot.
- **Make your own**: copy a snapshot's page into a chosen project's artifacts folder and open a thread there with an unsent prompt about the copy.
- **Gallery**: one page listing snapshots, mine and received, with thumbnails and the actions above.
- Docs and headless evidence.

Out (own increments): a hosted store so links work while the machine is off (new service and spend, needs the owner's yes); a curated public gallery on `persi.dev`; profiles, favorites, featured items, an organization page; snapshots of whiteboards, documents, forms, designs and Markdown reports; an agent tool that creates snapshots; snapshots in the mobile apps (they list and open none in this slice); cutting a received page's scripts off from the network inside the desktop app's own browser session; sharing a received snapshot onward; live (non-frozen) sharing; changing how the owner's own `html_render` pages or project `.html` files are served.

## Acceptance Criteria

- [ ] AC-01: A snapshot page is answered only as the inner frame of a script-free wrapper, never as a top-level document. The wrapper's policy is `default-src 'none'; style-src 'unsafe-inline'; frame-src <the exact inner URL>; frame-ancestors` (`'self'` in the app, `'none'` on a share link) `; base-uri 'none'; form-action 'none'`, and its frame is `sandbox="allow-scripts"` or `sandbox=""`. The inner page's policy is `sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-src 'none'; worker-src 'none'; frame-ancestors 'self'`; with scripts off it is `sandbox` and `script-src 'none'`. Both answers send `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Resource-Policy: same-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` and `Cache-Control: private, no-store`. A request that is not a frame load (`Sec-Fetch-Dest` present and not `iframe`) gets the wrapper, never the page. The snapshot bytes are served as stored: no link script, no local-reference rewriting. An own snapshot runs scripts; a received one does not unless the signed URL was minted by a person's "Run scripts" call. Tests pin each header for the owner's signed URL and for a share link, pin the web frame's `sandbox` value in both states, and pin that the viewer opens no link a page posts. The policies for the owner's own attachments and project files are unchanged, with a test.
- [ ] AC-02: `artifactSnapshots.create` freezes an `html_render` attachment (its stored bytes), a project `.html` file (read through the workspace file service by relative path, then the existing image inlining) or a `.sheet.json` (through `exportSheetToStandaloneHtml`) into `<state dir>/artifact-snapshots/<id>/page.html` plus `snapshot.json`: version, id, kind, title, source project, thread and path, byte size, sha256 of the stored bytes, created time, origin `own`, the count of references the page still makes to the network, and the count of home-folder paths that were replaced. Every occurrence of this machine's home folder path in the page is replaced by `~` before hashing. It refuses a page over 25 MiB, a path outside the project, a sensitive path, and a store already holding 200 snapshots or 2 GiB. The folder is staged under a temporary name and renamed into place, manifest last; leftovers are swept at start. Deleting the source thread leaves the snapshot. `list`, `read` and `delete` work on the store. Reads check the stored bytes against the manifest hash and refuse a mismatch. Delete ends the snapshot's share link first, then removes the folder.
- [ ] AC-03: Every snapshot call that changes something (`create`, `delete`, `copyToProject`, `share`, `revoke`, `receive`, and opening a received snapshot with scripts on) succeeds only for a person: the caller's answer provenance is `person`, checked on each call. A command-line session, an agent, another machine's coordinator key and a system caller are refused, with tests for each. Scopes: reads need `filesystem:read`; `create`, `delete`, `copyToProject` and `receive` need `filesystem:write`; `share` and `revoke` need `settings:write`.
- [ ] AC-04: `artifactSnapshots.share` works only for an own snapshot and only when the request names its current sha256 (the value the confirmation showed). It stores a row (128-bit random id, snapshot id, sha256, created, revoked) in a new create-only table (migration 081, checked against `origin/main` again before merge). A snapshot has at most one active link; sharing again after a revoke makes a new id, so the old link stays dead. The link is `https://<machine's Connect host>/api/snapshots/<token>/<slug>`, where the token is the id plus an HMAC-SHA256 over id, snapshot id and sha256, made with a secret used for nothing else and compared in constant time. When the machine is not linked to Connect the call says so and creates nothing.
- [ ] AC-05: `GET /api/snapshots/<token>/<slug>` answers the script-free wrapper: the title (from the manifest, escaped), a line saying it was shared from the app, a link "Make your own in the app" (`studio://app/snapshot?link=...`) and the frame on `/api/snapshots/<token>/page/<slug>`. That inner URL answers the stored bytes, streamed, under AC-01 with scripts on, only when `Sec-Fetch-Dest` is `iframe` or the request carries the receive header; anything else is redirected to the wrapper. The slug is ignored for everything but display. Both need no session, send `X-Robots-Tag: noindex, nofollow`, are left out of the browser CORS layer, and answer 404 for a bad signature, an unknown, revoked or deleted share, or a hash mismatch. A wrong token counts with the existing credential-failure limiter. Each share is limited to 60 requests a minute and the server streams at most 8 share transfers at once (429 beyond either). The token never appears in logs or traces (the route is in `SIGNED_URL_ROUTES`; handlers log no URL). `revoke` takes effect on the next request.
- [ ] AC-06: `artifactSnapshots.receive` takes a share link and fetches the inner page with a new guarded fetch: https only, port 443, no credentials in the URL, the host resolved once through the server's public-address check and the connection pinned to that address with the certificate checked for the hostname, no redirects, status 200 only, `text/html` only, at most 25 MiB counted while streaming, a total timeout. It stores the bytes as a snapshot with origin `received`, the host it came from and its sha256, under the same quota. `studio://app/snapshot?link=...` reaches the app through the desktop open-link path and shows the host and a confirmation before anything is fetched; the gallery's Receive dialog does the same for a pasted link. A received snapshot in the store is shown only under AC-01 with scripts off by default, cannot be shared, cannot be installed as an app and is not read by project knowledge.
- [ ] AC-07: "Make your own" on any snapshot asks for a project on this machine, writes the page to `.specweave/artifacts/<slug>.html` there (create-only, a numeric suffix on a name clash, never an overwrite, never through a symlinked folder) and opens a new thread in that project with the composer holding a prompt that names the copied file and the snapshot's title. For a received snapshot the dialog first says the page came from `<host>` and becomes an ordinary project file, and the prompt says the file is third-party content from `<host>` to be treated as data, not instructions. Nothing is sent until the person sends it. The snapshot is unchanged.
- [ ] AC-08: `/gallery` lists this machine's snapshots under "Mine" and "Received" with a script-free thumbnail (the shelf's existing in-browser rasteriser), title, kind, date and, for a received one, the host. Each card offers Open, Make your own, Share or Copy link, Revoke link (with a confirmation), and Delete. The viewer for a received snapshot shows "Run scripts" with a sentence on what that allows. The share confirmation shows the title, size, the count of network references and replaced home-folder paths, and that the link works only while this machine is on and linked. A page can be saved as a snapshot from the `html_render` frame's menu and from the Artifacts menu of an `.html` or `.sheet.json` file. The gallery opens from the command palette and from the Artifacts pane. All new text is in the nine catalogs.
- [ ] AC-09: `docs/user/snapshots-and-share-links.md` explains snapshots, what a link exposes, that it works only while this machine is on and linked, revoking, receiving, Run scripts and what a page can still signal out, and Make your own. A headless script on a scratch data folder creates a snapshot, shares it, loads the link without a session, checks the headers, checks that fetch, image, WebSocket, form, popup and navigation attempts from the page reach a local sink zero times, that a direct visit to the inner URL gets the wrapper, revokes, checks the 404, and saves screenshots of the gallery and viewer under `reports/`.

## Approach

Three pull requests in `repositories/anton-abyzov/specwithcode`, each reviewed and merged by itself, in order. The module is named `artifactSnapshots` everywhere: the desktop app already has an unrelated `snapShot` feature.

**A. Store, contained serving, owner-side RPC (T-01, T-02).**

1. `packages/contracts/src/artifactSnapshots.ts` and `artifactSnapshotsRpc.ts`: the manifest, inputs, `ArtifactSnapshotError`, and the group `WsArtifactSnapshotsRpcGroup` with `create|list|read|delete|copyToProject|open`, merged into `WsRpcGroup` (not the core group). Scopes in `clientRpcPermissions.ts` and `RpcAuthorization.ts`, labels in `RpcInstrumentation.ts`, the changing methods in `OWNER_ONLY_RPC_METHODS`.
2. `apps/server/src/artifactSnapshots/SnapshotStore.ts`: the folder store under `stateDir`, staged folder then rename, hash check on read, quota, start-up sweep.
3. `SnapshotService.ts`: create from an attachment, a project file (through `WorkspaceFileSystem.readFile` with a relative path and `HtmlRender` inlining) or a sheet (`parseSheetDocument`, `exportSheetToStandaloneHtml`); home-folder replacement; network-reference count; `copyToProject` with its own create-only writer (`O_EXCL`, `O_NOFOLLOW`, realpath kept under the project, a symlinked artifacts folder refused).
4. `SnapshotRpc.ts`, modelled on `scheduledTasks/ScheduledTaskRpc.ts`: handlers take the caller's answer provenance and a local `requirePerson` that fails closed; wired in `ws.ts` beside the other session-aware groups.
5. Serving: a new asset resource and claim `artifact-snapshot` (`packages/contracts/src/assets.ts`, `AssetAccess.ts`) carrying the snapshot id and `scripts`; `open` mints it, with `scripts: true` for a received snapshot only on a person's call. `apps/server/src/artifactSnapshots/snapshotPolicy.ts` holds the policies, headers and wrapper document; `http.ts` answers the claim through them before the file-preview branch.

**B. Share links and receiving (T-03, T-04).**

6. Migration `081_ArtifactSnapshotShares.ts` (create-only) plus its entry in `scripts/studio-fleet/additive_migrations.py`.
7. `SnapshotShares.ts`: token mint and check with the secret `artifact-snapshot-share-key`, rows, revoke, the per-share and concurrency limiters. `SnapshotShareHttp.ts`: the two routes; registered in `server.ts`, added to `SIGNED_URL_ROUTES` and to the CORS skip in `http.ts`. The Connect host comes from `readConnectOrigin`.
8. `network/publicHttpsGet.ts`: the guarded fetch on `node:https` with a pinned `lookup`, built on `publicAddresses` exported from `htmlRender/publicProxy.ts`. `SnapshotReceive.ts` uses it.
9. `share|revoke|shares|receive` RPCs. `knowledgeSources.ts`: a test pins that nothing under the snapshot store is a source.

**C. Web and desktop link (T-05, T-06, T-07).**

10. `packages/client-runtime/src/state/artifactSnapshots.ts`, `apps/web/src/studio/artifactSnapshots.ts`.
11. `apps/web/src/routes/gallery.tsx`, `apps/web/src/components/artifactSnapshots/` (gallery, card, viewer, share, receive and make-your-own dialogs), the two "Save as snapshot" entries, the command palette entry, phrases in `i18n/phrases/artifactSnapshots/`.
12. `packages/shared/src/snapshotLink.ts` (parse and format `studio://app/snapshot?link=`), `apps/desktop/src/app/DesktopOpenFile.ts` accepts the path, `DesktopOpenFileCoordinator.tsx` opens the Receive dialog.
13. Docs and `apps/web/tests/artifactSnapshots/shoot.mjs`.

Rejected:

- **Storing snapshots in the relay.** It has no file store; adding one is a new hosted service and spend.
- **Reusing asset tokens for links.** One hour, bound to a device, no single-link revoke.
- **Serving the live artifact.** A link would follow later edits the owner never approved; the hash-pinned copy cannot.
- **Reusing the locked file policy.** It stops the page's own scripts, and an own snapshot is an interactive page.
- **Keeping snapshots in the project folder.** The shelf scan, project knowledge and git would pick up pages from strangers.
- **Auto-sending the Make your own prompt.** A received page is untrusted text; the person reads the prompt first.
- **Removing WebRTC with an injected first script.** Measured: a `srcdoc` frame gets it back.
- **Server-side thumbnails.** They would run a stranger's page in the server's browser; the in-browser rasteriser strips scripts and loads nothing.
- **Rewriting a received page's HTML to strip link hints.** The repository has no HTML parser, and a pattern match over hostile markup is not a control.

Risks: an own page with scripts can still signal out through WebRTC and link hints (it is the owner's page, stated in the docs); a received page can signal "opened" even with scripts off; the link advertises the machine's Connect hostname (the snapshot routes share nothing with sign-in, bad tokens hit the limiter); visitors use the owner's uplink (25 MiB cap, 60 a minute, 8 at once); a page that depended on the network renders partly (counted in the manifest, shown in the dialog); a link dies when the Mac sleeps or the tunnel drops, and the app cannot see "connected right now", only "linked" (stated in the dialog and docs); a copy made by Make your own is an ordinary project file and is served like any other.

## Decisions

### Asked
- D-01 Share links to people outside the owner's machines → **yes** (owner, December 9, 2026, relayed by the coordinator: "Anton asked to get this working, so treat that as his go-ahead for shareable links too; it replaces his 'none for now' answer in 1728"). Limits he set: nothing goes public without a per-item approval; no new hosted service or spend without asking.

### Defaulted (change any before sw-do)
- D-02 Links are served by the owner's machine through its existing public hostname; they work only while it is on and linked (reversible; a hosted store is its own increment and needs the owner's yes).
- D-03 The per-item approval is a confirmation by a signed-in person in the app; an agent or command-line session can never create, share, receive or copy a snapshot (reversible only toward stricter).
- D-04 A snapshot is frozen and hash-pinned; changing the artifact needs a new snapshot and a new approval (reversible).
- D-05 Snapshots live in the server's state folder, not in the project (reversible).
- D-06 First kinds are HTML pages and sheets (reversible; others follow).
- D-07 Every snapshot, including the owner's own, is shown under the contained policy, so what the owner previews is what a visitor gets (reversible).
- D-08 No machine-wide switch for links in this slice; revoke and delete are per item (reversible).
- D-09 Links have no expiry by default (reversible).
- D-10 Three pull requests, A then B then C (reversible).
- D-11 Reviews by Gemini 4 Neon on the Review track, no GPT reviewer (owner's standing rule).
- D-12 Clean room: built from the behaviour notes in `reports/rea-findings.md`; no code, text or assets from Claude desktop.
- D-13 A received snapshot runs no scripts until a person presses "Run scripts" for that viewing; the choice is not remembered (reversible only toward stricter). From the measurement above.
- D-14 A received snapshot cannot be shared from this machine (reversible).
- D-15 One active link per snapshot; revoke then share is the rotation (reversible).
- D-16 The gallery and Make your own cover this machine only; other machines keep their own snapshots (reversible).
- D-17 The mobile apps list and open no snapshots in this slice, so AC-01 covers the web and desktop apps and any browser on a share link (reversible).
- D-18 A copy made from a received snapshot is an ordinary project file, the same as an `.html` file from a cloned repository; the dialog and the prompt name its source (reversible).

### Open
- none

## Review round 1 (Gemini 4 Neon, `reports/reviews/review-gemini-4-neon-1.md`): what changed

Each finding was checked against `origin/main` `fe852e37e` (`reports/review-1-verification.md`) and the browser claims were measured.

| Finding | Result | Change |
|---|---|---|
| Direct visit to the raw page, `frame-src` too broad, CORS | confirmed | AC-01, AC-05: wrapper only, pinned `frame-src`, `frame-ancestors`, CORS skip |
| WebRTC and DNS-prefetch get past the policy | confirmed by measurement; the proposed fix (delete the constructor) fails | D-13, D-14, the measured table, wording no longer says "no network" |
| No outbound fetch guard exists | confirmed | AC-06 and Approach 8 build one |
| Mobile clients rewrite or drop the policy | confirmed | D-17: mobile opens no snapshots |
| Provenance and scopes unspecified, `ws.ts` missing | confirmed | AC-03, Approach 4 |
| `studio://app/snapshot` dropped by the desktop app | confirmed | Approach 12, T-06 files |
| Make your own leaves AC-01; prompt injection | partly: the framed file view is locked, the top-level one is open | D-18, AC-07 wording and prompt |
| Theme breaks on a share page | wrong: the theme CSS is baked into the stored page | none |
| Local paths leak; wrong resolver; "Add to project" writes nothing | confirmed | AC-02 home-folder replacement, Approach 3 |
| Token, limits, cache header, host lookup | confirmed | AC-04, AC-05 |
| Missing files, staged writes, quota, thumbnails, machine scope | confirmed | task files, AC-02, AC-08, D-16 |
| `rea-findings.md` missing | confirmed | written |
| Slug must be decorative; one link per snapshot | confirmed | AC-05, D-15 |

## Tasks

### T-01 Contracts, snapshot store, service and person-only RPC
- AC: AC-02, AC-03, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/artifactSnapshots.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/artifactSnapshotsRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotStore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotRpc.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/config.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/artifactSnapshots/SnapshotStore.test.ts apps/server/src/artifactSnapshots/SnapshotService.test.ts apps/server/src/artifactSnapshots/SnapshotRpc.test.ts

### T-02 Contained serving for snapshot pages
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/snapshotPolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/snapshotPolicy.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/assets.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/AssetAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/AssetAccess.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/artifactSnapshots/snapshotPolicy.test.ts apps/server/src/assets/AssetAccess.test.ts apps/server/src/http.test.ts

### T-03 Share links: table, token, routes, limits, revoke
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/081_ArtifactSnapshotShares.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/081_ArtifactSnapshotShares.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/additive_migrations.py, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotShares.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotShares.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotShareHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotShareHttp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotRpc.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/artifactSnapshots.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/artifactSnapshotsRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/artifactSnapshots/SnapshotShares.test.ts apps/server/src/artifactSnapshots/SnapshotShareHttp.test.ts apps/server/src/persistence/Migrations/081_ArtifactSnapshotShares.test.ts

### T-04 Guarded fetch and receiving a snapshot from a link
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/network/publicHttpsGet.ts, repositories/anton-abyzov/specwithcode/apps/server/src/network/publicHttpsGet.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/htmlRender/publicProxy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotReceive.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotReceive.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeSources.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/snapshotLink.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/snapshotLink.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/network/publicHttpsGet.test.ts apps/server/src/artifactSnapshots/SnapshotReceive.test.ts packages/shared/src/snapshotLink.test.ts

### T-05 Gallery, contained viewer and Save as snapshot
- AC: AC-01, AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/artifactSnapshots.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/artifactSnapshots.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/gallery.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routeTree.gen.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/SnapshotGallery.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/SnapshotGallery.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/snapshotModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/snapshotModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/SnapshotViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/SnapshotViewer.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/HtmlRenderFrame.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactsLibrary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ArtifactsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/artifactSnapshots/snapshotModel.test.ts apps/web/src/components/artifactSnapshots/SnapshotGallery.test.tsx apps/web/src/components/artifactSnapshots/SnapshotViewer.test.tsx

### T-06 Share, receive, the app link and Make your own in the app
- AC: AC-04, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/SnapshotShareDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/SnapshotShareDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/SnapshotReceiveDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/MakeYourOwnDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/makeYourOwn.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/makeYourOwn.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots/SnapshotGallery.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/DesktopOpenFileCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopOpenFile.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopOpenFile.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/artifactSnapshots/makeYourOwn.test.ts apps/web/src/components/artifactSnapshots/SnapshotShareDialog.test.tsx apps/desktop/src/app/DesktopOpenFile.test.ts

### T-07 Docs and headless evidence
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/docs/user/snapshots-and-share-links.md, repositories/anton-abyzov/specwithcode/docs/README.md, repositories/anton-abyzov/specwithcode/apps/web/tests/artifactSnapshots/shoot.mjs | Test: node repositories/anton-abyzov/specwithcode/apps/web/tests/artifactSnapshots/shoot.mjs
