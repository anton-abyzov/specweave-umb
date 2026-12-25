# Make the Persi desktop app at least 5 times more CPU-efficient with many tasks running

## Problem

With several tasks running, Persi makes the Mac hard to use and switching threads is slow. On December 24, 2026 the installed 1.3.29 on M5 (18 cores, 128 GB, load average 20 to 41 from other work) had used 686 minutes of CPU in the window process and 455 minutes in the server over about 16.5 hours: 69% and 46% of a core on average, with peaks above 200%.

A live JavaScript profile of that running app (40 s, no restart) names the cause for the first time. Earlier increments (1605, 1608, 1773, 1774, 1748, 1805, 1866, 1894, 1901) only had native samples, which cannot name JavaScript functions.

| Measured on the live window | Result |
|---|---|
| Main thread busy | 21.9 of 40.2 s (54%); every other thread of the process under 2% |
| React renders | 17.5 of the 21.9 s, all synchronous |
| `ThreadsPane` | 6.7 s |
| `StudioSidebar` | 2.7 s |
| `CoordinatorConversation` | 2.2 s |
| `ProjectWorkspaceSurface` | 1.6 s |
| Garbage collection | 1.3 s, on a 1.4 GB heap |
| Blocks of more than 200 ms | 22, together 18.4 s; the longest 4.6 s |
| WebSocket traffic | 19.9 MB in 40 s, 17 MB of it whole provider-status lists; every pushed event arrives twice |

Every small server event (about one a second) becomes one or more synchronous renders that recalculate everything for the project's 2,563 unarchived threads. All of it runs on one thread, so spare cores and memory do not help and a click waits for the block to end.

## Scope

In: the window's reaction to background updates (thread list, sidebar, coordinator page, project page, provider status), duplicate and oversized pushes, background polling, the matching server work, and heap sampling. Out: new features, visual changes, database migrations, provider processes, preview tabs that outlive a turn, iPhone and Android.

## Acceptance Criteria

- [ ] AC-01: On the same seeded workload (a project with about 2,500 unarchived threads, its page open, several tasks streaming), the window process uses at least 5 times less CPU per minute than 1.3.29. The measured ratio is reported whatever it is.
- [ ] AC-02: On that workload background updates cause no main-thread block over 200 ms in the median run, and the time from clicking a thread to its content showing (median and 95th percentile) is reported for both builds and is lower.
- [ ] AC-03: On that workload each server event reaches the window once, provider-status bytes per minute fall at least 5 times, and server CPU per minute is reported for both builds and is lower.
- [ ] AC-04: Statuses, groups, counts, attention, mention links and pull request chains are identical to the old calculation for generated thread sets, and a changed thread still shows its change.
- [ ] AC-05: JavaScript heap and process memory on that workload are not higher than in 1.3.29, a running thread left open does not keep its old renders in memory, and heap sampling stops by itself.
- [ ] AC-06: After the scheduled release the installed build on M5 is measured with the same tools as the 1.3.29 capture, and the before and after report is saved.
- [ ] AC-07: A settings change while a write transaction runs never stops the server: a test with the real settings service, file watcher and database passes, and the log names a transaction that keeps the database write lock.
- [ ] AC-08: On a Mac where agents keep every core busy, the server's main thread gets the CPU time it asks for (share of a core and thread-open time reported before and after), the agents keep their ordinary rank, and a Mac that refuses the new start command still starts its server. An agent that lists, launches, routes, delegates or reviews threads never makes the server read every thread again: a call on 5,000 threads takes at least 20 times less server CPU than before, returns what a full read returns, shows a thread saved just before the call, and lists archived threads when asked.

## Approach

1. Make each update cost what changed, not what exists: index lookups by key, keep each thread's derived facts with the thread object, and share one calculation between the components that need it.
2. Send each update once and only the part that changed.
3. Keep the user's own actions first: lists show the progress of running threads together, about once a second, and rest longer after an update that was slow to render. Every other change shows at once. Stored state, open threads and alerts follow every event.
4. Move or cache repeated server work (model identity, worktree scans, provider status comparison).
5. Keep selectors that depend on what is inside the page off the page root: one of them made every added button or icon restyle the whole window.
6. Let old renders go: a function React keeps between renders holds the whole scope of the render that made it, so renders chain back to the first one. A build step gives each kept function only the values it names. The app's own memory record keeps 64 frames per allocation: Electron drops a deeper profile without an error, and the recorder then sampled the window until it closed.
7. No waiting under the database write lock: on December 24, 2026 the live server stood still from 23:50:07 to 01:03:16, because a transaction waited for a settings reload that itself waited for that transaction's lock.
8. Give the server its turn on a busy Mac. macOS ranks a child process like every agent and build, so with 65 to 91 programs wanting 18 cores the live server was ready to run for 48.9 of 49.4 seconds and got 14.4 seconds of CPU. The window is ranked as an app and lost nothing. `nice` changes nothing on macOS 27.3; `taskpolicy -a` starts the server with an app's rank.
9. Give agents the snapshot the background sweeps already keep. On the live 1.3.33, four coordinators that resumed together asked for the thread list and held the server for 8 seconds, because each call read all 5,663 threads, and the archived ones twice. A caller waits for one running read at most, however many writes land meanwhile.
10. Let the window spend memory to save CPU. With the renders gone, V8's garbage collection was a third to a half of the live window's remaining work: V8 keeps the heap small, and a hidden window gets a mode that collects every 6 seconds on the window's own thread. Persi's windows now ask V8 for room: 32 MB for new objects and a heap that may double before a full collection.
11. Use the time a click takes. A thread's messages are requested only after the click, and the window waits about 65 ms for them with nothing to do. A mouse button stays down for about that long, so the request starts on the press.
12. Let the window rest while a running thread is open. A light that moved over the running tool's name asked the window's main thread for a new picture 120 times a second, for as long as the tool ran, and each step of the thread read the Markdown of all its replies again for the files menu. The light now moves on the graphics side in 30 steps, and each reply is read once.
13. Draw a step once. One step of an agent reaches an open thread as two to four events within milliseconds, and each of them drew the conversation. They wait 16 ms for each other, and after a drawing the thread rests nine times as long as it took.
14. No light for nobody. A pulsing dot keeps the window, browser and graphics processes working 120 times a second, also behind the app the person works in. The working lights stand still after another app has been in front for ten seconds.
15. Draw one step one time. An agent's step drew the open conversation up to four times: a hook that got a new but equal list made a new state object, the page followed the thread's status although only its time stamp had moved, three parts of the page read the whole thread to show one field of it, the list reported unchanged measurements about 40 times a second, and the model picker set its clock after each drawing. Each part now follows only what it shows.

The benchmark runs both builds headless on the same seeded scratch data and replays the same event stream, so the ratio compares like with like. The work came first and the server's rank last (T-12): a higher rank alone would only have hidden the same answers being recalculated. Rejected for the rank: a fixed thread priority through a native call works as well, but native code does not load in the app's startup path.

Risks: a cached value that misses an input shows a stale status. Every cache is keyed by the immutable object it derives from, and AC-04 compares it with the old calculation. A paced list could show an old state: only progress fields may wait, and a late update always reads the newest state.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Kind of release → the scheduled one; no urgent request (Anton's standing rule).
- D-02 Delivery → one pull request per layer, so each can be measured and reverted alone: connections (#2018), page calculations (#2029), page background (#2031), paced lists (#2032), server sweeps (#2035), Git settings reader (#2036), row counters and message text (#2038), window memory (#2037), settings freeze (#2046), server CPU rank (#2047), agents' thread lists (#2048), callers waiting for a thread list (#2052), the window's memory record (#2053), room for the window's heap (#2055), updates that cost what they changed (#2057), threads that load on the press (#2059), an open running thread that lets the window rest (#2062), steps that are drawn together (#2063), working lights that rest (#2064), one drawing per step (#2066).
- D-03 Lists may show a running thread's progress up to one second late (five while the window is hidden) → a person cannot read faster than that, and nothing that asks for attention waits.
- D-04 The working lights stand still while another app is in front for more than ten seconds → the status, its color and the counting time still show that an agent works, and spinners keep turning.
- D-05 The status of an open running thread shows its progress together with the lists, at most one second late → a new message, a question, an end or a stop still shows at once.
- D-06 AC-06 is met only by an installed app that holds all 20 pull requests → 1.3.35 does, and it runs on M5 since December 25, 2026, 3:01 PM ET. It was measured in its first hour without a restart. The earlier readings of 1.3.33, with 7 of them, stay in the report.
- D-07 AC-08 holds the former AC-09 word for word (its second sentence) → SpecWeave closes an increment with at most 8 criteria, and both are about a server that answers agents on a full Mac. Nothing was dropped. T-12 covers the first part, T-13 the second.
- D-08 AC-04 is met with two known differences in mention links → a title that starts inside a word no longer hides the title after it, which is a repair, and Turkish and Greek letters whose lower case has another length can match differently. The drawn thread list (statuses, groups, counts), attention and pull request chains were the same in every comparison (`reports/results.md`, "The same answers as before").
### Open
- none

## Tasks

### T-01 Record the before state and build the benchmark
- AC: AC-01, AC-02, AC-03, AC-05 | Files: .specweave/increments/2030-persi-desktop-cpu-5x/reports/before.md | Test: test -s .specweave/increments/2030-persi-desktop-cpu-5x/reports/before.md

### T-02 One connection per machine and small provider-status updates
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/main.tsx, repositories/anton-abyzov/specwithcode/packages/shared/src/providerStatusPatch.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/rpc/session.ts, repositories/anton-abyzov/specwithcode/apps/server/src/ws.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/rpc packages/shared/src/providerStatusPatch.test.ts

### T-03 Thread list, project page and conversation keep what an update did not change
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorConversation.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/plainThreadMentions.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusCache.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadPullRequests.ts, repositories/anton-abyzov/specwithcode/apps/web/vite/compiledComponents.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/shell/ThreadsPane.test.tsx src/studio/plainThreadMentions.test.ts src/components/studio/ProjectWorkspace.test.tsx

### T-04 One attention calculation for sidebar and project page
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttentionGroups.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/projectAttention.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectAttentionScope.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectAttentionGroups.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/StudioSidebar.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/studio/projectAttentionGroups.test.ts

### T-05 Provider checks and polls render only where their answer shows
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/presentation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/providerLabels.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/queryAnswer.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/fleet.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/state src/studio/fleet.test.ts

### T-06 Lists show the progress of running threads together
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/backgroundGate.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadShell.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadShell.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/listGate.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/threadShell.test.ts

### T-07 Server sweeps read only what can have changed
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ProjectionStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ShellStream.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectBoard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/IncrementCopies.ts, repositories/anton-abyzov/specwithcode/apps/server/src/worktreeCleanupSweep.ts, repositories/anton-abyzov/specwithcode/apps/server/src/vcs/GitVcsDriverCore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/ProviderRegistry.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/ProjectBoard.test.ts apps/server/src/worktreeCleanupSweep.test.ts apps/server/src/orchestration-v2/ShellStream.test.ts apps/server/src/orchestration-v2/MachineLimitHandoff.trigger.test.ts apps/server/src/provider/ProviderRegistry.test.ts

### T-08 Old renders leave memory and heap sampling stops by itself
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/vite/scopeFreeCallbacks.ts, repositories/anton-abyzov/specwithcode/apps/web/vite/scopeFreeCallbacks.test.ts, repositories/anton-abyzov/specwithcode/apps/web/vite.config.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/telemetry/RendererHeapProfile.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run vite/scopeFreeCallbacks.test.ts

### T-10 An added button or icon does not restyle the whole window
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/styles/ambient.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/ui/sidebar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/designTokens.guard.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/designTokens.guard.test.ts

### T-11 A settings change never freezes the app
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/serverSettings.ts, repositories/anton-abyzov/specwithcode/apps/server/src/serverSettings.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/InactiveThreadArchiveGuard.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/nodeSqliteClient.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/nodeSqliteClient.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/serverSettings.test.ts packages/shared/src/nodeSqliteClient.test.ts

### T-12 The server gets an app's share of the CPU on a busy Mac
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/DesktopBackendConfiguration.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/backend/DesktopBackendConfiguration.test.ts, repositories/anton-abyzov/specwithcode/docs/internals/overview.md | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/backend/DesktopBackendConfiguration.test.ts

### T-13 Agents that list threads do not hold up the app
- AC: AC-03, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ShellSnapshotCache.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ShellSnapshotCache.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadManagementService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/OrchestratorMcpThreadList.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/orchestrator/federatedProjectThreads.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/orchestration-v2/ShellSnapshotCache.test.ts apps/server/src/mcp/toolkits/orchestrator/federatedProjectThreads.test.ts

### T-14 The window's JavaScript engine gets room instead of collecting all the time
- AC: AC-01, AC-02, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/electron/ElectronProtocol.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopWindow.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/DesktopProjectWindow.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/desktop/src/window/DesktopProjectWindow.test.ts apps/desktop/src/window/DesktopWindow.test.ts

### T-15 An update costs what it changed, not every thread
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadAnswers.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadAnswers.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusEngine.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadStatusCache.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadShell.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspaceSurface.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPane.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadNotificationCoordinator.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/threadAnswers.test.ts packages/client-runtime/src/state/threadShell.test.ts

### T-16 A thread loads while the mouse button is still down on it
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/state/pressedThread.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/pressedThread.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/threads.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ThreadsPaneRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/BoardThreads.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/ThreadLinkChip.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/state/pressedThread.test.ts

### T-17 An open running thread lets the window rest between changes
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/MessagesTimeline.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadArtifacts.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/reasoningPreview.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/reasoningPreview.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/markdown-links.pathlists.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/markdown-links.shorthand.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/markdown-links.ts, repositories/anton-abyzov/specwithcode/apps/web/src/styles/base.css, repositories/anton-abyzov/specwithcode/apps/web/src/threadArtifacts.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/threadArtifacts.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/threadArtifacts.test.ts apps/web/src/components/chat/reasoningPreview.test.tsx apps/web/src/markdown-links.pathlists.test.ts apps/web/src/markdown-links.shorthand.test.ts

### T-18 The steps of an open running thread are drawn together
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/state/listGate.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/threads.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/backgroundGate.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadDetail.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadDetail.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/threadDetail.test.ts packages/client-runtime/src/state/threadShell.test.ts

### T-19 Working lights stand still while another app is in front
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/BackgroundWorkStrip.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelStateTag.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/CoordinatorWorking.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentsChip.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentsChip.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/panes.css, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/shell.css, repositories/anton-abyzov/specwithcode/apps/web/src/lib/visibleAnimation.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/lib/visibleAnimation.ts, repositories/anton-abyzov/specwithcode/apps/web/src/styles/base.css | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/lib/visibleAnimation.test.ts apps/web/src/components/studio/shell/SubagentsChip.test.tsx

### T-20 One step of an open thread is drawn once
- AC: AC-01, AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/ChatView.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelUsage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectRoutedReplies.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectRoutedReplies.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/ProjectWorkspace.test-fixtures.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectThreadHeader.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/ProjectThreadHeader.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/SubagentsChip.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useLoadBalancedEnvironment.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useQuietState.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/entities.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/threadSubagents.ts, repositories/anton-abyzov/specwithcode/apps/web/tests/project-workspace/mocks.tsx, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadShell.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadShell.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/backgroundGate.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadDetail.test.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/state/threadDetail.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/state/threadShell.test.ts apps/web/src/components/studio/ProjectRoutedReplies.test.tsx apps/web/src/components/studio/shell/ProjectThreadHeader.test.tsx

### T-09 Measure both builds, review and deliver
- AC: AC-01, AC-02, AC-03, AC-05, AC-06, AC-08 | Files: .specweave/increments/2030-persi-desktop-cpu-5x/reports/results.md | Test: test -s .specweave/increments/2030-persi-desktop-cpu-5x/reports/results.md
