# Linking a project keeps its pin and saved views, and never offers a stale checkout

## Problem

On November 24, 2026 the owner linked EasyChamp on m1 and m4. Afterwards m4's window showed a pinned "EasyChamp · m3" row that opened "Linked checkout unavailable · m1 is online but has no project for this checkout", with "Use m3 · …" buttons for two unlinked folders on another Mac (m3), one of them an old October handoff workspace. The real linked project sat lower down as a second "EasyChamp · sw-easychamp" row. The owner read it as a broken link.

Evidence (read-only checks on m1, m3 and m4, saved under `~/.specwithcode/m4/scratch/2026-11-24-easychamp-link/` on each machine):

- The link itself is sound: m4's project lists m1 and m4 as members with one link id, m1's lists the same pair, and linked memory and plan merges succeeded both ways after the link.
- m3 is a separate Mac (its own environment id, hardware, accounts), not an old identity of m1. Its two EasyChamp projects are unlinked and share EasyChamp's Git remote.
- Before the link, projects were grouped by repository, so m3's and m4's EasyChamp copies were one sidebar group under a repository-derived key, and the pin and the saved machine choice used that key. Linking promoted m4's project to the logical project key. Nothing moved the pin or `projectCoordinatorMachines` to the new key, so the old key resolved to m3's leftovers, kept the pin, and kept a saved checkout pointing at an m1 project id m1 no longer has.
- The "Linked checkout unavailable" page offers only the members of the group it resolved (m3's folders), never the linked project that now holds that checkout's machine.

## Scope

In: carry pins, sidebar order and saved machine choices from a project's old group key to its new one when a link (or unlink) changes the key; drop a saved checkout whose machine answers that it has no such project; make the unavailable page offer the linked project that now contains that machine; check after a link commit that both machines list each other before the dialog says linked.

Out: archiving or merging other machines' unlinked copies of the same repository; machine identity (no drift was found).

## Acceptance Criteria

- [ ] AC-01: When a project's group key changes because it was linked or unlinked, its pin, its place in the sidebar order and its saved machine choice move to the new key, on the host-stored order and on the browser's copy; the old key keeps nothing that resolves to a different group.
- [ ] AC-02: A saved or route checkout whose machine is online and answers that it has no such project is dropped, and the page opens the group's available checkout instead of "Linked checkout unavailable".
- [ ] AC-03: When the unavailable page is shown, it offers "Open <title> (linked)" for the group that now holds a project of the same logical project or the same machine, ahead of unrelated same-repository copies on other machines.
- [ ] AC-04: After a link commit the dialog reads each side's project and says linked only when both list each other under the same link; otherwise it says which side is missing and offers Try again.
- [ ] AC-05: A web test reproduces the November 24 case: a pinned repository-key group with copies on machines A and B, B's copy linked with C, and the pin then follows B's linked project, not A's leftovers.

## Approach

1. `apps/web/src/studio/useSidebarProjectOrder.ts` and the project grouping in `packages/client-runtime/src/state/projectGrouping.ts`: compute key moves from the previous to the current grouping (a member project id that moved from key K1 to K2) and rewrite pinned/unpinned entries and `projectCoordinatorMachines` once; the existing `onProjectKeyMoved` route anchor already covers an open page.
2. `apps/web/src/components/studio/ProjectWorkspace.tsx`: stale saved checkout handling and the linked-project offer on the unavailable page.
3. `apps/web/src/components/studio/ProjectLinkDialog.tsx`: post-commit check of both sides.

Risks: rewriting the host-stored order must not lose pins on an older host; keep the browser copy until the host confirms.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 m3's unlinked EasyChamp copies stay where they are (listed under "On other machines"); archiving them is the owner's choice.
- D-02 A pin with no recorded members (orders from older builds or hosts) moves to a linked project only when nothing is listed under the old key any more; with copies still listed it stays, since nothing says whose pin it was (review round 1, F-02).
- D-03 AC-03's "same machine" offer is limited to a linked project holding a copy of the same repository on that machine, so unrelated projects there are never offered (review round 1, F-09).
- D-04 Saved order and machine choices stay whole-record, last writer wins, as every sidebar save already is; a key-level merge across windows is out of scope (review round 1, F-04). After an unlink, an unpinned linked project's place and an unrecorded pin are not restored: nothing records them (F-03).
### Open
- none

## Tasks

### T-01 Pins, order and saved machine follow a key move
- AC: AC-01, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/studio/useSidebarProjectOrder.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/useSidebarProjectOrder.test.tsx, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectGrouping.ts] | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/useSidebarProjectOrder.test.tsx

### T-02 Stale checkout dropped, linked project offered
- AC: AC-02, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.threads.test.tsx] | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectWorkspace.threads.test.tsx

### T-03 Link reports success only when both sides agree
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectLinkDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectLinkDialog.test.tsx] | Test: cd apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/ProjectLinkDialog.test.tsx
