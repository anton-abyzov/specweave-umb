# 2092 Improve and simplify the Persi Jarvis settings

## Problem

The local Mac page shows two sets of controls. Starting, stopping and finding the shortcut require scrolling through technical descriptions. Classic has a second enable switch with an ambiguous name.

## Scope

Settings presentation, localization and isolated tests. Preserve both controllers, existing app behavior, route, search destinations, defaults, settings files, save patches, recipient consent, spending and permission boundaries. No changes to release work, providers, runtime, OS settings or installer. Stop at a reviewed green pull request. Do not merge, release or close as shipped.

## Acceptance Criteria

- [ ] AC-01: The local Mac page starts with the controller choice, pending consent and session actions, including typing and the shortcut. Stop and pending action cancellation remain exposed.
- [ ] AC-02: Model, speed, speech, voice, keys and spending are identifiable. Parser and timing details remain reachable. Classic controls and search anchors still work. Other targets keep the original classic-only experience.
- [ ] AC-03: Legacy saved on and off, untouched version 1, explicit choices and JARVIS_2_ENABLED retain their precedence. Opening settings or expanding details saves nothing. Mode changes only send the existing choice patch.
- [ ] AC-04: Switching recipients still requires agreement. Permission recovery, physical approval, paid-call caps and isolated credentials remain at least as visible, with no new prompts.
- [ ] AC-05: New settings text is localized in every shipped language. Narrow and wide layouts have no horizontal overflow and keyboard users can reach the advanced controls.

## Approach

Use public shortcut, type, voice and stop affordances retained by 2069 and verified in ChatGPT Learn. Follow the root-first hierarchy of 1709. Work from Persi's own settings rows against the post-2168 store and bridges. Test snapshots and patch calls with isolated older configs. Compare the same fixture before and after, without a live device.

## Decisions

### Asked

- Keep every function and the existing security boundaries. Hold the pull request unmerged.

### Defaulted

- Keep permission status, billing and agreement text inline. Put only parser and timings under Advanced.
- Keep classic settings mounted and keep their search anchors. Avoid a second mode preference.

### Open

- None for implementation.

## Tasks

### T-01 Simplify and verify the Jarvis settings page

- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.jarvis.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/Jarvis2PreviewCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/JarvisSettingsSections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/Jarvis2PreviewCard.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/JarvisSettingsSections.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/jarvis2SettingsCopy.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/jarvis2SettingsCopy.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/, repositories/anton-abyzov/specwithcode/apps/web/tests/jarvis-settings/, repositories/anton-abyzov/specwithcode/apps/web/tests/jarvis-speech/mocks.tsx | Test: node node_modules/vite-plus/bin/vp test run Jarvis2PreviewCard.test JarvisSettingsSections.test LiveAgentSettings.test Jarvis2ConfigStore.default.test LiveAgentConfig.test jarvis2SettingsCopy.test
