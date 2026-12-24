# Voice on the watch: options, what was measured and what was chosen (December 3, 2026)

## Measured on m1 (no Watch, no paid or outside service)

**What was run.** 12 English and 12 Russian commands (6 plain Russian, 6 Russian with product and code words such as "pull request", "SpecWeave", "Codex"), spoken by macOS system voices (Samantha, Milena), each at three levels: clean, pink noise at 10 dB and at 3 dB signal-to-noise. 72 files, 16 kHz mono. Two engines, both fully on-device:

- **Apple dictation engine** (`DictationTranscriber`, short dictation preset, macOS 27.2.1), with and without a list of 16 product words as hints. This is the engine behind keyboard dictation, the nearest thing on a Mac to what the watch's dictation sheet uses.
- **Whisper small** (`whisper-cli`, open model `ggml-small.bin`), the family the desktop app uses on Linux.

**This is weak evidence.** The speech is synthetic, not a person; Milena reads Latin words with Russian sounds; pink noise is not wind or a street; a Mac is not a watch; 12 phrases per language is a small sample, so a few points of difference mean nothing. Delay is per finished phrase on an M1 Mac.

Word error rate (lower is better), exact phrases out of 12, product terms recognized, median delay:

| Engine | Language | Clean | 10 dB noise | 3 dB noise | Exact (clean) | Terms (clean) | Delay |
|---|---|---|---|---|---|---|---|
| Apple dictation | English | 17.7% | 16.8% | 18.6% | 4/12 | 5/12 | 0.4 s |
| Apple dictation + hints | English | 11.5% | 13.3% | 17.7% | 5/12 | 8/12 | 0.4 s |
| Whisper small | English | 6.2% | 13.3% | 25.7% | 8/12 | 8/12 | 0.75 s |
| Apple dictation | Russian | 24.1% | 36.8% | 49.4% | 3/12 | 4/9 | 0.3 s |
| Apple dictation + hints | Russian | 24.1% | 35.6% | 49.4% | 3/12 | 4/9 | 0.4 s |
| Whisper small | Russian | 28.7% | 39.1% | 49.4% | 3/12 | 1/9 | 0.75 s |

Russian split (no hints): plain phrases, Apple 20.5% / 28.2% / 41.0%, Whisper 12.8% / 38.5% / 48.7%; phrases with product words, Apple 27.1% / 43.8% / 56.2%, Whisper 41.7% / 39.6% / 50.0%. Whisper writes English terms in Cyrillic ("пул реквест"), which this scoring counts as errors, so its mixed score is harsher than it reads to a person.

Typical misses: "pool request", "spec weed", "code X" for Codex, "the gift" for "the diff"; in Russian "от Кати" for "откати", "Миши" for "Перси" under noise.

Also tried:

- Apple's long-form transcriber (`SpeechTranscriber`): reports Russian as unsupported; English model was not installed and did not install in this run. Not measured.
- Apple's older `SFSpeechRecognizer` (what the iPhone composer uses): from a command-line tool it waits for a macOS permission prompt. I did not answer or bypass it. Not measured.

**What the numbers say.**

1. No engine here is reliable enough to act without review: on clean synthetic English, Apple got 4 of 12 commands word-perfect and Whisper 8 of 12; in Russian, 3 of 12 each. The "Heard" screen is required, not optional.
2. Hints help Apple's engine in English (product terms 5 to 8 of 12) and did nothing in Russian. The watch's dictation sheet cannot take hints, which is the argument for option B below.
3. Whisper is clearly better in quiet English and quiet plain Russian, and no better in noise.
4. Russian with English product words is the weak spot for both.
5. Delay is not the constraint for any on-device option on a Mac.

**Changed because of this:** "Send after 3 seconds" is now off by default. A heard phrase waits for a tap on Send.

Files: `voice-bench/phrases.json`, `voice-bench/out-*.jsonl` (every transcript), `voice-bench/score.py`, `voice-bench/dictation-bench.swift`. Audio is not kept in the increment.

## Only a real Watch can show

- What the watch's own dictation returns for a person's voice, in English and Russian, with the watch microphone, wind and movement.
- Whether watch dictation runs on-device for Russian on the owner's model, or needs a connection.
- Delay from end of speech to text on the wrist, and over the iPhone link.
- Battery cost, spoken reply volume, haptics.

## Speech to text


| Option | How | Accuracy for English, Russian, product and code words | Delay | Offline | Privacy | Battery | Price | Proven here |
|---|---|---|---|---|---|---|---|---|
| A. watchOS system dictation (chosen) | The system's input sheet, opened by the app or the microphone button | Apple's recognizer. One language at a time (the keyboard language); mixed Russian and English in one phrase is its weak point. No way to pass vocabulary hints | Words appear as spoken; needs a tap on Done | On-device on recent watches for supported languages, else needs a connection | Apple's dictation; no new service | System-managed | Free | Builds and opens in the simulator; the correction pass is unit-tested |
| B. Record on the watch, recognize on the iPhone | AVAudioEngine on the watch, file over WatchConnectivity, `SFSpeechRecognizer` in the iPhone app (which already uses it for the composer) | Same engine, but `contextualStrings` can carry project names and product words, and silence detection allows hands-free listening | Adds transfer time, roughly a second or two per phrase (estimate) | iPhone on-device where the language allows | Audio stays on the owner's devices | Microphone open on the watch | Free | Not built |
| C. Recognize on the Mac | Send audio to the machine; the desktop already runs whisper.cpp on Linux and Apple's engine on Mac with a product vocabulary | Whisper handles mixed languages and code words best of the local options | Transfer plus recognition; slowest | Needs the machine online (it must be anyway) | Stays on the owner's machines | As B | Free | Not built |
| D. Hosted service | Audio to an outside speech API | Best for mixed Russian and English | Fast | No | Audio leaves the owner's devices | As B | Paid | Not built; needs the owner's yes |

`Speech.framework` does not exist in the watchOS 27.2 SDK (checked in the SDK's framework list), so recognition cannot run inside the watch app itself.

**Choice: A, with B as the next step.** A is the only one that needs no new permission, no audio transfer and no service, and it shows the person the words before anything is sent. Its two gaps are covered in code: a correction pass spells product words and the person's project names (`HeardText`, the same terms as `apps/desktop/src/voice/productVocabulary.ts`), and the "Heard" screen lets a misheard phrase be said again before it reaches the assistant. The fallback when dictation is unavailable is the same sheet's keyboard and scribble.

B is worth building once a real watch is available to prove it: it gives hands-free listening like the reference app and vocabulary hints. It needs a microphone permission string on the watch and proof that the iPhone app can recognize from the background.

## Text to speech

| Option | Quality | Languages | Offline | Price | Proven here |
|---|---|---|---|---|---|
| System voice on the watch (chosen) | Clear, plainly synthetic | Voice picked from the reply's language (`NLLanguageRecognizer`), so Russian replies get a Russian voice | Yes | Free | Compiles; text shaping unit-tested; not heard on hardware |
| ElevenLabs through the machine (the desktop's existing path) | Natural | Many | No | Paid, per character | Not built; needs the owner's yes |

What is spoken is shortened for the ear (`SpokenText.forListening`): opening sentences up to 320 characters, no code blocks, no link addresses, and "The rest is on your iPhone." when cut. With "Short answers" on, the message to the assistant carries a note asking for two or three short sentences, so the answer is short at the source.

## Still to prove on a real watch

- Dictation accuracy in English and Russian with product words, in a quiet room and outside.
- Whether the app may open the dictation sheet by itself on watchOS 27 (the code falls back to the microphone button).
- Spoken reply volume and the Russian voice.
- Haptics, the complication on a face, a locked watch, the iPhone app in the background.
