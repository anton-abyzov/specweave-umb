# Share bundles: multi-file artifact sharing with offline export, large handoff, links, expiry, revocation and audit

Status: planned. Architecture first; no app code until the design review passes.

## Problem

The owner, December 17, 2026, through the project coordinator: implement proper sharing "as a large, carefully designed feature with a complex model". Trigger: Persi 1.3.2 cannot share a 258 MB course folder (a 99.5 MB starter pack inside it) with another person. The real course is never read, copied or shared by this work; every test uses synthetic fixtures.

What exists (app `origin/main` `fdfa89bfd7`, facts with path and line in `reports/code-map.md`):

1. **One page at a time, 25 MiB, no way out.** 1747 shipped a snapshot store, a contained viewer and person-only calls (PR 1598). A snapshot is one `page.html`; kinds are `page` and `sheet`; the whole store is capped at 2 GiB. Its share links and receive (T-03, T-04) are built and reviewed but sit unmerged on a scratch branch, and nothing in the web app calls any of it.
2. **A folder cannot be a snapshot.** The page freeze flattens one page into one file. A course is a tree: pages that link each other with relative paths, quiz scripts and JSON, PDFs, MP4 video.
3. **The contained policy blocks what a tree needs.** It allows images and media from `data:` and `blob:` only and no scripts by URL, so relative files do not load.
4. **Nothing streams.** Snapshot reads return one buffer and re-hash it on every request. The only zip writer builds the archive in memory. Range requests work for audio and video only.
5. **The pieces for a safe selection exist but are aimed at machine-to-machine copies.** The folder scan, classes, per-file SHA-256 and capture (increment 1758) and the name and content checks for secrets are exported. They skip checks on tracked files, stop at 2,000 files, and select `.git` by default.
6. **No person outside the owner's account exists.** Named-account sharing is specified in 1785 (planned), whole-project packages in 1749 (planned), Markdown reports in 1784 (planned).
7. **No hosted store.** The relay has a database, queues and tunnels, no object storage. Earlier decisions (1747 D-02, 1749 D-10, 1784 D-01, 1785 D-06) keep it that way until the owner approves spend.

## Measured: a file tree in a sandboxed frame

Headless Chrome 159, December 17, 2026, script and results in `reports/sandbox-probe/`. Every file is served under one token path, with `sandbox allow-scripts` in the response policy, inside a script-free wrapper whose `frame-src` is that path.

| Behaviour | Result |
|---|---|
| Relative styles, images, scripts by URL, video source | load |
| Link from one page to another in the tree | works |
| Navigating to the app or to another site | blocked by the wrapper |
| `fetch` of a file in the tree, and script modules | work only when the file answers `Access-Control-Allow-Origin: null` |
| Policy written with `'self'` | a script's request **reached the app's own API** (unreadable, no cookie, but sent) |
| Policy written with the bundle's path | app API and other bundles unreachable |
| `localStorage`, cookies | unavailable (opaque origin) |
| First frame request | carries the viewer's app cookie to the bundle route |

Consequences: the policy names the bundle path, never `'self'`; bundle files answer `Access-Control-Allow-Origin: null` and nothing else on the server does; the bundle route ignores cookies; quiz progress is not saved between visits and the docs say so. The limits measured in 1747 still hold: WebRTC and link hints can signal out, so pages from other people run no scripts until a person turns them on.

## Model

Four nouns. Everything else is a view of them.

| Noun | What it is | Lives |
|---|---|---|
| **Selection** | What the owner picked: one file, several, or a folder, in one project | in the dialog only |
| **Bundle** | A frozen copy of the selection: files stored by SHA-256, a manifest listing every path, size, hash and type, the exclusions applied, the scan result, an optional start page. Never changes. | `<state dir>/share-bundles/` |
| **Grant** | One way out for one bundle: a channel, who it is for, `view` or `copy`, an expiry, a revoked time | database row |
| **Event** | One line of the audit log: made, granted, opened, downloaded, refused, revoked, expired, deleted | database row, append-only |

Channels of a grant:

| Channel | Reaches | Works when the owner's machine is off | Built here |
|---|---|---|---|
| `file` | anyone handed the zip | yes | yes |
| `private-link` | whoever has the link **and** the passcode | no | yes, off by default |
| `public-link` | anyone with the link | no | yes, off by default, separate confirmation |
| `account` | one named Persi account | no (1785 D-06) | seam only; delivery is 1785's |

`view` means the bundle can be opened in the viewer. `copy` adds downloading the zip and "Add to project" in the recipient's app. `view` is a viewer restriction, not copy prevention: anything shown can be saved by the person looking at it. The dialog and docs say this.

A new version of the same content is a new bundle with `replaces: <bundle id>`; a grant can be moved to it by the owner with a fresh preview and confirmation. Nothing updates silently.

## Scope

In:

- **Preview and exclusion.** "Share…" on a file, a multi-selection or a folder in the Artifacts tab and Library opens a dialog listing the exact files that would leave, with sizes, a total, what was left out and why, and what the scan flagged. Nothing is frozen before the owner confirms that list.
- **Bundle store.** Content-addressed, streaming, verified once at freeze, own quota.
- **Kinds.** Any regular file travels as its original bytes. In addition, per kind: sheets get a script-free view page; whiteboards keep the editable `.excalidraw` and get PNG and SVG exports drawn in the owner's window; forms travel without their responses sheet; `html_render` pages are frozen through the 1747 page freeze; HTML trees keep their paths unchanged. Word documents, PDFs, MP4 and Markdown travel as they are. A start page is generated when the selection has no `index.html`.
- **Clean offline zip.** A streamed zip holding exactly the previewed files at their relative paths plus one manifest file. It opens with any unzip tool and needs no app.
- **Import.** "Import shared bundle…" in another person's app takes that zip, verifies it and keeps it as a received bundle. "Add to project" copies it into a folder she picks.
- **Viewer.** One contained viewer for own and received bundles, in the app and on a link: file list, pages, images, video with seeking, PDFs.
- **Links.** Private (passcode) and public links served by the owner's machine, with expiry, revoke, per-grant limits and view or copy. Off until turned on in Settings.
- **Sharing list and audit.** Every bundle, its grants and its events in one place; revoke and delete there.
- **Large handoff.** A 300 MB synthetic bundle goes end to end by zip and by link with flat memory, resumable download and a verified result.
- Docs, headless evidence on synthetic fixtures.

Out (named owners):

- Delivery to a named Persi account, the people list and the invite ceremony: **1785**. This increment exposes `account` as a channel value and the calls 1785 needs; it adds no principal, no invite and no auth change.
- Whole-project packages with memory, goal and instructions: **1749**.
- A rendered, script-free page for a Markdown report: **1784**. Here a report travels as its `.md` file.
- Hosted storage so links and account shares work while the machine is off: its own increment, new spend, needs the owner's yes.
- Live or two-way shared folders, comments, co-editing, changes sent back.
- Sharing by agents, command-line sessions or other machines' keys. Personal assistant projects.
- A discovery gallery, profiles, featured items.
- Mobile apps: they list and open no bundles.
- Installing a received bundle as an app.
- Scanning inside compressed streams (PDF text, video metadata), and personal-data detection beyond the patterns listed in AC-03.
- Reading, copying or sharing the real course folder.

## Acceptance Criteria

Selection, preview, scan

- [ ] AC-01: `shareBundles.preview` takes a project and a selection (relative paths of files or folders) and returns, without writing anything: every file that would be included (relative path, size, type), the total size and count, every excluded path with one reason, and every flagged file with its finding kind. It never follows a link out of the selection: a link whose target is inside is listed as its target's content, one pointing outside is excluded with reason `link-outside`. It refuses a path outside the project, a personal assistant project, more than 20,000 files or 4 GiB, and a file that changes while being read.
- [ ] AC-02: Excluded by default, each with its reason shown: `.git` and other version-control folders; `.specweave`, `.claude`, `.codex`, `.cursor`, `.vscode`, `.idea`; `node_modules` and the rebuildable class (`build`, `dist`, `out`, `bin`, caches) unless the owner picked that folder itself; `.DS_Store`, `Thumbs.db`, editor swap files; names containing `evidence`, `scratch` or `source-notes` as a folder; every path the sensitive-path guard denies or the secret-name checks match (`.env*`, keys, credential files, `.mcp.json`, `.claude/settings.local.json`); a form's responses sheet. The owner can add any excluded non-secret path back by name and remove any included path; a secret-named path can never be added.
- [ ] AC-03: The content scan reads every included file regardless of Git class: the first 256 KiB of each file up to 64 MiB of reading in total, for the server's existing token patterns plus private-key headers, and for this machine's home folder path and user name. Text files with a home path are listed as "names your home folder". A file with a token finding is excluded and listed; the owner can include it only by typing its name. A file not read because of the budget is listed as "not checked", never as clean. The dialog's wording is "checked", with the counts of files checked and not checked.
- [ ] AC-04: `shareBundles.freeze` takes the exact preview the owner confirmed (its digest) and fails if the files no longer match it. It stores each file once under its SHA-256, streaming, and a manifest: version, bundle id, title, created time, source project and selection, entries (path, size, sha256, type, role `original|view|export|index`), exclusions and scan summary as counts, optional start page, `replaces`, origin `own`, and a root hash over the sorted entries. The folder is staged and renamed into place. The store has its own quota (default 20 GiB and 500 bundles) and refuses beyond it. Deleting a bundle revokes its grants first. Unreferenced blobs are removed by a sweep at start.
- [ ] AC-05: Entry paths are stored normalised: forward slashes, no empty, `.` or `..` segment, no leading slash, no drive letter, no control characters, at most 512 bytes; two entries that differ only by letter case or Unicode form are refused at freeze so the zip unpacks the same on every system.

Kinds

- [ ] AC-06: For a `.sheet.json` the bundle holds the original and a script-free view page (`role: view`). For an `.excalidraw` it holds the original and, when the owner's window supplied them at share time, a PNG and an SVG (`role: export`); the SVG is stored only after the server strips it to shapes, text and embedded images, with no script, foreign object, event handler or external reference. For a `.form.json` it holds the form and never the responses sheet. An `html_render` page is frozen through the 1747 page freeze. Home-folder paths are replaced in text entries the freeze generates (view pages, index, frozen pages), never in the owner's original files, which are only flagged (AC-03).
- [ ] AC-07: When the selection has no `index.html` at its top, the freeze adds a generated, script-free `index.html` (`role: index`) listing every entry by folder with its size and a relative link, titled with the bundle title. An existing `index.html` is never replaced.

Zip and import

- [ ] AC-08: `shareBundles.exportZip` streams a zip to a path the owner picks through the save dialog: every entry at its relative path under one top folder named from the title, plus `persi-share.json` (the manifest with a signature made by a per-machine Ed25519 key used for nothing else, and that key's public part). No other file is added. Entries are stored without compression, with ZIP64 when needed; memory use stays flat while writing a 300 MB bundle (peak resident growth under 64 MiB in the test). The write goes to a temporary name and is renamed when the archive's own read-back check passes. An event `exported` is recorded with the grant.
- [ ] AC-09: `shareBundles.importZip` takes a zip path from a person's file dialog. It refuses: an archive over 4 GiB or 20,000 entries; an entry that is a link, a device or encrypted; a path that fails AC-05 or leaves the top folder; an expanded size over the declared total or over 4 GiB; a compression ratio over 200 on any entry; a missing or malformed manifest; any file whose SHA-256 differs from its manifest entry; a file not in the manifest; a signature that does not verify against the key in the manifest. On success it stores a bundle with origin `received`, the signer's key fingerprint and the import time. The fingerprint is shown as "from key ABCD-EFGH…" and is described as identifying the sending machine only when the recipient has compared it with the sender; it proves nothing about who that is.
- [ ] AC-10: "Add to project" on any bundle asks for a project on this machine and a new folder name under it, and writes every entry create-only (exclusive create, no following of links, real path kept under the project, numeric suffix on a clash, never an overwrite), streaming. For a received bundle the dialog first says the files come from another person and become ordinary project files, and names any entry types that can run (HTML, scripts). A grant with `view` only never offers it, in the app or on a link.

Viewer

- [ ] AC-11: A bundle is shown only as: a script-free wrapper (title, file list grouped by folder, the frame) and an inner frame on `<prefix>/f/<path>`. The wrapper's policy is `default-src 'none'; style-src 'unsafe-inline'; frame-src <prefix>/f/; frame-ancestors` (`'self'` in the app, `'none'` on a link) `; base-uri 'none'; form-action 'none'`. Every bundle file answers `sandbox allow-scripts` (or `sandbox` with scripts off) and a policy whose every source is `<prefix>/f/` plus `data:` and `blob:` for images, media and fonts, inline script and style allowed, `connect-src <prefix>/f/`, `form-action 'none'`, `base-uri 'none'`, `frame-src 'none'`, `worker-src 'none'`, `object-src 'none'`; plus `Access-Control-Allow-Origin: null`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Cache-Control: private, no-store, no-transform`, `X-Robots-Tag: noindex, nofollow`. The type comes from a fixed table by extension; an unknown extension is `application/octet-stream` with `Content-Disposition: attachment`. HTML is answered only to a frame load (`Sec-Fetch-Dest: iframe`); any other request for an HTML entry gets the wrapper. The route reads no cookie and no session. Tests pin each header, the type table, and that the app's own asset and attachment policies are unchanged.
- [ ] AC-12: Own bundles run scripts. A received bundle runs none until a person presses "Run scripts" for that viewing; the choice is not remembered. With scripts off, script files answer 403.
- [ ] AC-13: MP4, WebM, MP3, PDF and the zip answer byte ranges (206, `Accept-Ranges`, correct `Content-Range`, 416 beyond the end), streamed from the blob with no full read. A PDF is shown in the viewer only if a headless check during T-06 proves the browser renders it inside the sandboxed frame with the AC-11 headers; otherwise the file list offers it as a download (`copy`) or says "PDF: download not allowed for this link" (`view`). The result of that check is recorded in `reports/`.

Links

- [ ] AC-14: Links exist only when Settings > Integrations > Sharing > "Web links" is on (default off) and the machine is linked to Connect. `shareBundles.grant` with channel `private-link` or `public-link` needs: an own bundle (never a received one), the bundle's root hash as the owner saw it, a permission, and an expiry of 1 hour to 90 days (default 7 days; no "never"). `public-link` additionally needs the owner to type the bundle title in the confirmation, and the dialog states that anyone with the link can open it without a passcode. A private link gets a passcode the app generates (six words) and shows once; only a salted slow hash is stored.
- [ ] AC-15: The link is `https://<Connect host>/s/<token>/`, the token being a 128-bit random grant id plus an HMAC-SHA256 over grant id, bundle id and root hash, made with a stored secret used for nothing else, compared in constant time. Every request re-reads the grant row: unknown, revoked, expired, deleted bundle or hash mismatch all answer the same 404 page. A private link first answers a script-free passcode form; a correct passcode sets nothing in the browser but redirects to a path carrying a second, 12-hour HMAC bound to that grant, and five wrong passcodes lock the grant for 15 minutes. Wrong tokens count with a limiter kept for share routes. Per grant: 120 requests a minute and a byte budget per day (default 5 GiB) beyond which it answers 429; per server: 8 concurrent file streams from links. The token never appears in logs or traces, the routes skip the browser CORS layer, and handlers log no URL.
- [ ] AC-16: With `view`, the link serves the viewer and inline files only: no zip, no `Content-Disposition: attachment`, no "Add to project" link. With `copy`, the wrapper adds "Download zip" (the AC-08 archive, streamed with ranges, resumable) and "Open in Persi" (`studio://app/share?link=…`). `revoke` takes effect on the next request, including a transfer in flight at its next chunk. Expiry is enforced on every request from the row; a sweeper only records the `expired` event and tidies.
- [ ] AC-17: `shareBundles.receiveLink` (a person pastes a copy link, or opens `studio://app/share`) shows the host and asks before anything is fetched, then downloads the zip with the guarded fetch from 1747 T-04 (https, public address pinned, no redirects), resumes after a dropped connection from the last verified byte, and runs the same checks as AC-09.

Person-only, audit, list

- [ ] AC-18: `preview` and reads need `filesystem:read`. `freeze`, `delete`, `exportZip`, `importZip`, `addToProject`, `receiveLink` need `filesystem:write`. `grant`, `revoke`, `moveGrant` and the Web links setting need `settings:write`. Every one of these except pure reads succeeds only when the caller's answer provenance is `person`, checked on each call; an agent, a command-line session, another machine's key and a system caller are refused, with a test for each. No MCP tool is added.
- [ ] AC-19: Every change and every access writes one event (grant id or none, bundle id, kind, time, and for link access: a keyed hash of the address truncated to 64 bits, the path class `viewer|file|zip`, bytes sent, outcome). Opens are coalesced to one event per grant, address hash and hour. Events are never updated or deleted except with their bundle after 90 days, are capped at 100,000 rows with the oldest access events dropped first, and hold no token, passcode, full address or file content. Tables are new and create-only (migration number taken from `origin/main` at merge time).
- [ ] AC-20: Settings > Integrations > Sharing lists bundles (mine, received) with size, date, source project and their grants (channel, permission, expiry, state, last opened, opens, bytes), and the event log filtered by bundle or grant. Revoke and Delete ask for confirmation. The share dialog offers the channels in the order: Save as zip, Private link, Public link, "Share with a person" (shown as unavailable until 1785 ships). All new text is in the nine catalogs.

Proof

- [ ] AC-21: A fixture generator (seeded, no real content) makes `course-small` (12 files) and `course-large` (300 MB: 40 pages with `../` links, a quiz with script, module and JSON, 3 PDFs, 4 MP4 files, a sheet, a form with responses, a whiteboard, a planted `.env`, a planted token inside a tracked text file, a link pointing outside, a `build/` folder and `.git`). A headless run on a scratch data folder with two isolated server homes (owner and recipient) proves, with saved screenshots and logs under `reports/`:
  - preview lists exactly the expected inclusions, exclusions and findings; the planted secrets are absent from the bundle, the zip and every served path;
  - zip: unpacked with the system `unzip`, every relative link resolves (a link checker walks all pages; zero broken), hashes match the manifest;
  - import on the recipient home, then "Add to project": same tree, same hashes;
  - link: page-to-page links, quiz fetch and module, video seek (range) and PDF behaviour work in the viewer; requests from the page to a local sink, to the app API and to a second bundle arrive zero times;
  - isolation: a token for bundle A never serves bundle B; a view grant never serves the zip; a received bundle cannot be granted; a tampered zip, a zip-slip entry and a zip bomb are refused;
  - revocation and expiry: 404 on the next request, an in-flight zip download stops, the events are in the log;
  - memory stays flat during the 300 MB export and download.
- [ ] AC-22: `docs/user/sharing.md` explains selection and preview, what is left out and why, what "checked" means, zip, links and their limits (machine on and linked, uplink, no saved quiz progress), view versus copy and what it cannot prevent, passcodes, expiry, revoke (what it cannot recall), the audit log, importing, Run scripts, and that sharing with a named person comes with 1785.

## Approach

Module name `shareBundles` everywhere (`apps/server/src/shareBundles/`, `packages/contracts/src/shareBundles*.ts`, RPC `shareBundles.<op>`). New logic in new files under 1,500 lines; edits to `rpc.ts`, `ws.ts`, `server.ts`, `http.ts` are registration lines.

Five pull requests in `repositories/anton-abyzov/specwithcode` (`anton-abyzov/persi`), in order, each reviewed and merged alone. A to C add no reachable public surface.

**A. Selection, scan, store (T-01, T-02).** `Selection.ts` builds on the 1758 scan (`scanFolder` with `expandRebuildable`, `hashFile`) and adds per-path selection, the exclusion table, link resolution and the content scan over every file (`readFileHead`, `tokenKindInHead`, `SensitivePathGuard`). `BundleStore.ts` follows the snapshot store's staging, rename, sweep and semaphore, with blobs by hash and streaming writes; it verifies at freeze and never on read. `BundleRpc.ts` reuses a `requirePerson` lifted out of `artifactSnapshots/SnapshotRpc.ts` into `auth/requirePerson.ts`.

**B. Kinds, zip, import (T-03, T-04).** `kinds.ts` is a registry: extension to extra entries. `ZipWriter.ts` is a small streaming STORE and ZIP64 writer (no new dependency; the in-memory `zipFiles` is not used). `ZipImport.ts` reads through the existing `openZipArchive` and `normalizeZipPath` and adds the AC-09 checks. `BundleSigning.ts` holds the Ed25519 key through `ServerSecretStore`. `addToProject` uses its own create-only streaming writer modelled on the snapshot copy.

**C. Viewer in the app (T-05, T-06).** `bundlePolicy.ts` (policies, type table, wrapper with file list) and `BundleViewHttp.ts`: a signed, short-lived in-app prefix like the snapshot view route, files resolved only through the manifest, streamed with `openMediaFile` and a range reader that covers every ranged type. The PDF check of AC-13 runs here.

**D. Links, expiry, revoke, audit (T-07, T-08).** Migration (create-only) for `share_grants` and `share_events`; `Grants.ts`, `ShareEvents.ts`, `ShareLinkHttp.ts` on `/s/*`, limits, the setting, the sweeper. The 1747 guarded fetch (`network/publicHttpsGet.ts`, built and reviewed on the unmerged branch) is brought in with its tests for `receiveLink`. This is the pull request that opens a public route: it does not merge before the owner's answer to D-01.

**E. Web, docs, proof (T-09 to T-12).** Client state, the share dialog (preview, exclusions, findings, channels), the viewer page, Settings > Integrations > Sharing, the import and add-to-project dialogs, `studio://app/share`, phrases, docs, the fixture generator and the headless run.

How this fits the other increments:

- **1747.** Its merged store and viewer stay as they are. Its remaining tasks are not built a second way: single pages are shared as a one-entry bundle here, so 1747 T-03, T-05, T-06 and T-07 are superseded by this increment and T-04's guarded fetch moves into D. The branch `1747-snapshot-links` is kept, not merged and not deleted (D-06).
- **1785.** It delivers a share to a named account. It reads bundles through `BundleStore` and records an `account` grant; this increment adds the channel value and nothing else.
- **1749.** A project package is a different payload with a trust step for hooks and settings; it may reuse `ZipWriter`, `Selection` and the scan.
- **1784.** It adds a rendered page for a report as one more entry in the kinds registry.

Rejected:

- **One self-contained HTML file per course.** Video and PDFs cannot be inlined at this size, and the recipient loses the files.
- **A second hostname per bundle for isolation.** The relay gives each machine one hostname; more would be a relay change. The opaque-origin sandbox with a path-pinned policy measured clean.
- **`'self'` in the policy.** Measured: requests reach the app's API.
- **Compressing the zip.** Video and PDFs do not shrink; STORE keeps the writer small and ranges exact.
- **Remembering a passcode in a cookie.** The bundle route must ignore cookies (the app's cookie reaches it).
- **Reusing asset tokens or fleet invites.** One hour and device-bound; whole-machine scopes.
- **A hosted copy by default.** New spend and a new place the files live; the owner decides (D-02).
- **Stripping secrets out of files.** A pattern match is a flag for the owner, not a cleaner.

Risks: a link exposes the machine's Connect hostname and uses the owner's uplink (limits in AC-15; throughput through the tunnel for 258 MB is unmeasured and can only be measured on a live linked machine, which this increment does not touch without the owner's go-ahead); "checked" is not "clean" (compressed streams hide text); `view` cannot stop a screenshot or a saved page; an own page with scripts can still signal out; revoke cannot recall a copy; the unzipped course runs with full browser rights on the recipient's disk, as any downloaded website does, and the docs say so.

## Decisions

### Asked
- D-01 Web links for bundles, served by the owner's machine on its Connect hostname, off by default behind a setting → **open, asked December 17, 2026**. 1747 D-01 (owner, December 9, 2026) approved revocable links for single pages with "nothing goes public without a per-item approval". A multi-file public route with passcodes is a wider surface, and the coordinator's brief says no auth change without approval. Pull requests A, B, C and E's zip path do not depend on it.

### Defaulted (change any before sw-do)
- D-02 No hosted storage; links and account delivery need the owner's machine on (reversible; hosted encrypted storage is its own increment and needs the owner's yes for spend).
- D-03 The zip is plain and unencrypted, so it opens anywhere; protecting it in transit is the owner's choice of channel (reversible: a passphrase-encrypted export can be added).
- D-04 Private link means link plus passcode; public link means link alone and needs a typed confirmation (reversible).
- D-05 Every link expires: default 7 days, at most 90 (reversible only toward stricter).
- D-06 1747 T-03, T-05, T-06, T-07 are superseded by this increment; its unmerged branch is kept untouched (reversible: it can still be rebased and merged).
- D-07 A received bundle cannot be granted onward from this machine and runs no scripts by default (1747 D-13, D-14).
- D-08 Secret-named paths can never be included; a content finding can be overridden only by typing the file name (reversible only toward stricter).
- D-09 The signature identifies a machine key, shown as a fingerprint; no claim about a person until 1785 (reversible).
- D-10 Store quota 20 GiB and 500 bundles, bundle limit 4 GiB and 20,000 files, link budget 5 GiB a day per grant (reversible, settings later).
- D-11 Events keep a keyed, truncated address hash, never the address (reversible only toward stricter).
- D-12 Quiz progress is not saved in the viewer (opaque origin); the unzipped copy behaves as the course author wrote it (reversible only with a per-bundle hostname).
- D-13 Reviews on the Review track by Gemini 4 Neon; no GPT reviewer (standing rule).
- D-14 Tests use generated fixtures only; the real course folder is never opened (owner's instruction).

### Open
- D-01 above.

## Tasks

### T-01 Contracts, selection, exclusion and scan
- AC: AC-01, AC-02, AC-03, AC-05, AC-18 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/shareBundles.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/shareBundlesRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/shareBundlePath.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/shareBundlePath.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/Selection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/Selection.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/exclusions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/exclusions.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/contentScan.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/contentScan.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/shareBundles/Selection.test.ts apps/server/src/shareBundles/exclusions.test.ts apps/server/src/shareBundles/contentScan.test.ts packages/shared/src/shareBundlePath.test.ts

### T-02 Bundle store, freeze and person-only RPC
- AC: AC-04, AC-18 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleStore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleService.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleRpc.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/requirePerson.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/config.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/shareBundles/BundleStore.test.ts apps/server/src/shareBundles/BundleService.test.ts apps/server/src/shareBundles/BundleRpc.test.ts

### T-03 Kinds registry and generated index
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/kinds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/kinds.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/svgStrip.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/svgStrip.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/indexPage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/indexPage.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotService.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/shareBundles/kinds.test.ts apps/server/src/shareBundles/svgStrip.test.ts apps/server/src/shareBundles/indexPage.test.ts

### T-04 Streaming zip export, signed manifest, import and add to project
- AC: AC-08, AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ZipWriter.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ZipWriter.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ZipImport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ZipImport.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleSigning.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleSigning.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/addToProject.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/addToProject.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/shareBundles.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/shareBundlesRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/shareBundles/ZipWriter.test.ts apps/server/src/shareBundles/ZipImport.test.ts apps/server/src/shareBundles/BundleSigning.test.ts apps/server/src/shareBundles/addToProject.test.ts

### T-05 Bundle policy, type table and wrapper
- AC: AC-11, AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/bundlePolicy.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/bundlePolicy.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/bundleTypes.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/bundleTypes.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/shareBundles/bundlePolicy.test.ts apps/server/src/shareBundles/bundleTypes.test.ts

### T-06 In-app view route with ranges and the PDF check
- AC: AC-11, AC-12, AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleViewHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleViewHttp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/rangeStream.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/rangeStream.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/shareBundles/BundleViewHttp.test.ts apps/server/src/shareBundles/rangeStream.test.ts apps/server/src/http.test.ts

### T-07 Grants, events and the migration
- AC: AC-14, AC-18, AC-19 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/ShareGrantsAndEvents.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/ShareGrantsAndEvents.test.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/additive_migrations.py, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/Grants.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/Grants.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ShareEvents.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ShareEvents.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/passcode.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/passcode.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/shareBundles.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/shareBundlesRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/shareBundles/Grants.test.ts apps/server/src/shareBundles/ShareEvents.test.ts apps/server/src/shareBundles/passcode.test.ts apps/server/src/persistence/Migrations/ShareGrantsAndEvents.test.ts

### T-08 Link routes, limits, expiry, revoke and receiving from a link
- AC: AC-14, AC-15, AC-16, AC-17 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ShareLinkHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ShareLinkHttp.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/linkLimits.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/linkLimits.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ReceiveLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/ReceiveLink.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/network/publicHttpsGet.ts, repositories/anton-abyzov/specwithcode/apps/server/src/network/publicHttpsGet.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/htmlRender/publicProxy.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/shareLink.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/shareLink.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/BundleRpc.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/shareBundles/ShareLinkHttp.test.ts apps/server/src/shareBundles/linkLimits.test.ts apps/server/src/shareBundles/ReceiveLink.test.ts apps/server/src/network/publicHttpsGet.test.ts packages/shared/src/shareLink.test.ts

### T-09 Share dialog: preview, exclusions, findings, zip
- AC: AC-01, AC-02, AC-03, AC-06, AC-08, AC-20 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/shareBundles.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shareBundles.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/ShareDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/ShareDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/sharePreviewModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/sharePreviewModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/whiteboardExports.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactsLibrary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ArtifactsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/shareBundles/sharePreviewModel.test.ts apps/web/src/components/shareBundles/ShareDialog.test.tsx

### T-10 Viewer, import, add to project and the Sharing list
- AC: AC-09, AC-10, AC-12, AC-14, AC-16, AC-17, AC-20 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/BundleViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/BundleViewer.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/ImportBundleDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/AddToProjectDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/LinkGrantDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/LinkGrantDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/SharingSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/SharingSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/sharingModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/shareBundles/sharingModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/shared.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routeTree.gen.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktop/DesktopOpenFileCoordinator.tsx, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopOpenFile.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/app/DesktopOpenFile.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/shareBundles/sharingModel.test.ts apps/web/src/components/shareBundles/BundleViewer.test.tsx apps/web/src/components/shareBundles/LinkGrantDialog.test.tsx apps/web/src/components/shareBundles/SharingSettings.test.tsx apps/desktop/src/app/DesktopOpenFile.test.ts

### T-11 Synthetic fixtures and the headless end-to-end run
- AC: AC-21 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/shareBundles/courseFixture.testkit.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/shareBundles/run.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/shareBundles/linkCheck.mjs | Test: node repositories/anton-abyzov/specwithcode/apps/web/tests/shareBundles/run.mjs

### T-12 Docs
- AC: AC-22 | Files: repositories/anton-abyzov/specwithcode/docs/user/sharing.md, repositories/anton-abyzov/specwithcode/docs/README.md | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-brand-audit.mjs
