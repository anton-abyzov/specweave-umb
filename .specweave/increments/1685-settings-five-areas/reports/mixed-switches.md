# Mixed switches in Settings (1685, December 6, 2026)

A switch is "mixed" when the page changes several targets at once and they hold different values. Two kinds of page do that: a page that applies to every connected machine (or a machine page set to All environments), and the Project page, which writes each machine's copy of the project. A page set to one machine, and every device-only setting, can never be mixed.

Before this change a mixed switch showed only a centred thumb on a muted track, with no words. Now it shows a label beside it and a hover text:

- Label: "On for 1 of 2 machines", "On for 1 of 2 copies", or "Differs" where the targets cannot be named.
- Hover: "Your machines differ: on for M4, off for M5. Switching sets it on for every machine." (copies: "This project's copies differ: ...").

## Decisions

| Switch | Page | What mixed means | Decision |
|---|---|---|---|
| Check provider CLIs for updates | Machines > Updates | machines differ | Removed: page is per machine |
| Continue threads after restarts | Machines > Updates | machines differ | Removed: page is per machine |
| Terminal commands | Machines > Updates | machines differ | Removed: page is per machine |
| Background activity (profile and advanced switches) | Machines > Updates | machines differ | Removed: page is per machine |
| 7 retention rules | Machines > Storage | machines differ | Removed: page is per machine; a mixed click used to overwrite custom day counts |
| 4 worktree cleanup switches | Machines > Storage | machines differ | Removed: page is per machine |
| Agent computer access | Agents, Project page | never on Agents; copies differ on the Project page | Labelled where reachable |
| Device hub, agent device access | Agents > Integrations > Devices | never reachable | Dead state, no change needed |
| Provider limit and advisor switches | Agents > Models | never reachable there (single-machine page); the same switches on a project's workspace settings can be mixed and are labelled (rows below) | No change on Models |
| Start from origin | Projects > Threads (all machines) | machines differ | Kept, labelled |
| Auto-settle, auto-resume, snooze | Projects > Threads | machines differ | Kept, labelled |
| Use worktrees for new projects | Projects > Threads | machines differ | Kept, labelled |
| Auto-pull, remove credits, follow templates | Projects > Source control | machines differ | Kept, labelled |
| Writer model switch | Projects > Source control | machines differ | Kept, newly labelled (was silent) |
| Start from origin | Project page | copies differ | Kept, labelled |
| Use worktrees | Project page | copies differ | Kept, labelled; fixed to compare each copy's own choice, not the machines' defaults |
| Agent browser access | Project page | copies differ | Kept, labelled |
| Approve subscription change, redeem resets, spend credits, API credits | Project page (limits) | copies differ | Kept, labelled |
| List only, unknown usage | Project page (limits, machine fallback) | copies differ | Kept, newly labelled (was silent) |
| Advisor enabled, Claude built-in advisor | Project page | copies differ | Kept, labelled |
| Adversarial review auto | Project page and Models | copies or machines differ | Kept, labelled; fixed to read only its own field (an unrelated field used to make it read off) |
| Review in Model tracks | Agents and Project page | machines or copies differ | Kept, labelled; fixed: a click on a mixed switch used to turn review off everywhere |
| Crash reports | App > Privacy | machines differ | Kept, newly labelled (was silent) |

Why keep the rest: a page that writes every machine at once must not pretend the value is on or off when only some machines have it, and the person needs to see which machines differ before one click overwrites them.

Not changed here: TaskRouting saves its whole object, so a mixed field there shows on the Select it belongs to, not on a switch; Selects that read "Mixed" keep that word.

Round 1 of the Gemini 4 Neon review found 12 reachable switches still on the generic "Differs" label; all now name the machines or copies (commit `64fc874ae`).
