# Artifacts first-class: colour per type, layout, open experience, Library count

## Problem

The owner asked on November 29, 2026: "Why does it show zero artifacts, even though we do have one inside of the file? Also, think hard and investigate deeply on how to improve icons. It should not look like everything is the same, so make it colorful and improve the layout and visibility. How we access and open this: it must be really a first-class experience, maybe with some animations or beautiful styles, alignments, margins, whatever."

As of v1.0.470 (1556):

- The Library tab's "Artifacts" row listed only the hub's registered artifacts. A project whose threads made 125 artifacts but registered none showed an Artifacts row that opened onto nothing, while its folders held the files.
- Every artifact icon was the same grey glyph, so a board, a deck and a sheet looked alike.
- List rows spent their width on a full date ("Nov 28, 2026, 3:00 PM"), which cut the names short.
- In the grid, boards, decks, sheets and forms showed a blank grey "paper" with their name.
- A file opened from the Artifacts tab said "Library › File" in the viewer.

## Scope

In:
- the Library row's count, and the row leading to the Artifacts tab;
- one colour per type on tiles, chips, cards and the viewer badge;
- two-line list rows with a short age;
- covers for files that have no page;
- hover and entrance motion that respects reduced motion;
- the viewer naming the type and where it was opened from.

Out: new artifact kinds; thumbnails rendered from boards or decks (a cover stands in); the coordinator's per-thread artifacts menu.

## Acceptance Criteria

- [x] AC-01: The Library's Artifacts row shows the same count as the Artifacts tab and opens that tab. It never expands into an empty list. It shows in projects with and without SpecWeave.
- [x] AC-02: Each type has its own colour: Whiteboards violet, Slides orange, Sheets green, Docs blue, Forms rose, Apps teal, Designs magenta, Pages sky, Images amber, Links cyan, Data and code slate. The same colour appears on:
  - the row tile;
  - the type chip's dot and its chosen state;
  - the card's wash or cover;
  - the type word under the name;
  - the viewer's type badge.
- [x] AC-03: A list row shows a 28 px colour tile, the name, and under it the type, folder and thread, plus a short age ("4h", "2d") with the full date on hover. Rows are 48 px tall.
- [x] AC-04: A card for a file with no page (board, deck, sheet, form, link, app) shows a cover: a large colour tile, the type and the extension. It no longer shows a blank sheet.
- [x] AC-05: Cards lift on hover in their colour, rows and cards settle in once with a short stagger, and nothing moves under `prefers-reduced-motion`.
- [x] AC-06: The viewer header names the type ("Document", "Whiteboard", "Sheet") with a coloured extension badge, and its breadcrumb says "Artifacts" when the file was opened from the Artifacts tab.
- [x] AC-07: The colours pass the design-token guard: literal colours only for file-type colours, and type sizes, weights and corners from tokens.
- [x] AC-08: In the list, the Thread, Modified and Size columns can be resized by dragging the edge of their header, or with the arrow keys on that edge. Each column has a minimum and a maximum width, and the Name column always keeps at least its minimum. A double-click or Home restores the default width. Widths are remembered across reloads, a bad stored value falls back to the default, and the narrow layout ignores the stored widths. A drag never sorts the column.

## Approach

- `projectArtifacts.ts`: `artifactTypeLabel` and `artifactToneOfPath`.
- `ProjectArtifactShelf.tsx`:
  - `ArtifactTypeTile`;
  - the cover in place of the fact sheet;
  - the card's `data-artifact-tone` and `data-cover`, in place of the per-file tint;
  - the opener's `origin`.
- `ProjectArtifactsLibrary.tsx`: the two-line row, the short age and the chip dots.
- `LibraryPane.tsx` plus `ProjectWorkspaceSurface.tsx`: the Artifacts shortcut row with the tab's count.
- `LibraryFileViewer.tsx`, `viewerOverlayStore.ts` and `ViewerOverlayHost.tsx`: the type word, the badge tone (an optional field) and the origin.
- `artifacts.css`: the tones (oklch, mixed with the foreground so one rule serves light and dark), the tiles, rows, chips, covers, hover and motion.

Rejected:
- Listing the hub's registered artifacts under the Library row: it is a subset, and it read as zero.
- Random per-file tints: they made the same type look different and different types look alike.
- A single-row scrolling chip bar: it hides types off-screen.

## Decisions

### Asked
- none (the owner's request set the scope)
### Defaulted (change any before sw-do)
- D-01: The Library's Artifacts row leads to the Artifacts tab instead of expanding. Reversible.
- D-02: The palette above. Reversible.
### Open
- none

## Tasks

### T-01 Library count, colour per type, rows, covers, motion and viewer
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectArtifacts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactShelf.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactsLibrary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ArtifactsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/LibraryPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/LibraryPane.designs.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/LibraryFileViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/artifacts.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/viewerOverlayStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/ViewerOverlayHost.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectArtifacts.test.ts src/components/studio/shell/ProjectArtifactShelf.test.tsx src/components/studio/shell/LibraryPane.designs.test.tsx src/components/studio/shell/LibraryFileViewer.test.tsx src/components/studio/ProjectWorkspace.test.tsx src/designTokens.guard.test.ts

### T-02 Resizable list columns
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactsLibrary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/artifactColumns.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/artifactColumns.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectArtifactsLibrary.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/artifacts.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/panes.css | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/shell/artifactColumns.test.ts src/components/studio/shell/ProjectArtifactsLibrary.test.tsx src/designTokens.guard.test.ts
