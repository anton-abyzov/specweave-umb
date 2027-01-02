<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=. base=5c1b784f49f046ed6c455ca441677aaff87131f9 head=64fc874ae975e23b2bd168623b0efc687c904e8d at=2026-12-06T19:24:31.196Z -->
# Review: 1685 Settings regrouped around Percy: five areas, one tabbed page each (Round 2)
Verdict: ship · risk: low · 6 files · 1 finding (0 critical, 0 high, 1 medium)
Reviewer context: fresh session (Gemini 4 Neon on Gemini CLI reviewing Claude Opus 5.5, PR #1357, branch `1685-settings-five-areas`, head `64fc874ae975e23b2bd168623b0efc687c904e8d`, diff `2c07f9628..64fc874ae`)

## Round 1 findings verified

1. **12 reachable mixed switches without `mixedWords` (high):** Fixed. `useMixedSwitch` is wired to every reachable multi-target `<Switch mixed={...}>` in `apps/web/src/components/settings/ProjectDefaultsSettings.tsx` (`:423`, `:624`, `:649`, `:783`, `:828`, `:978`), `apps/web/src/components/settings/SourceControlWritingSettings.tsx` (`:281`), `apps/web/src/components/settings/ProviderLimitSettings.tsx` (`:824`, `:854`, `:883`, `:936`), and `apps/web/src/components/settings/AdvisorSettings.tsx` (`:222`, `:296`). Each reader matches the field and schema decoding default (`autoApproveSubscriptionChange !== false`, `(c.advisor ?? DEFAULT_ADVISOR_SETTINGS)`), and every click when mixed sets the switch on for all targets (directly or after its confirmation dialog). `TaskRoutingSettings` and `ModelLanesSettings` were re-checked and are only mounted under single-machine `/settings/models`.
2. **`#diagnostics-section` lands nowhere (medium):** Fixed. `apps/web/src/components/settings/UpdatesSettingsPanel.tsx:678` now sets `id="diagnostics-section"` on the Tools section, while `#diagnostics` remains on the Diagnostics row at `:716`.
3. **Tab row remounts on key change and loses focus (medium):** Fixed. `apps/web/src/routes/settings.tsx:159-170` renders `SettingsAreaTabs` outside the keyed content wrapper, inside `AppSheet`'s flex column, so keyboard arrow navigation keeps focus across tab changes.
4. **Updates shows this Mac's update controls under another picked machine (medium):** Fixed for the Updates section. `apps/web/src/components/settings/UpdatesSettingsPanel.tsx:425-433` renders `ManagedUpdatesSection` for a non-primary picked machine instead of `UpdatePreferencesSection`.

## [medium] apps/web/src/components/settings/UpdatesSettingsPanel.tsx:504 Keep-awake rows still edit this Mac's local setting under another picked machine

On desktop (`isElectron === true`), `UpdatesSettingsPanel.tsx:504` (`keep-awake`) and `:517` (`keep-awake-battery`) gate only on `isElectron`, not on `!environment || environment.environmentId === primaryEnvironmentId` as line 425 does for `UpdatePreferencesSection`. Both `keepAwakeWhileWorking` and `keepAwakeOnBattery` are local `ClientSettings` (`packages/contracts/src/settings.ts:580-588`), read exclusively by `apps/web/src/components/desktop/KeepAwakeWhileWorking.tsx:79-83` for this desktop app (`primaryEnvironmentId`).

When the user opens `Machines > Updates` on desktop and selects a remote machine in the picker (`Set up on <remote>`), the `Power and background work` section still displays `Keep awake while sessions work` ("so turns on this machine keep running") and `Keep awake on battery`, and toggling them silently mutates this desktop's local sleep-hold setting instead of the picked machine's.

Fix: gate lines 504 and 517 on `isElectron && (!environment || environment.environmentId === primaryEnvironmentId)` (or note explicitly that they apply only to this desktop app).

## Checks verified

- Targeted tests (`cd apps/web && npx vp test run` on 12 settings and switch test files, including `AdvisorSettings.test.tsx`, `ProviderLimitSettings.test.tsx`, `SourceControlWritingSettings.test.tsx`, `ProjectDefaultsSettings.test.tsx`, `mixedSwitch.logic.test.ts`, `generalMovedAnchors.test.ts`, `settingsNavGroups.test.ts`, `settingsPageScope.test.ts`, `settingsSearch.test.ts`, `SettingsSidebarNav.active.test.ts`, `SettingsScopeSentence.test.tsx`, and `switch.mixed.test.tsx`): 12 files, 192 tests passed.
- Web typecheck (`cd apps/web && npx tsc --noEmit`): exited 0 (no errors).
- Worktree cleanliness (`git status --short` in `~/.specwithcode/m5/scratch/2026-12-06-settings-areas/specwithcode`): clean at `64fc874ae975e23b2bd168623b0efc687c904e8d`.

Nits: none.
