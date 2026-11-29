# Replace a model on every track and machine in one step

## Problem

The owner asked on November 28, 2026: "How can I change, for example, from GPT Sol 6.1 to 6.2 in all the tracks for all machines? Is it possible?"

Today it is not one step. Each saved track row (Daily, Complex, Review) is edited by hand: remove GPT-6.1 Sol, add GPT-6.2 Sol, put it back in its place, set its effort again. That is done once per track, again in every project that overrides a track, and again on each machine (M5, m4, m1, m3, linux-mini, win).

The "All machines" settings scope cannot help. A track that differs between machines shows as mixed and is read-only. A save there writes one list to every machine, which would overwrite the lists that differ. There is no sync of track lists between machines.

Evidence on M5, November 28, 2026:

- The machine's Daily list still names `gpt-6.1-sol` on Codex. At run time it already leads with GPT-6.2 Sol (`followNewestReleases`), and the row shows "Follows newest: GPT-6.2 Sol", but the saved list still says 6.1.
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
- [ ] AC-03: When the to-model is already on that track, the result keeps one entry, at the earlier of the two positions, and the preview says so. The list never holds the same model twice.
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
- D-02: rows already following the newer release at run time are still rewritten to the new name, so every list reads the same on every machine. The preview marks them "already ran as GPT-6.2 Sol".
- D-03: the "newer release" offer is a line in Settings > Models, not a popup or toast. No model changes until the person presses Apply.
- D-04: the review goes to GPT-6.2 Sol on Codex (other family than the Claude author), since Muse Wonder Full is near its limit and Gemini 4 Neon waits for December 1.

### Open

- none

## Tasks

### T-01 Planner for one machine
- AC: AC-01, AC-02, AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/modelReplace.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelReplace.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode/packages/shared && npx vitest run src/modelReplace.test.ts

### T-02 Writes, waiting queue and reconnect apply
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/modelReplaceWrites.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/modelReplaceWrites.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelReplaceSync.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/__root.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vitest run src/components/settings/modelReplaceWrites.test.ts

### T-03 Dialog, preview and newer-release offer
- AC: AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ReplaceModelDialog.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ReplaceModelDialog.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vitest run src/components/settings/ReplaceModelDialog.test.tsx

### T-04 Ship
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: gh pr checks in repositories/anton-abyzov/specwithcode for the 1564 PR
