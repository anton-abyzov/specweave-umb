# Grow GitHub stars on SpecWithCode with creator outreach and a launch

## Problem

`anton-abyzov/specwithcode` has 26 stars after 36 days (created October 26, 2026). The owner asked on December 1, 2026 why stars are not growing and to apply a plan that gets far more people engaged, including creators who make videos about tools like T3 Code.

Evidence read on December 1, 2026 (owner login, GET only):

- Views November 17 to 30: 311 views, 162 unique visitors. Repo home: 134 unique.
- Referrers: t.co 67 unique, Google 17, github.com 11, spec-weave.com 4, raindrop 1.
- Stars in the same 14 days: 22 (from 4 to 26). Visitors convert at roughly 1 star per 6 to 8 unique visitors, so the page converts; the problem is that too few people arrive.
- Hacker News: 0 hits for `specwithcode` on Algolia. The Show HN planned for November 29 in the November 24 plan never happened.
- No in-app path to the repo (no star or GitHub link in `apps/web` or `apps/desktop`).
- README still has the wording the November 24 plan flagged ("Never stuck on a limit", "free ChatGPT account" alt text).
- Six releases on December 1 alone; Watch > Releases floods, watchers 0.

## Scope

In: diagnosis report; creator and venue research; README and repo metadata fixes merged when green; awesome-list submissions that need no star minimum; launch drafts (Show HN, Reddit, dev.to, Product Hunt) for the owner; personalised creator outreach messages, sent through the owner's outreach email when the app's Gmail tools are connected, otherwise drafted; outreach log; paid sponsorship shortlist with prices and a recommended budget.

Out: paying anyone; posting on HN, Reddit or Product Hunt (owner posts); posts on the owner's accounts beyond the public replies approved in D-05; DMs on any platform; in-app star prompt (product change, proposed as a follow-up increment).

Added December 1, 2026 (D-05): a list of 100 or more YouTube videos and X posts with link, audience and comment fit; public replies from the owner's YouTube channel and X @aabyzov, each specific to its post, disclosing that he makes SpecWithCode, at 10 to 20 a day per platform, stopping if a platform limits the account; a ranked paid shortlist for the engagement phase.

## Acceptance Criteria

- [ ] AC-01: `reports/diagnosis.md` states stars per day, traffic, referrers and what the November 24 plan did and did not execute, each with its source command.
- [ ] AC-02: `reports/creators.md` lists 30 or more creators with audience, a real recent relevant piece, a public contact route or "none found", and a rate marked published or estimate.
- [ ] AC-03: `reports/venues-and-comparables.md` covers how 4 or more comparable repos grew and 10 or more new awesome-list targets with their rules.
- [ ] AC-04: A README PR in `anton-abyzov/specwithcode` removes the flagged wording and puts install in the first screen; it is merged when green.
- [ ] AC-05: Awesome-list submissions without a star gate are filed, each with its URL in `reports/outreach-log.md`.
- [ ] AC-06: Launch drafts for Show HN, two subreddits, dev.to and Product Hunt exist in `reports/launch-drafts.md`, each following the verified venue rules and the value-first positioning.
- [ ] AC-07: A personalised message exists for each creator with a public business contact; every message sent is logged in `reports/outreach-log.md` with date, recipient route and status; unsent drafts are marked as drafts with the reason.
- [ ] AC-09: `reports/engagement-targets.md` lists 100 or more YouTube videos and X posts, each with link, audience and a comment-fit mark.
- [ ] AC-10: Every public reply is logged in `reports/outreach-log.md` with its target, its own link and visibility status; `reports/report.md` states counts, account warnings and a ranked paid shortlist.
- [ ] AC-11: `reports/strategy-100-stars.md` matches every star burst to dated events, separates likely from proven causes, and gives each bet a date, an owner and a star estimate with checkpoints.
- [ ] AC-12: The steps that need no approval are started and logged in `reports/outreach-log.md`; the held items are finished in `reports/launch/` and put to the owner in one question card.
- [ ] AC-13: After a person's first finished task the app shows one quiet message with a Star on GitHub button and Not now; either choice hides it for good, it never shows on an error, a limit or a waiting question, and it has focused tests.
- [ ] AC-08: `reports/report.md` gives the diagnosis, what shipped and what was sent, and a paid shortlist with prices and a recommended budget for the owner's decision.

## Approach

1. Diagnosis from `gh api` traffic and stargazer endpoints with the owner token for those calls only.
2. Two research subagents: creators (contacts, rates) and venues (comparable repos, awesome lists, venue rules).
3. README edit in a worktree of `repositories/anton-abyzov/specwithcode` on a branch, PR, merge when checks pass.
4. Awesome-list PRs from the owner login; one entry per list in the list's own style.
5. Outreach: Gmail tools first (`studio_google_status`); on December 1, 2026 Gmail was disconnected for this project, so messages are drafted. Creators who review T3 Code wait for the owner's provenance wording, and rate inquiries wait for paid approval.
6. Report and paid shortlist.

Risks: list maintainers closing self-submissions (one closed already, Engineering4AI #70); creator fatigue from cold email (keep each short, specific, one ask).

## Decisions

### Asked
- D-01 Outreach to creators → approved by the owner on December 1, 2026 (personal, logged, no mass blasts, no Instagram DMs).
- D-06 Goal of 100 stars → asked by the owner on December 3, 2026: start unpaid, unposted work without asking; new public posts and videos, Show HN, paid promotion and contact with Theo or the T3 Code team each wait for the owner's yes.
- D-07 Launch items → on December 3, 2026 the owner approved all five: Show HN on Sunday, December 6, 7 PM Eastern (owner writes and posts), the launch video on X and LinkedIn, the two Reddit posts (owner posts, December 7 and 8), the star message in the app, and one public thank-you reply to @jaywcjlove on X.
- D-08 "Isn't this T3 Code?" → the owner answers it in the owner's own words; agents draft nothing.
### Defaulted (change any before sw-do)
- D-02 Paid sponsorship → shortlist only, no spend without the owner.
- D-03 Gmail not connected for this project → draft every message, report the setup step.
- D-04 In-app star prompt → proposed as a follow-up increment, not built here.
- D-05 Public replies on YouTube and X → approved by the owner on December 1, 2026 (relayed by the coordinator): disclosed, specific to each post, true claims only, no "premium support", public replies only, 10 to 20 a day per platform, stop if limited.
### Open
- none

## Tasks

### T-01 Diagnose
- AC: AC-01 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/diagnosis.md | Test: test -s .specweave/increments/1592-github-stars-creator-outreach/reports/diagnosis.md

### T-02 Creator research
- AC: AC-02 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/creators.md, .specweave/increments/1592-github-stars-creator-outreach/reports/creators.json | Test: python3 -c "import json;assert len(json.load(open('.specweave/increments/1592-github-stars-creator-outreach/reports/creators.json')))>=30"

### T-03 Venues and comparable repos
- AC: AC-03 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/venues-and-comparables.md | Test: test -s .specweave/increments/1592-github-stars-creator-outreach/reports/venues-and-comparables.md

### T-04 README fixes
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/README.md | Test: test -z "$(git -C repositories/anton-abyzov/specwithcode show origin/main:README.md | grep -E 'Never stuck on a limit|free ChatGPT account')"

### T-05 Awesome-list submissions
- AC: AC-05 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-log.md | Test: grep -c "github.com/.*/pull/" .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-log.md

### T-06 Launch drafts
- AC: AC-06 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/launch-drafts.md | Test: grep -c "^## " .specweave/increments/1592-github-stars-creator-outreach/reports/launch-drafts.md

### T-07 Creator outreach
- AC: AC-07 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-messages.md, .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-log.md | Test: test -s .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-messages.md

### T-08 Report and paid shortlist
- AC: AC-08 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/report.md | Test: grep -n "Recommended budget" .specweave/increments/1592-github-stars-creator-outreach/reports/report.md

### T-09 Engagement targets
- AC: AC-09 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/engagement-targets.md | Test: test $(grep -cE '^\| \[' .specweave/increments/1592-github-stars-creator-outreach/reports/engagement-targets.md) -ge 100

### T-10 Public replies, log and engagement report
- AC: AC-10 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-log.md, .specweave/increments/1592-github-stars-creator-outreach/reports/report.md | Test: grep -c "x.com/aabyzov/status/" .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-log.md

### T-11 Strategy to 100 stars
- AC: AC-11 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/strategy-100-stars.md | Test: grep -c "Expected stars" .specweave/increments/1592-github-stars-creator-outreach/reports/strategy-100-stars.md

### T-12 Start the unpaid steps and prepare the held ones
- AC: AC-12 | Files: .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-log.md, .specweave/increments/1592-github-stars-creator-outreach/reports/launch/posts.md, repositories/anton-abyzov/specwithcode/README.zh-CN.md | Test: grep -c "ruanyf/weekly/issues/14227" .specweave/increments/1592-github-stars-creator-outreach/reports/outreach-log.md

### T-13 Star message in the app
- AC: AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/github/StarOnGitHub.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/github/StarOnGitHub.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/messages/ru.ts | Test: git -C repositories/anton-abyzov/specwithcode grep -q "Not now" origin/main -- apps/web/src/components/github
