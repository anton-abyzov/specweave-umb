# 1966 Reveal the remote Mac’s auto-hidden Dock on Shared Desktop bottom-edge hover

## Problem

With full control, moving to the bottom of a remote Mac picture can leave its Dock hidden. A viewer filled to the last row cannot move below its canvas. The old push also loses its follow-up events whenever another input record arrives. Apps and Mission Control do not replace selecting an icon by pointing at it.

## Scope

Cover mouse movement over and through the painted bottom edge in a full-height or letterboxed viewer, the host display mapping and the native move sequence. Keep normal pointer, button, shortcut and action behavior. No change to grants, Dock settings, lock-screen policy, side Docks or release scheduling.

## Acceptance Criteria

- [ ] AC-01: With control and actions available, a mouse reaching the bottom row of the picture requests the Dock without a click, including at viewport height, at fractional sizes and when crossing into a lower margin.
- [ ] AC-02: View-only, the lock screen, unsupported peers, drags, side margins and local controls cannot initiate a Dock push.
- [ ] AC-03: The selected display receives a bounded downward push at its last point with the latest horizontal position. Motion along the edge keeps the push effective. Moving up to an icon, a button, a release or a lock cancels deferred motion.
- [ ] AC-04: On an idle unlocked Mac with an auto-hidden bottom Dock the hover reveals the Dock in capture and allows pointing at its icons without a shortcut, click or change to preferences.

## Approach

Measure the centered object-contain picture in CSS pixels. Mark qualified hover moves before the existing move coalescer and pacer. Clamp ordinary movement so leaving cannot synthesize the reserved signal. Check the host lock filter as well as the viewer. Compare the last global display point and the native event sequence with capture on an idle Mac. Keep delayed work bounded, freshly gated and tied to the latest pointer intent.

## Decisions

### Defaulted

- Run Gemini 4 Neon through Copilot High first, with Antigravity as the fallback.

- Use the existing above-one move encoding with the actions capability. No new wire format.
- A live probe must stop on interactive use or lock, restore its pointer when safe, and never click or change preferences. Record any missing live proof explicitly.

### Open

- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Send edge intent from the visible picture

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenControlInput.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenControlInput.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/useScreenControlInput.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/useScreenControlInput.test.tsx, repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/screenControlInput.logic.test.ts apps/web/src/components/screenShare/useScreenControlInput.test.tsx apps/web/src/components/screenShare/screenViewerLock.logic.test.ts

### T-02 Maintain safe host edge motion and check capture

- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenControl.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareLock.logic.test.ts, repositories/anton-abyzov/specwithcode/native/screen-control/Actions.swift, repositories/anton-abyzov/specwithcode/native/screen-control/main.swift, repositories/anton-abyzov/specwithcode/native/screen-control/GateTests.swift | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/screenShare/screenControl.logic.test.ts apps/desktop/src/screenShare/screenShareActions.session.test.ts apps/desktop/src/screenShare/screenShareLock.logic.test.ts && bash native/screen-control/test.sh

### T-03 Preserve the hover across the viewer dialog edge and delayed cursor samples

- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/useScreenControlInput.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/useScreenControlInput.test.tsx, repositories/anton-abyzov/specwithcode/native/screen-control/Actions.swift, repositories/anton-abyzov/specwithcode/native/screen-control/main.swift, repositories/anton-abyzov/specwithcode/native/screen-control/GateTests.swift | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/useScreenControlInput.test.tsx apps/web/src/components/screenShare/screenControlInput.logic.test.ts apps/web/src/components/screenShare/screenViewerLock.logic.test.ts && bash native/screen-control/test.sh
