# Fix Open in default app and Reveal in Finder for file previews

## Problem

The preview sends absolute host paths through a diff resolver that rejects them before dispatch. macOS launch failures after spawn are invisible.

## Scope

Preview buttons and macOS file manager launch status. Keep existing permissions, diff rules and machine routing. Never open an installer.

## Acceptance Criteria

- [x] AC-01: Both buttons dispatch the exact mounted path with spaces to the owning environment. Invalid paths and failed calls give feedback.
- [x] AC-02: The macOS launcher preserves a single path argument, adds -R only for reveal and reports nonzero exit.

## Approach

Mark preview targets explicitly. Test the card through the real hook with a fake command and test the launcher with a fake spawner.

## Decisions

Use safe fixtures. Leave other editor processes detached.

## Tasks

### T-01 Route preview actions to the file host
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/fileContextMenu.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/DeckPreview.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ViewerFileActions.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/files/DeckPreview.test.tsx | Test: pnpm --dir apps/web test src/components/files/DeckPreview.test.tsx src/fileContextMenu.test.ts

### T-02 Report native launch failure
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/process/externalLauncher.ts, repositories/anton-abyzov/specwithcode/apps/server/src/process/externalLauncher.test.ts | Test: pnpm --dir apps/server test src/process/externalLauncher.test.ts
