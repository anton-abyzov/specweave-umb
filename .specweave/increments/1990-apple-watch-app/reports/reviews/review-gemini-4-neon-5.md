# Review: 1630 Apple Watch app, PR #1224, round 5
Verdict: fix first

Reviewer: Gemini 4 Neon (Copilot) on M5, reading `06c9f90ad..f25a05d9e`.

## Finding

**High, `apps/ios/project.yml:64`.** The speech recognition usage text of the default iPhone build was changed to "Turns what you say on your Apple Watch into message text with Apple's speech recognition. It runs on this iPhone only." The default build has no watch app, and iPhone dictation (`SpeechDictation.swift:299`) uses Apple's servers for a language without on-device recognition, so the text was wrong and a privacy claim it could not keep.

## Checked, no issue

`SessionPhase.swift:78-81, 96`; `WatchStore.swift:100, 121`; `VoiceText.swift:65-68`; `WatchTranscriber.swift:49-55`; `SessionView.swift:88, 92`.

## Author's response

The line is restored to its earlier text in the next commit; `project.yml` is again identical to the one round 4 approved.

## Recheck at `5ece10434`

Verdict: ship. `apps/ios/project.yml:64` is restored, no other file changed since `f25a05d9e`, and no blocking finding remains in `06c9f90ad..5ece10434`.
