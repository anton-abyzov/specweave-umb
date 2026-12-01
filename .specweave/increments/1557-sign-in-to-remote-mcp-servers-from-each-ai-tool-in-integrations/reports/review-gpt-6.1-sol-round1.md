## Findings

1. **major — CLI diagnostics leak credentials (AC-04).**  
   `apps/server/src/project/connections/McpSignInStatus.ts:49` preserves URL usernames and passwords. Reproduced with synthetic stderr containing `https://alice:dummy-pass@mcp.example/mcp`: both tools return those credentials in RPC `detail` through lines 141 and 162. Separately, the case-sensitive filter at `apps/server/src/project/connections/McpSignInFlow.ts:113` misses uppercase `HTTPS://`; the same credentials then enter shared flow `message` at line 268. Replace arbitrary diagnostic text with fixed, recognized failure messages.

2. **major — Unknown Claude output can complete sign-in successfully (AC-05).**  
   `apps/server/src/project/connections/McpSignInStatus.ts:96` treats unfamiliar statuses containing `connected` as authenticated. Synthetic `Status: Not yet connected` returns `signed-in`, even with exit code 1. Reproduced through the flow: `apps/server/src/project/connections/McpSignInFlow.ts:200` consequently sets `phase: "succeeded"` and announces “is signed in.” Accept only recognized positive status forms.

Both findings were reproduced against `9a42336ad` and re-verified by rereading the code. Callback validation, grants, team-rules refusal, cancellation, timeout, and shared-flow enforcement yielded no additional release blocker. Full suites were unavailable because dependencies are absent.

Verdict: fix first
