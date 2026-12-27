# Persi Jarvis: GPT-Live measurement, ChatGPT-plan voice and heard display

## Problem

Increment 1953 (opt-in GPT-Live voice layer for Persi Jarvis) grew to 13 acceptance criteria, above SpecWeave's cap of 8, so it could not close. On December 24, 2026 the owner approved splitting it. This increment takes the parts of 1953 that stand on their own:

- the paid measurement of route A and its spend ledger;
- route B, ChatGPT-plan voice through the person's own Codex sign-in (D-08);
- the rewording rule for released lines (D-06);
- the "Show what Persi Jarvis heard" display setting (D-12).

1953 keeps the route A voice layer itself: consent, no actions from the voice model, half duplex, Apple default and fallback, price line, fake-socket tests, no live microphone without the owner, and review before merge.

The work was built, reviewed and merged under 1953. The background, research, decisions D-01 to D-12 and the design live in `.specweave/increments/1953-jarvis-gpt-live-voice/spec.md`. The evidence stays in `.specweave/increments/1953-jarvis-gpt-live-voice/reports/`: `measurement.md`, `spend.md`, `scripts/` and `reviews/`.

## Scope

In:

- A paid measurement of route A under a hard $50 cap (old 1953 AC-01, AC-02, T-02).
- Route B: ChatGPT-plan voice through Codex, built under the guards of old 1953 AC-10 (T-07, PR #1883).
- GPT-Live may reword released lines inside the reply window, but never refusal or failure lines (old 1953 AC-12, D-06).
- "Show what Persi Jarvis heard", on by default and display only (old 1953 AC-13, D-12).

Out: everything else in 1953 stays there. That covers video and screen sharing, GPT-Live as planner or approver, full duplex, and offering route B to other users.

## Acceptance Criteria

- [x] AC-01 (was 1953 AC-01): `reports/measurement.md` exists and gives, for `gpt-live-1.2` and `gpt-live-1.1` separately: latency from end of speech to final transcript and to first reply audio (p50 and worst), transcript accuracy on the technical-term clips (Kubernetes, Cloudflare, SpecWeave, VS Code, tsconfig, "open main dot py"), interruption behaviour, follow-up context across turns, and cost per minute from metered usage. Each figure is marked "measured" with its sample size, or "not measured". Apple and `gpt-live-transcribe` figures are shown on the same clips for comparison.
- [x] AC-02 (was 1953 AC-02): The paid test stops before $50 of total spend. `reports/spend.md` keeps a running total, one row per paid run, starting at $0.00. The harness reads the running total before each session and refuses to start one that could cross the cap.
- [x] AC-03 (was 1953 AC-10): Route B (owner decided to build it, D-08) is WebRTC only, removes `OPENAI_API_KEY` (and `OPENAI_ACCESS_TOKEN`, `CODEX_ACCESS_TOKEN`, `OPENAI_BASE_URL`) from the Codex process environment, runs only on Codex versions tested for realtime voice, kept in its own list separate from the planner's `LIVE_AGENT_PLAN_TESTED_CODEX` (only 0.177.3 today; 0.178.0 and 0.179.0 are planner-tested, not realtime-tested), and refuses others, is off by default, is named "ChatGPT voice, on your ChatGPT plan" with no "experimental" or "beta" wording anywhere a person reads, shows a model version only when the session itself reports one, makes no speed claim, and is offered only when its end-to-end check passes on this Mac.
- [x] AC-04 (was 1953 AC-12): GPT-Live may reword Persi's released lines (D-06). Model audio plays only inside the window a released line opened, so the model never speaks before Persi released a line. A line that reports a refusal, a failure, a blocked or unverified step, or "nothing changed" never goes to GPT-Live: this Mac's voice speaks Persi's exact words. The kind comes from the code path that chose the line, not from its words. The bubble always shows Persi's exact text.
- [x] AC-05 (was 1953 AC-13): "Show what Persi Jarvis heard" (D-12) is on by default and shows whatever the build switch is. When off, the bar, the bubble and the text window show only Persi's replies, not the person's words, for every speech choice. It is display only: consent, the config version, what the planner gets and the logs do not change. It is saved only when off, so an older build still reads the settings file.

## Approach

No new code. This increment re-homes finished work from 1953 so each increment stays within the AC cap.

- The measurement and spend criteria rest on 1953 T-02's evidence.
- The route B criterion rests on 1953 T-07 (PR #1883, merged as `b241671ab3`).
- The rewording and display criteria were judged MET by the post-verify Gemini 4 Neon deep review of 1953 at app `26866cb3bc` (`review-gemini-4-neon-7.md` and `-8.md` in 1953's reports/reviews), with spot checks at:
  - `packages/shared/src/liveAgent/protocol.ts` (`showsHeard`)
  - `apps/server/src/liveAgent/LiveAgentConfig.ts` (`heardSaved`)
  - `apps/desktop/src/liveAgent/liveAgentLoop.ts` (`#say(kind)`)

Open follow-up from that review (medium): Settings voice practice (`tryVoice`) ignores `showHeard: false`.

## Decisions

### Asked
- D-13 Split 1953 so each part has 8 or fewer ACs (owner, December 24, 2026).
### Defaulted
- Decisions D-01 to D-12 are unchanged and stay recorded in 1953.
### Open

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Paid measurement of route A under the $50 cap (was 1953 T-02)
- AC: AC-01, AC-02 | Files: .specweave/increments/1953-jarvis-gpt-live-voice/reports/measurement.md, .specweave/increments/1953-jarvis-gpt-live-voice/reports/spend.md, .specweave/increments/1953-jarvis-gpt-live-voice/reports/scripts | Test: r=.specweave/increments/1953-jarvis-gpt-live-voice/reports; test -s $r/measurement.md && grep -q "gpt-live-1.2" $r/measurement.md && grep -q "gpt-live-1.1" $r/measurement.md && grep -q "not measured\|measured" $r/measurement.md && grep -q "Running total" $r/spend.md

### T-02 Route B: ChatGPT-plan voice through Codex (was 1953 T-07)
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentCodexVoice.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentCodexVoice.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/planStatus.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/LiveAgentCodexVoice.test.ts
