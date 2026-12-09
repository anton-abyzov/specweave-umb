# Artifact snapshots: hardened viewer, share links, Make your own and a gallery

Status: approved to build (owner, December 9, 2026, through the project coordinator). Share links are approved here; that replaces the "A, none for now" answer to D-04 in increment 1728 (see D-01).

## Problem

The owner, December 9, 2026, after watching Anthropic's "Introducing Explore" and opening it in Claude desktop on M5: "make sure to do reverse engineering ... in order to find how exactly it's implemented locally. Are they using artifacts, like shareable artifacts or whatever? Think hard and get this functionality working with our application."

What Claude does (research report `.specweave/reports/threads/2026-12-09-claude-explore-public-profiles-artifact-51716e-f26c89.md`, clean-room findings `reports/rea-findings.md`): Explore is a gallery listing on the same artifact service that holds every shareable artifact. A card opens the artifact in a sandboxed frame on a separate origin; "Make your own" duplicates its files into a private copy that the viewer's own Claude then edits. Sharing is per artifact, by a key that can be rotated.

What the app has (code at `origin/main` `6a055b194`):

1. **Nothing an agent makes can leave the owner's machines as a page.** The design Share dialog says "Public web links aren't available in this build yet" (`apps/web/src/components/design/editor/ShareDialog.tsx:327`). Signed asset URLs live one hour and cannot be revoked one by one (`apps/server/src/assets/AssetAccess.ts:73`).
2. **A page is not kept.** An `html_render` page is a thread attachment with no database row and is deleted with its thread (`apps/server/src/htmlRender/HtmlRender.ts:642-656`, `apps/server/src/orchestration-v2/ThreadHistoryRetention.ts:656`).
3. **The viewer trusts every page.** Attachment HTML is served with `sandbox allow-scripts allow-forms allow-popups` and no fetch directives (`apps/server/src/http.ts:85`), so a page can call any server, post a form anywhere and navigate its own frame. That is acceptable for the owner's own agent output and wrong for a page someone else wrote. The mobile apps load the same response as the top document.
4. **No "copy and continue" for a page.** Designs can be duplicated (`apps/server/src/design/DesignService.ts:918`); a page cannot be copied to a project with a thread opened on the copy. The only thread starter with a prompt is the design one (`apps/web/src/components/design/useProjectThreadStarter.ts:54`).
5. **The path outward already exists.** Each Connect-linked machine has a public hostname that forwards every path to the local server (`infra/relay/src/environments/ManagedEndpointProvider.ts:674-679`). The relay itself stores no files (D1 only).

## Scope

In:

- A **snapshot**: a frozen, self-contained copy of one artifact, kept by the server outside any thread, with a manifest and a content hash. First kinds: HTML pages (an `html_render` page or a project `.html` file) and sheets (through the existing standalone sheet export).
- An **untrusted viewer mode**: every snapshot, own or received, is served and framed with no network, no forms, no popups and no navigation.
- **Share link**: a person turns one snapshot into a read-only link on the machine's existing public hostname, after a confirmation that names what becomes reachable. List, revoke, delete.
- **Receive**: paste a share link to keep the page as a received snapshot.
- **Make your own**: copy a snapshot's page into a chosen project's artifacts folder and open a thread there with a prompt about the copy.
- **Gallery**: one page listing snapshots, mine and received, with thumbnails and the actions above.
- Docs and headless evidence.

Out (own increments): a hosted store so links work while the machine is off (new service and spend, needs the owner's yes); a curated public gallery on `persi.dev`; profiles, likes, featured items, an organization page; snapshots of whiteboards, documents, forms, designs and Markdown reports; an agent tool that creates snapshots; mobile gallery screens; live (non-frozen) sharing; changing how the owner's own `html_render` pages are served.

## Acceptance Criteria

- [ ] AC-01: A snapshot page is always answered with the untrusted policy, in every mode (framed, top-level, mobile): `sandbox allow-scripts`, `default-src 'none'`, inline script and style only, images, media and fonts from `data:` and `blob:` only, `connect-src 'none'`, `form-action 'none'`, `base-uri 'none'`, `frame-src 'none'`, `worker-src 'none'`. Tests pin the header for the owner's signed URL and for a share link, and pin that the web frame for a snapshot has `sandbox="allow-scripts"` with no `allow-forms`, `allow-popups` or `allow-same-origin` and opens no link the page posts. The policy for the owner's own attachments is unchanged, with a test.
- [ ] AC-02: `snapshots.create` freezes an `html_render` attachment or a project `.html` file (through the existing inlining step) or a `.sheet.json` (through `exportSheetToStandaloneHtml`) into `<app home>/snapshots/<id>/page.html` plus `snapshot.json` (version, id, kind, title, source project, thread and path, byte size, sha256 of the stored bytes, created time, origin `own`, and the count of references the page still makes to the network). It refuses a source over 25 MiB, a path outside the project's roots and a sensitive path. Deleting the source thread leaves the snapshot. `snapshots.list`, `snapshots.read` and `snapshots.delete` work on the store; delete also ends its share links. Reads check the stored bytes against the manifest hash and refuse a mismatch.
- [ ] AC-03: `snapshots.share` creates a link only for a call that comes from a signed-in person's session with the write scope, never from an agent or a tool call, and only when the request names the snapshot's current sha256 (the value the confirmation showed). It stores a row (id, snapshot id, sha256, created, revoked) in a new create-only table (migration 081). The link is `https://<machine's public host>/api/snapshots/<token>/<name>`, where the token is the share id plus an HMAC made with a secret used for nothing else. When the machine has no public host the call says so and creates nothing.
- [ ] AC-04: `GET /api/snapshots/<token>/<name>` answers a small script-free page that names the title, says it was shared from the app, links "Make your own in the app" (`studio://app/snapshot?link=...`) and frames `/api/snapshots/<token>/raw/<name>`, which answers the snapshot bytes under the AC-01 policy. Both send `Referrer-Policy: no-referrer`, `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`, need no session, and answer 404 for a bad signature, an unknown, revoked or deleted share, or a hash mismatch. A wrong token counts with the existing credential-failure limiter; each share is limited to 120 requests a minute. The token never appears in logs or traces (the route is in `SIGNED_URL_ROUTES`). `snapshots.revoke` takes effect on the next request.
- [ ] AC-05: `snapshots.receive` takes a share link, fetches the raw page from the server (https only, the public-address check the server already uses for outbound fetches, no redirects, at most 25 MiB, `text/html` only) and stores it as a snapshot with origin `received`, the host it came from and its sha256. Opening `studio://app/snapshot?link=...` shows the host and asks before anything is fetched. A received snapshot is only ever shown under AC-01, cannot be installed as an app and is not read by project knowledge.
- [ ] AC-06: "Make your own" on any snapshot asks for a project, writes the page to `.specweave/artifacts/<slug>.html` there (a numeric suffix on a name clash, never an overwrite), and opens a new thread in that project with the composer holding a prompt that names the copied file and the snapshot's title. Nothing is sent until the person sends it. The snapshot is unchanged.
- [ ] AC-07: `/gallery` lists snapshots under "Mine" and "Received" with a thumbnail, title, kind, date and, for a received one, the host. Each card offers Open (the untrusted viewer), Make your own, Share or Copy link, Revoke link (with a confirmation) and Delete. A page can be saved as a snapshot from the `html_render` frame's menu and from the Artifacts shelf menu of an `.html` or `.sheet.json` file. The gallery opens from the command palette and from the Artifacts pane. All new text is in the nine catalogs.
- [ ] AC-08: `docs/user/snapshots-and-share-links.md` explains snapshots, what a link exposes, that it works only while this machine is on and linked, revoking, receiving and Make your own. A headless script on a scratch data folder creates a snapshot, shares it, fetches the link without a session, checks the headers and that a page script cannot reach the network, revokes it, checks the 404, and saves screenshots of the gallery and viewer under `reports/`.

## Approach

Three pull requests in `repositories/anton-abyzov/specwithcode`, each reviewed and merged by itself.

**A. Store, untrusted policy, owner-side RPC (T-01, T-02).**

1. `packages/contracts/src/snapshots.ts` and `snapshotsRpc.ts`: `SnapshotManifest`, inputs, `SnapshotError`, the methods `snapshots.create|list|read|delete|copyToProject`. Registered in `rpc.ts`, `clientRpcPermissions.ts`, `RpcAuthorization.ts` and `RpcInstrumentation.ts`.
2. `apps/server/src/snapshots/SnapshotStore.ts`: the folder store under the app home, atomic writes (temporary file, sync, rename), the hash check on read, delete.
3. `apps/server/src/snapshots/SnapshotService.ts` and `SnapshotRpc.ts`: create from an attachment (reusing `HtmlRender` preparation), from a project file (through the path resolver from 1728) and from a sheet; count remaining network references; copy to a project through the same write path "Add to project" uses.
4. `apps/server/src/assets/HtmlFilePreview.ts`: `HTML_UNTRUSTED_POLICY`. `AssetAccess.ts`: a `snapshot` claim that marks the asset untrusted; `http.ts` answers it with the untrusted policy in every mode.

**B. Share links and receiving (T-03, T-04).**

5. Migration `081_ArtifactSnapshotShares.ts` (create-only).
6. `apps/server/src/snapshots/SnapshotShares.ts`: token mint and check with its own secret, the row lookup, revoke, the per-share limiter. `SnapshotShareHttp.ts`: the two routes and the script-free page. `http.ts`: one registration line each and `SIGNED_URL_ROUTES`.
7. `snapshots.share|revoke|shares|receive` RPCs. Share refuses agent and tool callers the way `ModApprovalGate` does. Receive uses the server's existing outbound fetch guard.
8. `apps/server/src/project/knowledge/knowledgeSources.ts`: nothing under the snapshot store is a source (a test pins it).

**C. Web (T-05, T-06, T-07).**

9. `packages/client-runtime/src/state/snapshots.ts`, `apps/web/src/studio/snapshots.ts`.
10. `apps/web/src/routes/gallery.tsx`, `apps/web/src/components/snapshots/` (gallery, card, viewer, share dialog, receive dialog, make-your-own dialog), `BrowserDocumentFrame.tsx` (an `untrusted` frame variant), the two "Save as snapshot" entries, the command palette entry, `studio://app/snapshot` handling, i18n.
11. Docs and `apps/web/tests/snapshots/shoot.mjs`.

Rejected:

- **Storing snapshots in the relay.** It has no file store; adding one is a new hosted service and spend.
- **Reusing asset tokens for links.** One hour, bound to a device, no single-link revoke.
- **Serving the live artifact.** A link would follow later edits the owner never approved; the hash-pinned copy cannot.
- **Reusing the locked file policy.** It stops the page's own scripts, and a snapshot is an interactive page.
- **Keeping snapshots in the project folder.** The shelf scan, project knowledge and git would pick up pages from strangers.
- **Auto-sending the Make your own prompt.** A received page is untrusted text; the person reads the prompt first.

Risks: the link advertises the machine's login hostname (the snapshot routes share nothing with sign-in, and bad tokens hit the limiter); visitors use the owner's uplink (25 MiB cap, per-share limit); a page that depended on the network renders partly (the manifest counts those references and the dialog says so); a link dies when the Mac sleeps (stated in the dialog and docs).

## Decisions

### Asked
- D-01 Share links to people outside the owner's machines → **yes** (owner, December 9, 2026, relayed by the coordinator: "Anton asked to get this working, so treat that as his go-ahead for shareable links too; it replaces his 'none for now' answer in 1728"). Limits he set: nothing goes public without a per-item approval; no new hosted service or spend without asking.

### Defaulted (change any before sw-do)
- D-02 Links are served by the owner's machine through its existing public hostname; they work only while it is on and linked (reversible; a hosted store is its own increment and needs the owner's yes).
- D-03 The per-item approval is a confirmation by a signed-in person in the app; an agent can never create or re-enable a link (reversible only toward stricter).
- D-04 A snapshot is frozen and hash-pinned; changing the artifact needs a new snapshot and a new approval (reversible).
- D-05 Snapshots live in the app home, not in the project (reversible).
- D-06 First kinds are HTML pages and sheets (reversible; others follow).
- D-07 Every snapshot, including the owner's own, is shown under the untrusted policy, so what the owner previews is what a visitor gets (reversible).
- D-08 No machine-wide switch for links in this slice; revoke and delete are per item (reversible).
- D-09 Links have no expiry by default (reversible).
- D-10 Three pull requests, A then B then C (reversible).
- D-11 Reviews by Gemini 4 Neon on the Review track, no GPT reviewer (owner's standing rule).
- D-12 Clean room: built from the behaviour notes in `reports/rea-findings.md`; no code, text or assets from Claude desktop.

### Open
- none

## Tasks

### T-01 Contracts, snapshot store and service
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/snapshots.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/snapshotsRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotStore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/snapshots/SnapshotStore.test.ts apps/server/src/snapshots/SnapshotService.test.ts

### T-02 Untrusted policy for snapshot pages
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/assets/HtmlFilePreview.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/HtmlFilePreview.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/AssetAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/assets/AssetAccess.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/assets/HtmlFilePreview.test.ts apps/server/src/assets/AssetAccess.test.ts apps/server/src/http.test.ts

### T-03 Share links: table, token, routes, revoke
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/081_ArtifactSnapshotShares.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/081_ArtifactSnapshotShares.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotShares.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotShares.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotShareHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotShareHttp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/snapshots.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/snapshotsRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/snapshots/SnapshotShares.test.ts apps/server/src/snapshots/SnapshotShareHttp.test.ts apps/server/src/persistence/Migrations/081_ArtifactSnapshotShares.test.ts

### T-04 Receive a snapshot from a link
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotReceive.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotReceive.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/snapshots/SnapshotRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeSources.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/knowledge/knowledgeSources.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/snapshotLink.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/snapshotLink.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/snapshots/SnapshotReceive.test.ts packages/shared/src/snapshotLink.test.ts

### T-05 Gallery, untrusted viewer and Save as snapshot
- AC: AC-01, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/snapshots.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/snapshots.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/gallery.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routeTree.gen.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/SnapshotGallery.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/SnapshotGallery.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/snapshotModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/snapshotModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/SnapshotViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/BrowserDocumentFrame.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/BrowserDocumentFrame.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/HtmlRenderFrame.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/snapshots/snapshotModel.test.ts apps/web/src/components/snapshots/SnapshotGallery.test.tsx apps/web/src/components/files/BrowserDocumentFrame.test.tsx

### T-06 Share, receive and Make your own in the app
- AC: AC-03, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/SnapshotShareDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/SnapshotShareDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/SnapshotReceiveDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/MakeYourOwnDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/makeYourOwn.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/makeYourOwn.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/snapshots/SnapshotGallery.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/snapshots/makeYourOwn.test.ts apps/web/src/components/snapshots/SnapshotShareDialog.test.tsx

### T-07 Docs and headless evidence
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/docs/user/snapshots-and-share-links.md, repositories/anton-abyzov/specwithcode/docs/README.md, repositories/anton-abyzov/specwithcode/apps/web/tests/snapshots/shoot.mjs | Test: node repositories/anton-abyzov/specwithcode/apps/web/tests/snapshots/shoot.mjs
