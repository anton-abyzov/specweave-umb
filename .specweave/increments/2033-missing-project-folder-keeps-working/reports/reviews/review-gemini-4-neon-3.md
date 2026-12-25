<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=2d850c3c74a0afee518a0a097fe9a1d232e4e43b head=c6e06967a6cd0696188f3128232b1c8e7f01718d at=2026-12-25T00:52:34.622Z -->
# Review: 2033 A missing project folder never stops a project (round 3)
Verdict: ship · risk: low · 2 files · 0 findings
Reviewer context: new session

Reviewed round 3 delta of PR #2028 (`2033-missing-project-folder-keeps-working`, `9c000df8fb8d3d597af033d99bd5f23ab58c58b9..c6e06967a6cd0696188f3128232b1c8e7f01718d`, 2 files) in read-only mode.

## Round 2 Findings Status

- **Finding 1 (blocker, fail-open on linked worktree with missing owning repository)**: **Closed** at `c6e06967a6cd0696188f3128232b1c8e7f01718d` (`apps/server/src/teamRules/TeamRulesScope.ts:87` and `apps/server/src/teamRules/TeamRulesScope.test.ts:180-204`).
- **Finding 2 (low, `MachineLimitHandoff` peer probes during Team Rules hold)**: Left as a known limit in this PR (non-blocking).

## Checked and Clean

- `apps/server/src/teamRules/TeamRulesScope.ts:82-115,176-195,216-244`: `NOT_A_REPOSITORY` is narrowed to `/inside a git repository|not a git repository \(or any/iu`. A linked worktree whose owning repository is missing (`fatal: not a git repository: <path>`), a broken submodule gitfile, an invalid gitfile, dubious ownership, or a missing/unreadable folder no longer matches `NOT_A_REPOSITORY` and returns `{ kind: "failed", ... }`. That preserves cached `lastGood`, holds fail-closed with `holdScope: "zone"` on zoned machines without `lastGood`, and returns `machine` on unzoned machines so AC-05 keeps working.
- Real plain folders (including folders on separate mount points) run `git -C <cwd> config --local --get-regexp '^remote\..*\.url$'` under `LC_ALL=C` with `GIT_*` stripped, exit 128 with `fatal: --local can only be used inside a git repository` (or `error: ...` on older Git), match `NOT_A_REPOSITORY`, and return `{ kind: "read", remotes: [], repository: undefined }` without holding.
- `apps/server/src/teamRules/TeamRulesScope.test.ts:180-204` adds coverage for the unlinked worktree hold (zoned vs unzoned) and plain-folder stderr, alongside the existing real-git plain-folder test at `TeamRulesScope.test.ts:101-107` and `lastGood` retention test at `TeamRulesScope.test.ts:230-261`.

## Findings

None.

Nits: anchoring `inside a git repository` to `--local can only be used inside a git repository` in `apps/server/src/teamRules/TeamRulesScope.ts:87` would prevent a hypothetical path containing that phrase from matching.
