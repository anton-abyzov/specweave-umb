# Update check gives no popup until the check and download finish

## Problem

Anton reported on M4 (Persi 1.3.0): pressing the button at the bottom of the sidebar takes a long time before a popup shows at the top right.

The sidebar footer "Check for updates" icon calls the local desktop updater. The "Updates Available: 3 providers" toast opens separately when the provider list changes. The screenshot alone cannot identify a click.

Five web UI feed checks on December 17, 2026 took 1068, 1094, 287, 587 and 485 ms. The fourth was followed by an 8630 ms download. These are desktop spans, not click or paint timestamps.

The press shows no popup until the feed answers, and none at all when a release is found: `showManualUpdateCheckResult` toasts only `up-to-date` and check errors. The only feedback is a 32 px icon animation, which is off under reduced motion.

## Scope

In: the sidebar update button says at once that the check started, and names every outcome of a manual check.

Out: the feed round trip itself (network), the provider update toast, background polling, Settings and menu check entry points.

## Acceptance Criteria

- [x] AC-01: A press that starts a check shows a "Checking for updates" toast in the same task as the press, before the bridge answers.
- [x] AC-02: That toast is replaced by the outcome, never left open: up to date, check failed, check refused, bridge error.
- [x] AC-03: When the check finds a release, a toast names the version and says what happens next (downloading, or ready to download), instead of staying silent until the download ends.
- [x] AC-04: A failed automatic download reported by the check is named as a download failure, not a failed check.
- [x] AC-05: Background checks stay quiet, and a second press while a check runs shows one notice, not a second check.
- [x] AC-06: In a headless browser with a fake bridge (1090 ms check, 8630 ms download), press to first popup drops from 1090 ms and 9720 ms to under 100 ms.

## Approach

`SidebarUpdatePill.tsx`: on a check press add a loading toast and keep its id in a ref; every outcome path closes it and adds the result toast (the close-then-add pattern the provider update toasts use). `showManualUpdateCheckResult` gains the `available`, `downloading` and download-error outcomes; copy comes from new pure helpers in `desktopUpdate.logic.ts`. The pending toast closes on unmount. The existing global notification owns completed downloads.

Rejected: answering from a recent feed check without asking again (a manual press should ask the feed); awaiting the download before answering (keeps the wait).

Risk: one more toast per manual check. It replaces itself, so the stack does not grow.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 found-release toast is `info`, not `success`; the "Update downloaded" toast stays the one success.
- D-02 The temporary timing fixture is saved in the increment reports per the repository testing rules.
### Open
- none

## Tasks

### T-01 Instant and complete feedback for a manual update check
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: [repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar/SidebarUpdatePill.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar/SidebarUpdatePill.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktopUpdate.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/desktopUpdate.logic.test.ts] | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/sidebar/SidebarUpdatePill.test.tsx

### T-02 Headless before and after timing
- AC: AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/web/tests/update-check-feedback/] | Test: node apps/web/tests/update-check-feedback/verify.mjs <evidence-dir>

## Provider notification follow-up

Measure the three-provider prompt after snapshot and management access arrive. Compare its local-secondary check against the catalog and remove redundant remote presentation subscriptions. Keep the permission and WSL behavior. Verify the additional change independently.
