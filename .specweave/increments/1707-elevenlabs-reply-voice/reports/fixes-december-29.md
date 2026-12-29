# Reply voice fixes, December 29, 2026

Pull request: https://github.com/anton-abyzov/persi/pull/2209, reviewed head `644daf9588bd3df60d73b8362413192e9c34322a`, merged December 29, 2026 as `9c26b5511b070c47d282d9c747d302a1e6c40956`. All CI checks were green on that head.

| Defect | Test that failed on the old code | Fix |
|---|---|---|
| "Default" was refused, so replies used the phone's voice | `VoiceSpeech.test.ts`, "speaks with the default voice when no voice is chosen" | The server reads an empty voice ID as Talia, the default the desktop dialog already shows. The desktop call and Persi Hands setup accept it too. |
| A reply could be read twice by the fallback voice | `ComputerVoiceSpeakerTests`, `answerThatBeatsAnAlreadyWokenTimerSpeaksOnce` | The timer checks whether it was cancelled after its sleep. |

The Watch and Android speakers already settle each reply once, so they did not need the second fix.

Review: Gemini 4 Neon on Antigravity, round 1 ship with two medium findings (both fixed), round 2 ship with none. The reports are in `reports/reviews/`.

## Criteria

| Criterion | State | Evidence |
|---|---|---|
| AC-01 | proven in tests and on the Simulator | `ComputerVoiceSpeakerTests` (no key, local voice, error, timeout, bad audio, both orders of timer and answer). `simulator.md`: a fixture MP3 played to its end, and the fallback spoke once. |
| AC-02 | not proven | `WatchBridgeTests` cover how the iPhone hands audio to the Watch, and the lock refusal. The Watch app's own playback, 6-second fallback, speed and mute have no test and were never heard on a Watch or a Watch Simulator. |
| AC-03 | proven in tests and on the Simulator | `VoiceSettingsStoreTests`, the Settings run in `simulator.md`, and the "Default" fix above. |
| AC-04 | proven by server tests and by reading the code | Server tests keep the key out of errors and traces. The phone keeps only whether a key exists (`ReplyVoiceSettings`). Phone and Watch play the audio from memory, with no file. No test checks the phone or Watch for stored data. |
| AC-05 | proven | `m1-key.md` |

## Known limits

- If the audio fails to decode partway through, the fallback starts the reply from its beginning, so the first words can be heard twice. The December 8 review accepted this.
- ElevenLabs does not serve Voice Library voices to free accounts through its API. "Default" on a free account may still use the phone's voice. No real request with Talia was made.
- ElevenLabs documents December 31, 2026 as the end of its older default voices, including Sarah (`EXAVITQu4vr4xnSDxMaL`), and suggests Talia instead. m1 was set to Sarah on December 7, 2026. Its current setting was not read.
