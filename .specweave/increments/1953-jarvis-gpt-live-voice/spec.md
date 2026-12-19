# Persi Jarvis: measured opt-in voice layer over GPT-Live

## Problem

The owner wants GPT-Live considered for Persi Jarvis. Today Jarvis hears through Apple speech on this Mac by default, or through the opt-in `gpt-live-transcribe`, and speaks through `AVSpeechSynthesizer` when spoken replies are on. Research on December 18, 2026 established these facts:

- GPT-Live is a full-duplex voice model. It cannot plan, act or score risk. Its frontend "cannot call tools directly" and can only delegate or end the call (deploymentsafety.openai.com/gpt-live-1-2).
- A GPT-Live-family voice session did run on the ChatGPT plan, with no API key, only through the experimental, undocumented Codex CLI 0.177.3 `thread/realtime/*` route over WebRTC. First spoken reply came about 2 s after the clip ended (median 1,994 ms, n=3). The WebSocket transport was refused with "realtime conversation requires API key auth". The server never named the model, and it accepted a made-up model name.
- The supported route is an OpenAI API key on `wss://api.openai.com/v1/live/sessions`. `gpt-live-1.2` and `gpt-live-1.1` both cost $0.05 per minute of active audio and $0.02 per minute on standby, billed per second (developers.openai.com/api/docs/pricing.md, fetched December 18, 2026).
- "Fastest" is not supported by the numbers so far. Apple's final transcript median is 548 ms (n=29) and `gpt-live-transcribe` p50 is 0.61 s, against 1,924 ms for GPT-Live on the plan route. The spans are not like for like.

Evidence: `~/.specwithcode/evidence/jarvis-gpt-live/subscription-and-alternatives-verified.md`, `gpt-live-voice-layer-design.md`, `codex-realtime-plan-test.md`, `verified-findings.md`.

## Scope

In:

- An opt-in, off-by-default speech choice, "OpenAI GPT-Live (talk and listen)", in Settings > Persi Jarvis. GPT-Live hears the person and speaks Persi's released results. The existing planner still plans and acts.
- Every safety control, consent rule, spending cap and explicit user choice is preserved. Apple speech on this Mac stays the default, and an absent choice reads as Apple.
- A distinct audio recipient, "OpenAI GPT-Live", and consent text that is true only for this choice.
- A model choice of `gpt-live-1.2` or `gpt-live-1.1`.
- No label that claims speed ("Fastest", "Fastest reply" or similar) unless a measurement in this increment's reports backs it.
- Route A: OpenAI API key over the documented Live WebSocket, reusing `apps/server/src/voice/live/gptLivePort.ts`.
- Route B: ChatGPT-plan voice through the person's own Codex sign-in (owner decided to build it, D-08).
- A paid measurement of route A, under a hard $50 cap.
- A display setting, "Show what Persi Jarvis heard", in Settings > Persi Jarvis, for every speech choice (D-12).

Out: video and screen sharing to GPT-Live; GPT-Live as planner, risk check or approver; full duplex on Mac speakers; changes to the phone voice feature beyond the model field; `VoiceKeyStore` reuse; offering route B to other users; any live microphone run without the owner's say-so; private audio or screen content.

## Acceptance Criteria

- [ ] AC-01: `reports/measurement.md` exists and gives, for `gpt-live-1.2` and `gpt-live-1.1` separately: latency from end of speech to final transcript and to first reply audio (p50 and worst), transcript accuracy on the technical-term clips (Kubernetes, Cloudflare, SpecWeave, VS Code, tsconfig, "open main dot py"), interruption behaviour, follow-up context across turns, and cost per minute from metered usage. Each figure is marked "measured" with its sample size, or "not measured". Apple and `gpt-live-transcribe` figures are shown on the same clips for comparison.
- [ ] AC-02: The paid test stops before $50 of total spend. `reports/spend.md` keeps a running total, one row per paid run, starting at $0.00. The harness reads the running total before each session and refuses to start one that could cross the cap.
- [ ] AC-03: Consent is asked again whenever the audio recipient changes. Switching to GPT-Live clears consent on the server. Consent that names only "OpenAI" (transcription) does not cover "OpenAI GPT-Live". Changing the paying key while on GPT-Live clears consent. Changing only the model between 1.2 and 1.1 does not.
- [ ] AC-04: Nothing starts or approves an action from the voice model. A turn starts only from the talk shortcut or the helper's own endpoint. `session.delegation.created` alone starts nothing. Only lines the planner released after the turn's effects are known are sent as commentary. A refused command is never spoken as success. Confirmations stay clicks.
- [ ] AC-05: The first version is half duplex. Input frames are muted while GPT-Live audio plays, and the person interrupts with the shortcut or Stop. Full duplex stays off until echo cancellation exists in the Mac capture path.
- [ ] AC-06: Apple on this Mac stays the default. The app never moves a person to GPT-Live because a key exists. The GPT-Live option is hidden while its build switch is off. Any refusal, unreachable socket, team rule `openaiLive` off or spending limit falls back to Apple recognition and `AVSpeechSynthesizer` for the rest of the session, with a visible note, and nothing bills after a limit.
- [ ] AC-07: The choice shows the price line ("$0.05 a minute while the session is open"), says it is billed to the OpenAI API key and not to the ChatGPT plan, and counts toward the Jarvis session cap. No speed badge or speed wording appears unless `reports/measurement.md` records a measured result that beats both Apple and `gpt-live-transcribe` with `AVSpeechSynthesizer` on the same clips, with word error no worse.
- [ ] AC-08: Fake-socket tests cover the port model field, config, consent, the voice service, settings and the native PCM path, and need no paid call, no key and no network.
- [ ] AC-09: No live microphone run happens without asking the owner first. All test audio is generated locally with the macOS `say` command. No screen capture is used.
- [ ] AC-10: Route B (owner decided to build it, D-08) is WebRTC only, removes `OPENAI_API_KEY` (and `OPENAI_ACCESS_TOKEN`, `CODEX_ACCESS_TOKEN`, `OPENAI_BASE_URL`) from the Codex process environment, runs only on Codex versions tested for realtime voice, kept in its own list separate from the planner's `LIVE_AGENT_PLAN_TESTED_CODEX` (only 0.177.3 today; 0.178.0 and 0.179.0 are planner-tested, not realtime-tested), and refuses others, is off by default, is named "ChatGPT voice, on your ChatGPT plan" with no "experimental" or "beta" wording anywhere a person reads, shows a model version only when the session itself reports one, makes no speed claim, and is offered only when its end-to-end check passes on this Mac.
- [ ] AC-11: Review by Gemini 4 Neon and green CI before merge. The change rides an automatic release train, with no release request.
- [ ] AC-12: GPT-Live may reword Persi's released lines (D-06). Model audio plays only inside the window a released line opened, so the model never speaks before Persi released a line. A line that reports a refusal, a failure, a blocked or unverified step, or "nothing changed" never goes to GPT-Live: this Mac's voice speaks Persi's exact words. The kind comes from the code path that chose the line, not from its words. The bubble always shows Persi's exact text.
- [ ] AC-13: "Show what Persi Jarvis heard" (D-12) is on by default and shows whatever the build switch is. When off, the bar, the bubble and the text window show only Persi's replies, not the person's words, for every speech choice. It is display only: consent, the config version, what the planner gets and the logs do not change. It is saved only when off, so an older build still reads the settings file.

## Approach

GPT-Live is a talking layer in front of the existing Jarvis turn. Audio flows from the Mac helper through the desktop to the server, which opens the GPT-Live socket the way the phone does. The input transcript feeds the existing turn entry, which shows it in the bubble before acting. Only released say lines go back with `session.commentary.append`, and GPT-Live is asked to read them word for word. The shipped reply gate is the reply window (`ReplyWindowGuard` in `LiveAgentVoiceGuard.ts`, D-06): reply audio plays only inside the window a released line opened, from the first burst that began after the line went up, as it comes, with no hold and no word check. A line counts as said once a burst begins after it went up; a line released while the window is open joins it with its own 5 s to start. The window closes 1.5 s after the last voiced chunk once every line was said or waited its 5 s, or on a talk press, new speech or the end of the session; nothing more plays past twice the lines' speaking time. A line whose reply never starts goes to this Mac's voice. A line for this Mac's voice waits until GPT-Live finished the lines before it, so the two voices never overlap. The desktop sends only `result` lines (a done verdict, a plain answer, an acknowledgement or a question); every `exact` line (a refusal, a failure, a blocked or unverified step, "nothing changed") is spoken by this Mac, word for word. Each `#say` call in `liveAgentLoop.ts` names its kind from its code path. Planner free text released mid-turn has no structured outcome and counts as `result`. The strict word matcher (`ReplyGuard`) stays in the code behind `LiveAgentVoiceWordMatch`, off, and its tests still run against it. The bubble text stays the record.

Route A (API key, documented):

1. `gptLivePort.ts`: `GPT_LIVE_MODEL` (`:33`) becomes a `model` field on `GptLiveSessionConfig`, default `gpt-live-1.1`, so the phone is unchanged. Wire shape, checked on December 18, 2026: `session.start`, `session.started`, `session.input_audio.append`, `session.input_audio.mute` and `unmute`, `session.output_audio.delta`, `session.input_transcript.delta` and `session.close` appear in developers.openai.com/api/docs/guides/voice-websockets.md; `session.delegation.created` and `session.commentary.append` appear in developers.openai.com/api/docs/guides/live-delegation.md. Half duplex (AC-05) should use the documented `session.input_audio.mute` and `unmute` where possible. The guide's example uses `model: "gpt-live-1.2"`; Persi has only run 1.1 so far.
2. Shared contract: backend id `openai-live` behind a build switch `LIVE_AGENT_LIVE_VOICE` (default `false`), optional `liveModel` (`gpt-live-1.2` | `gpt-live-1.1`), `speechAudioRecipients` returns "OpenAI GPT-Live".
3. Server `LiveAgentVoice.ts`: one session per Jarvis grant; reserve, meter and commit voice minutes inside the Jarvis session cap; close after 60 s with no voiced frame; honour the team rule `openaiLive`; fall back on any failure. Key from the Jarvis speech key slot, never `VoiceKeyStore`, so the phone does not silently switch.
4. Desktop and native: PCM uplink, a 24 kHz player, input muted while playing, Stop sends `session.close`.
5. Web settings: third option, price line, model picker, consent title "Who receives your screen, audio and replies" and the added sentences (audio streams for the whole open session; Persi's replies, which describe the screen, go to OpenAI as text).

Route B (ChatGPT plan): a separate service that drives the person's own `codex app-server` `thread/realtime/*` over WebRTC with the guards in AC-10. The owner decided to build it (D-08). It worked 4 of 4 on December 18, 2026 on Codex 0.177.3 with a ChatGPT sign-in and no API key. The server did not name the model. OpenAI does not document it for other apps, so the version list and the end-to-end check guard it. Node has no WebRTC stack, so the peer connection lives in a hidden desktop window; a design step settles the audio path before the build.

Model default for Jarvis on route A: `gpt-live-1.2`, marked "Recommended" (D-07). Measured December 18, 2026 (`reports/measurement.md`): 1.2 made 8 word errors in 188 against 15 for 1.1 and never delegated unasked; 1.1 answered about 200 ms sooner in 20 of 24 pairs. Persi acts on the transcript, so accuracy wins. The port default stays `gpt-live-1.1` so the phone is unchanged. No speed wording (AC-07).

Risks: the act path may be slower than transcription if Persi waits for GPT-Live's transcript to settle (900 ms, held up to 1.6 s while the tail is still voiced) plus two local hops; with the reply window, GPT-Live may reword a released answer, which the owner accepted (D-06); a line counts as said once a burst of reply audio begins after it went up, and a line joined to an open window gets its own 5 s to start, so a skipped line goes to this Mac; a reply that runs past twice its line's speaking time, or pauses longer than 1.5 s, is cut there; the strict guard's hold (median 300 ms in replay) and its 300 ms burst end no longer apply in the shipped mode; a WebSocket session bills through silence and a 15 s start charge; Mac speakers feed the model its own voice without echo cancellation.

Rejected: GPT-Live as planner or risk check (it cannot act or score); OpenRouter (same $0.05, alpha, no 1.1, may be gated); defaulting to GPT-Live when a key exists.

## Decisions

### Asked
- D-01 Consider GPT-Live for Jarvis → yes, as an opt-in voice layer only (owner request).
- D-02 Hard cap for the paid measurement → $50 total (this increment's brief). The evidence files name smaller caps ($5 in the owner's earlier question, $3.00 in `measurement.md`, a $1 stop in the design note). The estimated cost of the planned rounds is about $0.70.
- D-10 Paid run of T-02 on the owner's test key → approved, hard cap $50 (owner, December 18, 2026). Spent $1.21 by the conservative ledger.
- D-08 Build route B → yes (owner, December 18, 2026). It must work end to end before it is offered, and nothing a person reads calls it experimental.
- D-06 GPT-Live may reword Persi's answers; no word match is forced (owner, December 18, 2026). Changed from the default "GPT-Live speaks only Persi's released words, enforced by the content guard". The reply window stays: model audio outside a released line's window is silent, so the model never speaks before Persi released a line. Floor: a line that reports a refusal, a failure, a blocked step or "nothing changed" is never given to GPT-Live; this Mac's voice speaks Persi's exact line. The strict word matcher stays in the code, off.
- D-12 Add "Show what Persi Jarvis heard", on by default, in Settings > Persi Jarvis (owner, December 18, 2026). Off hides the person's transcript in the bar and the bubble, for every speech choice. Display only.
- D-09 Live microphone run of T-08 on M5 → approved (owner, December 18, 2026, on a card): generated sentences through the speakers into the microphone, about 5 minutes, about $0.25. The switch `LIVE_AGENT_LIVE_VOICE` stays off until T-08 passes.
### Defaulted (change any before sw-do)
- D-03 Route A ships first as its own pull request; route B follows as a second one.
- D-04 Half duplex in the first version.
- D-05 Voice minutes count inside the Jarvis session cap ($2 default), not outside it.
- D-11 After any GPT-Live failure the session stays on Apple and `AVSpeechSynthesizer` until it ends, rather than trying GPT-Live again on the next turn. This avoids paying a second 15 s start charge and switching voices mid-session. The owner can change this to a per-turn retry.
- D-07 Jarvis model default `gpt-live-1.2`, "Recommended" (owner, December 18, 2026: "GPT Live 1.2 is the recommended approach"; the measurement backs it on accuracy, not speed). `gpt-live-1.1` stays selectable and stays the phone default.
### Open

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Fake-socket harness and generated clips
- AC: AC-08, AC-09 | Files: .specweave/increments/1953-jarvis-gpt-live-voice/reports/fixtures, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/gptLivePort.ts, repositories/anton-abyzov/specwithcode/apps/server/src/voice/live/gptLivePort.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/voice/live/gptLivePort.test.ts apps/server/src/voice/live/liveConversation.test.ts apps/server/src/voice/live/liveRelay.test.ts

### T-02 Paid measurement of route A under the $50 cap
- AC: AC-01, AC-02, AC-09 | Files: .specweave/increments/1953-jarvis-gpt-live-voice/reports/measurement.md, .specweave/increments/1953-jarvis-gpt-live-voice/reports/spend.md, .specweave/increments/1953-jarvis-gpt-live-voice/reports/scripts | Test: r=.specweave/increments/1953-jarvis-gpt-live-voice/reports; test -s $r/measurement.md && grep -q "gpt-live-1.2" $r/measurement.md && grep -q "gpt-live-1.1" $r/measurement.md && grep -q "not measured\|measured" $r/measurement.md && grep -q "Running total" $r/spend.md

### T-03 Shared contract and config for the GPT-Live choice
- AC: AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/protocol.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentConfig.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentConfig.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent apps/server/src/liveAgent/LiveAgentConfig.test.ts

### T-04 Server voice service (route A), spend lane and fallback
- AC: AC-04, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentVoice.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentVoiceGuard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentVoice.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentSpend.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentHttp.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/LiveAgentVoice.test.ts apps/server/src/liveAgent/liveAgent.test.ts && node apps/server/scripts/cli.ts build

### T-05 Desktop and native half-duplex audio path
- AC: AC-04, AC-05, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentSession.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentVoice.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentLoop.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentPipe.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/native/live-control/LiveAgent.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveCompanion.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveCapture.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/check.sh | Test: node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts && bash native/live-control/tests/check.sh livevoice

### T-06 Settings option, price line, model picker and consent text
- AC: AC-03, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/jarvisSpeech.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/LiveAgentSettings.test.tsx, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/SpeechBackendChoice.test.tsx apps/web/src/components/settings/LiveAgentSettings.test.tsx apps/web/src/components/settings/HandsWelcome.test.tsx && node node_modules/typescript/bin/tsc --noEmit --project apps/web/tsconfig.json

### T-07 Route B: ChatGPT-plan voice through Codex
- AC: AC-10, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentCodexVoice.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentCodexVoice.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/planStatus.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/liveAgent/LiveAgentCodexVoice.test.ts

### T-08 Live microphone check (only after the owner says yes, D-09)
- AC: AC-05, AC-09 | Files: .specweave/increments/1953-jarvis-gpt-live-voice/reports/live-check.md | Test: test -s .specweave/increments/1953-jarvis-gpt-live-voice/reports/live-check.md

### T-09 Review and merge
- AC: AC-11 | Files: .specweave/increments/1953-jarvis-gpt-live-voice/reports/reviews | Test: test -n "$(ls .specweave/increments/1953-jarvis-gpt-live-voice/reports/reviews)"
