# Live whiteboards and documents, comments and versions, and editing from the owner's other machines (moved out of 1480)

## Problem

[1480](../1480-live-collaboration-on-sheets-whiteboards-docs-designs-and-pages/spec.md) shipped its first slice only: a sheet edited live by the windows of the machine that holds it and by its agents. Its spec named four later slices (C2 to C5) and no increment held them. This one keeps what is still wanted, with the owner's answers of November 24, 2026.

What is missing in app `main` at `a85c5a69ba` (December 29, 2026):

- Whiteboards and documents still save by revision, so two writers get a conflict banner. Only sheets have a live session (`apps/server/src/documents/DocumentSession.ts`).
- The sheet header has a Comments button that is switched off, and its version history lists changes of the open session only (`apps/web/src/components/documents/DocumentHeader.tsx`).
- The design studio has its own header without the kind badge and without who is there (`apps/web/src/components/design/editor/DesignEditor.tsx`), so the two are alike but not one header.
- A window on another machine or a phone is refused a live session and saves by revision (`refusesRemoteDocumentSession` in `apps/server/src/auth/RpcAuthorization.ts`).

## Scope

In: 1480's slices C2 (whiteboards and documents live, one header, comments, versions) and C3 (editing from the owner's other machines and phone).

Out: C4 and C5. Frozen copies for other people are planned in [1747](../1747-artifact-snapshots-share-gallery/spec.md), [1784](../1784-shareable-report-snapshots/spec.md) and [1785](../1785-share-with-connect-account/spec.md). Live editing with a person outside the owner's account needs a new access design; the owner's answers for it are kept below.

## Acceptance Criteria

- [ ] AC-01: Two windows of one machine open on one whiteboard, and on one document, see each other's edits within one second, and neither shows a conflict banner.
- [ ] AC-02: An agent's `whiteboard_write` or `doc_write` during a window's edit merges with it, and both appear in the document's activity.
- [ ] AC-03: Sheets, whiteboards, documents and designs show one shared header: kind, title, who is there, Comments, Versions and Share.
- [ ] AC-04: A comment can be placed on a cell, a shape or a passage, stays with it through edits, and can be sent to an agent.
- [ ] AC-05: A version can be named, looked at and restored on every kind.
- [ ] AC-06: A window on another of the owner's machines edits live only where that machine's own approval already allows writing. Tests cover an allowed, a view-only and a not approved machine.

## Approach

Reuse 1480's session, log and access check for each further kind. Do C3 last, with a security review of the access path before it is built.

## Decisions

### Asked
- D-01 (1480 D-01) People outside the owner's account → named invites, end-to-end encrypted; comment or view by default, edit only when the owner allows it; expiry and revoke; no public links (owner, November 24, 2026). Not in this scope.
- D-02 (1480 D-02) The relay → end-to-end for people outside the account; the owner's own devices keep today's Connect trust (owner, November 24, 2026).
- D-03 (1480 D-03) Home machine offline → an encrypted copy on the relay, storage cost accepted (owner, November 24, 2026). Not in this scope.
- D-04 (1480 D-04) The owner's other machines → a document opens only where that machine's own approval already holds (owner, November 24, 2026).
### Defaulted (change any before sw-do)
- D-05: Planned, not active. Nobody is working on it yet.
### Open
- none

## Tasks

### T-01 Plan the slices against current main and split C3 off if it needs its own increment
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: .specweave/increments/2119-live-documents-later-slices/spec.md | Test: manual: every criterion has a task with its files and a test command
