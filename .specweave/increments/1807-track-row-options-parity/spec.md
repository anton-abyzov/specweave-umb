# Make every model track row offer the same options

## Problem

In Settings > Models > Tracks (December 11, 2026, M5) the rows do not match:

- Claude rows on Daily and Complex show an Ultracode chip beside the effort picker. The same Claude rows on Review show none.
- Effort labels mix casing: "Medium", "medium", "xhigh", "Extra High", "high". ACP agents (GitHub Copilot) name their levels by the raw id, and the effort picker prints the provider label as is.
- A Codex row the catalog does not list (gpt-6.3-astra) shows a three-line "Ultrafast is unavailable for this model or sign-in" text where other rows show a compact control.

The Review chip was hidden in 1441 on the premise that "a review launch takes only the model and effort from its row" (`ModelTracksSettings.tsx` comment, `docs/studio/claude-workflows.md`). The code does not do that: the reviewer order keeps every option of a saved Review entry (`withTrackEffort` replaces only effort), and `AdversarialReviewService`, review `delegate_task` and the Review-track limit continue launch with them. What it does not do is fit them to the model and account that run: a row moved to a newer release or another account keeps an Ultracode or speed that model may not list, and `delegate_task` then refuses the review with "Unknown option ultracode".

## Scope

In: one set of per-model row controls on every track card (Daily, Complex, Review, and every place the card is reused: Adversarial review settings, Project settings > Models, onboarding); the reviewer order fits Ultracode and Codex speed to the model that runs; canonical effort labels on the track picker; a compact unavailable-speed chip; docs.

Out: the cross-machine sync of the track setup (another worker); the Advisor and fallback-order settings, which hold no per-entry options the runtime reads (see D-03); reviews that name their model, which keep taking nothing from a row (1441 rule, unchanged); Anton's saved track and effort values.

## Acceptance Criteria

- [x] AC-01: A Review row whose own source lists the model with Ultracode shows the same Ultracode chip as Daily and Complex, in the same place, and saving it writes `ultracode: true` to that reviewer entry.
- [x] AC-02: A review picked from the Review order (adversarial review, review `delegate_task`, Review-track limit continue) launches with the row's Ultracode and Codex speed when the model that runs offers them, and without them when it does not; it is never refused for a stale option.
- [x] AC-03: The track effort picker shows canonical labels (Low, Medium, High, Extra High, Max) in the trigger and the list whenever the provider's label is just the level id, on every track.
- [x] AC-04: A Codex row with no speed choice shows a compact "Standard" chip with the reason in its tooltip, never the long Ultrafast sentence.
- [x] AC-05: Docs say Review rows carry Ultracode and which reviews take it; headless before and after screenshots of the Tracks page are saved in this increment's `reports/`.

## Approach

1. `packages/shared/src/adversarialReview.ts`: wrap each reviewer-order entry and alternate in `withRunnableTrackUltracode(fitCodexSpeed(...))`, the composition `resolveLaneRouting` already uses. `fallbackSelectionKey` ignores options, so dedup is unchanged.
2. `apps/web/src/components/settings/ModelTracksSettings.tsx`: drop the `track === "review"` guard; pass the track to `TrackUltracodeToggle` so the tooltip says "Reviews that run on this model" on Review. Effort trigger and items use the canonical label when the provider label equals the id.
3. `apps/web/src/components/settings/TrackCodexSpeed.tsx`: no speed descriptor renders the compact Standard chip with the reason in the tooltip.
4. Tests in `adversarialReview.test.ts`, `ModelTracksSettings.effort.test.tsx`; i18n phrases for new strings; `docs/studio/claude-workflows.md`.
5. Evidence: a sibling headless fixture `apps/web/tests/model-tracks/` copied from `model-usage-cards`, with Claude Ultracode descriptors, a Copilot Gemini row with id-named levels and an unlisted Codex row.

Risk: `ModelTracksSettings.tsx` is near the 1,500-line limit and the sync worker edits its hook wiring; this change touches only the row block and the two control components.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Review shows the option rather than hiding it, because the runtime already reads it (task brief).
- D-02 A review that names its model takes nothing from a Review row, the same rule Daily and Complex follow for a named launch (1441).
- D-03 Advisor and fallback order get no row controls: the advisor is one model setting, and a fallback move takes the options of the track row it lands on (`withTrackRowOptions`), so a control there would do nothing.
### Open
- none

## Tasks

### T-01 Reviewer order fits Ultracode and speed to the model that runs
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/adversarialReview.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/adversarialReview.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/adversarialReview.test.ts

### T-02 Same row controls and labels on every track
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/TrackCodexSpeed.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelTracksSettings.effort.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/ModelTracksSettings.effort.test.tsx

### T-03 Docs and headless before/after evidence
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/docs/studio/claude-workflows.md, repositories/anton-abyzov/specwithcode/apps/web/tests/model-tracks/, .specweave/increments/1807-track-row-options-parity/reports/ | Test: node apps/web/tests/model-tracks/verify.mjs <reports-dir> tracks-after.png --no-checks
