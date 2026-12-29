<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=5261e723923bbf17361ab67567bc840d8eac1be6 head=966b9ecf0d0a4f82c4c566a06a51ca4cd7ab804b at=2026-12-29T05:42:30.918Z -->
# Review: 2104 Requirement inference prose fix, round 3
Verdict: fix first · risk: medium · 2 files changed since round 2 · 3 findings (1 high, 2 medium)
Reviewer context: new session, Claude Opus 5.6 reviewing Gemini Neon. Commit `966b9ecf0d0a4f82c4c566a06a51ca4cd7ab804b`, compared with round 2 (`2ca721da47fe10f57d2e3c87dc5affa8e0d858f7`), round 1 (`db82e1a1f5e71e402c91c8938683df48ac699dff`) and the merge base (`5261e723923bbf17361ab67567bc840d8eac1be6`).

All paths are in `anton-abyzov/persi`. Every example was run through all four versions of `resolveNeeds`. "Base" is the merge base.

## [high] apps/server/src/fleet/requirementInference.ts:30 a version written without a space before the operator is dropped
`releaseSuffix` (line 30) and `explicitVersionSuffix` (line 32) now need whitespace, `@` or `:` before the version. `FFmpeg>=7.1` has none of these. Base, round 1 and round 2 all refuse the following as unverifiable; this commit admits them:

- Catalog and OS, version dropped: `Requires FFmpeg>=7.1`, `Requires Blender>=4.2`, `Requires Xcode>=26`, `Requires macOS>=15`, `Use FFmpeg<8`, `Use FFmpeg=7.1`.
- Runtimes, nothing recorded: `Use Node>=22`, `Requires Python>=3.12`, `Requires Python~=3.12`.
- `Requires WidgetMaker>=3` still records the app but loses the version reason.
- The same change drops `Use Blender(4.2)` and `Requires macOS(15)`.

This is the usual way to write a constraint. It breaks the version protection in AC-03 and AC-04, and no test covers it.
Fix: change the opening group in both expressions to `(?:\s+[@:(]?|\s*[@:]|(?=[<>=~^]))`. I ran this on `Requires FFmpeg>=7.1`, `Requires macOS>=15`, `Use Node>=22` and `Requires Python>=3.12`: all four are refused again, and `Use crypto.randomBytes(32)` and `Use Array(10)` still pass. For `Blender(4.2)`, accept `(` without a space only for catalog and OS names. Add these phrases to the refused list.

## [medium] apps/server/src/fleet/requirementInference.ts:34 numeric file and folder arguments are read as versions again
`cliFileOrIpArg` accepts only `0N` or `digits-name.ext`. These passed in base and round 2 and are now refused with a version reason: `run python3 1.py`, `run node 3.test.js`, `run node 22/index.js`, `run python3 2026/report.py`, `run bash 2026-12-29/run.sh`, `run bash 10-setup/install.sh`, `run git 2026-12-29`. AC-02 says script filenames do not become requirements. None of the stored routines or replayed messages contains this case.
Fix: also match `digits.ext`, and a numeric first path segment followed by `/` and a letter or a further path ending in a script extension. Keep `Node 22/24` and `Node 22-alpine` as versions.

## [medium] apps/server/src/fleet/requirementInference.ts:739 "use" and "run" after a pronoun or preposition hide a real app
Without the `namedProduct` and `cliFlag` conditions, any word in the noun guards hides an unfamiliar app. Base and round 2 refuse these; this commit returns nothing, as round 1 did: `To do this use Photoshop`, `For this use Photoshop`, `For that use OBS`, `On the computer use Photoshop`, `After that run WidgetMaker --export`. Catalog programs are still found.
The `run` half follows my round 2 advice, which was too broad: `this` and `that` can be pronouns. The `use` half was not in that advice.
Fix: restore the two conditions on the `use` guard. On the `run` guard, restore them only when `this` or `that` stands directly before `run` and follows `do`, `after`, `for` or `done`. `In this run WebFetch saved files` and `this run uses --jobs 1` must keep passing.

## Round 2 findings
- High `:30`, `.x`, prerelease and slash versions: closed as reported. All 12 examples are refused. The rewrite caused the high finding above.
- Medium `:573`, APIs of desktop apps: closed. `Use the Slack API and WidgetMaker` still finds `widgetmaker`, and `Use the Slack desktop app` is still refused.
- Medium `:726`, noun `run`: closed, with the side effect above.
- Medium `:765`, function calls: closed.
- Medium `:561`, second person name: closed. Blender, Skydive, Xcode and Slack are found in second place. An unlisted app there (`Requires Anton and WidgetMaker at the Mac`) is the finite-list limit I accepted in round 2.
- Medium `:784`, list tails: closed. All 4 examples find the catalog program. `Run tests and WidgetMaker` finds nothing, as in base and round 2.

## What holds
- The nine requirement and routine test files pass, 408 of 408, in the shared verification copy.
- AC-05: 0 of 11 original prompts pass on the merge base, 11 of 11 on this commit.
- All 67 enabled routines pass. Refusals across all 217 stored routines: 17 base, 6 new, with no change since round 2.
- On the 4,000 most recent user messages under 20,000 characters: 275 refused in base, 136 in round 2, 132 now. The four changes are all false refusals removed. None of the three findings above appears in this sample.
- Six repeated 13,500-character inputs take 17.6 ms in total, against 15.9 ms in base.

Limits: the replay used a small stand-in for the `effect` schema check and the program list; the test suite used the real modules. CI had not finished when this was written.
