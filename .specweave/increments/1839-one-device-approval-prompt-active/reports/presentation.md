# Device prompts on December 12, 2026

[App PR 1621](https://github.com/anton-abyzov/specwithcode/pull/1621) at `6629fddac` changes only web presentation.

| Scenario | Expected result |
| --- | --- |
| One host, several trusted clients | Only the selected app’s visible, focused notification window may interrupt. |
| Two hosts, one waiting tablet | One dialog at a time. Each host retains its own pending list and decision. Settings > Machines > Across machines shows remote requests. |
| Later | Supported hosts record it for their own requests across windows. Older hosts use local storage. Failure leaves the current request closed here and explains the limit. |
| Other machine’s code | The destination checks only its own pending list. Changing requests clears the input. |
| Stale list | Expiry, a failed poll or loss of focus clears the prompt. Pending remote lists refresh at four-second intervals while visible. |

The earlier presentation opened a dialog for each connected host in each allowed window. The host-side Later behavior from 1447 was already present. The approval destination matches against its own unexpired requests. An expired request or a different host could explain a rejection. The specific cause on the tablet is unknown.

The activity election is per host. Its result can lag a switch or select a client that cannot approve. A known empty election stays quiet. A missing election permits a local fallback. Settings remains available independently of the election. The change adds no shared consent and does not affect thread alerts.

## Evidence

Five focused suites passed with 78 tests using synthetic data and a private test home. The cases cover remote and local prompts, identical request IDs on separate hosts, dismissal propagation, incorrect destination, input reset, expiry, focus loss, failed refresh, permission loss and remote Settings discovery. No real pairing, attachment, device code or live trust data was used. Physical device behavior remains unverified.

## CI and review follow-up

The web job on `6629fddac` failed the phrase catalog test because two retired labels were still translated. The same test failed locally before the fix. Commit `39f229863` removes both retired keys and translates all five new messages in eight languages.

The independent review of `6629fddac` found that two lists changing together could replace the active dialog. A regression test reproduced the replacement. Commit `e57999208` keeps the same dialog while the active host has requests, resets the input separately, and re-arms an early expiry timer. The Later test also checks the destination host explicitly.

All 472 tests in six focused suites passed on the updated tree, including the formerly failing catalog check and the simultaneous-update regression. The final production web build on `e57999208` exited 0 in 2 minutes 50 seconds. The command was `node ../../node_modules/vite-plus/bin/vp build` in the app’s `apps/web` directory with a private test home.

## Merge

[PR 1621](https://github.com/anton-abyzov/specwithcode/pull/1621) merged on December 12, 2026 as `a9fa6aa634f3f0ba2ed80cc2fc9a57cada36661d`. GitHub reported 12 passing checks and 12 skipped on `e57999208`. Both web jobs and the typecheck passed. The server job was skipped for this web change. The scheduled app release follows the merge.

## Final verification

SpecWeave passed all five configured commands on December 12, 2026. All three tasks and both acceptance criteria passed. The first run reached the 20-minute limit. The file watcher test that timed out passed in isolation and in the full retry. With a longer outer timeout, all six server shards finished in 3,291 seconds with zero failures. The other app checks used the [green CI result](https://github.com/anton-abyzov/specwithcode/actions/runs/49015194920) for `e57999208`. The files changed by this PR are identical on the squash merge `a9fa6aa63`.

The shared umbrella verification copy had unrelated edits. Verification ran under the Persi checks gate using the clean app verification copy and links to the assigned worktree's original SpecWeave configuration, increment, scripts and tests. No verification rules were changed.

## Closure

The final independent review of `e57999208` returned `ship` with zero findings after verification. SpecWeave completed the increment. The allocator changed its number from 1835 to 1839 because main already held a different increment with that number. The ledger and metadata preserve the previous ID.

The external tracker hooks found zero stories in each tracker. They reported the following configuration errors. No tracker changes were needed.

```text
Jira credentials not found. Please set JIRA_API_TOKEN and JIRA_EMAIL in .env file.
For domain, use .specweave/config.json (issueTracker.domain).
Azure DevOps PAT not found. Set one of AZURE_DEVOPS_PAT, AZURE_DEVOPS_TOKEN, ADO_PAT in .env or AZURE_DEVOPS_PAT_EASYCHAMP for an organization-specific PAT.
```
