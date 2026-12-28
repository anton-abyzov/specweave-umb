# Fast mode across providers: real mechanisms only, cost impact shown, hidden where unsupported

## Problem

Anton saw a Copilot (ACP) thread's options menu offer Mode, Reasoning Effort and Context Size but no fast or speed option, and asked whether a fast mode exists for Gemini models through GitHub Copilot Enterprise, for Claude Opus 5.5 and other models, and whether we can enable it — without faking it with lower effort.

Investigated live on M5 (reports/fast-mode-investigation.md, probe logs beside it):

- GitHub Copilot CLI 1.0.114 and 1.0.121 advertise no fast, speed, priority or service-tier option over ACP for any model, gemini-4-neon and claude-opus-5.5 included; Enterprise docs offer only model choice, reasoning levels and Copilot Fusion tiers (model routing, not a speed switch). There is nothing to enable.
- Gemini CLI 0.70.0 advertises no config options at all over ACP; fast on Gemini is a flash-model choice the picker already lists.
- Claude Code fast mode (`/fast`, `settings.fastMode`, "up to 2.5x faster at a higher cost per token") and Codex fast/ultrafast service tiers are real and already wired end to end (descriptor, chip, picker Fast switch, usage split, option carry).

What is wrong today: the Claude Fast toggle never names its cost impact anywhere in the UI (the descriptor has no description, and the traits menu renders descriptions only for Ultracode), and nothing pins the "Copilot and Gemini CLI advertise no fast option" facts, so a regression or a lower-effort fake could slip in unnoticed.

## Scope

In: cost impact on the Claude Fast control (traits menu group and model-picker Fast switch), generic rendering of boolean option descriptions in the traits menu, regression tests pinning the live-probed Copilot 1.0.121 and Gemini CLI option mappings, investigation report, memory update. Out: any synthetic Fast option for providers without a mechanism (explicitly refused — no faking with lower effort), Copilot model-catalog and account code (another worker owns it), the Copilot CLI `contextTier` adoption (flows through the generic ACP mapping when the pinned CLI updates), apps/web Board/timeline/Usage surfaces (other workers).

## Acceptance Criteria

- [ ] AC-01: On a Claude thread whose model offers Fast Mode, the traits menu's Fast Mode group shows the cost impact "Up to 2.5x faster at a higher cost per token" under its heading, and the model picker's Fast switch exposes the same line as its tooltip (title) and accessible description.
- [ ] AC-02: Any boolean trait descriptor with a description shows that description under its group heading in the traits menu (today only Ultracode's renders), so a provider-advertised fast switch would name its cost with no app change.
- [ ] AC-03: A test feeds the live-probed Copilot CLI 1.0.121 option set (mode, model, reasoning_effort with low–max, contextTier, allow_all) through the ACP descriptor mapping and asserts no fastMode or serviceTier descriptor is synthesized, effort choices pass through unchanged, and missingCommonOptions names "Fast mode"; a sibling case asserts Gemini CLI's null configOptions yields no fast descriptor.
- [ ] AC-04: Threads on providers without a fast mechanism (GitHub Copilot, Gemini CLI) keep showing no Fast entry in the traits menu or effort strip — verified by the AC-03 mapping tests plus the existing descriptor-driven rendering tests staying green.

## Approach

Order of changes, all in `repositories/anton-abyzov/specwithcode`:

1. `apps/server/src/provider/ClaudeNativeModels.ts`: the `fastMode` descriptor gains `description: "Up to 2.5x faster at a higher cost per token"` (wording from Anthropic's /fast-mode doc, verified in 1617). Test in `ClaudeNativeModels.test.ts`.
2. `apps/web/src/components/chat/TraitsPicker.tsx`: render `descriptor.description` for every boolean descriptor group (drop the `id === "ultracode"` guard); pass the fast descriptor's description through `useTraitsEffortControl`'s `fast` result.
3. `apps/web/src/components/chat/ModelPickerEffortStrip.tsx`: the Fast switch takes `title` and `aria-description` from that description when present.
4. `apps/server/src/provider/acp/AcpSessionConfig.test.ts`: add the pinned Copilot 1.0.121 fixture (from reports/probe-copilot121.log) and the Gemini CLI null-configOptions case; assert with `missingCommonOptions` from `@specweave-studio/shared/modelOptionCarry`.

Key decision: no Fast option is invented for Copilot or Gemini CLI. The ACP mapping stays purely descriptor-driven, so a future Copilot fast option appears without an app change. Rejected: mapping Fast to lower reasoning effort (explicitly forbidden — different semantics, same quality cost the user refused); mapping Fast to Copilot Fusion tiers (model routing, not a speed switch, and `auto` already carries it).

Risks: other workers are in apps/web (Board, timeline, Usage) and the Copilot provider catalog — this increment touches neither; TraitsPicker/EffortStrip are not in their files.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Cost line wording → "Up to 2.5x faster at a higher cost per token", Anthropic's own claim; shown only on Claude's fastMode descriptor (Cursor's carries no verified claim, so it stays undescribed).
- D-02 Copilot/Gemini get no Fast UI at all (no disabled row, no explainer) → the menu stays calm; the "model doesn't offer Fast mode" note on model switch already exists via missingCommonOptions.
### Open
- none

## Tasks

### T-01 Claude fastMode descriptor names its cost
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeNativeModels.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ClaudeNativeModels.test.ts | Test: cd repositories/anton-abyzov/specwithcode && pnpm vitest run apps/server/src/provider/ClaudeNativeModels.test.ts

### T-02 Traits menu renders boolean descriptions; Fast switch tooltip
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/TraitsPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerEffortStrip.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerEffortStrip.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && pnpm vitest run src/components/chat/ModelPickerEffortStrip.test.tsx src/components/chat/TraitsPicker.test.ts

### T-03 Pin Copilot 1.0.121 and Gemini CLI option mappings
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/acp/AcpSessionConfig.test.ts | Test: cd repositories/anton-abyzov/specwithcode && pnpm vitest run apps/server/src/provider/acp/AcpSessionConfig.test.ts
