<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=antigravity depth=standard repo=repositories/anton-abyzov/specwithcode base=6908052c16fe2151a5dbbbef469b17050a76f144 head=e75c680c74292d9bfee2471819c6fd6b16038955 at=2026-12-29T06:46:27.267Z -->
# Review: 2104 Requirement inference prose fix, round 6
Verdict: ship · risk: low · 2 files · 2 findings (1 medium, 1 low)
Reviewer context: new session, Claude Opus 5.6 reviewing Gemini Neon. PR #2224, commit `e75c680c74292d9bfee2471819c6fd6b16038955`, compared with `main` at `6908052c16fe2151a5dbbbef469b17050a76f144`.

All paths are in `anton-abyzov/persi`.

## [medium] apps/server/src/fleet/requirementInference.ts:38 a numbered script inside a numbered folder is now refused
`cliNumericPathArg` requires a letter or underscore after the last slash. The branch that accepted any file with a known extension was removed from `cliFileOrIpArg` (line 37). These commands pass on `main` and are refused with the version reason at this commit:

- `run bash 10-setup/01-start.sh`
- `run node 10-setup/1.js`
- `run python3 2026/12/29.py`
- `run python3 2026/12-29/run.py`
- `run node 10-setup/2-foo/start.js`

A routine or launch that contains such a command would be blocked, which is the kind of false refusal this increment removes. No stored routine and none of the 4,000 replayed messages contains one, so this does not block shipping.

Fix: let the last part also be any path with a known extension, still behind the `run`/`execute` and lowercase condition:

`/^\s*\d+(?:-+[a-z0-9_]+)*(?:\/\d+)*\/(?:[a-z_]|[a-z0-9_.\/-]+\.(?:sh|bash|zsh|py|mjs|cjs|js|ts|rb|pl|txt|json|ya?ml|md|csv|log)\b)/iu`

I tried this in a scratch copy. All five commands pass, `run node 22/24/26` and six multi-slash or `.js` version examples stay refused, and timings do not change.

## [low] apps/server/src/fleet/requirementInference.ts:557 script paths after other verbs are now refused
`use bash 10-setup/install.sh`, `start node 10-setup/start.js`, `invoke node 10-setup/start.js` and `launch node 10-setup/start.js` pass on `main` and are refused here. This follows from the rule round 5 recommended: after `use`, the same shape can mean a version, as in `Use Node 22/npm`. The reverse also holds: lowercase `run node 22/npm` and `run python 3/pip` now pass, although `main` refuses them. Both are acceptable costs of the rule. No change is needed.

## Round 5 findings
- Medium, versions before a slash: closed. `Use Node 22/npm/pnpm`, `Use Python 3/pip/uv`, `Use Python 3/Node.js 22` and `Use Node 22/Next.js 15` are refused again, also after `Run` with a capitalized tool name and later in a list.
- Low, one numbered folder with an extensionless file: closed. `run node 10-setup/start` passes.

## What holds
- The ten requirement, routine and handoff test files pass, 479 of 479, in the shared verification copy at this commit.
- The new tests cover both round 5 findings and exercise the real resolver.
- All 66 enabled routines and all 11 original routines pass. Of 216 stored routines, 6 are refused, the same as on `main`.
- On the 4,000 most recent user messages with a stored size under 20,000 characters, 132 are refused, the same as on `main`. No message or routine changed its result.
- Timing matches `main`. The input after each command is cut to 128 characters, and 4,860 generated inputs showed no sharp growth: a 120,000-character input takes about 12 ms on both versions.

Limits: the replay and timings used a small stand-in for the `effect` schema check and the program list; the test suite used the real modules. I did not rerun lint or formatting. PR CI: typecheck and all finished jobs passed; server shards 3 and 5 were still running when this was written.
