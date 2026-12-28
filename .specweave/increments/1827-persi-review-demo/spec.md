# Publish the Persi demo and review challenge

## Problem

A developer following a social link needs a short recording, a clear account of what happened, and an example to try without sharing a private project.

## Scope

Publish an English demo page with the existing public app recording, the website walkthrough and the three-file Node exercise. Release videos and respond to relevant conversations from appropriate accounts. Keep private film and phone drafts out of this release.

## Acceptance Criteria

- [x] AC-01: The public page separates the historical recording, current site tour and seeded exercise. Both videos and the downloadable sample work on phones and desktop.

## Approach

Use a static server-rendered page, local videos, descriptive text, native controls and no tracking. Verify media delivery and downloads. Check recent posts and community rules.

## Decisions

### Asked
- The owner requested video publication, promotional replies and relevant Reddit topics.
### Defaulted
- Show an actual reviewed change before the website walkthrough. Leave future campaigns intact.
### Open
- none

## Tasks

### T-01 Publish recordings and test the sample
- AC: AC-01 | Files: repositories/anton-abyzov/persi-site/src/app/(en)/demo/page.tsx, repositories/anton-abyzov/persi-site/public/demos | Test: cd repositories/anton-abyzov/persi-site && npm test


## Delivery

[PR 35](https://github.com/anton-abyzov/persi-site/pull/35) shipped as c2366168 at [persi.dev/demo](https://persi.dev/demo/). Both videos played at 320, 390 and 1440 CSS px. The sample ZIP matches the source, the caption downloads are accessible, and all 271 tests passed.

Published the [YouTube tour](https://www.youtube.com/watch?v=0emY5uqB0ak), [LinkedIn review](https://www.linkedin.com/feed/update/urn:li:ugcPost:7537456050254491648), [founder X reply](https://x.com/aabyzov/status/2131691302119166310), [GitHub discussion](https://github.com/anton-abyzov/specwithcode/discussions/1607), [onboarding reply](https://github.com/anton-abyzov/specwithcode/discussions/1211#discussioncomment-20337280) and [weekly showcase exercise](https://www.reddit.com/r/ClaudeCode/comments/1yf0ytf/comment/19u0878j3avnk/). Reddit filtered the standalone SideProject topic. No repost. See reports/links.md for limitations and the next recording plan.
