# Persi for AI Coding Daily: differentiators, comparison and draft reply

January 2, 2027. Prepared for Anton Abyzov. Nothing has been sent.

## 1. Lead

Persi gives each project one coordinator chat, and it is on by default. It splits the work across Claude Code and Codex workers. When you start a review (automatic review is off by default), a model from a different family checks the result against the spec's acceptance criteria. T3 Code hides its coordinator ("captain") behind a secret phrase in Labs, and Orca marks its orchestration panel "temporarily unavailable". I found no cross-family review gate tied to a spec in either. Persi also starts threads in Supervised mode inside an OS sandbox on macOS and Linux, while T3 Code defaults new threads to Full access and Orca's default chat permission, bots included, is Full access. That is the answer to Povilas: one coordinator, many vendors, a second model checking the first, and safe defaults.

## 2. Povilas's offer

Povilas Korop, AI Coding Daily: 17k+ subscribers, 10k+ views a video, 65k followers on X, an 800-subscriber newsletter. His audience is professional developers, not vibe-coders. He is planning a T3 Code video and asked what makes Persi different from T3 Code, Orca and the rest.

| Format | Price | What it includes |
|---|---|---|
| Dedicated video | $1,000 | 10+ minutes on Persi, also shared on X and in the newsletter |
| In-video mention | $200 | 1 to 2 minutes inside another video, plus a link in the description |
| Fold Persi into his T3 Code video | not priced | Our suggestion only. He did not offer it |

His process: we send the idea and access. He tests it like a real user and sends a draft outline. We agree, then he shoots. He has room almost every day.

**Expected stars** (model: stars per 1,000 views, median views 10k to 13k):

```chart
bars | Expected GitHub stars (median) | stars
Dedicated $1000 low views | 10
Dedicated $1000 high views | 13
Mention $200 low views | 3.6
Mention $200 high views | 4.7
```

- Dedicated: 1.0 per 1,000 views (range 0.28 to 4.4), so about 10 to 13 stars, with a range of 3 to 57. The X post and newsletter add reach the model leaves out.
- Mention: 0.36 per 1,000 views (range 0.08 to 1.6), so about 4 to 5 stars, with a range of 1 to 21.
- Cost per expected star: about $87 for dedicated and about $48 for a mention.

**Recommendation: book the dedicated $1,000 video, as its own episode, after Anton's tests and the blocking fixes in section 5.**

- The strongest point, a coordinator that runs workers on two vendors with a reviewer from a third family, needs about 5 minutes of real work on screen to make sense. A 1 to 2 minute mention can only list features, and on a list Persi looks like one more agent GUI.
- The mention costs less per star, but its upside is small: 21 stars at the top of the range. The dedicated video's upside is 57, plus reach on X and in the newsletter. His viewers are professional developers who try tools, and depth suits them.
- Do not fold Persi into the T3 Code video. That frames Persi as "similar to T3 Code" in front of the incumbent's audience (121,317 stars on January 2, 2027). It invites "isn't this T3 Code?", which has no approved answer (section 12). A side-by-side test also exposes the places where T3 Code leads: 10 named agents, mobile Live Activities, and an Issues page for Linear and Jira. Orca has about 40 agents.
- Timing: a dedicated video that comes out a few days after his T3 Code video reads as a different approach, not as a copy.

## 3. Comparison: Persi vs T3 Code vs Orca

Only facts the research VERIFIED are listed. "not found" means this research did not confirm it, not that it is absent. Sources: Persi at origin/main `2025cf7995`, T3 Code docs at `c9479f79` (rechecked at `2b4bcdd3`), the Orca README and docs (rechecked at `7cec94e5`), all January 2, 2027. The fact-check copies are in `/Users/anton/.specwithcode/m5/scratch/2027-01-02-povilas-pack/factcheck/`.

| Capability | Persi | T3 Code | Orca |
|---|---|---|---|
| License, price | MIT, free. 3 managed Connect links free; Tailscale or your own tunnel need none | MIT, free. T3 Connect: 3 hosts free, 10 or 100 with a paid T3 Chat plan | MIT, free ("Free and open source"). No pricing page found |
| Scale | 35 GitHub stars (January 2, 2027) | 121,317 stars, about 2,165 contributors, releases weekly | 231,319 stars, releases daily |
| Agents | 9 built-in drivers (Codex, Claude, Grok Build x2, Muse Code [Preview], OpenCode, Antigravity, Pi) plus the ACP Registry (Copilot, Gemini CLI). Only Claude Code and Codex have recorded live project runs | 10 named agents plus the ACP Registry; several accounts per provider | About 40 CLI agents, each in a chat UI or as the raw CLI |
| Coordinator | A standing coordinator per project, the default way to start work. Its workers can use a different provider or model and wake the parent when done | A "captain" thread merged on January 1 and 2, 2027, hidden behind a secret phrase in Labs. A Subagents panel in the thread | CLI Runs, Tasks and Dispatches with supervised workers. The orchestration UI panel is "temporarily unavailable" |
| Spec or plan layer | A native plan (spec, ACs, tasks) that agents claim and report on, plus SpecWeave increments | None beyond provider plan modes and Kiro's Spec agent | not found |
| Cross-family review | Picks the reviewer from the review order and skips the same family; the review prompt checks the increment spec's acceptance criteria first. Automatic review at increment finish is off by default | Review guides are narrated walkthroughs, not a blocking gate. `@` can suggest another model for a subagent, by hand | not found (diff review is by a person; the review recipe sends your notes to an agent) |
| Diff review with line comments | Yes: comment on lines and send them to the agent (`docs/user/reviews.md:30-38`), plus a Code Review view for pull requests | Yes: line comments go to the agent, plus PR review drafts | Yes: annotate diff lines and send them to the agent |
| Default permission | Supervised (approval-required) | Full access for new threads | Full access is Orca's default chat permission, so bots start there too |
| OS sandbox | macOS Seatbelt and Linux bwrap (when bwrap is usable), with protected credential paths. None on Windows. Shell commands and Codex turns are outside the path denials | No app-level sandbox in the docs; relies on each agent's own (Codex managed sandbox, Grok Build SDK sandbox). The Pi docs say "not an OS sandbox" | No app-level sandbox in the bots docs; it passes the mode to the agent ("With Codex, that means it works read-only") |
| Secrets | One-use SecretRef that expires after 24 hours; the agent never sees the value. Stored as 0600 files, not in the Keychain | Private cards, 1Password references, pasted-key detection | Encrypted with the OS keychain; remote MCP headers kept from the bot |
| Person-only approvals | Yes: the server records who answered each card, and secret cards refuse non-person answers | Subagent approvals surface in the parent | A "Who can ask" list for Slack, GitHub and Linear. Other rules are prompt-only |
| Admin policy | Team rules: one admin-owned JSON file at a fixed path that only tightens limits (`docs/user/team-rules.md`) | MDM/GPO managed policy | not found |
| Audit | MCP tool-call audit log (0600, redacted) | not found | not found |
| At a usage limit | Switches to another provider by default (at 99%), waits out resets under 30 minutes, auto-resumes | Pools limits on a Usage page, auto-resumes at reset, and refuses to auto-switch accounts ("risks TOS bans") | Tracks usage limits and switches accounts |
| Project memory | Markdown memory with revisions, CORE.md in every thread, sync across machines, keyword search | not found | Bot memory in SOUL.md and MEMORY.md |
| Skills | Settings > Skills control centre: machine matrix, pin, rollout, a vskill install gate that scans the whole bundle | Uses each agent's own skills; `disabledSkills`; a `t3-workflows` skill | Installable skills via `npx skills add`, auto-updated |
| Skill evals | In the app: with and without the skill on the same cases, with paired differences and a t-interval. Both arms run through Claude Code today | No in-app skill evals. Developer-only evals live in the repo's `evals/` folder, one of them for the `t3-workflows` skill | No in-app skill evals found |
| Extensions | Sandboxed mods (no network, hash-pinned, a person approves): 7 starters, 21 in the catalog. No themes or CSS | Custom CSS themes and a custom frontend. No first-party plugin store | Plugin catalog for themes, editors and panels |
| Several machines | Mac, Linux and Windows fleet; move a thread to another machine; file transfer with SHA-256 checks | T3 Connect, LAN QR, Tailscale, SSH, load balancing, "Continue on another machine" | Local, SSH, a remote Orca server, or a cloud VM on your own provider |
| Remote screen | Shared Desktop for Mac and Linux hosts, with separate view and control approvals and end-to-end encryption. No Windows host, no phone viewer | Simulator and device streams, a streamed browser | not found |
| Mobile | iPhone, iPad and Apple Watch on the App Store; Android 0.2.2 on Google Play | iOS and Android with Live Activities and Live Updates | iOS and Android |
| Artifacts | show_visual, html_render, Excalidraw whiteboards, live co-edited sheets, docs | Sandboxed HTML visual replies, MCP Apps | No named artifacts; rich previews |
| Built-in browser | Annotate, screenshots, recording at 30 or 60 fps | Element pick, annotate, record | Design Mode |
| Automation | Routines: interval, fixed time, webhook with HMAC, command checks | Durable TypeScript workflows, scheduled tasks, webhooks | Bots triggered from Slack, Linear, GitHub or a webhook, or on a schedule |
| Git hosts and issues | GitHub, GitLab, Forgejo, Gitea, Bitbucket and Azure DevOps (`docs/user/source-control.md:4`), PR watching. No issues page | GitHub, GitLab, Forgejo, Bitbucket, Azure DevOps; Linear and Jira; stacks | GitHub, Linear and Jira |
| Voice and screen agent | Persi Jarvis (Mac only, English only; see section 6) | Dictation, voice notes, read-aloud | Dictation, computer use |

Others, for context: Conductor (closed-source Mac app), Vibe Kanban (29,146 stars), Paradev (17,807), Claude Squad (9,044), Emdash (6,433) and Crystal (3,135, now Nimbalyst) all run parallel agents in worktrees. None of them was checked for coordinators, review gates or sandboxing.

Where the others are plainly ahead: T3 Code has agent breadth, an Issues page for Linear and Jira, GitHub stacks, a managed policy built for MDM and GPO, Live Activities, import of Claude Code, Codex and Pi sessions, and weekly releases from 262 contributors. Orca has about 40 agents, Slack, Linear and GitHub bots, and cloud VMs. The comparison must say this. A developer audience will notice if it doesn't.

## 4. Top 5 differentiators

### 4.1 One coordinator per project, with workers on different vendors

- **Claim:** you talk to one project chat, and it starts worker threads on Claude Code and Codex, then reports back. With the project's Use worktrees switch on, each worker gets its own worktree. The switch is off for new projects (`newProjectThreadEnvMode` defaults to "local", `packages/contracts/src/settings.ts:2473`; `apps/server/src/mcp/toolkits/project/launchWorkspace.ts:32-52`), so turn it on before recording.
- **Why a developer cares:** parallel work without managing ten tabs. The plan, memory and results stay in one place, whatever vendor did the work.
- **Proof:** `apps/server/src/project/ProjectCoordinatorService.ts`; `apps/server/src/mcp/toolkits/orchestrator/tools.ts:89` (delegate_task), `:246` (create_threads); `docs/studio/project-orchestration.md`. T3 Code's captain is hidden behind a Labs phrase (pingdotgg/t3code PR #67294). Orca's panel is "temporarily unavailable" (orca-orchestration.mdx).
- **Screenshot:** `/Users/anton/Projects/github/specweave-umb/.specweave/increments/2062-restore-project-coordinator-chat/reports/after-wide.png`
- **60-second demo:** ask the coordinator for a two-part change, such as an API endpoint plus its tests. With Use worktrees turned on for the project, cut to the thread list as a Claude Code worker and a Codex worker start in separate worktrees. End on the coordinator's one-paragraph summary with links to both diffs.

### 4.2 A second model family reviews the work against a spec

- **Claim:** when Claude writes the code, Persi picks the reviewer from the review order and skips Claude models, so with a GPT or Gemini model in that order, one of them reviews. The review checks the increment spec's numbered acceptance criteria, else the pull request description (`apps/server/src/review/adversarialReviewPrompt.ts:59`).
- **Why a developer cares:** a model reviewing its own output shares its blind spots. A different family catches different bugs, and the spec gives the review something concrete to check.
- **Proof:** `apps/server/src/review/reviewDelegation.ts:56-72`; `packages/shared/src/adversarialReview.ts:56,313,462`; `apps/server/src/review/adversarialReviewPrompt.ts:59`; `apps/server/src/project/ProjectPlanService.ts`. Dogfooding: 769 saved reviewer reports under `.specweave/increments/*/reports/review-*.md`, repeat rounds included. T3 Code's review guides are walkthroughs (docs/user/text-generation.md line 19).
- **Screenshot:** `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1807-track-row-options-parity/reports/tracks-after.png` (Review lane: "Claude work -> Gemini 4 Neon").
- **60-second demo:** open the spec with 4 ACs. Start an Adversarial review from the thread menu on Claude-written work. Show the reviewer it picked, then one finding with path:line, and the fix commit it triggered.
- **Caveat to state:** automatic review at increment finish is off by default, so turn it on before recording. A reviewer named by hand from the same family runs with a warning, not a refusal.

### 4.3 Safe by default

- **Claim:** new threads start in Supervised mode (`defaultRuntimeMode` decodes to `DEFAULT_RUNTIME_MODE`, `packages/contracts/src/settings.ts:2184-2186`). Agents run inside a macOS Seatbelt or Linux bwrap sandbox. Secrets reach agents as one-use refs, and some cards only a person can answer.
- **Why a developer cares:** Full access by default is fast until an agent pushes, deletes or leaks a key. Professional teams need the safe path to be the default one.
- **Proof:** `packages/contracts/src/providerPolicy.ts:26-32`; `apps/server/src/provider/AgentSandbox.ts`; `apps/server/src/orchestration-v2/Adapters/CodexAdapterV2.ts:784-824`; `apps/server/src/secrets/SecretRequests.ts:44`; `packages/contracts/src/cardAnswerProvenance.ts`; `apps/server/src/mcp/McpAuditLog.ts`. T3 Code's Full-access default: docs/user/permission-modes.md line 5 (rechecked at `2b4bcdd3`). Orca's: docs/site/content/docs/bots/security.mdx line 41, "Orca's default chat permission is Full access" (rechecked at `7cec94e5`).
- **Screenshot:** `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1992-concise-coordinator-results/reports/iphone-after.png` (approval card on iPhone).
- **60-second demo:** in Supervised mode, a Codex turn (approval policy `untrusted`, read-only sandbox, `CodexAdapterV2.ts:784-824`) tries to write a file and has to ask first. Then request_secret: paste a dummy key into a private card, the agent uses it, and the transcript shows only the status. A second use of the ref fails.
- **Caveat to state:** do not say "stored in the Keychain". settings.json still holds 2 provider secrets in plain text. Windows agents get no OS sandbox, and on Linux the sandbox needs a usable bwrap (`apps/server/src/provider/AgentSandbox.ts:503-545`). T3 Code and Orca both let you pick Supervised or Ask for approval; the difference is the default.

### 4.4 Work keeps going when a plan runs out

- **Claim:** at a usage limit, the thread continues on the next model in the track, from another vendor, and switches back when the first has room.
- **Why a developer cares:** a Claude or ChatGPT plan running out mid-task is a daily cost for heavy users. T3 Code waits for the reset and refuses to auto-switch accounts.
- **Proof:** `packages/contracts/src/settings.ts:1700-1727, 2285-2290` (default "switch"); `apps/server/src/orchestration-v2/ProviderFallbackWorker.ts`, `UsageLimitRecoveryWorker.ts`; increment 2155 (auto-recovery). T3 Code: docs/user/faq.md.
- **Screenshot:** `/Users/anton/Projects/github/specweave-umb/.specweave/scratch/riley-longform/m5-film/v6/work/real/captures/03-limit-switch-rules.png` (real app).
- **60-second demo:** set the switch point to 50% on a nearly used plan. Start a task, watch the banner as it moves to Codex, then "has room again" and the move back.
- **Caveat to state:** the new provider gets only the recent conversation, not the old turn's reasoning. Nobody has measured the time saved yet (section 7).

### 4.5 Skills you can measure, mods that cannot phone home

- **Claim:** Persi runs a skill with and without it on the same cases and shows whether it helps. Skill installs pass a whole-bundle malware scan. Mods run in a sandbox with no network and only after a person approves their exact hash.
- **Why a developer cares:** skills are untrusted code and untested prompts. Evals show whether one earns its tokens, and the install gate shows what it would run.
- **Proof:** `apps/server/src/skillEvals/SkillEvalArmRunner.ts`, `skillEvalStats.ts`; `apps/web/src/components/skills/SkillEvalsPanel.tsx`; vskill `src/commands/bundle-gate.ts`, `install-blocklist.ts`; `apps/web/src/mods/sandbox.ts:1-45`; `apps/server/src/mods/ModApprovalGate.ts`.
- **Screenshot:** `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1781-skills-used-per-thread/reports/skills-used-menu-dark.png`. No brand-clean mods screenshot exists yet.
- **60-second demo:** run 5 eval cases on one skill in the Evals view and show the with and without results and the verdict. Then `vskill scan` a planted suspicious script (exit code 2). Then edit a mod's file and watch it pause as "changed" until you approve it again.
- **Caveat to state:** Orca also ships installable skills and a plugin catalog. The difference is the evals, the scan and the sandbox, not having skills at all. Both eval arms run through `claude -p` today (`SkillEvalArmRunner.ts` header), so say "measured on Claude Code". T3 Code has developer-only evals in its repo (`evals/`, including one for its `t3-workflows` skill), but none in the app.

Supporting points (not headline): a real three-model, two-machine race on one film chapter (section 7), the fleet handoff dialog, and CPU numbers.

## 5. Honest gaps and what to improve before the video

Ordered by impact on the pitch. **BLOCKS** means fix or decide before sending the reply.

| # | Gap | Effort | Blocks? |
|---|---|---|---|
| 1 | No approved answer to "isn't this T3 Code?" Povilas framed Persi as "very similar" | Anton decides, 15 min | **BLOCKS** |
| 2 | The coordinator demo with Claude Code and Codex workers has not been run on v1.3.62 on camera | 1 hour of testing | **BLOCKS** |
| 3 | verified-skill.com `/api/v1/stats` looks broken: verifiedCount equals totalSkills (2438764); scanPassRate, totalStars and uniqueRepos are 0. Povilas will open the site | Half a day | **BLOCKS** if skills are in the outline |
| 4 | The home page says vendor skills "skip the scan", but the code still runs Tier 1. The featured skill shows "Evaluation Not run yet" | 1 to 2 hours (wording, plus one eval run) | **BLOCKS** if skills are in the outline |
| 5 | Automatic cross-family review at increment finish is off by default | 5 minutes to turn on for the demo; a product decision to change the default | No, but say it is a setting |
| 6 | No brand-clean mods screenshot (the only one says the old name) and no real screen-share capture (fixtures show a test picture) | 1 hour | No for the reply; yes for the outline |
| 7 | Two public YouTube channels both present as Persi (@usepersi and UCpVmQOYgKdwpYXvuDlvukeA) | 15 minutes to decide | No |
| 8 | persi.dev/compare/t3-code is live. Decide whether it is fine for his viewers to find | 15 minutes | No |
| 9 | Token overhead: Persi added 4,445 tokens to a one-word Codex task against T3 Code's claimed ~1,000, and its first request got 0 cached tokens (December 29) | Days to fix; 1 hour to re-measure on 1.3.62 | No, but expect the question |
| 10 | No measured fallback savings | Under 1 hour (section 7) | No, but it makes 4.4 much stronger |
| 11 | settings.json holds the Antigravity apiKey and OpenCode serverPassword in plain text | A data migration, which needs Anton's approval | No; just never claim "all secrets protected" |
| 12 | A reviewer named by hand from the same family runs with a warning | Small code change | No |
| 13 | Only Claude Code and Codex have recorded live project runs; Muse Code is Preview | Show only those two | No |
| 14 | Android is 0.2.2; screen share has no Windows host or phone viewer; no issues page; no Intel Macs | Not fixable before the video | No; say it if asked |

## 6. Persi Jarvis: show or hold?

**Hold.** Leave it out of the pitch and the outline. At most, offer a pre-recorded 20-second take of open, switch, resize and "Show me" after Anton's own tests pass.

- The last measured spoken run (13 requests on 1.3.44, December 27, 2026) opened 1 thing. The fix (2077, PR 2130) merged, but its live check T-03 was skipped. The spoken "stop" has never been tested.
- The user docs themselves call clicks, typing, scrolling, tab switching and two-step tasks "not yet reliable" (`docs/user/computer-use.md:1168-1175`).
- Running tests in VS Code, which is what this audience would ask for, fails: every row on M5 reported an unreadable VS Code window (1939).
- A separate send-message window still appears (2136 AC-07 open). The approval fixes are in PR 2268 with PR Gate failing.
- "What is this window?" and "make the font bigger" go to the paid planner and may be answered wrongly (2100).
- Povilas tests like a real user. An unscripted Jarvis session is the most likely way for the video to go badly.

Revisit once a spoken run of 10 requests passes 8 or more on the released build.

## 7. Metrics

### Metrics we have

| Number | Source | Quotable? |
|---|---|---|
| Window CPU 6.5x lower than 1.3.29 (361 to 56 ms/s) on the same replayed stream; 12x lower at 10x agent speed | `/Users/anton/Projects/github/specweave-umb/.specweave/increments/2030-persi-desktop-cpu-5x/reports/results.md` | Yes, as "in a replay benchmark". Live use improved only 1.4 to 1.5x |
| All of Persi together: 3.1 to 3.7x less CPU; 16 agents on 0.86 of a core in one hour of live use | same file | Yes, with "one hour of live data" |
| First thread open: 477 to 209 ms | `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1900-startup-thread-coordinator-switching/reports/results.md` | Yes, "about 2x faster" |
| Renderer memory 2.3 to 3x smaller at 2,900 threads | `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1774-desktop-switch-speed-memory/reports/after-measurements.md` | Yes, but older builds (v1.1.x) |
| 96% Claude prompt cache hit rate on Opus 5.5 | `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1609-claude-prompt-cache-advisor-savings/reports/2026-12-19-claude-prompt-caching-advisor-token-7d58cf-348176.md` | Cautiously; no baseline |
| About 4% weighted token cut; 71% advisor saving projected | same file | No (projection, never re-measured) |
| MCP tool search: 38,437 to 2,190 tokens (17x) | `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1999-mcp-reels-copyable-results/reports/packages/r3.md` | Yes, worded as provider tool search used in Persi |
| 769 cross-family reviewer reports | count of `.specweave/increments/*/reports/review-*.md`, January 2, 2027 | Yes, "including repeat rounds" |
| One film chapter by three models at once: Astra 5m02s, Opus 5.6 12m02s, Neon 32m26s, on two machines | `/Users/anton/Projects/github/specweave-umb/.specweave/scratch/riley-longform/m5-film/v6/PRODUCTION-STATE.md` | Yes |
| Speed against T3 Code (1619, 1624) | increments 1619 and 1624 | No: old builds, server cold start still loses |
| Token overhead 4,445 vs ~1,000 | December 29 token report | No (it is a weakness) |

### Metrics to capture (under 1 hour each)

1. **Fallback handover time.** Set the switch point to 50% on a nearly used plan, run a task, and time from limit to the first token on the next provider. Count automatic switches in the last 7 days from the logs.
2. **Coordinator parallel race.** The same two-part task as one Claude thread and as coordinator plus two workers. Record wall time and tokens.
3. **Review catch rate.** Sample 20 reviewer reports and count findings that led to a fix commit.
4. **Token overhead on 1.3.62.** Re-run the December 29 one-word Codex task, 4 runs.
5. **Fresh install to first coordinator result.** Time it on a clean macOS user.
6. **One real skill eval.** Run 10 cases with and without a skill and record the delta and interval.

## 8. Anton's test checklist

1. Coordinator: turn on Use worktrees for the demo project (off for new projects), ask for a two-part change and confirm a Claude Code worker and a Codex worker start, each in its own worktree.
2. Start an Adversarial review on Claude-written work and confirm a non-Claude reviewer is picked.
3. Turn on automatic review at increment finish and confirm it fires.
4. Supervised mode: confirm a Codex turn cannot write files without asking. Full access: confirm it runs without cards.
5. request_secret: save a dummy value, use the ref twice, and confirm the second use fails.
6. In Full access, confirm a process-step card is refused and a deletion card still appears.
7. Set the limit rule to switch at 50% and confirm the thread moves to the next model and back.
8. Settings > Skills: pin and unpin a skill, check the preview and the lock read-back.
9. Run a small eval case set and confirm the with and without results and the verdict show.
10. `vskill scan` a folder with a suspicious script: exit code 2 with per-file findings.
11. Settings > Mods: edit focus-timer and confirm it pauses as "changed" until you approve it.
12. Open verified-skill.com and check the counts against `/api/v1/stats` before anything is quoted.
13. Screen share Mac to Mac: View screen, then Request control, then end the session and check it relocks.
14. iPhone: open the coordinator and answer an approval card.
15. Jarvis (for the hold decision only): "open Safari", "switch to Notes", "make this window bigger", "put it back", then "stop". Count the successes.
16. Capture brand-clean screenshots of Settings > Mods and a real remote screen.

## 9. Screenshots

![Project coordinator that started Claude Code, Copilot and Codex workers, with a "has room again" switch-back banner (fixture project)](/Users/anton/Projects/github/specweave-umb/.specweave/increments/2062-restore-project-coordinator-chat/reports/after-wide.png)

- [Limit switch rules, real app](/Users/anton/Projects/github/specweave-umb/.specweave/scratch/riley-longform/m5-film/v6/work/real/captures/03-limit-switch-rules.png)
- [Tracks with the Review lane](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1807-track-row-options-parity/reports/tracks-after.png)
- [iPhone approval card](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1992-concise-coordinator-results/reports/iphone-after.png)
- [Skills used per thread](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1781-skills-used-per-thread/reports/skills-used-menu-dark.png)
- [Usage cards for 8 providers](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1804-models-usage-every-provider/reports/models-usage-cards-after.png)
- [Hand off work across 5 machines, real app](/Users/anton/Projects/github/specweave-umb/.specweave/scratch/riley-longform/m5-film/v6/work/real/captures/04-handoff-machines.png)
- [Real running thread on M5](/Users/anton/Projects/github/specweave-umb/.specweave/scratch/riley-longform/m5-film/v6/work/real/captures/09-thread-film-producer-live.png)
- [Same thread on the phone](/Users/anton/Projects/github/specweave-umb/.specweave/scratch/riley-longform/m5-film/v6/work/real/captures/16-mobile-film-producer-live.png)
- [Models page across 5 machines](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1951-thread-model-mode-ui-clarity/reports/02-mixed-fleet.png)
- [Artifacts panel](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1905-artifacts-one-home-project-scope/reports/screenshots/after-overview-artifacts.png)
- [Usage by machine, real app (crop the masked emails and the DeepSeek balance first)](/Users/anton/Projects/github/specweave-umb/.specweave/scratch/riley-longform/m5-film/v6/work/real/captures/01-limits-by-machine.png)
- [Whiteboard drawn by an agent, doc image](/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode/docs/images/sheets/whiteboard.webp)
- [Built-in browser agent test, doc image](/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode/docs/images/browser/agent-test.webp)
- [Shared Desktop View screen entry, doc image](/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode/docs/images/shared-desktop/view-screen.webp)

Missing: a brand-clean Mods screenshot and a real remote-screen capture.

## 10. Draft reply to Povilas (not sent)

**Subject:** Re: Would Persi fit AI Coding Daily?

Hi Povilas,

Fair question. Here are four things Persi does that T3 Code and Orca don't do by default today:

1. A coordinator per project. You give one chat a goal. It splits the work into threads on Claude Code and Codex, each of which can get its own Git worktree, with shared project memory, and it reports back. Think Claude Projects, but the workers come from different vendors. T3 Code's version (captains) is in early Labs, and Orca's runs from its CLI.
2. Review by another model family. When Persi picks a reviewer for Claude's code, it skips Claude models, so a GPT or Gemini model checks the work against the spec's acceptance criteria.
3. Safe by default. New threads start in Supervised mode inside a macOS or Linux sandbox, and secrets reach agents as one-use references. T3 Code and Orca both start in Full access.
4. Skills you can measure. Persi runs a skill with and without it on the same cases and shows whether it helps, and vSkill scans a skill bundle before it installs.

I'd go with the dedicated video at $1,000. The coordinator needs a few minutes of real work on screen to make sense.

Persi is MIT and free at persi.dev. I'm happy to do a 20-minute screen share first.

Anton Abyzov, maker of Persi

*(About 200 words. This is a tightened version of the fact-checked draft. Every claim comes from section 13, and the backup of the longer draft is at `/Users/anton/.specwithcode/m5/scratch/2027-01-02-povilas-pack/factcheck/report.before-factcheck.md`. Before sending: set "Use worktrees" on for the demo project, and run checklist items 1 to 7.)*

**Optional additions if Anton's tests pass:** one line on Shared Desktop ("you can watch and take over another of your machines from Persi, with separate view and control approvals") and one on mods ("sandboxed UI mods with no network, approved by hash"). Jarvis stays out (section 6).

## 11. Also received: Mark Kashef

He replied on January 2, 2027. He takes only a few sponsorships on his main channel this year. He offers a paid reel on his shorts channel, Mark Kashef Daily, and on @markkashef on Instagram and TikTok. He asked: "What's your budget for a reel?" No answer has been drafted or sent.

Two options for the budget answer (Anton decides; the numbers are placeholders, not market data):

- **A. Ask first.** Ask for his reel rate and recent average views on Mark Kashef Daily, Instagram and TikTok before naming a number.
- **B. Name a test budget.** Offer one test reel at a fixed amount, for example $250 across all three channels, using the coordinator angle, with a second reel if it performs.

## 12. Open questions for Anton

1. **"Isn't this T3 Code?"** No approved answer exists. The reply must not say or imply that Persi started from T3 Code, and must not state the opposite either. Povilas may ask this on camera. You decide the wording.
2. **Which format to book:** dedicated $1,000 (recommended), the $200 mention, or a comparison inside his T3 Code video (not recommended).
3. Which YouTube channel a sponsor should link: @usepersi or the second "Persi" channel.
4. Whether persi.dev/compare/t3-code should stay live while this video is made.
5. Whether to fix the verified-skill.com stats API and "skip the scan" wording before skills go in the outline, or leave skills out.
6. Whether to make automatic cross-family review the default, or show it as a setting.
7. Mark Kashef: option A or B, and what budget.

## 13. Fact-check log (January 2, 2027)

Each claim in the draft reply was checked again. Persi code was read at origin/main `2025cf7995`, T3 Code at `2b4bcdd3` and Orca at `7cec94e5`.

| Claim in the reply | Result | Evidence |
|---|---|---|
| Coordinator on by default, workers on Claude Code and Codex | VERIFIED | `docs/studio/project-orchestration.md`; `apps/server/src/mcp/toolkits/orchestrator/tools.ts:89` |
| Each worker in its own worktree | VERIFIED only with Use worktrees on; off for new projects. Reworded | `packages/contracts/src/settings.ts:2473`; `apps/server/src/mcp/toolkits/project/launchWorkspace.ts:32-52` |
| T3 Code captain hidden behind a secret phrase in Labs | VERIFIED; none of the 16 later captain PRs up to January 2 makes it public | https://github.com/pingdotgg/t3code/pull/67294 |
| Orca orchestration panel "temporarily unavailable" | VERIFIED | `factcheck/orca-orchestration-7cec94e.mdx` lines 12-15 |
| Cross-family reviewer skips the author's family | VERIFIED for the automatic pick; it depends on the review order, and automatic review is off by default. Reworded | `apps/server/src/review/reviewDelegation.ts:56-160` |
| Review checks numbered acceptance criteria | VERIFIED when a spec exists, else the PR description. Reworded | `apps/server/src/review/adversarialReviewPrompt.ts:59` |
| New threads start in Supervised | VERIFIED | `packages/contracts/src/providerPolicy.ts:33`; `packages/contracts/src/settings.ts:2184-2186` |
| Agents run in a macOS or Linux sandbox | VERIFIED on macOS, and on Linux when bwrap is usable; none on Windows | `apps/server/src/provider/AgentSandbox.ts:503-545` |
| T3 Code new threads default to Full access | VERIFIED | `factcheck/t3-docs-2b4bcdd/permission-modes.md:5` |
| Orca defaults to Full access | VERIFIED, and wider than "bots": it is the default chat permission. Reworded | `factcheck/orca-bots-security-7cec94e.mdx:41` |
| Skill evals with and without the skill | VERIFIED in Persi; T3 Code has developer-only repo evals, Orca none found | `apps/server/src/skillEvals/SkillEvalArmRunner.ts`; T3 Code `evals/README.md` |
| MIT, free from persi.dev | VERIFIED | `LICENSE` at origin/main; https://persi.dev/download ("Free, open source (MIT)") |

Rules: no "SpecWithCode", no em dash, no statement about where Persi came from, and no ask for stars in the draft. The prices are $1,000 and $200. All 15 image paths exist. OCR of all 15 images found no "SpecWithCode" (`factcheck/ocr/ocr.txt`).

Table fixes: Persi has diff line comments (`docs/user/reviews.md:30-38`), six Git hosts (`docs/user/source-control.md:4`) and a team rules admin file (`docs/user/team-rules.md`). These were listed as "not found" or left out. T3 Code's sandbox row now says it relies on each agent's own sandbox.
