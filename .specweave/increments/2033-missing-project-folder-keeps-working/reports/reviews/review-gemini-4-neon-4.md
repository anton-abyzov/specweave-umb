<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=2d850c3c74a0afee518a0a097fe9a1d232e4e43b head=1472f427ddec8799aab3463db61edc7d30444513 at=2026-12-25T03:28:11.048Z -->
# Review: 2033 A missing project folder never stops a project (round 4)
Verdict: ship · risk: low · 3 delta items · 0 findings
Reviewer context: new session

Reviewed round 4 closing delta in read-only mode:
- Code diff in `repositories/anton-abyzov/specwithcode`: `c6e06967a6cd0696188f3128232b1c8e7f01718d..1472f427ddec8799aab3463db61edc7d30444513` (1 file).
- Spec AC merge in `.specweave/increments/2033-missing-project-folder-keeps-working/spec.md` (`8fdb2e020e~1..8fdb2e020e`).
- Released-build evidence in `reports/release-check.md`, `reports/release/`, `reports/ui/`, and `reports/verify.md`.

## Round 3 Carryover

- No open blockers from round 3 (`c6e06967a6cd0696188f3128232b1c8e7f01718d`, verdict `ship`).
- Known non-blocking limits remain accepted: `MachineLimitHandoff` probes peers while Team Rules hold; the thread error banner does not recognise failures stored without the code.

## Checked and Clean

- **Code delta (`apps/server/src/usage/ProjectUsageService.test.ts:353`)**: Single test-only addition (`workspaceRoot: "/synthetic-project"`). `routineProject()` in `apps/server/src/scheduledTasks/ScheduledTaskService.test-fixtures.ts:13` was updated to `NodeOS.tmpdir()` for routine-check tests, so setting `/synthetic-project` here restores the synthetic root expected by lines 325-330 and 412-413 without changing any production code or masking a defect. Working tree is clean at `1472f427ddec8799aab3463db61edc7d30444513`, matching the green CI proof in `reports/verify.json`.
- **Spec AC merge (`spec.md:34-40,79-104`)**: The 12 ACs merged cleanly into 7 (`AC-01`←01, `AC-02`←02, `AC-03`←03+04, `AC-04`←05+06, `AC-05`←07+08, `AC-06`←09+10+12, `AC-07`←11). All substantive clauses were preserved, every task `T-01`..`T-09` AC reference was remapped accurately, no stale `AC-08`..`AC-12` references remain, and `reports/verify.md` passes (`7/7` ACs met, `9/9` tasks done, `strictClose.errors: []`).
- **Released-build evidence (`reports/release-check.md`)**: Installed Persi 1.3.32 checks on m4 match `reports/release/banner.png`, `reports/release/banner.txt`, `reports/release/coordinator-reply.png`, `reports/release/coordinator-reply.txt`, and the untouched dangling symlink at `~/.specwithcode/m4/scratch/2026-12-24-2033-missing-folder/release-1.3.32/work/proj` (banner names folder, link target, app run folder, `Relink…`, and `Try again` with no `Clone again`; coordinator answered in 5.3s at 10:22 PM EST naming both paths with no error card). The Limits section accurately separates branch-build UI screenshots (`reports/ui/missing-folder-{deleted,link}-{light,dark}.png`, `missing-folder.json`, visually verified for `Clone again` and `CoordinatorFailureCard`) and suite-only failure-streak coverage (`RunFailureBreaker.dispatch.test.ts`, `ScheduledTaskService.routines.test.ts`). The Incident section matches `serve.log` verbatim (PIDs 50788 and 71393, commands, thread ID, reason `unknown`).

## Findings

None.

Nits: `reports/release-check.md:27-30` private-copy checks (root thread, folder return, manual routine) have no saved output artifacts in `reports/release/` after the private data folder was removed; `reports/release-check.md:52-53` "the error card" covers `CoordinatorFailureCard` in `reports/ui/` while `WorkspaceMissingRecovery` is suite-only; `spec.md:39` shortened old AC-12 by dropping "with screenshots saved in the increment's `reports/`" (screenshots remain present in `reports/ui/` and `reports/release/`).
