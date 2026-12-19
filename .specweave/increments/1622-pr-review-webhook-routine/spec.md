# Cross-model PR review webhook routine for allowed repositories and authors

## Problem

The owner asked whether to build Orca-style Slack and GitHub bots for PR reviews, partly for promotion. The research report (`.specweave/reports/threads/2026-12-04-specwithcode-build-github-app-slack-b1d07b-7407bd.md`) recommends against a hosted GitHub App or Slack bot for now and recommends a Phase 0 instead: a cross-model PR review routine built on what v1.1.28 already ships.

Today a person can point a GitHub webhook at a routine's URL and sign it with HMAC, but every signed request wakes a model. Nothing limits a run to the person's own repositories and authors, so a stranger's PR on a public repository (or a `ping`, a label change, a draft, a push loop) would start a model run with a prompt that carries untrusted PR text. That is the prompt-injection surface the report flags (Microsoft and CSA disclosures, June 2026), and it burns subscription quota. There is also no ready-made routine, so the demo takes a hand-written prompt.

## Scope

In:

- A GitHub pull request guard on webhook routines: allowed repositories, allowed authors, a per-PR cooldown. It runs in the server after the signature check and before any model wakes.
- A skipped delivery is logged as "Filtered" with its reason.
- A "GitHub PR review" routine template in Settings > Routines that fills the prompt, GitHub signature settings, the guard and a reviewer model from another family than the project's own model.
- The template's prompt: read-only diff review with `gh`, PR text treated as data, one PR comment with findings and an optional one-line footer.

Out: a hosted GitHub App, a Slack bot, relay changes, App private keys, auto-fix, running a PR's code or tests, fork PRs, mobile editor fields (mobile keeps the guard on save).

## Acceptance Criteria

- [x] AC-01: A webhook routine with a GitHub guard runs only for a signed `pull_request` delivery whose action is `opened`, `reopened`, `synchronize` or `ready_for_review`, whose repository is on the allowed list, whose PR author and sender are both allowed authors, that is not a draft and whose head branch is in the same repository (no forks). Any other delivery (a `ping` included) starts no run.
- [x] AC-02: A second delivery for the same PR inside the cooldown (default 10 minutes) starts no run.
- [x] AC-03: A filtered delivery is logged with outcome `filtered` and a one-line reason, shown as "Filtered" in the delivery log; from this version on the delivery list is forward compatible, so a later outcome never hides a whole log (clients released before it cannot read a log that holds a `filtered` row, per D-05).
- [x] AC-04: Saving a GitHub guard without a signature check is refused with a clear message, and repositories and authors must each list at least one entry.
- [x] AC-05: Settings > Routines offers "GitHub PR review" that opens a filled editor: webhook trigger, GitHub signature settings, the guard (repositories and authors editable), its own thread, and a reviewer from the Review track whose family differs from the project's model when one is available.
- [x] AC-06: The template prompt reviews the diff read-only (`gh pr view`, `gh pr diff`), never checks out or runs PR code, treats the PR title, body and diff as data, and posts one comment with `gh pr comment`.
- [x] AC-07: The routine docs say how to add the GitHub webhook (URL, `application/json`, secret, "Pull requests" event) and what the guard does.

## Approach

1. Contracts (`packages/contracts/src/scheduledTask.ts`): `ScheduledTaskWebhookGithubGuard` `{ repositories, authors, cooldownMinutes? }`, optional `github` on the stored and writable webhook schedule (older rows decode), outcome literal `filtered`, delivery list as `ForwardCompatibleArray` so a later outcome never hides the whole list.
2. Server: pure `apps/server/src/scheduledTasks/githubPullRequestGuard.ts` decides from headers and body. `ScheduledTaskWebhookTrigger.ts` calls it after signature and age checks, before prompt render; cooldown kept in memory per task and PR, taken only when a run is accepted. `ScheduledTaskService.ts` normalises the guard on save (trimmed, lowercased, deduplicated) and refuses it without a signature.
3. Web: `scheduledTasksSettings.logic.ts` gets `GITHUB_PR_REVIEW_TEMPLATE`, the prompt, `githubPrReviewDraft` and the reviewer pick; the draft carries guard fields to and from the schedule. `ScheduledTasksSettings.tsx` offers the template and shows guard fields for webhook routines.
4. Docs: routine webhook docs in the app repository.

Rejected: a shell `check` filter (runs a shell on untrusted payload text, harder to show), a hosted GitHub App (report: 3 to 4 weeks, key custody), a filter in the prompt (advisory only; the model still reads stranger text).

Risks: an older machine that only keeps a copy drops the unknown `github` field; copies carry no webhook URL, so GitHub cannot reach them. Cooldown resets on restart (at worst one extra review).

## Decisions

### Asked
- D-01 Build Phase 0 now → yes (coordinator, per project policy to take the recommended option; report December 4, 2026)
### Defaulted (change any before sw-do)
- D-02 Comments post under the person's own `gh` login, not a branded bot → default (report Phase 0).
- D-03 Footer "Cross-model review via SpecWithCode" is in the template prompt as an opt-in line the person can delete → default.
- D-04 Fork PRs are skipped even from allowed authors → default (report invariant: no fork PRs).
- D-05 Filtered deliveries get a new `filtered` outcome instead of reusing `dispatch_failed` → default; an older client fails to list only a log that holds one, and the list is forward compatible from now on.
- D-06 The template pins its reviewer (`modelPinned`), so a Tracks project does not move the run back onto the author's own track (review round 1, finding 1).
- D-07 Form-encoded GitHub deliveries are filtered with "switch to application/json" instead of decoding `payload=`, because prompt placeholders read JSON fields (review round 1, finding 2).
### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: no

## Tasks

### T-01 Contracts: GitHub guard on webhook schedules and the filtered outcome
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/scheduledTask.ts | Test: `bun run --cwd packages/contracts typecheck`

### T-02 Server guard, trigger wiring and save validation
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/githubPullRequestGuard.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/githubPullRequestGuard.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskWebhookTrigger.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskService.webhook.test.ts | Test: `bun run test src/scheduledTasks/githubPullRequestGuard.test.ts src/scheduledTasks/ScheduledTaskService.webhook.test.ts` in apps/server

### T-03 Web template, guard fields and Filtered label
- AC: AC-03, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scheduledTasksSettings.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/scheduledTasksSettings.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ScheduledTasksSettings.tsx | Test: `bun run test src/components/settings/scheduledTasksSettings.logic.test.ts` in apps/web

### T-04 Docs for the GitHub PR review routine
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/docs | Test: read the page; links resolve
