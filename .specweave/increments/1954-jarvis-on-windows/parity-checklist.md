# 1954 parity checklist

The oracle for AC-08. Copied from the design (`~/.specwithcode/evidence/jarvis-windows/design.md`, section 14) on December 18, 2026. T-20 fills the Result column on its named verifier and writes the evidence to `reports/win-parity.md`. A row passes only with a recorded outcome; a fixture does not prove a live row.

Verifier: **CI** = the `jarvis-windows` workflow on `windows-2025` (administrator, UAC off, one 1024x768 display, no microphone documented; windows-test section 1 [D]). **win** = the owner's machine `win` (x64, Intel Core Ultra 7 265H; windows-test section 2 [D]), run only with the owner's approval per run (O-2) and only on a window the test creates. **none** = not verifiable with what exists.

Targets come from Mac measurements in `1884-live-voice-screen-agent/reports/real-run.md` and the 1953 spec. Most are small samples, so each target is the Mac value plus 25 percent, rounded, and is a target, not a pass gate, until Windows has its own baseline. Pipe deadlines in `LiveAgentPipe.ts:59-124` are hard ceilings, not targets.

| # | Mac flow (persi-map section 2) | Windows behaviour | Verifier | Mac baseline (source, n) | Windows target | Result |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Off until turned on; OS minimum | Off until turned on; Windows 10 build 19041 or later; switch off means `not_macos` | CI | none | none | pending (CI: switch-off rows pass, run 50813431465 "Desktop tests with Windows cases"; gap: nothing reads the Windows build or refuses below 19041, and no code emits `unsupported_os`) |
| 2 | Voice check with no screen | Practice loop on the local model | win (needs a microphone) | none | none | pending |
| 3 | Setup pages: model, access, voice, sharing, consent | Same pages, Windows rows (section 7.1) | CI (web tests), win (real app) | none | none | CI pass (PR gate web lanes, Linux, platform injected), win pending |
| 4 | Access rows with live state and System Settings links | Windows rows; microphone opens `ms-settings:privacy-microphone` | CI (states with a fake helper), win | none | none | CI pass (web states on the PR gate, Linux; live helper state on windows-2025), win pending |
| 5 | Consent names recipients and share; any change asks again | Unchanged | CI | none | none | pass (CI: PR gate on Linux with the platform injected, not the windows-2025 workflow; PR #1948 and #1946 "PR Gate (web 1/2)", LiveAgentSettings.test.tsx and HandsWelcome.test.tsx consent cases on Windows) |
| 6 | Talk shortcut default, test, Change | Control+Alt+H with the AltGr check | win | none | press to listening ≤ 300 ms (no Mac baseline; set from the first win run) | pending |
| 7 | Shortcut press is not counted as takeover | Same | CI | none | none | pending (gap: the helper does not serve `talkShortcut` and its hooks have no chord filter, `hooks.rs:30-33`; no Windows test) |
| 8 | Mark floats, flies, follows across displays | Same, per-monitor DPI | CI (one display), win (two displays) | none | none | CI pass, win pending |
| 9 | Ink shapes, fade after 6 s | Same | CI | none | none | pass (CI: run 50813431465 desktop_overlay `ink_fades_after_six_seconds_unless_it_stays`, ink shapes in desktop_session) |
| 10 | Overlays hidden from recordings and from the model | Hidden from both, always | CI (frame has no overlay pixels) | none | none | pass (CI: run 50813431465 desktop_overlay, 63,656 pixels under 6 overlay windows, none in the frame; the pill shows with the exclusion lifted) |
| 11 | Text window | Same | CI (render), win (real) | none | none | CI pass, win pending |
| 12 | Typing field takes keys only after a click | Field activates on click, returns focus | win | none | none | pending |
| 13 | One-app sharing | Per-window capture on black; refusals | CI (two scratch windows), win | none | none | CI pass, win pending |
| 14 | Pause on any input, resume after 1.5 s | Same, LL hooks | CI (injected untagged input), win (real hand) | 1.5 s rule (`LiveTakeover.swift:22` [D]) | 1.5 s exactly | CI pass (exact 1.5 s by the unit test only; live 1,512.4 and 1,574.8 ms are only inside the tests' 1,450 to 2,300 and 1,400 to 2,500 ms bounds), win pending |
| 15 | Confirmation pill, physical click only | Same, hook checks injection | CI (injected click must be refused), win (real click) | 8 s default (`protocol.ts:3179` [D]) | 8 s | CI pass, win pending |
| 16 | Never captures Persi, protected apps, password fields, locked screen | Mask, IsPassword, secure desktop, lock | CI (mask and IsPassword), win (lock, UAC prompt) | none | none | CI pass, win pending |
| 17 | Never types in a terminal or Persi; secure input blocks keys | Same with Windows rows | CI | none | none | pass (CI: run 50813431465 desktop_safety terminal, Persi and password-field cases) |
| 18 | Elevated window | Withheld and refused, pill says why | win (CI runs as administrator with UAC off, so it cannot reproduce UIPI) | none | none | pending |
| 19 | Stop: Esc twice, button, spoken | Same | CI (Esc, button), win (spoken) | 1.5 s window (`LiveTakeover.swift:21` [D]) | 1.5 s | pending (CI: Stop button pass, click to stop event 13.5 ms; gap: CI cannot make a physical Escape, so double Esc is proven only as the unit rule; Esc and spoken stop need win) |
| 20 | Lock, sleep, user switch, quit end it | Same | win | none | stop event within 2 s of suspend (p13 [D] gives about 2 s) | pending |
| 21 | Every held key and button released; release gate | Same, plus the Windows terminate branch | CI | none | release within 1.2 s (`AGENT_RELEASE_WAIT_MS` [D]) | pass (CI: run 50813431465, release of 2 held inputs 15.5 ms, stdin end to exit 11.4 ms, held key reported unreleased, terminate branch in LiveControl.test.ts on windows-2025) |
| 22 | `unknown_effect` never retried; done only when the screen changed | Same, hook ack within 400 ms | CI | 400 ms ack limit (Mac typing rule [D]) | 400 ms | pass (CI: run 50813431465 desktop_input, hook ack max 17.1 ms of 400 ms; `unknown_effect` recorded for cancel, stop and mid-drag release; "never retried" from the PR gate, Linux, "PR Gate (packages 1/3)") |
| 23 | Follow-up context, last five requests | Unchanged (desktop side) | CI | none | none | pending (CI: five-request record passes, PR #1948 "PR Gate (packages 1/3)", Linux; gap: the follow-up workspace reads Mac app ids only, `liveAgentFollowUp.ts:86-131`, so a PC's `code.exe` window gives no workspace) |
| 24 | Local commands: open app, folder, file | Windows launch and folder search | CI (Notepad, a temp folder), win | none | none | CI pass, win pending |
| 25 | Window commands and places of up to 4 windows | Same | CI, win (multi-monitor) | split median 149.5 ms (real-run, completed trials) | ≤ 190 ms | CI pass (split 15.9 ms; helper step time, same kind as the Mac t61 harness, other hardware), win pending |
| 26 | Run tests in VS Code through labels and chords | Same via UIA | win | none | none | pending |
| 27 | Typed request to first pointer animation | Same | win | median 1,622 ms (real-run, n=5) | ≤ 2,030 ms | pending |
| 28 | Typed request to posted action | Same | win | median 1,625 ms, p95 2,032 ms (real-run, n=5) | median ≤ 2,030 ms, p95 ≤ 2,540 ms | pending |
| 29 | Instant command first effect | Same | win | 67 ms (real-run smoke-ab, n=1) | ≤ 85 ms | pending |
| 30 | Start Act, then first observation | Same | CI (scratch window), win | 1,265.5 ms then 1,522 ms (real-run, completed trials) | ≤ 1,580 ms, then ≤ 1,900 ms | CI pass (start 193.8 ms, observe 453.4 ms; helper step times, same kind as the Mac t61 harness, other hardware), win pending |
| 31 | End of audio to final transcript | Local model | win | Apple median 526 ms, p95 538 ms (real-run t28, n=35); Apple median 548 ms (1953 spec, n=29) | median ≤ 690 ms, p95 ≤ 700 ms on the same generated clips | pending |
| 32 | Pipe-level self-test (hello through cancel) | Same steps | CI | `agent-live` 1,269 ms total (real-run, n=1) | ≤ 1,590 ms | pass (CI: run 50813431465 self-test of the release exe, every step hello through cancel ok, 877.6 ms of helper replies; not the same measure as the Mac 1,269 ms, which adds the fixture launch and other act steps) |
| 33 | Spoken replies | SAPI voice | win | none | none | pending |
| 34 | Cloud speech | Unchanged | CI (local WebSocket fixture, like `cloudspeech`) | none | none | pass (CI: run 50813431465 "Speech tests", 34 passed, OpenAI link against a WebSocket server on 127.0.0.1) |
| 35 | arm64 | Builds and replays fixtures | CI (`windows-11-arm`) | none | live arm64: none | pass (CI: run 50813431465 windows-11-arm, 220 unit and 10 fixture tests, release build, manifest, 26 host speech tests) |

Results updated December 21, 2026 from CI only: run 50813431465 of `jarvis-windows` on the merged head `1addc3095e`, and the PR gates of #1948 and #1946. The PR gate lanes run on Linux with the platform injected, not in the `jarvis-windows` workflow the CI verifier names; T-20's brief accepted them for TypeScript tests, and each row that leans on them says so (rows 3, 4, 5, 22, 23). Nothing is marked passed on the `win` verifier. Evidence per row: `reports/win-parity.md`. The plan for the `win` run: `reports/win-run-plan.md`.

Not verifiable with what exists: live arm64 behaviour; IME composition with Unicode packets (windows-test section 4 [U]); Defender and Smart App Control on a fresh machine; Windows 10 (the `win` machine's Windows version is unknown, and the CI image is Server 2025).

`check.sh bench` builds `SelectionBench.swift`: "Offline stage timing. No AX reads, microphone, user text, hosted inference or actions". It times Live Control's name resolver over 1,000 local phrases (`SelectionBench.swift:3-30` [D]), not Jarvis, so no Windows target comes from it. Jarvis stage timings on a real machine come from the desktop's timing log `live-agent-timings.jsonl` (`liveAgentIpc.ts:75` [D]): one row per request and per act with `voiceMs` (first sound, last sound, first partial, final), dispatch offsets and per-act fly, post, acknowledgement and change times, never content (`liveAgentLoop.ts:452-490` [D]). T-20 reads the same rows on `win` and compares them with the Mac numbers above.
