# Artifacts: one place to find work (whiteboards, slides, sheets, docs, forms, apps, designs)

## Problem

The owner asked on November 28, 2026: "where are we with the whiteboard and aligning those artifacts that we have with the design? Because designs are actually a little bit deprecated, just because we could do everything through the artifacts, but we need to make it really sleek and filterable, ideal to find and search through. For example, for slides, presentations, Excel spreadsheets, and some applications that we could install on a machine."

As of v1.0.460, a project's work sat in three places:

- The header's "Designs N" button opened a Designs tab with designs and decks only.
- Library › Artifacts held every other artifact, behind a section switch and a Type dropdown, with search hidden behind an icon.
- Pages installed as apps on this computer (Install as app, 1551) were listed nowhere in the project.

Excel, CSV and Numbers files counted as "Data and code", not as sheets.

## Scope

In:
- an Artifacts tab that replaces the Designs tab and the Library's Artifacts section;
- type chips with counts, a Recent toggle and search that is always visible;
- designs folded in, keeping their row actions;
- installed apps listed and opened;
- old `designs` links and saved tabs mapped to Artifacts.

Out:
- the sidebar's Design row and the `/design` gallery (design systems, Playground) stay;
- installing, removing or renaming apps stays with 1551;
- artifacts of other projects.

## Acceptance Criteria

- [x] AC-01: The project header's "Designs N" button is "Artifacts N", counting every artifact. It opens the panel's Artifacts tab, which replaces the Designs tab in the tab bar.
- [x] AC-02: The Artifacts tab has a search box that is always visible, a Recent toggle and one chip per type present, each with its count: All, Whiteboards, Slides, Sheets, Docs, Forms, Apps, Designs, Pages, Images and video, Links, Data and code. A chip and Recent combine with the search. Clicking the active chip returns to All. A chosen chip stays at 0 so it can be turned off.
- [x] AC-03: Recent means pinned, or changed in the last 7 days.
- [x] AC-04: .xlsx, .xlsm, .xls, .ods, .numbers, .csv and .tsv files count as Sheets. Decks (.pptx and design decks) count as Slides.
- [x] AC-05: Designs are listed in Artifacts under Designs (decks under Slides). Their menu keeps Copy to Playground and Show design file. New offers Design and Slides where the Design studio works.
- [x] AC-06: On the desktop app, pages from this project's threads that are installed as apps are listed under Apps, and Open opens the installed app. A browser lists none.
- [x] AC-07: `?pane=designs` links and a saved Designs tab open Artifacts. The Library tab is Files only.

## Approach

- `projectArtifacts.ts`:
  - an `app` source and an `app` field;
  - `artifactFilterOf` (apps, spreadsheet extensions);
  - `artifactTypeCounts`, `isRecentArtifact` and `filterProjectArtifacts`;
  - search by type label.
- New `useInstalledArtifactApps.ts`: reads the desktop bridge's `listArtifactApps` (read-only) and filters to the project's threads.
- `ProjectArtifactShelf.tsx`: an installed app opens through `installArtifactApp` for the same page, which is 1551's already-installed path (no dialog); `useArtifactNewEntries` is shared; the menu takes extra items.
- New `ArtifactsPane.tsx`: the header button and the tab. `ProjectArtifactsLibrary.tsx` becomes the tab's body with chips.
- `ProjectDesignsPane.tsx` and its test are removed. `LibraryPane.tsx` loses its section switch.
- `projectPaneModel.ts`: `projectPaneTabOf` maps `designs` to `artifacts`.
- New `artifacts.css`, because `panes.css` is near its line limit.

Rejected:
- Keeping Designs as a second tab: two places to look.
- A Type dropdown: it hides what exists and the counts.
- A new desktop open method for apps: that belongs to 1551, and the install call already opens an installed app.

Risk: app records come from the desktop shell and can be stale until window focus. A failed open shows a toast.

## Decisions

### Asked
- none (the coordinator's brief set the scope: replace Designs, types, search, Recent, apps)
### Defaulted (change any before sw-do)
- D-01: Recent is pinned or changed within 7 days. Reversible.
- D-02: The Library tab keeps the Files tree only. Reversible.
- D-03: The sidebar Design row and the `/design` gallery stay for design systems and Playground. Reversible.
### Open
- none

## Tasks

### T-01 Artifacts model: types, counts, Recent, installed apps
- AC: AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useInstalledArtifactApps.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useInstalledArtifactApps.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useProjectArtifacts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/artifactPreview.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectArtifacts.test.ts src/studio/useInstalledArtifactApps.test.ts src/studio/artifactPreview.test.ts

### T-02 The Artifacts tab replaces Designs
- AC: AC-01, AC-02, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ArtifactsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactsLibrary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/artifacts.css, repositories/anton-abyzov/specwithcode/apps/web/src/index.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/panes.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/LibraryPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectDesignsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectPaneBar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectPaneModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectPaneThreads.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/design/editor/ownerLinks.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectPaneModel.test.ts src/studio/projectPaneThreads.test.ts src/components/studio/shell/ProjectPaneBar.test.tsx src/components/studio/shell/LibraryPane.designs.test.tsx src/components/studio/shell/ProjectArtifactShelf.test.tsx src/components/design/useProjectDesigns.test.ts src/components/studio/ProjectWorkspace.test.tsx src/designTokens.guard.test.ts
