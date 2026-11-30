# Redesign the SpecWithCode README: an animated hero that explains it at a glance, value-first copy, download and store badges, feature blocks with one visual each

## Problem

The owner, November 30, 2026: "The README file or the homepage of the GitHub repository must be really, really improved. It must be cleaner, with beautiful videos... on the homepage of our web, this is way better, way cleaner, to understand how it's actually working."

The README at `github.com/anton-abyzov/specwithcode` (188 lines) opens with a dark app screenshot and a busy 15 s tutorial capture. The diagram that explains the product, the one on `specwithcode.com`, sits inside a closed `<details>` as a 6.9 MB light-only GIF. Below that come two comparison tables, an install section repeated twice, and settings-level notes ("Use it", "Details") that belong in the docs. A visitor cannot tell in ten seconds what the app does or why to install it. There are no App Store or Google Play links, though both listings are live.

## Scope

In:
- `README.md` in `repositories/anton-abyzov/specwithcode`, rewritten.
- New images under `assets/readme/`: the hero loop and four feature drawings, each in a light and a dark version.
- A new page `docs/user/using-the-app.md` that keeps the long "Use it" and "Details" text.
- Removal of `assets/readme/hero-loop.gif` and `assets/readme/hero-loop.mp4`, which nothing else links.

Out:
- The website, the app code and any release (a README change needs none).
- The 1554 mascot renders (see D-02).
- Any Higgsfield spend.

## Acceptance Criteria

- [ ] AC-01: Above the fold the README shows the app name, one value line and an animated loop of the website's coordinator diagram. The loop is an animated WebP under 10 MB, served through `<picture>` with a dark and a light version, with an alt text that tells the same story and a caption that calls it an illustration.
- [ ] AC-02: A short value-first section follows `decision_marketing_value_first_positioning`: the plans you already pay for, one coordinator per project, Claude Code and Codex threads, any machine you own. The limit claim states its condition (signed in to the next provider, the order you set). The text has no savings, unlimited or resale claim, never calls the app a fork, and links the site as `specwithcode.com` with UTM tags.
- [ ] AC-03: Download badges for macOS, Windows and Linux and store badges for the App Store and Google Play sit directly under the hero. Every badge link answers HTTP 200 (after redirects).
- [ ] AC-04: Four feature blocks, each with one drawing in a light and a dark version. Every provider named in a drawing shows its official mark from the site's provider set, visible in both themes. Drawings are the website's illustrations of real app surfaces, labelled as illustrations; the real-run capture and the real screenshot stay reachable.
- [ ] AC-05: The long "Use it" and "Details" text is in `docs/user/using-the-app.md`, and install detail, build and status are collapsed or linked. The License section and the `THIRD_PARTY_NOTICES.md` link are kept. The page shows under 1,000 words before anything is expanded (1,815 before this change).
- [ ] AC-06: The README has no script, no external stylesheet and no `style` attribute. Every relative link and image path in it resolves to a file in the repository.
- [ ] AC-07: The pull request is merged with required checks green. `/Users/anton/.specwithcode/m5/evidence/readme-redesign/` holds before and after screenshots of the page on github.com in light and dark, taken headless.

## Approach

1. **Capture rig** (scratch, not committed): Playwright headless against the live `specwithcode.com` page.
   - Hero: the `.wv-stage` element (`FlowStage.tsx`), widened to 700 CSS px, recorded in real time at 2x (1464 px) with transparent corners. Each frame keeps its own timestamp, so the loop plays at the page's true speed; frames closer than 45 ms are merged, about 20 frames a second. Both scenes play ("Plans you pay for" first), 25 s, lossless `libwebp_anim`, 4.8 MB light and 5.0 MB dark. Chrome virtual time was tried first and dropped: the scene clock reads the frame timestamp, which virtual time does not move.
   - After review round 1 the rig also: rewrites "Picked up with full history" to "Picked up recent history" and "history kept" to "recent history kept" (a switch carries the recent conversation, `docs/user/portable-handoffs.md`); relabels the "Free accounts" tab "Free plans too" and hides both scene price badges, since a scene mixes free and paid plans; drops every frame where a card shows more than one mark, name or plan line or any of them below full opacity, so a provider swap is one clean cut and never pairs one provider's mark with another's name. The live site still says "full history"; that is a follow-up for the site, outside this increment.
   - After review round 2 the rig also hides the usage meter and percentage on the Copilot and DeepSeek (API key) cards: neither connection reports plan usage, so a percentage there would be invented.
   - Feature drawings: four of the site's benefit drawings (`benefits/visuals.tsx`: coordinator, limits, machines, one window) as stills at their complete state, each 590 CSS px wide at 2x pixels. In the README they alternate right and left beside their text (`align`), and stack on a phone. A 2 by 2 table was dropped because GitHub draws borders on every table.
   - Two faults in the live site's stylesheet are corrected in the rig, not on the site: the white Codex and Copilot marks lose their dark plate (`.logo` wins over `.logoDark`), and the limits drawing's "continued on Codex" line never shows (`.fallback` wins over `.fallbackOn`). The captures show what the components intend.
2. **README**: icon, name, value line, hero, badges, value-first section, feature grid, "See it running" (real run and real screenshot), install in three steps, comparison table, collapsed "Built with itself", build from source and status, privacy, contributing, license.
3. **Docs**: move "Use it" and "Details" to `docs/user/using-the-app.md` unchanged in meaning; link it from the README and from `docs/README.md` if that file indexes user pages.
4. **Check**: render the Markdown through GitHub's own API into a local page for iteration, then screenshot the pushed branch on github.com in both themes.

Rejected:
- A hand-drawn animated SVG. Crisper and smaller, but it redraws a diagram the owner already likes, and text would fall back to each visitor's system font.
- An MP4 for the hero. A repository file does not embed as a player, and an uploaded video cannot switch between light and dark.
- GIF. 256 colours and about three times the size of WebP at the same quality.

Risks:
- GitHub's dark dimmed theme has a different canvas colour. Transparent images avoid a mismatch.
- The loop restarts from an empty frame. The first scene is trimmed so the opening frame already shows the coordinator and the goal.

Changed while doing the work: AC-05 first capped `README.md` at 130 lines. `<picture>` blocks alone take 20 lines, so line count says nothing about what a visitor reads. The limit is now the words shown before anything is expanded.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: The hero is a capture of the website's own diagram, not a new drawing. (the owner named the site as the model)
- D-02: The 1554 mascot renders stay out of the README. They are Anthropic's, Meta's and Google's characters; 1554 D-03 holds their publication for the owner's approval and requires a "not affiliated" line; and the lineup has no Codex or Copilot, which the pitch leads with. One mascot visual can be added later if the owner asks. (reversible)
- D-03: No Higgsfield credits are spent. Captures and encoding run on M5. (reversible)
- D-04: `hero-loop.gif` and `hero-loop.mp4` are deleted from the tree; `demo.gif` (the real run) and `app-window.webp` (the real screenshot) stay. (reversible from Git history)
- D-05: The scene order in the loop is "Plans you pay for" first, to match the value-first text. (reversible)

### Open
- none

## Tasks

### T-01 Capture the hero loop and the feature drawings
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/assets/readme/ | Test: `ls -l assets/readme/*.webp` shows a light and a dark file for the hero and for each of four features, each under 10 MB, and a contact sheet of first, middle and last frames is read by eye

### T-02 Rewrite the README and move the long text to docs
- AC: AC-02, AC-03, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/docs/user/using-the-app.md | Test: `node rig/check-readme.mjs README.md` (scratch) reports every relative path present, every badge link 200, no `<script`, `<link`, `style=` or "fork", and under 1,000 visible words

### T-03 Pull request, screenshots on github.com, merge
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/README.md | Test: `gh pr view <n> --json state,mergedAt` says MERGED, and the evidence folder holds `before-light.png`, `before-dark.png`, `after-light.png` and `after-dark.png`
