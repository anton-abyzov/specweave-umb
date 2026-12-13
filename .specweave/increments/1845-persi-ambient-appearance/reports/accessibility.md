# Persi desktop appearance checks

![Subtle glow with the light theme](chat-light.png)

[Dark thread](chat-dark.png) · [Light settings](appearance-light.png) · [Dark settings](appearance-dark.png) · [Right panel in light](rail-light.png) · [Right panel in dark](rail-dark.png)

The standard theme now offers Ambient glow under Settings > App > Appearance. Choose Subtle for the treatment from the approved study. Off keeps the original layout. Rich uses the same geometry with more light. The renderer leaves custom palettes and narrow windows alone. Static gradients sit behind the panes. The change adds no animation or backdrop filter.

## What changed during testing

| State | Observation | Correction |
| --- | --- | --- |
| Rich, 900 px | Project text reached 4.375:1 in dark and 4.398:1 in light. | The breadcrumb now takes more of its color from the main text. Retests cleared 4.5:1 in both themes. |
| Right panel | Unavailable pull request labels reached 3.072:1 in light. | Keep the icon subdued and the label opaque. The labels reached 6.615:1 in light and 6.818:1 in dark. |
| Header controls | Fixed controls sat 8 px above the inset header. | Align both centers at 30 px in the browser. Keep the 44 px native row flush at the top, with its center at 22 px. |
| Chat selection | A background tint alone carried the selection. | The selected row also has a gold marker, 600 weight and current page semantics. Keyboard focus uses a separate 2 px inset outline. |

## Measured checks

The headless browser used an isolated local server and production web build. The load fixture used fictional Fieldnotes content and recent timestamps. The screenshots use a sample display name. The composer shows provider setup because this profile has no connected provider.

- [Text samples](contrast.json) cover visible text in the thread at 900 and 1280 px in both themes across Off, Subtle and Rich, plus the Appearance panel and the open right panel. I converted computed foreground colors to sRGB, included ancestor opacity and sampled the background at the center of each text range with the ink hidden. The lowest of 540 sampled ratios was 5.432:1. Message and placeholder measurements appear separately. These results describe the sampled states at default contrast. They do not certify every possible screen or custom palette.
- [Layout pairs](paired-layouts.json) list x, y, width and height in CSS pixels. Each row represents two runs, dark and light. All 20 pairs matched for sidebar, selected row, main pane and composer once layout settled. None had page-level horizontal overflow. The browser frame and gutter measured 8 px. Chat rows measured 32 to 40 px. Below 768 px the layout returned to the existing compact view. The 640 × 400 viewport exercises the reflow width of a 1280 × 800 window at 200% zoom.
- I selected Subtle and Rich using the keyboard, reloaded Subtle and reset to Off. Escape returned focus to the selector. Full opacity and 105% contrast each suspended the effect. Restoring 100% contrast below full opacity restored the selected glow. The theme and size matrix varied the renderer attribute and root text size directly after checking persistence.
- I exercised the compiled CSS branches for forced colors, reduced transparency and increased contrast by substituting a matching media condition in the isolated preview. Each disabled the gradient and set glass to 100% with 0 px blur. I checked the custom theme exclusion and simulated the Electron title row via its class. These checks did not change system settings.
- The native VoiceOver experience, physical window controls, battery use, OS high-contrast rendering and real provider activity need separate device validation. The web renderer keeps the native font stack, machine identifiers, provider icons and existing motion preferences.

The focused run passed 270 tests across ten files. It includes settings decoding, persistence, search, theme initialization, contrast, design tokens and keyboard navigation in the right panel.
