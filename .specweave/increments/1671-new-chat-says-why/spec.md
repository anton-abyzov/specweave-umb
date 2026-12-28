# New chat says why it cannot start and waits for a busy machine

## Problem

On M5, December 5, 2026, between 6:32 and 6:39 PM Eastern, the owner pressed New chat and got a red toast: "Could not start a chat. No connected machine can start a chat without a project. Open a folder as a project, or reconnect the machine." He read it as a regression in the project feature.

It was not. Evidence on M5:

- The M5 server wrote no trace span from 23:06:43 to 23:39:13 UTC (32 minutes, inside one trace file) while the desktop app kept about 2,000 spans a minute, and the database holds no message between 23:04:52 and 23:39:18 UTC although 7 runs were active. The server was silent, the same class of hang that increment 1668 and app PR #1319 fix. It ended when the owner quit the app at 23:39:06 UTC, which installed 1.1.46.
- "Update downloaded" can only be on screen after the 23:32:45 UTC update check, so the toast fired inside that silence. The message "Copy by yourself…" in the same thread was sent at 22:21 UTC, 70 minutes earlier, and did not cause it.
- The toast comes from one place, `apps/web/src/hooks/useScratchProject.ts`, added on October 25, 2026 (increment 1061 AC-03, app 1.0.78) and unchanged since. It is shown whenever the current machine does not pass a three-part check (connected, permission to change threads, offers a chat folder), with one sentence for every cause.

So the gate did what it was written to do, with words that are false for this case: M5 was the current machine and its own service was not answering, four other machines were connected, and nothing was wrong with projects or folders.

Three more ways to get the same false sentence, found by reading the gate:

1. The permission part is read with `readEnvironmentScope`, a one-time read of a record the app drops after five idle minutes and has not loaded at all right after start. A connected machine then reads as "no permission". `apps/web/src/state/use-orchestration-command.ts` already loads the record before denying; New chat does not.
2. A machine that is still connecting (app start, a short reconnect) fails the check at once.
3. With no current machine and two or more machines able to start a chat, the app says none can.

`chat.newWithoutProject` has the same check and fails with no message at all.

A fifth way showed up in the headless check: for about a minute after a server stops answering, the window still reads it as connected, so the request is sent and never answered, and the toast was "Could not start without a project" with the text `SocketReadError: An error occurred during Read`.

## Scope

In: the New chat action of the sidebar (row and Chats plus) and the `chat.new` and `chat.newWithoutProject` shortcuts: one function that decides, waits a bounded time where waiting helps, and names the real cause when it cannot start. A guard test and a headless check with a stopped server.

Out: the server hang itself (increment 1668, app PR #1319). Starting the chat on another machine (decision 1424: a chat starts on the machine you are working on, never a silent pick). Holding a New chat for minutes until the machine is back. The pickers and command palette entries that read `scratchWorkspaceRootFor` while rendering. Files PR #1319 edits: `apps/web/src/lib/machineStatus.ts`, `apps/web/src/components/ChatView.tsx`, `apps/web/src/components/studio/ProjectWorkspaceSurface.tsx`.

## Acceptance Criteria

- [x] AC-01: With the current machine connected and offering a chat folder, New chat starts even when this window's permission record for that machine is not loaded (never fetched, or dropped after five idle minutes): the record is loaded first, for at most 6 seconds, instead of being read as no permission.
- [x] AC-02: With this window's own machine not connected (its service is busy or not answering), the toast title is "SpecWithCode on this machine is busy", its text says the chat was not started and to try again once it catches up, and it contains none of "without a project", "Open a folder" or "No connected machine". The same holds for a request that was sent while the window still read the machine as connected and was never answered: no toast shows the transport error's own text.
- [x] AC-03: With another machine as the current machine and not connected, the toast names that machine with the app's existing words for its state (for example "Can't reach m4") and says a new chat starts on the machine you are working on.
- [x] AC-04: A current machine that is connecting or reconnecting is waited for, up to 6 seconds; the chat starts if it connects in time, and leaving the page during the wait (also away and back to the same address) starts nothing and shows no toast. The 6 seconds include loading the permission record, and pressing New chat again keeps the first press's clock, so the reason arrives on time however often the control is pressed.
- [x] AC-05: A connected current machine that cannot start a chat says which it is: this connection may not change threads there (or is signed out there), or that machine offers no folder for chats without a project.
- [x] AC-06: With no current machine, no offering machine gives "No machine is connected" (or the one machine's own reason), and two or more offering machines give wording that asks to open a chat or project on the wanted machine, never a claim that none can. Unknown permissions are loaded for every connected machine in one step, and a machine that is still connecting never keeps a connected one from being asked or from starting the chat.
- [x] AC-07: The sidebar New chat row, the Chats plus, `chat.new` and `chat.newWithoutProject` go through one function, and `chat.newWithoutProject` no longer fails without a message. The shortcuts take the machine from the page's address, so a thread page whose machine is away keeps the chat on that machine.
- [x] AC-08: Guard: a table test names every `EnvironmentConnectionPhase` in a typed record and the decision's switch is exhaustive (a new phase fails the typecheck), and it asserts that no outcome for a machine that is not connected contains "without a project", "Open a folder" or "No connected machine"; the headless check `apps/web/tests/chats-new-chat/verify.mjs` stops a real server with SIGSTOP, presses New chat, asserts the busy toast and that no toast on screen blames a project, then resumes the server and asserts a chat opens.

## Approach

1. `apps/web/src/hooks/newChatAvailability.ts` (new, pure): `newChatDecision({ current, machines })` returns `{ start: environmentId }`, `{ wait: environmentId, for: "connection" | "permission" }` or `{ blocked: NewChatBlock }`, and `newChatBlockToast(block)` returns the title and text. Each machine is `{ environmentId, label, isThisMachine, connection, access, scratchWorkspaceRoot }`, where `access` is the existing `EnvironmentScopeAccess` ("granted", "denied", "signed-out", "unknown"). The phase switch is exhaustive. Titles reuse `THIS_MACHINE_BUSY_TITLE` and `machineUnavailableTitle` from `apps/web/src/lib/machineStatus.ts` by import.
2. `apps/web/src/hooks/useScratchProject.ts`: add `startNewChat(current)`; it builds the machines from the latest environment list, follows the decision, and on `wait` either awaits `awaitEnvironmentScope` (permission) or polls the latest list every 250 ms (connection), 6 seconds at most in total, cancelling when the route changes. `reportNoChatMachine` goes away. `scratchWorkspaceRootFor` and `scratchEnvironmentId` keep their meaning for the render-time callers.
3. `apps/web/src/components/studio/shell/StudioSidebar.tsx` and `apps/web/src/routes/_chat.tsx`: call `startNewChat` in place of `scratchEnvironmentId` plus `reportNoChatMachine`; `chat.newWithoutProject` does the same and always takes the key.
4. Tests: `newChatAvailability.test.ts` (table), `useScratchProject.newChat.test.ts` (wait, cancel, permission load), and the SIGSTOP case in `apps/web/tests/chats-new-chat/verify.mjs`.

Rejected: starting on another connected machine from the toast (changes decision 1424, and a chat on a machine the owner did not pick surprised him before); holding the New chat until the machine is back, as PR #1319 does for a send (a chat that opens minutes later takes over the view); making `scratchWorkspaceRootFor` reactive for every picker (wide, and not what failed here).

Risk: PR #1319 is open on the same area. This change imports from `machineStatus.ts` only names that exist on main today and edits none of its files.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01: A new chat starts only on the current machine; no fallback to another machine, no button that starts one elsewhere (decision 1424 stands).
- D-02: Waiting is bounded at 6 seconds, the same bound the permission check already has; nothing is held past that.
- D-03: This window's own machine reads "busy", never offline, using the wording already on main.
- D-04: The server hang is fixed by 1668 / PR #1319, not here.
### Open
- none

## Tasks

### T-01 One pure decision for New chat, with every cause named
- AC: AC-02, AC-03, AC-05, AC-06, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/hooks/newChatAvailability.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/newChatAvailability.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/hooks/newChatAvailability.test.ts

### T-02 New chat loads the permission record and waits for a connecting machine
- AC: AC-01, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useScratchProject.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useScratchProject.newChat.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/hooks/useScratchProject.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/hooks/useScratchProject.newChat.test.ts src/hooks/useScratchProject.test.ts

### T-03 Sidebar and shortcuts use the one function
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/StudioSidebar.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/routes/_chat.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/shell/StudioSidebar.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/studio/shell/StudioSidebar.test.tsx src/routes

### T-04 Headless check with a stopped server
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/chats-new-chat/verify.mjs | Test: cd repositories/anton-abyzov/specwithcode && node apps/web/tests/chats-new-chat/verify.mjs --only fixed

### T-05 Review, merge, release request, close
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: .specweave/increments/1671-new-chat-says-why/reports | Test: green CI on the app pull request head, adversarial review on Gemini 4 Neon
