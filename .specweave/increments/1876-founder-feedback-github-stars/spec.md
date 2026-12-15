# Founder feedback and GitHub engagement on persi.dev

## Problem

People exploring the Persi demo have to find the repository further down the page. GitHub reported one unique visitor referred by persi.dev in its November 30 to December 13, 2026 window. Connect badges alone cannot tell us how many Founders we can contact or where setup failed.

## Scope

Add access to the public app repository on both header layouts and a feedback row by the installers. Provide a private, aggregate Founder analysis, exact drafts and a growth plan. Exclude sending, contact exports, changes to the app, SEO copy, credentials, paid promotion and personal data in Git.

## Acceptance Criteria

- [ ] AC-01: All seven languages have a keyboard-accessible GitHub link showing the app's build-time star count in desktop and phone headers. Errors leave a usable link without a fabricated count.
- [ ] AC-02: Download, navigation, theme and language choices remain reachable without horizontal collisions at phone, tablet and desktop widths. The download page links to the public bug form, Discussions and repository beside the installers.
- [ ] AC-03: Disjoint, time-bounded Founder counts reconcile with Connect admin semantics. The report distinguishes observed links, recency, contact eligibility and consent. No identities or original admin images enter Git.
- [ ] AC-04: An owner can review the exact copy, opt-out handling, pilot selection, reply triage, channel choices, star opportunities and measurable growth targets before any contact.

## Approach

Persi mounted the site at `persi-site/` in this worktree. Reuse the existing GitHub mark, repository config and translated labels. Use the site typeface Schibsted Grotesk, ink (#241523 or #f3eff9), canvas (#f8f7f9 or #16131d), gold (#7a5800 or #ffd15c) and tabular numerals. Keep Download primary. Wide layout [Persi] [sections Docs] [GitHub ★ count] [theme language] [Download]. Phone layout [Persi] [GitHub ★ count] [Download] [menu]. Compact the brand on narrow phones. Keep the demo, SEO content and existing in-app notice intact.

Use production aggregate reads with the relay's four timestamp sources. Keep raw attachments private and publish only sanitized evidence. Check local and deployed pages in headless Chrome. Verify and close 1876 after independent review.

## Decisions

### Asked
- Anton requires a separate explicit approval before any email or external message.
### Defaulted (change any before sw-do)
- Count at build time. No visitor API requests, auto-star, third-party widgets or tracking pixels.
- Ask for feedback first. Reserve the star request for a positive exchange with permission.
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Make the repository and feedback paths visible
- AC: AC-01, AC-02 | Files: persi-site/src/components/GitHubLink.tsx, persi-site/src/components/Shell.tsx, persi-site/src/components/Downloads.tsx, persi-site/src/home/SiteHeader.tsx, persi-site/src/home/header.css, persi-site/src/site/stars.ts, persi-site/src/styles/github.css, persi-site/src/styles/persi.css, persi-site/src/views/HomeStory.tsx, persi-site/src/views/routes.tsx, persi-site/tests/github.test.ts, .specweave/increments/1876-founder-feedback-github-stars/reports/site/ | Test: cd persi-site && npm test -- tests/github.test.ts tests/orbit.test.ts tests/footer.test.ts

### T-02 Reconcile Founders and prepare the outreach and growth playbook
- AC: AC-03, AC-04 | Files: .specweave/increments/1876-founder-feedback-github-stars/reports/ | Test: node .specweave/increments/1876-founder-feedback-github-stars/reports/check-report.mjs

### T-03 Keep the star count on the demo and full navigation on wide screens
- AC: AC-01, AC-02 | Files: persi-site/src/app/(en)/demo/page.tsx, persi-site/src/home/header.css, persi-site/src/styles/github.css, persi-site/tests/github.test.ts, .specweave/increments/1876-founder-feedback-github-stars/reports/site/ | Test: cd persi-site && npm test -- tests/github.test.ts tests/header-menu.test.ts
