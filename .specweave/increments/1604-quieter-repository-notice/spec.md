# Quieter notice when project folders are behind origin

## Problem

A thread's first turn fetches every repository of its project and then lists each folder that lacks commits from origin's default branch: "Didn't update specweave: another thread is working in it." The owner keeps seeing these lists. Increment 1204 removed the pull for safety, so the app only fetches and "Didn't update" announces a step that no longer exists. "Another thread is working in it" shows for nearly every clean folder. The list repeats whenever one number changes. On M5, 344 notices came in 16 days, 48% of them in threads that have their own worktree. Investigation: `.specweave/reports/threads/2026-12-02-why-threads-start-didnt-update-b24dd4-ba3581.md`.

## Scope

In: the first-turn repository notice on the server, how the web app and the React Native mobile app draw it, and the user guide line that quotes it. Out: automatic pulling (1204 stands), any switch, stash or commit by the app, the fetch itself, the native iOS and Android apps (they print a notice's whole message, so they show the summary with its list below), the sw-easychamp repositories.

## Acceptance Criteria

- [ ] AC-01: A thread with its own worktree gets no notice about folders that are behind. Real problems still show there as a warning.
- [ ] AC-02: A thread in the project folder gets one line, such as "14 folders are behind origin. Nothing was changed.". On the web it is grey, not a warning, and a click shows each folder with its branch and how many commits it is behind. The mobile app shows the same one line.
- [ ] AC-03: No text says "another thread is working in it" or "Didn't update". A clean folder says how many commits it is behind, whether or not a thread runs in it.
- [ ] AC-04: Each folder and reason is mentioned at most once in 24 hours per project. Changed counts or branch names do not repeat it, and neither does an app restart. A new folder or reason is mentioned alone.
- [ ] AC-05: An origin that cannot be reached, a folder Git could not check and a check that ran past 30 seconds stay visible as warnings, in their own row, with the same 24-hour rule.
- [ ] AC-06: The first turn still only fetches: branch, index and files stay as they were.
- [ ] AC-07: The change is merged and in a released app version.

## Approach

`apps/server/src/fleet/repositorySync.ts`: every outcome that lags carries `behind` and the branch; `in-use` goes away with `foldersOverlap`. A branch whose distance cannot be read becomes `failed`. `repositorySyncNotice` returns entries with a key (path and reason) instead of text. `apps/server/src/project/ProjectRepositorySync.ts`: filters entries against a 24-hour memory in `repository-notices.json` in the state folder, then writes up to two notices: `repositories-behind` (summary, blank line, list) and the existing `repositories-synced` signal for problems. `busyFolders` goes away. The web row already shows a notice's first paragraph and opens the rest on click, and its warning colour depends on the item id, so `session-logic.ts` only needs the new signal.

Rejected: a severity field on the turn item. It would change the wire contract for one row. Risk: an older client shows the new notice as a warning with the same short line.

## Decisions

### Asked
- D-01: do not bring back automatic pulling, and leave the sw-easychamp repositories alone (owner, through the coordinator).
### Defaulted (change any before sw-do)
- D-02: warnings also show in threads with their own worktree. A thread launched while origin is down relies on its first turn to say so (`ThreadLaunchService.ts`).
- D-03: the 24-hour memory is a file, because the app restarts with every release. If the file cannot be read or written, the memory lasts until the restart.
- D-04: a row that a worktree thread hides is not counted as mentioned.
- D-05: the reason is the kind of state (behind, behind with uncommitted changes, behind on another branch, behind with local commits, unreachable, not checked).
### Open
- none

## Tasks

### T-01 Server: one calm notice, its daily memory and separate warnings
- AC: AC-01, AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/repositorySync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/repositorySync.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRepositorySync.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/ProjectRepositorySync.test.ts, repositories/anton-abyzov/specwithcode/docs/user/add-a-machine.md | Test: cd repositories/anton-abyzov/specwithcode/apps/server && npx vp test run src/fleet/repositorySync.test.ts src/project/ProjectRepositorySync.test.ts

### T-02 Web and mobile: grey one-line row
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/session-logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/session-logic.runtime-diagnostics.test.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/lib/threadActivity.ts, repositories/anton-abyzov/specwithcode/apps/mobile/src/lib/threadActivity.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && npx vp test run src/session-logic.runtime-diagnostics.test.ts

### T-03 Merge and release
- AC: AC-07 | Files: .specweave/increments/1604-quieter-repository-notice/reports/release.md | Test: test -s .specweave/increments/1604-quieter-repository-notice/reports/release.md
