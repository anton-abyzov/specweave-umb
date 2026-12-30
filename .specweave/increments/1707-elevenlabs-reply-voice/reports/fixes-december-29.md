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
| AC-02 | logic proven in tests, the whole path not proven | See "AC-02 after the Watch tests" below. |
| AC-03 | proven in tests and on the Simulator | `VoiceSettingsStoreTests`, the Settings run in `simulator.md`, and the "Default" fix above. |
| AC-04 | proven by server tests and by reading the code | Server tests keep the key out of errors and traces. The phone keeps only whether a key exists (`ReplyVoiceSettings`). Phone and Watch play the audio from memory, with no file. No test checks the phone or Watch for stored data. |
| AC-05 | proven | `m1-key.md` |

## Known limits

- If the audio fails to decode partway through, the fallback starts the reply from its beginning, so the first words can be heard twice. The December 8 review accepted this.
- ElevenLabs does not serve Voice Library voices to free accounts through its API. "Default" on a free account may still use the phone's voice. No real request with Talia was made.
- ElevenLabs documents December 31, 2026 as the end of its older default voices, including Sarah (`EXAVITQu4vr4xnSDxMaL`), and suggests Talia instead. m1 was set to Sarah on December 7, 2026. Its current setting was not read.

## AC-02 after the Watch tests

Pull request: https://github.com/anton-abyzov/persi/pull/2221, reviewed head `24d6a3cf9eedfe8791396fc1b4e2f7cf24e2282b`, merged December 29, 2026 as `1de2553565358f27e2b56037a604de9e84b37dd8`. CI was green on that head and ran the new tests. It moves the Watch's speaker into `SWCWatchCore` without behaviour changes and adds `WatchSpeakerTests`. Each test failed on at least one of eight deliberately broken copies (`watch-playback-broken-copies.txt`).

| Clause | Proven by tests | Never run |
|---|---|---|
| Played in the ElevenLabs voice | The iPhone side makes the audio once and sends it in parts. The Watch side joins the parts and starts a real player. | `WatchStore` choosing this path, WatchConnectivity delivery, the watchOS audio session, an MP3 playing on a Watch |
| Unreachable, locked, or no audio in 6 s: on-device voice | Apple's voice starts once in each case, and a late answer is ignored | The real reachability and lock signals |
| Speed and mute | Both voices use the chosen speed. Muting while the audio is on its way keeps the Watch silent. | The Watch settings screen feeding those values |

Decision: AC-02 stays open. It says the reply "is played" on the Watch, and nothing has yet carried a reply from the iPhone to the Watch and played it. The round 1 reviewer reached the same conclusion. A paired iPhone and Watch Simulator run could cover most of the gap, but `Tools/watch.sh roundtrip` creates and pairs simulators, which this task did not allow.

Review: Gemini 4 Neon on Antigravity, ship in both rounds. Two low notes on the tests stay open: one case can skip its own check if playback never starts (another test catches that), and two tests would hang rather than fail if the Watch never asked the iPhone.
