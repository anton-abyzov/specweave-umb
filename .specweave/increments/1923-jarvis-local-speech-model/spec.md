# Local speech model for Persi Jarvis on macOS

Related: 1884-live-voice-screen-agent (active, another lane; not edited here). Branch `jarvis-local-speech-model` in `repositories/anton-abyzov/specwithcode`.

## Problem

On macOS, Persi Jarvis turns speech into text only with Apple's recognizer. It needs the Speech Recognition grant and on-device Dictation assets, and there is no other choice. Anton asked for a non-Apple, fully local recognizer after the reference project's Parakeet download failed for him: its pinned revision was removed upstream, the host answered 404, and the app said "Check your connection and try again."

Evidence: `.specweave/reports/threads/2026-12-18-persi-jarvis-speech-models-freefall-d2e06d-6a7124.md`.

## Scope

In: a second recognizer behind a seam in the Jarvis helper (NVIDIA Parakeet TDT 0.6b v3 int8 through sherpa-onnx v2.0.4, linked statically), a model download the user starts with a click, error recovery, the choice in setup and settings, build staging and notices.

Out: a cloud voice, a hosted mirror of the model, a report to the reference project, Intel Macs, changes to endpointing or the utterance log, the cloud real-time speech option (1884 T-69, another lane).

## Acceptance Criteria

- [ ] AC-01: With the local model selected, the helper transcribes the command clips correctly through the `LIVE_SPEECH_FIXTURE` path, and all 8 noise clips give no final text, no act, no confirm and no stop.
- [ ] AC-02: With the local model selected, Jarvis neither asks for nor requires Speech Recognition access or Dictation assets. Microphone access is still required.
- [ ] AC-03: Stop is not weaker than with Apple: a spoken "Stop" reaches the desktop no later than Apple's on the same clips (M5), and partial text never shows a stop word that the audio so far does not contain as a finished word.
- [ ] AC-04: The download starts only on a click, through a guarded RPC refused without the scope. It checks free disk space, reports progress, can be cancelled and resumed, verifies SHA-256 per file before the model is usable, and stores files with private modes.
- [ ] AC-05: A file no longer published, a hash mismatch, a stalled download, a full disk and a model corrupted after install each show their own message. None says "check your connection" for a 404.
- [ ] AC-06: When the local model cannot run, Jarvis shows a note and uses Apple's recognizer from the next utterance, never a cloud service. When Apple's recognizer is not allowed either, it shows the specific error and typing still works.
- [ ] AC-07: Setup and settings show one "Speech to text" choice. The default keeps today's behaviour. The local row appears only when this Mac's helper can run it.
- [ ] AC-08: The release build stages the pinned, hash-checked library; `check.sh all` works on a machine without it; notices credit sherpa-onnx, ONNX Runtime and NVIDIA's model.

## Approach

1. **Seam** (`native/live-control/LiveAgentSpeech.swift`): `SpeechBackend`, `SpeechSegment`, `SpeechSegmentEvents`. Apple's recognizer moves behind it unchanged. Endpointing, `SpeechUtterances`, `onFinal` and the wire stay in the caller.
2. **Local engine** (`native/live-control/LiveLocalSpeech.swift`, compiled only with `-D LIVE_LOCAL_SPEECH`): converts tap audio to 16 kHz mono, decodes on its own queue (single flight, never the speech queue), and reports text through the seam.
   - Partial text: a decode every 300 ms. It reports the words two decodes in a row agree on, minus the last word, unless the audio ends in quiet, in which case the whole decode stands. Measured reason: raw 300 ms prefixes turn "Nobody…" into "No but" and "Stopwatch…" into "Stop.", and `stopPhrase` acts on any partial and latches.
   - Long speech: audio is committed in chunks at a quiet point once about 5 s is uncommitted. Measured reason: one decode of 20 s takes 1.1 to 1.8 s on M5 and the caller cancels a final later than 2 s.
   - Final: one decode after end of audio, or the last decode when only quiet followed it.
3. **Wire**: optional `speechBackend` and `speechModel` (folder) on `hello`, because the voice check, capabilities and the permission snapshot run before `start`. Capability `localSpeech` when the helper is built with the engine. Event `speechFallback {from, reason}`.
4. **Permissions**: in local mode the helper reports `speech: notRequired`; every "granted" test for voice becomes "met".
5. **Config**: optional `speechBackend` string in `packages/shared/src/liveAgent/protocol.ts`, read only through `speechBackendOf` (unknown reads as `apple`). Not in the display group: a change ends the session, as `speak` does.
6. **Download**: Hugging Face `csukuangfj/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8` at revision `47ae16ffe8296c615b38407145d645adf5f9e8c0`, four files, each with its own pinned SHA-256 and size, HTTP Range resume, into `<baseDir>/voice/parakeet-tdt-0.6b-v3-int8` (0700, files 0600). The SHA-256 is the anchor, not the URL. A server service behind a guarded WebSocket RPC; the web polls status.
7. **Build**: `scripts/build-desktop-artifact.ts` fetches the pinned tarball and header, checks both hashes and passes the flags for the arm64 slice only. `scripts/lib/mac-live-control.ts` keeps its flags free of `-D`.

Rejected: whisper.cpp (invented words on a hum); the GitHub release tarball as the source (one mutable 488 MB asset, no per-file check, needs unpacking); partial text straight from prefix decodes (false stops).

Risks: decode time on slower Macs (M1) is unmeasured; real-microphone accuracy is unmeasured; the upstream files can vanish, which is why the option falls back and reports instead of breaking voice.

## Decisions

### Asked
- D-01 Hosted mirror or a report to the reference project? → Neither (Anton, December 17, 2026).
- D-02 Ship rule → the row appears only when download, verification, load and transcription all pass the real test; otherwise it stays hidden with the flag off (Anton, December 17, 2026).

### Defaulted (change any before sw-do)
- D-03 Config key `speechBackend`, value `parakeet-v3`, agreed with the cloud speech lane, which adds `openai-realtime`.
- D-04 Model source is Hugging Face per file, not the GitHub tarball.
- D-05 Fallback lasts for the rest of the session, starting at the next utterance: a failed segment already makes its utterance a cancel.
- D-06 When Apple's recognizer is not allowed, local mode never asks for that grant; it shows the error and leaves typing.
- D-07 The x86_64 slice is built without the engine (Apple recognizer only).

### Open
- The brief calls the download a guarded WebSocket RPC; a desktop IPC method would match the other Jarvis settings. Built as the brief says; raised with the lead.
- Shipped hidden in PR 1789 (`adc5bd75d5`): `LIVE_AGENT_LOCAL_SPEECH` is false. Paired runs on one Apple silicon Mac gave 33/35, 35/35 and 33/35 commands against Apple's 35/35 each; under CPU load a final can miss the 2 s window and the command is lost.
- Before the flag is turned on: stop a final decode waiting behind a partial one and rerun under load with about 20 rounds a clip; check rooms with less than 20 dB between speech and noise; do not load the model or write `load-failed` on a read-only permission probe; deliver a `speechFallback` that arrives between hello and start, with a test for a model load that fails after hello; gate the web choice on the helper's `localSpeech`; reword the hearing check's "Allow Microphone and Speech Recognition"; decide whether setup still asks for Speech Recognition as the fallback's grant; prove a packaged, signed build with the engine (`PERSI_LOCAL_SPEECH_BUILD=1`).

## Tasks

### T-01 Backend seam
- AC: AC-01 | Files: native/live-control/LiveAgentSpeech.swift | Test: bash native/live-control/tests/check.sh agent

### T-02 Local engine, permissions and wire in the helper
- AC: AC-01, AC-02, AC-03, AC-06 | Files: native/live-control/LiveLocalSpeech.swift, native/live-control/LiveAgentSpeech.swift, native/live-control/LiveAgent.swift, native/live-control/LivePermissions.swift, native/live-control/LiveListenTurn.swift, native/live-control/tests/check.sh, native/live-control/tests/LocalSpeechAudio.swift, native/live-control/tests/AgentTests.swift, native/live-control/tests/ListenTurnTests.swift | Test: bash native/live-control/tests/check.sh localspeech

### T-03 Config field, wire contract and desktop session
- AC: AC-02, AC-06, AC-07 | Files: packages/shared/src/liveAgent/protocol.ts, packages/shared/src/liveAgent/fixtures.json, packages/shared/src/liveAgent/liveAgent.test.ts, apps/server/src/liveAgent/LiveAgentConfig.ts, apps/server/src/liveAgent/liveAgent.test.ts, apps/desktop/src/liveAgent/LiveAgentSession.ts, apps/desktop/src/liveAgent/liveAgent.test.ts, apps/desktop/src/window/LiveControl.ts, apps/desktop/src/window/LiveControl.test.ts | Test: node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/liveAgent.test.ts apps/desktop/src/liveAgent/liveAgent.test.ts

### T-04 Model download service and guarded RPC
- AC: AC-04, AC-05 | Files: apps/server/src/speechModel/, packages/contracts/src/speechModel.ts, packages/contracts/src/rpc.ts, packages/contracts/src/clientRpcPermissions.ts, apps/server/src/auth/RpcAuthorization.ts, apps/server/src/observability/RpcInstrumentation.ts, apps/server/src/server.ts, packages/client-runtime/src/state/speechModel.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/speechModel

### T-05 Setup and settings
- AC: AC-02, AC-05, AC-07 | Files: apps/web/src/components/settings/SpeechModelList.tsx, apps/web/src/components/settings/HandsWelcome.tsx, apps/web/src/components/settings/LiveAgentSettings.tsx, apps/web/src/components/settings/AskPersiHearingCheck.tsx, apps/web/src/components/settings/AskPersiAccess.tsx, apps/web/tests/hands-welcome/ | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/HandsWelcome.test.tsx apps/web/src/components/settings/LiveAgentSettings.test.tsx

### T-06 Build staging, notices and docs
- AC: AC-08 | Files: scripts/build-desktop-artifact.ts, scripts/build-desktop-artifact.test.ts, scripts/lib/mac-live-control.ts, THIRD_PARTY_NOTICES.md, third-party-licenses.config.json, docs/voice-calls.md, docs/user/computer-use.md, docs/operations/checks.md, CHANGELOG.md | Test: node node_modules/vite-plus/bin/vp test run scripts/build-desktop-artifact.test.ts && node scripts/studio-brand-audit.mjs

### T-07 Real download, paired timing and the headless turn
- AC: AC-01, AC-03, AC-04, AC-05 | Files: reports/ in this increment (evidence only) | Test: bash native/live-control/tests/check.sh localspeech
