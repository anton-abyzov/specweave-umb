# Short, consistent names for increments, branches, worktrees and reports

## Problem

The owner (November 28, 2026): "come up with a little bit simpler and then shorter names for folders and files because sometimes they are really, really long, and you cannot fully understand what this file is about."

Evidence, from the screenshot of the increment 1550 thread:

- The increment folder is `1550-card-answers-record-where-they-came-from-and-person-only-cards-need-...`. `specweave create-increment` slugs the whole title with no cap (`src/cli/commands/create-increment.ts:122`, `slugify` in `src/utils/string-utils.ts:18`). Of the 836 numbered folders in `.specweave/increments/`, 454 are longer than 5 words or 40 characters. The longest is 127 characters: `1450-antigravity-is-the-gemini-path-current-google-runtime-model-and-thinking-options-and-a-setup-that-says-which-sign-in-works`.
- The worktree chip shows `card-answer-provenance-pl...` for a 27-character folder (`card-answer-provenance-plan`). The chip caps at `max-w-48` and cuts the end (`apps/web/src/components/chat/ThreadMetaRow.tsx:319`).
- The changed-file row shows `.specweave/increments/1550-card-answers-record-where...`. The directory row cuts the end, so the shared `.specweave/increments/` prefix uses the space (`ChangedFilesTree.tsx:449`).
- Each generator has its own length rule. Generated branch names ask for "2-6 words" and cut at 64 characters (`TextGenerationPrompts.ts:206`, `packages/shared/src/git.ts:31`). Saved report names cut the title at 48 characters mid-word (`packages/shared/src/threadReport.ts:316`). Report downloads cut at 80 (`reportOutline.ts:200`). Worktree folders cut at 40 (`worktreePlacement.ts:98`).

## The rule

A short name is kebab-case, at most **5 words** and at most **40 characters**, and is cut at a word boundary. A word is a hyphen-separated part, so `sign-in` counts as two. A title longer than 5 words also drops filler words ("a", "the", "and", "of", "to", "for", "with", "that", ...) when at least two other words remain; a shorter title keeps every word. A name someone typed (`--name`, a branch) keeps its words, is kebab-cased (`my_feature` becomes `my-feature`) and is only capped. Number prefixes (`1555-`), dates (`2026-11-28-`) and keys (`-1a2b3c-4d5e6f`) sit outside the cap. Authors should pick 3 to 5 words that name the subject (`card-answer-provenance`); the cap is the backstop.

Before and after, from real titles (the cap alone, without an author's `--name`):

| Before | After (from the title) |
|---|---|
| `1450-antigravity-is-the-gemini-path-current-google-runtime-model-and-thinking-options-and-a-setup-that-says-which-sign-in-works` | `1450-antigravity-gemini-path-current-google` |
| `1447-a-waiting-phone-shows-its-approval-code-on-every-screen-and-the-machines-popup-says-where-to-find-it` | `1447-waiting-phone-shows-approval-code` |
| `1442-offline-thread-banner-offers-a-machine-chooser-and-knows-when-work-is-bound-to-one-machine` | `1442-offline-thread-banner-offers-machine` |
| `1443-prevent-main-process-crashes-from-settypeofservice-and-network-errors` | `1443-prevent-main-process-crashes` |
| `1473-linking-a-project-keeps-its-pin-and-saved-views-and-never-offers-a-stale-checkout` | `1473-linking-project-keeps-pin-saved` |
| `1554-3d-provider-mascots-in-blender-for-a-talking-head-video-claude-muse-gemini-4-neon` | `1554-3d-provider-mascots-blender-talking` |
| `1482-thread-pushes-and-pull-requests-use-the-repository-owners-github-login-and-say-why-a-push-failed` | `1482-thread-pushes-pull-requests-use` |
| `1550-card-answers-record-where-they-came-from-and-person-only-cards-...` | `1550-card-answers-record-came-person`, or `1550-card-answer-provenance` with `--name` |
| report `2026-11-17-new-machine-trust-flow-what-m4-accepts-when-the-5e1014-6af327.md` | `2026-11-17-new-machine-trust-flow-m4-5e1014-6af327.md` |

## Scope

In: new increment folder names (CLI and sw-increment skill), generated branch names and the folders made from them, saved report and report download names, the launch brief and branch parameter guidance, and how the folder chip and the changed-files directory row truncate.

Out: renaming any existing folder, branch or file (see D-03); thread titles; the hidden `specweave next-id --name` command (deprecated, prints an ID only); `slugify` callers other than create-increment (team and project folder names); the worktree folder hash fallback, which stays as is. A generated branch never names a folder (the folder is made under the temporary `specweave-studio/<hex>` branch, renamed later); an explicit launch branch does, so its description asks for 40 characters including any prefix.

## Acceptance Criteria

- [x] AC-01: `specweave create-increment "<long title>"` creates `NNNN-<slug>` where the slug follows the rule (at most 5 words, at most 40 characters, word boundary, fillers dropped). A title of 5 or fewer short words keeps its words.
- [x] AC-02: `specweave create-increment "<title>" --name <name>` keeps a name that follows the rule unchanged. A longer name is cut to the rule, and the CLI says so on stderr.
- [x] AC-03: Existing increment folders with long names still resolve by number and by full folder name. No length check is added to `parseIncrementId`.
- [x] AC-04: The sw-increment skill states the rule and shows `--name` with 3 to 5 words.
- [x] AC-05: SpecWithCode generated branch names ask for 3 to 5 words, and the descriptive fragment is capped at 5 words and 40 characters. Prefixes are outside the cap and custom mode is untouched. Existing PR head branches pass through `sanitizeBranchFragment` unchanged.
- [x] AC-06: Saved report file names use the rule for the title part, keep the date prefix and trailing key, and `reportKeyFromFileName` still reads old and new names. The report download name uses the rule too.
- [x] AC-07: The `increment: "new"` launch brief and the launch `branch` parameter description ask for a short name (`--name` with 3 to 5 words).
- [x] AC-08: The thread folder chip shows a folder of up to 40 characters in full at the `sm` width and truncates in the middle beyond that. The changed-files directory row gives up its leading folders before the last one, so `.specweave/increments/1550-card...` shows the increment folder. (Checked by width class `sm:max-w-80` and the head/tail split in `ThreadMetaRow.test.tsx` and `ChangedFilesTree.test.tsx`; no pixel measurement was taken.)

## Approach

1. specweave: add `shortName(text, { from: 'title' | 'name' })` in `src/utils/short-name.ts`. `create-increment.ts` uses it for the title slug and to cap `--name`. Update the `--name` help line and `skills/sw-increment/SKILL.md`.
2. specwithcode: add `packages/shared/src/shortName.ts` with the same rule and its own tests (the two repositories share no package). Use it in `formatGeneratedBranchName` (non-custom), `threadReport.ts` `slug`, and `reportOutline.ts` `reportFileName`. Update the branch prompt, the launch brief in `launchIncrement.ts`, and the `branch` description in `orchestrationV2.ts`.
3. UI: `ThreadMetaRow.tsx` folder chip uses `MiddleTruncate` and widens to `sm:max-w-80` (320 px; 40 mono characters at text-xs are about 288 px). The `ChangedFilesTree.tsx` directory row splits off the last segment and lets the leading folders shrink first.

Rejected: changing `sanitizeBranchFragment`, which also normalizes existing PR head branches (`GitManager.ts:312`, `BitbucketApi.ts:531`); changing the worktree folder hash, which would rename folders for branches that already exceed 40 characters; a length check in `parseIncrementId`, which would refuse 454 existing folders.

Risk: an agent that passed a long `--name` and then built the folder path itself gets a different folder. The CLI prints the folder it made (and `--json` returns it), and the note on stderr says it was shortened.

## Delivery

- specweave: https://github.com/anton-abyzov/specweave/pull/2331 (`1cc1f2a91`)
- specwithcode: https://github.com/anton-abyzov/specwithcode/pull/1047 (`4dd076abc`)

## Decisions

### Asked
- D-03: Rename existing long increment folders? → No (coordinator, November 28, 2026, under the owner's standing "use recommended options" rule). The cost: 454 folders, about 2,147 referencing lines in 1,047 files under `.specweave/increments`, plus 44 lines in 8 files outside (living docs, reports, state), plus thread bindings in each machine's SpecWithCode database, synced GitHub issues, `inc/NNNN-*` branches and links in past reports and chats. Lookups by number keep working without a rename. A rename would be a separate increment with a redirect map (old folder name to new) checked by `specweave` resolution, run once per repository with every thread stopped.
### Defaulted (change any before sw-do)
- D-01: The cap is 5 words and 40 characters. 40 matches the existing worktree folder limit, which was set for Windows path length.
- D-02: A long `--name` is shortened with a note, not refused. Refusing would stop agents mid-launch.
### Open
- none

## Tasks

### T-01 specweave short increment names
- AC: AC-01, AC-02, AC-03 | Files: repositories/anton-abyzov/specweave/src/utils/short-name.ts, repositories/anton-abyzov/specweave/src/cli/commands/create-increment.ts, repositories/anton-abyzov/specweave/bin/specweave.js, repositories/anton-abyzov/specweave/tests/unit/utils/short-name.test.ts, repositories/anton-abyzov/specweave/tests/unit/cli/commands/create-increment-auto-id.test.ts | Test: npx vitest run --config vitest.unit.config.ts tests/unit/utils/short-name.test.ts tests/unit/cli/commands/create-increment-auto-id.test.ts

### T-02 sw-increment skill states the rule
- AC: AC-04 | Files: repositories/anton-abyzov/specweave/skills/sw-increment/SKILL.md | Test: npm run lint:skills

### T-03 SpecWithCode branch, report and brief names
- AC: AC-05, AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/shortName.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/shortName.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json, repositories/anton-abyzov/specwithcode/packages/shared/src/git.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/git.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadReport.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/threadReport.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/reportOutline.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/reportOutline.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/TextGenerationPrompts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/textGeneration/TextGenerationPrompts.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/launchIncrement.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/launchIncrement.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/orchestrationV2.ts | Test: npx vp test run --config ../../vite.config.ts src/shortName.test.ts src/git.test.ts src/threadReport.test.ts (in packages/shared)

### T-04 Chips show the meaningful part
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadMetaRow.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ThreadMetaRow.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChangedFilesTree.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ChangedFilesTree.test.tsx | Test: npx vp test run --project unit src/components/chat/ChangedFilesTree.test.tsx src/components/chat/ThreadMetaRow.test.tsx (in apps/web)
