# Persi Jarvis: say why OpenAI speech needs an API key

## Problem

M3-05 from the owner's test of Persi Jarvis on M3 (Persi 1.3.8). The owner runs the model on a ChatGPT plan. When he chose "OpenAI real-time transcription (GPT-Live Transcribe)" for speech, the app offered only an API key field. Nothing said why his plan could not be used, what to do without a key, or that this choice is speech to text and not a GPT-Live voice conversation.

Checked against OpenAI's own pages on December 18, 2026:

- "Audio/video input, the Files upload API, and the transcription API are not supported by this flow." (developers.openai.com/siwc/token-sharing-open-source/preview-limitations, the limits of ChatGPT plan use in other apps).
- Live transcription connects with "a standard API key" or a short-lived client secret made from one (developers.openai.com/api/docs/guides/realtime-transcription).
- "API usage is billed separately from your ChatGPT subscription." (help.openai.com/en/articles/9039756).
- `gpt-live-transcribe` costs $0.017 per minute (developers.openai.com/api/docs/pricing.md).

So an API key is the only supported way to pay for this speech choice. The app is right to ask for one, but it does not explain it.

## Scope

In: the words and links around the OpenAI speech choice in the setup window's voice step and in Settings > Persi Jarvis.

Out: the transport, GPT-Live voice and ChatGPT-plan voice (increment 1953); `HandsWelcome.tsx`; consent rules; any change to what is billed or sent.

## Acceptance Criteria

- [x] AC-01: With OpenAI speech chosen and the model on a ChatGPT plan, the app says the plan keeps running the model, that OpenAI does not let a ChatGPT plan pay for transcription in other apps, and that the key is billed separately.
- [x] AC-02: With OpenAI speech chosen and no usable key, the app says speech stays on this Mac until a key is saved, and links to the OpenAI page where a key is made.
- [x] AC-03: With OpenAI speech chosen, the app says this choice only turns speech into text, that it is not a GPT-Live voice conversation, and that the model still decides and acts.
- [x] AC-04: When speech would be billed to the key saved for the model, the app says so before any audio is sent. No key is used for speech without that line showing.
- [x] AC-05: Nothing changes for a person on "On this Mac": no new text shows.
- [x] AC-06: The same explanation shows in the setup window's voice step and in Settings > Persi Jarvis, from one source.

## Approach

`apps/web/src/components/settings/jarvisSpeech.ts` already holds the shared speech wording. Add the explanation there as data (`speechKeyReasons`) and render it with one small component, `SpeechKeyWhy`, used by `JarvisSpeechSetup.tsx` (setup) and `SpeechBackendChoice.tsx` (settings). Links use the same external-link form the setup window already uses for platform.openai.com.

Rejected: a plan-paid transcription route (OpenAI does not support one); hiding the OpenAI choice from plan users (it works with a key, and hiding it explains nothing).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 The explanation shows only while OpenAI speech is the chosen option, so the list stays short for everyone else.
### Open
- none

## Tasks

### T-01 Explain the key requirement in setup and Settings
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/jarvisSpeech.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechKeyWhy.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/JarvisSpeechSetup.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/jarvis-speech | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/SpeechBackendChoice.test.tsx

### T-02 Show the transcription explanation only for transcription and keep both voice key controls
- AC: AC-03, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/JarvisSpeechSetup.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/SpeechBackendChoice.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/SpeechBackendChoice.test.tsx
