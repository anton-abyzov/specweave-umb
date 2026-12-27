# Screen viewer: a designed stage, header and ended, waiting and error states

## Problem

The remote screen viewer (`apps/web/src/components/screenShare/ScreenViewer.tsx`, `ScreenViewerRun.tsx`) looks unfinished whenever no picture is shown. Anton's screenshot of the ended state (December 27, 2026) shows:

- A flat `bg-muted` void with one small card that reads as sitting low in the window.
- Copy that says the same thing twice: "The view has ended" / "You ended the view."
- Two `Close` buttons at once, one in the header and one in the card.
- A focus ring on the header `Close` that nobody asked for. `End` and `Close` render at the same position in one ternary, so React reuses the DOM node and the focus (and its ring) carries over from `End`.
- No visual anchor: nothing tells ended, waiting, refused and dropped apart except the words. Only the three security ends have an icon.
- A third copy of the card in `ScreenViewerClaimed` (opening, failed, open elsewhere) with no header at all, so the window changes shape between "Opening the screen…" and "Connecting…".
- The header says nothing about state until the view is live.

## Scope

In: the viewer's header bar and every state without a picture (opening, already open elsewhere, could not open, connecting, waiting for approval, code entry, checking the code, locked or not shown, no picture yet, and every end), in light and dark, at desktop and narrow widths. One shared stage and notice component for all of them. Copy for the two "you ended it" ends. Focus on end. A headless fixture and check for these states, with before and after screenshots.

Out: the live picture, its letterbox and the control ring; the Keys bar, Linux keys, the Mac shortcuts chip, Type text and the lock panel; session logic and the wire; the own-window title strip; translations (these phrases are English-only today and stay so); an app release.

## Acceptance Criteria

- [ ] AC-01: Every state without a picture, including the three claim states, renders through one stage and one notice component. The stage is a static token-only backdrop (no animation, no hex), and the live picture's letterbox and `ring-warning` control ring are unchanged.
- [ ] AC-02: The notice sits at the optical centre of the stage (its centre between 40% and 50% of the stage height when the stage is at least 480px tall) and never overflows at a 360px wide or 420px tall window: it scrolls inside the stage instead.
- [ ] AC-03: Each notice leads with a tone mark that names the state without the words: neutral for an end the person chose, progress for opening, connecting, waiting and checking, caution for locked, refused and busy ends, error for a dropped or failed view, and the shield for the three security ends. Tone is never carried by colour alone.
- [ ] AC-04: Ending the view yourself reads as one statement and one consequence, not the same sentence twice. No end state repeats its title in its detail.
- [ ] AC-05: Exactly one `Close` is visible in every state that has one. While a view is over the header shows no button; the notice carries `View again`, `Forget saved key and view again` and `Close` as before, with the same retry rules.
- [ ] AC-06: The header names the state in every phase (connecting, waiting, code, live, ended) with one badge, keeps all live controls and their `data-*` hooks, and wraps without clipping at 360px.
- [ ] AC-07: When a view ends, no button shows a focus ring it did not earn. Focus moves to the notice itself (not to `View again`), `Tab` then reaches `View again` first, a keyboard focus ring is visible on every button, and Escape still closes the in-window viewer. No key handler is added to the own-window route.
- [ ] AC-08: All actions and behaviour are preserved: `View again`, `Close`, `End`, `End and leave unlocked`, `Cancel`, `Request control`, display choice, code entry with its autofocus and error, the lock panel, and the selectors `data-screen-viewer`, `data-screen-message`, `data-screen-elsewhere`, `data-screen-code-form`, `data-screen-status`, `role="status"` and `aria-live`.
- [ ] AC-09: Headless before and after screenshots of the ended state and the other states, dark and light, desktop and narrow, are saved in `reports/`, and a headless check asserts AC-02, AC-05 and AC-07. Focused unit tests, the token guard, web typecheck and web build pass.

## Approach

Design plan (frontend-design pass, inside Persi's tokens; no new token):

- Subject: a window onto another machine. When there is no picture the stage should read as a display that is off, not as an empty page.
- Colour: `--muted` ground, `--background` lift, `--border` keylines, `--primary` (iris) for the one action, status tokens (`info`, `warning`, `error`) for tone marks only. Gold is not used: nothing here is a selection.
- Type: interface sans throughout. Notice title `text-base` 600, detail `text-sm` muted at a 44ch measure, header `text-sm` 600 with a `text-2xs` badge.
- Layout: centred notice, optical centre biased up by unequal flex spacers (2 above to 3 below).

```
+--------------------------------------------------------------+
| [mon] Screen of studio-host  (Ended)                         |  header: title + one state badge, no button when over
+--------------------------------------------------------------+
|                         (2 parts)                            |
|             .---------------------------------.              |  stage: muted ground, one soft static light from above,
|             |  (o)  You ended the view        |              |  a faint display outline behind the notice
|             |       studio-host is no longer  |              |
|             |       shown on this device.     |              |
|             |       [View again] [Close]      |              |
|             '---------------------------------'              |
|                         (3 parts)                            |
+--------------------------------------------------------------+
```

- The one bold element: the stage's display outline, a 16:10 keyline frame the notice sits in, so the empty area reads as "the screen that was here". Everything else stays quiet.
- Review against the brief: a centred icon-over-title card on a radial glow is the stock empty state. Changed: the notice is left-aligned with the tone mark in a leading column (reads as a status line, matches Persi's dialogs, and long security details stay readable), and the backdrop is a display outline rather than a glow.

Files, in order:

1. `apps/web/tests/screen-viewer-keys/main.tsx`, `verify-states.mjs` (new): a `scene` parameter that drives the real view through its reducer into each state, full-height; capture the before shots against the unmodified view first.
2. `apps/web/src/components/screenShare/ScreenViewerNotice.tsx` (new): `ScreenViewerStage` and `ScreenViewerNotice` (tone, title, detail, children, actions).
3. `apps/web/src/components/screenShare/screenViewer.logic.ts`: `screenViewerEndTone`, `screenViewerHeaderState`; copy for `ended_here` and `viewer_ended`.
4. `ScreenViewer.tsx`: header badge per phase, no header button when over, keyed `End`/`Cancel`, notice through the shared component, focus to the notice on end.
5. `ScreenViewerRun.tsx`: claim states through the same header-less stage and notice.
6. `docs/studio/screen-sharing.md` if it quotes changed words.

Risks: a view can end remotely while the person types into the remote machine, so focus never lands on an action; keys belong to the remote while controlling, so no global key handler.

## Decisions

### Asked
- none. The request settles the goals; the choices below are reversible.

### Defaulted (change any before sw-do)
- D-01: Keep the notice's `Close`, drop the header's while a view is over. The claim states have no other exit than the notice's, so one rule holds everywhere.
- D-02: Focus goes to the notice container on end, never to `View again`.
- D-03: `ended_here` and `viewer_ended` read "You ended the view" / "{machine} is no longer shown on this device."
- D-04: No translations added; these phrases have no catalog entries today.

### Open
- none

## Tasks

### T-01 State scenes in the headless fixture and before screenshots
- AC: AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/verify-states.mjs, .specweave/increments/2074-screen-viewer-status-states/reports/before | Test: node apps/web/tests/screen-viewer-keys/verify-states.mjs <evidence-directory> --shots-only

### T-02 Shared stage and notice, tone and header state logic, copy
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerNotice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenViewer.logic.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/screenViewer.logic.test.ts apps/web/src/designTokens.guard.test.ts

### T-03 Header, ended and waiting states, focus on end, claim states
- AC: AC-02, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerRun.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewerNotice.test.tsx, repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/screenShare/

### T-04 Headless check, after screenshots, typecheck and build
- AC: AC-02, AC-05, AC-07, AC-09 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/screen-viewer-keys/verify-states.mjs, .specweave/increments/2074-screen-viewer-status-states/reports/after, .specweave/increments/2074-screen-viewer-status-states/reports/verification.md | Test: node apps/web/tests/screen-viewer-keys/verify-states.mjs <evidence-directory>

### T-05 Cross-family review, PR, merge
- AC: AC-09 | Files: .specweave/increments/2074-screen-viewer-status-states/reports/reviews | Test: gh pr checks <number> --repo anton-abyzov/persi
