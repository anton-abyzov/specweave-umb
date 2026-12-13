# Persi desktop appearance checks

![Subtle glow with the light theme](chat-light.png)

[Dark thread](chat-dark.png) · [Light settings](appearance-light.png) · [Dark settings](appearance-dark.png) · [Right panel in light](rail-light.png) · [Right panel in dark](rail-dark.png)

The standard theme now offers Ambient glow under Settings > App > Appearance. Choose Subtle for the treatment from the approved study. Off keeps the original layout. Rich uses the same geometry with more light. The glow stays off in custom palettes and narrow windows. Readability improvements for disabled items apply independently. Static gradients sit behind the panes. The change adds no animation or backdrop filter.

## What changed during testing

| State | Observation | Correction |
| --- | --- | --- |
| Rich, 900 px | Project text reached 4.375:1 in dark and 4.398:1 in light. | The breadcrumb now takes more of its color from the main text. Retests cleared 4.5:1 in both themes. |
| Right panel | Unavailable pull request labels reached 3.072:1 in light. | Keep the icon subdued and the label opaque. The labels reached 6.615:1 in light and 6.818:1 in dark. |
| Header controls | Fixed controls sat 8 px above the inset header. | Align both centers at 30 px in the browser. Keep the 44 px native row flush at the top, with its center at 22 px. |
| Chat selection | A background tint alone carried the selection. | The selected row also has a gold marker, 600 weight and current page semantics. Keyboard focus uses a separate 2 px inset outline. |
| Small interface text | Several controls shrank to 18–21 px. Reset shrank to 15 px. | Enforce a 24 px minimum on the affected controls. |
| Launcher focus | The keyboard outline surrounded the entire panel. | Focus now marks the heading on entry and the individual controls when tabbing. |
| Project suggestions | Four disabled descriptions measured 4.186:1 in light and 4.394:1 in dark. | Only the icon dims. The descriptions wrap and reached 6.791:1 in light and 5.947:1 in dark. |

## Project workspace

[Light workspace](workspace-light.png) · [Dark workspace](workspace-dark.png) · [Card measurements](suggestions.json)

The old one-line limit cut off all four suggestions. I checked the four descriptions at 900 and 1280 px with 12, 16 and 20 px interface text. All 48 observations fit their boxes. Light and dark had equal padding and matching heights at each size.

## Measured checks

The headless browser used an isolated local server and production web build. The load fixture used fictional Fieldnotes content and recent timestamps. The screenshots use a sample display name. The composer shows provider setup because this profile has no connected provider.

- [Text samples](contrast.json) cover visible text in the thread at 900 and 1280 px in both themes across Off, Subtle and Rich, plus Appearance, the open right panel, Overview, Usage and the Fieldnotes project. I converted computed foreground colors to sRGB, included ancestor opacity and sampled the background at the center of each text range with the ink hidden. The lowest of 808 sampled ratios was 5.365:1. Message and placeholder measurements appear separately. These results describe the sampled states at default contrast. They do not certify every possible screen or custom palette.
- [Layout pairs](paired-layouts.json) list x, y, width and height in CSS pixels. Each row represents two runs, dark and light. All 20 pairs matched for sidebar, selected row, main pane and composer once layout settled. None had page-level horizontal overflow. The browser frame and gutter measured 8 px. Chat rows measured 32 to 40 px. Below 768 px the layout returned to the existing compact view. The 640 × 400 viewport exercises the reflow width of a 1280 × 800 window at 200% zoom.
- [Control measurements](controls.json) cover 866 button observations across 24 thread and right panel states at 1280 and 900 px, with 12, 16 and 20 px interface text. I counted buttons fully inside the viewport whose centers were reachable. Every measured button was at least 24 × 24 CSS px. No measured button or message paragraph overflowed its own box. The row padding matched at 8 px on both sides. The 30 additional reset, selector and menu option observations also passed. Under a matching reduced motion condition, measured control transitions took 0 s. The three pane backgrounds had no animation.
- The launcher heading and focused chat row each showed a 2 px iris outline. Escape restored the selector border and focus in all six menu runs. The browser applied hidden overflow and 14 px corners on the main pane in Overview, Usage and the loaded project. In simulated native mode the top corners became square while the bottom radius stayed 14 px.
- I selected Subtle and Rich using the keyboard, reloaded Subtle and reset to Off. Escape returned focus to the selector. Full opacity and 105% contrast each suspended the effect. Restoring 100% contrast below full opacity restored the selected glow. The theme and size matrix varied the renderer attribute and root text size directly after checking persistence.
- I exercised the compiled CSS branches for forced colors, reduced transparency and increased contrast by substituting a matching media condition in the isolated preview. Each disabled the gradient and set glass to 100% with 0 px blur. I checked the custom theme exclusion and simulated the Electron title row via its class. These checks did not change system settings.
- The native VoiceOver experience, physical window controls, battery use, OS high-contrast rendering and real provider activity need separate device validation. The web renderer keeps the native font stack, machine identifiers, provider icons and existing motion preferences.

The focused run passed 273 tests across eleven files. It includes settings decoding, persistence, search, theme initialization, contrast, design tokens and keyboard navigation in the right panel.

## Localization follow-up

The [web check](https://github.com/anton-abyzov/specwithcode/actions/runs/49076467643/job/150961675272) flagged the existing glass opacity sentence as unused in eight language catalogs. Commit `ab556c348` restored the exact sentence and moved the explanation of opaque menus, dialogs and composer to Ambient glow. The screenshots and text samples above precede this copy-only edit. The focused rerun included the localization suite and passed 666 tests in 12 files.

## First review corrections

[Regression results](review-checks.json) cover both themes at 12, 16 and 20 px. The fresh headless tab required sign-in, so these checks used the production stylesheet with isolated markup at 820 × 700. They supplement the earlier renderer screenshots. The earlier menu measurements show the previous selector height.

- Quick Ask had zero inset and no ambient gradient. The browser header and its inline controls shared a center at 30 px.
- The selector measured 24, 32 and 40 px respectively. The reset and toolbar buttons stayed at least 24 px tall.
- The match field compares computed size, color and line height before and after enabling Subtle for the offline icon, muted message, item inspector and file preview. All matched. Primary message text followed the interface scale.
- The production build and 666 focused tests passed. These checks do not exercise a native Quick Ask window.

## Second review corrections

Gemini 4 Neon returned a ship verdict on `c004acfc5`. I reproduced two medium findings in the review evidence and corrected both in `95ecbc604`. [Tab and chrome checks](tab-checks.json) used the prior compiled CSS with the updated appearance stylesheet loaded last on isolated markup in headless Chromium. The original renderer screenshots predate these corrections.

- At 12 px a short PR label had measured 11.9 px across and the close button extended 3 px above and below its pill. In both themes at 12, 16 and 20 px, each button measured at least 24 × 24 px and stayed inside the pill. The short project button also stayed at least 24 px wide. Each button entry records width, height and vertical containment.
- The main pane now paints its tint beneath the grain as a background image. Its transparent background color lets the theme sync fall back to the opaque body. With a deliberately stale inline color, the computed body switched to RGB (252, 252, 251) in light and (38, 38, 36) in dark. The check covered the computed values, not a physical browser toolbar.
- All 666 focused tests passed on the corrected commit.

## Production CSS confirmation

The web build on `95ecbc60457862692185b4425d4ee9b3eeafc9d5` passed. I repeated the six [tab and chrome measurements](tab-checks.json) in the isolated headless fixture with only the final production stylesheet loaded. All six result objects matched the saved measurements exactly. The stylesheet SHA-256 was `08daf60c97c7407efcd10882eaaa9164f509fd771a53d03a7a2bd1215f93e706`. This run did not exercise the signed-in renderer or a native window.

## Merge and verification

[App PR 1630](https://github.com/anton-abyzov/specwithcode/pull/1630) merged into main as `266c3a5e5a0f99a9df42dd8a9ff370319f1e903b`. The stable patch ID of both the reviewed change and the merge was `8fa1f36b7ef3b8f3cf8b060b3addcba61caf25ad`. The final [review](reviews/review-gemini-4-neon-3.md) returned ship with no findings. [Verification](verify.md) passed using 17 passing CI checks on the reviewed commit. Nine checks were skipped. SpecWeave marked 1845 completed with no linked external items. Release follows the regular schedule.

The closure command reported these diagnostics. External tracker synchronization was unavailable.

```text
Coverage validation skipped: Coverage data not found. Run tests with --coverage flag.
config.json: ignoring unknown key(s): increment — see `specweave doctor`
[2026-12-13T08:06:59.037Z] [LifecycleHookDispatcher.onIncrementDone:closure] Hook dispatch error: Provider closure errors for 1845-persi-ambient-appearance: JIRA issue closure error: Jira credentials not found. Please set JIRA_API_TOKEN and JIRA_EMAIL in .env file.
For domain, use .specweave/config.json (issueTracker.domain).; ADO work item closure error: Azure DevOps PAT not found. Set one of AZURE_DEVOPS_PAT, AZURE_DEVOPS_TOKEN, ADO_PAT in .env or AZURE_DEVOPS_PAT_EASYCHAMP for an organization-specific PAT.
```
