<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=6908052c16fe2151a5dbbbef469b17050a76f144 head=52b7879ea513b0f61d7a63a02f1fcbdef894ca7b at=2026-12-29T08:12:15.247Z -->
# Review: 2104 Requirement inference prose fix, round 7
Verdict: ship · risk: low · 2 files · 1 finding (1 low)
Reviewer context: new session, Claude Opus 5.6 reviewing Gemini Neon. PR #2224, commit `52b7879ea513b0f61d7a63a02f1fcbdef894ca7b`, compared with round 6 (`e75c680c74292d9bfee2471819c6fd6b16038955`) and `main` at `6908052c16fe2151a5dbbbef469b17050a76f144`.

All paths are in `anton-abyzov/persi`.

## [low] apps/server/src/fleet/requirementInference.ts:38 a numbered file without a known extension is still refused
`run node 10-setup/01-start`, `run node 10-setup/1.tsx` and `run node 10-setup/1.jsx` are refused with the version reason. `main` refuses them too, so this is not a regression. Without a known extension, the shape is too close to `run node 22/24`, which must stay refused. No change is needed.

## Round 6 findings
- Medium, a numbered script inside a numbered folder: closed. All five reported commands pass again, and each has a regression test. `run node 22/24/26` stays refused and is also tested.
- Low, script paths after `use`, `start`, `invoke` and `launch`: accepted in round 6 as a cost of the rule. Unchanged, not reopened.

## What holds
- The new branch accepts only paths ending in a known extension, and only for `run` or `execute` with a lowercase command. `Use Node 22/npm/pnpm`, `Use Python 3/pip/uv`, `Use Python 3/Node.js 22`, `Use Node 22/Next.js 15`, `Run Node 22/24.js` and `use node 22/24.js` stay refused.
- No new missed version compared with `main` came from this commit. Lowercase `run node 22/20.js` passes, as it does on `main`.
- Increment 2073 protections hold: `Run Python 3.12`, `Use WidgetMaker`, `Open OBS` and versioned `ffmpeg` and `blender` commands are still refused.
- The ten requirement, routine and handoff test files pass, 485 of 485, in the shared verification copy at this commit.
- All 11 original routine prompts pass with no unknown or uncertain requirement.
- All 71 enabled routines pass. Of 225 stored routines, 6 are refused, the same as on `main` and in round 6. On the 4,000 most recent user messages with a stored size under 20,000 characters, 127 are refused on all three versions. No routine or message changed its result.
- The freeze fix holds. The input after each command is still cut to 128 characters. Even without that cut, the new pattern took under 1 ms at worst on generated inputs of up to about 120,000 characters. The full resolver takes 10 to 31 ms on 100,000-character inputs, within 2 ms of `main`.
- CI run 52475412535 succeeded on this exact commit: 40 jobs passed, 3 were skipped.

Limits: the replay and timings used a small stand-in for the `effect` schema check and the program list; the test suite used the real modules. I did not rerun lint or formatting locally.
