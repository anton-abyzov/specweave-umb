# Rework the SpecWithCode README with real app captures: animated coordinator hero, one-line install, feature grid, sourced comparison table

## Problem

The owner, December 4, 2026: "I think nobody is doing anything with artifacts, so we need a real beautiful style ... I think we need to rework our README page to look way better than our competitors."

The README at `github.com/anton-abyzov/specwithcode` shows one 15 s limit-switch capture and one dark screenshot. It has no picture of the coordinator with its workers, of artifacts (reports, designs, sheets, whiteboard, forms), of review on another model family, of the phone and Watch apps, of tracks or of the CLI. The two READMEs it is measured against do better: `stablyai/orca` pairs every feature with a real product screenshot and a Docs link, and `getbb.app/compare/t3-code-alternatives` opens with a headline, a one-line install and one clean app picture. The comparison table in our README names no product and cites no source.

PR #1113 (increment 1576, November 30) redesigned the README around the website's drawings. It passed review and was never merged, and the owner now asks for real captures instead of drawings, so 1576 is superseded.

The repository has 29 stars on December 4, 2026 and converts about 16% of visitors (growth report, `.specweave/reports/threads/2026-12-04-specwithcode-growth-benchmarks-policy-bbe054-85d538.md`). The README is the page those visitors judge.

## Scope

In:
- `README.md` in `repositories/anton-abyzov/specwithcode`, rewritten: hero with an animated real capture, one-line install, feature grid with one real capture per feature, a comparison table with a date and a source per competitor claim, badges and a star call to action.
- New images under `assets/readme/`, all captured headless from the shipped app.
- `docs/user/using-the-app.md`, which takes the long "Use it" and "Details" text (carried over from PR #1113, where it was reviewed).
- A note at the top of `README.zh-CN.md` if its content falls behind the English page.

Out:
- App code, the website, a release.
- Speed numbers, until the 1619 report lands.
- A short product name. The owner has not chosen one.
- Homebrew or `npx` install. The one-line install is the one that exists today.
- A Chinese translation of the new page (follow-up).

## Acceptance Criteria

- [ ] AC-01: The first screen shows the icon, the name, one value line, the one-line install and an animated capture of a coordinator handing work to workers, recorded from the shipped app. The animation is under 4 MB.
- [ ] AC-02: Every image the README shows is a headless capture of the shipped app (desktop web client, CLI output, or the iOS and Watch apps), running a demonstration project. No drawing, no mock-up, no text edited after capture. Each caption says what the picture is. The capture scripts and a list of what each image shows are in `reports/captures.md`.
- [ ] AC-03: The feature grid covers: coordinator and workers on several machines, artifacts (HTML report, design, sheet, whiteboard, form), review on another model family, phone and Watch, tracks and fallback, the CLI. Each block has a short headline, one or two lines, a Docs link that resolves, and one capture. A feature with no honest real capture is listed in text and named in the report as a gap, never drawn.
- [ ] AC-04: The comparison table names T3 Code, Orca and bb, carries a "checked December 4, 2026" line, and every claim about another product links to that product's own page, docs or repository. It includes at least two rows where another product is ahead. No claim comes from memory or from an unverified cell of the 1617 matrix.
- [ ] AC-05: The text never says or implies that SpecWithCode came from, was built on or was forked from T3 Code, never states the opposite, gives SpecWeave no age, introduces no short name, makes no savings, unlimited or resale claim, and states the condition on every fallback claim. The License section and the `THIRD_PARTY_NOTICES.md` link stay. `LICENSE` and `THIRD_PARTY_NOTICES.md` are unchanged.
- [ ] AC-06: No capture shows a personal path, an account email, a real machine name or a private thread. The app icon is `assets/prod/black-macos-1024.png` (the newest), and provider marks are the app's own.
- [ ] AC-07: `assets/readme/` totals under 12 MB, no single still is over 400 KB, and the README has no script, stylesheet or `style` attribute. Every relative link and image path resolves, and every external link in the page answers 200.
- [ ] AC-08: The pull request is merged with required checks green and carries before and after screenshots of the rendered page. A reviewer on another model family has read the diff.

## Approach

1. **Capture rig** (scratch `~/.specwithcode/m5/scratch/2026-12-04-readme-real-captures/`, not committed). The installed 1.1.28 build's own server runs on a private data folder and port (`specwithcode serve --base-dir`), so the live app and its database are untouched. A small demonstration repository (`shop-web`, a storefront with a promo-code module) is the project. Playwright drives it headless at 1440 by 900, 2x.
   - The demo runs are real: a coordinator on Claude Code is given a goal and starts workers on the providers signed in on M5. Artifacts are made by the agents through the app's own tools. Nothing is typed into the DOM after the fact.
   - A second private server stands in for a second machine if the pairing flow accepts it on one host. If it does not, the machines picture comes from the running fleet with names changed in the page, and the caption says so.
   - Phone and Watch: existing real simulator captures from the store harness are used if they are current. Otherwise the phone layout of the web client is captured and labelled as such, and the Watch is text only.
2. **Encoding**: stills as WebP, the hero as an animated WebP with an MP4 linked beside it.
3. **README**: hero, install, badges, feature grid (HTML table, text left and picture right, as Orca does), "How it compares", built with itself (collapsed), install details, privacy, build, contributing, license.
4. **Comparison**: claims come from the 1617 worker's matrix once it lands; until then only from what I can open and quote today. Each cell about another product gets a link.
5. **Check**: a script verifies links, paths, sizes and banned words; the Markdown is rendered through GitHub's API for a local preview, then the pushed branch is captured on github.com in light and dark.
6. **Review**: one adversarial review on another model family before merge.

Rejected:
- The website's drawings (PR #1113). The owner asked for real captures.
- Screenshots of the live app with names rewritten in the page (the 1581 recipe) as the main source. It edits text after capture, and one missed string publishes a private title.
- GIF for the hero. Larger and 256 colours.

Risks:
- A real multi-agent run costs plan usage and can stall. Each run is one small task on a ten-line module.
- The real machine name appears in the app's own chrome. Views are chosen or cropped so it does not show; if it must show, the capture is dropped.
- The 1617 matrix may not land in time. The table then ships with fewer rows, all sourced.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: 1620 supersedes 1576. PR #1113 is closed with a pointer to the new PR once that merges; its branch stays. (reversible)
- D-02: The one-line install is the existing `curl ... install.sh | bash`, with what it installs stated beside it. No new install route is invented here. (reversible)
- D-03: The demonstration project is a fictional storefront, and captions say "demonstration project". (reversible)
- D-04: Speed is not claimed. A row is added when 1619 publishes its harness. (reversible)
- D-05: `demo.gif` (the real limit run) stays; `hero-loop.gif`, `hero-loop.mp4` are removed as in 1576 D-04. (reversible from Git history)

### Open
- none

## Tasks

### T-01 Stand up the capture rig and stage the demonstration project
- AC: AC-02, AC-06 | Files: .specweave/increments/1620-readme-real-captures/reports/captures.md | Test: `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8431/` prints 200 and `reports/captures.md` names the build version and the rig path

### T-02 Capture the hero and the feature pictures
- AC: AC-01, AC-02, AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/assets/readme/ | Test: `node rig/check-assets.mjs` (scratch) reports every file under its size limit and the total under 12 MB, and a contact sheet is read by eye for private strings

### T-03 Rewrite the README, move the long text to docs
- AC: AC-01, AC-03, AC-04, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/docs/user/using-the-app.md, repositories/anton-abyzov/specwithcode/docs/README.md, repositories/anton-abyzov/specwithcode/README.zh-CN.md | Test: `node rig/check-readme.mjs README.md` (scratch) reports every relative path present, every external link 200, no banned wording, no `<script`, `<link` or `style=`

### T-04 Pull request, review on another model family, screenshots, merge
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/README.md | Test: `gh pr view <n> --json state,mergedAt` says MERGED and the PR body shows before and after screenshots
