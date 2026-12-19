# Simplify Machines, Providers and Models settings

## Problem
Someone setting up work frequently moves between Machines, Providers and Models. Today those pages are split between navigation groups. The Machines setup mixes everyday status with phone pairing, join lines, route options and access directions.

## Scope
Improve the three existing settings pages in the desktop app. Group their navigation, shorten explanatory copy, and make current machine state and the next action easier to find. Add restrained motion and a low-contrast photo texture to the common header. Scope excludes authentication, access semantics, credential storage, network setup behavior and backend changes.

## Acceptance Criteria
- [ ] AC-01: Machines, Providers and Models appear together near the top of the settings sidebar. Each route remains reachable by Settings search and direct link. The three pages have a consistent responsive header with a clear purpose and the selected machine in scope where applicable.
- [ ] AC-02: Machines puts computer status and the next setup action first. Pairing a phone and adding a computer have distinct entry actions. Join lines and routes are reachable on demand. Existing per-direction worker access, pending and denial states, owner approval and search jump targets remain visible and usable.
- [ ] AC-03: Providers surfaces account setup and the scoped machine. Models surfaces tracks and the limit policy. Secondary detail stays in existing advanced sections. The pages point to the adjacent settings without flattening machine and project scope.
- [ ] AC-04: Desktop and narrow headless captures confirm the hierarchy, clear keyboard focus, stable controls and no horizontal overflow. Motion respects reduced-motion preferences. Tests cover navigation, fold/search behavior and existing access states.

## Approach
Reuse settings layout, scope and focus helpers. Make the new shared introduction a small component. Use existing machine and provider states to drive the labels. Route setup shortcuts to the existing pairing components and permission controls. Package a small CC0 photo-derived texture with provenance. Keep interaction motion short and limited to navigation and detail reveals.

## Decisions
- D-01 Do both. Deliver the comparison film and gallery visual pass first, then the production settings UI.
- D-02 Keep Setup and manage actions in the normal app routes. Add no new network or access mutations.
- D-03 The app motion should support navigation. The cinematic camera move belongs to the comparison.
- D-04 Claude Design is behind browser verification in headless mode and After Effects is absent on this machine. Implement with the app's own components and test using its headless fixtures.

## Tasks
### T-01 Navigation and shared layout
- AC: AC-01, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/settingsSearch.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/WorkSettingsIntro.tsx] | Test: focused settings-search tests and narrow layout capture.
### T-02 Machines setup and state
- AC: AC-02, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachinesSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StudioFleetConnections.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/PairPhoneSettings.tsx] | Test: focused Machines and fleet layout tests and headless captures at both widths.
### T-03 Providers and Models
- AC: AC-03, AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderSettingsPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ModelSettingsPanel.tsx] | Test: focused provider, model settings and locale tests and route captures.
