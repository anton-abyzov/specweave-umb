# Open pull requests reliably across renamed repositories and unavailable text generation

## Problem

Anton keeps seeing "Could not open every pull request" on threads whose pull requests already exist. The latest one is increment 1925, on December 18, 2026 at 02:54 UTC, in thread "Persi Jarvis speed commands and app recognition" on m4.

- The agent opened anton-abyzov/persi#1782 by hand at 02:28 UTC.
- The finish action then reported `repositories/anton-abyzov/specwithcode` as blocked: "Text generation failed in generatePrContent: This native subscription profile has no remaining permitted usage…". Claude on m4 was at 100% until December 19, 14:00 UTC.

Three faults combine:

1. **Rename mismatch.** GitHub renamed `anton-abyzov/specwithcode` to `anton-abyzov/persi`.
   - GraphQL `repository(owner:"anton-abyzov", name:"specwithcode")` follows the rename. It returns pull requests whose `headRepository.nameWithOwner` is `anton-abyzov/persi`.
   - `GitManager.matchesBranchHeadContext` compares that name with the one parsed from the checkout's remote URL, still `anton-abyzov/specwithcode`. It rejects the existing #1782, so `findOpenPr` finds nothing.
   - The thread's PR badge, the finish gate and the post-create link all miss the PR as well.
2. **No fallback for PR text.** `runPrStep` calls `generatePrContent` once, with one model. A usage-limit refusal aborts the pull request. The configured fallback models are never tried, and nothing writes a plain title and body.
3. **Unclear notice.** The set notice repeats the cause three times: the head line, the member's first line, then the full message. It never names the pull requests that did open or were found. A blocked notice stays a warning in the timeline after the pull request exists.

## Scope

**In:**
- Rename-tolerant matching of existing pull requests in the GitHub head lookup.
- A fallback chain for PR text: the selected model, then the configured fallback models, then a plain title and body built from the branch and commits. The same chain covers commit messages, so "Commit, push and PR" never fails on text.
- Treat a "pull request already exists" refusal as the existing pull request.
- A set notice that is accurate and not repetitive.
- Resolve earlier blocked notices once the pull requests are open.
- Rename obsolete GitHub targets in seed scripts and comments.

**Out:**
- The notifications and Needs Me surface (another owner).
- Rewriting checkout remotes on other machines.
- The compaction fix.

## Acceptance Criteria

- [ ] AC-01: A checkout whose remote still names the old repository finds the existing same-repository pull request. A fork's pull request in another repository is still rejected.
- [ ] AC-02: When PR text generation is refused or fails, the configured fallback models are tried in order (at most 3). If all fail, the pull request opens with a plain title and body: commit subjects, diff stat and the reason. The same holds for commit messages.
- [ ] AC-03: A create refused with "A pull request already exists" returns the existing pull request (`opened_existing`), with no duplicate and no blocked notice.
- [ ] AC-04: A worktree set notice names the pull requests that opened or were found and each blocked repository's cause and fix once. It does not repeat the cause in its body. Genuine GitHub refusals keep their plain cause and fix.
- [ ] AC-05: Once a later finish opens or finds every pull request, earlier blocked notices of the thread are rewritten as resolved, and the web shows them calm.
- [ ] AC-06: Old GitHub targets in scripts and comments name `anton-abyzov/persi`. Local paths `repositories/anton-abyzov/specwithcode`, technical ids and release feed aliases stay.

## Approach

1. **Rename tolerance.** In `apps/server/src/sourceControl/GitHubCli.ts`, the by-head GraphQL query also selects the queried repository's canonical `nameWithOwner`. Rows whose head is that canonical repository are reported under the name the checkout used, so `matchesBranchHeadContext` keeps its exact comparison. Forks are unaffected: a fork's head is another repository.
   - Rejected: loosening `matchesBranchHeadContext`, which would match an upstream's same-named branch in fork setups.
2. **Text fallback.** New `apps/server/src/git/textFallback.ts` holds the model chain and the plain builders. `GitManager` passes `fallbackModelSelections` (writer default, then `providerLimitFallbackModels`) in its settings.
3. **"Already exists".** `runPrStep` catches a create failure matching "already exists", then looks the pull request up again.
4. **Notice.** In `ThreadFinishActionService.ts`:
   - The set notice's first paragraph names opened and found pull requests, then each blocked repository's cause and fix.
   - Each member block keeps only its Git context and the full provider text.
   - On success it rewrites the thread's earlier `finish-blocked` notices with a message starting "Resolved:".
   - The web treats a notice starting "Resolved:" as calm.

Risks:
- GitManager.ts is already 3,065 lines, so new logic goes into new modules.
- The CI typecheck checker limit: avoid new imports in `ThreadFinishActionService`.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01: Fallback models come from the user's explicit `providerLimitFallbackModels` order (and the general text model when a writer model is set). There is no sweep over every ready provider, so no unapproved per-token spend.
- D-02: The plain title is the single commit's subject, else the branch name in words, with the shared `NNNN:` increment prefix when every commit has it.

### Open
- none

## Tasks

### T-01 Match pull requests of a renamed repository
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/GitHubCli.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/gitHubRenamedRepository.ts, repositories/anton-abyzov/specwithcode/apps/server/src/sourceControl/gitHubRenamedRepository.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && ./node_modules/.bin/vp test run src/sourceControl/gitHubRenamedRepository.test.ts src/sourceControl/GitHubCli.test.ts src/git/GitManager.test.ts

### T-02 Fall back to configured models, then plain PR and commit text
- AC: AC-02, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/git/textFallback.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/textFallback.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.ts, repositories/anton-abyzov/specwithcode/apps/server/src/git/GitManager.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && ./node_modules/.bin/vp test run src/git/textFallback.test.ts src/git/GitManager.test.ts

### T-03 Accurate set notice and resolved warnings
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadFinishActionService.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadFinishActionService.refusal.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/orchestration-v2/ThreadFinishActionService.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/session-logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/session-logic.runtime-diagnostics.test.ts | Test: cd repositories/anton-abyzov/specwithcode && (cd apps/server && ./node_modules/.bin/vp test run src/orchestration-v2/ThreadFinishActionService.refusal.test.ts src/orchestration-v2/ThreadFinishActionService.test.ts) && (cd apps/web && ./node_modules/.bin/vp test run src/session-logic.runtime-diagnostics.test.ts)

### T-04 Point old GitHub targets at anton-abyzov/persi
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/scripts/mobile-showcase-environment.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/studio/projectEnvironmentDraft.ts, repositories/anton-abyzov/specwithcode/apps/server/src/pullRequest/gitHubPullRequestJson.ts | Test: cd repositories/anton-abyzov/specwithcode && ! grep -n "github.com/anton-abyzov/specwithcode" scripts/mobile-showcase-environment.ts
