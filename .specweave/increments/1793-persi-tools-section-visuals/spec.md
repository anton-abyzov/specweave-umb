# persi.dev tools section: real visuals, less text

## Problem

The "tools and automation" section on persi.dev (`#tools`, built in persi-site PR #15) explains itself in paragraphs. The Higgsfield step shows three grey gradient boxes instead of generated media, the Chrome steps do not look like a browser, the four cards under the run are bullet lists, and the iPhone Mirroring figure is a schematic grid. Anton, December 11, 2026: "Prefer less text and more visuals", "a beautiful video part which you could generate with this", "about this extension: how to use it, maybe simplify it", "showcasing how this iPhone mirror looks in the real world and a couple of examples".

## Scope

In: the `#tools` section of the home page in `repositories/anton-abyzov/persi-site`: its component, stylesheet, copy keys, tests and media. Real Higgsfield stills and a 4 second clip; browser-like windows for the two Chrome steps; a 3-step "how to use" visual for the Chrome extension; an access-card visual for computer use; a Mac iPhone Mirroring window with a fictional app screen and 3 example asks; a visual MCP card. Review, merge, deploy and a live check.

Out: every other section of the home page, the header link to `#tools`, the pricing band, translations, the app itself.

## Acceptance Criteria

- [x] AC-01: Step 2 of the run shows three stills and a clip generated with Higgsfield (files in `public/home/tools-media/`); the clip plays only when motion is allowed, never through the `autoplay` attribute, and shows its poster otherwise.
- [x] AC-02: Steps 1 and 3 render as browser windows (tab strip with the agent's blue "Persi · Work" tab group, address bar) holding the product page and the draft post on `lindenshop.example`.
- [x] AC-03: The section's prose (words outside the pictures) is at most half of the December 11 version (528 words on the live page; 591 with the words inside the pictures), and its total visible words are fewer, with every limit still stated: macOS only, not in the EU, no camera or microphone, example data, your Higgsfield credits, no resale.
- [x] AC-04: The Chrome extension card is a 3-step visual (Add to Chrome, paste the pairing code, agents work in a Persi tab group) using the app's own UI strings.
- [x] AC-05: The iPhone card shows a Mac window titled iPhone Mirroring with a phone screen of a fictional app in it and 3 example asks that need only taps, reading and US keyboard typing.
- [x] AC-06: Every claim and UI string matches the app on origin/main (tab group colour and title, access card buttons, "Needs you", server list, tool names); no vendor mark is drawn or recoloured.
- [x] AC-07: At 390, 768 and 1440 px wide with reduced motion, in light and dark, the section has no horizontal overflow, no console error and no text under 9 px; `npm run typecheck && npm run lint && npm test` pass.
- [x] AC-08: Reviewed by Gemini 4 Neon, merged with green CI, deployed, and https://persi.dev/#tools serves the new section.

## Approach

`src/home/ToolsBand.tsx` and `src/home/tools.css` are rewritten; `tools.*` keys are replaced in place in `src/i18n/locales/en.ts` (they moved there from `src/i18n/messages.ts` when PR #17 landed); `tests/tools.test.ts` keeps its invariants (copy only from message keys, tokens only, resting state is the finished run, only transform and opacity animate, nothing moves in calm or reduced motion) with new counts and a new media assertion. Generated media lives in `public/home/tools-media/`, apart from the byte-for-byte vendor logos in `public/home/tools/`.

Decisions: the clip is 4 s (Veo 3.1 Lite from still 1, 6 credits; three Nano Banana 3 stills, 1.5 credits), so the copy says 4 seconds. The clip plays once with the run and again from its own play button, so nothing moves for more than 5 s without a control. The draft post stays on the fictional shop's site: no real social network's interface is imitated. The phone screen is a drawn fictional app, never a real iPhone screenshot or Apple icon. iPhone examples are worded as asks ("Ask for things like"), because the app lists no proven examples yet.

Six locales landed on main during the work (persi-site PR #17), so the new strings are translated into de, es, fr, ja, ko and ru in `src/i18n/locales/`, each by one translator and one independent checker.

Risk: the pricing branch lands at the same time in `messages.ts`; whoever merges second rebases.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Higgsfield spend → 7.5 credits spent (3 stills, one 4 s clip); ask before more.
- D-02 Step 4 label → "Needs you" (the app's thread status) instead of "Waiting for you", which the app does not show.
### Open
- none

## Tasks

### T-01 Generate and encode the media
- AC: AC-01 | Files: repositories/anton-abyzov/persi-site/public/home/tools-media/ | Test: ls repositories/anton-abyzov/persi-site/public/home/tools-media

### T-02 Rebuild the section, its copy and tests
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/persi-site/src/home/ToolsBand.tsx, repositories/anton-abyzov/persi-site/src/home/tools.css, repositories/anton-abyzov/persi-site/src/home/tools-cards.css, repositories/anton-abyzov/persi-site/src/i18n/locales/en.ts, repositories/anton-abyzov/persi-site/tests/tools.test.ts | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-05 Translate the new strings
- AC: AC-06 | Files: repositories/anton-abyzov/persi-site/src/i18n/locales/, repositories/anton-abyzov/persi-site/src/i18n/same-as-english.json | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-03 Headless checks at 390, 768 and 1440
- AC: AC-07 | Files: .specweave/increments/1793-persi-tools-section-visuals/reports/ | Test: node shoot.mjs against the production build, reduced motion, light and dark

### T-04 Review, merge, deploy, verify live
- AC: AC-08 | Files: repositories/anton-abyzov/persi-site | Test: curl -s https://persi.dev/ | grep tools-media
