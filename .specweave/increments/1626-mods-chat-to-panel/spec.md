# Mods 2.0: ask an agent for a panel and it appears, shared with the team

## Problem

SpecWithCode 1.1.28 ships sandboxed Mods (`docs/studio/mods.md`), but nobody can get one by asking for it. Installing a mod means copying a folder into `<studio home>/userdata/mods/`, running `specweave-studio mods validate` and approving in Settings > Mods. The web never hears that mod files changed, so there is no hot reload. A mod can draw only `Box`, `Text` and `Button`, reads only sessions and SpecWeave progress, and its pane is a modal dialog. A page made with `html_render` lives in the transcript or its own window, never beside the chat. A team cannot share a mod through the repository.

The research (`.specweave/reports/threads/2026-12-04-community-plugins-agent-built-ui-fa9f87-4792c6.md`) found that bb and Claude Code Mods win attention with "ask the agent, the panel appears" and "share it with the team", both with full-trust code. SpecWithCode has the stronger sandbox and none of the last mile.

## Scope

In: an agent proposes a mod from chat and a person approves it with one click; hot reload; project-shared mods in `<project>/.specweave/mods/<name>/`; three read-only powers (`usage:read`, `git:read`, `artifacts:read`); four UI elements (`Table`, `Badge`, `Progress`, `Sparkline`); an `html_render` page pinned as a tab in the right panel; the `sw-mod-author` skill in vskill; a demo clip.

Out: the public catalog and starter mods (1627); Workflow Recipes (1628); any network, file or action power for mods; running a mod before approval; mods of a machine other than the client's primary one; theme mods.

## Acceptance Criteria

- [ ] AC-01: An agent's `mod_propose` call with a valid manifest and module shows one card in that thread naming the mod, its description, each permission in words and the SHA-256; an invalid proposal returns its problems to the agent and shows no card.
- [ ] AC-02: Approve on that card is accepted only from a person (never an agent, a routine or code, also under Full access) and approves exactly the hash shown; if the files changed since, nothing is approved and the card says so.
- [ ] AC-03: Within 2 seconds of approval the mod runs in every open client of that machine without a page reload, and its pane opens beside the chat; editing an approved mod's files shows "Changed, paused" and stops it within 5 seconds.
- [ ] AC-04: A mod folder committed at `<project>/.specweave/mods/<name>/` appears as "pending" on a teammate's machine with a quiet "This project includes N mods" notice; it never runs until that person approves its exact hash on that machine, and an approval on one machine is not carried to another.
- [ ] AC-05: A mod with `usage:read`, `git:read` or `artifacts:read` receives bounded summaries (usage percent and reset per provider; branch, ahead/behind, changed-file count and pull request state per project; artifact titles and kinds) and never file paths, file contents, account identifiers, tokens or message text; without the permission the call is refused.
- [ ] AC-06: `Table`, `Badge`, `Progress` and `Sparkline` draw with the workbench's own components inside the existing tree limits; unknown props are dropped and text is never rendered as HTML.
- [ ] AC-07: "Pin to side panel" on an `html_render` page opens it as a tab in the right panel, in the same sandboxed frame as the transcript copy, and the tab is still there after the app restarts.
- [ ] AC-08: `scripts/studio-mods/verify.mjs` passes with new probes: a proposed mod cannot approve itself, a project mod does not run unapproved, and a mod holding all six permissions still cannot reach the network or navigate.

## Approach

All code is read from app `origin/main` at `4ea709b8b`. New code goes in new modules: `OrchestratorMcpService.ts` (5,165 lines), `MessagesTimeline.tsx` (7,545) and `RightPanelTabs.tsx` (1,593) are over the 1,500-line limit already and only get a call site.

Four app pull requests and one vskill pull request, each from its own worktree on `origin/main`:

1. **Mod v1.1 surface** (app). `packages/contracts/src/mods.ts` gains the three permissions and the summary schemas. `apps/web/src/mods/protocol.ts` allows the four elements and the three requests; `ModPanes.tsx` draws them. Usage comes from `UsageService.readSummary` and `ServerProvider.usageLimits`, Git from `VcsStatusBroadcaster` and `PullRequestService.summary`, artifacts from the client's `collectThreadArtifacts`. The server builds the usage and Git summaries in new files under `apps/server/src/mods/` so the bounding is tested in one place.
2. **Chat-to-mod loop** (app). A `mod_propose` tool in a new `apps/server/src/mcp/toolkits/mods/` toolkit takes `{name, manifest, source, scope: "machine" | "project"}`, validates with `inspectModFolder`'s rules, writes the folder as pending and records a card with id `mod-approve:<name>:<sha256>`. That prefix joins `isPersonOnlyQuestionCard` (`packages/contracts/src/cardAnswerProvenance.ts`), so `CardAnswerGate` refuses code. The card (`apps/web/src/mods/ModApprovalCard.tsx`) calls `mods.approve` with the hash it shows. A `mods.changed` push (new `apps/server/src/mods/ModsWatcher.ts`, a debounced watch of the mods folders) makes every client re-list; `ModsHost` starts, restarts or stops frames from the new list. Panes move from the modal dialog to a right-panel tab (`mod-pane` surface in `rightPanelStore.ts`), keeping the dialog on narrow screens.
3. **Project-shared mods** (app). `readModsDirectory` also reads `<project>/.specweave/mods/` of each project on the machine. Entries carry `scope` and `projectId`. Approvals stay in `mod-approvals.json` on the machine, keyed by scope, project and name. The notice is a line in the project header that opens Settings > Mods filtered to the project.
4. **Pinned pages** (app). A `page` surface kind in `rightPanelStore.ts` holding the `HtmlRenderReference`; `HtmlRenderFrame.tsx` gets the button; the tab renders the same frame component.
5. **`sw-mod-author` skill** (vskill, `plugins/productivity/skills/sw-mod-author/`), per the skills source-of-truth rule: authored in vskill with `metadata.version`, installed per machine. It teaches the manifest, events, `$`, elements, limits and permissions, and ends by calling `mod_propose`.

Order: 1, 4 and 5 start together. 2 starts together with them and owns `StudioMods.ts`; 3 follows 2 because both change discovery and approval keys. The demo clip is recorded headless from a build that has 1 and 2.

Rejected: a live preview that runs the mod before approval (it would run unapproved code, so the card shows the description, permissions, hash and source instead); a new `specwithcode://` scheme (the registered `studio://` scheme is enough, used in 1627); syncing approvals between machines (approval is per machine by design).

Risks: a file watcher on project folders is costly in large repositories, so the watcher watches only the `.specweave/mods` folders, never the tree. `git:read` must not leak branch names of projects the mod's user cannot see; the summary covers only projects of this machine, as `specweave:read` does.

## Review

Adversarial review of every pull request on Gemini 4 Neon (GitHub Copilot Enterprise), then GPT-6.2 Sol if Neon is unavailable. Never Grok 4.7.

## Decisions

### Asked
- none. The owner's rule is to take the recommended option; the research recommended this MVP.

### Defaulted (change any before sw-do)
- D-01 No code runs before approval. The card previews the description, permissions, hash and source, not a live pane. Keeps the 1.1.28 rule "a mod runs only after you approve its exact contents".
- D-02 The approval card is person-only (1550 rules), also under Full access.
- D-03 A project mod is approved per machine and per person's click; approvals never sync.
- D-04 The three new powers are read-only summaries with no paths, contents or account identifiers. Network and action powers stay out.
- D-05 Three increments, not one: 1626 (app loop), 1627 (catalog), 1628 (recipes), so each stays within eight acceptance criteria.
- D-06 The skill is named `sw-mod-author` and lives in vskill `plugins/productivity`, though the `sw-` prefix is otherwise SpecWeave's, because the task names it and the source-of-truth rule puts public skills in vskill.
- D-07 Mod panes open in the right panel instead of a modal dialog.

### Open
- none

## Tasks

### T-01 Mod v1.1 contract, powers and elements
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/mods.ts, repositories/anton-abyzov/specwithcode/apps/web/src/mods/protocol.ts, repositories/anton-abyzov/specwithcode/apps/web/src/mods/protocol.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/mods/ModPanes.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/mods/ModDataFeeds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/ModUsageSummary.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/ModGitSummary.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/ModSummaries.test.ts, repositories/anton-abyzov/specwithcode/docs/studio/mods.md | Test: cd repositories/anton-abyzov/specwithcode/apps/web && vp test run --project unit src/mods && cd ../server && vp test run src/mods

### T-02 Propose tool, person-only approval card and hot reload
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/mods/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/mods/handlers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/mods/handlers.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/StudioMods.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/ModsWatcher.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.ts, repositories/anton-abyzov/specwithcode/apps/web/src/mods/ModApprovalCard.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/mods/ModsHost.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/mods/modsStore.ts, repositories/anton-abyzov/specwithcode/apps/web/src/rightPanelStore.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && vp test run src/mcp/toolkits/mods src/mods src/orchestration-v2/CardAnswerGate

### T-03 Project-shared mods
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/mods/StudioMods.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/ProjectMods.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mods/ProjectMods.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/mods.ts, repositories/anton-abyzov/specwithcode/apps/web/src/mods/ProjectModsNotice.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/server && vp test run src/mods src/cli/mods

### T-04 Pin an html_render page to the right panel
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/HtmlRenderFrame.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/PinnedPageTab.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/pinnedPages.ts, repositories/anton-abyzov/specwithcode/apps/web/src/pinnedPages.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/web && vp test run --project unit src/pinnedPages

### T-05 sw-mod-author skill
- AC: AC-01 | Files: repositories/anton-abyzov/vskill/plugins/productivity/skills/sw-mod-author/SKILL.md, repositories/anton-abyzov/vskill/plugins/productivity/skills/sw-mod-author/references/api.md, repositories/anton-abyzov/vskill/plugins/productivity/skills/sw-mod-author/evals/evals.json | Test: npm --prefix repositories/anton-abyzov/vskill run lint:skills-spec

### T-06 Sandbox verification probes
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/scripts/studio-mods/verify.mjs | Test: cd repositories/anton-abyzov/specwithcode && node apps/server/scripts/cli.ts build && node scripts/studio-mods/verify.mjs "$HOME/.specwithcode/m4/scratch/2026-12-04-1626-mods-verify"

### T-07 Demo clip: ask for a panel, it appears
- AC: AC-01, AC-03 | Files: .specweave/increments/1626-mods-chat-to-panel/reports/demo-ask-for-a-panel.mp4, .specweave/increments/1626-mods-chat-to-panel/reports/demo-notes.md | Test: ffprobe -v error -show_entries format=duration -of csv=p=0 .specweave/increments/1626-mods-chat-to-panel/reports/demo-ask-for-a-panel.mp4
