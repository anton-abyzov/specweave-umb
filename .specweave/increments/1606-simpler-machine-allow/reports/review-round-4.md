# Review: 1606 Simpler machine Allow, round 4
Verdict: ship

Reviewer context: fresh Codex session reviewing Claude Fable 5.2 work. Reviewed PR #1207 at `d2ded9c88d0287ddeaa9dc9b499b1c2c0e14b607`. Round 3 head `4bfdd2f07ab9586c2c6c45dea743922741c501be` is an ancestor. Scope was the two changed files and their integration against `origin/main`.

## Round 3 medium finding closed

Each coordinator and effective end has its own retry budget. An exhausted end drops out of scheduling, and a replacement coordinator with the same timestamp gets a fresh budget. Both new hook tests exercise those cases with fresh snapshot objects. The first verifies the second grant's read happens one second after its end. The second verifies the replacement gets a read at once when its end has already passed.

For a stable set of N overdue ends, the timer makes at most 5N refresh calls. Ends due on the same tick share one call, and normal successful reads remove ended grants from the schedule. Fresh snapshot identities preserve the retry count and absolute due time for keys that remain present. Removing a key also removes its last-read timestamp, so re-adding it starts a fresh budget. The timer cap rearms against the original due time, an already overdue end schedules with zero delay, and effect cleanup clears the pending timer. These additional scheduler cases were traced in code.

## [low] apps/web/src/components/settings/useGrantExpiryRefresh.test.ts:33 The delay test can pass when the hook's timer behavior regresses

The test calls `nextGrantEndIn`, which is used only in tests. It expects a 1,000 ms delay for a deadline already past, but the hook independently computes zero delay when the end plus one second has already passed. The helper's cap assertion would also stay green if the hook stopped rearming a capped timeout. Remove the duplicate helper and exercise past deadlines and cap rearming through the mounted hook with fake timers. The replacement-coordinator test already covers a past deadline arriving on an update.

## Carried low findings

- `apps/web/src/components/settings/IncomingWorkerSetup.tsx:368` supplies an English fallback that `apps/web/src/components/settings/MachinesSettings.tsx:1268` displays in the toast. Translate application-authored errors at their source and preserve remote diagnostics.
- `apps/web/src/components/settings/IncomingWorkerSetup.tsx:443` and `apps/web/src/components/settings/MachinesSettings.tsx:1265` can both announce one failure. Keep both messages visible on the machine card and let the toast announce it there. Keep the inline alert on the join card. This finding is based on the markup.

## Verification

All 61 tests passed across the three requested files. The run emitted the same two route-file warnings as round 3. `git diff --check origin/main...HEAD` passed. Verification was limited to the focused tests and source inspection. No application code, live grants or access settings were changed.

Verdict: ship
