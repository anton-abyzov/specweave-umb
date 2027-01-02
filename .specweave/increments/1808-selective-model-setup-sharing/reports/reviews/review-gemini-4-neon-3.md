<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=b42d23178ac90de382fcab9f78e87d41b717b122 head=8aa24828037cacd89eae068ebb49b0618310db60 at=2026-12-11T22:53:36.836Z -->
# Review: 1808 Selective machine sharing for model setup
Verdict: ship · risk: low · 5 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: new session (fresh context, Round 3, reviewed commit `8aa24828037cacd89eae068ebb49b0618310db60` in `anton-abyzov/specwithcode`)

## Round 2 Verification

Commit `8aa24828037cacd89eae068ebb49b0618310db60` (5 files changed, +139/-8 vs `698a043d62f9917fdaff6003de85de92e48ee097`; 17 files total on `feat/1808-selective-model-setup-sharing`) resolves all 3 Round 2 findings and 2 nits with no new regressions:

- R2 #1 [high] (`apps/server/src/fleet/SharedModelSetupSync.test.ts:556-559,609-612`): both fetch spies now filter on `parsed.pathname === SharedModelSetupSync.SHARED_MODEL_SETUP_PATH`, excluding `GET /.well-known/studio/environment` probes. Verified both previously failing tests pass.
- R2 #2 [medium] (`apps/server/src/fleet/SharedModelSetupSync.ts:260-263,297-300`): both pass-1 and pass-2 outbound merges now attach `fromEnvironmentId: reply.fromEnvironmentId ?? item.peer.environmentId` (and `peer.environmentId` in pass 2) before `input.store.merge(...)`. Verified regression test at `apps/server/src/fleet/SharedModelSetupSync.test.ts:639-704` proves an excluded legacy peer replying without `target` or `fromEnvironmentId` and with a behind-clock stamp (`<= winningTarget.stamp`) cannot overwrite the group.
- R2 #3 [medium] (`packages/shared/src/sharedModelSetup.ts:581-606`): `enableSharing` now stamps every section directly with `target.stamp` (`sections[section] = { values: part as MachineSetupValues, stamp: target.stamp }`), keeping `target.stamp`, `enabledAt`, and all initial section stamps equal and floored past both `afterTarget` and all `afterSections`. Verified regression test at `packages/shared/src/sharedModelSetup.test.ts:614-628`.
- R2 nits: `apps/server/src/fleet/SharedModelSetupSync.ts:357,370` skips `selfId` when populating `pendingNotices`; `apps/web/src/components/settings/SharedModelSetupCard.test.tsx:554-591` now exercises `joinExisting` alongside `changeTarget` for unsynced `enabled: false` members.

## Verification Evidence

Focused test suites run on commit `8aa24828037cacd89eae068ebb49b0618310db60`:

- `pnpm --dir packages/shared exec vp test run src/sharedModelSetup.test.ts`: 27 passed (27/27).
- `pnpm --dir apps/server exec vp test run src/fleet/SharedModelSetupSync.test.ts src/fleet/fleetTransport.test.ts`: 22 passed (13/13 `SharedModelSetupSync.test.ts`, 9/9 `fleetTransport.test.ts`).
- `pnpm --dir apps/web exec vp test run src/components/settings/SharedModelSetupCard.test.tsx`: 17 passed (17/17).

Nits: `apps/server/src/fleet/SharedModelSetupSync.test.ts:545-596` tests `syncSharedModelSetup` directly without exercising `layer`'s `recordTransition` wiring end-to-end.
