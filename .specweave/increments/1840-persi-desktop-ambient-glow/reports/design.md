# Persi desktop appearance study

![Proposed dark appearance](proposed-dark.png)

[Try the comparison](study.html) · [Current dark](current-dark.png) · [Current light](current-light.png) · [Proposed light](proposed-light.png) · [Search](search-light.png)

I recommend Subtle as an opt-in. The strongest light falls on the narrow space between panes. The chat stays close to a solid color. Rich is useful for judging the upper limit. Off preserves the hierarchy without the light.

## What the comparison shows

The current images show the installed Persi 1.1.82 renderer on M5 in headless Chromium at 1280 × 800. The app's small load benchmark supplied the isolated profile. I replaced benchmark prose and labels in the rendered page with the Fieldnotes sample. I left the layout and styling intact. The profile lacks a provider and shows a sign-in error. Those states say nothing about a connected account.

The proposal uses the same question and answer in a local HTML prototype. It shows a connected composer, sample times, an example source and a shorter chat list. It demonstrates a selected chat, with the optional project pane collapsed. The project button opens a compact thread chooser. Native window controls, real provider calls and the full project board are outside the prototype.

## Element review

| Area | Current observation | Proposed change and implementation check |
| --- | --- | --- |
| Window | The neutral canvas and rail meet at one hard vertical edge. The machine accent also outlines the composer. | Use one static background with two inset panes. Keep host identity in the labeled M5 control. Preserve remote machine warnings and the draggable title region. No wallpaper access. |
| Light and depth | The reference has much stronger edge color than its reading area. | Use an 8 px inset and 8 px gutter at desktop width. Blend the sidebar at 65% and chat at 81% over the same field. Derive light from the active primary token and a warm reflection. Keep gold selection distinct. No animated gradient, fixed overlay, per-row blur or backdrop filter. |
| Theme | The default shell sets warm neutrals, iris actions and gold markers. Imported themes own their colors. | The study tests cooler neutrals. Keep Off for custom themes until their pairs pass. Preserve user contrast boosts, terminal colors and the startup palette. Opaque wins over intensity. Fall back to plain fills when color mixing is unavailable. |
| Typography | System fonts already follow Appearance. Current chat copy has nearly the same visual emphasis as metadata. | Keep native sans and the existing mono stack. Use the base token at 16 px and 1.62 line height for prose, compact at 13 px for rows and xs at 12 px for times. Use 400 for reading, 500 for controls and 600 for names. Tighten only the title by 0.012 em. Keep times tabular and code in mono. Test long names and interface zoom. |
| Borders | Focus, dividers and machine identity can compete. | Use 1 CSS px keylines on panes and a separate control boundary. Use md for rows, lg for cards and xl for the composer. Retain platform corner overrides. Keep a 2 px focus outline with 2 px clearance. Never rely on a decorative hairline to identify a control. |
| Icons | Repeated provider symbols dominate the current chat list. | Use one 17 px Lucide outline at 1.7 px stroke for chat navigation, 14 px for the breadcrumb and 2.2 px for the send arrow. Center on the control box. Keep the official Persi lockup and mark. Use official logos where provider identity matters. Keep full model and fallback names in accessible labels. |
| Sidebar | Setup text and empty project guidance precede the chats. | Keep Search and New chat at the top. Give a selected chat a gold rule, heavier title and current-page semantics. Put times on one axis. Keep project creation, archived items, filters, overview and assistant access in production. The study condenses this list for the comparison. |
| Thread | Run metadata starts above the message. The benchmark response forms one dense paragraph. | Keep the path in the title bar, group by time, split the answer at the connectivity caveat and limit prose to 65 characters per line. Keep tools in disclosures. Never collapse a pending approval or failure. Keep the separate project pane available. |
| Composer | Provider setup occupies the input in this capture. | Keep setup actionable when disconnected. For a connected account, use a solid input, attachment control, model chooser, branch and iris send button. Preserve drafts per thread, keyboard shortcuts, stop, dictation and queued states. Announce errors once and return focus to the draft. |
| Cards and menus | Current pickers already have accessible names. | Use an opaque card for sources and a solid dialog for settings. Preserve the source link and timestamp in production. Restore focus on Escape. Preserve menu arrow navigation and accessible status text. Avoid nested translucent cards. |
| Accessibility | The app has contrast controls and existing forced-color rules. | Map text, secondary text, focus, field edge, selected marker and action ink separately. Respect reduced transparency and increased contrast before user glow. Keep motion static. Pair state colors with words or shapes. Keep 32 px targets or larger in the study. Test Windows forced colors, macOS VoiceOver and 200% zoom before release. |

## Evidence and limits

These ratios compare sRGB luminance. I hid the children of both panes in the headless renderer and sampled their interiors at 1280 × 800. For each pane I chose the brightest background in dark mode or the darkest in light mode. The check also includes the solid card and a 7% foreground overlay for selected rows. The field edge uses its adjacent chat and composer colors. Each number is the lowest for that role, rounded to two decimals.

| Theme | Glow | Text | Secondary | Focus | Marker | Field edge | Send ink |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Dark | Off | 13.38 | 8.89 | 7.47 | 9.69 | 4.51 | 6.62 |
| Dark | Subtle | 9.38 | 6.23 | 5.23 | 6.79 | 4.51 | 6.62 |
| Dark | Rich | 7.73 | 5.13 | 4.31 | 5.60 | 4.26 | 6.62 |
| Light | Off | 13.44 | 7.19 | 6.55 | 5.29 | 4.00 | 6.11 |
| Light | Subtle | 10.31 | 5.52 | 5.03 | 4.05 | 3.43 | 6.11 |
| Light | Rich | 8.86 | 4.74 | 4.32 | 3.48 | 3.18 | 6.11 |

Primary text clears the 7:1 AAA target. Secondary text clears AA at 4.5:1. Controls clear 3:1. Light Rich has the smallest margin. These results cover the sampled colors only. Re-sample after changes to gradients, geometry or themes. The [check script](check.mjs) recalculates ratios from saved samples and checks the screenshot sizes and embedded comparisons.

The headless HTML preview returned no console messages at 390, 728 and 1280 px in both host appearances. In the interactive test Enter opened Appearance, Tab reached Theme and Escape returned visible focus to its trigger. Current loaded the embedded capture. Opaque removed the gradient. Switching chats preserved the draft. Send kept the text local. Reduced motion, reduced transparency and forced colors have CSS rules. Native assistive technology, platform rendering, battery and frame timing still need device tests.

## Rollout after the design decision

1. Put the appearance switch behind an opt-in in Settings > App > Appearance. Default existing profiles to Off. Map the prototype colors to the existing semantic palette and honor contrast and font preferences at first paint. Verify both appearances and all fallback paths before changing the shell.
2. Trial the pane treatment and type hierarchy on the default theme. Compare Off and Subtle on identical long chats at idle, during streaming and while scrolling on battery. Reject continuous idle painting or a repeatable frame-time regression. Keep the preference reversible without reload.
3. Apply the controls to the project pane, menus, cards and settings. Check keyboard order, VoiceOver names, zoom, long translations, low contrast custom themes, high contrast and remote machine warnings. Expand only where checks pass. Revert by disabling the opt-in independently of the chat data.

## Design inputs

The December 9, 2026 icon decision assigns iris to actions and gold to selection. The December 10, 2026 naming decision requires Persi. The reference informed the lighting and spacing. Its green palette does not carry over.

The implementation baseline is the app checkout at `f48f0dc1e`. The source review covered the design guidelines, shell palette, global tokens, appearance fonts, contrast overrides, chat filter, model picker and composer. The installed Unslop skill covers writing. The visual choices follow Persi's design guidelines.
