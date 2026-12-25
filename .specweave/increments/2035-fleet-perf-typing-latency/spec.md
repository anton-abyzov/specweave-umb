# Fleet architecture and performance review: faster composer typing, lower CPU and Higgsfield-first rendering

## Problem

The owner, December 25, 2026: "when we type letters, a lot of time is over, just like you're waiting for 1 or 2 seconds for a symbol to appear. This is related especially to M5", and the desktop app "is really, really slow, especially when the CPU load is too high". He asks for a review of how machines connect, a performance review of the critical paths, real statistics from every machine, heavy rendering moved to the Higgsfield MCP (20,000 credits a month), a media engine the personal assistant and every project can use, and work spread over M4 and M5 first, then M3.

What is known before this work:

- Increment 2030 (active, owned by a thread on M5) profiled the live window on M5: the main thread is busy 54% of the time, almost all of it synchronous React renders triggered by background events, with 22 blocks over 200 ms in 40 s and the longest 4.6 s. A keystroke waits for the block to end. 2030 cuts that background work (thread list, sidebar, project page, provider status, server sweeps, window memory).
- Nothing measures typing itself. No benchmark reports keystroke-to-paint latency, and no one has checked what one typed character costs in the composer (`ChatComposer.tsx` is 8,574 lines inside a 17,595-line `ChatView.tsx`).
- On m3 (12 cores, 208 open threads, installed 1.3.32, light load) the window process used 40 CPU minutes in 2.4 hours, 28% of a core on average, and the server 11%.
- No report says what each machine spends its CPU on, how much of it is local rendering, or which projects and software each machine holds.

## Scope

In: a keystroke-to-paint benchmark and the composer fixes it points to; the path from pressing Enter to a queued or steered message; CPU wins that 2030 does not own; a review of the machine-connection architecture (pairing, grants, federation, coordinators, thread migration, file transfer, worker placement); statistics from m3, m4 and m1, and M5 from recorded evidence while it is unreachable; a Higgsfield-first media path for projects and the personal assistant; a plan for spreading projects and software over M4, M5 and M3.

Out: the files and tasks of 2030 (thread list, sidebar, project page calculations, paced lists, server sweeps, window memory). Auth changes, data migrations, new spend, public posts, app releases, deleting anything in a cloud account. Copying projects between machines and installing software there (planned here, done after the owner picks).

## Acceptance Criteria

- [ ] AC-01: A typed character appears without waiting 1 or 2 seconds: on the same seeded workload (a busy project, streaming threads, slowed CPU) the median and 95th percentile time from a key press to the painted character in the thread composer are at least 2 times lower than on the base commit. A headless benchmark in the repository measures both and the numbers are reported whatever they are.
- [ ] AC-02: Typing a character redraws the composer only: on that workload a keystroke causes no render of the timeline, the thread list or the sidebar, and the draft, mentions, slash menu, attachments, undo and send behave as before.
- [ ] AC-03: The time from pressing Enter to the message showing as sent, queued or steering is reported for both builds on that workload and is not higher; any step found blocking it is removed.
- [ ] AC-04: Each CPU win shipped here names the measured cost before and after on the seeded workload, and window CPU per minute is not higher than on the base commit.
- [ ] AC-05: A saved review of the machine-connection architecture lists flaws, simplifications and improvements, each citing `path:line` in the app repository and each checked by a second reader against the code.
- [ ] AC-06: A saved report charts CPU by process family for m3, m4 and m1 from live samples, gives M5 from recorded evidence, and states how much CPU local rendering (ffmpeg, Remotion, Blender, headless browsers) uses against Persi itself, agents and builds.
- [ ] AC-07: The report states how a thread in any project and the personal assistant reach the Higgsfield MCP on each machine today and what was changed so heavy renders go there first; every change that needs no sign-in, spend or owner decision is applied.
- [ ] AC-08: The report gives a placement plan (M4 and M5 first, then M3): which projects each machine holds and should hold, and which software each is missing for them.

## Approach

1. Statistics first. `reports/tools/fleet-stats.py` samples `ps` over a window, attributes CPU time to process families (window, server, agents, builds, rendering, browsers, system), and reads the app's own `doctor`, trace summary and thread counts through `db query`. It runs on m3 here and on m4 and m1 through a worker thread each. Raw output stays outside the repository (it names private projects); the report carries the aggregates.
2. Review by parallel readers, one per subsystem, each finding re-checked by a second reader that tries to refute it.
3. Typing benchmark beside `apps/web/tests/load-bench`: the same real server on seeded scratch data, headless Chromium, CPU slowed through the browser's own throttle, events streaming, keys sent one at a time; latency is read from the browser (event time to next paint). Both builds run on the same data.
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
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/typing-bench/run.mjs, repositories/anton-abyzov/specwithcode/apps/web/tests/typing-bench/README.md, .specweave/increments/2035-fleet-perf-typing-latency/reports/before.md | Test: test -s .specweave/increments/2035-fleet-perf-typing-latency/reports/before.md

### T-04 A keystroke redraws the composer only
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChatComposer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ComposerPromptEditorTiptap.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/composerDraftStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorComposer.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/composerDraftStore.test.ts apps/web/src/composer-logic.test.ts apps/web/src/components/ChatView.logic.test.ts

### T-05 Enter to queued or steering without a blocking step
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/operations/commands.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerPrimaryActions.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/operations/commands.test.ts packages/client-runtime/src/operations/commands.performance.test.ts

### T-06 CPU wins outside 2030
- AC: AC-04 | Files: .specweave/increments/2035-fleet-perf-typing-latency/reports/cpu-wins.md | Test: test -s .specweave/increments/2035-fleet-perf-typing-latency/reports/cpu-wins.md

### T-07 Higgsfield first for heavy renders, in every project and the personal assistant
- AC: AC-07, AC-08 | Files: .specweave/increments/2035-fleet-perf-typing-latency/reports/media-and-placement.md | Test: test -s .specweave/increments/2035-fleet-perf-typing-latency/reports/media-and-placement.md

### T-08 Measure both builds, review and deliver
- AC: AC-01, AC-02, AC-03, AC-04 | Files: .specweave/increments/2035-fleet-perf-typing-latency/reports/results.md | Test: test -s .specweave/increments/2035-fleet-perf-typing-latency/reports/results.md
