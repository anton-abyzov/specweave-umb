# 1808 Selective machine sharing for model setup

## Problem

Shared model setup (1711) is all-or-nothing across every paired machine: enabling it on one machine auto-enrolls every paired peer (`current.enabled || incoming.enabled`) and provides no way to share a setup from M5 to just m4, to a subset of two machines, or to narrow or expand the shared group after sharing is already active.

## Scope

In:
- Target membership (`all` paired machines or a `selected` subset of 2+ machines including the origin) in the shared model setup contract, merge/publish/join logic, and fleet sync protocol.
- Safe mixed-version behavior with older servers that do not understand `target`, and safe rejoin after local edits on an excluded machine without overwriting shared tracks.
- Selective machine picker in `ShareSetupChoice` (initial share or re-share) and live target management + excluded-machine view in `SharedSetupStatus` / `SharedModelSetupCard`.

Out:
- Multiple simultaneous independent shared groups (one fleet-wide active target set at a time; machines outside it keep their own setup).
- Changes to project-level model overrides or cross-machine Copilot `instanceId` mapping.

## Acceptance Criteria

- [ ] AC-01: From any machine, a user can share its setup (or another connected machine's setup) with one specific machine, any chosen subset of machines, or all paired machines, with diffs shown only for machines that will receive changes.
- [ ] AC-02: Once sharing is active (whether fleet-wide or selective), a user can switch between `All machines` and `Selected machines` or add and remove individual machines directly from the shared model setup card without losing excluded machines' local settings.
- [ ] AC-03: Edits on any member machine propagate concurrently to every other member machine (including offline members when they reconnect), while excluded machines neither receive shared writes nor overwrite the shared group with their own local edits.
- [ ] AC-04: Rejoining a previously excluded machine after it edited its local tracks applies the shared group's current setup onto that machine without publishing its diverged local tracks over the group.
- [ ] AC-05: Mixed-version fleets stay safe: older servers without `target` support ignore the new exchange field without HTTP 400 errors, excluded peers are never pushed `enabled: true` + `sections` by updated senders, and online older machines excluded from the UI keep their local settings via `localOnly`.
- [ ] AC-06: On a machine outside an active selective group, the Models settings card clearly states that the machine keeps its own setup and offers one-click `Join shared setup` or `Share this machine's setup instead`.

## Approach

1. **Contract and pure merge logic (`T-01`)**:
   - Add `SharedSetupTarget` (`{ mode: "all" | "selected", environmentIds: string[], stamp: SharedSetupStamp }`) to `SharedModelSetup`, `SharedModelSetupPatch`, and `SharedModelSetupExchange` in `packages/contracts/src/sharedModelSetup.ts`, plus optional `clearSections` on `SharedModelSetupPatch` and optional `fromEnvironmentId` on `SharedModelSetupExchange`.
   - Legacy `enabled: true` with `target === undefined` behaves identically to `mode: "all"`.
   - In `packages/shared/src/sharedModelSetupPatch.ts`: apply `target` only when its stamp is at least as new as the stored `target.stamp`; honor `clearSections` only when the patch's `target` was not stale; block local value overwrites in `blockedSetupKeys` when `patch.target` is stale.
   - In `packages/shared/src/sharedModelSetup.ts`:
     - Add `isTargetMember`, `normalizeTarget`, `setSharedTarget`, `excludeFromSharedSetup`, `joinSharedSetup`, and extend `enableSharing` to accept a target (`"all"` or explicit `environmentIds` including origin, stamping `target` past any previous target stamp).
     - Require at least 2 machines for an active `selected` group; fewer than 2 disables sharing (`enabled: false`, `environmentIds: []`, `sections: {}`, `localOnly: []`) with a fresh target stamp.
     - In `mergeSharedModelSetup`: reconcile `target` first (newest stamp wins; a defined `target` always beats an old peer's `undefined` `target`). Compute `enabled` from `isTargetMember(winningTarget, machine.environmentId)` whenever a `target` exists. When transitioning from excluded to member (`!current.enabled && enabled`), force-apply incoming shared section values for followed sections regardless of stale local stamps. When transitioning to excluded, clear `sections` and `localOnly` while preserving local model settings. Reject incoming section edits stamped after `winningTarget.stamp` by a non-member (admitting baseline sections stamped at or before `winningTarget.stamp` and member edits).
2. **Fleet sync (`T-02`)**:
   - In `apps/server/src/fleet/SharedModelSetupSync.ts`: keep PR #1576's bounded concurrent fan-out (`PEER_CONCURRENCY = 8`) and `idempotent: true` failover.
   - When `target.mode === "selected"`, send the full exchange (`enabled: true`, `sections`, `target`, `fromEnvironmentId`) only to peers whose `peer.environmentId` is in `target.environmentIds`. Send a lightweight target-only notice (`{ enabled: false, sections: {}, target, fromEnvironmentId }`) to excluded peers only when they need to hear about a newer exclusion (safe no-op on older servers; disables sharing on updated servers).
   - In `routeLayer`, when the merged `target` is `selected` and `incoming.fromEnvironmentId` is present and excluded, reply with `{ enabled: false, sections: {}, target }` instead of leaking sections.
3. **Settings UI (`T-03`)**:
   - Upgrade `ShareSetupChoice.tsx` to separate **Start from** (compact source machine selector) from **Share with** (`All machines` / `Choose machines` toggle + per-machine checkboxes, live diffs shown only for checked recipients, offline snapshot note on offline rows, and a dynamic primary button naming the exact target scope: e.g. `Share M5's setup with m4`, `Share M5's setup with m4 and m1`, `Share M5's setup with all machines`).
   - Upgrade `SharedModelSetupCard.tsx` (`SharedSetupStatus` + `machineShareState`) to show `Not shared` for excluded machines, dynamic scope-aware header copy, inline `All machines` / `Selected machines` toggle and per-machine checkboxes in the `Machines` list (saving snapshots for connected machines before applying, sending `excludeFromSharedSetup` with `addLocalOnly` fallback for removed online machines), and the excluded-machine card with `Join shared setup` (atomic `joinSharedSetup` write) and `Share {machine}'s setup instead`.

Rejected alternatives:
- Per-machine independent target stamps (CRDT set): adds schema complexity for a rare concurrent-offline-membership race in a single-user fleet; single `target.stamp` matches existing section stamps.
- Multiple simultaneous disjoint shared groups: adds group-ID management and ambiguous UI without matching the requested workflow ("share to one machine, two machines, or all machines").

## Decisions

### Asked
- D-01 Fleet-wide only vs selectable machines? → Support sharing from any machine to one specific machine, any chosen subset (such as two), or all machines (Anton, December 11, 2026 at 4:59 PM EST).

### Defaulted (change any before sw-do)
- D-02 Membership conflict resolution → single `target.stamp` newest-wins (reversible, matches section stamps).
- D-03 Fewer than 2 machines selected → disables sharing cleanly (`enabled: false`, `environmentIds: []`, `sections: {}`) with a fresh target stamp (reversible).
- D-04 Offline machine added to target → allowed so it catches up when back online, with an inline note that no local backup snapshot is captured while offline (reversible).
- D-05 Mixed-version exclusion safety → online excluded machines receive `addLocalOnly` for all four sections alongside `enabled: false` + `target` so older servers keep their local settings even if another old member syncs with them (reversible).

### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: no

## Tasks

### T-01 Add target membership schema and selective-sharing merge logic
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/sharedModelSetup.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/sharedModelSetupPatch.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/sharedModelSetup.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/sharedModelSetup.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/packages/shared exec vp test run src/sharedModelSetup.test.ts

### T-02 Enforce target membership and mixed-version safety in fleet sync
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/SharedModelSetupSync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/SharedModelSetupSync.test.ts | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/server exec vp test run src/fleet/SharedModelSetupSync.test.ts src/fleet/fleetTransport.test.ts

### T-03 Build selective machine picker and live target management UI
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ShareSetupChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SharedModelSetupCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SharedModelSetupCard.test.tsx | Test: pnpm --dir repositories/anton-abyzov/specwithcode/apps/web exec vp test run src/components/settings/SharedModelSetupCard.test.tsx
