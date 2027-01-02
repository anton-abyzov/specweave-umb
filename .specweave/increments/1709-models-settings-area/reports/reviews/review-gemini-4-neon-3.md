<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=56411a9629e376585abd6c0e2687cf8f4a33851c head=8ec7d3347a2f733207bc2e1e61301b0162cfd6cb at=2026-12-29T06:24:41.239Z -->
# Review: 1709 Models settings area (Round 2)
Verdict: ship · risk: low · 6 files · 0 new blocking findings (4 deferred: 2 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity; author: Claude Opus 5.6)

- Reviewed repository: `/home/anton/.specwithcode/minisforum/scratch/2026-12-28-close-1558-1709/app-1709`
- Reviewed commit: `8ec7d3347a2f733207bc2e1e61301b0162cfd6cb` (PR #2204, base `717ad0468`, round 1 head `e624fe20af4fd0e53259d76adcddb98b5f15baa0`)
- Spec: `/srv/specwithcode/minisforum/worktrees/specweave-umb/specweave-studio-11d440b1/tidebreak-run/.specweave/increments/1709-models-settings-area/spec.md`

## Round 1 fixes verified

1. **Fixed (was High): mixed `Switch` preserves caller `aria-description`.**
   - Checked `apps/web/src/components/ui/switch.tsx:34-43`: when `mixed` is true, `about = props["aria-description"]` is appended after `hint` (`about ? `${hint} ${about}` : hint`). When `mixed` is false, `props` passes through untouched.
   - Checked all other `Switch` callers with `mixed=`: none pass `aria-description`, so `about` is `undefined` and their rendered markup is unchanged.
   - Verified with `apps/web/src/components/ui/switch.mixed.test.tsx` (2/2 passed) and `apps/web/src/components/ui/switch.test.tsx` (2/2 passed).

2. **Fixed (was High): automatic review note is keyboard-reachable.**
   - Checked `apps/web/src/components/settings/ModelTracksSettings.tsx:1395-1416`: the non-focusable `<span>` tooltip trigger inside `<label>` is removed. `Switch` keeps `aria-description={autoReviewNote}`, and the sibling `<PolicyTooltip>` button (`apps/web/src/components/settings/settingsLayout.tsx:219-244`, keyboard-focusable `<Button>`) carries `${autoReviewNote} ${tx(ADVERSARIAL_REVIEW_TIME_NOTE)}` with `aria-label` set to `tx("About {name}", { name: tx("Review each finished increment automatically") })`.
   - Verified both `"About {name}"` and `"Review each finished increment automatically"` exist in all 8 non-English locale files (all 9 languages total).
   - Verified with `apps/web/src/components/settings/ModelTracksSettings.test.tsx` (6/6 passed).

3. **Fixed (was Medium): `MachineDifferenceNote` checks per-machine provider availability, text-generation support, and custom models.**
   - Checked `apps/web/src/components/settings/MachineDifferenceNote.tsx:66-92`: `missingOn` applies `applyProviderInstanceSettings(deriveProviderInstanceEntries(providers), target.settings)` per target, requires `source?.enabled && source.isAvailable` (matching `apps/web/src/components/settings/useScopedModelAvailability.ts:34-46`), rejects `source.snapshot.supportsTextGeneration === false` for `textGenerationModelSelection`, and resolves per-machine custom models with `getCustomModelOptionsByInstance({ ...settings, ...target.settings }, providers)`.
   - Checked all callers of `MachineDifferenceNote` (`apps/web/src/routes/settings.model-defaults.tsx:17,21`): no breakage.
   - Verified with `apps/web/src/components/settings/MachineDifferenceNote.test.tsx` (5/5 passed).

## Acceptance criteria at `8ec7d3347a2f733207bc2e1e61301b0162cfd6cb`

All 8 active criteria still hold in code and focused tests (no running-app visual check was performed for this closure):

- **AC-03:** Met (`apps/web/src/components/settings/SettingsSidebarNav.tsx:174` uses `max-md:hidden`; `apps/web/src/components/settings/SettingsAreaTabs.tsx:74` uses `md:hidden`).
- **AC-04:** Met (`apps/web/src/routes/settings.model-usage.tsx:11-38` renders `UsageLimitsSection` for the picked machine and links to `/usage`).
- **AC-06:** Met (`apps/web/src/components/settings/SortableOrderList.tsx:111-300`, `apps/web/src/components/settings/ModelTracksSettings.tsx:715-727,1110-1165`).
- **AC-07:** Met (`apps/web/src/components/settings/ModelTracksSettings.tsx:505-643,730-747,832-869`, covered by `ModelTracksSettings.reorder.test.tsx`).
- **AC-08:** Met (`apps/web/src/components/settings/settingsSearch.ts:193-204`, `apps/web/src/components/settings/ModelSettingsPanel.tsx:73`, `apps/web/src/routes/settings.agents.tsx:32`).
- **AC-09:** Met (`apps/web/src/routes/settings.model-defaults.tsx`, `apps/web/src/routes/settings.agents.tsx:7-48`, `apps/web/src/routes/settings.model-overview.tsx:4-12`, `apps/web/src/components/settings/settingsSearchItems.ts:163-169,526-533,623-629`).
- **AC-10:** Met (`apps/web/src/components/settings/MachineDifferenceNote.tsx`, `apps/web/src/components/settings/machineDifference.logic.ts`).
- **AC-11:** Met (all 9 languages carry the new phrases; component tests cover the multi-source chain and two-machine difference note; focused settings, tour, and i18n tests pass; full web lint moved to 2094 AC-04 per D-07).

## Deferred findings (acceptable as recorded follow-ups)

Leaving round 1 findings 4 to 7 as open, recorded follow-ups does not break any acceptance criterion and is acceptable for closing 1709:

### [medium] apps/web/src/components/settings/ModelTracksSettings.tsx:693,748,788,835 moving a source to first collapses the expanded chain and drops focus
`key(row)` embeds `row.selection?.instanceId`. Promoting another source to position 1 via `runFirstOn` changes the row's React key, remounting `SortableOrderRow` (dropping keyboard focus) and invalidating `expanded === key(row)`. AC-07 still holds because the new first source is saved with Undo. Acceptable as a recorded follow-up.

### [medium] apps/web/src/components/settings/ModelTracksSettings.tsx:720-726,740-746,1115-1122 move toast fires before save resolves and double-toasts in a project part
`announceOrderMove` runs synchronously after calling `save(...)` without awaiting persistence, so a failed RPC still displays a success toast; inside a project part (`projectPart`), `useRunScopedPlan` also emits its own Undo toast. AC-06 still holds on Tracks and Sources. Acceptable as a recorded follow-up.

### [low] apps/web/src/components/settings/MachineDifferenceNote.tsx:151-166 "This machine only" can target a remote machine when the primary machine is offline
When the primary environment is disconnected, `environment` resolves to a connected remote machine; the button text still reads `"This machine only"`, though the adjacent text names the actual machine (`environment.label`). AC-10 still holds. Acceptable as a recorded follow-up.

### [low] apps/web/src/components/settings/settingsSearch.test.ts stale fixture and indirect test coverage for redirects, breakpoints, Undo, and offline text
AC-11's explicit component test requirements (source chain with multiple sources and machine-difference note with two machines) and i18n/tour/settings tests are covered and green. Acceptable as a recorded follow-up.

## Focused tests run

Ran via `node ../../node_modules/vite-plus/bin/vp test run` in `/home/anton/.specwithcode/minisforum/scratch/2026-12-28-close-1558-1709/app-1709/apps/web`:
- `MachineDifferenceNote.test.tsx` (5 passed), `ModelTracksSettings.test.tsx` (6 passed), `switch.mixed.test.tsx` (2 passed)
- `switch.test.tsx` (2 passed), `sortableOrder.logic.test.ts` (4 passed), `machineDifference.logic.test.ts` (4 passed), `settingsSearch.test.ts` (40 passed), `guidedTour.logic.test.ts` (17 passed), `GuidedTour.test.tsx` (12 passed), `i18n.test.ts` (404 passed), `localeLoading.test.ts` (6 passed), `modelUsageCards.test.ts` (9 passed), `retiredPhrases.test.ts` (3 passed)
- `ModelTracksSettings.reorder.test.tsx` (1 passed), `settingsNavGroups.test.ts` (2 passed), `modelOverview.logic.test.ts` (4 passed), `ModelProviderStrip.test.tsx` (10 passed)
- Total: 17 test files, 531 tests passed.

Nits: `apps/web/src/components/settings/MachineDifferenceNote.tsx:88` spreads `...source.models` ahead of `...(added ?? [])`, so a custom model removed in `target.settings` remains treated as present until the next provider probe clears `isCustom: true` rows (filtering `!entry.isCustom` on `source.models` avoids that window).

Verdict: ship
