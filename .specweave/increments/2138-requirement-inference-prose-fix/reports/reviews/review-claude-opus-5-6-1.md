<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=5261e723923bbf17361ab67567bc840d8eac1be6 head=db82e1a1f5e71e402c91c8938683df48ac699dff at=2026-12-29T05:29:18.338Z -->
# Review: 2104 Requirement inference prose fix
Verdict: fix first · risk: high · 3 files · 13 findings (7 high, 4 medium, 2 low)
Reviewer context: new session, Claude Opus 5.6 reviewing Gemini Neon. Commit `db82e1a1f5e71e402c91c8938683df48ac699dff`, merge base `5261e723923bbf17361ab67567bc840d8eac1be6`.

All paths are in `anton-abyzov/persi`. "Old" is the merge base, "new" is the reviewed commit. Every example was run through both versions of `resolveNeeds`. The nine requirement and routine test files pass (336 of 336), so none of these failures is covered by a test.

## [high] apps/server/src/fleet/requirementInference.ts:427 imperative "First run X" is treated as a noun
`nounRunBefore` contains `first`, `next`, `second`, `each`, `test`, `agent` and `worker`; line 575 then skips the whole operand.
`First run WidgetMaker to export the clips`: old refuses `widgetmaker`, new returns `needs: [], unknown: undefined`. The same happens for `Next run WidgetMaker`, `Have the agent run WidgetMaker` and `First run Python 3.12` (the version is lost too). Breaks AC-03 and AC-04.
Fix: require a determiner before ordinals and role nouns, and do not skip when a product, flag, marker or version follows.

## [high] apps/server/src/fleet/requirementInference.ts:437 programs are mistaken for people
`personContext` never checks that the token is a person, and its verbs include `open`, `run`, `send`, `test` and `verify`.
`Requires WidgetMaker to verify the export`, `Needs Photoshop to send the file`, `Requires Photoshop at the Mac` and `Needs WidgetMaker available`: old refuses each, new accepts each. Breaks AC-03 (`This task requires Photoshop`).
Fix: keep only verbs that need a person (approve, confirm, decide, unlock, sign in), and drop `available` and `at the Mac` for product-shaped names.

## [high] apps/server/src/fleet/requirementInference.ts:664 later list operands lose their version constraint
The tail scanner skips every `standardCli` name without checking the version after it.
`Use FFmpeg and Python 3.12`: old refuses `python`, new returns only `ffmpeg`. `Use Blender and Node 22` and `Use Blender and Python >= 3.12` behave the same. `Use Node and Python 3.12` was refused by old through `node`; new accepts it. Breaks AC-04.
Fix: give tail operands the same version and marker checks as the first operand.

## [high] apps/server/src/fleet/requirementInference.ts:385 "Google Chrome" is accepted as a web service
Only the first word is compared with `webServices`, at line 459.
`Use Google Chrome`: old refuses `google`, new accepts. `Use Google Earth Pro` and `Open Google Drive for desktop` do the same. `Open Notion` and `Open Linear` (lines 409-410) are also exempt, although both ship desktop apps and the spec limits this list to web-only services. AC-03 names Chrome as a program to refuse.
Fix: match Google web products by full name, and remove Notion and Linear.

## [high] apps/server/src/fleet/requirementInference.ts:435 a trailing "settings", "service" or "'s" hides a desktop app
Lines 449 and 452 exempt any product followed by `'s`, `settings`, `preferences`, `page`, `console`, `service` and similar words. The merge base allowed this only for `Open Persi settings`.
`Open OBS settings`, `Open Photoshop preferences`, `Use Photoshop's export dialog` and `Use WidgetMaker service`: old refuses each, new accepts each.
Fix: exempt local-UI words only for Persi and known web services, and exempt possessives only after `need` or `require`.

## [high] apps/server/src/fleet/requirementInference.ts:638 ordinary "local <word>" is now refused
`installedPrefix` is true for `local`, and this branch records any word after it.
`Inspect the local crash evidence`: old passes, new refuses `crash`. `Run local smoke checks` gives `smoke`, `Open the local server` gives `server`. Two real launch messages on M5 that old accepts are refused this way. Breaks AC-01.
Fix: for lowercase words, let only `installed` act as the marker; `local` needs a product-shaped name or an app noun.

## [high] apps/server/src/fleet/requirementInference.ts:620 command arguments are read as versions
`explicitVersionSuffix` accepts any `N.N` after a standard CLI, and line 619 accepts any leading digits after a runtime.
All of these pass in old and are refused in new as an unverifiable version: `Run sleep 0.5`, `Run timeout 0.5 cmd`, `Run ssh 192.168.1.5`, `Run bash 01-build.sh`, `Run node 1-setup.mjs`, `Run python3 2026-report.py`. Breaks AC-02.
Fix: apply bare numbers only to `versionedCli`, and reject digits that continue into a filename, an IP address or a hyphenated word.

## [medium] apps/server/src/fleet/requirementInference.ts:432 any name counts as a human
The `i` flag makes `[A-Z][a-z]+` match any word. `Tell Codex to open Photoshop` and `Ask subagents to use WidgetMaker`: old refuses, new accepts. Work delegated to an agent still runs on the machine.

## [medium] apps/server/src/fleet/requirementInference.ts:648 lists that start with an ordinary word are now scanned
`Use HTML and Tailwind` gives `tailwind`, `Run tests, Anton said` gives `anton`, and `Use SVG or Canvas` gives an alternatives refusal. Old passes all three. In real launch messages, `do not edit, commit, push, run simulators or xcodebuild` is newly refused in two threads: the clause split loses the "not", then the scan reaches `xcodebuild`.

## [medium] apps/server/src/fleet/requirementInference.ts:614 the version branch runs before the ordinary-target check
`Inspect Increment 2104`, `Inspect Figure 3` and `Inspect Slide 4` pass in old and are refused in new, because the `inspect` exemption is now reached too late.

## [medium] apps/server/src/fleet/requirementInference.ts:228 AC-02 and AC-03 examples are only partly covered
Still refused, as in old: `Run xcrun --sdk iphoneos`, `Run codesign --verify x`, `Run ffprobe -v error in.mp4`, `Run docker --version`, `Run claude -p hello`, `Run touch -t x`. People without the listed context are refused too: `Needs Anton for approval`, `Needs Anton and Elena to confirm`.

## [low] apps/server/src/fleet/requirementInference.ts:421 camelCase narrowing drops real names
`/^[a-z][A-Z]/` fixes `clientRequestId` but also accepts `Use openSCAD`, which old refuses.

## [low] apps/server/src/fleet/requirementInference.ts:574 repeated prefix scans grow quadratically
Each match runs unbounded regexes over the full preceding clause. `open a ` repeated to 14,000 characters took 183 ms, against 5 ms in old. No exponential backtracking was found; 1,500 real messages took 4.3 s in total, against 4.1 s.

## What holds
- Declared needs still combine by union. No real message lost a catalog or OS need.
- `Required programs:` lists, backtick transparency, `Open OBS` and `Use Git and Blender` work as specified. Both callers use the shared resolver, so admission and launches agree.
- On 1,500 M5 launch messages, refusals fall from 400 to 275, with 5 newly refused.
- All 67 enabled routines pass, but they also pass on the old code today. The "67/67" ledger evidence therefore does not show that this change fixed them. The tests contain phrases from the diagnosis, not the 11 full prompts AC-05 names; I did not have those originals to run.
