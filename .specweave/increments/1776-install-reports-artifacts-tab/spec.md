# Install reports from the Artifacts tab

## Problem

The owner, December 10, 2026 on M5: "It seems like we are no longer able to install an artifact as the desktop application on Mac, Windows, or Linux. ... For the reports, I believe we should be able to do it, right?"

Install as app (1475) was only ever built on the report card inside a thread (`apps/web/src/components/chat/HtmlRenderFrame.tsx:191`, `:399`; 1475 AC-07). The project Artifacts tab, where the owner looked, cannot install anything:

1. `html_render` reports are not listed there at all. The tab learns of thread work from per-device snapshots that skip attachment pages (`apps/web/src/components/chat/useArtifactShelfState.ts:252-253`), and a snapshot is only written while that thread's own artifact list is open (`apps/web/src/components/chat/ThreadArtifacts.tsx:353-355`).
2. The row menu (`apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx` `ArtifactMenu`) offers Open, Pin and Copy path, with no install item.
3. An `.html` file report has no `attachmentId`, which the installer requires (`packages/contracts/src/artifactApps.ts`).

## Scope

In (slice 1): the project's Library read lists the `html_render` reports its threads published on that machine; the Artifacts tab shows them under Pages; their menu offers Install as app in the desktop app; Open shows the report beside its thread.

In (slice 2, planned after slice 1 merges): Install as app for an `.html` file report, keeping 1475 AC-03 (a launcher carries only an install id) and settling how installed-page grants apply to a file another process can rewrite (D-03).

Out: whiteboards, sheets, forms, designs and slides (they open in the app's own editors; 1475 Out); web and phone clients; agents installing pages; 1747 snapshots and share links.

## Acceptance Criteria

- [ ] AC-01: The project Library snapshot carries an optional `reports` list: completed `html_render` pages from the project's live threads on that machine, one per thread and title (the newest), newest first, capped, each with thread id, attachment id, title and time, and only when the page file is present in that machine's attachment store. Older clients ignore the field; older servers omit it.
- [ ] AC-02: The Artifacts tab lists each report as a Page with its thread, using the newest version; an attachment id that is not that thread's page id (`isThreadPageId`) or a thread not in the project is dropped. A report already installed as an app shows once, as the app.
- [ ] AC-03: In the desktop app a report row's menu offers Install as app; it calls the same `installArtifactApp` as the report card and says the result in the same toasts. A browser, a phone, or a row that is not a report shows no install item. Whiteboards and sheets never show it.
- [ ] AC-04: Open on a report row opens its thread with the report pinned in the side panel.
- [ ] AC-05 (slice 2): An `.html` file report can be installed as an app on Mac, Windows and Linux; the launcher still carries only an install id (1475 AC-03).

## Approach

Slice 1:

- Server: a new `apps/server/src/project/ProjectReports.ts` with one query over the projection tables for the project's completed `html_render` items (newest first, `LIMIT`), parsed with `htmlRenderFromToolItem`, deduplicated per thread and title, and filtered to pages present in the attachment store. `ProjectWorkspaceService.readLibrary` adds it to the snapshot (not `readProjectLibrary`, which knowledge sources also call). `ProjectionStore.ts` is over 1,500 lines and is not touched.
- Contract: optional `reports` on `ProjectLibrarySnapshot` (`packages/contracts/src/projectLibrary.ts`).
- Web: `projectArtifacts.ts` maps reports to `page` artifacts with a `report` field and drops the ones an installed app already covers; `ArtifactMenu` gains Install as app for a report when the bridge has `installArtifactApp`, reusing `announceInstallResult`; `useArtifactOpener` opens a report through `openPage` and the thread.

Rejected: carrying attachment pages in the per-device thread snapshot. It lists only threads whose artifact list was opened on this device (50 threads, 60 entries), so most reports would stay missing.

Slice 2 is designed after slice 1 merges; see D-03.

## Decisions

### Asked
- D-01: Plan this increment, attachment reports first, file reports second → yes (owner through the project coordinator, December 10, 2026).
### Defaulted (change any before sw-do)
- D-02: A report and its installed app show as one row, the app → default (reversible).
### Open
- D-03 (slice 2): A file report can be rewritten by any process on the machine; an installed page can hold grants and powers. Whether a file report installs with grants off, or pins a copy at install time, is settled with the coordinator before slice 2 is built.

## Tasks

### T-01 Server lists a project's html_render reports in the Library snapshot
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectReports.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectReports.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectWorkspaceService.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/projectLibrary.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectReports.test.ts

### T-02 Artifacts tab lists reports and installs them
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactShelf.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/useArtifactOpener.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectArtifacts.test.ts src/components/studio/shell/ProjectArtifactShelf.test.tsx

### T-03 Before and after evidence
- AC: AC-03 | Files: .specweave/increments/1776-install-reports-artifacts-tab/reports/ | Test: headless screenshots of the report row menu before and after, saved under reports/

### T-04 Install a file report as an app (slice 2)
- AC: AC-05 | Files: to be set when D-03 is settled | Test: to be set when D-03 is settled
