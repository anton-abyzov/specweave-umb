# Jarvis 2 — Requirements, Discovery Evidence, and Architecture Plan

> **Document Status:** Active Feature Increment (Optional Mac Preview Authorized December 27, 2026 — Draft PR #2123 Pushed; Merge & Release Held Pending Gate 3 Skydive Comparison)
> **Scope & Active Holds:** On December 27, 2026, Anton authorized the optional Mac preview in Persi beside old Jarvis as fallback, once it passes (1) independent cross-family review, (2) real Mac test, and (3) measured Skydive comparison, then release, install, and test. Pushing `feat/2069-jarvis-2` and opening Draft PR `https://github.com/anton-abyzov/persi/pull/2123` proceeded under that authorization. Active holds remain: do not merge to `main` or release until Gate 3 and GitHub CI pass; zero new spend, zero agreements, zero security/TCC prompts, zero external messages/posts, zero edits to `liveAgent/`, and clean-room separation from Skydive internals.
> **Increment:** `2069-jarvis-2-requirements`
> **Last Updated:** December 27, 2026

---

## 1. Stated User Requirements (Verbatim Scope — Strictly Separated from Proposals)

The items below reflect only what the user has explicitly stated so far. Agent interpretations, feasibility findings, and design proposals appear separately in Sections 3 through 6.

### Core Goal (Stated)
- Build a **separate, from-scratch "Jarvis 2"** for Persi Jarvis, matching **Skydive's user-visible behavior**.
- Intended eventually to **replace the old Persi Jarvis implementation at release**, while remaining **completely separate for now** so the old Jarvis and its active work are preserved untouched.

### Requirement 1 — Model Choice (Stated)
- Investigate feasible model options for Jarvis 2 from:
  - a **machine-connected plan** (already connected on the user's machine),
  - **OpenAI API**,
  - **OpenRouter**,
  - **Claude Code**, and
  - **free / local models**.
- Do not assume compatibility; verify capability, terms, billing, and gaps.

### Requirement 2 — Voice Parsing Model (Stated — Exact Wording Preserved)
- The user wants the model that **“parses the voice”** to be **replaceable**, with a couple of choices such as **Parakeet** or other models **“to parse the text.”**
- The user finds Skydive very fast, does not know its model, and mentioned **GPT Live 1.2** only as a **guess** (not an established fact).
- *(Note: Clarification of the speech-to-text vs. text-processing boundary is placed in Section 5 as an agent **Interpretation**, not as the user's words.)*

### Additional Stated User Requirements & Emphases (Stated)
- **Replaceable Output Voice:** The user wants a **replaceable output voice** (spoken reply voice). The default scope (built-in macOS voice vs. local neural voice vs. cloud voice vs. shared Persi voice setting) is an **open question** (reversible default chosen for local build: macOS built-in voice by default, with clean replaceable provider slots for local neural and cloud TTS).
- **Speed & Ultra-Fast Subscription Mode:** The user wants Jarvis 2 to be **really quick**, especially with an **ultra-fast subscription mode**. Provider support must be investigated, not assumed.
- **Seamless Mac Operation:** The user emphasizes seamless Mac operation:
  - **opening applications**,
  - **quickly understanding visual layouts**, and
  - **learning unfamiliar programs from screenshots**.
- **Platform Order:** Focus on **Mac first**, then **Windows**, then **Linux**.
- **Target Machines & Eventual Installation Suggestion:** Any of the user's machines may be used; the user suggests **M3** for eventual installation and full configuration. *(Recorded strictly as a preference for a later phase. Nothing is installed or configured on M3 or any other machine now.)*
- **User Hypothesis (Speculation, Not Established Mechanism):** The user speculates that Skydive's system prompts help its speed and integration. *(Recorded strictly as a hypothesis, not an established internal mechanism.)*

### Authorization Status (Updated December 26, 2026)
- The user has supplied the three improvements (replaceable output voice, speed / ultra-fast subscription mode, seamless Mac operation) and authorized the **full separate from-scratch local implementation and verification** of Jarvis 2 in an isolated worktree.
- Unproven provider capabilities and Skydive internals remain explicitly marked **[Unknown]** and reported as gaps rather than invented.
- Remaining open details (`OQ-02` through `OQ-06`) use reversible defaults documented in Section 6 so the modular architecture stays cleanly swappable without locking the user in.

---

## 2. Scope Boundaries & Non-Negotiable Constraints

- **In Scope (Authorized Local Build Phase):** Read-only discovery, this canonical requirements and architecture plan, and the separate from-scratch local Jarvis 2 implementation + offline/unit/typecheck/knip/Swift verification in an isolated worktree (Mac first, Windows next, Linux after).
- **Out of Scope / Still Held:** Pushing, publishing, deploying, sending external messages, downloading/installing new software or model weights (e.g., sherpa-onnx/Parakeet weights or local TTS weights), modifying credentials/security/persistent access/system settings (including triggering macOS TCC permission prompts), installing or configuring on M3, using the shared M5 display, packaging release binaries, or modifying old Persi Jarvis (`liveAgent`).
- **Research Ethics / Clean-Room Limit:** Publicly observable behavior and official documentation only. **No binary analysis, bundle inspection, network traffic inspection, or security/authentication-path analysis of Skydive.** Any earlier internal project report derived from binary inspection (for example, `2026-12-15-skydive-mac-voice-rea-reachy`) is **excluded** and NOT carried into Jarvis 2 requirements.

---

## 3. Read-Only Discovery Evidence

Every claim below is labeled with its provenance:
- **[Documented]** = verified from current official public documentation or public announcement.
- **[Seen in code/reports]** = verified from Persi `origin/main` code, SpecWeave increments, or recorded project measurements.
- **[Unknown]** = not verified from public documentation or accessible project sources.

### 3.1 Skydive Publicly Observable Behavior & Model Identity

| Aspect | Finding | Provenance & Source |
|---|---|---|
| **Underlying model** | Skydive is a ChatGPT desktop app feature (macOS 26+ launched Dec 14, 2026; Windows Dec 18, 2026) powered by **GPT-6.1 Terra** with no user-facing model switcher. | **[Documented]** `openai.com/index/meet-skydive/`, `deploymentsafety.openai.com/gpt-6-1-terra/skydive` |
| **User guess: GPT Live 1.2** | Recorded strictly as the user's guess. Public OpenAI docs identify `gpt-live-1.2` (released Dec 18, 2026) as a separate full-duplex voice/video API model (`POST /v1/live/sessions`) that delegates tool execution, whereas Skydive's system card addendum names `GPT-6.1 Terra`. | **[Documented]** `developers.openai.com/api/docs/models/gpt-live-1.2`, `deploymentsafety.openai.com/gpt-6-1-terra/skydive` |
| **Separate voice/STT sub-model inside Skydive** | Whether Skydive uses a separate internal ASR/TTS component or native audio tokens inside GPT-6.1 Terra is not publicly broken down in official docs. | **[Unknown]** |
| **Multimodal input & speed** | Continuous desktop video feed + continuous mic audio stream instead of turn-by-turn screenshot loops. OpenAI reports 17x faster (Default) and 26x faster (Fastest on Pro 500, up to ~300 clicks/min) vs. prior screenshot computer use; OSWorld 2.1 average ~2 min vs. ~11 min. | **[Documented]** `openai.com/index/meet-skydive/`, `learn.chatgpt.com/docs/features/skydive` |
| **User-visible controls & shortcuts** | Global launch `Control + Space` (customizable), toggle voice/typing `Command + D`, halt via `Stop` button, `Escape` twice within 1 s, or moving the mouse (user input takes priority). | **[Documented]** `learn.chatgpt.com/docs/features/skydive`, `help.openai.com/articles/20001745` |
| **Visual guidance & Mac control** | Draws overlays directly on screen (circle buttons, point to controls, annotate text) or acts directly across macOS apps with its own cursor (click, scroll, type) while accepting mid-task voice/text steering. | **[Documented]** `openai.com/index/meet-skydive/`, `learn.chatgpt.com/docs/features/skydive` |
| **Speed & customization settings** | Model Speed (`Default` vs. `Fastest` on Pro 500); Action/Mouse Speed (`Deliberate`, `Balanced`, `Fast`); Custom Instructions; dedicated Memory + reset; `Keep focus in Skydive` toggle. | **[Documented]** `learn.chatgpt.com/docs/features/skydive` |
| **Safety pauses & privacy** | Two-tier safety monitor; pauses for user review before high-impact actions (sending messages, deleting files). OpenAI states raw video/audio streams are not retained or used for training; flagged logs may be retained. | **[Documented]** `deploymentsafety.openai.com/gpt-6-1-terra/skydive`, `help.openai.com/articles/20001745` |
| **System prompt role in speed** | User hypothesis that Skydive's system prompts aid speed and Mac integration. Skydive's internal prompts are not public. | **[Unknown — User Hypothesis]** |

### 3.2 Existing Persi Jarvis (`liveAgent`) Baseline, Active Work & Conflicts

Verified from `repositories/anton-abyzov/specwithcode` (`origin/main`) and `.specweave/increments/`:

- **Current Architecture (`liveAgent`):** **[Seen in code/reports]**
  - **Native Mac helper (`native/live-control/*.swift`):** Screen capture (`LiveCapture.swift` / `LiveCaptureStreams.swift`), Accessibility tree (`LiveElements.swift`, `LiveAccess.swift`), input injection (`LiveInput.swift`), overlays/companion/HUD/top bar (`LiveOverlay.swift`, `LiveCompanion.swift`, `LiveHUD.swift`, `LivePanel.swift`, `LiveTextWindow.swift`), speech capture (`LiveSpeech.swift`, `LiveLocalSpeech.swift`, `LiveCloudSpeech.swift`), takeover detection (`LiveTakeover.swift`).
  - **Desktop loop (`apps/desktop/src/liveAgent/`):** Turn orchestration (`liveAgentLoop.ts`), session & mic lifecycle (`LiveAgentSession.ts`), helper pipe (`LiveAgentPipe.ts`), local help/preferences (`jarvisPreferences.ts`), IPC (`liveAgentIpc.ts`).
  - **Server routes & config (`apps/server/src/liveAgent/`):** Isolated config & dual-slot secret store (`LiveAgentConfig.ts`), ChatGPT-plan Codex planner & voice (`LiveAgentCodexVoice.ts`, `planStatus.ts`), direct Anthropic Messages adapter (increment `1942`), OpenAI-compatible/OpenRouter/Ollama adapter (`modelRoutes.ts`), GPT-Live voice (`LiveAgentVoice.ts`, `LiveAgentVoiceGuard.ts`, increments `1953`/`2023`), spend cap (`LiveAgentSpend.ts`), speech model downloader (`apps/server/src/speechModel/`, increment `2028`), ElevenLabs TTS in Persi voice bridge (`apps/server/src/voice/VoiceSpeech.ts`, increment `1707`).
  - **Shared contracts (`packages/shared/src/liveAgent/`):** Safety rules (`safetyRules.ts`), protocol (`protocol.ts`), command parsing (`commandLines.ts`), instant local commands (`instantCommands.ts`), grounded Persi help (`jarvisAssistant.ts`, increment `1964`), voice intent (`voiceIntent.ts`), progress budgets (`progress.ts`).
- **Recently Landed / Moving Work on Old Jarvis:** **[Seen in code/reports]**
  - `2021` (Skydive parity): single open planner turn per request, deterministic harmless-step safety rules, 60-turn / 15-min progress budget, stronger-model mid-task advice, top-bar unification (`c14bbed90`, `b3ddde715`, `b3804c56b`, `70c26dfc6`).
  - `2066` (Instant look / busy Mac): switched from per-look ScreenCaptureKit stream starts (1.9–8.1 s timeouts) to repeated screenshots feeding `ScreenshotFeed`, fixed 100% plan reading false blocks, partial-speech cancel bugs, per-minute rate-limit fallback, folded settings (`c14bbed90`).
  - `2028` (Parakeet local speech on Mac): published immutable model files in `anton-abyzov/persi-models`, NVIDIA Parakeet TDT 0.6B v3 int8 via `sherpa-onnx` (3.21% WER vs. Apple 12.17% WER on 75 real clips; 1.2–1.35 GB RAM on Apple Silicon), device-aware recommendation (`2c5a70657`, `15ce5f31a`).
  - `2060` (Fewer Full-access/Jarvis confirmation prompts, `bda93b8ac`), `1964` (Unified Ask Persi into Persi Jarvis, `c259f0110`), `1955` (M3 test fixes), `1954` (Windows flag-off scaffold).
- **Unverified Active Threads & Machine-Local Reports (Explicit Gaps):** **[Unknown]**
  - Two active threads referenced in discovery (`"Persi Jarvis Skydive-level speed"` and `"Persi Jarvis patched build check"`) could **not** be read from this thread due to cross-machine grant isolation (`outside_grant_scope` when called with their respective machine targets). Their uncommitted or live runtime state beyond `origin/main` (`c14bbed90`) is **unknown**.
  - Increment `reports/` directories are ignored by Git and are absent in this checkout for `1942`, `1953`, `2021`, `2028`, and `2066`; those reports may exist on the originating machine rather than being absent, so any numbers inside them beyond what is quoted in `spec.md` and project memory could not be re-verified here.
- **Collision Points if Not Isolated:**
  - Global hotkey (`Control + Space` / talk shortcut), macOS Screen Recording / Accessibility / Microphone grants, `LiveAgentConfig` file & secret slots, native helper process (`live-control`), top-bar overlay window, and Settings > Persi Jarvis UI.

---

## 4. Feasibility Analysis

### 4.1 Requirement 1 — Model Choice & Ultra-Fast Subscription Feasibility

| Option | Live Voice | Screen Images (Vision) | Tool Calls / Actions | Latency & Ultra-Fast Feasibility | Terms & Billing | Status / Unproven |
|---|---|---|---|---|---|---|
| **Machine-connected ChatGPT / Codex plan (incl. Pro 500 Ultra Fast)** | Partial: Codex CLI `0.177.3` WebRTC route heard audio in tests, **could not reliably speak Persi's lines**, undocumented for third-party apps **[Seen in code/reports]** (`1953`, `2023`). Official ChatGPT token-sharing docs state audio/transcription APIs are not supported **[Documented]**. | Yes, via Codex/ChatGPT plan planner (`GPT-6.2 Sol`, `GPT-6.1 Terra`, `GPT-6.3 Astra`) **[Seen in code/reports]** (`2021`, `2066`). | Yes, via open-turn command/tool protocol **[Seen in code/reports]** (`2021`). | Single open turn dropped 12-step local bench from ~21 s to ~5 s **[Seen in code/reports]** (`2021`). Per-minute rate limits hit `GPT-6.1 Terra` after ~5 quick steps/min vs. ~20 on `GPT-6.2 Sol` (`2066`). **Skydive's native continuous video-stream engine (`Fastest`) has no public third-party API** **[Documented / Seen in code/reports]**. Whether Pro 500 `Fast` / `Ultra Fast` mode via Codex matches Skydive speed on real visual tasks is **unproven** **[Unknown]**. | User's existing ChatGPT subscription ($20–$500/mo); shared weekly pool; no per-token API spend when isolated from `OPENAI_API_KEY` **[Seen in code/reports]**. | Unproven: sustained Ultra Fast throughput on real Mac vision loops; Codex voice reliability beyond `0.177.3`; OpenAI ToS boundaries on third-party desktop streaming via Codex **[Unknown]**. |
| **OpenAI API (Responses / Vision + GPT-Live / Realtime)** | Yes: `gpt-live-1.2` (full-duplex audio+video WebRTC/WS, 40 voices, delegates tools), `gpt-realtime-2.1` / `mini` (audio+image+tools), `gpt-live-transcribe` (STT only) **[Documented]**. | Yes: `gpt-6.1-terra`, `gpt-6.3-astra`, `gpt-live-1.2` (live WebRTC video), `gpt-realtime-2.1` (images) **[Documented]**. | Yes on Responses & Realtime; `gpt-live-1.2` **cannot execute tools directly** (delegates to backend) **[Documented]**. | Low-latency WebRTC / streaming; `gpt-live-1.2` + `gpt-6.1-terra` or `gpt-realtime-2.1-mini` are strong API candidates. Earlier local test showed `gpt-live` transcript settle ~900 ms–1.6 s and first reply ~1.9–2.0 s **[Seen in code/reports]** (`1953`). | User pays OpenAI API separately from ChatGPT plan: `gpt-live-1.2` $0.05/min audio, $0.07/min audio+video, $0.02/min standby; `gpt-live-transcribe` $0.017/min; `gpt-realtime-2.1-mini` $10/$20 per 1M audio tokens + backend model tokens **[Documented]**. | Unproven: `gpt-live-1.2` live screen-video WebRTC track paired with Mac computer-use delegation end-to-end latency and cost **[Unknown]**. |
| **OpenRouter** | **Unknown / Limited**: Earlier project check (`1953`) noted alpha/gated live voice with no clear advantage over direct OpenAI; standard OpenRouter is HTTP/SSE chat completions **[Seen in code/reports + Unknown]**. | Yes, for vision-capable models (Claude, GPT, Gemini, Qwen-VL, etc.) via `openai-compatible` route **[Seen in code/reports]** (`modelRoutes.ts`). | Yes, model-dependent **[Seen in code/reports]**. | Variable: adds gateway hop, though OpenRouter supports provider routing/fast inference backends (exact current latency & fast-provider routing SLAs not re-verified in this pass) **[Unknown]**. | User pays OpenRouter API key per token (plus `:free` rate-limited models where offered) **[Seen in code/reports + Unknown]**. | Unproven: click/coordinate accuracy per routed model, audio input/output support, and `:free` tier rate limits under multi-step Mac loops **[Unknown]**. |
| **Claude Code / Anthropic** | No native real-time voice/audio streaming in Messages API or Claude Code CLI **[Seen in code/reports + Unknown]**. | Direct Anthropic Messages API supports screenshots/vision (`claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5`, etc.) **[Seen in code/reports]** (`1942`, `modelRoutes.ts`). | Yes (native tool use & computer-use schema on API; Claude Code CLI has agentic loop overhead) **[Seen in code/reports]**. | Direct API `Haiku`/`Sonnet` streaming is fast per turn; **Claude Code CLI** adds process/session startup latency and is not designed as a sub-second continuous UI loop **[Seen in code/reports + Unknown]**. | **Critical ToS constraint:** Increment `1942` documented that Anthropic restricts routing third-party desktop screenshot/product requests through consumer Claude / Claude Code subscription credentials; direct Anthropic use requires a **user-supplied Anthropic API key** (per-token billing) **[Seen in code/reports]** (`1942` D-02). | Unproven: current Anthropic terms for using Claude Code CLI directly as a local Mac agent backend without tunneling credentials; latency of `claude-haiku-5-5` vs. `GPT-6.2 Sol` on visual UI tasks **[Unknown]**. |
| **Other Machine-Connected Plans (Copilot, Antigravity / Google)** | **Unknown** for live voice; Gemini Live exists on Google API (per-token billed — disallowed for workers/reviews per project rule unless user explicitly approves) **[Seen in code/reports + Unknown]**. | Vision support depends on provider/model endpoint **[Unknown]**. | Tool calling supported on chat/agent endpoints; not yet tested for Jarvis real-time screen loops **[Unknown]**. | Latency and rate limits for rapid screenshot loops are **unverified** **[Unknown]**. | Existing user subscription if permitted by provider ToS; must verify whether desktop screenshot automation is allowed **[Unknown]**. | Unproven: provider ToS, vision screenshot support, and rate limits for interactive Mac control **[Unknown]**. |
| **Free / Local Models (Apple Silicon Mac)** | Local STT works well (Apple Speech, NVIDIA Parakeet TDT 0.6B v3 int8 via `sherpa-onnx`, Whisper/MLX); local TTS works (`AVSpeechSynthesizer`, local neural TTS) **[Seen in code/reports]**. | Local VLMs (e.g., Ollama / MLX vision models via `openai-compatible` localhost) can read images **[Seen in code/reports]** (`modelRoutes.ts`). | Model-dependent; smaller local VLMs often struggle with dense unfamiliar UI coordinate grounding **[Unknown]**. | STT is fast (~0.5 s final on Apple/Parakeet), zero network hop; local VLM time-to-first-action on high-res screenshots on 16–64 GB Apple Silicon is **unmeasured** **[Unknown]**. | $0 marginal cost; runs on user's Mac hardware (Parakeet takes ~1.2–1.35 GB RAM; local VLM requires additional unified memory) **[Seen in code/reports + Unknown]**. | Unproven: local VLM accuracy and speed on unfamiliar Mac apps, and RAM contention when running local STT + local VLM + local TTS simultaneously **[Unknown]**. |

### 4.2 Requirement 2 — Voice Parsing (“parses the voice”) & Output Voice Facts

**What Old Jarvis Uses Today [Seen in code/reports]:**
1. **Apple On-Device Speech Recognition (`SFSpeechRecognizer`)**: Default on Mac; free; median final transcript ~548 ms (n=29), 12.17% WER on 75 real-speech clips (`1953`, `2028`).
2. **NVIDIA Parakeet TDT 0.6B v3 int8 (`sherpa-onnx`)**: Local download hosted on `anton-abyzov/persi-models` (`2028`); free; 3.21% WER on 75 real-speech clips; 1.2–1.35 GB RAM on Apple Silicon; similar speed to Apple on short commands.
3. **OpenAI `gpt-live-transcribe`**: Cloud streaming STT ($0.017/min on OpenAI API key, not ChatGPT plan); p50 ~0.61 s final (`1953`, `1956`).
4. **OpenAI `gpt-live-1.2` / `1.1` (Route A API key) & ChatGPT-plan Codex Voice (Route B)**: Full-duplex voice layer (`1953`, `2023`); Route A costs $0.05/min active / $0.02/min standby; Route B hears on ChatGPT plan (Codex `0.177.3`) but failed to speak Persi's released lines reliably.
5. **Spoken Output Today:** Old Jarvis speaks via macOS `AVSpeechSynthesizer` (or GPT-Live audio on Route A). Separately, Persi's phone/desktop voice bridge already has an ElevenLabs TTS adapter (`apps/server/src/voice/VoiceSpeech.ts`, `1707`).

**Candidate Replaceable Engines (All Wired via Interfaces; Unverified Engines Marked `unknown`):**
- **Speech-to-Text (STT) Candidates:** Apple On-Device Speech, NVIDIA Parakeet TDT v3 (local), Whisper / MLX Whisper (local, **[Unknown]** latency vs. Parakeet in Jarvis), OpenAI `gpt-live-transcribe` (API), Deepgram / AssemblyAI / Groq Whisper (**[Unknown]** — not yet benchmarked).
- **Output Voice (TTS) Candidates:** macOS `AVSpeechSynthesizer` (free, instant, robotic — reversible default), local neural TTS (e.g., Kokoro / Piper — **[Unknown]** footprint & streaming latency on Mac), ElevenLabs streaming (existing Persi key/integration contract), OpenAI TTS / `gpt-live-1.2` voices (40 API voices, $0.05/min session or TTS API), Cartesia Sonic (**[Unknown]**).

---

## 5. Proposed Architecture & How Jarvis 2 Works

> **Boundary Clarification — Agent Interpretation (Not the User's Words):**
> The user asked for the model that **“parses the voice”** to be replaceable, citing **Parakeet** or other models **“to parse the text.”**
> In this design, we implement **two distinct, independently swappable stages** (with an optional unified speech-to-speech bypass when a native live-audio model is chosen):
> 1. **Stage A — Speech-to-Text (ASR / Voice Intake):** Turns microphone audio into streaming partial and final transcripts (e.g., NVIDIA Parakeet, Apple Speech, Whisper, or cloud streaming STT).
> 2. **Stage B — Text & Visual Planning (LLM / VLM Brain + Optional Fast Text/Intent Router):** Takes the parsed text transcript + screen context (fast screenshot + macOS Accessibility tree + app state) to understand intent, interpret unfamiliar visual layouts, and emit structured Mac actions and reply text.
> *(Reversible default for `OQ-02`: Slot 2 runs deterministic 0 ms instant commands + optional swappable fast text-intent parser before invoking Slot 3's vision planner.)*

### 5.1 Proposed Modular Architecture (Visual)

```mermaid
flowchart TB
    subgraph User["User Surface (Isolated Jarvis 2 Entry)"]
        HK["Jarvis 2 Hotkey / Top Bar<br/>(Separate from Old Jarvis)"]
        MIC["Continuous Mic Audio<br/>(Half-duplex / Echo-safe)"]
        TXT["Typed Input + Mid-Task Steer"]
    end

    subgraph Slot1["Slot 1: Replaceable Voice Input ('parses the voice' — Interpretation: ASR)"]
        ASR_IF["SpeechInputProvider Interface"]
        ASR_PK["Local: NVIDIA Parakeet v3"]
        ASR_AP["Local: Apple Speech"]
        ASR_CL["Cloud: OpenAI Transcribe / Whisper / etc.<br/>[Assumption: API key or verified plan]"]
        ASR_IF --- ASR_PK
        ASR_IF --- ASR_AP
        ASR_IF --- ASR_CL
    end

    subgraph Slot2["Slot 2: Optional Text Normalization / Fast Intent Layer ('to parse the text' — OQ-02)"]
        NORM["Deterministic Instant Commands<br/>(Open app, Stop, Esc, Local Persi help)<br/>+ Optional Fast Text/Intent Model"]
    end

    subgraph Vision["Seamless Mac Perception Layer"]
        CAP["Fast Screenshot Feed<br/>(Single-shot capture, no slow SCK stream start)"]
        AX["macOS Accessibility (AX) Tree<br/>+ Frontmost App / Window Bounds"]
        UILEARN["Unfamiliar App Layout Cache<br/>(Visual layout summary + element grounding)<br/>[Assumption: ephemeral per session]"]
    end

    subgraph Slot3["Slot 3: Replaceable Planner / Brain (Model Choice — Req 1)"]
        ROUTER["ModelRouter & Mode Selector<br/>(Ultra-Fast Subscription / API / OpenRouter / Local)"]
        M_SUB["Machine-Connected Plan<br/>(e.g. ChatGPT/Codex Fast — ToS/Speed TBD)"]
        M_OAI["OpenAI API<br/>(Responses / Vision / GPT-Live)"]
        M_OR["OpenRouter / Anthropic API<br/>(No consumer Claude tunneling)"]
        M_LOC["Free / Local VLM<br/>(MLX / Ollama — accuracy TBD)"]
        M_ESC["Stronger Model Escalation<br/>(On-demand advice for hard tasks)"]
        ROUTER --- M_SUB
        ROUTER --- M_OAI
        ROUTER --- M_OR
        ROUTER --- M_LOC
        ROUTER -.-> M_ESC
    end

    subgraph Guard["Deterministic Safety & Control Plane"]
        RULES["Step Classifier<br/>(Harmless -> Immediate | Ambiguous -> Check | Irreversible -> Physical Click)"]
        STOP["Hardware Priority Stop<br/>(Esc-Esc / Mouse Move / Stop Button)"]
    end

    subgraph MacExec["Native Mac Executor & Visual Overlays"]
        EXEC["App Launcher + AX Action + CGEvent Click/Type"]
        OVL["On-Screen Overlays<br/>(Point, Circle, Annotate, Live Status Pill)"]
    end

    subgraph Slot4["Slot 4: Replaceable Output Voice (TTS — Scope OQ-03)"]
        TTS_IF["VoiceOutputProvider Interface"]
        TTS_MAC["macOS AVSpeechSynthesizer"]
        TTS_LOC["Local Neural TTS (Kokoro / Piper) [Unverified]"]
        TTS_CLD["Cloud TTS (ElevenLabs / OpenAI Voices)"]
        TTS_IF --- TTS_MAC
        TTS_IF --- TTS_LOC
        TTS_IF --- TTS_CLD
    end

    HK --> MIC
    HK --> TXT
    MIC --> ASR_IF
    ASR_IF -->|"Partial & Final Text"| NORM
    TXT --> NORM
    NORM -->|"Instant Action (0 ms LLM)"| RULES
    NORM -->|"Needs Screen / Reasoning"| ROUTER
    CAP --> UILEARN
    AX --> UILEARN
    UILEARN -->|"Compressed Image + AX + Layout Context"| ROUTER
    ROUTER -->|"Structured Action Steps + Reply Text"| RULES
    RULES --> EXEC
    RULES --> OVL
    STOP -.->|"Immediate Halt"| EXEC
    STOP -.->|"Abort Turn"| ROUTER
    EXEC -->|"Action Receipt + Fresh Look"| CAP
    ROUTER -->|"Released Short Reply"| TTS_IF
    TTS_IF -->|"Spoken Output (Mutes Mic if Half-Duplex)"| User
```

### 5.2 How a Jarvis 2 Turn Works End-to-End (Visual)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Bar as Jarvis 2 Top Bar & Mic
    participant ASR as Slot 1: Voice Input (e.g. Parakeet)
    participant Fast as Instant Router / Mac Context
    participant Brain as Slot 3: Chosen Planner Model
    participant Gate as Safety Gate & Native Executor
    participant TTS as Slot 4: Output Voice

    User->>Bar: Speaks or types ("Open Blender and add a cube")
    Bar->>ASR: Streams PCM audio
    ASR-->>Fast: Streaming partial -> Final transcript

    alt Instant Mac Command (e.g. "Stop", "Open Notes", simple launch)
        Fast->>Gate: Direct OS launch / stop (no model wait)
        Gate-->>User: App opens + visual confirmation
    else Visual / Unfamiliar App Task
        par Parallel Context Capture
            Fast->>Fast: Capture fast screenshot + AX element tree
        and Open Persistent Model Turn
            Fast->>Brain: Send goal + screenshot + AX + Mac system prompt
        end

        loop Until Done or User Stops (Esc-Esc / Mouse Move)
            Brain-->>Gate: Action batch (open app / click / type / annotate) + brief status
            alt Harmless Step
                Gate->>Gate: Execute immediately (no extra risk LLM call)
                Gate->>Fast: Verify effect + capture updated screenshot/AX
                Fast->>Brain: Stream result & new visual state in same open turn
            else Irreversible Step (Send / Pay / Delete / Auth)
                Gate-->>User: Pause & show physical Approve click card
                User->>Gate: Physical click (never voice-only)
            end
        end
    end

    Brain-->>TTS: Released concise reply text
    TTS-->>User: Speaks in chosen replaceable output voice
    Note over User,TTS: Mic stays live for follow-up steering until user stops it
```

### 5.3 Seamless Mac Operation Design (User Emphasis)
To address the user's emphasis on **opening applications, quickly understanding visual layouts, and learning unfamiliar programs from screenshots**:
1. **Fast App Launch & Focus:** Resolve installed macOS apps via LaunchServices / Spotlight metadata + `NSWorkspace` without waiting for a vision model round-trip; handle full-screen Space switches cleanly (learning from increment `2066`).
2. **Hybrid Visual + Accessibility Perception:** Pair fast single-shot screenshots (avoiding ScreenCaptureKit cold-stream delays seen in `2066`) with compact macOS Accessibility (`AXUIElement`) bounding boxes. When an unfamiliar app exposes sparse or custom-rendered UI (e.g., Blender, Unreal Engine, GarageBand, web canvases), fall back seamlessly to coordinate-grounded screenshot vision.
3. **Unfamiliar Program Layout Understanding:** On first look at an unfamiliar app window, run a structured layout-orientation pass (identifying menus, toolbars, canvas, inspector panels, and modal dialogs) cached ephemerally for the session so follow-up steps do not re-discover the UI from scratch.
4. **Prompting & Latency Discipline (Testing User's Prompt Hypothesis):** Keep compact, app-aware system prompts with stable prefixes to maximize prompt caching, batched multi-step tool calls, and explicit action-verification loops. Measure whether prompt structure alone closes the speed gap or whether continuous streaming / model speed dominates.

### 5.4 Separation from Old Jarvis (`liveAgent`)

| Boundary | Old Jarvis (Preserved Untouched) | Jarvis 2 (Separate From-Scratch Build) |
|---|---|---|
| **Code namespaces** | `packages/shared/src/liveAgent`, `apps/desktop/src/liveAgent`, `apps/server/src/liveAgent`, `native/live-control` | Separate `jarvis2` modules (`packages/shared/src/jarvis2`, `apps/desktop/src/jarvis2`, `apps/server/src/jarvis2`, `native/jarvis2-control`) |
| **Settings & consent** | Existing `LiveAgentConfig` file & secret slots | Dedicated `jarvis2-config.json` & separate `jarvis2:*` secret-store keys; changing Jarvis 2 never mutates old Jarvis config or consent |
| **Shortcuts & UI** | Existing `Settings > Persi Jarvis` and existing hotkey | Flag-gated (`JARVIS_2_ENABLED=1`) separate entry and mutual-exclusion lock; off by default so old Jarvis is completely undisturbed |
| **Data & logs** | Existing `liveAgent` logs and utterance traces | Separate `jarvis2/` telemetry, benchmark logs, and ephemeral session layout cache |
| **Feature flag** | Default active today | Behind explicit `JARVIS_2_ENABLED` flag during local build and alpha |

### 5.5 Reuse vs. Rebuild Assessment (From-Scratch Requirement)

Because the user requested a **from-scratch** Jarvis 2, the core architecture, turn loop, provider abstraction, voice pipeline, Mac perception loop, and native macOS Swift helper are **built cleanly from scratch** with zero imports from `liveAgent`:

| Component | Decision | Rationale |
|---|---|---|
| **Turn loop, state machine, model router, voice/TTS pipeline, layout cache** | **Build from scratch** | Clean modular slots for ASR, Text/Intent, Planner, and TTS are the core reason for Jarvis 2. |
| **Deterministic safety rules & physical-click approval contract** | **Clean from-scratch implementation of proven invariants** | Preserves non-negotiable guardrails (send/pay/delete/auth physical click, never silent paid fallback, explicit recipient consent) without coupling to `liveAgent`. |
| **Local speech model weights (Parakeet) & local neural TTS** | **Provider interface & local-path detector only (no downloads)** | Downloading sherpa-onnx or model weights is held during this local build; engines report `not_installed` cleanly until approved. |
| **Native Swift macOS helper (`native/jarvis2-control`)** | **Clean-room Swift target from scratch** | Keeps old `native/live-control` untouched; compiles offline with `xcrun swiftc` and self-tests pure logic with zero TCC prompts or window creation. |

### 5.6 Parity Verification, Release Switch-Over & Rollback Plan

- **Behavior Parity Verification:** Repeatable benchmark harness covering: (1) everyday Mac tasks (app launch, Finder, Safari/Chrome, Notes, Calculator, Keynote/Numbers, web forms), (2) unfamiliar visual-layout apps (e.g., Blender, GarageBand, audio/video/design tools), (3) mid-task voice steering & `Esc-Esc` / mouse-move interruption, (4) latency stages (end-of-speech -> ASR final -> screenshot/AX -> first action -> spoken reply), and (5) safety gate regression suite (zero skipped approvals on irreversible steps). Never claim Skydive parity without paired measured timings.
- **Staged Switch-Over at Release (Future — Held Until Approved):**
  1. **Phase 1 (Dark / Parallel):** Jarvis 2 runs behind `JARVIS_2_ENABLED`; old Jarvis remains default.
  2. **Phase 2 (Measured Beta):** Opt-in users run Jarvis 2; parity benchmarks and crash/error rates are verified against old Jarvis.
  3. **Phase 3 (Default Flip):** New setups default to Jarvis 2, keeping old Jarvis as a 1-click fallback toggle.
  4. **Phase 4 (Retirement):** After stable verification, retire old `liveAgent`.
- **Instant Rollback:** Disabling `JARVIS_2_ENABLED` immediately stops Jarvis 2 and restores old Jarvis using its untouched `LiveAgentConfig`.

---

## 6. Risks, Decisions & Open Questions

### Key Risks
1. **Subscription Ultra-Fast Gap:** Skydive's native 17x–26x video-stream speed uses OpenAI's private ChatGPT desktop backend (`GPT-6.1 Terra`), which has no supported third-party API. Sustained Ultra Fast throughput via Codex on real visual loops remains `[Unknown]`.
2. **Provider Terms & Auth Compliance:** Consumer Anthropic/Claude Code subscription tunneling is restricted; Jarvis 2 refuses consumer Claude tunneling and requires an explicit Anthropic API key for Anthropic Messages routes.
3. **Local Hardware Contention:** Running Parakeet (~1.3 GB RAM) + a local VLM + local neural TTS simultaneously on 16 GB Macs is unmeasured `[Unknown]`.
4. **Echo / Full-Duplex Feedback:** Continuous listening + replaceable output voice requires half-duplex mic muting during speech unless hardware AEC (`VoiceProcessingIO`) is active.
5. **Unpushed Increment Reservation:** Because pushing is held, increment `2069` is not reserved under `refs/specweave/` on origin.
6. **Unverified Active Work:** Active threads on M5 and m3 could not be read from m4; `jarvis2` stays strictly outside `liveAgent` to avoid any overlap.

### Reversible Defaults Chosen for Local Build
- **D-01 (`OQ-02`):** Implement both Slot 1 (`SpeechInputProvider` for `"parses the voice"`) and Slot 2 (deterministic 0 ms instant command + optional swappable `TextParserProvider` for `"to parse the text"`), feeding Slot 3 (`PlannerModelProvider`).
- **D-02 (`OQ-03`):** Default replaceable output voice (`VoiceOutputProvider`) to macOS `AVSpeechSynthesizer` (zero download, zero spend), with separate `jarvis2-config.json` settings and swappable adapters for local neural TTS (stubbed until weights approved), ElevenLabs, and OpenAI TTS.
- **D-03 (`OQ-04`):** Support machine-connected plan (`chatgpt-codex` default with `ultra-fast` requested mode marked `capability: "unknown"` until measured), OpenAI API, OpenRouter, Anthropic API (no consumer Claude subscription tunneling), and local OpenAI-compatible VLM (`ollama` / `mlx`), with strict zero silent paid fallback.
- **D-04 (`OQ-05`):** Include an optional `speechToSpeechBypass` mode contract (`openai-live-1.2`, API-key only, disabled by default) alongside the modular ASR -> Text -> Planner -> TTS pipeline.
- **D-05 (`OQ-06`):** Target macOS 14+ (Apple Silicon primary) first in `native/jarvis2-control`, with clean Windows and Linux platform adapter stubs reporting `planned_next` / `planned_after_windows` status.

### Remaining Open Questions (Non-Blocking for Local Modular Build)
- **OQ-02..OQ-06:** All defaults above are reversible config/adapter choices; user feedback can swap defaults without restructuring Jarvis 2.

---

## 7. Acceptance Criteria

### Phase 1 — Isolated Local Foundation (Contracts, Pure Logic, Storage, Flag-Gated Wiring, Native Scaffold)
- [x] AC-01: Complete separation from old Persi Jarvis (`liveAgent`): separate `jarvis2` namespaces (`packages/shared/src/jarvis2`, `apps/server/src/jarvis2`, `apps/desktop/src/jarvis2`, `native/jarvis2-control`), dedicated `jarvis2-config.json` and `jarvis2-*` secret slots (zero file I/O on startup when off), feature-flagged off by default (`JARVIS_2_ENABLED`), zero edits to and zero imports from `liveAgent`.
- [x] AC-02: Platform order (`Mac first`, then `Windows`, then `Linux`) encoded via explicit cross-platform adapter contracts (`macOS` JSONL client first, `Windows` next stub, `Linux` after stub).
- [x] AC-03: Replaceable provider registries, one each for planning, voice input and voice output. Planning: Replaceable planner model registry and offline router contract covering machine-connected plan (with ultra-fast mode capability explicitly reported as `unverified_unknown`), OpenAI API, OpenRouter, Anthropic API / Claude Code (blocking consumer Claude subscription tunneling), and free/local models, enforcing zero silent paid fallback and explicit consent on recipient changes. *(Live provider HTTP/WebRTC transports are Phase 2 `T-07`.)* Voice input: Replaceable voice parsing registry (`SpeechInputProvider`: Apple Speech, NVIDIA Parakeet local contract, Whisper local contract, OpenAI Transcribe cloud contract) and optional text-parsing / 0 ms instant Mac command router (`TextParserProvider` + deterministic instant commands). *(Live STT audio capture and weight downloads are Phase 2 `T-06`/`T-07`.)* Voice output: Replaceable output voice registry (`VoiceOutputProvider`: macOS built-in `AVSpeechSynthesizer` default, local neural TTS contract, ElevenLabs and OpenAI TTS contracts) with echo-safe half-duplex mic coordinator state machine and immediate barge-in/stop handling. *(Live TTS playback is Phase 2 `T-06`/`T-07`.)*
- [x] AC-06: Seamless Mac operation turn-loop state machine: 0 ms instant app open/stop routing, fast single-shot screenshot + AX perception contract, ephemeral unfamiliar-app visual layout orientation cache, open-turn batch execution, deterministic safety gate (harmless immediate, irreversible physical-click only), and hardware-priority stop (`Esc-Esc` / mouse move / Stop button). *(Live OS capture/input/IPC/hotkey wiring is Phase 2 `T-06`/`T-07`.)*
- [x] AC-07: Clean-room macOS Swift native helper scaffold (`native/jarvis2-control/`) implementing the Jarvis 2 JSONL protocol, fast filesystem app resolver, layout-region summarizer, takeover/stop state machine, and static voice-engine capability manifest, compiling cleanly with `xcrun swiftc` and passing offline pure-logic self-tests without triggering TCC prompts, windows, or input events. *(Live `SFSpeechRecognizer`, `AVSpeechSynthesizer`, `AXUIElement`, `CGEvent`, `NSWorkspace`, and ScreenCaptureKit calls are Phase 2 `T-06`.)*
- [x] AC-08: Local verification passes in the isolated worktree and shared verify copy (`specweave-studio checks copy` + `checks run`) for Jarvis 2 tests, `liveAgent` regression smoke tests, `typecheck-gate.sh` (0 new diagnostics), `vp lint` (0 errors), Knip jarvis2 filter (0 unused files/exports), and Swift compile + offline self-test, with all gaps/limitations explicitly reported.

### Phase 2 — Live OS Runtime, Provider Transports, UI & Benchmarks (Optional Mac Preview Authorized December 27, 2026)
- [x] AC-09: Live wiring, native and provider side. Native: Wire real macOS runtime APIs into `native/jarvis2-control/` (`SFSpeechRecognizer`, `AVSpeechSynthesizer`, `NSWorkspace`, `AXUIElement`, `CGEvent`, single-shot screenshot capture, and real `Esc-Esc` / mouse-move event taps) with explicit non-prompting TCC gating. Providers and app: Wire live planner/STT/TTS provider transports (Codex plan, OpenAI API, OpenRouter, Anthropic API, local Ollama/MLX, ElevenLabs/OpenAI TTS), Electron IPC/hotkey/Settings UI, packaging of `persi-jarvis2-control`, and a real cross-engine mutual-exclusion lock (`liveControlGate`) shared with `liveAgent` (with zero edits inside `liveAgent/` folders).
- [ ] AC-11: Complete Gate 3 measured Skydive comparison on M5, confirm OQ-02..OQ-06 defaults if desired, undraft PR #2123 for full GitHub CI, merge, and let the 6-hour scheduled release ship and verify install.

## Scope narrowed on December 29, 2026

Anton asked, through the board owner, to see which criteria can be omitted or accepted as they are. The Jarvis owner chose this one.

- Criteria merged, none dropped: AC-04 and AC-05 into AC-03, and AC-10 into AC-09. `specweave verify` refuses more than 8 criteria ("too-many-acs"), and SpecWeave documents no waiver. AC-03, AC-04 and AC-05 were three replaceable provider registries of one shape (planning, voice input, voice output); AC-09 and AC-10 were the native and provider halves of the live wiring. Every requirement keeps its words in the merged criterion, all were already met, and the tasks that covered them now name the merged criterion.
- Criterion accepted as it is, not verified: AC-11. What shipped: Jarvis 2 merged in pull request 2168 as `8f10b2a23f` on December 28, 2026 (it carries the work of pull request 2123, first opened as a draft, which stays open with its author), and released in v1.3.47 as the default Persi Jarvis on macOS, with classic Persi Jarvis kept as a rollback. M5 runs Persi 1.3.49. Five cross-family reviews ended in "ship" at the merged head, and all 41 required checks passed.
- Accepted limitation: the Gate 3 measured comparison with Skydive on M5 was never run, so no latency or task numbers compare Jarvis 2 with Skydive. OQ-02 to OQ-06 keep their defaulted answers. Nobody has run Jarvis 2 on a real screen in the installed app.
- Why it fits: the measurement sits beside the point of the increment, which was to build and ship Jarvis 2 apart from classic Persi Jarvis. Anton released it without the measurement ("don't wait for me, just release jarvis 2, replcaece current!!", December 28, 2026).
- Where it lives now: nowhere, dropped. A later comparison can open its own increment.

---

## 8. Tasks

> **Remaining Holds:** Merging PR #2123 to `main` and releasing remain held until Gate 3 (measured Skydive comparison on M5) and GitHub CI pass. Downloading model weights, new spend, changing credentials/system settings (including TCC prompts), M3 install, and using the shared M5 display without coordination remain held.

### T-01 Shared Jarvis 2 contracts, platform matrix, provider registries, safety gate, instant commands, and layout cache
- AC: AC-01, AC-02, AC-03, AC-06 | Files: [repositories/anton-abyzov/specwithcode/packages/shared/src/jarvis2/, repositories/anton-abyzov/specwithcode/packages/shared/package.json] | Test: [vp test run packages/shared/src/jarvis2/jarvis2.test.ts]

### T-02 Server Jarvis 2 isolated config store, model/voice/TTS routers, capability honesty, and flag-gated HTTP routes
- AC: AC-01, AC-03 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/jarvis2/, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts] | Test: [vp test run apps/server/src/jarvis2/jarvis2.test.ts]

### T-03 Desktop Jarvis 2 turn-loop engine, echo-safe voice/TTS coordinator, layout cache, helper pipe, and flag-gated Electron registration
- AC: AC-01, AC-02, AC-03, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/, repositories/anton-abyzov/specwithcode/apps/desktop/src/main.ts] | Test: [vp test run apps/desktop/src/jarvis2/jarvis2.test.ts]

### T-04 Clean-room macOS Swift native helper scaffold and offline pure-logic self-test
- AC: AC-01, AC-02, AC-06, AC-07 | Files: [repositories/anton-abyzov/specwithcode/native/jarvis2-control/] | Test: [bash native/jarvis2-control/check.sh]

### T-05 Local verification suite and report
- AC: AC-08 | Files: [.specweave/increments/2069-jarvis-2-requirements/reports/] | Test: [specweave-studio checks run -- vp test, vp lint, typecheck-gate.sh, knip, bash native/jarvis2-control/check.sh]

### T-06 Live macOS native runtime in jarvis2-control (SFSpeech, AVSpeech, AX, CGEvent, capture, takeover)
- AC: AC-09 | Files: [repositories/anton-abyzov/specwithcode/native/jarvis2-control/] | Test: [bash native/jarvis2-control/check.sh]

### T-07 Live provider transports, Electron IPC/hotkey/Settings UI, packaging, and shared liveControlGate mutual-exclusion lock
- AC: AC-09 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/jarvis2/, repositories/anton-abyzov/specwithcode/apps/desktop/src/jarvis2/, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/liveControlGate.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/main.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/ipc.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/Jarvis2PreviewCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/settings.jarvis.tsx, repositories/anton-abyzov/specwithcode/scripts/build-desktop-artifact.ts, repositories/anton-abyzov/specwithcode/scripts/lib/mac-live-control.ts] | Test: [vp test run packages/shared/src/jarvis2 apps/server/src/jarvis2 apps/desktop/src/jarvis2 apps/web/src/components/settings/Jarvis2PreviewCard.test.tsx scripts/build-desktop-artifact.test.ts]

### T-08 Real-Mac latency/parity benchmark, packaging, and PR/release once holds lift
- AC: AC-11 | Files: [.specweave/increments/2069-jarvis-2-requirements/reports/] | Test: [specweave verify 2069-jarvis-2-requirements]
