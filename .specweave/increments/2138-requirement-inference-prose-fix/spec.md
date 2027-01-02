# 2104 Fix requirement inference false positives on ordinary prose and CLI examples

## Problem

Persi `v1.3.49` (increment `2073`, PR `#2111`) added requirement inference (`apps/server/src/fleet/requirementInference.ts`) before routine dispatch (`ScheduledTaskAdmission.ts`) and thread launches. Its `direct` heuristics misread ordinary English prose, standard CLI command examples with flags, people's names, web services/APIs, and HTTP verbs as unverifiable required desktop programs, hard-blocking four M5 routines on December 28, 2026 (`alone`, `anton`, `curl`, `python3`), putting seven additional enabled routines at risk (`bing`, `saw`, `status`, `python3`, `get`, `postiz`), and refusing thread launches containing ordinary prose such as `run headless`.

## Scope

In:
- Fix `resolveNeeds` in `repositories/anton-abyzov/specwithcode/apps/server/src/fleet/requirementInference.ts` so ordinary prose, noun uses of `run`/`use`, standard OS/developer CLI command examples with flags, script files, names of people, web services/APIs/dashboards, advisory human instructions, and HTTP verbs/technical acronyms never become required programs.
- Preserve all `2073` protections for declared needs, catalog programs (`skydive`, `blender`, `ffmpeg`, `xcode`, `ios_simulator`), explicit software declarations (`Required programs:`), explicit markers (`.app`, `app`/`application`/`program`/`executable`/`installed`/`local`), version pins, operating systems, and unfamiliar desktop applications (including uppercase apps such as `OBS`).
- Document and preserve union semantics for combining declared `needs` and inferred requirements across both routine admission and thread launches.
- Add regression tests covering every triggering phrase from the December 28, 2026 diagnosis, all 11 original routine prompts, mixed operand lists, routine admission, and thread launches, plus cases that must still be refused.

Out:
- No changes to the program catalog (`MachineProgram`), probe execution, routine schedules, or release automation. No Persi restart, access changes, or public posts.

## Acceptance Criteria

- [ ] AC-01: Ordinary prose (including noun uses of `run`/`use` and clause-ending adverbs such as `scheduled run alone`, `the run saw`, `its run status`, `the run finished`, `run headless`) produces no inferred or unknown requirements.
- [ ] AC-02: Standard OS/developer CLI command examples with flags (such as ``Run `curl -s ...` ``, ``run `python3 -I status.py` ``, `On M5 run python3 -B "/path/script.py"`, `run git -C repo status`, `run vitest --run`) and script filenames (`*.py`, `*.sh`, `*.js`, `*.ts`) do not become unknown programs unless given a version constraint or explicit software marker (`Required program:`, `installed`, `.app`, `desktop app`).
- [ ] AC-03: Names of people in human context (`Spoken requests need Anton at the Mac`, `Needs Alex to confirm`, `Requires Elena's approval`), web services/APIs/dashboards (`open Bing Webmaster Tools`, `use the Postiz API`), advisory human recommendations (`recommend that the owner open ...`), and HTTP verbs/acronyms (`use GET only on the scheduler`, `use POST`) do not become unknown programs, while real desktop applications (`Open Logic Pro`, `Use Chrome`, `Open Slack`, `Open OBS`, `This task requires Photoshop`, `Run widgetmaker --export`, `Use the installed Python`) and version constraints (`Run Python 3.12`, `Use Node 22`, `Run FFmpeg 7.1 or newer`) are still refused.
- [ ] AC-04: Declared `needs` and inferred requirements combine by union: explicit `needs` (including routine `brief.needs` and bound thread `machineNeeds`) are never weakened by prose, and clearly stated extra catalog programs, unfamiliar programs, or version constraints in `title`/`prompt` are still enforced rather than silently dropped; exempting one operand in a list (`Use Git and Blender`, `Use Postiz API and WidgetMaker`) never skips checking the remaining operands.
- [ ] AC-05: All 11 original routine prompts from the December 28, 2026 diagnosis pass `resolveNeeds` cleanly with `unknown === undefined` and `uncertain === undefined`, and `2073`'s existing test suite passes (with `"Use widgetmaker"` explicitly documented and adjusted because the bare lowercase `standalone` heuristic encoded the bug).

## Approach

### Key decision: how declared needs and inferred needs combine (D-02)

Declared `needs` and inferred requirements combine by **union**, never by suppressing inference when `declared` is present:
- Explicit declarations (`needs` on a launch, `brief.needs` on a routine, or `machineNeeds` on a bound thread) are always preserved; prose negation (`Do not use FFmpeg`) never removes a declared need.
- Inferred catalog programs, OS requirements, explicit version constraints, and clearly stated unfamiliar programs in `title`/`prompt` are still merged and enforced alongside declared `needs`. For example, `declared: ["macos"]` with `"Use Blender"` requires `["macos", "blender"]`, `declared: ["macos"]` with `"Use WidgetMaker"` still refuses `widgetmaker`, and `declared: ["macos"]` with `"Run FFmpeg 7.1 or newer"` still refuses the unverifiable version.
- Suppressing inference whenever `declared` is set was rejected for two reasons: (1) 65 of 66 enabled M5 routines (including all 11 broken routines) have no `brief.needs`, so suppression would not even fix the routine failures; and (2) suppressing inference when `declared` is set would silently drop real extra requirements whenever a caller supplies a partial `needs` list such as `["macos"]`. Fixing the false positives directly inside `resolveNeeds` eliminates false blocks on both declared and undeclared work without creating a silent bypass.

### Changes in order

1. `repositories/anton-abyzov/specwithcode/apps/server/src/fleet/requirementInference.ts`:
   - Remove the `standalone` rule (lines 260-264), which turned any >2-char lowercase word after `use|run|invoke|execute|launch` at end-of-clause into an unknown program.
   - Skip noun-phrase uses of `run` and `use` when immediately preceded by a determiner, possessive, or noun modifier (`the`, `a`, `an`, `this`, `that`, `its`, `scheduled`, `normal`, `screen`, etc.), and skip advisory human-delegation clauses (`recommend that the owner open ...`, `ask/tell/prompt <person> to open ...`).
   - Evaluate explicit software markers (`named` + `installed`/`local` prefix, `.app`, `desktop/local app|application|executable|binary`) and version constraints (`releaseSuffix`) **before** exemptions, so `Use the installed Python`, `Run python 3.12`, `Run Python 3.12`, `Use Node 22`, `Required program: python3`, and `Run widgetmaker --export` are all still refused.
   - Exempt standard OS/developer CLI binaries (`curl`, `python`, `python3`, `node`, `bash`, `sh`, `git`, `gh`, `jq`, `rg`, `grep`, `awk`, `sed`, `find`, `ps`, `make`, `vitest`, `persi`, `specweave`, etc.) and script filenames (`*.py`, `*.sh`, `*.mjs`, `*.cjs`, `*.js`, `*.ts`, `*.rb`, `*.pl`) when unmarked and unversioned, preserving backtick handling so formatting never hides real requirements (``Run `ffmpeg -i input.mp4` ``, ``Use `Blender` ``, ``Required program: `WidgetMaker` ``).
   - Keep `/^[A-Z]{3,}$/u` in `namedProduct` so uppercase desktop apps like `Open OBS` remain refused, while adding HTTP verbs (`get`, `post`, `put`, `patch`, `delete`, `head`, `options`, `connect`, `trace`) and standard technical acronyms/months/weekdays to `ordinary`.
   - Extend `ordinaryTarget` to recognize human/person contexts (possessive `'s`, `need/require <Name> at the Mac/desk/...`, `need/require <Name> to <human-verb>`, `here`/`in person`/`available`), web service/API/dashboard/UI/code qualifiers (`Postiz API`, `Bing Webmaster Tools`, `Google Search Console`, `Dashboard`, `Portal`, `Console`, etc.), and well-known unmarked web-only services.
   - Exempt **one operand at a time** instead of `continue`ing past the `tail` list scanner, so `Use Git and Blender` and `Use Postiz API and WidgetMaker` still inspect every operand in the list, while guarding `tail` against new-clause subjects (`Use FFmpeg and Anton will review`).
2. `repositories/anton-abyzov/specwithcode/apps/server/src/fleet/requirementInference.test.ts`:
   - Explain and replace the single `2073` test case `"Use widgetmaker"` (which encoded the bare-lowercase `standalone` bug) with explicit-marker lowercase coverage (`"Required program: widgetmaker"`, `"Use the widgetmaker app"`, `"Open widgetmaker.app"`, alongside existing `"Run widgetmaker --export"`).
   - Add regression tests for all December 28 diagnosis phrases, HTTP verbs, people's names, web services/APIs, standard CLI examples, backticked real programs, uppercase apps (`Open OBS`), explicit installed markers (`Use the installed Python`), version pins (`Run python 3.12`), mixed operand lists (`Use Git and Blender`, `Use Postiz API and WidgetMaker`), and all 11 original routine wordings.
3. `repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskAdmission.test.ts`:
   - Add routine admission tests proving ordinary routine prompts (including `Run curl -s ...`, `run python3 -I status.py`, `scheduled run alone`, `need Anton at the Mac`, `use GET`, `use the Postiz API`) pass with or without `brief.needs`, while declared `brief.needs` combined with extra inferred requirements (`Use WidgetMaker`, `Run FFmpeg 7.1`, `Use Blender`) still enforces the union.

## Decisions

### Asked
- none

### Defaulted
- D-01: Remove the `standalone` bare-lowercase clause-end rule and replace `"Use widgetmaker"` in `requirementInference.test.ts` with explicit-marker lowercase assertions, because unmarked lowercase words at clause end cannot be distinguished from ordinary English prose (`scheduled run alone`, `the run saw`, `its run status`, `run headless`).
- D-02: Keep union semantics for combining declared `needs` and inferred requirements in `resolveNeeds` and `ScheduledTaskAdmission.checkRoutineNeeds`, never suppressing inference when `declared` is set, so partial declarations cannot silently drop extra stated requirements.
- D-03: Keep backtick formatting transparent (strip markdown backticks before parsing) and rely on standard CLI/script exemptions rather than blanket backtick exemptions, so ``Run `ffmpeg -i input.mp4` ``, ``Use `Blender` ``, and ``Required program: `WidgetMaker` `` remain enforced.
- D-04: Keep `/^[A-Z]{3,}$/u` in `namedProduct` so uppercase desktop apps (`Open OBS`) remain refused, and exempt HTTP methods and common technical acronyms explicitly in `ordinary`.

### Open
- none

## Tasks

### T-01 Narrow requirementInference heuristics and preserve 2073 protections
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/requirementInference.ts | Test: bash -lc 'COPY=$(persi checks copy /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-a9f61db2/repositories/anton-abyzov/specwithcode --ref HEAD) && persi checks run --label "2104 unit tests" -- bash -lc "cd \"$COPY\" && node node_modules/vite-plus/bin/vp test run --maxWorkers=1 apps/server/src/fleet/requirementInference.test.ts apps/server/src/fleet/programSupport.test.ts apps/server/src/fleet/launchNeeds.test.ts apps/server/src/scheduledTasks/ScheduledTaskAdmission.test.ts"'

### T-02 Add diagnosis, routine admission, and combined-needs regression tests
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/requirementInference.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/scheduledTasks/ScheduledTaskAdmission.test.ts | Test: bash -lc 'COPY=$(persi checks copy /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-a9f61db2/repositories/anton-abyzov/specwithcode --ref HEAD) && persi checks run --label "2104 full requirement suite" -- bash -lc "cd \"$COPY\" && node node_modules/vite-plus/bin/vp test run --maxWorkers=1 apps/server/src/fleet/requirementInference.test.ts apps/server/src/fleet/programSupport.test.ts apps/server/src/fleet/launchNeeds.test.ts apps/server/src/fleet/RemoteWorkers.test.ts apps/server/src/mcp/toolkits/project/remoteLaunch.test.ts apps/server/src/scheduledTasks/ScheduledTaskAdmission.test.ts apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts apps/server/src/scheduledTasks/ScheduledTaskRouting.test.ts apps/server/src/scheduledTasks/ScheduledTaskTransfer.test.ts"'

### T-03 Restrict numeric slash paths to lowercase run/execute commands (PR #2212 follow-up)
- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/fleet/requirementInference.ts, repositories/anton-abyzov/specwithcode/apps/server/src/fleet/requirementInference.test.ts | Test: bash -lc 'COPY=$(persi checks copy /Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-a9f61db2/repositories/anton-abyzov/specwithcode --ref HEAD) && persi checks run --label "2104 follow-up tests" -- bash -lc "cd \"$COPY\" && node node_modules/vite-plus/bin/vp test run apps/server/src/fleet/requirementInference.test.ts apps/server/src/fleet/programSupport.test.ts apps/server/src/fleet/launchNeeds.test.ts apps/server/src/fleet/RemoteWorkers.test.ts apps/server/src/mcp/toolkits/project/remoteLaunch.test.ts apps/server/src/scheduledTasks/ScheduledTaskAdmission.test.ts apps/server/src/scheduledTasks/ScheduledTaskRunner.test.ts apps/server/src/scheduledTasks/ScheduledTaskRouting.test.ts apps/server/src/scheduledTasks/ScheduledTaskTransfer.test.ts apps/server/src/handoff/handoffMove.test.ts"'
- Recorded limits from PR #2212 (merged as `ec57d1cde34412d5fdf1b5401b5359ed7e1d1f94`, Round 5 review `reports/reviews/review-claude-opus-5-6-5.md`):
  1. Medium: version-before-slash forms with three or more slash segments (`Use Node 22/npm/pnpm`, `Use Python 3/pip/uv`) or a tool ending in `.js` (`Use Python 3/Node.js 22`, `Use Node 22/Next.js 15`) bypassed the version check because `cliFileOrIpArg` matched numeric slash paths regardless of action or command casing.
  2. Low: extensionless files inside a single numbered folder (`run node 10-setup/start`) were refused after Round 4 narrowed `cliFileOrIpArg` to require either a known extension or a second slash.
  Fix: split `cliNumericPathArg` out of `cliFileOrIpArg` and apply it only when the action is `run` or `execute` and the command token is lowercase (`token === name`), preserving linear-time regex matching and all 11 original routine wins.
