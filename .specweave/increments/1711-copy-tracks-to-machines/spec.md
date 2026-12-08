# One model setup shared by all your machines

## Problem

Each machine keeps its own Daily, Complex and Review tracks, Sources order, Review order, advisor and fallback setup in its own settings file, so the owner's machines drift apart and every change has to be made on each machine by hand. 1339 planned an account settings sync through Connect (T-09, `modelTracks` and `reviewDefaults` keys) but it never shipped: there is no account settings code in the relay or the server today. The owner (December 8, 2026, 10:04 AM), looking at Settings > Models on M5: "I thought we had it some kind of synced up per a Gmail account, like through the connect, so that I don't have completely different settings for it on different machines. ... It should be, I believe, connected or synchronized across all machines." An earlier ask the same morning was "Copy to machines" with a preview, per-machine control and undo.

## Scope

In: a shared model setup kept the same on every machine paired with this one, in four sections: Tracks (Daily and Complex rows, their order, each row's source, effort and Ultracode, and the Sources order), Review (reviewer order, tier, automatic review), Advisor (the advisor policy) and Fallback (fallback order and exclusions). An edit on any machine reaches the others; an offline machine catches up when it is reachable again. Each machine writes its own settings file. Per section, a machine can keep its own setup ("This machine only") and go back ("Use the shared setup"). A one-time choice in the app of which machine's setup becomes the shared one. A status card on Settings > Models > Tracks.

Out: project overrides (they stay per project and per machine; 1390 owns project sync); providers, accounts and sign-ins; usage policy and spending switches; a relay-side settings table; the 1709 Models area, Overview and sidebar.

## Acceptance Criteria

- [ ] AC-01: Each server keeps `sharedModelSetup` in its settings: whether sharing is on, and per section the shared values with when and on which machine they last changed. A settings change on a machine that follows a section, whose values for that section differ from the shared ones, becomes the new shared value of that section, stamped with the time and this machine.
- [ ] AC-02: Paired servers exchange the shared setup over the fleet route the machine nicknames use (Connect, else the tailnet), with the peer's management token, after each change and every minute. Per section the newer stamp wins (time, then machine id). A machine that follows a section writes the winning values into its own settings in the same write. A section's losing edit made on this machine is kept as "replaced" and the card offers "Put back my edit". A receiving machine refuses a token without settings write, and that machine stays behind.
- [ ] AC-03: Rows are written as shared even when this machine lacks their source; the runtime skips them as it does today ("not on this machine", "signed out"). The card lists, per section, the shared rows that cannot run on this machine with the reason, so nothing is deleted from the shared setup for one machine.
- [ ] AC-04: Per section, "Keep for this machine only" stops that section syncing on this machine (shown with a badge) and "Use the shared setup" writes the shared values back and follows them again. Neither changes another machine.
- [ ] AC-05: Until sharing is on, Settings > Models > Tracks shows a one-time choice: which machine's setup becomes the shared one, defaulting to the machine this window is on, with each connected machine's differences from it (rows added, removed, moved; fields changed). Applying it writes, through each connected machine's own settings write, the chosen setup and sharing on, stamped now, and keeps each machine's previous setup on this device. Machines offline at that moment take it from a peer when they reconnect. Nothing changes until the owner applies it.
- [ ] AC-06: When sharing is on, the card shows each section's last change (machine and time), this machine's state per section, and each connected machine as "In sync", "Behind" or "Own setup for <sections>". For a machine whose previous setup was kept, "Use its old setup here only" restores it on that machine and marks those sections "This machine only".
- [ ] AC-07: New phrases are translated in all 9 languages; tests cover the merge, publish and planner logic and the server route between two servers; server and web typecheck pass; the card is captured headless in light and dark.

## Approach

All code is in `repositories/anton-abyzov/specwithcode`.

1. Contracts (`packages/contracts/src/sharedModelSetup.ts`): `MachineSetupValues`, `SharedModelSetup` (`enabled`, `sections`, `localOnly`), `MachineSetupSnapshot`; server setting `sharedModelSetup` and its patch; client setting `machineSetupSnapshots` (stored-owned in `useSettings.ts`). `applyServerSettingsPatch` replaces `sharedModelSetup` whole.
2. Pure logic (`packages/shared/src/sharedModelSetup.ts`): section values from settings, canonical comparison, `publishLocalEdits`, `mergeSharedModelSetup` (newer stamp per section, replaced edits, local write), `adoptSection`.
3. Server (`apps/server/src/fleet/SharedModelSetupSync.ts`): the `MachineNicknameSync` shape: route `/api/studio/shared-model-setup` (settings write), exchange on change and every minute, one lock per server around read-merge-write; registered in `apps/server/src/server.ts` next to the nickname sync.
4. Web: diff planner reused from the first draft (`apps/web/src/components/settings/machineSetupCopy.ts`), card `SharedModelSetupCard.tsx` mounted in `ModelSettingsPanel.tsx` next to "Replace a model…" (placement agreed with the 1709 thread). Phrases; a headless fixture in `apps/web/tests/shared-setup/`.

Rejected: an account settings table on the relay (1339 T-09's plan): new relay storage of a user's settings, a D1 migration and a second sync path beside the one paired machines already use; it would also sync machines that are not paired with each other. A version check with a prompt on conflict: settings edits are rare, come from one person, and peers exchange within a minute, so a prompt would mostly interrupt for nothing; the replaced edit is kept instead. A separate "Copy to machines" dialog: the one-time choice and "Use the shared setup" cover what it did, and pushing to a section a machine keeps as its own would undo that machine's choice.

Risks: two edits to one section on two machines inside a minute keep only the newer one (the other is offered back). A machine without settings write for its peers stays behind; the card says so.

## Decisions

### Asked
- D-01 Model settings are shared across the owner's machines and follow edits made on any of them (owner, December 8, 2026, 10:04 AM). This reverses the per-machine rule of 1564 ("each machine changes only itself") and the per-machine storage of 1339 for the four sections; Replace a model keeps working and its writes now spread like any edit.
- D-02 Which setup becomes the shared one is the owner's in-app choice; that choice is the approval for the settings migration (coordinator brief, December 8).
### Defaulted (change any before sw-do)
- D-03 Conflicts: last writer wins per section (time, then machine id); a stamp is always past the one it replaces. Each section records the latest edit of every machine it was made on top of (`seen`); a newer section that never saw this machine's own last edit, or an edit not sent yet, keeps that edit as "replaced" and offers it back. A write whose shared copy is older than the stored one, or for a section kept local, leaves that section's values alone; "Use the shared setup" takes the shared copy stored when it lands. Review rounds 1 to 4 on Gemini 4 Neon (`reports/reviews/`).
- D-04 Transport: the paired-machine exchange the nicknames use, over Connect or the tailnet, with the existing management tokens and settings-write scope. No new auth, no relay table.
- D-05 Rows whose source a machine lacks are still written there; the runtime already skips them with a reason, and the card shows them.
- D-06 Default for the one-time choice: the machine this window is on. No machine records when its tracks were last edited before this release, so "most recently edited" cannot be read; the choice lists each machine's differences instead.
- D-07 "Copy to machines" is not built as a separate dialog (see Rejected).
- D-08 Project overrides are not shared.
### Open
- none

## Tasks

### T-01 Contracts and shared logic
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/sharedModelSetup.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/sharedModelSetup.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/sharedModelSetup.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/serverSettings.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/sharedModelSetup.test.ts

### T-02 Server exchange
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/SharedModelSetupSync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/SharedModelSetupSync.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/SharedModelSetupSync.test.ts

### T-03 Card, one-time choice and phrases
- AC: AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineSetupCopy.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineSetupCopy.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SharedModelSetupCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SharedModelSetupCard.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useSettings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/apps/web/tests/shared-setup | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/machineSetupCopy.test.ts apps/web/src/components/settings/SharedModelSetupCard.test.tsx

### T-04 Pull request, review on Gemini 4 Neon, merge
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode | Test: gh pr checks --repo anton-abyzov/specwithcode --required
