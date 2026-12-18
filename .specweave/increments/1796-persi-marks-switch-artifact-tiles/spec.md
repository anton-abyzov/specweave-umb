# persi.dev: distinct coordinator marks, motion switch on the stage, artifact tiles that show what they are

## Problem

The owner reviewed the live persi.dev home page on December 11, 2026 and named three faults, with two screenshots.

1. At the coordinator stop eight threads leave the Earth, each with the logo of the agent it runs on. Claude and Gemini each appear twice ("Why do you have duplicated ones for Claude and for Gemini? Make sure to replace it with others, maybe like DeepSeek").
2. The header carries a pause (II) button next to the theme button ("think about if we really need this kind of stop button at the top"). It reads as a media control in the navigation row, and it is not a pause: it reloads the page in the other motion mode.
3. In the Artifacts panel the `.html`, `.docx` and `.html, installed` tiles are near-identical grey bars and the `.pdf export` tile does not read as a PDF ("Change those just icons to something that looks really better for those artifacts"), next to a whiteboard and a sheet that are real captures.

4. Tools section, Chrome extension card: the first step is a plain purple tile ("Persi browser doesn't look good. We must make it clear that this is an extension ... added as an extension in Chrome").
5. Tools section, MCP card: the "Which AI tools get it" row shows purple squares beside Claude Code and Codex ("Those icons for Claude Code and Codex must always be correct across the whole application, the whole landing page").
6. Pricing: nothing says Persi itself is free and open source, and the plan chips are not links ("Make sure to make all those links clickable so that you could redirect and read about those plans").

7. The header has no way to change the language ("Why is there no easy way to change the language at the top within this?"); the only language links are in the footer.

He also asked for the Machines cards to show a subscription per machine instead of "x2" badges. That is the site thread's open PR 24 (`machines-accounts`); his words were passed to that thread and this increment touches no machines file.

He also asked for an Artifacts link in the header. That is the site thread's PR 23 (`nav-artifacts-polish`); this increment builds on it and adds nothing there.

## Scope

In: the bodies the eight coordinator threads carry (prototype `beats.json`, synced `src/home/design.json`); the motion switch's place on screens 760 px and wider (`src/home/SiteHeader.tsx`, `src/home/header.css`, `src/views/HomeStory.tsx`, `src/home/home.css`); the covers of four artifact tiles (`src/home/cards/ArtifactsCard.tsx`, `artifacts.css`, `artifacts-drive.ts`, new art in `public/home/panels/` with its source and render script); their tests and gates; review, merge, deploy and live check.

Also in: the Chrome extension card's first step and the MCP card's tool row (`src/home/ToolsBand.tsx`, `tools.css`, `tools-cards.css`), an audit of every Claude Code and Codex mention on the home page, and the pricing band (`src/home/PricingBand.tsx`, `pricing.css`), with their words in seven locales.

Out: the machines section (PR 24); the header's links and menu, the artifacts story and report (PR 23); the thread layout, counts and copy; the phone's menu rows; the deck and image tiles; the logo files (the site thread's logo audit replaces five of them later, by name).

## Acceptance Criteria

Each outcome requires all of its detailed checks below. Original check numbers refer to the scope at `c6ebd7e15`. The task IDs, test commands and evidence stay unchanged.

- [ ] AC-01: The coordinator and provider cards use the correct official marks in all locales. The eight threads have distinct bodies. See check 01, check 09, check 13.
- [ ] AC-04: The four artifact covers are distinct and readable throughout the story and meet the loading budgets. See check 04, check 05.
- [ ] AC-06: The reviewed release passes the build, performance, localization and live deployment checks. See check 06, check 07.
- [ ] AC-08: The extension walkthrough accurately represents the Chrome installation and toolbar. See check 08.
- [ ] AC-10: Pricing and outbound plan links distinguish the free app from provider subscriptions in all seven locales. See check 10.
- [ ] AC-11: Visitors can navigate the illustrated menu and change language without losing their section, including on phones and with the keyboard. See check 11, check 12.
- [ ] AC-14: The motion controls honor the saved choice and the applicable release decision. Panel notes remain accessible in every locale. See check 02, check 03, check 14, check 16.
- [ ] AC-15: The whiteboard, deck and document demonstrations export the named files and load only when appropriate. See check 15.

## Detailed checks and release history

The following checks describe the successive releases. Checks 02 and 03 apply to PR 25. PR 27 replaced that control, including the stage control mentioned in check 07. Check 16 replaced the system preference behavior of check 14 in PR 30. For the current site, [1809 decision D-01](../1809-persi-motion-ignores-os-setting/spec.md) replaces only the system preference behavior and the associated Play prompt. Visitors still control pause and play. Keep the historical checks with their original releases.

**Check 01**

The eight coordinator threads carry eight different providers' marks, each an existing body with its official logo file, each one Persi runs: Claude Code, Codex, Gemini CLI, Muse Code, GitHub Copilot, Antigravity, DeepSeek and Devin. A test fails if two threads share a body.

**Check 02**

(Superseded on December 11, 2026 by AC-14: the owner asked for motion on by default and questioned the stop button, so the round stage control shipped in PR 25 was replaced in PR 27.) The header row has no motion button at any width. From 760 px a quiet round 44 px control sits in the lower left corner of the opening, with the same accessible name per state, a tooltip on hover and on keyboard focus that Escape hides, and the same behaviour (saves the mode, reloads). On the travelling stage it holds its corner through the hero and leaves once when the second section arrives; keyboard focus brings it back anywhere. On the calm page it is part of the hero and scrolls away with it. Past the hero the switch is a row of the header menu wherever the menu shows (the motion row from 760 px, motion and theme rows on a phone). Without JavaScript it is absent. The reduced-motion play prompt in the hero is unchanged.

**Check 03**

(Superseded with AC-02 by AC-14; `scripts/gates-stage-switch.mjs` is replaced by `scripts/gates-motion.mjs`.) At 1440x900 and 1280x720, in both modes and both themes, the control at the opening is inside the window, on top, and overlaps no copy, no docked panel, no readout and no Earth mark; over the whole story it is seen and then gone exactly once and overlaps nothing while seen. The gate that checked the header's switch checks this control instead (`scripts/gates-stage-switch.mjs`).

**Check 04**

The four tiles show what they are: `.html` a rendered test report page, `.docx` a Word-style document page, `.pdf export` a PDF page of the product page with a PDF mark, `.html, installed` an app window with window controls and order rows. Each is a rendered capture of real HTML kept in the repository with the script that renders it; the four are told apart at a glance at the panel's smallest size.

**Check 05**

The artifacts story is intact: tiles are made one by one, the report opens where it reads at 9 px, calm and no-JavaScript rest states are unchanged, the first stylesheet stays within its budget and the new art is lazy and under 60 kB in total per format.

**Check 08**

The Chrome extension card's first step reads as a Chrome extension install: a compact Chrome Web Store style listing (the extension's real name and publisher, an "Add to Chrome" button) and a toolbar strip with the extensions puzzle menu and Persi pinned. No invented rating, user count or badge. If the extension has a public store listing, the button links to it.

**Check 09**

In the MCP card Claude Code carries Claude's official mark and Codex carries OpenAI's, from `public/home/assets/logos`, unchanged, beside a check mark. Everywhere else on the home page that names Claude Code or Codex beside an icon, the icon is that same official file; a test lists the places.

**Check 10**

The pricing band states that Persi is free and open source (MIT, linked to the public repository) and that the tiers are the providers' own subscriptions it recommends, bought from the provider; Persi resells nothing. Every plan chip is a link to that provider's official plan or pricing page, opening in a new tab with `rel="noopener"`; every URL was fetched and resolves. All seven locales.

**Check 11**

The header has a language switcher: on wide screens a button showing the current language that opens a list of every live locale in its own name, with the current one marked; in the folded and phone menu the same list as rows. Each entry is a real link with `hreflang` and `lang` that works without JavaScript; with JavaScript it keeps the section in view (`/ru/#pricing` to `/#pricing`). Keyboard, Escape and outside press behave as the menu does; every target is 44 px.

**Check 12**

The header menu is a rich panel: each entry (Coordinator, Machines, Models, Limits, Artifacts, Assistant, Tools, Docs) has an illustration made with Nano Banana 3 in the site's cosmic style, its title and a one-line description, with the language list in the same panel. Two columns on wide windows, one on phones; images are AVIF and WebP, lazy, sized, under 20 kB each; keyboard, Escape, no-JavaScript and reduced motion work as before. The generation jobs and credits are logged.

**Check 13**

Qwen Code carries its official mark everywhere the site shows it, in every locale: the blue three-blade mark that https://qwen.ai/qwencode shows, served byte for byte from the QwenLM/qwen-code repository's `qwen-code-logo.svg` and pinned in `tests/logos.sha256.json`. The retired purple star is gone from the logo file and from every still that shows it.

**Check 14**

Motion on the home page is one state, set in the head before the first paint: on at first open in every section, language and engine; calm only when the visitor paused or when the system asks for reduced motion and nothing is saved. A saved choice wins over the system setting and applies to the home page only. Nothing reads the system setting by itself. The round stage control is gone; the switch is a text button in the footer, a row of the menu and the Play prompt in the hero under Reduce motion. Where storage is blocked the switches are hidden. The visible "recreated with example data" notes beside the panels are removed in seven locales and the accessible names keep the sentence. `scripts/gates-motion.mjs` proves it headless in Chromium, Firefox and WebKit, locally and on https://persi.dev.

**Check 15**

After the report, the Artifacts panel opens a whiteboard, a deck and a document, each in a recreation of the app's own editor. The whiteboard draws itself stroke by stroke and is saved as `.excalidraw`; the deck builds slide by slide and is exported to `.pptx`; the document is written and exported to `.docx` and `.pdf`. Each ends on a note that names the saved file with its extension. On the calm stage, without JavaScript and in a panel too small to read they stay closed and none of their files is requested. Text is 9 px or more while it is read. `scripts/gates-shows.mjs` proves it on a desktop and a phone.

**Check 16**

With the system Reduce motion setting on and nothing saved, only the large movement stops (the scene's travel, zoom and parallax become dissolves, the clip does not autoplay); small in-place animation and fades run. A pause the visitor chose still stops everything. The remaining visible "example" and "illustration" notes in the coordinator, models, machines and tools panels are removed in seven locales; accessible names and factual notes (price check dates, logo ownership, Hetzner and iPhone Mirroring limits, accounts are the visitor's own) stay.

**Check 06**

`npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and `scripts/gates.mjs` pass (mobile performance 90 or more); header fold probed for es, ja and ru from 1024 to 1440.

**Check 07**

Reviewed by Gemini 4 Neon, merged with CI green, deployed; https://persi.dev/ shows eight distinct marks at the coordinator stop, the control on the stage, an Artifacts link that scrolls to the section and the four new tiles, with no console errors; screenshots in `reports/`.

## Approach

1. Threads: in my copy of the prototype (`~/.specwithcode/m4/scratch/2026-12-11-persi-hero/prototype`, equal to main's generated files) change `threads.comets`: `claude-2` becomes `deepseek`, `gemini-2` becomes `devin`. Sync into the site. Port into the canonical prototype three-way after the site thread's "go".
2. Motion switch: remove the button from `SiteHeader.tsx` (the phone's menu row stays). Add `<div class="stage-switch">` with the button as the first child of `.story` in `HomeStory.tsx`: a zero-height sticky box at the bottom of the window, so it rides with the story and leaves with it, needs no script and stays early in the tab order. Styles in `home.css` next to the existing switch rules.
3. Tiles: four small HTML sources in `scripts/panel-art/` (report, document, PDF page, app window, example data from the Linden Shop project), rendered headless by `scripts/render-tile-art.mjs` to WebP and AVIF in `public/home/panels/`, used by `Cover` through `PANEL_ART` like the whiteboard and sheet.

Rejected: removing the switch (a visitor without the system setting loses the only way to stop the travel); a footer link (not reachable from the moving part); drawing the four covers with more CSS shapes (they stay diagrams; the owner asked for the look of the real captures); the Microsoft Word and Adobe marks (not ours to use; a blue heading and a red PDF tag carry it).

Risks: PR 23 must merge first (stacked branch, rebase onto main after); the header's fold measurement changes with one button fewer; four more images in the panel (lazy, small).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 DeepSeek and Devin replace the second Claude and the second Gemini: DeepSeek is the owner's example and led OpenRouter's request share in the week of November 30, 2026; Persi runs Devin through ACP and its mark is Cognition's own file. Qwen and Kimi wait for their official files → default
- D-02 The switch moves to the stage's lower left corner rather than being removed → default, reversible
- D-03 The phone keeps the menu row: the lower band holds the docked panels there → default
- D-04 Rendered captures, not CSS shapes, for the four tiles; text in them is English in every locale, as in the whiteboard capture → default
- D-06 "Open source" is checked: `anton-abyzov/specwithcode` is public with an MIT `LICENSE` (December 11, 2026) → fact
- D-07 The machines request is PR 24's, not redone here → default
- D-05 Image generation only for the menu illustrations, on the owner's Higgsfield plan credits, as he asked ("Maybe use Nano, 3 banana"); nothing else is generated and nothing is billed per token → as asked
- D-08 The rich panel is the folded and narrow-window menu; where the link row fits it stays a row → default
- D-09 The Qwen mark is the vector from Qwen's own repository, because qwen.ai/qwencode serves the same mark only as a 180 by 48 px PNG with the wordmark → default
- D-10 The stage switch stays with the opening and leaves once, instead of riding the whole story and stepping aside for copy: the first build did that and its review measured it blinking at every change of section on a 1280x720 window. Switching reloads at the top in any case, and the menu row covers the rest → default, reversible
- D-11 Without JavaScript the header row cannot fold, so the row's language control is left out there from 1024 px; the menu's Language group and the footer list the languages as plain links → default
- D-12 The Chrome card's store button is a real link to the public listing, as the download page already links it; the listing shows the new name once Google approves version 1.0.9 → default, reversible
### Open
- none

## Tasks

### T-01 Eight distinct coordinator marks and the official Qwen Code mark
- AC: AC-01 | Files: repositories/anton-abyzov/persi-site/src/home/design.json, repositories/anton-abyzov/persi-site/src/home/reference.html, repositories/anton-abyzov/persi-site/public/home/assets/stills, repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/tests/logos.sha256.json, repositories/anton-abyzov/persi-site/public/home/assets/logos/qwen.svg, repositories/anton-abyzov/persi-site/src/home/assets.json, repositories/anton-abyzov/persi-site/README.md | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/site.test.ts

### T-02 Motion switch on the stage, language switcher and rich menu in the header
- AC: AC-14, AC-11 | Files: repositories/anton-abyzov/persi-site/src/home/SiteHeader.tsx, repositories/anton-abyzov/persi-site/src/home/header.css, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/src/home/home.css, repositories/anton-abyzov/persi-site/src/home/StageSwitch.tsx, repositories/anton-abyzov/persi-site/src/home/stage-switch.css, repositories/anton-abyzov/persi-site/scripts/gates-stage-switch.mjs, repositories/anton-abyzov/persi-site/scripts/menu-art.mjs, repositories/anton-abyzov/persi-site/public/home/menu, repositories/anton-abyzov/persi-site/tests/header-menu.test.ts, repositories/anton-abyzov/persi-site/src/i18n/locales, repositories/anton-abyzov/persi-site/scripts/gates.mjs, repositories/anton-abyzov/persi-site/tests/nav-artifacts.test.ts, repositories/anton-abyzov/persi-site/tests/site.test.ts | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/nav-artifacts.test.ts

### T-03 Artifact tiles that show what they are
- AC: AC-04 | Files: repositories/anton-abyzov/persi-site/src/home/cards/ArtifactsCard.tsx, repositories/anton-abyzov/persi-site/src/home/cards/artifacts.css, repositories/anton-abyzov/persi-site/src/home/cards/artifacts-drive.ts, repositories/anton-abyzov/persi-site/scripts/panel-art, repositories/anton-abyzov/persi-site/scripts/render-tile-art.mjs, repositories/anton-abyzov/persi-site/public/home/panels, repositories/anton-abyzov/persi-site/tests/nav-artifacts.test.ts | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/nav-artifacts.test.ts

### T-05 Chrome extension card and official marks for Claude Code and Codex
- AC: AC-08, AC-01 | Files: repositories/anton-abyzov/persi-site/src/home/ToolsBand.tsx, repositories/anton-abyzov/persi-site/src/home/tools.css, repositories/anton-abyzov/persi-site/src/home/tools-cards.css, repositories/anton-abyzov/persi-site/src/i18n/locales, repositories/anton-abyzov/persi-site/tests/tools.test.ts | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/tools.test.ts

### T-06 Pricing: free and open source, plan chips as links
- AC: AC-10 | Files: repositories/anton-abyzov/persi-site/src/home/PricingBand.tsx, repositories/anton-abyzov/persi-site/src/home/pricing.css, repositories/anton-abyzov/persi-site/src/i18n/locales, repositories/anton-abyzov/persi-site/tests/pricing.test.ts | Test: cd repositories/anton-abyzov/persi-site && npx vitest run tests/pricing.test.ts

### T-07 Motion is one state, on by default; panel notes removed
- AC: AC-14 | Files: repositories/anton-abyzov/persi-site/src/home/motionScript.ts, repositories/anton-abyzov/persi-site/src/home/home.css, repositories/anton-abyzov/persi-site/src/home/header.css, repositories/anton-abyzov/persi-site/src/islands/HomeStage.tsx, repositories/anton-abyzov/persi-site/src/home/SiteFooter.tsx, repositories/anton-abyzov/persi-site/scripts/gates-motion.mjs, repositories/anton-abyzov/persi-site/tests/site.test.ts | Test: test -s .specweave/increments/1796-persi-marks-switch-artifact-tiles/reports/motion-proof/MOTION.md && grep -q '42 runs, 42 pass' .specweave/increments/1796-persi-marks-switch-artifact-tiles/reports/motion-proof/MOTION.md

### T-08 The Artifacts panel makes and exports a whiteboard, a deck and a document
- AC: AC-15 | Files: repositories/anton-abyzov/persi-site/src/home/cards/shows-drive.ts, repositories/anton-abyzov/persi-site/src/home/cards/shows-scene.ts, repositories/anton-abyzov/persi-site/src/home/cards/ArtifactShows.tsx, repositories/anton-abyzov/persi-site/src/home/cards/shows.css, repositories/anton-abyzov/persi-site/scripts/gates-shows.mjs, repositories/anton-abyzov/persi-site/tests/artifact-shows.test.ts, repositories/anton-abyzov/persi-site/public/home/panels | Test: curl -fsS https://persi.dev/ | grep -q 'data-sc="show"' && curl -fsS -o /dev/null https://persi.dev/home/panels/whiteboard-draw.svg

### T-09 Small motion under the system setting; remaining example notes removed
- AC: AC-14 | Files: repositories/anton-abyzov/persi-site/src/home/home.css, repositories/anton-abyzov/persi-site/src/home/ToolsBand.tsx, repositories/anton-abyzov/persi-site/src/i18n/locales, repositories/anton-abyzov/persi-site/scripts/gates-motion.mjs, repositories/anton-abyzov/persi-site/tests | Test: test -s .specweave/increments/1796-persi-marks-switch-artifact-tiles/reports/motion-proof-2/MOTION.md

### T-04 Gates, review, merge, deploy and live check
- AC: AC-06 | Files: .specweave/increments/1796-persi-marks-switch-artifact-tiles/reports | Test: curl -fsS https://persi.dev/ | grep -q 'data-motion-switch' && test -s .specweave/increments/1796-persi-marks-switch-artifact-tiles/reports/live-artifacts-1440.png
