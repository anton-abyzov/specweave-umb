# 2033 release check

Machine: m4. Date: December 24, 2026 (evening, EST).

## Delivery

| Step | Result |
|---|---|
| Pull request | https://github.com/anton-abyzov/persi/pull/2028, merged as `fd0c9f76678b6257bd4e5c466941d96d53ebeb3e` |
| Required CI | Green on head `1472f427ddec8799aab3463db61edc7d30444513` |
| Independent review | Gemini 4 Neon on Antigravity, 3 rounds: fix first, fix first, ship (`reports/reviews/`) |
| Urgent release | https://github.com/anton-abyzov/persi/actions/runs/51701107539 |
| Release | Persi 1.3.32, https://github.com/anton-abyzov/persi/releases/tag/v1.3.32 (`request-release.sh --released` confirms the merge commit is in it) |

## Checks on the released build

The installed app on m4 was still 1.3.29 and no update was forced. The checks ran on the released
server file `studio-1.3.32-3656383f7ba0.tar.gz` (SHA-256 matched `SHA256SUMS`), started as a private copy
with its own data folder and port 8399 under
`~/.specwithcode/m4/scratch/2026-12-24-2033-missing-folder/release-1.3.32/`.

Disposable project "Missing folder check": folder `work/proj`, a symlink to `work/target`, with the
target removed.

| Check | Result |
|---|---|
| Root thread, folder missing | Passed. The agent ran in `home/project-workspaces/<project id>`, said the link target is missing and named both paths. |
| Nothing created at the missing path | Passed. `ls -la work` after each run shows only the dangling link. |
| Folder returns | Passed. After `work/target` was restored, the next turn of the same thread ran in `work/target` and listed its file. |
| Routine, folder missing | Passed. A manual routine ran in the app folder and its last run reads `succeeded`. |
| Coordinator turn | Not checked on the released build. See limits. |
| Banner and error card | Not checked on the released build. Checked headless on the branch build: `reports/ui/`. |

## Limits

- The coordinator turn and the banner were not seen on the released build. The headless run opened
  `/projects/<project id>` and got "Project unavailable"; the page needs the logical project id, and
  the private copy was stopped before a retry. Coordinator behaviour is covered by tests
  (`ProjectCoordinatorService.test.ts`), and a coordinator uses the same run-folder resolver as the
  root thread checked above.
- The installed app on m4 has not been checked: it was on 1.3.29 for the whole run.
- A routine with an existing failure streak was tested in the suite only
  (`RunFailureBreaker.dispatch.test.ts`, `ScheduledTaskService.routines.test.ts`).

## Incident during the check

The private copy stopped two processes that belonged to another thread of the installed app
(`redesign-seo-opus56-20261224`), logging "stopping processes a finished thread left behind" with
reason `unknown`:

- PID 50788: `python3 -m http.server 4335 --bind 127.0.0.1 --directory /tmp/aire-0007/review/dist`
- PID 71393: `python3 -m http.server 4336 --bind 127.0.0.1 --directory /tmp/aire-0007/sim/dist`

I stopped the private copy by PID as soon as this was found and removed its data folder. The cleanup in
`apps/server/src/resourceTelemetry/LeftoverProcesses.ts` stops a process tagged with a thread whose state
it reads as `unknown`, and a second copy has no record of the first copy's threads. This is not part of
this fix. Do not run a second copy on a machine with live threads until that is fixed.

## Still owed

The coordinator turn and the banner on the installed app, once m4 runs 1.3.32. m4 stayed on 1.3.29
through 1.3.30 and 1.3.31, so it takes the update only when the app is quit and reopened or the update
is accepted there. T-09 stays open until then.

Log: `~/.specwithcode/m4/scratch/2026-12-24-2033-missing-folder/release-1.3.32/serve.log`
