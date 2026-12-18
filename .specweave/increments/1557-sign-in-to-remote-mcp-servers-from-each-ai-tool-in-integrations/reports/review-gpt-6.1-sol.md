<!-- specweave review: reviewer=gpt-6.1-sol model=gpt-6.1-sol family=openai author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=dabdfb68a07a0ac1cce697e1d5be40c6ae9dc8d7 head=a8826d117458db66bf013f641bd9623dd30b50fe at=2026-12-01T16:00:00.000Z -->
# Review: 1557 per-tool MCP sign-in, round 2
Verdict: ship

Reviewer: GPT-6.1 Sol (Codex default on m4; gpt-6.2-sol is not in m4's Codex catalog), December 1, 2026. Author: Claude. Adversarial, read-only. The Muse Wonder 1.0 rounds from M5 never reached origin and M5's grant is revoked, so this review was run fresh on m4.

| Round | Head | Verdict | Findings |
|---|---|---|---|
| 1 | `9a42336ad` | fix first | (1) URL credentials in CLI diagnostics reached RPC details (already fixed on main before this review); (2) `Status: Not yet connected` read as signed in |
| 2 | `a8826d117` | ship | none |

Round 1 text: `reports/review-gpt-6.1-sol-round1.md`. Finding 2 was fixed in anton-abyzov/specwithcode#1178 (squash `a8826d117`): only `Connected`, with or without the check mark, reads as signed in (`apps/server/src/project/connections/McpSignInStatus.ts:111`), with tests for `Not yet connected` at exit 0 and 1.

## Round 2


