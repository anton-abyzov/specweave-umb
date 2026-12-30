# 2092 Improve and simplify the Persi Jarvis settings

## Problem

The local Mac page shows two sets of controls. Starting, stopping and finding the shortcut require scrolling through technical descriptions. Classic has a second enable switch with an ambiguous name.

## Scope

Settings presentation, localization and isolated tests. Preserve both controllers, existing app behavior, route, search destinations, defaults, settings files, save patches, recipient consent, spending and permission boundaries. No changes to release work, providers, runtime, OS settings or installer. Stop at a reviewed green pull request. Do not merge, release or close as shipped.

## Acceptance Criteria

- [x] AC-01: The local Mac page starts with the controller choice, pending consent and session actions, including typing and the shortcut. Stop and pending action cancellation remain exposed.
- [x] AC-02: Model, speed, speech, voice, keys and spending are identifiable. Parser and timing details remain reachable. Classic controls and search anchors still work. Other targets keep the original classic-only experience.
- [x] AC-03: Legacy saved on and off, untouched version 1, explicit choices and JARVIS_2_ENABLED retain their precedence. Opening settings or expanding details saves nothing. Mode changes only send the existing choice patch.
- [x] AC-04: Switching recipients still requires agreement. Permission recovery, physical approval, paid-call caps and isolated credentials remain at least as visible, with no new prompts.
- [x] AC-05: New settings text is localized in every shipped language. Narrow and wide layouts have no horizontal overflow and keyboard users can reach the advanced controls.

## Acceptance evidence

The five criteria passed on `f14bc48f367ec2eafc4d8345ed8002a8bcf06e28` in isolated fixtures. No installed settings or live permissions were exercised. The evidence belongs to 2092 in the Persi report. Keep the increment active and the pull request open.

| Criterion | Checked behavior |
|---|---|
| AC-01 | Session order, pending consent, Stop in flight, physical approval and cancellation |
| AC-02 | Seven matching control lists, all 53 entries retained, search anchors and classic-only platform checks |
| AC-03 | Old v1 and v3 files, explicit and inherited selections, environment overrides, no writes on open or expand |
| AC-04 | Retry after failed load, recipient reapproval, separate drafts and key slots, permission recovery and cap validation |
| AC-05 | Nine languages, 26 key layouts including 320 px, 22 combined scenarios, keyboard access, 22 classic captures |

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

### T-02 Keep API key actions beside their field when space permits

- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/Jarvis2PreviewCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/jarvis-settings/mac.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/jarvis-settings/verify-mac.mjs | Test: node apps/web/tests/jarvis-settings/verify-mac.mjs <built-fixture> <evidence-directory>

Reproduce the wrapping reported on #2177, fix only the API key layout, and check all five criteria against the updated branch. Use isolated saved and empty key states. Keep both #2168 guards. Record release impact before any merge. No merge, deployment, restart, settings changes or closure.
