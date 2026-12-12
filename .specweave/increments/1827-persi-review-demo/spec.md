# Publish the Persi demo and review challenge

## Problem

A developer following a social link needs a short recording, a clear account of what happened, and an example to try without sharing a private project.

## Scope

Publish an English demo page with the existing public app recording, the website walkthrough and the three-file Node exercise. Release videos and respond to relevant conversations from appropriate accounts. Keep private film and phone drafts out of this release.

## Acceptance Criteria

- [ ] AC-01: The public page separates the historical recording, current site tour and seeded exercise. Both videos and the downloadable sample work on phones and desktop.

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
