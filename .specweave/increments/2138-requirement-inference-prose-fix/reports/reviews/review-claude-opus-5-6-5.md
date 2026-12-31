<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=5261e723923bbf17361ab67567bc840d8eac1be6 head=a880d689e92bcde2b68dac599612c2b167e0c1a4 at=2026-12-29T05:54:48.752Z -->
# Review: 2104 Requirement inference prose fix, round 5
Verdict: ship · risk: low · 2 files changed since round 4 · 2 findings (1 medium, 1 low)
Reviewer context: new session, Claude Opus 5.6 reviewing Gemini Neon. Commit `a880d689e92bcde2b68dac599612c2b167e0c1a4`, compared with round 4 (`33433818b765ce50a685312c71e8058b39396fb3`).

All paths are in `anton-abyzov/persi`. "Base" is the merge base, `5261e723923bbf17361ab67567bc840d8eac1be6`.

## [medium] apps/server/src/fleet/requirementInference.ts:37 some versions before a slash are still dropped
This is the remaining part of the round 4 medium finding. The four examples from round 4 are refused again, but two similar forms still return no requirement. Base and round 3 refuse all of these:

- Three or more parts: `Use Node 22/npm/pnpm`, `Use Python 3/pip/uv`. The last path branch accepts any second slash. Round 4 suggested that rule, and it was too broad.
- A tool name ending in `.js`: `Use Python 3/Node.js 22`, `Use Node 22/Next.js 15`. The name is read as a script file.

The result is a launch or routine that is not checked for the stated version. It affects only developer tools such as Node and Python. Catalog programs do not use this expression: `Use Blender 4/FFmpeg/OBS` is still refused. No replayed message or routine contains these forms, so this does not block shipping.

Fix: accept a path that starts with a number only when the action is `run` or `execute` and the command is lowercase. I tried this in a scratch copy by passing that condition to `hasCliVersion`. The four examples above are refused, and nine numeric file and folder arguments, including `run bash 10-setup/install.sh`, still pass.

## [low] apps/server/src/fleet/requirementInference.ts:37 a numbered folder with one extensionless file is refused
`run node 10-setup/start` passes in base and round 4, and is now refused with the version reason. `run node 10-setup/bin/start` and `run node 10-setup/start.js` pass. The fix above does not cover this case; with it in place, the path branch could accept a single slash again. No change is needed to ship.

## Round 4 findings
- High `:37`, exponential backtracking: closed. `Run node 1` followed by 40, 60 or 120 hyphens takes under 0.1 ms, and 5,000 hyphens take 0.4 ms. I also timed 24,360 generated inputs built from repeated hyphens, dots, slashes, letters and digits. The slowest took 5.3 ms.
- Medium `:37`, version before a slash: the listed examples are closed. The remaining forms are in the medium finding above.
- Low `:535` and `:742`, noun uses: left as they were, as round 4 allowed.

## What holds
- The nine requirement and routine test files pass, 441 of 441, in the shared verification copy at this commit.
- The new tests check the long hyphen, letter and slash inputs and all four round 4 slash examples.
- All 66 enabled routines pass. Refusals across all 217 stored routines: 17 in base, 6 in round 4, 6 now.
- On the 4,000 most recent user messages with a stored size under 20,000 characters: 274 refused in base, 132 in round 4, 132 now. No message or routine changed its result since round 4.

Limits: the replay and timings used a small stand-in for the `effect` schema check and the program list; the test suite used the real modules. I did not rerun lint or formatting. Main CI had not finished when this was written.
