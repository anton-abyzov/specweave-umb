# Project model settings follow the global setup unless customized

## Problem

The owner, December 9, 2026, looking at Project settings for specweave: "It seems like each project has its own settings for models. Is it kind of overriding it, or is it inheriting it from the parent? Shall we have this kind of switch? Rethink this whole concept ... For project settings, maybe we could do it similar to what we have in global settings. I would maybe put models as a separate item."

What the code does is sound: a project inherits each part of the model setup from its machine's global settings and overrides only the parts it changed (`resolveProjectSettings`). What the page shows hides that. Evidence in `reports/current-state.md`:

- Project settings > General renders a full editable copy of Daily, Complex and Review. Nothing marks which parts are the project's own. specweave on M5 owns two parts (Daily, reviewer order) and follows the rest; the page looks the same either way.
- Any edit silently makes that part the project's own on every connected machine, and it stops following global.
- No control returns a part to following. "Use the built-in order" saves an empty list as the project's choice, and the review reset saves Off.
- The review switch reads "On for 2 of 6 copies". The project sets nothing; two machines (M5, m4) have the global switch on and four have it off. "Copies" is not a word the owner uses, and one click would write the project's own On to four machines.
- General holds name, coordinator model, three tracks, limits, review, advisor, pause and delete in one scroll, while global Settings has Models as its own area (1709).

## Scope

In: a Models item in the Project settings side navigation; a read-only "Using your global setup" view by default; an explicit Customize switch with per-part Customize and Reset to global; the automatic review choice as Follow global, On or Off; machine names instead of "copies" where machines disagree; a reset that restores following for one track or one review field; matching labels in Settings > Projects > Overrides; phrases, tests and headless screenshots.

Out: what global Settings > Models looks like and the "Use one model setup on all your machines" card (1732 and 1711 own `SharedModelSetupCard.tsx`, `ShareSetupChoice.tsx`, `machineSetupDiff.ts`); syncing project overrides between machines (1390); which threads the automatic review covers (1418 AC-01); any change to saved settings on any machine; the phone apps.

## Acceptance Criteria

- [ ] AC-01: The Project settings side navigation lists General, Models, Instructions, Environment, Usage and Routines (the personal assistant keeps Services after Instructions). General holds name and icon, goal, pause and delete. Every model row that was on General renders on Models, and a search result or saved link to one of those rows opens it there.
- [ ] AC-02: A project with no model part of its own shows "Using your global setup", the Customize switch off, and one read-only line per part (Daily, Complex, Review, Automatic review, When a limit hits, Advisor) with the value it resolves to on the machine in view, plus a link to global Settings > Models. No track editor renders.
- [ ] AC-03: With Customize on, each part that follows global shows its line, a "Global" chip and a Customize button; pressing it opens that part's editor seeded with the global value, and nothing is saved until the first change. The switch is on whenever any connected machine holds a model part for the project, or the person turned it on in this dialog. No new setting is stored for it.
- [ ] AC-04: A part the project owns shows a "This project" chip, the global value in one line, the sentence that it does not follow changes made there, and "Reset to global". Reset removes only that part from the project on every connected machine, so the part follows again, and offers Undo. It never saves Off or an empty list. A part whose saved value equals global's current value is marked "Same as global now".
- [ ] AC-05: Turning Customize off while parts are owned asks once, naming the parts and machines, then resets all of them with Undo. Machines that are offline are named as not changed.
- [ ] AC-06: Automatic review on a project is a three-way choice: Follow global (showing On or Off as resolved), On, Off. Follow removes the project's own value. The choice writes the same value to every connected machine.
- [ ] AC-07: No project-scope control says "copies". When the machines hold different values for a part, the part says which machines have which value, by machine name. For a difference in the project's own parts it offers "Use this on all N machines"; for a difference in the machines' global values it links to the shared setup card in global Settings > Models instead of adding a second control.
- [ ] AC-08: A project in One model mode shows the mode choice and its model on Models, and the same follow, Customize and Reset behaviour for When a limit hits, Review and Advisor.
- [ ] AC-09: The automatic review description, at global and project level, says which threads it covers: threads a person starts, and any thread whose own review is On.
- [ ] AC-10: Settings > Projects > Overrides names model parts with the same labels (Daily track, Complex track, Reviewer order, Automatic review, Review depth) and resets one part at a time.
- [ ] AC-11: New phrases are translated in the 8 catalogs; unit tests cover the part model (owned, follows, same as global, differs by machine) and the reset plans; a headless fixture captures Models for a project that follows, one that owns two parts with machines disagreeing, and One model mode, in light, dark and at 390 px; every touched file stays under 1,500 lines.

## Approach

All code is in `repositories/anton-abyzov/specwithcode`. Mockups: `reports/mockups.html`, captured as `reports/mockups-light-980.png`, `reports/mockups-dark-980.png`, `reports/mockups-light-390.png`.

Concept. Three levels, one rule: Global (Settings > Models) → Project → Thread. Each level follows the one above unless it says otherwise, and the narrower choice wins. Thread already works this way for review and advisor (1419). This increment makes Project show and behave the same.

Parts and their storage (no contract change):

| Part | Stored as |
|---|---|
| Daily track | `modelLanes.routine` |
| Complex track | `modelLanes.complex` |
| Reviewer order | `adversarialReview.reviewers` |
| Automatic review | `adversarialReview.autoOnFeatureComplete` |
| Review depth | `adversarialReview.tier` |
| When a limit hits | the `providerLimit*` keys |
| Advisor | `advisor` fields |

1. Part model, `apps/web/src/components/studio/projectModelParts.logic.ts` (new). From the scope's targets (one per machine) it returns, per part: owned or follows on each machine, the resolved value, the machine's global value, whether an owned value equals global, and whether machines disagree (in the project's own value, or in global). Pure, unit tested.
2. Field reset, `apps/web/src/components/settings/scopedSettings.ts`. `PROJECT_FIELD_SETTING_KEYS` gains `modelLanes` and `adversarialReview`, so `planScopedSettingFieldClear` drops one lane or one review field and clears the key when it was the last (`projectOverrideFieldClearChange` already does this for `advisor`). "Use this on all N machines" is `planProjectOverrideEdits` with the value from the machine in view.
3. Models tab, `apps/web/src/components/studio/ProjectModelsTab.tsx` (new) with `ProjectModelPart.tsx`. The banner, the switch, one row per part. An owned or opened part renders the existing editor: `<ModelTracksSettings tracks={[track]} sources={false} reviewSwitch={false} />` for a track, `ProviderLimitSettings`, `AdvisorSettings`. `ModelTracksSettings.tsx` is used as it is, not edited.
4. `ProjectWorkspaceSettings.tsx` loses its model block (lines 644 to 725 on `8832971d8`) to the new tab; `projectSettingsSearch.logic.ts` gains the `models` tab, moves the model rows to it, and relabels `memory` as Instructions (the tab id stays, so links hold).
5. Automatic review, `ProjectAutoReviewChoice.tsx` (new): the three-way control and the machine-difference note. `AdversarialReviewSettings.tsx` keeps the depth row; its project-scope switch and reset are no longer rendered in the dialog. `mixedSwitch.logic.ts`: the `copies` wording becomes machine names ("On for M5 and m4").
6. Overrides list labels, `projectOverrideRows.ts`.
7. Phrases, docs (`docs/studio/adversarial-review.md`, the project settings page), fixture `apps/web/tests/project-models`.

Rejected:
- A stored "customized" flag per project. A flag can disagree with what is saved; deriving the switch from the saved parts cannot.
- Copying global into the project when Customize turns on. That is the snapshot behaviour the owner is asking to get rid of; a part becomes the project's own only when it is edited.
- Removing project-level model settings. specweave uses them (a cheaper Daily track, a Neon-only reviewer order), and the storage already supports per-part inheritance.
- Keeping the switch and renaming "copies" to "machines". The count still hides that the project set nothing; the three-way choice plus machine names says what is true.
- A second "make machines the same" control in Project settings. The shared setup card (1711, reworked by 1732) owns that.

Risks. Machines on a server without `projectTrackOverrides` store whole objects, so a part reset there clears the whole key; the part model reads capability and says so. An offline machine keeps its old parts until Project settings is opened again with it connected.

Coordination. 1732 ("Readable model setup picker") edits the shared setup card and its diff file. This increment does not touch those files or `ModelTracksSettings.tsx`, and links to the card by its anchor.

## Decisions

### Asked
- none yet. The owner asked for a design to approve before any build.

### Defaulted (change any before sw-do)
- D-01: One Customize switch for the page plus Customize and Reset per part (frames A and B). The default view stays a short read-only summary, which is the main gain.
- D-02: The switch is derived from saved parts; nothing new is stored.
- D-03: The Memory tab is labelled Instructions, to match global Settings; memory stays a section inside it.
- D-04: The coordinator model moves from General to Models.
- D-05: Tracks or One model stays a per-project choice shown on Models, not a part that follows global (1653 writes it explicitly for every project).
- D-06: No saved setting is changed by the release. Parts the project already owns show as "This project" and wait for the owner's reset.

### Open (owner)
- D-07: Approve this design to build.
- D-08: Should automatic review be on everywhere? Today it is on for M5 and m4 and off for win, linux-mini, m1 and m3. Recommended: turn on the shared setup (1711) from M5, which makes Review one value on all six. That is the owner's click in Settings > Models > Tracks.
- D-09: Should the automatic switch also cover work a coordinator hands to workers (1418 AC-01)? Today it covers only threads the owner starts, so in this project the reviews come from workers asking for them. Recommended: yes, as its own increment, so the switch means what its label says.
- D-10: specweave's own parts. Keep the cheaper Daily track (Opus 5.5, Sonnet 5.5) and the Neon-only reviewer order as project choices, or reset them to global once the shared setup holds the same lists? Recommended: keep the reviewer order rule global (it is a standing rule for every project) and reset the project's copy; keep Daily as the project's own.

## Review

- pending: Gemini 4 Neon review of this design

## Tasks

### T-01 Part model and per-part reset
- AC: AC-03, AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectModelParts.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectModelParts.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scopedSettings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scopedSettings.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/projectModelParts.logic.test.ts apps/web/src/components/settings/scopedSettings.test.ts

### T-02 Models tab: follow view, Customize, Reset
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectModelsTab.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectModelPart.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectModelsTab.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsSearch.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsSearch.logic.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio

### T-03 Automatic review choice and machine names
- AC: AC-06, AC-07, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAutoReviewChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AdversarialReviewSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AdversarialReviewSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/mixedSwitch.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/mixedSwitch.logic.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/AdversarialReviewSettings.test.tsx apps/web/src/components/settings/mixedSwitch.logic.test.ts

### T-04 Overrides list labels, phrases, docs, fixture
- AC: AC-10, AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/projectOverrideRows.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/docs/studio/adversarial-review.md, repositories/anton-abyzov/specwithcode/apps/web/tests/project-models | Test: node apps/web/tests/project-models/verify.mjs

### T-05 Pull request, review on Gemini 4 Neon, merge
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09, AC-10, AC-11 | Files: repositories/anton-abyzov/specwithcode | Test: gh pr checks --repo anton-abyzov/specwithcode --required
