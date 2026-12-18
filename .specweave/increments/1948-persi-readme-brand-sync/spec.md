# 1948 Persi README artwork and installer links

## Problem

The repository introduction repeats the tagline and mixes older screenshots with new artwork. The installer command displays a retired name. Readers need one clear route to the current product and the Jarvis examples.

## Scope

Update the public English and Chinese introductions, linked user guidance, installer command and brand derivatives. Preserve technical identifiers, compatibility, license grants and notices. No app runtime or release changes.

## Acceptance Criteria

- [ ] AC-01: Both introductions use readable light and dark GitHub artwork from the app brand masters and link to the working Jarvis demonstration. The examples use the same speech waveform, separate release requests and on-screen pointing as the site. Sending requires confirmation.
- [ ] AC-02: The public introduction uses current, accurate visuals and working links. Reproducing the artwork and checking for drift is documented.
- [ ] AC-03: The installation guidance distinguishes desktop and server behavior and uses the branded command only after the published script and release bundle have been verified. Existing commands still work.

## Approach

Use the app's checked-in SVGs and a static preview of the demo from 1947. Keep essential information in text for GitHub and assistive technology. Check links, release instructions and images in both themes. Verify the production alias after 1947 and before changing commands.

## Decisions

### Defaulted

- Link static GitHub artwork to the interactive example so motion controls and confirmation stay with the demo.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Update GitHub presentation and verify installation guidance
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/README.md, repositories/anton-abyzov/specwithcode/README.zh-CN.md, repositories/anton-abyzov/specwithcode/docs/user/install.md, repositories/anton-abyzov/specwithcode/assets/readme/*, repositories/anton-abyzov/specwithcode/scripts/brand/persi-readme.mjs, repositories/anton-abyzov/specwithcode/scripts/brand/persi-jarvis-mark.mjs, repositories/anton-abyzov/specwithcode/scripts/brand/persi-wordmark.mjs | Test: cd repositories/anton-abyzov/specwithcode && node scripts/brand/persi-jarvis-mark.mjs --check && node scripts/brand/persi-wordmark.mjs --check
