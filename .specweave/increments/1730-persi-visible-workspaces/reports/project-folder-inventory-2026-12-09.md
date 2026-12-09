# Project folder inventory, every machine (December 9, 2026)

Read-only checks: `project list --json` per machine, `db query` for hidden and deleted rows, `test -d` per folder.

Worker threads: m4 `mcp:dcb526f5-e579-4232-8e9d-87b36230216b`, m1 `mcp:8c48c645-1489-41a7-a448-9581a94a9908`, m3 `mcp:243472d3-d8bc-4306-a494-0bb47dbb97a2`, linux-mini `mcp:479a4139-1c25-4f04-82a4-18486c3b2098`, win `mcp:bb5ad594-6410-49a5-8d30-20b9edc95d9a`.

## Summary

| Machine | App (CLI) | Projects | Folderless | Folder missing | `project-workspaces/` |
|---|---|---|---|---|---|
| M5 | 1.1.65 | 8 | 1 (cyber-security) | 0 | 1 entry |
| m4 | service 1.1.63 (release status); bundled CLI and PATH CLI print 1.1.53 | 20 + Persi (hidden) | 0 | 5 | none |
| m1 | 1.1.53 (app bundle `CFBundleShortVersionString`) | 12 | 0 | 0 | none |
| m3 | 1.1.63 | 5 | 0 | 0 | none |
| linux-mini | server 1.1.53 (running `runtime/versions/1.1.53`) | 10 + Persi (hidden), 4 deleted | 0 | 0 live | none |
| win | 1.1.63 | 3 | 0 | 0 | none |

## Is anything not migrated?

The folder-optional concept (1700, v1.1.59) never converts existing projects: a project keeps the folder it was made with. Every project with code should keep its folder (Git, worktrees, the Board need one), so folder-bound is correct for all of them. Only M5 has a folderless project, and PR #1428 moves its workspace to `~/Persi/Projects` with the next release.

Not covered by PR #1428:

1. **Named projects the app made** live in `~/.specwithcode/<machine>/projects/<slug>` (`apps/server/src/project/ManagedProjectFolders.ts`): Persi on m4 (`.../m4/projects/aide`), First feature on m4, Persi on linux-mini (`.../minisforum/projects/percy`). They are real Git repositories, so folder-bound is right; showing them under `~/Persi/Projects` is a second data migration and needs Anton's approval.
2. **Projects whose folder is gone** (m4): emergeAmergicas_hackathon, emergeAmericas_hackathon2 (`~/Projects/_events/...`), hello-handoff and greet-app-demo (`~/.specwithcode/m4/scratch/2026-10-30-...`), AI Resets (`~/Projects/github/ai-reset`). Same failure class as the linux-mini `/srv/work` case (owned by the 1727/1729-machine-repository-resolution takeover thread).
3. **Leftovers**: m1 still registers `specwithcode-dev` (`/Users/antonabyzov/specwithcode-dev`, retired) and four greet-app demo projects, one pointing into an m4-named folder; linux-mini has two "No project" scratch entries (`ministorm` and `minisforum`) and two test projects in m4-named folders; m3 has an EasyChamp copy bound to `userdata/machine-handoffs/git/fe4f217f-.../workspace`.
4. **Old apps**: m1 runs app 1.1.53 (bundle version), before folder-optional projects (1.1.59); linux-mini's running server is 1.1.53 (its service launcher is still 1.0.349). m4's running service is 1.1.63 though its CLIs print 1.1.53. The v1.1.65 release run for Windows and Linux is red, so linux-mini and win get no newer build until it is fixed (release owner).

Removing leftovers discards local data, so it waits for Anton.

## Cleanup done on m4 (owner decisions, December 9, 2026)

Thread: `mcp:e487eb90-fc66-42fd-8974-aeee68545c62` on m4.

| Project | Decision | State at 07:12 UTC |
|---|---|---|
| hello-handoff | delete with its 4 test threads | deleted |
| emergeAmergicas_hackathon | delete (no threads) | approval card open |
| greet-app-demo | delete (no threads) | approval card open |
| emergeAmericas_hackathon2 | keep: real hackathon project | code re-cloned from `anton-abyzov/specwithcode-hackathon` (`1420998`) into `/Users/antonabyzov/Projects/github/_events/emergeAmericas_hackathon`; change-folder card open |
| AI Resets | keep | unchanged |
