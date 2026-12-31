# 2095 web test lint verification

## Merge conflict resolution, full CI proof, and closure on December 31, 2026

Following Anton's December 31, 2026 standing rule lifting holds on pushes, merges, and increment status/closure changes, [PR #2185](https://github.com/anton-abyzov/persi/pull/2185) was updated against `origin/main` (`ea0904836aafc7c07f55453e921e9008274ea15a`) in merge commit `174d62f64287366f80bc562bd02846578d34255e`. The sole conflict in `apps/web/tests/project-workspace/recovery-check.mjs` preserved the namespace imports (`NodeAssert`, `NodeFSP`, `NodePath`, `NodeURL`) and kept PR #2279's Playwright fallback and `limit-held` fixture checks (`NodePath.join`). `git diff --stat origin/main..HEAD` touches only the 34 in-scope test and fixture files (+709/-528).

- **Independent cross-family review (Round 3):** Claude Opus 5.5 on `m4` inspected exact head `174d62f64287366f80bc562bd02846578d34255e` and returned **ship** with zero findings ([`reviews/review-claude-opus-5-5-1.md`](reviews/review-claude-opus-5-5-1.md)).
- **PR CI on `174d62f64287366f80bc562bd02846578d34255e`:** [GitHub Actions run 53045828716](https://github.com/anton-abyzov/persi/actions/runs/53045828716) passed all 19 executed checks (15 skipped, 0 failed), including `PR Gate`, `PR Gate (typecheck)`, `PR Gate (packages 1/3..3/3)`, and `PR Gate (web 1/8..8/8)`.
- **Full `checks.yml` dispatch on `174d62f64287366f80bc562bd02846578d34255e`:** [GitHub Actions run 53046830361](https://github.com/anton-abyzov/persi/actions/runs/53046830361) passed 43/43 jobs in 368s, including all 12 `PR Gate (server 1)` through `PR Gate (server 12)` shards and aggregate `PR Gate`.
- **App PR merge:** [PR #2185](https://github.com/anton-abyzov/persi/pull/2185) squash-merged to `anton-abyzov/persi` `main` as `9d2f206135421fb1dcf9b1584eb49d3bf53e584c` on December 31, 2026. No manual release was requested (the normal 6-hour release train ships `main`).
- **Closure verification:** `specweave verify 2095` (SpecWeave 3.2.15) passed all three umbrella self-tests (`fleet-project-sync.py --self-test`, `test_handoff_evidence.py`, `scripts/release/timing.py --self-test`) and both `ciProofChecks` owner commands (`verify:pr -- --jobs 1 --no-server` and `test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards`) via exact-head green GitHub CI proof (`4/4` ACs, `5/5` tasks done; see [`verify.md`](verify.md)). Increment `2095-web-test-lint` is closed; `1709` AC-11 remains open for the 825 unrelated web lint errors outside this increment.

## Revised cleanup on December 28, 2026

[PR #2185](https://github.com/anton-abyzov/persi/pull/2185) is at `69db506304e7c34be14fc92c83fcd366cd08cc4f`. The only change since `f6e2e83ac84edcc5e84e050335887cd50cce361f` is in the test in `apps/web/src/authBootstrap.test.ts`. It registers global restoration before installing browser stubs and desktop token cleanup before creating request fibers. The test keeps its assertions and fake timer interval. The first review said **fix first**. Its evidence from dependency internals is excluded. The [fresh independent review](reviews/review-gemini-4-neon-2.md) at the exact commit returned **ship**. The reviewer inspected tracked source, diffs and the test evidence here. No dependency read was retried. The reviewer could not independently inspect the temporary harness or establish real Vitest timeout behavior. The review covers the cleanup fix.

### Exact-head CI and merge hold

[GitHub Actions](https://github.com/anton-abyzov/persi/actions/runs/52349895854) returned success for the reviewed commit. All 33 check records carried its full SHA. The [aggregate PR Gate](https://github.com/anton-abyzov/persi/actions/runs/52349895854/job/161918367274), eight web shards, three package shards and typecheck passed. The skipped server matrix provides no server test result.

```chart
stack | Checks on 69db50630 | jobs
Passed | 19
Skipped | 14
```

The reviewed umbrella head is `ae3a5527cd5862d44cf2d5edd1784a797a8044a2`. Its PR contains only increment records and reports. It has no GitHub checks. The two PRs remain open with automatic merge disabled at Anton’s request. No release was requested. The lint comparison uses the original base `ace1810cb4cda3f7ed52afe5b3dbdb3ef79cd05d`. Main has since advanced.

### Closure checks

SpecWeave recorded five completed tasks and all four acceptance criteria met. All three umbrella self-checks passed. The configured web and package check accepted the exact GitHub proof. The server command required separate local execution in the checks copy.

The first run inherited the machine home. The asset suite reported 24 failures. I stopped the run (exit 143). A new run of the asset suite in a private test home passed all 39 tests. The isolated six-shard run finished at 1:44 PM Eastern on December 28, 2026. Four clone-cleanup assertions failed and three browser suites failed to launch Chromium. This PR changes no server files or packages.

**Closure failed.** [SpecWeave verification](verify.md) exited 1. [The server report](server-checks.md) lists the original failures and the results of targeted retries. No check was waived. Increment 2095 stays active.

```chart
stack | Server tests across six shards | tests
Passed | 26054
Failed | 4
Skipped | 118
```

All 32 affected browser cases passed across focused reruns using the available Chromium cache. All five clone CLI cases passed in isolation. The other clone suite passed 14 of 15 tests, with one timing out at the configured 120 seconds. That case passed in 130.010 seconds under a diagnostic 300-second timeout. The configured limit remains 120 seconds. Focused results do not replace the failed closure check.

### Checks on the new commit

The checks gate used Node 22.20.0 and the full SHA above with `--expect-ref`. The 37 focused tests are included in the 158. The unchanged 26 scripts retain their syntax and structural comparison evidence. The previous browser fixture failure remains unresolved.

```text
✓  unit  src/authBootstrap.test.ts (37 tests) 312ms
Test Files  1 passed (1)
Tests  37 passed (37)
✓  unit  src/authBootstrap.test.ts (37 tests) 340ms
✓  unit  src/studio/fleetRequest.test.ts (4 tests) 41ms
✓  unit  src/components/chat/explicitCreditSend.test.ts (86 tests) 735ms
✓  unit  src/studio/capacityRequest.test.ts (5 tests) 32ms
✓  unit  src/cloud/sshBootstrap.logic.test.ts (4 tests) 15ms
✓  unit  src/components/BranchToolbarBranchSelector.test.tsx (12 tests) 21ms
✓  unit  src/studio/capacity.test.ts (4 tests) 9ms
✓  unit  src/studio/fleetFailure.test.ts (6 tests) 11ms
Test Files  8 passed (8)
Tests  158 passed (158)
```

Web typecheck exited 0 with the same three suggestions outside this patch. The full web lint command below exited 1. It scanned 4,967 files with 197 rules and found 1,334 warnings. Matching file, rule and message with multiplicity against `ace1810cb4cda3f7ed52afe5b3dbdb3ef79cd05d` found 99 removed errors, none added and zero remaining in the 34 changed files. All 825 remaining errors are in other files. This leaves 1709 AC-11 open.

### Failure probes

A temporary test compared the previous and revised test bodies under a nested Effect scope. Each case confirmed the injected failure point was reached and the exit was a failure. After scope close it compared the global fetch function by identity and asked a new desktop bridge for a different fixture token. The harness cleaned up between cases. No dependency source or installed package inspection was used for this comparison.

The setup case rejected a promise just after the fetch stub. The other cases injected a rejected promise or `Effect.interrupt` after the successful request assertions, while the token was cached. They simulate failure inside the scope, not an actual Vitest timeout or network outage. The combined diagnostic run intentionally exited 1 because the three old cases failed. All three revised cases passed. The probe file was temporary and is absent from the PR.

```text
old setup rejection
fetchRestored false bearerFresh true
old request rejection after cache fill
fetchRestored false bearerFresh false
old interruption after cache fill
fetchRestored false bearerFresh false
new setup rejection
fetchRestored true bearerFresh true
new request rejection after cache fill
fetchRestored true bearerFresh true
new interruption after cache fill
fetchRestored true bearerFresh true
```

### Release impact

The app diff contains 26 workspace check scripts and eight unit test files. No production code, authentication flow, dependency, release workflow or lint rule changed. [Umbrella #585](https://github.com/anton-abyzov/specweave-umb/pull/585) contains increment records and evidence. Both merges are on hold. No release or deployment has been requested.

## Original comparison

The [test-only patch](https://github.com/anton-abyzov/persi/pull/2185) at `f6e2e83ac84edcc5e84e050335887cd50cce361f` removes exactly 99 of the 924 errors on `ace1810cb4cda3f7ed52afe5b3dbdb3ef79cd05d`. None remain in the 34 edited files. Full web lint still exits 1. Keep 1709 AC-11 open.

## Full web comparison

Both runs used Node 22.20.0 in the provisioned checks copy with the checks gate pinned to the commit. Both scanned 4,967 files with 197 rules. Warnings stayed at 1,334. The comparison matched errors by file, rule and message with multiplicity. All 66 prior scoped errors matched by file, line, column and rule.

`node node_modules/vite-plus/bin/vp lint --report-unused-disable-directives --threads 2 apps/web --format=json`

| Errors | Before | After |
| --- | ---: | ---: |
| Node namespaces | 86 | 0 |
| Manual Effect runtimes in tests | 13 | 0 |
| Settings and usage alerts under 2094 and #2177 | 66 | 66 |
| Other web errors | 759 | 759 |
| Total | 924 | 825 |

The remaining 759 include 391 unknown classes, 191 component restyles, 105 native tooltips, 66 arbitrary values, three non-RPC client property findings, two missing suppression explanations and one raw color. No lint configuration, dependency, baseline or production code changed.

## Tests

- All 26 workspace scripts passed `node --check`. Normalized syntax trees preserved 421 assertions and 105 other Node references.
- All 158 tests passed in the eight affected unit files, with two workers. The first invocation did not pass the filters through the gate. It was stopped and rerun with explicit arguments.
- Web typecheck exited 0 with three suggestions outside the patch. The initial parallel run exited 137. The successful run used `env GOMAXPROCS=2 GOMEMLIMIT=4300MiB node node_modules/typescript/bin/tsc --singleThreaded --noEmit --project apps/web/tsconfig.json`.
- The web production build at `ace1810cb` passed in 3 minutes 41 seconds. Its assets were used for both browser checks. Only tests differ in the patch.

## Additional browser check

The existing workspace fixture failed to mount in headless Chromium. The same fixture and assets failed with both the original and changed check scripts. The desktop images matched byte for byte. The error happens before the first assertion. This is not a passing browser result.

```text
SyntaxError: The requested module '/mocks.tsx' does not provide an export named 'waitForProject'
locator.click: Timeout 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /^Open thread Review the landing page, / })
```

The mock and server were unchanged. Track fixture repair separately from import changes.

## Previous head only, GitHub checks on `f6e2e83ac`

On `f6e2e83ac84edcc5e84e050335887cd50cce361f`, the [aggregate PR Gate](https://github.com/anton-abyzov/persi/actions/runs/52346795154/job/161907688069) passed. The successful jobs include all 12 configured checks for the web and package suite, covering typecheck, three package shards and eight web shards. The server matrix was skipped. This PR has no full web lint job. The full lint result above comes from the local checks gate.

```chart
stack | GitHub checks on f6e2e83ac | jobs
Passed | 19
Skipped | 14
```

`gh pr checks 2185 --repo anton-abyzov/persi --required` exited 1 with `no required checks reported on the 'fix/web-lint-followups-1709' branch`. The full command without `--required` exited 0. We checked the names and conclusions against the configured checks using `gh pr view 2185 --repo anton-abyzov/persi --json headRefOid,statusCheckRollup`.

## GitHub job inventory for `69db50630`

### Passed

- `Changed paths`
- `Label PR size`
- `Native fingerprint diff`
- `No assistant attribution`
- `PR Gate`
- `PR Gate (packages 1/3)`
- `PR Gate (packages 2/3)`
- `PR Gate (packages 3/3)`
- `PR Gate (typecheck)`
- `PR Gate (web 1/8)`
- `PR Gate (web 2/8)`
- `PR Gate (web 3/8)`
- `PR Gate (web 4/8)`
- `PR Gate (web 5/8)`
- `PR Gate (web 6/8)`
- `PR Gate (web 7/8)`
- `PR Gate (web 8/8)`
- `Security / Secrets in commits (gitleaks)`
- `Test growth (advisory)`

### Skipped

- `Collect PR targets`
- `Label PR ${{ matrix.target.number }}`
- `PR Gate (Google)`
- `PR Gate (Linux worker rollout)`
- `PR Gate (Slack)`
- `PR Gate (feature library)`
- `PR Gate (first run)`
- `PR Gate (fleet ${{ matrix.shard }}/3)`
- `PR Gate (mobile native)`
- `PR Gate (release)`
- `PR Gate (server ${{ matrix.job }})`
- `Security / Dependency vulnerabilities (osv-scanner)`
- `Security / Workflow security (zizmor)`
- `Web transform cache`
