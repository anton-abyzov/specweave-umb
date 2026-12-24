# Simulator cases from the M5 tester, run on m1 at `ef55771a1` (December 3, 2026)

Testing only. No code was changed for this run.

## How each case could be run

- **Sim**: run in the watchOS 27.2 and iOS simulators, headless, with launch arguments and screenshots.
- **Probe**: the `SWCWatchCore` sources at `ef55771a1` compiled with a small driver (`core-probe-ef55771a1.txt`), or the Swift tests.
- **Code**: read from the source at `ef55771a1`. Not an observed run.
- **BLOCKED**: needs one of three things that a headless run on m1 does not have: taps on the watch simulator (no UI test target for the watch app and no approved access to drive a simulator window), a real server with a signed-in model behind the iPhone app (the scratch-server pairing stopped at an access card that timed out), or a real watch (lock, microphone, speaker, VoiceOver).

## Results

| Case | Result | How | Observed |
|---|---|---|---|
| SIM-01 | PASS | Sim host | Full `swift test` at `ef55771a1` in the verification copy through the heavy-check gate: 1,080 tests in 5 runs (83, 32, 154, 510, 301), 0 failures, exit 0: `sim01-swift-test-ef55771a1.txt`. The 43 watch tests are the 32 core ones plus 11 bridge ones inside the 510. At `035f24b12` the 38 watch tests passed (30 core, 8 bridge): `sim01-swift-test-035f24b.txt` |
| TC-01.1 | BLOCKED (real Percy) / PASS on sample data | Sim | `make watch-roundtrip`: watch sends "What is running?", iPhone app answers, `roundtrip ok: {"coordinators":3,"needsYou":1,"problem":"","recent":9,"replied":true,"replyCharacters":66}`. `studio_project_route` and a real model were not exercised. First run on a freshly paired pair left the watch on Thinking while the iPhone showed the reply (a lost push); the second run passed. `ef55771a1` adds a re-read every 20 s for that |
| TC-01.2 | FAIL | Sim | The note is stored as part of the person's message and shows in the transcript: "(Sent by voice from Apple Watch. Answer in two or three short sentences that work read aloud.)". Screenshot `../shots/roundtrip-phone.png`. Effect on routing: BLOCKED |
| TC-01.4 | PASS for state / BLOCKED for the tap | Probe | Test `tappingTheMarkStopsSpeech` passes. Stop no longer reopens dictation since `b8ebe8830` (cancel and finish are separate callbacks); not tapped in a simulator |
| TC-02.2 | FAIL | Code | `HeardView` has only Send. `sayAgain()` and `dropHeard()` exist in `WatchStore` and no view calls them. The red X calls `store.end()`, which ends the session. The microphone button opens dictation again and replaces the draft |
| TC-02.3 | FAIL (with "Send after 3 seconds" on) | Code | Opening the dictation sheet does not change the phase or cancel the countdown, so at expiry `phase == .heard` and `sendsAt != nil` still hold and the draft is sent. Off by default since `fc4aa1332` |
| TC-02.4 | PASS | Code | `sendHeard()` cancels the countdown and clears `sendsAt`; `willSend` clears the draft, so a later timer or tap finds no draft |
| TC-03.1 | Sends to Project A | Code | A session keeps the target it was opened with; "Talk to" only chooses the target of the next "Talk to" tap. The session title still shows A. No warning that the setting changed |
| TC-03.2 | Confirmed | Code | With any pinned project only pinned ones are listed (`WatchBridge.snapshot`), paused ones are left out, and the list is cut at 8 (`WatchLimits.coordinators`) with no "more" row |
| TC-03.3 | BLOCKED | | Needs a real Percy |
| TC-04.1 / TC-04.3 | FAIL for the first 20 s, then recovers with a flaw | Probe | `OFFLINE phase=thinking problem=nil`: with `machineOnline == false` and no problem the watch thinks. After 20 s `watchForReply` shows "No reply yet. Check the chat on your iPhone." The offline state itself is never named. Cold launch out of reach shows "Looking for iPhone…" (`../shots/looking.png`) |
| TC-05.1 / TC-06.3 | BLOCKED, plus one FAIL by probe | Probe | Lock and background could not be driven. Stale banner confirmed: `STALE-BANNER phase=talking problem=No reply yet. Check the chat on your iPhone.` after a clean reply arrived, because `SessionState.apply` never clears `problem` |
| TC-06.1 | Not a hang by code; BLOCKED as a run | Code | Not reachable: immediate "Your iPhone is out of reach. Bring it near and open SpecWithCode." Reachable but no answer: WatchConnectivity's own error calls back with "Your iPhone did not confirm. It may have been sent…". There is no timeout of our own in `PhoneLink` |
| TC-07.6 | PASS for double tap, PASS for a repeated delivery | Code, test | Second tap finds no draft. A repeated `say` with the same id runs once (`theSameUtteranceDeliveredTwiceRunsOnce`). A person saying it again after "did not confirm" gets a new id and can send twice |
| TC-08.1 | BLOCKED | | Needs a real server to read provenance |
| TC-08.2 / TC-08.3 | PASS for access and question; BLOCKED for the rest | Test, Sim | Access and question cards carry no choices and the bridge refuses an answer (`aCardWithNoChoicesOnTheWatchCannotBeAnsweredFromIt`). Screen: `../shots/phone-only.png`. `studio_project_request` and Gmail send proposals were not triggered |
| TC-08.4 / TC-08.5 | FAIL | Code | An approval whose options all map to nothing reaches the bridge as an empty list and gets Approve and Deny, the same as the iPhone's own card (`TranscriptRowView.swift:71`). Not fixed |
| TC-08.6 | Not run | | Not checked beyond M5's reading |
| TC-08.7 | BLOCKED | | Needs a real server and a code-classified route |
| TC-08.8 | PASS for the watch's own flow | Test | The watch opens the thread before it can show Approve, and that makes it the bridge's open chat (`anApprovalIsShownAndAnswered`). An `answer` sent without a prior `open` would be refused with "That request is no longer waiting for an answer." while the chat loads |
| TC-09.1 / .2 / .5 | FAIL for tables; PASS for the cut; sheet BLOCKED | Probe | 5,384 characters: shown text capped at 4,000, spoken 340 (320 plus the closing sentence). Code fences are dropped. Table pipes are read: `Here is the status. | Project | State |. |---|---|. | SpecWeave | green |.` |
| TC-10.3 / TC-10.4 | FAIL | Probe | "Готово." is detected as `bg`; "Готово." plus a code block is spoken as "Готово. The rest is on your iPhone." and detected as `en`. A longer Russian sentence is `ru`. The voice actually chosen on the simulator was not observed |
| TC-10.6 | BLOCKED | | Needs a real model |
| TC-11.1 / TC-11.2 | FAIL (with "Send after 3 seconds" on) | Code | With Reduce Motion the fill is not drawn (`HeardView.swift:53`) and nothing static replaces it, while the send still fires. Phase changes use no animation |
| TC-11.3 | FAIL | Sim | 41 mm, largest accessibility text: `ax-41mm-sheet.png`. Heard: the draft shows as the top half of one line and Send is cut to "Se…". Settings: the title overlaps the clock. Home, Ready, Talking and the approval card stay readable; Approve is below the fold |
| TC-11.4 / TC-11.5 | BLOCKED, with code notes | Code | No accessibility tree was read. `StateMark` is hidden from accessibility; the microphone is labelled "Speak" in every phase but Talking; settings rows set no selected trait |

## Files

- `sim01-swift-test-ef55771a1.txt`, `sim01-swift-test-035f24b.txt`
- `core-probe-ef55771a1.txt`
- `ax-41mm-home.png`, `ax-41mm-ready.png`, `ax-41mm-heard.png`, `ax-41mm-approval.png`, `ax-41mm-settings.png`, `ax-41mm-talking.png`, `ax-41mm-sheet.png`
- `../shots/` (all screens at `ef55771a1`), `../roundtrip.json`, `../watch-demo.mp4`

## After this run: fixes pushed as `1aab48cad` (not part of the tested commit)

The builder fixed what these cases confirmed. They are not retested by the tester yet.

| Case | Change |
|---|---|
| TC-02.2 | Heard has "Say again" and "Discard" (`../shots/heard.png`) |
| TC-02.3 | Tapping the microphone cancels the countdown |
| TC-05.1 (stale banner) | A new run or reply clears the earlier problem; test `aReplyThatArrivesAfterAProblemClearsIt` |
| TC-09.5 | Table rows are not read; test `tableRowsAreNotReadOut` |
| TC-10.3 / TC-10.4 / TC-10.6 | Language detection limited to the watch's languages, English and Russian; a Russian reply closes with "Остальное на iPhone."; a Russian message carries a Russian note; test `aRussianReplyEndsInRussian` |
| TC-11.1 | With Reduce Motion a line "Sends in 3 seconds" replaces the fill |
| TC-11.3 | Heard scrolls as one column and Send no longer truncates (`fixed-ax-41mm-heard.png`); at the largest size the floating buttons still cover part of Send until scrolled. The Settings title overlap is not fixed |

Still open: TC-01.2 (the note shows in the transcript), TC-03.1 (no notice that "Talk to" changed), TC-03.2 (no "more" row past 8), TC-04.1 (offline is not named), TC-08.4 / TC-08.5 (Approve and Deny when no known choice is listed, as on the iPhone card), TC-11.4 / TC-11.5.

Watch tests at `1aab48cad`: 46 pass (35 core, 11 bridge). The full suite was not rerun at `1aab48cad`.
