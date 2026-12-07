# Fix stale machine grant messaging and owner identity

## Problem

Machine cards can say a grant is missing or revoked when the live worker grant is active,
and a machine joined under the owner's SpecWithCode Connect account can remain classified
as "Someone else's machine". This contradicts the owner's machine list and makes valid
machine work look blocked.

## Scope

In: same-account join identity normalization, work-grant snapshots, direction-line
messages for stale/out-of-sync grant states, and focused unit tests.
Out: changing device pairing, provider sign-ins, or remote machine connectivity.

## Acceptance Criteria

- [ ] AC-01: A coordinator that holds an owner management pairing is normalized to owner="self"
  and shown as the owner's own machine, not "Shared"/"Someone else's machine".
- [ ] AC-02: An active incoming or outgoing worker grant is never displayed as
  "can't start work" or "revoked" solely because its cached status is stale.
- [ ] AC-03: Same-account joins continue to receive all projects and all sign-ins,
  full access as applicable, and renewable owner-machine grant behavior.
- [ ] AC-04: A re-grant clears stale stop notices, and Settings > Machines gives one
  current status per machine with Stop instead of Revoke wording.

## Approach

Update the server work-grant policy normalization when a coordinator is identified as a
manager of this machine. Use the snapshot as a consistency gate so an already-written
incorrect owner record is corrected in place before it reaches the UI.

Update the machine direction-line logic to distinguish a genuinely missing grant, an
expired/revoked grant, and an out-of-sync active result. Add UI and server tests for
owner classification and direction wording.

This avoids direct statev2.sqlite edits and keeps fleet work-grants.json as the app-owned
source of truth.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Live stale lines → render a cache-aware "Grant state is out of sync" message and offer Refresh/Allow again, rather than claiming the target stopped it (reversible).
- D-02 Existing manager with owner="other" → normalize to owner="self" at the policy boundary (reversible, consistent with same-account join semantics).
### Open
- none

## Tasks

### T-01 Normalize owner identity and grant snapshots
- AC: AC-01, AC-03 | Files: [apps/server/src/fleet/WorkGrants.ts, apps/server/src/fleet/workGrantsSnapshot.ts, apps/server/src/fleet/WorkGrants.own.test.ts] | Test: npm --prefix repositories/anton-abyzov/specwithcode test -- apps/server/src/fleet/WorkGrants.own.test.ts

### T-02 Fix stale direction messages
- AC: AC-02 | Files: [apps/web/src/components/settings/machineDirections.logic.ts, apps/web/src/components/settings/machineDirections.logic.test.ts] | Test: npm --prefix repositories/anton-abyzov/specwithcode test -- apps/web/src/components/settings/machineDirections.logic.test.ts

### T-03 Consolidate re-grant status and Stop wording
- AC: AC-04 | Files: [apps/web/src/components/settings/MachineCardDirections.tsx, apps/web/src/components/settings/MachineWorkGrants.tsx, apps/web/src/components/settings/AccountJoinCard.tsx, apps/web/src/components/settings/AccountJoinCard.test.tsx] | Test: npm --prefix repositories/anton-abyzov/specwithcode/apps/web test -- src/components/settings/AccountJoinCard.test.tsx src/components/settings/MachineWorkGrants.test.tsx
