# Compact allowed devices list in Settings > Machines

## Problem

Settings > Machines > Machines, section "Devices that can use this machine", lists every allowed device as a three-line row (name and ID, OS and app and first seen, approval or "Kept by the update. Check this list.") with its own Remove button. The owner has about 10 devices, so the section is about 880 px tall and the tab scrolls about 2,760 px on the largest screen (owner's screenshot, December 8, 2026; reproduced headless with 10 seeded devices at 1512 x 945: section 883 px, tab 2,763 px). The kept-by-update notice takes two lines above the list. The Hetzner card below shows a long token guide and field before anyone asks to set it up.

## Scope

In: the Allowed list (summary, collapse, one-line rows, order, Remove placement), the kept-by-update notice, the Hetzner token form in Cloud environments and the duplicate SSH sentence. Out: the waiting-for-approval block, the server, the device trust file, every other Settings section.

## Acceptance Criteria

- [ ] AC-01: "Allowed" is one line that names the count by type and how many need a check, for example "10 devices: 6 Macs, 2 iPhones, 1 Linux, 1 Windows · 4 need a check", and expands or collapses on click (`aria-expanded`).
- [ ] AC-02: The list starts open while any device needs a check or when it has 3 devices or fewer, and starts closed otherwise; a click overrides that for the session.
- [ ] AC-03: Each allowed device is one row: type icon, name, short ID, then OS, app, first seen and approval (or "Kept by the update. Check this list.") as one muted line that truncates with the full text in a tooltip.
- [ ] AC-04: Devices that need a check come first, then Macs, phones, tablets, Linux, Windows and others, each by name.
- [ ] AC-05: Remove shows on row hover or keyboard focus and is always visible on touch screens and narrow windows; it keeps its confirm dialog and is hidden from a caller that may not change the list.
- [ ] AC-06: The kept-by-update notice and "The list is right" sit on one line.
- [ ] AC-07: Without a saved Hetzner token, Cloud environments shows one line with "Add token"; the guide and token field open on click. The SSH row's second sentence shows only once its form is open.
- [ ] AC-08: The real app, headless at 1512 x 945 with the same 10 seeded devices, shows a shorter section and tab than before; before and after screenshots are in reports/.

## Approach

`apps/web/src/studio/connectDevices.logic.ts` gains pure helpers: device type, sort order, the summary text and the auto-open rule. `apps/web/src/components/devices/ConnectDeviceViews.tsx` renders the summary toggle, one-line rows and the one-line notice. Remove uses the repository's hover-reveal pattern (`group-hover` and `group-focus-within`) with `pointer-coarse` and `max-sm` overrides so touch never loses it. `CloudEnvironmentsSection.tsx` collapses the token form; `SshBootstrapSheet.tsx` shows its sentence only when open. New phrases get translations in all 8 catalogs.

Rejected: group headings per type (adds a line per group; the icon and summary carry the type), a ⋯ menu for Remove (an extra click for the one action on the row).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Group by status then type, without headings → yes (reversible).
- D-02 Open by default with 3 devices or fewer → yes, nothing to save there.
### Open
- none

## Review

Gemini 4 Neon (Copilot Enterprise, High).

## Tasks

### T-01 Compact allowed devices list
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/connectDevices.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/devices/ConnectDeviceViews.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ConnectDevicesSection.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/ConnectDevicesSection.test.tsx apps/web/src/i18n/i18n.test.ts

### T-02 Collapse the Hetzner token form and the SSH sentence
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/CloudEnvironmentsSection.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/CloudEnvironmentsSection.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SshBootstrapSheet.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/CloudEnvironmentsSection.test.tsx apps/web/src/components/settings/SshBootstrapSheet.test.tsx

### T-03 Before and after screenshots of the real app
- AC: AC-08 | Files: .specweave/increments/1710-machines-allowed-devices-compact/reports/ | Test: ls .specweave/increments/1710-machines-allowed-devices-compact/reports/*.png
