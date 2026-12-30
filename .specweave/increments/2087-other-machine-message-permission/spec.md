# Let another machine's agents message this machine's threads, by the owner's choice

## Problem

On December 27, 2026 the owner asked why M5 has only read-only access to linux-mini. M5's access there is `full-access` for all projects, yet linux-mini answered M5's messages with: "This thread belongs to linux-mini's own coordinator for "specweave", so M5 may read it but not send to, interrupt or change it" (`outside_grant_scope`; December 24 at 10:05 AM, December 27 at 6:35 PM and 9:24 PM EST). m4 answers the same way.

The full access level covers work M5 starts there. In a linked project where each machine runs its own coordinator, `assertThreadWritable` (`apps/server/src/mcp/workGrantAccess.ts`) lets another machine steer only the threads it started. The owner's rule of November 2, 2026 says other machines' agents stay refused "unless granted", but no setting grants it.

## Scope

In: one owner choice per machine, "Messages", under Settings > Machines > Who can run work here, on the machine that does the work. Off by default. On, it lets that machine's agents send to and interrupt threads this machine started itself.

Out: turning it on for any machine; any other change to such a thread (archive, move, rename, queue edits, answering requests on their own); the coordinator thread; work passed on from a further machine; the iPhone app; the Machines card rework (2081).

## Acceptance Criteria

- [ ] AC-01: Without the owner's choice nothing changes: a send or interrupt is refused as before, for new, existing and legacy grants. The refusal names the setting and the machine it is on.
- [ ] AC-02: With it on, a send or interrupt that the other machine makes itself reaches this machine's own threads. Project, sign-in, access level, revoke, time limit and coordinator epoch checks still apply.
- [ ] AC-03: Every other change, the coordinator thread, a thread a third machine started here, and calls from work another machine started here stay refused. A message sent through this choice cannot close the thread's open questions (`answersRequestIds`) or release a queue that is held.
- [ ] AC-04: Another person's machine never has it, and marking a machine as another person's turns it off for good.
- [ ] AC-05: The switch shows only when the machine reports the choice and is the owner's own, needs Manage access, and has every phrase in all eight catalogs. `docs/user/add-a-machine.md` describes it.

## Approach

A `messageThreads` field on the work grant, stored and sent as `routines` is, set only through `updateWorkGrant` (which requires Manage access). `assertThreadWritable` takes the kind of access; only `studio_thread_send` and `studio_thread_interrupt` pass `message`.

Rejected: lifting the rule for all full-access grants (widens access without a choice); making one coordinator own every machine (already possible, but removes the other coordinators).

Risk: a messaged thread keeps its own access level and has no origin record, so Stop for that machine does not end it. The switch says so.

## Decisions

### Asked
- D-01 Build what is missing? → yes, "we must implement if missing and release" (owner, December 27, 2026)
### Defaulted (change any before sw-do)
- D-02 Off by default; turning it on for M5 on linux-mini or m4 is a separate decision for the owner
- D-03 Sends and interrupts only, never the coordinator thread
### Open
- none

## Tasks

### T-01 Grant field and server check
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/studioFleet.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/WorkGrants apps/server/src/mcp/workGrant apps/server/src/orchestration-v2/HeldQueueRelease

### T-02 Settings switch, phrases and docs
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/, repositories/anton-abyzov/specwithcode/docs/user/add-a-machine.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/MachineWorkGrants apps/web/src/i18n
