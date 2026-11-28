<!-- specweave review: reviewer=muse-wonder-full-1.0 model=muse-wonder-full-1.0 family=meta author=unknown depth=standard repo=. base=ba5b7b287ac5feca6e470c9fcbb1ea587386e165 head=037639218f2039b9a1257e43212830b009490d76 at=2026-11-28T21:51:25.845Z -->
# Review: 1555 short, consistent names (round 1)
Verdict: ship

Reviewer: Muse Wonder Full 1.0 (Meta, Muse Code), November 28, 2026. Author: Claude Opus 5.5 (Claude). Adversarial, read-only. No prior findings (four earlier Codex attempts failed in the provider).

Reviewed heads: specweave `74e9b0258631d919753050b63a87e74b1d3e23c3` (branch `short-names`, PR anton-abyzov/specweave#2331), specwithcode `4dd076abc21c8c3a71e97ce2061181d7c224e4bf` (PR anton-abyzov/specwithcode#1047), umb `037639218f2039b9a1257e43212830b009490d76` (PR anton-abyzov/specweave-umb#398). D-03 settled: existing folders are not renamed.

## Findings, most severe first

1. Medium. The branch cap only caps the segment after the last slash, and counts words by hyphens only, so the 5-word backstop is evadable and prefixed branches exceed every 40-character budget downstream (`packages/shared/src/git.ts:54`, `packages/shared/src/shortName.ts:132`). Verified against the real `formatGeneratedBranchName`: `one-two-three-four-five-six/seven-eight-...` keeps a 6-word first segment (55 characters total); `add_search_to_the_dashboard_page_now` passes as one "word" because `sanitizeBranchFragment` keeps underscores (`packages/shared/src/git.ts:39`). A rule-following `fix/` plus 40 characters is 44 total, so the spec's claim that such names never reach the worktree hash fallback is wrong wherever a folder is derived from that branch (`apps/server/src/worktreePlacement.ts:98` hashes anything over 40 characters total). The rule is also stated three ways: descriptive part only (`packages/shared/src/git.ts:51`), whole branch (`packages/contracts/src/orchestrationV2.ts:704`), and branch plus a semantic prefix on top (`apps/server/src/textGeneration/TextGenerationPrompts.ts:206`). No invalid ref results; impact is readability, the thing this increment is for.

2. Medium-low. Filler dropping applies to short titles too, which contradicts AC-01 ("a title of 5 or fewer short words keeps its words") and can drop a meaning-bearing homograph (`src/utils/short-name.ts:79` in specweave, `packages/shared/src/shortName.ts:145` in specwithcode). Verified: `Fix the login form` becomes `fix-login-form`; `Fix CAN bus error` becomes `fix-bus-error`; `May release notes` becomes `release-notes`. The Rule section sanctions filler dropping, so the spec disagrees with itself; authors can override with `--name`.

3. Low. A chosen `--name` is split on hyphens only, never kebab-normalized (`src/utils/short-name.ts:65`). `--name my_feature` passes the cap unchanged and then hard-fails in reservation (`src/core/increment/number-reservation.ts:77`); `--name Card-Answer` creates a non-kebab folder. A name that caps to empty (`--name ---`) reports "Could not derive an increment name from the title; pass --name" (`src/cli/commands/create-increment.ts:130`), and the shortened warning (`src/cli/commands/create-increment.ts:127`) also fires when an explicit `--id` means the name is not used at all (`src/core/increment/template-creator.ts:189` reserves by id).

4. Low. The AC-08 chip test does not test what it claims (`apps/web/src/components/chat/ThreadMetaRow.test.tsx:91`, component at `apps/web/src/components/chat/ThreadMetaRow.tsx:325`). It renders a 27-character folder, asserts the `sm:max-w-72` class and full DOM text, but `MiddleTruncate` always renders the full string in the DOM, split into head and tail spans. A true 40-character folder at the chip's `text-xs` mono is about 288 px wide, exactly the `max-w-72` cap, so "shown in full at sm" is at best at the limit and is not verified visually.

## Verified safe

- Report dedupe and lookup do not depend on the slug: saves scan the directory and match the trailing key (`apps/server/src/project/ThreadReports.ts:217`, duplicate check at `apps/server/src/project/ThreadReports.ts:780`), and the key regex still reads pre-1555 file names (`packages/shared/src/threadReport.ts:334`, covered by `threadReport.test.ts`).
- Capped branch collisions do not fail hard: rename uniquifies with `-1` to `-100` (`apps/server/src/vcs/GitVcsDriverCore.ts` `resolveAvailableBranchName`), and `sanitizeBranchFragment` is untouched, so existing PR head branches pass through unchanged. Increment folders cannot collide after capping because the number reservation is unique per folder.
- `parseIncrementId` is unchanged, so existing long folders still resolve by number and full name (AC-03).
- The two `shortName` copies have not drifted: filler sets identical (74 words), logic identical after formatting normalization, and 29 probe inputs including accents, emoji, versions, underscores and overlong words agree on both. Risk remains that nothing automated guards future drift across the repositories.
- Generated files are in step at specweave `74e9b0258`: fish and zsh completions and the plugin skill copy regenerated; the bash completion carries no descriptions, so nothing is stale there.
- UI: the folder chip row wraps (`flex-wrap`), so the wider chip cannot overflow at `sm`; below `sm` the cap is unchanged. `DirectoryLabel` in `ChangedFilesTree.tsx` splits on the last slash and falls back to a single truncating span otherwise.

## Checks run

- specweave: `npx vitest run --config vitest.unit.config.ts tests/unit/utils/short-name.test.ts tests/unit/cli/commands/create-increment-auto-id.test.ts` (21 passed); all create-increment and template-creator files (52 passed); whole `tests/unit/cli/commands/` directory (824 passed, 10 skipped on rerun; one unidentified flake in the first run, not reproduced).
- specwithcode shared: `npx vp test run src/shortName.test.ts src/git.test.ts src/threadReport.test.ts` (81 passed). Web: `ChangedFilesTree.test.tsx`, `ThreadMetaRow.test.tsx`, `reportOutline.test.ts` (42 passed). Server: `TextGenerationPrompts.test.ts`, `launchIncrement.test.ts` (54 passed).
- Direct probes of both `shortName` copies and of `formatGeneratedBranchName` under Node type stripping (scripts in `/tmp`, not committed).
