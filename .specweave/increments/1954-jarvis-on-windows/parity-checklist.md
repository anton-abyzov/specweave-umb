# 1954 parity checklist

The oracle for AC-08. Copied from the design (`~/.specwithcode/evidence/jarvis-windows/design.md`, section 14) on December 18, 2026. T-20 fills the Result column on its named verifier and writes the evidence to `reports/win-parity.md`. A row passes only with a recorded outcome; a fixture does not prove a live row.

Verifier: **CI** = the `jarvis-windows` workflow on `windows-2025` (administrator, UAC off, one 1024x768 display, no microphone documented; windows-test section 1 [D]). **win** = the owner's machine `win` (x64, Intel Core Ultra 7 265H; windows-test section 2 [D]), run only with the owner's approval per run (O-2) and only on a window the test creates. **none** = not verifiable with what exists.

Targets come from Mac measurements in `1884-live-voice-screen-agent/reports/real-run.md` and the 1953 spec. Most are small samples, so each target is the Mac value plus 25 percent, rounded, and is a target, not a pass gate, until Windows has its own baseline. Pipe deadlines in `LiveAgentPipe.ts:59-124` are hard ceilings, not targets.

| # | Mac flow (persi-map section 2) | Windows behaviour | Verifier | Mac baseline (source, n) | Windows target | Result |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Off until turned on; OS minimum | Off until turned on; Windows 10 build 19041 or later; switch off means `not_macos` | CI | none | none | pending |
| 2 | Voice check with no screen | Practice loop on the local model | win (needs a microphone) | none | none | pending |
| 3 | Setup pages: model, access, voice, sharing, consent | Same pages, Windows rows (section 7.1) | CI (web tests), win (real app) | none | none | pending |
| 4 | Access rows with live state and System Settings links | Windows rows; microphone opens `ms-settings:privacy-microphone` | CI (states with a fake helper), win | none | none | pending |
| 5 | Consent names recipients and share; any change asks again | Unchanged | CI | none | none | pending |
| 6 | Talk shortcut default, test, Change | Control+Alt+H with the AltGr check | win | none | press to listening ≤ 300 ms (no Mac baseline; set from the first win run) | pending |
| 7 | Shortcut press is not counted as takeover | Same | CI | none | none | pending |
| 8 | Mark floats, flies, follows across displays | Same, per-monitor DPI | CI (one display), win (two displays) | none | none | pending |
| 9 | Ink shapes, fade after 6 s | Same | CI | none | none | pending |
| 10 | Overlays hidden from recordings and from the model | Hidden from both, always | CI (frame has no overlay pixels) | none | none | pending |
| 11 | Text window | Same | CI (render), win (real) | none | none | pending |
| 12 | Typing field takes keys only after a click | Field activates on click, returns focus | win | none | none | pending |
| 13 | One-app sharing | Per-window capture on black; refusals | CI (two scratch windows), win | none | none | pending |
| 14 | Pause on any input, resume after 1.5 s | Same, LL hooks | CI (injected untagged input), win (real hand) | 1.5 s rule (`LiveTakeover.swift:22` [D]) | 1.5 s exactly | pending |
| 15 | Confirmation pill, physical click only | Same, hook checks injection | CI (injected click must be refused), win (real click) | 8 s default (`protocol.ts:3179` [D]) | 8 s | pending |
| 16 | Never captures Persi, protected apps, password fields, locked screen | Mask, IsPassword, secure desktop, lock | CI (mask and IsPassword), win (lock, UAC prompt) | none | none | pending |
| 17 | Never types in a terminal or Persi; secure input blocks keys | Same with Windows rows | CI | none | none | pending |
| 18 | Elevated window | Withheld and refused, pill says why | win (CI runs as administrator with UAC off, so it cannot reproduce UIPI) | none | none | pending |
| 19 | Stop: Esc twice, button, spoken | Same | CI (Esc, button), win (spoken) | 1.5 s window (`LiveTakeover.swift:21` [D]) | 1.5 s | pending |
| 20 | Lock, sleep, user switch, quit end it | Same | win | none | stop event within 2 s of suspend (p13 [D] gives about 2 s) | pending |
| 21 | Every held key and button released; release gate | Same, plus the Windows terminate branch | CI | none | release within 1.2 s (`AGENT_RELEASE_WAIT_MS` [D]) | pending |
| 22 | `unknown_effect` never retried; done only when the screen changed | Same, hook ack within 400 ms | CI | 400 ms ack limit (Mac typing rule [D]) | 400 ms | pending |
| 23 | Follow-up context, last five requests | Unchanged (desktop side) | CI | none | none | pending |
| 24 | Local commands: open app, folder, file | Windows launch and folder search | CI (Notepad, a temp folder), win | none | none | pending |
| 25 | Window commands and places of up to 4 windows | Same | CI, win (multi-monitor) | split median 149.5 ms (real-run, completed trials) | ≤ 190 ms | pending |
| 26 | Run tests in VS Code through labels and chords | Same via UIA | win | none | none | pending |
| 27 | Typed request to first pointer animation | Same | win | median 1,622 ms (real-run, n=5) | ≤ 2,030 ms | pending |
| 28 | Typed request to posted action | Same | win | median 1,625 ms, p95 2,032 ms (real-run, n=5) | median ≤ 2,030 ms, p95 ≤ 2,540 ms | pending |
| 29 | Instant command first effect | Same | win | 67 ms (real-run smoke-ab, n=1) | ≤ 85 ms | pending |
| 30 | Start Act, then first observation | Same | CI (scratch window), win | 1,265.5 ms then 1,522 ms (real-run, completed trials) | ≤ 1,580 ms, then ≤ 1,900 ms | pending |
| 31 | End of audio to final transcript | Local model | win | Apple median 526 ms, p95 538 ms (real-run t28, n=35); Apple median 548 ms (1953 spec, n=29) | median ≤ 690 ms, p95 ≤ 700 ms on the same generated clips | pending |
| 32 | Pipe-level self-test (hello through cancel) | Same steps | CI | `agent-live` 1,269 ms total (real-run, n=1) | ≤ 1,590 ms | pending |
| 33 | Spoken replies | SAPI voice | win | none | none | pending |
| 34 | Cloud speech | Unchanged | CI (local WebSocket fixture, like `cloudspeech`) | none | none | pending |
| 35 | arm64 | Builds and replays fixtures | CI (`windows-11-arm`) | none | live arm64: none | pending |

Not verifiable with what exists: live arm64 behaviour; IME composition with Unicode packets (windows-test section 4 [U]); Defender and Smart App Control on a fresh machine; Windows 10 (the `win` machine's Windows version is unknown, and the CI image is Server 2025).

`check.sh bench` builds `SelectionBench.swift`: "Offline stage timing. No AX reads, microphone, user text, hosted inference or actions". It times Live Control's name resolver over 1,000 local phrases (`SelectionBench.swift:3-30` [D]), not Jarvis, so no Windows target comes from it. Jarvis stage timings on a real machine come from the desktop's timing log `live-agent-timings.jsonl` (`liveAgentIpc.ts:75` [D]): one row per request and per act with `voiceMs` (first sound, last sound, first partial, final), dispatch offsets and per-act fly, post, acknowledgement and change times, never content (`liveAgentLoop.ts:452-490` [D]). T-20 reads the same rows on `win` and compares them with the Mac numbers above.
