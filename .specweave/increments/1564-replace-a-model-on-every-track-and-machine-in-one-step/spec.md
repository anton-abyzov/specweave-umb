# Replace a model on every track and machine in one step

## Problem

The owner asked on November 28, 2026: "How can I change, for example, from GPT Sol 6.1 to 6.2 in all the tracks for all machines? Is it possible?"

Today it is not one step. Each saved track row (Daily, Complex, Review) is edited by hand: remove GPT-6.1 Sol, add GPT-6.2 Sol, put it back in its place, set its effort again. That is done once per track, again in every project that overrides a track, and again on each machine (M5, m4, m1, m3, linux-mini, win).

The "All machines" settings scope cannot help. A track that differs between machines shows as mixed and is read-only. A save there writes one list to every machine, which would overwrite the lists that differ. There is no sync of track lists between machines.

Evidence on M5, November 28, 2026:

- The machine's Daily list still names `gpt-6.1-sol` on Codex. The row shows "Follows newest: GPT-6.2 Sol" and the lane router leads with the newer release (`followNewestReleases`), but `fitSavedTrackEntry` follows a family only for slugs the built-in order names, and the built-in Daily now names `gpt-6.2-sol`. So whether a launch starts on 6.1 or 6.2 depends on the path, and the saved list still says 6.1.
- This project's own Daily override already names `gpt-6.2-sol`.
- M5's Review list names `gpt-6.2-sol`.
- The built-in orders already name GPT-6.2 Sol.

So the same model reads differently per list and per machine, and nothing offers to bring the lists up to the newer release.

## Scope

In:

- A shared planner that takes one machine's settings and catalog plus a from-model and a to-model. It returns every affected track row (machine lists and project overrides), the rows it skips with a reason, and the writes.
- A "Replace a model" dialog in Settings > Models. It has a from-model and a to-model picker, "This machine" or "Every machine", and a preview of affected rows per machine before Apply. Apply offers Undo.
- Offline machines: the request is queued on this device and applied, through that machine's own server, when it next connects to this app.
- "Newer release" offer: when a saved track row names a model whose source lists a newer same-billing release, Settings > Models shows "GPT-6.2 Sol is out" with "Replace…". That button opens the dialog prefilled.

Out:

- Favorites, the per-model routes (`modelRoutes`), the thread model of non-Tracks projects, routines, and the `specweave-studio.json` file tier. These are not track rows. The file tier is read-only here.
- Server-to-server delivery. Each machine's settings change only through that machine's own settings write, from a connected window.
- An MCP tool for agents.

## Acceptance Criteria

- [ ] AC-01: For one machine's settings, the planner finds every saved entry that is the from-model (by model identity, on any source) in Daily, Complex and Review, and in every project override that stores those tracks. It replaces each entry in place with the to-model as that entry's own source lists it. The entry keeps its source and effort. Ultracode is kept only where the new model offers it.
- [ ] AC-02: The planner never writes a row that cannot run as asked. It skips the row, with the reason, when:
  - the row's source on that machine does not list the to-model;
  - the source holds it (per-token or unknown billing);
  - the to-model is a free model and the track is Complex or Review;
  - the row is an open-model route on Review.

  A built-in track (nothing saved) is never saved as a side effect. It is reported as "built-in order, already follows the newest release".
- [ ] AC-03: When the to-model is already on that track, the result keeps one entry, at the earlier of the two positions, and the preview says so. The list never holds the new model twice; other entries are never removed.
- [ ] AC-04: In Settings > Models, "Replace a model…" opens a dialog with from and to pickers and a "This machine" or "Every machine" choice. Before Apply it shows a preview per machine: track, the machine list or the project's name, the position, the old and new model, and every skipped row with its reason. Apply writes each machine through its own settings write. Lists that differ between machines are never overwritten with one list. A toast offers Undo for the machines that saved.
- [ ] AC-05: A machine that is offline, or that this window cannot write settings on, is listed as waiting with its reason. The request is kept on this device. When that machine next connects and grants settings write, the plan is recomputed against its settings at that time and applied. A waiting request can be cancelled, and it is dropped after 30 days.
- [ ] AC-06: When a saved track row on the shown machine names a model whose source lists a newer same-billing release (`newerOfFamily`), Settings > Models shows one line per old model, for example "GPT-6.2 Sol is out. 2 rows still name GPT-6.1 Sol." It has a "Replace…" button that opens the dialog with both models filled in. A release that costs money or reports unknown billing is never offered.

## Approach

1. Add `packages/shared/src/modelReplace.ts`, a pure planner with tests:
   - `planModelReplacement({ settings, providers, from, to })` returns `{ rows, skipped, builtIn, patch, projectEdits }`.
   - Matching uses `isSameModel` and `describeModel`.
   - Refusals reuse `sourceHold`, `isFreeTrackModel` and `isOpenModelRoute`.
   - Ultracode uses `trackEntryOffersUltracode` and `withTrackUltracode`.
   - Duplicates are resolved by keeping the first occurrence.
   - Project overrides are rewritten only for the keys and lanes the project stores.
   - `newerReleaseOffers(settings, providers)` feeds AC-06.
2. Add `pendingModelReplacements` to the client settings in `packages/contracts/src/settings.ts`. This is the device-local queue: the intent (from, to, and the machine ids still waiting, with a creation time), never a computed list.
3. Add `apps/web/src/components/settings/modelReplaceWrites.ts`. It turns one planner result into that machine's writes: a server patch with only the changed lanes and `adversarialReview.reviewers`, plus project override edits. It reuses `planProjectOverrideEdits` and `useRunScopedPlan`'s persistence and Undo.
4. Add `ReplaceModelDialog.tsx` (dialog and preview) and `NewerReleaseOffer`, both in a new file. They mount from `ModelTracksSettings.tsx` (already 1,134 lines, so only the mount point is added there).
5. Add `ModelReplaceSync.tsx`, mounted in `__root.tsx` beside `LinkedPlanSync`. It applies waiting requests when a machine connects with settings write.

Risks:

- Version skew: an older server ignores unknown option ids. The planner writes only existing settings keys (`modelLanes`, `adversarialReview`, `projectSettingsOverrides` through the existing override RPC), so an old server accepts the writes.
- Two windows on the same device apply the same request. The replacement is idempotent: the second run finds nothing to change.

## Decisions

### Asked

- none

### Defaulted (change any before sw-do)

- D-01: offline machines. The queue lives on the device that asked, in its client settings, and is applied by that device's app the next time the machine connects. Rejected: a new server-to-server push. It needs a peer route and must survive version skew. It would also write another machine's settings without that machine's own settings-write grant. The dialog says "Applies when m3 next connects to this app".
- D-02: rows whose source lists the new model as the saved model's newer release are rewritten like any other row, so every list names the same model on every machine. The preview marks them "newer release of the saved model".
- D-03: the "newer release" offer is a line in Settings > Models, not a popup or toast. No model changes until the person presses Replace. The per-row Update click from the November 20, 2026 newer-release decision (`decision_model_tracks.md`) is not on main yet; this bulk replace does not build it and does not block it.
- D-04: the review goes to GPT-6.2 Sol on Codex (other family than the Claude author), since Muse Wonder Full is near its limit and Gemini 4 Neon waits for December 1.
- D-05: a row is skipped whenever its source holds the new model (per-token or unknown billing), even if the old model was held there too. A replace never carries consent from one model to another; the person adds such a row by hand.
- D-06: a waiting machine is changed only after it has stayed connected for 10 seconds, so the plan reads that machine's own settings and not the copy this window cached before it went away. Each request is tried once per connection; a refused write waits for the next reconnect.

- D-07 (review round 1, `reports/review-gpt-6.2-sol.md`): a machine takes one waiting request at a time. The next is planned only after that machine's own settings come back with the first write in them. One window per device carries out the queue (Web Lock). Every queue change reads the stored value first (`updateStoredClientSetting`).
- D-08: Undo is built when it is pressed, against the machine's settings at that time. It restores only lists still equal to what the replace wrote and leaves the rest, saying how many. Undo also takes the machines this replace queued back off the queue.
- D-09: on a source whose models report billing one by one, a new model that reports none is held as unknown billing.

- D-10 (review rounds 2-6): only `updateStoredClientSetting` changes `pendingModelReplacements`. Every other client-settings save, under the same device lock, writes the queue as stored, so a tab or window with an older copy never brings a request back or drops one.
- D-11: a waiting write is planned from the machine's settings read live through `server.getSettings`, never from this window's cached config. A request refused for a grant, or whose read fails, is planned again when that machine's settings or this window's grants change.
- D-12: a custom model entry, a Pi source, or a source that reports billing per model needs positive billing evidence before a replace writes it.

### Open

- none

## Tasks

Tests run from the app branch's own checkout (scratch worktree `~/.specwithcode/m5/scratch/2026-11-28-replace-model/specwithcode` until merge, then `repositories/anton-abyzov/specwithcode`).

### T-01 Planner for one machine
- AC: AC-01, AC-02, AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/modelReplace.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelReplace.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode/packages/shared && corepack pnpm exec vp test run --config ../../vite.config.ts src/modelReplace.test.ts

### T-02 Writes, waiting queue and reconnect apply
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useSettings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/modelReplaceWrites.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/modelReplaceWrites.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelReplaceSync.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelReplaceSync.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/__root.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && corepack pnpm exec vp test run src/components/settings/modelReplaceWrites.test.ts src/components/settings/ModelReplaceSync.test.tsx

### T-03 Dialog, preview and newer-release offer
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ReplaceModelDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ReplaceModelDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/replace-model/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/replace-model/verify.mjs | Test: cd repositories/anton-abyzov/specwithcode/apps/web && corepack pnpm exec vp test run src/components/settings/ReplaceModelDialog.test.tsx

### T-04 Ship
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: gh pr checks in repositories/anton-abyzov/specwithcode for the 1564 PR
