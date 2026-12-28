# persi.dev motion always on, not tied to the system Reduce motion setting

## Problem

On persi.dev a visitor whose operating system has Reduce motion on gets a different site unless they press Play: the home page's scroll scene holds one pose per section, the tools clip does not start, a "Paused because Reduce motion is on." prompt sits under the opening's buttons, and on the inner pages the design system's stylesheet removes every transition. The owner's Macs have that setting on, so this is what he saw on first open (increment 1796, PR 27 and PR 30 narrowed it but kept the link).

Asked on December 11, 2026 whether the site should keep following the system setting, the owner first chose "Keep following the system setting", then answered, verbatim: "No, motion should always be enabled. It should not be connected to the macOS setting." The later answer stands.

## Scope

In: the home page's head script and stylesheet (`src/home/motionScript.ts`, `src/home/home.css`), the opening's play prompt (`src/views/HomeStory.tsx`, the `motion.paused` words in seven locales), the stylesheet the inner pages load (`src/styles/`, `src/views/RootLayout.tsx`, `src/app/global-not-found.tsx`), the README, and the checks that reached the calm page through the system setting (`scripts/gates.mjs`, `scripts/gates-motion.mjs`, `scripts/gates-shows.mjs`, `tests/`). Repository `anton-abyzov/persi-site`.

Out: the visitor's own pause (the footer's text button and the phone menu's row stay, and a saved pause still stops the page); the system settings for transparency, contrast and colour scheme, which the site keeps following; the Weave design system's own file in the specweave repository (other sites use it); the app.

## Acceptance Criteria

- [ ] AC-01: With the system Reduce motion setting on and nothing saved, every page of persi.dev is the same as with the setting off: on the home page the scene travels with the scroll, GSAP loads, the panels, the tools run, the clip and the pricing rise play, and no play prompt shows; on an inner page transitions keep their time. Checked in Chromium, Firefox and WebKit, in seven languages, on a desktop and a phone screen.
- [ ] AC-02: Nothing the site serves reads the setting: no `prefers-reduced-motion` in the home page's head script, in any stylesheet the site loads or in any script, and without JavaScript the page is the same with the setting on or off. A test fails if one comes back.
- [ ] AC-03: A pause the visitor chose still works and is the only way to the calm page: the footer's button and the phone menu's row save it, the page reloads calm with every animation stopped, it stays calm on the next visit, and Play brings the motion back. Where the browser refuses storage the switches are left out and the page moves.
- [ ] AC-04: The unreachable parts are gone: the `calm-os` class, the opening's play prompt and its styles, and the words "Paused because Reduce motion is on." in seven languages. The pinned copy of the Weave stylesheet stays byte for byte equal to its source; the site loads a copy made from it by a script, and a test fails if the two drift.
- [ ] AC-05: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `scripts/gates-motion.mjs` in three engines, `scripts/gates-shows.mjs` and `scripts/gates.mjs` pass (mobile performance 90 or more), with no file over 1,500 lines that was under it.
- [ ] AC-06: Reviewed on the project's Review track, merged with CI green, deployed; the live proof (`scripts/gates-motion.mjs` against https://persi.dev in three engines) is in `reports/`, with a screenshot of the home page taken with the setting on.

## Approach

1. `src/home/motionScript.ts`: the page is calm only when `persi-motion` is saved as `calm` (classes `calm` and `hush`, as today for a saved pause). No `matchMedia`, no `calm-os`. A press still saves the other mode and reloads.
2. `src/home/home.css`: remove the `html:not(.js)` reduced-motion block, every `.calm-os` rule and the `.motion-prompt` styles. `HomeStory.tsx` loses the prompt, the seven locales lose `motion.paused`, `HomeStage.tsx` loses the class name.
3. Inner pages: `src/styles/weave.css` is a pinned copy of the design system (a test checks its hash) and ends with a rule that removes every transition and animation under the setting, with `!important`, so no later rule can undo it. `scripts/weave-site.mjs` writes `src/styles/weave.site.css`: the same file with its two reduced-motion media queries resolved (the `no-preference` one unwrapped, the `reduce` one dropped). The layouts load that copy; a test rebuilds it and compares.
4. Checks: every check that reached the calm page with the browser's reduced-motion emulation now saves the pause instead; `gates-motion.mjs` gets rows that turn the setting on and expect the full page, and a no-JavaScript row that compares the setting on and off. `gates.mjs` must not grow.
5. Keep the selector names `calm` and `hush` as they are (a saved pause sets both): renaming them is a wide diff with no change a visitor sees.

Rejected: changing the Weave file in the specweave repository (it serves other sites, where the owner has not asked for this); a later CSS rule to undo Weave's (nothing overrides `transition: none !important` for every element); removing the pause switch (WCAG 2.2.2 needs a way to stop motion that starts by itself, and it is now the only one).

Risks: visitors who set Reduce motion for vestibular reasons now get the moving page until they press Pause in the footer; the report says so. The owner's own browsers have `full` saved, so only fresh profiles prove the change.

## Decisions

### Asked
- D-01 Should persi.dev follow the system Reduce motion setting? → "No, motion should always be enabled. It should not be connected to the macOS setting." (owner, relayed by the coordinator on December 12, 2026; replaces his earlier card answer "Keep following the system setting")
### Defaulted (change any before sw-do)
- D-02 The visitor's own pause stays (footer button, phone menu row) → kept (reversible).
- D-03 The inner pages count as "the site" → their transitions no longer follow the setting either (reversible).
### Open
- none

## Tasks

### T-01 Head script, styles, prompt and locales no longer read the setting
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/persi-site/src/home/motionScript.ts, repositories/anton-abyzov/persi-site/src/home/home.css, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/src/styles/weave.site.css, repositories/anton-abyzov/persi-site/tests/site.test.ts | Test: curl -fsS https://persi.dev/ | (! grep -q 'prefers-reduced-motion')

### T-02 Checks reach the calm page by the saved pause and prove the setting changes nothing
- AC: AC-05 | Files: repositories/anton-abyzov/persi-site/scripts/gates.mjs, repositories/anton-abyzov/persi-site/scripts/gates-motion.mjs, repositories/anton-abyzov/persi-site/scripts/gates-shows.mjs | Test: grep -q 'All gates pass' .specweave/increments/1809-persi-motion-ignores-os-setting/reports/gates/GATES.md

### T-03 Review, merge, deploy and live proof
- AC: AC-06 | Files: .specweave/increments/1809-persi-motion-ignores-os-setting/reports/motion-proof/MOTION.md | Test: grep -q 'Result: 0 failed' .specweave/increments/1809-persi-motion-ignores-os-setting/reports/motion-proof/MOTION.md
