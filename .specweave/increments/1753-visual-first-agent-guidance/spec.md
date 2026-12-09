# Visual-first agent output guidance (Karpathy ladder)

## Problem

Anton's standing rule (December 9, 2026, CORE.md "Visual first" and project memory `feedback_visual_first_outputs.md`) is that every report and answer leads with the visual that explains it fastest, with little text. It follows Andrej Karpathy's 4-rung ladder for understanding LLM output (X post, October 2, 2026): controlled English, then a diagram, then an HTML page, then a bespoke explainer video.

The guidance every agent receives says the opposite. `RuntimeInstructions.ts` `<presentation>` tells agents "Simple answers stay plain text; never add a visual for its own sake", limits diagrams to flows, architecture, state and before/after, and offers video only "when asked". The `html-report` skill says a short result "stays a plain 1-3 line message" and keeps its Markdown report text-only. No guidance names the Excalidraw route (`whiteboard_write`) or asks agents to check a visual against its source. The research thread "Karpathy report style, visual-first outputs" lists these as 9 gaps.

## Scope

In: the `<presentation>`, `<writing>` and both `<response_style>` blocks in `repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts` and their tests; `repositories/anton-abyzov/vskill/skills/html-report/SKILL.md`.

Out: CORE.md and project memory (already updated December 9, 2026); new tools; the in-app report renderer; `docs/reports/report-experience.md` history notes.

## Acceptance Criteria

- [ ] AC-01: `<presentation>` keeps one-line answers plain and tells agents to lead anything longer with the visual that explains it fastest, then 1-3 sentences; it no longer contains "never add a visual for its own sake".
- [ ] AC-02: `<presentation>` widens diagrams to plans, findings, comparisons and status ("prefer a diagram to a paragraph whenever the result has more than one part"), names `whiteboard_write` for an editable Excalidraw board, offers an animated HTML diagram for how something works, and asks agents to check every arrow, number and label against the source.
- [ ] AC-03: `<writing>` adds rung 1 (short sentences, one idea each, common words, active voice); the concise style lists a diagram among real structure and the detailed style leads long answers with a diagram or table.
- [ ] AC-04: `RuntimeInstructions.test.ts` asserts the new text, asserts the old "never add a visual for its own sake" is gone, and the per-turn budgets are raised by the measured amount with a dated note.
- [ ] AC-05: `html-report` SKILL.md: a one-line result stays plain, every longer report puts a diagram or short-cell table right after the lead, the example shows a Mermaid diagram, and "diagram" or an animated explainer is an HTML trigger; the vskill skill lints pass.

## Approach

1. Rewrite the three guidance blocks in `RuntimeInstructions.ts` within about 60 extra tokens per turn; update its JSDoc with the Karpathy source.
2. Update `RuntimeInstructions.test.ts` assertions and budget caps (presentation, writing, response-style block, whole turn).
3. Update `html-report` SKILL.md text, example and version (1.1.3 to 1.2.0).

Rejected: a new `<visuals>` block (more per-turn tokens and a second place to drift); always forcing a visual (Anton keeps one-line answers plain).

`whiteboard_write` is Excalidraw-backed: `apps/server/src/mcp/toolkits/office/whiteboard.ts` writes `.specweave/artifacts/<name>.excalidraw` that opens in the app's Excalidraw editor and on excalidraw.com.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Excalidraw route → name `whiteboard_write` in `<presentation>` for an editable board; Mermaid or `show_visual` stay the inline default (they render in the chat).
- D-02 Video → keep a narrated video "when asked"; the default rung for "how it works" is an animated HTML diagram (cheaper, inline).
### Open
- none

## Tasks

### T-01 Visual-first guidance blocks
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts | Test: npx vitest run apps/server/src/provider/RuntimeInstructions.test.ts

### T-02 Tests for the new guidance
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts | Test: npx vitest run apps/server/src/provider/RuntimeInstructions.test.ts

### T-03 html-report leads with a visual
- AC: AC-05 | Files: repositories/anton-abyzov/vskill/skills/html-report/SKILL.md | Test: npm --prefix repositories/anton-abyzov/vskill run lint:skills-spec && npx vitest run src/__tests__/skills-frontmatter.test.ts
