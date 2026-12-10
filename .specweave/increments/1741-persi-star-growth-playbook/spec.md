# Persi star growth: follow the Orca and bb playbook, with a dated launch plan

## Problem

`anton-abyzov/specwithcode` has 30 GitHub stars on December 9, 2026; `stablyai/orca` has 169,089 and `get-bb/bb` 6,593. The owner asked why, what those two did, and to follow the same strategy.

Evidence (full tables in `reports/strategy.md`):

- No launch has run. Show HN and Reddit were approved on December 3 for December 6 to 8 and were not posted; hn.algolia.com has no story for "specwithcode". Increment 1592 found the same on December 1 for the November 24 plan.
- 198 unique visitors in 14 days (November 25 to December 8). 18 of the 30 stars coincide with two X posts by one curator (@jaywcjlove, November 24 and 27). Since December 1: 5 stars from 123 visitor-days. @aabyzov has 292 followers.
- The two items an agent posted after the owner's yes (X, LinkedIn) ran; the three the owner was to post himself did not.
- Archived pages show Orca's and bb's jumps do not coincide with launch sites (Hacker News 21 and 23 points, Product Hunt #45). bb's jump (473 stars ten hours after, 2,355 two weeks after) coincides with one founder X Article with 549,471 views, by an author with 18,991 followers. Orca climbed 60 to 100 stars a day for 12 weeks beside daily founder posts in two languages, then about 500 a day from late June with no identified trigger.
- The product is being renamed Persi (increments 1740 and 1738). A launch under the old name now would use up the launch venues five weeks before the new name exists.

## Scope

In: the diagnosis and the two star curves with sources; the strategy and a dated action list; fact sheets and drafts for the launch as Persi; repository topics; a weekly traffic snapshot; the Persi README first screen and a Japanese README after 1740's text change; a sourced Conductor compare page on the live site now and three "switch from" guides on persi.dev after 1738 ships; the owner's decisions on date, hook and each public item; one adversarial review of the strategy.

Out: posting anything without the owner's yes for that item; writing the Show HN text (the owner writes it); paid promotion; the app rename (1740); the persi.dev site build (1738); renaming social pages; the criteria of increment 1635, which stay there.

## Acceptance Criteria

- [ ] AC-01: `reports/strategy.md` gives Orca's and bb's star counts by date from archived pages, ties each jump to dated events with a source link, and marks every link as "coincides with" unless a source states the cause.
- [ ] AC-02: `reports/strategy.md` lists what was planned, what ran and what did not since November 24, 2026, each row checkable against a log or a public link, and names the top three reasons for 30 stars.
- [ ] AC-03: The strategy has a dated action list where every public post, reply, message and submission is marked as needing the owner's yes, and none is sent without it.
- [ ] AC-04: `reports/drafts.md` holds the hook candidates, the X Article and Show HN fact sheets, the curator note, the ship-log template and a Reddit draft; each follows the brand rules (Persi, no origin claim, no SpecWeave age, no token resale, fallback stated with its condition).
- [ ] AC-05: An adversarial review by another model family ran on the Review track; each finding is answered in `reports/review.md` as fixed or declined with the evidence.
- [ ] AC-06: The repository's topics include `agent-ide`, `ade` and `worktrees`, and GitHub traffic is saved weekly under `reports/raw/<date>/` until February 28, 2027.
- [ ] AC-07: After 1740's text pull request merges, the README first screen carries the chosen hook, the real-run clip above the install line and links to Chinese and Japanese READMEs; merged with required CI green.
- [ ] AC-08: A Conductor compare page is published on the live site, and after persi.dev is live three `/guides/switch-from-*` pages, every competitor claim with a source link and a "Last verified" date.

## Approach

1. Research and plan (this turn): archived star counts, event research by two read-only agents, our own traffic and stargazer data with the owner login, then `reports/strategy.md` and `reports/drafts.md`.
2. Review the strategy on the Review track, settle findings in `reports/review.md`.
3. Ask the owner for the launch date and the hook first; every other card follows from those two.
4. Work that waits on other increments (README after 1740, pages after 1738) stays as tasks here and is not started in their files before they merge.
5. Launch-week items run only from approved drafts; results go to `reports/launch-log.md` with the star count before and 24 hours after each.

Rejected: launching SpecWithCode now and Persi in January (two half launches); making Show HN or Product Hunt the centre (neither moved Orca or bb); a paid creator test before the free route has run once (Orca's CEO denies paying, bb shows none; the two priced replies were $300 to $3,000 and $1,500 and up); more short brand videos (no measurable star in 1592).

Risks: the owner's own posts are the engine and did not happen twice before, so the plan keeps the owner's part to a short list of sittings, counted in `reports/strategy.md` section 6, and has an agent post approved text where the venue allows; the rename may slip past January 5 (the date moves by a week, checked on January 5); @aabyzov's reach is small (curator notes and the ship log are there to offset it, with no promise).

## Decisions

### Asked
- D-03 Launch date → as soon as the app says Persi, no fixed date (owner, December 9, 2026). persi.dev is not a gate.
- D-04 Hook → "Your coding agents, on all your machines, from your phone." (owner, December 9, 2026).
- D-10 Who posts → an agent posts the text the owner approved; Show HN optional and in his own words (owner, December 9, 2026).
- D-01 Every public post, reply, DM, comment or launch submission needs the owner's yes, one per item; no new spend (owner, December 9, 2026).
- D-02 Never say the product started from or was built on T3 Code; never imply token resale (owner rules).
### Defaulted (change any before sw-do)
- D-07 Product Hunt → dropped; Show HN optional and only in the owner's own words.
- D-08 Ship log → starts on launch day, three posts a week.
- D-09 Install line on launch day → `specwithcode.com/install.sh` unless a persi.dev one exists.
- D-05 Targets → three cases in `reports/strategy.md` section 5 (base 45 to 60 a week after launch); pivot rule at under 60 stars and under 800 visitors; 1,000 stays the goal with no date.
- D-06 Paid test of up to $2,150 (1592) → not run before the January 19 checkpoint.
### Open
- none

## Tasks

### T-01 Star curves, diagnosis and strategy report
- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1741-persi-star-growth-playbook/reports/strategy.md, .specweave/increments/1741-persi-star-growth-playbook/reports/orca-wayback2.txt | Test: test -s .specweave/increments/1741-persi-star-growth-playbook/reports/strategy.md && grep -c "web.archive.org" .specweave/increments/1741-persi-star-growth-playbook/reports/strategy.md

### T-02 Drafts and fact sheets
- AC: AC-04 | Files: .specweave/increments/1741-persi-star-growth-playbook/reports/drafts.md | Test: test -s .specweave/increments/1741-persi-star-growth-playbook/reports/drafts.md && ! grep -niE "built on T3|started from T3|never stuck" .specweave/increments/1741-persi-star-growth-playbook/reports/drafts.md

### T-03 Repository topics
- AC: AC-06 | Files: .specweave/increments/1741-persi-star-growth-playbook/reports/strategy.md | Test: gh api repos/anton-abyzov/specwithcode/topics --jq '.names|join(",")' | grep -q agent-ide

### T-04 Adversarial review settled
- AC: AC-05 | Files: .specweave/increments/1741-persi-star-growth-playbook/reports/review.md | Test: test -s .specweave/increments/1741-persi-star-growth-playbook/reports/review.md

### T-05 Owner decisions: date, hook, ship log, curator notes
- AC: AC-03 | Files: .specweave/increments/1741-persi-star-growth-playbook/spec.md | Test: D-03 and D-04 are under Asked with the owner's answer and date

### T-06 Weekly traffic snapshots
- AC: AC-06 | Files: .specweave/increments/1741-persi-star-growth-playbook/reports/raw | Test: a folder exists for each Wednesday from December 16, 2026 to the current week

### T-07 List of six to eight people with an audience, one email each
- AC: AC-03, AC-04 | Files: .specweave/increments/1741-persi-star-growth-playbook/reports/curators.md | Test: 6 to 8 rows, each with the post that shows the person shares new tools and a note whose first line is specific to them

### T-08 Persi README first screen and Japanese README
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/README.ja.md, repositories/anton-abyzov/specwithcode/README.zh-CN.md | Test: gh pr view <number> --repo anton-abyzov/specwithcode --json state shows MERGED and the rendered first screen is saved in reports/

### T-09 Conductor compare page on the live site
- AC: AC-08 | Files: repositories/anton-abyzov/specweave/docs-site/src/pages/code/compare/conductor.md, repositories/anton-abyzov/specweave/docs-site/src/pages/code/compare/index.md | Test: curl -sf https://spec-weave.com/code/compare/conductor/ and every claim about Conductor has a source link

### T-11 Conductor page ported and switch-from guides on persi.dev
- AC: AC-08 | Files: repositories/anton-abyzov/persi-site/src/content/compare/conductor.md, repositories/anton-abyzov/persi-site/src/content/compare/index.md, repositories/anton-abyzov/persi-site/src/site/routes.ts, repositories/anton-abyzov/persi-site/DEPLOY.md, repositories/anton-abyzov/persi-site/src/content/guides | Test: each page answers 200 on persi.dev and every competitor claim has a link

### T-12 Five watched first installs
- AC: AC-03 | Files: .specweave/increments/1741-persi-star-growth-playbook/reports/first-installs.md | Test: five rows, each with where the person stopped and the issue filed

### T-10 Launch log
- AC: AC-03 | Files: .specweave/increments/1741-persi-star-growth-playbook/reports/launch-log.md | Test: every item posted has its link, its approval and the star count before and 24 hours after


### T-13 persi.dev production cutover
- AC: AC-03 | Files: repositories/anton-abyzov/persi-site/DEPLOY.md, .specweave/increments/1741-persi-star-growth-playbook/reports/launch-log.md | Test: curl -sI https://persi.dev/ answers 200 from the new site after the owner's yes on the preview; https://www.persi.dev/ 301s to it; the install line printed in the README still returns the script. The spec-weave.com 301s wait as `persi-site/DEPLOY.md` says (until persi.dev is indexed and locales are translated). The Conductor page is ported (T-11) before the cutover. This is rebrand stage 2 work with no owner yet; it is listed here so the launch gate has one, and moves to the stage 2 increment when that exists

### T-14 Capture for the chosen hook
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/assets/readme/hero.webp, repositories/anton-abyzov/specwithcode/assets/readme/hero.mp4, .specweave/increments/1741-persi-star-growth-playbook/reports/capture.md | Test: a real 15-second run shows a thread started on the phone running on a Mac with a second machine listed; recorded on the Persi build
