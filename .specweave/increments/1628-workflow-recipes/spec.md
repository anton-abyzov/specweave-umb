# Shareable Workflow Recipes for the plan, build and cross-family review chain

## Problem

SpecWithCode already runs a plan, build and cross-family review chain: the coordinator plans, a worker builds on the Daily or Complex track, and a model of another family reviews. It lives in three settings places (`modelLanes.routine`, `modelLanes.complex`, `adversarialReview`) in `settings.json`, with no export or import. Nobody can name the chain, commit it or hand it to a teammate, while bb's Software Factory and Harness plugins are shared by name.

Research: `.specweave/reports/threads/2026-12-04-community-plugins-agent-built-ui-fa9f87-4792c6.md`.

## Scope

In: a declarative recipe file at `<project>/.specweave/workflows/<name>.json`; export of the project's current tracks and review settings as a recipe; import with a person's confirmation; five recipes we ship; a listing on verified-skill.com.

Out: a recipe that runs code, starts threads or schedules routines by itself; a new orchestration engine; recipes changing machine-wide settings; the post-merge routine the research mentioned (a routine is created by its owner, not by a file).

## Acceptance Criteria

- [ ] AC-01: A recipe file names the planning model, the Daily and Complex track rows, the review order, whether review runs when a feature completes, and an increment template; a file with an unknown key, a wrong type or over 32 KB is refused with the reason and changes nothing.
- [ ] AC-02: "Export as recipe" in the project's model settings writes `.specweave/workflows/<name>.json` that imports back to the same settings.
- [ ] AC-03: Importing a recipe shows one card listing each setting before and after, marks rows whose model this machine does not have and leaves those rows unchanged, and applies only on a person's click (never an agent, a routine or code).
- [ ] AC-04: An imported recipe changes only that project's overrides; the machine defaults and other projects stay as they were, and "Undo" on the result restores the previous overrides.
- [ ] AC-05: A recipe never places the reviewer in the same model family as the builder: import refuses such a file and names the two rows.
- [ ] AC-06: Five recipes ship in `examples/workflows/` and are listed at `https://verified-skill.com/recipes` with a detail page each and a `studio://import-recipe` link: Plan, build, cross-family review; Bug triage, fix, verify; Security audit; PR stack shipper; Docs and release sync.

## Approach

**App** (`repositories/anton-abyzov/specwithcode`). A `WorkflowRecipe` schema in `packages/contracts/src/workflowRecipe.ts` built from the existing `modelTracks.ts`, `taskRouting.ts` and `adversarialReview.ts` types. `apps/server/src/workflows/WorkflowRecipes.ts` reads and validates files, maps a recipe to a `projectSettingsOverrides[projectId]` patch and back, and checks families with the helper adversarial review already uses to pick another family. Import raises a person-only card (id prefix `recipe-import:`, added to `isPersonOnlyQuestionCard`) and stores the previous overrides for Undo. Export and import buttons go in `ModelTracksSettings.tsx` through a new small component. An agent can call `recipe_propose` to raise the same card, so "set this project up like the recipe" works from chat.

**Platform** (`repositories/anton-abyzov/vskill-platform`). `/recipes` and `/recipes/<slug>`, file-backed like `/mods` in 1627, reusing its catalog helpers. The path is `/recipes` because `/docs/workflows` already documents vskill workflows.

Order: the app schema first, then import/export, then the five files and the platform pages. The platform part reuses 1627's catalog code, so it follows 1627 T-01.

Rejected: YAML (the app has no YAML recipe parser and JSON validates with the existing schema tools); recipes that create routines or threads (that would let a committed file act without a person).

## Review

Adversarial review of every pull request on Gemini 4 Neon (GitHub Copilot Enterprise), then GPT-6.2 Sol if Neon is unavailable. Never Grok 4.7.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 A recipe is settings only. It never starts work.
- D-02 Import is a person-only card and changes project overrides only.
- D-03 Rows naming a model the machine lacks are skipped, not substituted.
- D-04 Public path is `/recipes`, product name "Workflow Recipes".

### Open
- none

## Tasks

### T-01 Recipe schema, validation and settings mapping
- AC: AC-01, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/workflowRecipe.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workflows/WorkflowRecipes.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workflows/WorkflowRecipes.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && vp test run src/workflows

### T-02 Import card, export, undo and the propose tool
- AC: AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/workflows/RecipeImport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/workflows/RecipeImport.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/recipes/tools.ts, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/recipes/handlers.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/cardAnswerProvenance.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/RecipeActions.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/RecipeImportCard.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/server && vp test run src/workflows src/orchestration-v2/CardAnswerGate

### T-03 Five recipes and their documentation
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/examples/workflows/, repositories/anton-abyzov/specwithcode/docs/studio/workflow-recipes.md, repositories/anton-abyzov/specwithcode/apps/server/src/workflows/examples.test.ts | Test: cd repositories/anton-abyzov/specwithcode/apps/server && vp test run src/workflows/examples

### T-04 Recipes pages on verified-skill.com
- AC: AC-06 | Files: repositories/anton-abyzov/vskill-platform/src/lib/mods/recipe-catalog.ts, repositories/anton-abyzov/vskill-platform/src/app/recipes/page.tsx, repositories/anton-abyzov/vskill-platform/src/app/recipes/[slug]/page.tsx, repositories/anton-abyzov/vskill-platform/src/app/api/v1/recipes/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/recipes/route.test.ts, repositories/anton-abyzov/vskill-platform/src/lib/public-sitemap.ts, repositories/anton-abyzov/vskill-platform/src/app/components/nav-links.ts | Test: cd repositories/anton-abyzov/vskill-platform && npx vitest run src/app/api/v1/recipes --maxWorkers=4
