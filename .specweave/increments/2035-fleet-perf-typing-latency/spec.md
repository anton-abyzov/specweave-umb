# Fleet architecture and performance review: faster composer typing, lower CPU and Higgsfield-first rendering

## Problem

The owner, December 25, 2026: "when we type letters, a lot of time is over, just like you're waiting for 1 or 2 seconds for a symbol to appear. This is related especially to M5", and the desktop app "is really, really slow, especially when the CPU load is too high". He asks for a review of how machines connect, a performance review of the critical paths, real statistics from every machine, heavy rendering moved to the Higgsfield MCP (20,000 credits a month), a media engine the personal assistant and every project can use, and work spread over M4 and M5 first, then M3.

What is known before this work:

- Increment 2030 (active, owned by a thread on M5) profiled the live window on M5: the main thread is busy 54% of the time, almost all of it synchronous React renders triggered by background events, with 22 blocks over 200 ms in 40 s and the longest 4.6 s. A keystroke waits for the block to end. 2030 cuts that background work (thread list, sidebar, project page, provider status, server sweeps, window memory).
- Typing is measured only on arrival in a quiet thread: the restart-load loop (`scripts/studio-bench/hillclimb/switchLoop.mjs`) reports a first-key and a typing latency there. Nothing measures a key while threads stream, on a slowed CPU or with many saved drafts, and no one has checked what one typed character costs in the composer (`ChatComposer.tsx` is 8,574 lines inside a 17,595-line `ChatView.tsx`).
- On m3 (12 cores, 208 open threads, installed 1.3.32, light load) the window process used 40 CPU minutes in 2.4 hours, 28% of a core on average, and the server 11%.
- No report says what each machine spends its CPU on, how much of it is local rendering, or which projects and software each machine holds.

## Scope

In: a keystroke-to-paint benchmark and the composer fixes it points to; the path from pressing Enter to a queued or steered message; CPU wins that 2030 does not own; a review of the machine-connection architecture (pairing, grants, federation, coordinators, thread migration, file transfer, worker placement); statistics from m3, m4 and m1, and M5 from recorded evidence while it is unreachable; a Higgsfield-first media path for projects and the personal assistant; a plan for spreading projects and software over M4, M5 and M3.

Out: the files and tasks of 2030 (thread list, sidebar, project page calculations, paced lists, server sweeps, window memory). Auth changes, data migrations, new spend, public posts, app releases, deleting anything in a cloud account. Copying projects between machines and installing software there (planned here, done after the owner picks).

## Acceptance Criteria

- [ ] AC-01: A typed character appears without waiting 1 or 2 seconds: on the same seeded workload (a busy project, streaming threads, slowed CPU) the median and 95th percentile time from a key press to the painted character in the thread composer are at least 2 times lower than on the base commit. A headless benchmark in the repository measures both and the numbers are reported whatever they are. Result: partly met. In the 6-sample run the median is at least 2 times lower in 4 of 10 thread cells, 1.96 to 1.97 times in 3 and 1.6 to 1.7 times in the other 3; the 95th percentile is at least 2 times lower in 4 of 10, 1.97 to 1.99 times in 2 and 1.4 to 1.5 times in the other 4. On the final code against the newer main (3 samples) the median is at least 2 times lower in 2 of 8 cells (2.0 and 2.8 times, with 2,500 saved drafts) and 1.67 to 1.76 times in the other 6; the 95th percentile is at least 2 times lower in 1 of 8. Not measured in the desktop app's own window.
- [ ] AC-02: Typing a character redraws the composer only: on that workload a keystroke causes no render of the timeline, the thread list or the sidebar, and the draft, mentions, slash menu, attachments, undo and send behave as before.
- [ ] AC-03: The time from pressing Enter to the message showing as sent, queued or steering is reported for both builds on that workload and is not higher; each step found blocking it is listed with its place in the code and a proposed fix. Result: partly met. Sent and queued are reported for both builds and are not higher within noise; steering was not measured. The blocking steps are listed with a proposed fix each.
- [ ] AC-04: Each CPU win shipped here names the measured cost before and after on the seeded workload, and window CPU per minute is not higher than on the base commit. Result: lower in 9 of 12 cells; higher in 3 by 1% to 5% (0.04 to 0.23 s per minute).
- [ ] AC-05: A saved review of the machine-connection architecture lists flaws, simplifications and improvements, each citing `path:line` in the app repository and each checked by a second reader against the code.
- [ ] AC-06: A saved report charts CPU by process family for m3, m4 and m1 from live samples, gives M5 from recorded evidence, and states how much CPU local rendering (ffmpeg, Remotion, Blender, headless browsers) uses against Persi itself, agents and builds.
- [ ] AC-07: The report states how a thread in any project and the personal assistant reach the Higgsfield MCP on each machine today and what was changed so heavy renders go there first; every change that needs no sign-in, spend or owner decision is applied. Result: partly met. 3 of 10 engine changes are applied; the report lists the 7 left open and why each was left.
- [ ] AC-08: The report gives a placement plan (M4 and M5 first, then M3): which projects each machine holds and should hold, and which software each is missing for them.

## Approach

1. Statistics first. `reports/tools/fleet-stats.py` samples `ps` over a window, attributes CPU time to process families (window, server, agents, builds, rendering, browsers, system), and reads the app's own `doctor`, trace summary and thread counts through `db query`. It runs on m3 here and on m4 and m1 through a worker thread each. Raw output stays outside the repository (it names private projects); the report carries the aggregates.
2. Review by parallel readers, one per subsystem, each finding re-checked by a second reader that tries to refute it.
3. Typing benchmark beside the restart-load loop in `scripts/studio-bench/hillclimb/`: the same real server on seeded scratch data, headless Chromium, CPU slowed through the browser's own throttle, events streaming, keys sent one at a time; latency is read from the browser (event time to next paint). Both builds run on the same data.
4. Fix what the profile of that benchmark names, smallest change first: keep per-keystroke state inside the editor, stop draft writes and derived calculations from running on every key, keep the composer out of the renders of its 17,595-line parent and the reverse.
5. Measure both builds again, review on another model family, deliver one pull request per repository.

Rejected: raising process priority or moving the editor to another thread (the profile in 2030 shows repeated work, not missing capacity); a synthetic component test instead of the real window (it would miss the parent renders).

Risks: 2030 changes the same window at the same time, so the base commit is `origin/main` on the day of measurement and its files are not touched. A keystroke path that skips state can lose a draft: the draft tests and a reload check stay in the benchmark run.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Relation to 2030 → separate increment with disjoint files; 2030 keeps the background-render work, this one owns the composer, submit path, fleet review and media path.
- D-02 Release → the scheduled one; no urgent request.
- D-03 Private data → the umbrella and the app repository are public, so this spec and the app pull request name no client project, remote URL or private path. Reports are local files (the umbrella ignores `reports/`); raw collector output stays under `~/.specwithcode`.
- D-04 Copying projects and installing software on other machines → planned in the report, not done here (it moves private data and changes machines the owner uses).
- D-05 Send path → measured and reviewed, not restructured. The host draft check that runs before a sent message shows keeps one draft from being sent twice from two windows; moving it changes what a send does and gets its own increment.
- D-06 One line in a file of 2030 → `StudioSidebar.tsx`'s key listener asks the document for an open dialog only after the key matched a binding. Nothing else in 2030's files is touched; its owner is told.
### Open
- none

## Review

- Reviewer: google (gemini-4-neon)
- Depth: deep
- Required: yes

## Tasks

### T-01 Collect statistics from every reachable machine
- AC: AC-06, AC-08 | Files: .specweave/increments/2035-fleet-perf-typing-latency/reports/tools/fleet-stats.py, .specweave/increments/2035-fleet-perf-typing-latency/reports/fleet-stats.md | Test: test -s .specweave/increments/2035-fleet-perf-typing-latency/reports/fleet-stats.md

### T-02 Review the machine-connection architecture
- AC: AC-05 | Files: .specweave/increments/2035-fleet-perf-typing-latency/reports/architecture-review.md | Test: test -s .specweave/increments/2035-fleet-perf-typing-latency/reports/architecture-review.md

### T-03 Build the typing benchmark and record the base numbers
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/typing-latency.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/typingProbe.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/typingReport.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/typingStored.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/pageHarness.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/restart-load.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/switchLoop.mjs, repositories/anton-abyzov/specwithcode/apps/server/integration/loadBenchStream.ts, .specweave/increments/2035-fleet-perf-typing-latency/reports/before.md | Test: test -s .specweave/increments/2035-fleet-perf-typing-latency/reports/before.md

### T-04 A keystroke redraws the composer only
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ComposerPromptEditorTiptap.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ComposerPromptEditorTiptap.typing.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/composerMarkerReveal.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/useStableHandlers.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/useStableValue.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/queuedMessageEdit.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/threadAdvisorAvailability.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/threadAdvisorAvailability.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/pullRequest/PullRequestDetailPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/pullRequest/usePullRequestActions.ts, repositories/anton-abyzov/specwithcode/apps/web/src/composer-rich-text-doc.ts, repositories/anton-abyzov/specwithcode/apps/web/src/composer-undo-grouping.ts, repositories/anton-abyzov/specwithcode/apps/web/src/composer-undo-grouping.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/composerDraftStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/composerDraftStore.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/composerTypingRelease.ts, repositories/anton-abyzov/specwithcode/apps/web/src/composerTypingRelease.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDraftBindings.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDrafts.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/durableComposerDrafts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/storage.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/storage.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useHandleNewThread.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/design/useProjectThreadStarter.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/explicitCreditSend.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/composerTypingRelease.test.ts apps/web/src/components/ComposerPromptEditorTiptap.typing.test.tsx apps/web/src/composerDraftStore.test.ts apps/web/src/lib/durableComposerDrafts.test.ts apps/web/src/composer-undo-grouping.test.ts apps/web/src/lib/storage.test.ts apps/web/src/components/chat/threadAdvisorAvailability.test.tsx

### T-05 Measure Enter to sent, queued or steering on both builds
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/typingSubmit.mjs, repositories/anton-abyzov/specwithcode/scripts/studio-bench/hillclimb/benchAcpAgent.mjs | Test: cd repositories/anton-abyzov/specwithcode && node --check scripts/studio-bench/hillclimb/typingSubmit.mjs && node --check scripts/studio-bench/hillclimb/benchAcpAgent.mjs

### T-06 CPU wins outside 2030
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/commandPaletteBus.ts, repositories/anton-abyzov/specwithcode/apps/web/src/modelPickerVisibility.ts, repositories/anton-abyzov/specwithcode/apps/web/src/timelineDetail.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/AppSidebarLayout.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/CommandPalette.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/NextNeedsYouShortcut.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ReopenClosedViewShortcut.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerContent.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/dictationShortcut.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/StudioSidebar.tsx, repositories/anton-abyzov/specwithcode/apps/server/src/htmlRender/headlessChrome.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.supervision.test.ts, .specweave/increments/2035-fleet-perf-typing-latency/reports/cpu-wins.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.supervision.test.ts apps/server/src/process/ProviderProcessSupervisor.test.ts

### T-07 Higgsfield first for heavy renders, in every project and the personal assistant
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/RuntimeInstructions.test.ts, repositories/anton-abyzov/specwithcode/docs/internals/agent-instructions.md, repositories/anton-abyzov/specwithcode/scripts/prompt-size.baseline.json, .specweave/increments/2035-fleet-perf-typing-latency/reports/media-and-placement.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/provider/RuntimeInstructions.test.ts apps/server/src/mcp/promptSize.test.ts

### T-08 Measure both builds, review and deliver
- AC: AC-01, AC-02, AC-03, AC-04 | Files: .specweave/increments/2035-fleet-perf-typing-latency/reports/results.md | Test: test -s .specweave/increments/2035-fleet-perf-typing-latency/reports/results.md
