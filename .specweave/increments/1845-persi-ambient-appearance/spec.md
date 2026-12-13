# Implement Persi desktop ambient light and accessible spacing

## Problem

The approved desktop study in 1840 needs to work on real project and chat screens with matching light and dark geometry, readable text and visible keyboard focus.

## Scope

Add a desktop appearance preference and static lighting to the existing web renderer. Preserve machine identities, navigation, native fonts, user scaling, custom themes and layout behavior. No changes to message data or native window management.

## Acceptance Criteria

- [ ] AC-01: Appearance offers Off, Subtle and Rich. Older profiles decode to Off and the setting survives reload and reset.
- [ ] AC-02: Both default appearances use the same inset spacing, readable chat typography, selected row marker and visible keyboard focus. Custom themes and opaque or high contrast preferences retain solid panes.
- [ ] AC-03: Headless evidence covers light and dark with measured text contrast, keyboard, scaling and layout checks on real renderer content.

## Approach

Use the existing client settings contract, searchable settings panel and reset path. Scope semantic styles to the desktop shell. Test settings decoding, render the built web client against isolated fixture data and compare identical states across appearances. Keep chat scrollers free of new filter layers and animation.

## Decisions

Anton approved the direction in 1840. Keep existing profiles unchanged until opt-in. Use the existing glass opacity preference for opaque mode. Preserve all existing actions and controls.

## Tasks

### T-01 Apply and verify ambient appearance

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/settings.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/routes/__root.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AppearanceSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearchItems.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SettingsPanels.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/styles/ambient.css, repositories/anton-abyzov/specwithcode/apps/web/src/index.css, .specweave/increments/1845-persi-ambient-appearance/reports/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/contracts/src/settings.test.ts apps/web/src/designTokens.guard.test.ts
