# Run tests in Visual Studio Code with Persi Jarvis

Related: 1884-live-voice-screen-agent (parent, another lane; not edited here). Branch `1939-jarvis-vscode-run-tests` in `repositories/anton-abyzov/specwithcode`, worktree `~/.specwithcode/worktrees/specwithcode/jarvis-vscode-run-tests`.

## Problem

Anton works in Visual Studio Code and asks Persi Jarvis to "run the test". He expects it to use the Testing view, run the test and tell him the result. Today it cannot.

Evidence (M5, December 18, 2026, VS Code 1.151.0, spike in `reports/spike.md`):

- VS Code exposes 12 Accessibility nodes and no keyboard focus to the helper. VS Code is a terminal host, so with no readable focus every key press is refused ("cannot tell whether a terminal has focus"). The planner is left with pixel clicks it cannot prove. His attempts ended `unverified` (`unknown_effect`) and `stalled` (`stale_target`, `person_input`) in `live-agent-timings.jsonl`.
- "Run the test" and "run all tests" parse as a request to open an app named "test" or "all tests" (`openRequests.ts`, the `run` verb).
- Nothing reads the active file, the symbol under the cursor or a test result, and nothing ties a result to the run that produced it. Old green checks and an old traceback in the terminal look like a result.

## Scope

In: a local routine, with no model call, for "run the test", "run this test", "run the tests in this file", "run all tests" and close variants when VS Code (stable, Insiders, VSCodium) is the app in front on macOS. It reads the editor context, runs through VS Code's own Testing commands, waits for a result of that run, and says pass or fail with the test name and the failure message.

Out: debugging or coverage runs, a named test ("run the login test"), other editors (Cursor, Windsurf, Zed, Xcode), a VS Code display language other than English, Windows and Linux, installing a VS Code extension, changing any VS Code setting, reruns of only the failed tests.

## Acceptance Criteria

- [x] AC-01: "run the test", "run this test", "run the tests in this file", "run all tests" and their listed variants parse to the cursor, file or whole-suite scope. "Run the tests" with no scope parses as a request that must ask. None of them parses as opening an app any more. A request with anything else in it ("run the tests and lint", "run the login test", "run npm test") is not matched and goes where it went before.
- [ ] AC-02: The routine starts only when the app in front is VS Code, VS Code Insiders or VSCodium, and it acts on the window in front. Before every input step the app, process and window are compared with the first look; a difference stops the request with nothing more posted. With more than one VS Code window the answer names the workspace of the window used. It never opens another file, window or editor. A request typed in the Persi panel runs in the VS Code window the helper brings back to the front, and the answer names its workspace.
- [ ] AC-03: The helper makes VS Code's window readable only for this routine and only for the VS Code family, reads a bounded set of labels (window document and unsaved state, tabs, breadcrumbs, the Testing tab, the Testing view, Test Results), and puts VS Code's accessibility switch back when the routine ends, is stopped or the session ends. The labels never go to a model or a log.
- [ ] AC-04: The run is started with VS Code's own commands: Run Test at Cursor, Run Tests in Current File, Run All Tests, through their default key chords. The second, unmodified key is posted only after the helper has read VS Code's "waiting for second key" state. Without that state nothing more is posted and the answer says the shortcut did not respond. No text is typed, nothing is clicked in the editor, and no key goes to a terminal.
- [ ] AC-05: When any file in the window has unsaved changes, or that cannot be read, nothing is run: VS Code saves files before a test run. The answer names the file when it can and says to save first. The file on disk is unchanged.
- [ ] AC-06: A result is reported only when it belongs to the run this request started: a new run entry in Test Results after the keys were sent, with no test still queued or running. Results that were on screen before the keys were sent, the terminal's contents and gutter marks are never reported. A flip from pass to fail between two requests gives "passed" then "failed". When Test Results was hidden before the keys were sent, a run counts only after it was seen running. A result is said only after two equal reads. A read the helper had to cut short is never trusted.
- [ ] AC-07: The answer says pass or fail, names the test (or the count and the file for several tests), and for a failure gives the failing test's name and the first line of its message. A failing test ends the request as done, not as an error. For several tests the totals come from the Testing view's count and the Testing icon's badge, because VS Code lists only the rows in view; "all passed" is never said from visible rows alone.
- [ ] AC-08: One short question is asked, and its short answer is taken without a model, when: the request has no scope ("run the tests"), or the scope is the cursor and the breadcrumbs show no function, method or class under it.
- [ ] AC-09: Each of these gets its own sentence and nothing is claimed: VS Code reports no test at the cursor, in the file or in the workspace (after one retry that opens the Testing view so tests can be discovered); keyboard focus is in the terminal or cannot be brought to the editor; the window cannot be read; the shortcut did not respond; the run is still going when the request's time is up; the run finished but its rows could not be read (then the counts from the Testing view are given, or it says the result is unknown).
- [ ] AC-10: The Testing view is shown (the Testing icon in the activity bar) before the run starts, unless it is already showing, and keyboard focus is brought back to the editor through the editor's own tab. When the icon cannot be found the run goes on without it. After the result is read nothing more is pressed.
- [ ] AC-11: Live on M5 with a scratch Python project in its own VS Code window: cursor, file and whole-suite runs, a pass then a fail then a pass of the same test, a cursor outside any test, a file with unsaved changes (content hash equal before and after), two VS Code windows, and focus in the terminal. Each row is judged outside the product. Anton's own VS Code window is never used.
- [x] AC-12: `docs/user/computer-use.md` says what the routine does, what it reads and its limits, and `CHANGELOG.md` has one line.

## Approach

No model runs in this routine: neither the planner nor the risk check is called.

1. **Words** (`packages/shared/src/liveAgent/runTests.ts`, new): `parseRunTests(text)` returns the scope or null, with the same cleanup as `openRequests.ts`. `answerRunTests(text, options)` reads the short answer to a question. `parseOpenRequest` refuses what `parseRunTests` matches.
2. **Wire** (`protocol.ts`, `fixtures.json`, capability `labels`):
   - Request `labels {marks, flags}`: the helper turns on the Electron accessibility switch (`AXManualAccessibility`) for the app in front when it is in the VS Code family and not Persi, walks the front window within a time and node limit, and returns the named, visible nodes that sit under a node whose DOM id or class is one of `marks`, each with the `flags` (class names) it carries. The answer also has the app, window, window count, the window's document, its unsaved flag and the focus. `labels {end: true}` restores the switch.
   - `press` gets an optional `then {keys, pending}` (capability `chords`): after the first stroke the helper looks for a node whose name contains `pending`; only then does it post the second stroke, to the same process, with secure input off. Otherwise it answers `unknown_effect` with `chord_not_pending`.
3. **Reading** (`packages/shared/src/liveAgent/testRuns.ts`, new, pure): the marks and flags to ask for; `readTestLabels(reply)` gives a snapshot (file, workspace, unsaved tabs, symbols under the cursor, Testing tab state, newest run label, rows with state, name, message and place, notices, the pass count); `preflight(snapshot, scope)`; `runProgress(before, now, sawRunning)`; `resultText(...)`.
4. **Routine** (`apps/desktop/src/liveAgent/liveAgentLoop.ts`, one hook in `#begin` and one method; helpers in a new `liveAgentTests.ts`): look, `labels`, preflight, bring focus to the editor through its own tab when needed, the chord as one gated `press`, poll `labels` until the run is new and finished or time is up, show the Testing view, say the result, `labels end` in every exit path.
5. **Helper** (`native/live-control/LiveElements.swift`, `LiveInput.swift`, `LiveAgent.swift`): the `labels` walk, the switch with restore bookkeeping next to `AgentWebAccess`, the two-stroke `press`.

Why the chord and not the Command Palette or the gutter: the chord is two strokes with an intermediate state the helper can prove before the unmodified key, it types no text, it works with the Testing view closed, and it does not depend on palette ranking or on a screen position. The palette hides the commands when no test provider is loaded and needs typed text; the gutter mark has no label and its click action is a setting.

Rejected: reading results with the planner's vision (not tied to a run, not exact); OCR; a VS Code extension (changes the user's install); widening the terminal-host key rule (the rule stays as it is).

Risks: VS Code may change labels or class names (the reader then finds no run and says the result is unknown, it never guesses); a rebound chord (nothing is posted after the first stroke); the switch could turn on VS Code's screen-reader mode in some version (it did not in 1.151.0; the switch is restored either way).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: Unsaved changes stop the run with a sentence, with no "save and run?" offer. The task rule says never save user files.
- D-02: The Testing view is opened before the run. That lets VS Code discover tests, puts the run-wide count on screen for the answer, and leaves nothing to press after the result. Focus returns to the editor through its own tab (an Accessibility press, checked live), never through a click in the text. First drafted as "after the run starts"; changed after the review of the shared layer showed that visible rows cannot carry the totals.
- D-03: A failing test ends the request as `done`: the request was to run it and report.
- D-04: VS Code family only (stable, Insiders, VSCodium). Forks with other bundle ids are left out until tested.
- D-05: English VS Code only: "Test run at", "No tests found" and the chord text are matched as VS Code writes them in English. Test states are read from icon classes, which do not depend on language.
- D-06: `labels` takes a `skips` list. The routine skips the Testing view's tree of every test and the terminal output inside Test Results, so a large project cannot use up the item limit before the result rows are reached.
- D-07: The helper does not switch accessibility on, and so never switches it off, for a VS Code window that is already readable (another assistive tool turned it on).
- D-08: A half-typed shortcut already waiting in VS Code refuses the run ("waiting for the second key") instead of adding keys to it.
- D-09: With VS Code not in front, the words are not turned into an app launch and go to the planner as before. Offering "Run them in VS Code?" when VS Code is open but behind is left for a follow-up.
### Open
- O-01 (parent): offer "Save and run?" when a file has unsaved changes. It is the most common moment to ask for a test run. Needs the owner's yes because it saves a user file.

## Review
- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: yes

Use the project Review track with Copilot High or Antigravity on subscription. Resolve blocking findings before handing the pull request to the parent for acceptance.

## Tasks

### T-01 Request words and the open-request collision
- AC: AC-01, AC-08 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/runTests.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/runTests.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/openRequests.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/openApps.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/voiceIntent.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/runTests.test.ts packages/shared/src/liveAgent/openApps.test.ts

### T-02 Wire: labels and the two-stroke press
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/protocol.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/fixtures.json, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/liveAgent.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/LiveAgentPipe.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/liveAgent.test.ts

### T-03 Reading a test run from labels
- AC: AC-05, AC-06, AC-07, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/testRuns.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/testRuns.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/shared/src/liveAgent/testRuns.test.ts

### T-04 Helper: labels walk, accessibility switch, two-stroke press
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveElements.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveInput.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveAgent.swift, repositories/anton-abyzov/specwithcode/native/live-control/LiveCapture.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AgentTests.swift | Test: cd repositories/anton-abyzov/specwithcode && bash native/live-control/tests/check.sh agent

### T-05 Desktop routine
- AC: AC-02, AC-04, AC-05, AC-06, AC-07, AC-08, AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentLoop.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgentTests.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/liveAgent/liveAgent.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/liveAgent/liveAgent.test.ts

### T-06 Docs
- AC: AC-12 | Files: repositories/anton-abyzov/specwithcode/docs/user/computer-use.md, repositories/anton-abyzov/specwithcode/CHANGELOG.md | Test: cd repositories/anton-abyzov/specwithcode && node scripts/studio-brand-audit.mjs

### T-07 Live proof on M5 with a scratch project
- AC: AC-11 | Files: .specweave/increments/1939-jarvis-vscode-run-tests/reports/ | Test: evidence under ~/.specwithcode/m5/evidence/jarvis-vscode-run-tests.*/ and reports/live.md

### T-08 Which planner and which check Persi Jarvis uses on M5
- AC: none (report only) | Files: .specweave/increments/1939-jarvis-vscode-run-tests/reports/ | Test: reports/models-on-m5.md

### T-09 Repair the VS Code accessibility read after the December 18 failure
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/native/live-control/LiveElements.swift, repositories/anton-abyzov/specwithcode/native/live-control/tests/AgentTests.swift, .specweave/increments/1939-jarvis-vscode-run-tests/reports/live.md | Test: cd repositories/anton-abyzov/specwithcode && bash native/live-control/tests/check.sh agent

Reproduce the failed window probe offline. Preserve a switch another client owns, keep reads bounded and review both chord strokes in `a5a9a288`. Record the failed M5 attempt separately from the owner's live rerun under T-07.
