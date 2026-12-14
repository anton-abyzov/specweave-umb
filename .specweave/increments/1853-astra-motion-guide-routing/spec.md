# GPT-6.3 Astra C++ motion guide analysis and Complex routing

## Problem

Chase AI demonstrated a shift-left AI video pipeline (https://www.youtube.com/watch?v=ezoixH2YtUQ, `cth9191/cpp-motion-guide`) pairing GPT-6.3 Astra with a minimal compiled C++ Metal/D3D11 greybox renderer: 38% faster and 53% cheaper than Blender, 29% faster and 36% cheaper than Three.js/HyperFrames, and 81% faster and 46% cheaper on GPT-6.3 Astra than Claude Opus 5.5.

Today in Persi (`repositories/anton-abyzov/specwithcode`), `classifyLaneByRules` (`packages/shared/src/modelLanes.ts`) and `LANE_CRITERIA` (`packages/shared/src/decisionModel.ts`) do not recognize 3D rendering, shader, motion-guide/greybox animatic, custom-renderer, or physics-simulation work as `complex`, so Tracks projects misroute those workloads to the Daily track (Opus 5.5) instead of the Complex track (where GPT-6.3 Astra leads on every machine). In addition, Persi and SpecWeave lack a documented decision matrix and reusable skill distinguishing where C++ motion guides replace Blender/Three.js versus where Blender, HyperFrames, or `react-three-rapier` remain strictly better.

## Scope

In:
- Full technical analysis report of `ezoixH2YtUQ` and `cth9191/cpp-motion-guide` (techniques, prerequisites, cost/latency trade-offs, failure modes, live M5 Max Metal benchmark + 4-pass contact sheet, and scenario mapping across Persi and SpecWeave).
- Persi Complex-lane routing updates in `packages/shared/src/modelLanes.ts`, `packages/shared/src/taskRouting.ts`, and `packages/shared/src/decisionModel.ts`, plus focused tests in `packages/shared/src/modelLanes.test.ts` and `packages/shared/src/taskRouting.test.ts`.
- Reusable workspace skill `.agents/skills/cpp-motion-guide/SKILL.md` and project memory `reference_cpp_motion_guide_workflow.md` encoding the 5-step shift-left pipeline, 480p surgical shot-repair pattern, and anti-pattern guardrails.

Out:
- Changing `DEFAULT_MODEL_TRACKS.complex` public defaults in `packages/contracts/src/modelTracks.ts` (surfaced as an explicit owner decision).
- Adding GPT-6.3 Astra to Daily, Review, Advisor, or automatic fallback, or enabling any per-token API spend.
- Spending Higgsfield credits or installing global Homebrew binaries without owner approval.
- Modifying Anton's saved per-machine track settings or replacing real UI Playwright/HyperFrames captures.

## Acceptance Criteria

- [x] AC-01: A visual-first analysis report in `.specweave/increments/1853-astra-motion-guide-routing/reports/analysis.md` (and saved via `studio_report_save`) breaks down every step, prerequisite, trade-off, failure mode, live M5 Max Metal benchmark (with 4-pass visual proof), high-leverage Persi/SpecWeave scenarios for GPT-6.3 Astra, explicit non-use cases, and open owner decisions.
- [x] AC-02: Persi Tracks routing classifies 3D rendering, GPU shaders (Metal/HLSL/GLSL/WGSL/D3D11/Vulkan/WebGL/Three.js/Blender), motion guides/greybox animatics, custom renderers, and physics simulations into the `complex` lane (`packages/shared/src/modelLanes.ts` and `packages/shared/src/decisionModel.ts`) and tags motion-guide/greybox/animatic tasks accurately in `packages/shared/src/taskRouting.ts`.
- [x] AC-03: Routine edits/docs/chores that mention 3D tools and plain 2D storyboard/explainer drafts without 3D/shader/motion-guide signals stay on the `routine` (Daily) lane; focused unit tests and web/server typechecks pass.
- [x] AC-04: Reusable workspace skill `.agents/skills/cpp-motion-guide/SKILL.md` and project memory `reference_cpp_motion_guide_workflow.md` document the 5-step pipeline, 480p surgical patch workflow, and tool-selection guardrails using Persi branding only.

## Approach

1. Produce the visual-first report (`reports/analysis.md`) backed by the full video transcript, `cth9191/cpp-motion-guide` source inspection, and live Apple M5 Max Metal compile/render timings + 4-pass contact sheet.
2. Add a targeted `COMPLEX_SIGNALS` pattern (`"3D or graphics"`) to `packages/shared/src/modelLanes.ts`, add motion-guide/greybox/animatic vocabulary to `CLASS_SIGNALS` (`animation`) in `packages/shared/src/taskRouting.ts`, and align `LANE_CRITERIA.complex` in `packages/shared/src/decisionModel.ts`. Because `classifyLaneByRules` already keeps single-signal tasks with routine markers (`small edit`, `docs or deps`, `chore`) on `routine`, routine chores mentioning Blender or Three.js will not false-positive onto Complex.
3. Add focused keep-bar tests in `packages/shared/src/modelLanes.test.ts` and `packages/shared/src/taskRouting.test.ts`, run verification through `checks copy` + `checks run`, run independent cross-family review via `delegate_task`, open/merge the PR after green CI, and add the workspace skill + project memory.

Rejected alternatives:
- Hardcoding `gpt-6.3-astra` in routing rules or putting Astra on Daily/Review/fallback: violates the December 12 OpenAI track rule and breaks user-configured tracks.
- Bundling `cpp-motion-guide` into SpecWeave's npm `skills/catalog.json` or Persi's app bundle: unnecessary bloat for non-video coding users; a workspace skill + MIT reference is cleaner and zero-maintenance.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Keep `DEFAULT_MODEL_TRACKS.complex` public defaults as `[Claude Fable 5.2, GPT-6.3 Astra]` in this PR while routing 3D/graphics/motion-guide tasks to the `complex` lane (where Anton's machines already have GPT-6.3 Astra at position 1). Reversible in a follow-up PR if Anton wants Astra #1 for all new Persi installs.
- D-02: Do not install global Homebrew `ffmpeg`/`ffprobe` or run paid Higgsfield generations in this turn; document the exact one-command setup and budget-gated pilot option for Anton.
### Open
- none

## Tasks

### T-01 Write visual-first video analysis report with live M5 Metal proof
- AC: AC-01 | Files: .specweave/increments/1853-astra-motion-guide-routing/reports/analysis.md, .specweave/increments/1853-astra-motion-guide-routing/reports/m5-metal-4pass-contact-sheet.png | Test: test -s .specweave/increments/1853-astra-motion-guide-routing/reports/analysis.md && test -s .specweave/increments/1853-astra-motion-guide-routing/reports/m5-metal-4pass-contact-sheet.png

### T-02 Route 3D, shader, custom-renderer, and motion-guide work to Persi Complex lane
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/taskRouting.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/decisionModel.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/modelLanes.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/taskRouting.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/modelLanes.test.ts packages/shared/src/taskRouting.test.ts

### T-03 Add reusable cpp-motion-guide workspace skill and durable project memory
- AC: AC-04 | Files: .agents/skills/cpp-motion-guide/SKILL.md | Test: test -s .agents/skills/cpp-motion-guide/SKILL.md && ! grep -i "specwithcode" .agents/skills/cpp-motion-guide/SKILL.md
