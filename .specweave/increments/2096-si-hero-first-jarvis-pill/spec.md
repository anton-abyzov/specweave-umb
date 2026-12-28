# persi.dev opens with the SI hero again and advertises Persi Jarvis as a supporting link and section

## Problem

Since increment 1947 (AC-06) persi.dev opens with a full-height Persi Jarvis band ("Talk to your Mac. Jarvis does it."). It pushes the product hero ("Persi. One SI for all your work.") below the fold at every size: the story starts 633 px down on a 1440x900 window and 959 px down on a 390x844 phone. The owner asked on December 28, 2026 for the SI hero to open the page again, with Persi Jarvis still mentioned on the main page as a supporting element, "maybe as a clickable link or some kind of beautiful way to advertise it".

## Scope

In: the home page of `persi-site` in all 7 live locales. The SI hero opens the page, a Persi Jarvis announcement link sits in the hero, the Persi Jarvis band moves below the story, and the header row, the menu, the section tracking, the tests, the browser gates and the README follow.

Out: the `/jarvis/` page, the Jarvis demo itself, the story's copy and motion, new translations, the app.

## Acceptance Criteria

- [ ] AC-01: At scroll 0, in every live locale, the first section of `<main>` is the story and its hero (`Persi. One SI for all your work.`, the page's one h1) is in the first window at 1440x900, 1280x720 and 390x844. Nothing moves the fixed stage away from its place at the top.
- [ ] AC-02: The hero carries one Persi Jarvis announcement link to `/jarvis/`: the Jarvis mark, the full name, the release state line (`New in Persi for Mac`, or the coming-soon line while `JARVIS_RELEASED` is off) and an arrow. It reuses existing locale strings, never overlaps the headline, the buttons or the providers' marks at the three sizes in en, de and ru, in light and dark, has a visible keyboard focus ring and a touch target of at least 44 px on phones, and shows in the calm and no-JavaScript layouts.
- [ ] AC-03: The Persi Jarvis band keeps its id `jarvis`, its h2, its demo with the no-JavaScript Pause control and both release states, and sits after the story and before the tools section. It covers the fixed stage, and its edges meet the sections around it without a seam in light and dark.
- [ ] AC-04: The header row and the menu list the sections in page order, so Jarvis comes after Assistant and before Tools. The Jarvis link is marked and the address reads `#jarvis` only while the band is in view; at the top of the page no link is marked and the address has no hash. `/#jarvis` opens at the band.
- [ ] AC-05: `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass, and the PR's required CI is green.
- [ ] AC-06: After the merge, the production deploy of `https://persi.dev/` shows the SI hero first with the announcement link, in light and dark, on desktop and phone.

## Approach

`src/views/HomeStory.tsx` renders the story first and the band after it. The announcement link is the site's own element inside the hero's copy, like the repository star: the prototype comparison in `tests/site.test.ts` strips it and a test of its own checks its place. Its styles go in `src/home/home.css`, since `design.css` is synced from the prototype. `src/home/JarvisHero.tsx` loses the inline script that moved the stage under the band. `src/home/sectionNav.ts` treats the band as one more section after the story and loses the lead-in rule. `src/home/start.ts` keeps its story offset, which is now 0. `src/home/SiteHeader.tsx` puts Jarvis in page order.

Rejected: a second announcement above the SI pill (two stacked pills compete with the headline); removing the band from the home page (loses the demo and the localized pitch); keeping Jarvis first in the header while its section is near the end (the marked link would jump backwards while scrolling).

Risk: the hero copy is placed over the globe, so the link must fit short windows. Checked headless at the three sizes.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The announcement link opens `/jarvis/`, not `#jarvis`: the band is about 25 windows down the page, and the page is the feature's full pitch. The header's Jarvis link still jumps to the band.
- D-02 Jarvis moves to page order in the header row and the menu. This reverses 1947 AC-06 ("Jarvis leads both home section menus") on the owner's request that Jarvis is not the main point.
- D-03 The announcement sits under the hero's buttons, not above the headline.
### Open
- none

## Review

- Reviewer: project Review track (Gemini 4 Neon)
- Depth: standard
- Required: yes

## Tasks

### T-01 SI hero first, Jarvis announcement link and the band below the story
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/src/home/JarvisHero.tsx, repositories/anton-abyzov/persi-site/src/home/jarvis-hero.css, repositories/anton-abyzov/persi-site/src/home/home.css, repositories/anton-abyzov/persi-site/src/home/sectionNav.ts, repositories/anton-abyzov/persi-site/src/home/start.ts, repositories/anton-abyzov/persi-site/src/home/SiteHeader.tsx, repositories/anton-abyzov/persi-site/src/home/header.css, repositories/anton-abyzov/persi-site/src/i18n/same-as-english.json, repositories/anton-abyzov/persi-site/tests/jarvis.test.ts, repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/tests/nav-artifacts.test.ts, repositories/anton-abyzov/persi-site/tests/header-menu.test.ts, repositories/anton-abyzov/persi-site/scripts/gates.mjs, repositories/anton-abyzov/persi-site/scripts/check-seo.mjs, repositories/anton-abyzov/persi-site/README.md | Test: cd repositories/anton-abyzov/persi-site && npm run typecheck && npm run lint && npm test

### T-02 Headless visual check, merge, deploy and live check
- AC: AC-01, AC-02, AC-03, AC-04, AC-06 | Files: .specweave/increments/2096-si-hero-first-jarvis-pill/reports/visual-check.md | Test: curl -s https://persi.dev/ | grep -c 'class="hero-jarvis"'
