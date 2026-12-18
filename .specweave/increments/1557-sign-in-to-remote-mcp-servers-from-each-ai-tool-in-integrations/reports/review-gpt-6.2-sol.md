<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=. base=aaeef93d4d3215875cc1c40e459c08f8d45808cc head=a8826d117 at=2026-12-01T18:08:27.425Z -->
## Findings

No findings at `a8826d117`. Both Round 1 issues are resolved.

Credential reproductions, including uppercase URLs and credentials spanning lines, are hidden by `apps/server/src/project/connections/McpSignInStatus.ts:51`. The login fallback supplies the whole transcript to that guard at `apps/server/src/project/connections/McpSignInFlow.ts:119`.

`Status: Not yet connected` now returns `unknown`, including with exit code 1; real `✔ Connected` remains `signed-in` at `apps/server/src/project/connections/McpSignInStatus.ts:111`. Direct checks through the flow confirmed failed and succeeded phases respectively.

Synthetic checks passed. Focused suites could not start because the read-only sandbox blocks Vite temporary files. SpecWeave registry verification was unavailable (`ENOTFOUND`). No source changes.

Verdict: ship
