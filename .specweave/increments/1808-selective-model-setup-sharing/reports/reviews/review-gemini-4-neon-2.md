<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=b42d23178ac90de382fcab9f78e87d41b717b122 head=698a043d62f9917fdaff6003de85de92e48ee097 at=2026-12-11T22:45:29.944Z -->
# Review: 1808 Selective machine sharing for model setup
Verdict: fix first · risk: medium · 8 files · 3 findings (0 critical, 1 high, 2 medium)
Reviewer context: new session (fresh context, Round 2, reviewed commit `698a043d62f9917fdaff6003de85de92e48ee097` in `anton-abyzov/specwithcode`)

## Round 1 Verification

Commit `698a043d62f9917fdaff6003de85de92e48ee097` addresses Round 1's 6 findings, 3 nits, and active-scope button UX nit:

- R1 #1 (`changeTarget` / `joinExisting` sending `updateSharedTarget` to `enabled: false` members): fixed in `apps/web/src/components/settings/SharedModelSetupCard.tsx:670-706,749-776` and `packages/shared/src/sharedModelSetup.ts:546-555`.
- R1 #2 (`isSectionAdmitted` clock skew): fixed for updated peers via `senderExcluded` (`packages/shared/src/sharedModelSetup.ts:355-358,387`) and `newestSetupStamp` / `fleetNewestStamp` (`packages/shared/src/sharedModelSetup.ts:105-113`, `SharedModelSetupCard.tsx:135-145,661,739`), with two remaining gaps below.
- R1 #3 (re-enable `afterTarget` and stale-peer precedence): fixed via `fleetWinningTarget`, `fleetNewestStamp`, `fleetNewestSections`, and `findActiveSharingPeer` (`SharedModelSetupCard.tsx:123-202,589-600,801-802`), with one section-stamp gap in `enableSharing` below.
- R1 #4 (`targetNoticeOf` dispatch for excluded peers): implemented in `apps/server/src/fleet/SharedModelSetupSync.ts:220-264,351-409`, but its new unit test fails (below).
- R1 #5 (pass-2 `fromEnvironmentId` comparison): implemented via `exchangeContent` in `SharedModelSetupSync.ts:80-83,272,283`, but its new unit test fails (below).
- R1 #6 (`ShareSetupChoice` zero writable members): fixed via `hasWritableMember` (`apps/web/src/components/settings/ShareSetupChoice.tsx:303-309`) and `targets.length === 0` guard (`SharedModelSetupCard.tsx:609`).
- R1 nits and UX nit: fixed in `packages/shared/src/sharedModelSetupPatch.ts:126`, `packages/shared/src/sharedModelSetup.ts:363`, `ShareSetupChoice.tsx:272-282`, and `SharedModelSetupCard.tsx:410-431`.

Test runs on `698a043d6`:

- `pnpm --dir packages/shared exec vp test run src/sharedModelSetup.test.ts`: 27 passed.
- `pnpm --dir apps/web exec vp test run src/components/settings/SharedModelSetupCard.test.tsx`: 17 passed.
- `pnpm --dir apps/server exec vp test run src/fleet/SharedModelSetupSync.test.ts src/fleet/fleetTransport.test.ts`: `fleetTransport.test.ts` 9 passed; `SharedModelSetupSync.test.ts` 10 passed, **2 failed**.

## [high] apps/server/src/fleet/SharedModelSetupSync.test.ts:555-558,605-609 Two new unit tests fail because the fetch spies count `GET /.well-known/studio/environment`

Both new tests added in commit `698a043d6` fail when running `pnpm --dir apps/server exec vp test run src/fleet/SharedModelSetupSync.test.ts`:

1. Lines 555-558 push `new URL(String(input)).host` on every fetch call, including the initial `GET /.well-known/studio/environment` probe issued by `toFleetLink(input.fetcher)`. Line 590 fails with `AssertionError: expected [ 'm4.fixture.ts.net', 'm4.fixture.ts.net' ] to deeply equal [ 'm4.fixture.ts.net' ]`.
2. Lines 605-609 increment `postCounts` on every fetch call instead of only `POST /api/studio/shared-model-setup`. Line 628 fails with `AssertionError: expected 3 to be 2` for `m1.fixture.ts.net` (1 `GET` plus 2 `POST`s), and line 629 would fail with `2` instead of `1` for `m4.fixture.ts.net` (1 `GET` plus 1 `POST`).

Fix: Filter both spies to `new URL(String(input)).pathname === SharedModelSetupSync.SHARED_MODEL_SETUP_PATH` (or `init?.method === "POST"`), then re-run `SharedModelSetupSync.test.ts`.

## [medium] apps/server/src/fleet/SharedModelSetupSync.ts:260,294 Outbound sync merges replies without a `peer.environmentId` fallback, letting an excluded legacy peer with a behind clock overwrite the group

When `syncSharedModelSetup` delivers `targetNoticeOf` to an excluded older server `m3` (which omits `target` and `fromEnvironmentId`), `m3` ignores `target`, stays `enabled: true`, and replies `{ enabled: true, sections: { ... } }` with `fromEnvironmentId: undefined`. Line 260 calls `input.store.merge(reply)` as-is. In `mergeSharedModelSetup` (`packages/shared/src/sharedModelSetup.ts:355-358`), `senderExcluded` checks `incoming.fromEnvironmentId !== undefined`, so it evaluates to `false`. If `m3`'s clock lags behind `winningTarget.stamp`, `m3`'s post-exclusion edit is floored at `T0 + 1ms <= winningTarget.stamp`, passes `isSectionAdmitted` (`sharedModelSetup.ts:326`), overwrites the group on the sender, and fans out to other members in pass 2.

Fix: Pass `{ ...reply, fromEnvironmentId: reply.fromEnvironmentId ?? item.peer.environmentId }` to `input.store.merge(...)` at line 260 (and `peer.environmentId` at line 294). `fleetRequest` already verifies peer identity before exchanging data, so `peer.environmentId` is authoritative even for older peers.

## [medium] packages/shared/src/sharedModelSetup.ts:594,601 `enableSharing` stamps sections with `afterSections` only instead of `target.stamp`, letting an offline peer's pre-disable skewed section beat a fresh re-enable

In `enableSharing` (`sharedModelSetup.ts:581-606`), `target.stamp` and `enabledAt` are floored past `targetFloor = newestStamp([options?.afterTarget, ...afterSections])`, while each section is stamped separately with `stampOf(chosen, now, options?.afterSections?.[section]?.stamp)`. Suppose `M5` and `m4` (clock 5 min ahead) share; `m4` edits `tracks` at `15:05`, syncs to `M5`, then goes offline. At `15:01` (`M5` clock), `M5` disables sharing (`offTarget.stamp = 15:05.001Z`, `M5.sections = {}`). At `15:02`, `M5` re-enables with new tracks: `afterTarget` is `15:05.001Z` and `afterSections` is `{}` (cleared on disable while `m4` is offline). `enableSharing` sets `target.stamp` and `enabledAt` to `15:05.002Z`, but stamps `sections.tracks` at `15:02:00Z`. When offline `m4` reconnects (still `enabled: true`, `sections.tracks @ 15:05`), `joining` is `false` on `m4`, so `15:05 > 15:02` wins on both machines and overwrites the fresh re-enable with `m4`'s pre-disable tracks. Additionally, when `target.stamp.updatedAt !== sectionStamp.updatedAt`, `mergeSharedModelSetup` (`sharedModelSetup.ts:407`) treats the initial enable as a local edit.

Fix: Stamp every section in `enableSharing` with `target.stamp` directly (`sections[section] = { values: part as MachineSetupValues, stamp: target.stamp }`), restoring the invariant that `target.stamp`, `enabledAt`, and initial section stamps share one stamp floored past both `afterTarget` and all `afterSections`.

Nits: `SharedModelSetupSync.ts:362-366` adds this machine's own `environmentId` to `pendingNotices` on disable (harmlessly skipped by `peers`, but stays allocated in the `Set`); `SharedModelSetupCard.test.tsx:511-553` names `joinExisting` in the test title but only exercises `changeTarget`; `SharedModelSetupSync.test.ts:545-593` tests `syncSharedModelSetup` directly without exercising `layer`'s `recordTransition` wiring.
