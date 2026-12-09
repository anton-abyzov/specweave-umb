# ScrollCraft skill v2.0.0 with the Nano Banana 3 layer workflow, usable on M5

## Problem

`scrollcraft-layout` in the vskill repo (`plugins/frontend/skills/scrollcraft-layout/SKILL.md`) is v1.0.0: 41 lines from September 25, 2026, written from Nate Herk's August 2026 video. Three things are wrong with it today.

1. It has no layer workflow. The December 9, 2026 video ("Nano Banana 3 Just Changed Claude Web Design Forever", `youtube.com/watch?v=7DuqiSJj5kA`) builds scroll sites from one image split into named planes, with a rebuilt clean plate, text between planes and single-layer edits. v1 says only "at least three planes" and points at Kie for fillers.
2. Its numbers failed in our own run. The Persi scroll home (December 9, 2026) shipped vendored GSAP 3.12.5 (72,214 bytes) + ScrollTrigger (43,380) + page script (8,896) = 124,490 bytes raw against v1's "total JS ≤ 90 KB". GSAP and ScrollTrigger alone exceed the budget, and v1 does not say raw or gzip, or what to do when it is exceeded. v1 also loads GSAP from cdnjs, which breaks offline and self-contained deliveries, and gives no method for frame-exact clips, frame rate or console-error checks.
3. Claude on M5 cannot use it. It is not in Claude's skill list on M5; the owner's settings show it only on m1 as plugin v1.0.0. A plugin-style install nests it under `~/.claude/skills/<plugin>/`, where Claude Code does not list it (the `marketing/*` skills on M5 show this).

## Scope

In: `scrollcraft-layout` v2.0.0 (SKILL.md, `references/`, one verification script), the `frontend` plugin version bump, a merged PR in `anton-abyzov/vskill`, and a user-level install on M5 that Claude Code lists.

Out: other machines (named in the report only), Nate Herk's skill file (behind a sign-in; not fetched, not copied), generating any new art, changes to the Persi page, a vskill CLI release.

## Acceptance Criteria

- [ ] AC-01: SKILL.md is v2.0.0, original text, and covers the interview, the scroll story, real brand assets for logos and UI with generated art for scenery only, design-system tokens first (Weave for Anton's sites), GSAP and ScrollTrigger vendored for deploys, pinning rules, performance budgets with a rule for an exceeded JS budget, reduced-motion and no-JS fallbacks, mobile, headless verification and a "What to watch out for" list. Its description names when to use it and nothing it does not do.
- [ ] AC-02: A reference file gives the Nano Banana 3 layer workflow on the `higgsfield` CLI with parameters that `higgsfield model get nano_banana_3` confirms: transparent background, `image_references`, resolution choices, the `image_background_remover` fallback, layer naming, a depth and scroll-rate table and credit logging. It claims only what was run or what the CLI reports.
- [ ] AC-03: The verification script runs headless against a real scroll page and reports scroll stops, console errors, sideways scroll, frame rate, and the reduced-motion and no-JS renders.
- [ ] AC-04: `npm run lint:skills-spec`, `vskill scan` on the skill, `npm run security:scan` and the repo's tests for the changed area pass.
- [ ] AC-05: The PR is merged in `anton-abyzov/vskill` with required CI green and no AI attribution in commits or the PR body.
- [ ] AC-06: On M5, a new Claude Code session in `/Users/anton/Projects/github/specweave-umb` lists `scrollcraft-layout`, with its `references/` and script on disk, and `vskill doctor` reports no new problem.

## Approach

1. Scratch clone of vskill at `~/.specwithcode/m4/scratch/2026-12-09-scrollcraft-v2/vskill`, branch `scrollcraft-v2` (this thread has no worktree of its own, and the shared checkout stays on `main`).
2. SKILL.md holds the method and the decisions an agent must make in order; `references/` holds the detail that is read only at that step: `layers-nano-banana-3.md`, `build.md`, `verify.md`. `scripts/scroll-check.mjs` is the headless check, tested on the Persi scroll home.
3. Sources: the local transcript and `VIDEO-FINDINGS.md` of the December video (another worker's, made without cookies or spend), the Persi run (`batch1.sh`, `process.mjs`, `jobs.log`, `hero-glyph/NOTES.md`), and `higgsfield model get` output.
4. Bump `frontend` 0.2.1 to 0.3.0 in `plugins/frontend/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`, as PR #140 did when it added the skill.
5. After merge: `vskill install anton-abyzov/vskill/scrollcraft-layout --global` on M5 (flat, user scope), `vskill doctor`, and a headless `claude -p` session that lists its skills.

Rejected: `vskill install --plugin frontend`. It nests the skill under `~/.claude/skills/frontend/`, which Claude Code does not list. Rejected: documenting a single-call "unstack" on Higgsfield. The video shows it in Google AI Studio; on Higgsfield only one job per layer with the master as reference was run, and testing the single call would spend credits.

Risk: `vskill update` on other machines follows the lockfile source, so a plugin-style install updates in place but stays nested. The report names this.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 JS budget is stated in gzip and raw, per route: scroll-driven CSS only (0 KB library), or GSAP core + ScrollTrigger vendored (about 115 KB raw, about 45 KB gzip) with page code under 15 KB raw. v1's single 90 KB figure is dropped because the library alone exceeds it raw.
- D-02 The skill keeps its name `scrollcraft-layout`, so existing installs update in place.
- D-03 Install scope on M5 is user (global), so every project on M5 gets it, like `motion-graphics-promo`.
### Open
- none

## Tasks

### T-01 Rewrite the skill as v2.0.0 with references and the check script
- AC: AC-01, AC-02, AC-03 | Files: [repositories/anton-abyzov/vskill/plugins/frontend/skills/scrollcraft-layout/SKILL.md, repositories/anton-abyzov/vskill/plugins/frontend/skills/scrollcraft-layout/references/layers-nano-banana-3.md, repositories/anton-abyzov/vskill/plugins/frontend/skills/scrollcraft-layout/references/build.md, repositories/anton-abyzov/vskill/plugins/frontend/skills/scrollcraft-layout/references/verify.md, repositories/anton-abyzov/vskill/plugins/frontend/skills/scrollcraft-layout/scripts/scroll-check.mjs, repositories/anton-abyzov/vskill/plugins/frontend/.claude-plugin/plugin.json, repositories/anton-abyzov/vskill/.claude-plugin/marketplace.json] | Test: `node plugins/frontend/skills/scrollcraft-layout/scripts/scroll-check.mjs <persi page> <out>` exits 0 and writes `report.json`

### T-02 Lint, scan, test, PR and merge
- AC: AC-04, AC-05 | Files: [repositories/anton-abyzov/vskill/plugins/frontend/skills/scrollcraft-layout/SKILL.md] | Test: `npm run lint:skills-spec && npm run security:scan && vskill scan plugins/frontend/skills/scrollcraft-layout/SKILL.md`, then `gh pr view <n> --json state` is MERGED

### T-03 Install on M5 and prove Claude lists it
- AC: AC-06 | Files: [] | Test: `vskill doctor` and a headless `claude -p` session in the umbrella that names `scrollcraft-layout` among its skills
