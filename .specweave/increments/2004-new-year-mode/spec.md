# New Year mode as a Persi mod

## Problem

Anton wants a beautiful New Year look for the app until January 8, 2027: a Santa hat on the logo, snow in the background and a decorated input in coordinator chats. It has to be fast, easy to turn on, suggested by default during the season, and must not break anything. The Mods system is the right way to ship it, but a sandboxed mod can only draw its own panes, so today it cannot decorate the window.

## Scope

In: one new host call for mods, `$.ui.scene("winter")`; the winter scene drawn by the app (hat, falling snow, snow and lights on the coordinator input); the starter mod `new-year`; a suggestion in the sidebar during the season; an end date in one place.

Out: native iOS and Android apps, which do not run mods (phones get the scene in the browser); sounds; themes or artwork supplied by a mod; turning a mod on without a person's press.

## Acceptance Criteria

- [x] AC-01: `new-year` ships as a starter mod with no permissions. Approving it shows the scene in that window at once and in the host's other open windows when they next come to the front; turning it off removes every part of it the same way.
- [x] AC-02: `$.ui.scene` accepts only scene names the app knows. A mod supplies no artwork, style or color, and an unknown name draws nothing. A mod that calls it on an older app still runs.
- [x] AC-03: The Persi mark wears a Santa hat, the page has falling snow, and the input of a coordinator chat has settled snow and warm lights. Ordinary chats keep a plain input. Text stays readable in light and dark.
- [x] AC-04: The scene never takes a click, a focus stop, a scroll or a screen reader's attention, and never changes the layout: the input, the sidebar and the brand keep their exact sizes.
- [x] AC-05: Snow runs without per-frame JavaScript. It pauses in a hidden window, is still under reduced motion, is lighter on a modest machine, and stops falling when the window cannot keep up. The hat and the settled snow stay.
- [x] AC-06: During the season the sidebar suggests the mode once, with "Turn on" and a dismiss that is remembered. It never appears after the mod was turned on, turned off or dismissed, nor to a window that may not approve mods.
- [x] AC-07: The scene and the suggestion end after January 8, 2027 local time, also in a window left open. One line in one file extends the season, and extending it does not ask anyone to approve the mod again.
- [x] AC-08: Headless pictures show desktop, tablet and phone widths in light and dark, and the existing mod, brand and composer checks still pass.

## Approach

**Mods API.** `ui.scene` joins `ui.status` as a drawing call that needs no permission. `protocol.ts` checks the name against a fixed list, `modsStore.ts` keeps it per mod and drops it with everything else in `detach`, and `sandbox.ts` exposes `$.ui.scene(name)`; `undefined` clears it.

**Scene.** `apps/web/src/mods/scenes/` holds the season dates, the motion decision and the drawing. Snow is at most 72 small elements (28 on a phone or modest machine) moved only by CSS transforms, with no script per frame. The motion decision reads reduced motion, cores and memory, then samples frame times briefly once the snow runs and steps down when they are poor.

**Season.** The dates live in the app (`season.ts`), not in the mod: an edited mod is paused until a person approves it again, so a date inside the mod could not be extended quietly.

**Suggestion.** A row in the sidebar footer. "Turn on" is a person's press and uses the existing approval call with the exact fingerprint, so the person-only gate is unchanged.

**Mod.** `new-year` asks for the scene, shows a countdown to the new year in the sidebar, and adds one palette command to stop or start the snow scene for this window.

## Decisions

- Suggested, not switched on by itself. Mods run only after a person approves them, and that rule stays.
- A coordinator is reached through the project page and through a chat, and each has its own input. Both are decorated.
- Snow and lights on the input appear in coordinator chats only, as asked.

## Tasks

### T-01 Scene call for mods
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/mods/protocol.ts, repositories/anton-abyzov/specwithcode/apps/web/src/mods/protocol.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/mods/sandbox.ts, repositories/anton-abyzov/specwithcode/apps/web/src/mods/modsStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/mods/ModsHost.tsx, repositories/anton-abyzov/specwithcode/docs/studio/mods.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/mods

### T-02 Winter scene
- AC: AC-03, AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/mods/scenes/, repositories/anton-abyzov/specwithcode/apps/web/src/components/sidebar/SidebarChrome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorComposer.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/mods/scenes apps/web/src/components/sidebar/SidebarChrome.brand.test.tsx

### T-03 Starter mod and suggestion
- AC: AC-01, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/examples/mods/new-year/, repositories/anton-abyzov/specwithcode/scripts/studio-mods/, repositories/anton-abyzov/specwithcode/apps/server/src/mods/starters.json, repositories/anton-abyzov/specwithcode/apps/server/src/mods/StudioMods.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/StarterMods.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/mods/StudioMods.test.ts apps/web/src/i18n/i18n.test.ts

### T-04 Headless evidence
- AC: AC-04, AC-05, AC-08 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-mods/, .specweave/increments/2004-new-year-mode/reports/ | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-mods/verify-new-year.mjs
