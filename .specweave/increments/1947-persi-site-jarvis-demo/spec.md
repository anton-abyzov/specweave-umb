# 1947 Persi site artwork and Jarvis demonstration

## Problem

The website mixes an older orbit tile with the app's speech bubble. The command bar slips below short screens. The branded installer path returns a 404.

## Scope

Align published artwork with the app, show what each Jarvis request changes and expose the existing desktop bootstrap at a stable address. Leave the product, home motion policy, account settings, search submissions and social channels alone. The public README follows in 1948.

## Acceptance Criteria

- [ ] AC-01: The five-bar iris and gold waveform matches the shared app reference on both web demos. The site header, browser icons and wordmarks match the approved Persi masters. Jarvis shows the app's bubble across the page, home navigation, menu art and link preview. A repeatable check detects drift.
- [ ] AC-02: The lead example visits the Persi releases page, scrolls with the release visible and points to Latest in separate turns. Another points to a launch message in an already visible inbox. Neither opens a result. Export points without clicking, the front window grows by 15 percent, and Send pauses for explicit confirmation. All three requests have visible action and result states and retain the command bar on phones and short desktops.
- [ ] AC-03: The demo supports keyboard playback, pause, reduced motion, light and dark themes, and legible static results without JavaScript.
- [ ] AC-04: The branded installer serves the signed-release bootstrap, checks the current Persi Mac bundle, recognizes earlier installations and preserves the Linux server path and legacy URLs.
- [ ] AC-05: Both demos have a stable in-frame playback control, a keyboard focus ring, clear action labels, at least a 44 px touch target and no overlap at narrow, medium, wide and zoomed layouts. Pause stops both the illustration and timed steps. Resume continues in place.
- [ ] AC-06: Jarvis leads both home section menus and targets the local hero. The header logo always returns to scroll position zero on the current locale, including repeated activations after jumps. Keyboard, calm mode, sticky header spacing, inner pages and narrow widths work.

## Approach

Copy verified app masters and regenerate the menu and social images. Use a shared scene and theme tokens for the homepage sequence and interactive island. Show separate commands because chained execution is not proven. Keep the request visible in its own row. Adapt the official bootstrap on the site. The live legacy script expects the wrong bundle name inside the disk image. Compare real responses before switching any docs.

## Decisions

### Defaulted

- Keep the Persi tab identity on subpages. Use the Jarvis bubble to identify the feature.
- Limit the new reduced motion behavior to the example. Do not change other home page animation settings.

- Keep the site’s saved motion choice and add direct reduced motion controls to the examples. Keep the main site independent of the OS preference.

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Unify artwork, animate the examples and expose the installer
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/persi-site/README.md, repositories/anton-abyzov/persi-site/DEPLOY.md, repositories/anton-abyzov/persi-site/next.config.ts, repositories/anton-abyzov/persi-site/scripts/jarvis-art.mjs, repositories/anton-abyzov/persi-site/scripts/sync-icon.mjs, repositories/anton-abyzov/persi-site/scripts/sync-wordmark.mjs, repositories/anton-abyzov/persi-site/scripts/check-jarvis.mjs, repositories/anton-abyzov/persi-site/public/brand/*, repositories/anton-abyzov/persi-site/public/icons/*, repositories/anton-abyzov/persi-site/public/favicon.ico, repositories/anton-abyzov/persi-site/public/jarvis/*, repositories/anton-abyzov/persi-site/public/home/menu/jarvis.avif, repositories/anton-abyzov/persi-site/public/home/menu/jarvis.webp, repositories/anton-abyzov/persi-site/src/app/(en)/jarvis/page.tsx, repositories/anton-abyzov/persi-site/src/app/(en)/jarvis/jarvis.module.css, repositories/anton-abyzov/persi-site/src/app/(en)/jarvis/persi-jarvis.png/route.tsx, repositories/anton-abyzov/persi-site/src/components/PersiMark.generated.tsx, repositories/anton-abyzov/persi-site/src/components/PersiMark.tsx, repositories/anton-abyzov/persi-site/src/content/jarvis.ts, repositories/anton-abyzov/persi-site/src/home/JarvisHero.tsx, repositories/anton-abyzov/persi-site/src/home/SiteHeader.tsx, repositories/anton-abyzov/persi-site/src/home/jarvis-hero.css, repositories/anton-abyzov/persi-site/src/islands/JarvisDemo.tsx, repositories/anton-abyzov/persi-site/src/islands/JarvisDemo.module.css, repositories/anton-abyzov/persi-site/src/site/jarvis.ts, repositories/anton-abyzov/persi-site/src/site/jsonld.ts, repositories/anton-abyzov/persi-site/tests/jarvis.test.ts, repositories/anton-abyzov/persi-site/tests/brand.test.ts, repositories/anton-abyzov/persi-site/tests/header-menu.test.ts, repositories/anton-abyzov/persi-site/tests/motion-always.test.ts, repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/src/components/JarvisScene.tsx, repositories/anton-abyzov/persi-site/src/components/JarvisScene.module.css, repositories/anton-abyzov/persi-site/src/i18n/locales/*.ts, repositories/anton-abyzov/persi-site/src/i18n/same-as-english.json, repositories/anton-abyzov/persi-site/public/install.sh, repositories/anton-abyzov/persi-site/tests/install.test.ts | Test: npm --prefix repositories/anton-abyzov/persi-site test -- tests/jarvis.test.ts tests/brand.test.ts tests/header-menu.test.ts tests/motion-always.test.ts

### T-02 Integrate accessible playback in both demo frames
- AC: AC-05 | Files: repositories/anton-abyzov/persi-site/src/components/JarvisScene.tsx, repositories/anton-abyzov/persi-site/src/components/JarvisScene.module.css, repositories/anton-abyzov/persi-site/src/home/JarvisHero.tsx, repositories/anton-abyzov/persi-site/src/home/jarvis-hero.css, repositories/anton-abyzov/persi-site/src/islands/JarvisPlayback.tsx, repositories/anton-abyzov/persi-site/src/islands/JarvisDemo.tsx, repositories/anton-abyzov/persi-site/src/islands/JarvisDemo.module.css, repositories/anton-abyzov/persi-site/src/content/jarvis.ts, repositories/anton-abyzov/persi-site/src/i18n/locales/*.ts, repositories/anton-abyzov/persi-site/src/i18n/same-as-english.json, repositories/anton-abyzov/persi-site/tests/jarvis.test.ts | Test: npm --prefix repositories/anton-abyzov/persi-site/ test -- tests/jarvis.test.ts tests/motion-always.test.ts tests/locales.test.ts

### T-03 Select a signed Linux server during platform rollout
- AC: AC-04 | Files: repositories/anton-abyzov/persi-site/public/install.sh, repositories/anton-abyzov/persi-site/src/site/download.ts, repositories/anton-abyzov/persi-site/tests/download-route.test.ts, repositories/anton-abyzov/persi-site/tests/install.test.ts, repositories/anton-abyzov/persi-site/DEPLOY.md | Test: npm --prefix repositories/anton-abyzov/persi-site/ test -- tests/download-route.test.ts tests/install.test.ts

### T-04 Put Jarvis first and restore the homepage logo jump
- AC: AC-06 | Files: repositories/anton-abyzov/persi-site/src/home/SiteHeader.tsx, repositories/anton-abyzov/persi-site/src/home/sectionNav.ts, repositories/anton-abyzov/persi-site/src/home/header.css, repositories/anton-abyzov/persi-site/src/home/JarvisHero.tsx, repositories/anton-abyzov/persi-site/src/home/jarvis-hero.css, repositories/anton-abyzov/persi-site/src/i18n/same-as-english.json, repositories/anton-abyzov/persi-site/tests/header-menu.test.ts, repositories/anton-abyzov/persi-site/tests/nav-artifacts.test.ts, repositories/anton-abyzov/persi-site/tests/site.test.ts, repositories/anton-abyzov/persi-site/tests/jarvis.test.ts, repositories/anton-abyzov/persi-site/README.md | Test: npm --prefix repositories/anton-abyzov/persi-site/ test -- tests/header-menu.test.ts tests/nav-artifacts.test.ts tests/site.test.ts tests/jarvis.test.ts tests/locales.test.ts

### T-05 Recover playback after delayed hydration and clean up interrupted installer downloads
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/persi-site/src/app/(en)/jarvis/page.tsx, repositories/anton-abyzov/persi-site/src/islands/JarvisPlayback.tsx, repositories/anton-abyzov/persi-site/src/islands/JarvisDemo.tsx, repositories/anton-abyzov/persi-site/src/content/jarvis.ts, repositories/anton-abyzov/persi-site/public/install.sh, repositories/anton-abyzov/persi-site/tests/jarvis.test.ts, repositories/anton-abyzov/persi-site/tests/install.test.ts | Test: npm --prefix repositories/anton-abyzov/persi-site/ test -- tests/jarvis.test.ts tests/install.test.ts
