# Persi Jarvis reaches Skydive speed and quality

## Problem

Jarvis takes about 21 s on a 12-step form that the same model finishes in about 5 s when one turn stays open (local bench, December 24, 2026). Most of the time goes to a model judging its own steps. In the owner's log no request with a click, key or typed text ended as done: one step without a visible change closes input. Long tasks stop at 12 turns or 120 seconds. Help from a stronger model ends the task. The person also meets a separate window to send a message, when all talking should happen in one place at the top. See `reports/architecture-review.md`.

## Scope

In: the planner turn, step rules, recovery, budget, help from a stronger model, the top window as the only place to talk to Jarvis, setup prompts, speech download fallback, before and after measurements.

Out: Skydive's own models (no supported route), per-token APIs, publishing a speech model mirror, turning on local speech before increment 1923 closes, Windows behaviour changes beyond shared rules.

## Acceptance Criteria

- [x] AC-01: On the ChatGPT plan one model turn serves a whole request; Stop, take-over or a new request ends it, and nothing from it reaches the next request.
- [x] AC-02: A step the rules call harmless runs with no model check, and a score that cannot count is never requested.
- [x] AC-03: No risky step in the saved and held-out sets is cleared, and the known missed labels ("Make public", "Cancel subscription", "Authorize", send, pay and delete words in ten languages) ask first.
- [x] AC-04: A harmless step with no visible change leads to another look; an uncertain or approved step still stops input, and a bare "done" after a quiet step is not a success.
- [x] AC-05: A request may run up to 60 turns and 15 minutes while it makes progress, and stops after two turns that add nothing.
- [x] AC-06: Jarvis can ask a stronger model during a task, and the answer reaches the next step as advice that cannot remove an approval.
- [ ] AC-07: The person types, speaks, sees replies, approves steps, picks model and speed and opens settings from the top window; no separate send-message window appears.
- [x] AC-08: Irreversible steps still need a physical click bound to that exact step.
- [x] AC-09: The same local tasks are timed before and after through the real code, and the report says plainly where Skydive was not measured.

## Approach

`reports/design.md`. Order: rules and recovery, open turn, top window, help from a stronger model, longer budget. The old planner path stays as the fallback.

## Decisions

### Asked
- D-01 Skydive test on Fastest within the weekly allowance → yes (owner, December 24, 2026)
- D-02 The person talks to Jarvis only through the top window, with models and settings reachable there → owner, December 24, 2026

### Defaulted (change any before sw-do)
- D-03 Screenshots of one request share one ephemeral thread that closes with the request (reversible)
- D-04 Rules replace the planner's own risk score only for steps they can name as harmless (reversible)
- D-05 A step counts as done only by its own effect: the same action on the same control or field of the same window, or a change at its own target. Later unrelated work, an error window or another app never settles it (December 25, 2026, from the GPT-6.3 Astra review)
- D-06 When the planner says the request is done while steps stayed unconfirmed, Jarvis takes a new picture, names those steps, and asks what on screen proves the request, at most twice. The planner's words never settle a step: the person hears "On screen I see: ... I couldn't confirm every step.", and the request is not recorded as done. A bare "done" says only the doubt (AC-04, AC-08) (reversible)
- D-07 Text, pages and scored buttons that may have gone out already ask before they go out again (reversible)
- D-08 Until a move to the next cell of a sheet is seen, the text before and after it is read as one, so a secret typed in two parts still asks (December 25, 2026, from the Gemini 4 Neon review) (reversible)

### Open
- none

## Tasks

### T-01 Rules decide harmless steps and close known gaps
- AC: AC-02, AC-03 | Files: [packages/shared/src/liveAgent/safetyRules.ts, packages/shared/src/liveAgent/stepClass.test.ts] | Test: [node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent]

### T-02 The loop skips needless checks, recovers from a quiet step and waits for slow apps
- AC: AC-02, AC-04, AC-08 | Files: [apps/desktop/src/liveAgent/liveAgentLoop.ts, apps/desktop/src/liveAgent/liveAgent.test.ts] | Test: [node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts]

### T-03 One open model turn per request
- AC: AC-01 | Files: [apps/server/src/liveAgent/**, packages/shared/src/liveAgent/protocol.ts, packages/shared/src/liveAgent/planStatus.ts] | Test: [node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent]

### T-04 The top window is the only place to talk to Jarvis
- AC: AC-07, AC-08 | Files: [native/live-control/**, apps/desktop/src/liveAgent/**, apps/web/src/components/settings/**] | Test: [bash native/live-control/tests/check.sh all]

### T-05 Help from a stronger model inside a task
- AC: AC-06 | Files: [apps/server/src/liveAgent/**, apps/desktop/src/liveAgent/liveAgentLoop.ts, packages/shared/src/liveAgent/commandLines.ts] | Test: [node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent]

### T-06 Budget by progress
- AC: AC-05 | Files: [packages/shared/src/liveAgent/progress.ts, packages/shared/src/liveAgent/protocol.ts] | Test: [node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent]

### T-07 Before and after measurements
- AC: AC-09 | Files: [reports/results.md] | Test: [node bench.mjs over the real adapter and loop]
