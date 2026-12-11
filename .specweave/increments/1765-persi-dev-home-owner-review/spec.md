# persi.dev home: owner review round, December 10

## Problem

The owner reviewed the live https://persi.dev on December 10, 2026 after the 4K art deploy and listed 16 changes. The page waits for a press of play on his Mac, the wordmark is plain, the header is a flat purple slab, the example project ("Bean & Brew") is unclear, and several product points have no section: one coordinator for all work, verification by a second model family, shared tools, artifacts, the plan board and the phone apps.

## Scope

In: the 16 items below on the home page, header and footer. Out: inner pages, DNS, accounts, new spend. Every section stays short.

## Acceptance Criteria

- [ ] AC-01: The scroll animation plays on every visit, including with the OS Reduce motion setting; the header pause button is the only opt-out and its choice is saved.
- [ ] AC-02: The header and footer wordmark is the approved "Signal slash" mark, "per/si" with a thin gold slash and "si" in gold (`#FFD15C` dark, `#7A5800` light), and the favicon is the "/si" tile, both from the vector kit in `~/.specwithcode/m4/evidence/persi-brand/wordmark-final/` (never drawn here; until the kit lands, live text in the same colours). Only the two-word form "super intelligence" is used; a gate fails on the single word and on "personal super intelligence".
- [ ] AC-17: The hero shows, above the h1, a pill label with gold "SI", a slanted gold slash and "SUPER INTELLIGENCE" in small caps; the h1 "One SI for your day and your code" with "SI" in gold; the lead "SI is short for super intelligence: the models you already use, working as one. Persi plans the work, hands it to coding agents on your own machines and keeps you posted on your Mac and iPhone."; and the foot "Apple silicon, macOS 13 or later. Say PUR-see." The meta and JSON-LD description read "Persi: one SI (super intelligence) for all your work. It plans the work, runs coding agents on your own machines and keeps you posted on your Mac and iPhone." Open Graph images carry the lockup, the pill, the hero line and the tagline "One SI for all your work." The footer carries the tagline.
- [ ] AC-03: A beat "One SI for all your work" shows a top coordinator node fanning out to the project clusters "Client app", "Personal finances" and "Side project", each with threads.
- [ ] AC-04: The limits orbit shows Claude Code, Codex, Gemini CLI, GitHub Copilot, Muse Code, DeepSeek, Qwen, Cursor and OpenCode with official logo files; at its limit Claude Code's ring turns red with "Limit reached" and the thread moves to Codex; step 3 reads "Codex continues in the same project, on the same machine".
- [ ] AC-05: The hand-off card shows a plan chip per worker (Claude Code "Max plan", Codex "ChatGPT Plus", DeepSeek "own API key", GitHub Copilot "Copilot Free $0") and keeps the 99% hand-off.
- [ ] AC-06: The machines constellation shows official provider logos on every node (Mac: Claude Code and Codex; Linux server: Gemini CLI; Windows PC: GitHub Copilot; Cloud VM: the Hetzner logo and its agent) and an iPhone node "Controls everything" linked to all.
- [ ] AC-07: The header is translucent glass (backdrop blur and saturation, hairline border, sheen) and compacts on scroll, with a solid fallback under `prefers-reduced-transparency`.
- [ ] AC-08: A verification beat states that every result gets an adversarial review by a second model family before it ships and that the Daily, Complex and Review tracks fall back to the next model when one runs out of usage.
- [ ] AC-09: "Bean & Brew" appears nowhere; the example is project "Linden Shop" with threads "Checkout page", "Order emails" and "Tests and CI"; the Agenda card has one routine ("Monthly profit and loss", Run now) and one "On request".
- [ ] AC-10: A tools beat says one Chrome extension, computer use and MCP give every agent the same tools (browser, desktop apps, files).
- [ ] AC-11: An artifacts beat shows animated tiles for documents, Excalidraw diagrams, spreadsheets, slide decks, design systems and mockups, and HTML reports, with the open formats (.md, .pdf, .xlsx, .pptx, .excalidraw).
- [ ] AC-12: A plan board beat shows cards moving To do, In progress, Done, synced with the project's spec, with one line that it builds on SpecWeave.
- [ ] AC-13: The page names the iPhone and Android apps, with the store caveat only while the Persi listings are pending; the "Get Persi" card is glass in the site's card system.
- [ ] AC-15: At rest the hero star carries the major provider marks (Claude, OpenAI, Google Gemini, Meta and two more) inside or around it; as scrolling starts they leave the star and fly into their orbits. Official logo files only, with the existing trademark note.
- [ ] AC-16: No locale route shows English copy under a non-English address: until the translation pass, the language switch is hidden and every locale route (`/ru/` and the others, home and inner pages) redirects to its English page and stays out of the index and the sitemap; a gate checks every locale route.
- [ ] AC-18: No page of persi.dev shows "SpecWithCode" or "formerly SpecWithCode" in visible copy, titles, meta, Open Graph, JSON-LD, the sitemap, the FAQ or the footer; "from the makers of SpecWeave" stays. Technical ids that cannot change yet (download file names, the GitHub repository address, the update feed) are the only remaining matches and are listed in the report with the count before (614 across the 8 sitemap pages on December 10, 2026) and after.
- [ ] AC-19: `specwithcode.com`, `www.specwithcode.com` and `specwithcode.dev` answer 301 to persi.dev, page to page where a match exists and to the home page otherwise, by editing redirect rules only; no domain or zone is deleted and paths the app itself needs (update feed, downloads, API) keep working. `curl -I` output is in the report.
- [ ] AC-20: On the home page the last section's sky runs into the footer with no hard line, in both themes, at 1440 and 390 px, in full motion, calm and no-JavaScript modes. The footer has a brand block with the tagline, grouped link columns (Product, Resources, Company and legal, Community) holding only links that exist, official store badges or plain app links, a bottom line with the license and version, and a language switch only for locales that have real translations.
- [ ] AC-21: The models section states that Persi is not a coding harness: it runs and coordinates the harnesses you already have (Claude Code, Codex, Gemini CLI, GitHub Copilot and others). (owner, December 10, 2026, 7:03 PM ET)
- [ ] AC-22: Each machine in the constellation shows its subscriptions as official logo chips with a count (Mac: Claude Code x2 and Codex; Linux server: Claude Code and Gemini CLI x2; Windows PC: GitHub Copilot and Codex; Cloud VM: the Hetzner logo and Muse Code), and the iPhone is a device mockup holding the real App Store screenshot of the Machines list, linked to every machine. The artifacts section (AC-11) names only kinds the app has: pages and reports, whiteboards, sheets, docs, decks, designs, images and video, and pages installed as apps; it claims no public share links and no video generation. (owner, December 10, 2026, 7:03 PM ET)
- [ ] AC-23: The artifacts panel plays as a short story: tiles appear one by one as named agents make them, and the report tile opens into a real-looking HTML report with example data, labelled as an example; reduced-motion and no-JavaScript visitors see the finished panel with the report open. (owner, December 11, 2026)
- [ ] AC-24: The header lists Artifacts, the address bar and the highlighted link follow the section in view (the artifacts section is `#artifacts`, not `#assistant`), the pause and theme buttons have visible tooltips and accessible names, and the menu works by touch and keyboard at 390, 768 and 1440 px wide with no clipped or wrapped links. (owner, December 11, 2026)
- [ ] AC-25: In the machines constellation each machine shows one sign-in per provider, labelled as an account (Mac: Claude account 1 and Codex account 1; Linux server: Claude account 2 and Gemini account 1; and so on), with no "x2" counts; a short animated moment shows an account nearing its limit on one machine and the thread continuing on another machine's account with its history kept, worded to match how the app's fallback really works and without implying token resale. This replaces the counts in AC-22. Plain "Persi" labels stay plain; the gold "si" is in the logo only. (owner, December 11, 2026)
- [ ] AC-14: `npm test`, lint, typecheck, build and `scripts/gates.mjs` pass; recordings at 1440 and 390 with motion on are in `reports/`.

## Approach

Fresh branch from origin/main after increment 1763 merges, since both change the same stage. Engine, beats and design CSS change in the prototype and reach the site through `scripts/sync-home-design.mjs`; cards, header and footer are site code. Provider logos are official files only (the app's set, the Hetzner press kit). Risks: page length and weight with five more beats, measured by the gates; forcing motion under Reduce motion is the owner's choice and the pause button stays one click away.

## Decisions

### Asked
- D-01 Motion plays by default for everyone, the pause button is the opt-out → yes (owner, December 10, 2026)
- D-02 Plan chips and prices on the hand-off card as listed in AC-05 → as given (owner, December 10, 2026)
- D-05 Final brand: headline, tagline and the "per/si" wordmark as in AC-02 and AC-17 → approved (owner, December 10, 2026; project memory `decision_persi_wordmark_and_tagline.md`)
- D-06 The PR is reviewed by Gemini 4 Neon at extra high effort → owner's choice (December 10, 2026)
- D-07 Persi is a brand-new product: remove SpecWithCode from persi.dev and point the old domains at persi.dev → yes (owner, December 10, 2026; project memory `decision_persi_clean_break.md`)
- D-08 Ship in waves as each passes its gates and review, without waiting for the whole round (owner, December 10, 2026, 2:55 PM ET)
- D-09 SI is explained once per surface as "SI / super intelligence", always two words; this replaces the earlier rule never to spell it out (owner, December 10, 2026; project memory `decision_persi_wordmark_and_tagline.md`)
- D-10 The pill and sub-line are localised in the translation pass that follows design approval, since locale routes redirect to English until then (follows D-04)
### Defaulted (change any before sw-do)
- D-03 This round starts after 1763 merges instead of in parallel, to avoid two branches rewriting the same stage (reversible)
- D-04 Untranslated locale routes redirect to English and the switch is hidden until the one translation pass that follows design approval (owner's rule of December 10, 2026: translate once, after approval), instead of translating now (reversible)
### Open
- none

## Tasks

### T-01 Motion by default, wordmark, glass header, Get Persi card
- AC: AC-01, AC-02, AC-07, AC-13, AC-16, AC-17 | Files: repositories/anton-abyzov/persi-site/src, repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/scripts/gates.mjs | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-02 Example project, Agenda card, limits orbit, hand-off chips, machines logos
- AC: AC-04, AC-05, AC-06, AC-09, AC-15 | Files: repositories/anton-abyzov/persi-site/src/home, repositories/anton-abyzov/persi-site/public/home/assets, repositories/anton-abyzov/persi-site/scripts/sync-home-design.mjs, repositories/anton-abyzov/persi-site/tests/site.test.ts | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-03 New beats: one SI, verification, tools, artifacts, plan board, mobile
- AC: AC-03, AC-08, AC-10, AC-11, AC-12, AC-13 | Files: repositories/anton-abyzov/persi-site/src/home, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/scripts/sync-home-design.mjs, repositories/anton-abyzov/persi-site/tests/site.test.ts | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-05 Clean break: SpecWithCode mentions and old-domain redirects
- AC: AC-18, AC-19 | Files: repositories/anton-abyzov/persi-site/src, repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/scripts/gates.mjs | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-06 Footer and the soft transition into it
- AC: AC-20 | Files: repositories/anton-abyzov/persi-site/src/components, repositories/anton-abyzov/persi-site/src/views/HomeStory.tsx, repositories/anton-abyzov/persi-site/src/styles, repositories/anton-abyzov/persi-site/src/home/home.css, repositories/anton-abyzov/persi-site/tests | Test: npm --prefix repositories/anton-abyzov/persi-site test

### T-04 Gates and recordings
- AC: AC-14 | Files: repositories/anton-abyzov/persi-site/scripts/gates.mjs, .specweave/increments/1765-persi-dev-home-owner-review/reports | Test: npm --prefix repositories/anton-abyzov/persi-site run build
