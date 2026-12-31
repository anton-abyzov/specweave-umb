<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=5261e723923bbf17361ab67567bc840d8eac1be6 head=33433818b765ce50a685312c71e8058b39396fb3 at=2026-12-29T05:47:29.858Z -->
# Review: 2104 Requirement inference prose fix, round 4
Verdict: fix first · risk: medium · 2 files changed since round 3 · 3 findings (1 high, 1 medium, 1 low)
Reviewer context: new session, Claude Opus 5.6 reviewing Gemini Neon. Commit `33433818b765ce50a685312c71e8058b39396fb3`, compared with round 3 (`966b9ecf0d0a4f82c4c566a06a51ca4cd7ab804b`).

All paths are in `anton-abyzov/persi`. "Base" is the merge base, `5261e723923bbf17361ab67567bc840d8eac1be6`.

## [high] apps/server/src/fleet/requirementInference.ts:37 a number followed by many hyphens freezes the server
In `cliFileOrIpArg`, both new repeated groups, `(?:[-.][a-z0-9_-]+)*` and `(?:-[a-z0-9_-]+)*`, use the hyphen as a separator and also allow it inside a segment. One string can then be split in exponentially many ways, and the expression tries them all when no match follows. `resolveNeeds` is synchronous and runs for every thread launch and routine check, so the whole server process waits.

Measured on M5, time for one `resolveNeeds` call:

- `Run node 1` followed by 40 hyphens: 2,436 ms. Round 3 takes 3 ms.
- `Run node 1` followed by 60 hyphens: about 46 seconds.
- `run python3 1` followed by `-a` 28 times: 1,569 ms, and about four times more for each two repeats added.
- `run persi 2104-fix-the-wording-of-every-launch-check-so-that-a-plain-daily-brief-can-start-again-on-each-machine-at-any-hour-of-a-day`: 983 ms.

The 128-character limit on `rest` does not prevent this. Ordinary short slugs are fast, and nothing in the replay sample triggers it.

Fix: take the hyphen out of the inner classes. Use `\d+(?:[-.]+[a-z0-9_]+)*\.(?:sh|...)` and `\d+(?:-+[a-z0-9_]+)*\/[a-z_]`. I ran this version: 117 hyphens take 0.02 ms, and the 7 numeric-argument examples from round 3, `Use Node 22/24`, `Use Node 22-alpine`, `run bash 01-build.sh`, `run python3 7-zip/extract.py`, `run node 2026-report.mjs` and `Requires FFmpeg>=7.1` give the same results as this commit. Add a test with a long hyphen run and a time limit.

## [medium] apps/server/src/fleet/requirementInference.ts:37 a version before a slash and a word is dropped
`\d+(...)*\/[a-z_]` also matches a version followed by another tool. `Use Node 22/npm 10`, `Use Node 22/Python 3.12`, `Use Python 3/pip` and `Use Node 22/lts` are refused in base and round 3, and now return nothing. This follows my round 3 advice, which was too broad.
Fix: apply the path branch only when the path ends in a script extension or has a further `/`, or when the action is `run` with a lowercase command. `run node 22/index.js` and `run bash 10-setup/install.sh` must keep passing.

## [low] apps/server/src/fleet/requirementInference.ts:535 and :742 some noun uses are refused again
`With this run Anton confirmed`, `For this run Claude records evidence` and `In computer use Chrome stays open` passed in round 3 and are refused again, as in base. One of 4,000 replayed messages changed for this reason (`on a phone already in use Settings > ...`). This is the cost of the round 3 fix, it is not worse than base, and no stored routine is affected. No change is needed to ship.

## Round 3 findings
- High `:30`, tight operators: closed. All 12 listed examples, including `Requires macOS(15)` and `Use Blender(4.2)`, are refused with the version reason.
- Medium `:34`, numeric file and folder arguments: closed. All 7 examples pass. The new expression caused the high and medium findings above.
- Medium `:739`, pronouns and prepositions: closed. All 5 examples are refused, and `In this run WebFetch saved files` and `this run uses --jobs 1` still pass.

## What holds
- The nine requirement and routine test files pass, 433 of 433, in the shared verification copy at this commit.
- All 67 enabled routines pass. Refusals across all 217 stored routines: 17 base, 6 in round 3, 6 now.
- On the 4,000 most recent user messages under 20,000 characters: 275 refused in base, 132 in round 3, 133 now.

Limits: the replay and timings used a small stand-in for the `effect` schema check and the program list; the test suite used the real modules. CI had not finished when this was written.
