# Project model settings follow the global setup unless customized

## Problem

The owner, December 9, 2026, looking at Project settings for specweave: "It seems like each project has its own settings for models. Is it kind of overriding it, or is it inheriting it from the parent? Shall we have this kind of switch? Rethink this whole concept ... For project settings, maybe we could do it similar to what we have in global settings. I would maybe put models as a separate item."

What the code does is sound: a project inherits each part of the model setup from its machine's global settings and overrides only the parts it changed (`resolveProjectSettings`). What the page shows hides that. Evidence in `reports/current-state.md`:

- Project settings > General renders a full editable copy of Daily, Complex and Review. Nothing marks which parts are the project's own. specweave on M5 owns two parts (Daily, reviewer order) and follows the rest; the page looks the same either way.
- An edit silently makes that part the project's own on every connected machine where the new value differs from what that machine resolves to, and the part stops following global there. Machines where it happens to match keep following, so one edit leaves the machines in two states.
- No control returns a part to following. "Use the built-in order" saves an empty list as the project's choice, and the review reset saves Off.
- The review switch reads "On for 2 of 6 copies". The project sets nothing; two machines (M5, m4) have the global switch on and four have it off. "Copies" is not a word the owner uses, and one click would write the project's own On to four machines.
- General holds name, coordinator model, three tracks, limits, review, advisor, pause and delete in one scroll, while global Settings has Models as its own area (1709).

## Scope

In: a Models item in the Project settings side navigation; a read-only "Using your global setup" view by default; an explicit Customize switch with per-part Customize and Reset to global; the automatic review choice as Follow global, On or Off; machine names instead of "copies" where machines disagree; writes and resets that mean the same on every machine; matching labels in Settings > Projects > Overrides; phrases, tests and headless screenshots.

Out: what global Settings > Models looks like and the "Use one model setup on all your machines" card (1732 and 1711 own `SharedModelSetupCard.tsx`, `ShareSetupChoice.tsx`, `machineSetupDiff.ts`); syncing project overrides between machines (1390); which threads the automatic review covers (1418 AC-01); any change to saved settings on any machine at release; the phone apps.

## Acceptance Criteria

- [ ] AC-01: The Project settings side navigation lists General, Models, Instructions, Environment, Usage and Routines (the personal assistant keeps Services after Instructions), and each item shows its label from `PROJECT_SETTINGS_TAB_LABELS`. General keeps name and icon, goal, auto-continue, the assistant, sharing and worker-machine rows, SpecWeave, pause, archive, the Overrides list and delete. Coordinator model (Persi's model on the personal assistant), the Tracks or One model choice, the tracks, When a limit hits, Review and Advisor render on Models, and a search result or saved link to one of those rows opens it there.
- [ ] AC-02: Models starts with two rows that are the project's own and sit outside Customize: Coordinator model, saved with the dialog's Save button as today, and "New threads use: Tracks or One model", read from all connected machines and shown as differing by machine name when they disagree. Below them, a project with no model part of its own shows "Using your global setup", the Customize switch off, and one read-only line per part with the value it resolves to on the machine in view, plus a link to global Settings > Models. The parts are Daily, Complex, Review order, Automatic review, Review depth, When a limit hits and Advisor, each its own row. No editor renders. With Customize on, each part that follows global on every connected machine shows its line, a "Global" chip and a Customize button. Pressing it opens that part's editor holding the global value as a draft in the dialog; nothing is saved until the person changes it. The switch is on when any connected machine holds a model part for the project, or the person turned it on in this dialog; it stays on after the last owned part is reset, until the person turns it off or closes the dialog. Turned on with nothing owned, it says that a part becomes the project's own when it is changed. No new setting is stored for it.
- [ ] AC-03: Saving a part writes the project's own value for that part to every connected machine that holds the project, including machines where the value equals what they resolve to now, so the part is owned everywhere or nowhere. A part owned on at least one connected machine shows a "This project" chip, the global value in one line, the sentence that it does not follow changes made there, and "Reset to global". When only some machines own it, or they own different values, the row names the machines for each state, edits start from the value of the machine in view (or of the first owning machine when the one in view follows), and offers "Use this on all N machines". Reset removes only that part on every connected machine, so it follows again, and offers Undo. It never saves Off or an empty list. A part whose saved value equals global's current value is marked "Same as global now". The track editor inside a project part has no "Use the built-in order" button, and a difference in one review field does not lock another field's editor.
- [ ] AC-04: On a machine whose server stores a project's tracks or review as a whole value (no `projectTrackOverrides` capability), resetting one part clears the whole key there, and the confirmation names that machine and the other parts that reset with it. No partial value is ever written to such a server. Turning Customize off while parts are owned asks once, naming the parts and machines, then resets all of them with Undo. Every write and reset on Models (AC-03 to AC-05) names the machines that are offline or could not be written as not changed, and the row keeps showing them as differing when the dialog is next opened with them connected.
- [ ] AC-05: Automatic review on a project is a three-way choice: Follow global (showing On or Off as resolved), On, Off. On and Off write the project's own value to every connected machine, also where global already has that value. Follow removes it. The personal assistant has no increments, so its Models shows no Automatic review row. The automatic review description, at global and project level, says which threads it covers: threads a person starts, and any thread whose own review is On.
- [ ] AC-06: No project-scope text says "copies", including the fallback hint. When machines hold different values the row names them by machine name, at most three inline and the rest as "+N more" with the full list in the hover text, joined in the language's list form. A difference in the machines' global values links to global Settings > Models at `#shared-model-setup` instead of adding a second control. A project on one machine shows no machine notes and no "Use this on all N machines". A project in One model mode shows its model for new threads on Models with the dialog's Save, and the same follow, Customize and Reset behaviour for When a limit hits, Review order, Automatic review, Review depth and Advisor. The personal assistant shows "Persi's model" and "Recommended model for topics" the same way.
- [ ] AC-07: Settings > Projects > Overrides lists model parts one per row with the same labels (Daily track, Complex track, Reviewer order, Automatic review, Review depth), and resets and undoes one part at a time under the rules of AC-05 and AC-06.
- [ ] AC-08: New phrases are translated in the 8 catalogs; unit tests cover the part model (owned, follows, same as global, owned on some machines, differing global, one machine, offline, whole-value server) and the write and reset plans; a headless fixture captures Models for a project that follows, one that owns two parts with machines disagreeing, One model mode and the personal assistant, in light, dark and at 390 px; every touched file stays under 1,500 lines.

The 14 criteria reviewed in rounds 1 to 3 were grouped into these 8 at close on December 9, 2026, with their text unchanged. The reviews cite the old numbers: 01 is AC-01; 02 and 03 are AC-02; 04 and 05 are AC-03; 06, 07 and 08 are AC-04; 09 and 12 are AC-05; 10 and 11 are AC-06; 13 is AC-07; 14 is AC-08.

## Approach

All code is in `repositories/anton-abyzov/specwithcode`; line numbers are at `origin/main` `8832971d8`. Mockups: `reports/mockups.html`, captured as `reports/mockups-light-980.png`, `reports/mockups-dark-980.png`, `reports/mockups-light-390.png`.

Concept. Three levels, one rule: Global (Settings > Models) → Project → Thread. Each level follows the one above unless it says otherwise, and the narrower choice wins. Thread already works this way for review and advisor (1419). This increment makes Project show and behave the same.

Parts and their storage (no contract change):

| Part | Stored as |
|---|---|
| Daily track | `modelLanes.routine` |
| Complex track | `modelLanes.complex` |
| Reviewer order | `adversarialReview.reviewers` |
| Automatic review | `adversarialReview.autoOnFeatureComplete` |
| Review depth | `adversarialReview.tier` |
| When a limit hits | the `providerLimit*` keys, as one part |
| Advisor | `advisor` fields, as one part |

Not parts: Coordinator model (`workspaceSettings.coordinatorModelSelection`, the dialog's draft Save, `ProjectWorkspaceSettings.tsx:344-368`) and Tracks or One model (`threadModelMode`, a per-project choice that 1653 writes explicitly; its Reset keeps clearing the override as 1653 scope item 4 says). They render above the parts and never change with Customize.

1. Part model, `apps/web/src/components/studio/projectModelParts.logic.ts` (new). From the scope's targets (one per machine) it returns, per part: which machines own it and with what value, the resolved value, each machine's global value, whether an owned value equals global, whether the machines' global values differ, which machines are offline, and which store whole values. Pure, unit tested.
2. Writes, `apps/web/src/components/settings/scopedSettings.ts`:
   - `planProjectPartSet` (new): writes the named fields of `modelLanes`, `adversarialReview` or `advisor` into each member's entry as `{ ...own, ...fields }`, without the `changedFields` filter that `planScopedSettingsPatch` applies (`:391-403`, `:661-671`), so a value equal to global is still stored. On a whole-value server it writes the complete object, as `planScopedSettingsPatch` does there today.
   - `PROJECT_FIELD_SETTING_KEYS` gains `modelLanes` and `adversarialReview`, and `planScopedSettingFieldClear` takes each member's capabilities: with `projectTrackOverrides` it drops the one field (`projectOverrideFieldClearChange`); without it, it emits `{ clear: [key] }` and reports the sibling parts that reset, never a partial `set`.
   - Undo for both is `planProjectOverrideEdits` with the entries as they were.
3. Models tab, `apps/web/src/components/studio/ProjectModelsTab.tsx` (new) with `ProjectModelPart.tsx`: the two own rows, the banner, the switch, one row per part. `ProjectWorkspaceSettings.tsx` loses lines 641 to 725 to it, keeps auto-continue (`:726-741`) and the Overrides list (`:832`) on General, and renders tab labels from `PROJECT_SETTINGS_TAB_LABELS` (`:566-569` capitalizes the id today). `usesTracks` (`:269-272`) reads the scoped targets, not one machine. `projectSettingsSearch.logic.ts` gains the `models` tab, moves the model rows to it, and labels `memory` as Instructions (the id stays, so links hold).
4. Track editor in a part, `apps/web/src/components/settings/ModelTracksSettings.tsx`: a `projectPart` mode that hides "Use the built-in order" (`:855-858`), takes the draft value and an `onSave` from the part instead of `updateSettings`, and decides its locked state from `scopedSettingFieldMixed` for its own field, not the whole key (`:1116-1117`, `:1219`). Global Settings renders it as before. 1732 does not edit this file (asked; see Coordination).
5. Automatic review, `ProjectAutoReviewChoice.tsx` (new): the three-way control over `planProjectPartSet` and the field clear. `AdversarialReviewSettings.tsx` keeps the depth row; its project-scope switch and reset are no longer rendered in the dialog. `mixedSwitch.logic.ts`: the `copies` label and hint and `MIXED_SWITCH_HINT` name machines, capped at three with "+N more", joined with `Intl.ListFormat`.
6. Link target, `apps/web/src/components/settings/ModelSettingsPanel.tsx:56`: wrap the card in `<div id="shared-model-setup">`. The card's own files are not touched.
7. Overrides list, `projectOverrideRows.ts`, `ProjectOverrides.tsx`, `settingValueLabels.ts`: rows keyed by part for `modelLanes` and `adversarialReview`, clear and undo through the field helpers of step 2.
8. Phrases, docs (`docs/studio/adversarial-review.md`, the project settings page), fixture `apps/web/tests/project-models`.

Rejected:
- A stored "customized" flag per project. A flag can disagree with what is saved; deriving the switch from the saved parts cannot.
- Copying global into the project when Customize turns on. That is the snapshot behaviour the owner is asking to get rid of; a part becomes the project's own only when it is edited.
- Removing project-level model settings. specweave uses them (a cheaper Daily track, a Neon-only reviewer order), and the storage already supports per-part inheritance.
- Keeping the switch and renaming "copies" to "machines". The count still hides that the project set nothing; the three-way choice plus machine names says what is true.
- A second "make machines the same" control in Project settings. The shared setup card (1711, reworked by 1732) owns that.
- Using `ModelTracksSettings` unedited inside a part. Its built-in-order button, whole-key lock and `updateSettings` writes each break a criterion above (review round 1).

Risks. An offline machine keeps its old parts until Project settings is opened again with it connected; AC-04 keeps that visible. `ModelTracksSettings.tsx` is 1,302 lines, so the project-part mode must stay small or move rows into a sibling file.

Coordination. 1732 ("Readable model setup picker") edits the shared setup card, its choice file and its diff file. This increment touches none of them. It does edit `ModelTracksSettings.tsx` and `ModelSettingsPanel.tsx` (one wrapper), which 1732 was asked to confirm it leaves alone; if 1732 has them open when the build starts, step 4 and step 6 wait for its merge.

## Decisions

### Asked
- D-08: Build this design → approved by the owner in the worker thread, December 9, 2026 ("Let's go ahead and complete the job").

### Defaulted (change any before sw-do)
- D-01: One Customize switch for the page plus Customize and Reset per part (frames A and B). The default view stays a short read-only summary, which is the main gain.
- D-02: The switch is derived from saved parts; nothing new is stored.
- D-03: The Memory tab is labelled Instructions, to match global Settings; memory stays a section inside it.
- D-04: The coordinator model moves from General to Models and keeps the dialog's Save.
- D-05: Tracks or One model stays a per-project choice shown on Models, outside Customize, with 1653's behaviour unchanged.
- D-06: No saved setting is changed by the release. Parts the project already owns show as "This project" and wait for the owner's reset.
- D-07: A project part is owned on every connected machine or none (AC-03), so "Use this on all N machines" is only needed for what exists before this ships and for machines that were offline.

### Open
- none

### For the owner, outside this build
- D-09: Should automatic review be on everywhere? Today it is on for M5 and m4 and off for win, linux-mini, m1 and m3. Recommended: turn on the shared setup (1711) from M5, which makes Review one value on all six. That is the owner's click in Settings > Models > Tracks. → approved by the owner on December 9, 2026 ("Go ahead with all recommended approaches"). Carried out per machine instead of through the shared setup: turning that on writes Tracks, Sources, Review, advisor and fallback from one machine to all, and M5's lists name provider instances the other machines do not have. Each machine's global switch is set to On in its own settings.
- D-10: Should the automatic switch also cover work a coordinator hands to workers (1418 AC-01)? Today it covers only threads the owner starts, so in this project the reviews come from workers asking for them. Recommended: yes, as its own increment, so the switch means what its label says. → approved December 9, 2026; taken up as 1418 AC-01 in its own thread.
- D-11: specweave's own parts. Keep the cheaper Daily track (Opus 5.5, Sonnet 5.5) and the Neon-only reviewer order as project choices, or reset them to global once the shared setup holds the same lists? Recommended: make the Neon-only reviewer order the global one (it is a standing rule for every project) and reset the project's copy; keep Daily as the project's own. → approved December 9, 2026. The global reviewer order is set to Gemini 4 Neon on each machine with that machine's own provider instances, the project's copy is removed where the global order is Neon-only, and Daily stays the project's own.

## Review

- reviewer: google (gemini-4-neon)

Design review on Gemini CLI. Round 1 on `a967bed184`: revise, 3 critical, 4 high, 3 medium (`reports/reviews/review-gemini-4-neon-1.md`). All ten were checked against `origin/main` and folded into this spec.

Round 2 on `98b5a29415`: revise, 1 critical, 4 high, 2 medium, 1 low (`reports/reviews/review-gemini-4-neon-3.md`). Settled in the build:

- Critical 1 (three parts still saved only where the value differs): fixed at the hook, not per editor. Inside a part (`projectPartMode.tsx`) `useUpdateScopedSettings` plans with `{ explicit: true }`, and rows drop their "Mixed" lock, inheritance chain and own reset, so Advisor, When a limit hits and Review depth write every machine without changes to their files. `autoApproveSubscriptionChange` is in the limits part. In One model mode `RecommendedModelProviders` stays with the model for new threads, outside Customize.
- High 2 (Overrides rows): part rows have their own id, Undo restores the whole stored key, a whole-value server asks first, and Edit opens Models.
- High 3 (offline machines): every part save and reset names the machines it could not reach (`unreachableScopeMachines`, `projectPartNotice`), and the page lists them.
- High 4: `SharedModelSetupCard` sits in `SettingsSearchTarget id="shared-model-setup"`.
- High 5: the page reads Tracks or One model from the machine in view and names the machines when they disagree.
- Medium 6: search rows and anchors follow the new page. Medium 7 and Low 8 (mockup frame B, a stale line number): not changed; the headless fixture screenshots in `reports/fixture/` replace the mockups as the reference.

Code review of PR 1436 on Gemini 4 Neon. Round 1: revise, 3 high, 4 medium, 2 low (`reports/reviews/review-gemini-4-neon-4.md`), all fixed in `bad6d8a5e`. Round 2: revise, 1 high (automatic review when the machine in view follows global and another machine owns the value), fixed in `fcb6edf94`. Round 3 on `fcb6edf94`: ship, 0 findings (`reports/review.md`). Merged as `24e4091e8f`.

Proof limits: the fixture uses stand-ins for the limits, review depth and advisor editors, and nothing was run against the live app or real machines.

## Tasks

### T-01 Part model, explicit part writes, capability-aware reset
- AC: AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectModelParts.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectModelParts.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scopedSettings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scopedSettings.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio/projectModelParts.logic.test.ts apps/web/src/components/settings/scopedSettings.test.ts

### T-02 Models tab: own rows, follow view, Customize, Reset, track editor in a part
- AC: AC-01, AC-02, AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectModelsTab.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectModelPart.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectModelsTab.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsSearch.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectSettingsSearch.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/studio apps/web/src/components/settings/ModelTracksSettings.test.tsx

### T-03 Automatic review choice, machine names, link target
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectAutoReviewChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AdversarialReviewSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AdversarialReviewSettings.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/mixedSwitch.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/mixedSwitch.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelSettingsPanel.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/AdversarialReviewSettings.test.tsx apps/web/src/components/settings/mixedSwitch.logic.test.ts

### T-04 Overrides list by part, phrases, docs, fixture
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/projectOverrideRows.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/projectOverrideRows.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectOverrides.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProjectOverrides.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingValueLabels.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/docs/studio/adversarial-review.md, repositories/anton-abyzov/specwithcode/apps/web/tests/project-models | Test: node apps/web/tests/project-models/verify.mjs

### T-05 Pull request, review on Gemini 4 Neon, merge
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode | Test: gh pr checks --repo anton-abyzov/specwithcode --required
