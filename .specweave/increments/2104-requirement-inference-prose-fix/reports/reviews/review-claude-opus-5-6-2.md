<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=5261e723923bbf17361ab67567bc840d8eac1be6 head=2ca721da47fe10f57d2e3c87dc5affa8e0d858f7 at=2026-12-29T05:38:12.630Z -->
# Review: 2104 Requirement inference prose fix, round 2
Verdict: fix first · risk: medium · 2 files changed since round 1 · 6 findings (1 high, 5 medium)
Reviewer context: new session, Claude Opus 5.6 reviewing Gemini Neon. Commit `2ca721da47fe10f57d2e3c87dc5affa8e0d858f7`, compared with round 1 (`db82e1a1f5e71e402c91c8938683df48ac699dff`) and the merge base (`5261e723923bbf17361ab67567bc840d8eac1be6`).

All paths are in `anton-abyzov/persi`. Every example was run through all three versions of `resolveNeeds`. "Base" is the merge base, "round 1" the previously reviewed commit, "new" this commit.

## [high] apps/server/src/fleet/requirementInference.ts:30 version pins such as "7.x" and "15-beta" are no longer seen
The new guard `(?![-][a-z]|-\d{2}\b|\.[a-z]|\/)` was added for script names (`01-build.sh`), but `releaseSuffix` also serves catalog programs, operating systems and products. Base and round 1 refuse all of these as unverifiable versions; new does not:

- Catalog and OS, version dropped and work admitted: `Use FFmpeg 7.x` returns `needs: ["ffmpeg"]` with no `uncertain`. The same happens for `Requires FFmpeg >= 7.x`, `Requires Blender 4.x`, `Requires Xcode 26.x`, `Requires macOS 15.x`, `Use macOS 15-beta`, `Run FFmpeg v7-beta` and `Use FFmpeg 7/8`.
- Runtimes, nothing recorded at all: `Use Node 22.x`, `Requires Node >=22.x`, `Use Python 3.x`, `Use Node 22-alpine`.

This removes a 2073 protection and breaks AC-03 and AC-04. It is not covered by a test.
Fix: apply the filename and slug guard only to CLI arguments in `hasCliVersion`, limit it to real script extensions, and accept `.x`. Add these phrases to the refused list.

## [medium] apps/server/src/fleet/requirementInference.ts:573 APIs of services with a desktop app are refused again
`knownDesktopApps` now blocks the API qualifier. `Use the Slack API`, `Use the Notion API to read the page`, `Use the Telegram API for the status`, `Use the Figma API` and `Use the Linear API` passed in round 1 and are refused in new, as in base. AC-03 says web APIs do not become programs. None of the 217 routines or 4,000 messages I replayed contains this case.
Fix: when `api`, `sdk`, `webhook` or `endpoint` follows, exempt the name even if it has a desktop app.

## [medium] apps/server/src/fleet/requirementInference.ts:726 noun "run" is refused again before a flag or a capitalized word
The new `!cliFlag` and `!namedProduct` conditions undo part of AC-01. Two real M5 messages show it: `this run uses --jobs 1` records `uses`, and `In this run WebFetch saved files` records `webfetch`. `The scheduled run Anton started` records `anton`. Round 1 passed all three; base refused them.
Fix: after a determiner, `run` is a noun, so skip an unknown token whether or not a flag or capital follows. This corrects my round 1 advice, which asked for the flag and product conditions. The determiner rule at line 527 already handles `First run WidgetMaker`.

## [medium] apps/server/src/fleet/requirementInference.ts:765 function calls are read as version pins
The suffix accepts `(` before a number, and the version branch runs before the code-call exemption. `Use crypto.randomBytes(32)` (a real message) and `Use setTimeout(100)` passed in both base and round 1 and are now refused. `Use Math.max(3)` and `Use Array(10)` passed in base.
Fix: do not treat `name(` with no space as a version.

## [medium] apps/server/src/fleet/requirementInference.ts:561 the people rule still accepts some programs, and can drop a catalog need
Every example in the round 1 finding is fixed, but the desktop-app list is finite. `Requires Fusion at the Mac`, `Requires Cinema at the Mac`, `Requires Affinity at the desk` and `Needs Capcut's timeline` are refused in base and pass in new. The new second-person group (line 543) also takes any capitalized word: `Requires Anton and Blender at the Mac` returned `blender` in base and round 1, and returns nothing now.
Fix: check the second name against the catalog and `knownDesktopApps`. The single-name ambiguity can stay as a documented limit.

## [medium] apps/server/src/fleet/requirementInference.ts:784 catalog programs after an exempt first word are dropped
`tailMode` stays `none` for scripts and ordinary words. `Run build.sh and ffmpeg`, `Run checks and FFmpeg`, `Use tests and Blender` and `Use the postiz API and Blender` found the program in round 1 and return nothing in new. Base also missed them, but AC-04 says an exempt operand never skips the rest of the list.
Fix: use `known-only` instead of `none` for these cases.

## Round 1 findings
- Closed: ordinals and role nouns (`:427`), list versions (`:664`), Google and desktop apps (`:385`), UI words and possessives (`:435`), `local <word>` (`:638`), advisory human (`:432`), lists after ordinary words (`:648`, except the last finding above), `Inspect Figure 3` (`:614`), `openSCAD` (`:421`), scan cost (`:574`).
- Closed as reported, with a side effect above: people (`:437`) and CLI arguments (`:620`).
- Partly closed: missing CLIs (`:228`). `touch` and the people phrases pass. `xcrun`, `codesign`, `ffprobe`, `docker` and `claude -p` are still refused, which the author states is intended.

## What holds
- AC-05: 0 of 11 original prompts pass on the merge base, 11 of 11 on this commit. Each fixture prompt differs from the current routine by one line; the ones I could see in full match the diagnosis wording.
- The nine requirement and routine test files pass, 379 of 379.
- All 67 enabled routines pass. Refusals across all 217 stored routines: 17 base, 6 new.
- On the 4,000 most recent user messages under 20,000 characters: 278 refused in base, 136 in round 1, 138 in new. One is newly refused against base, nine against round 1.
- Six repeated 14,000-character inputs take 1.9 to 3.0 ms, against 1.5 to 2.5 ms in base.

Limits: the replay used a small stand-in for the `effect` schema check and the program list; the test suite used the real modules. CI had not finished when this was written.
