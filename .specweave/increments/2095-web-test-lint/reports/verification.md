# 2095 web test lint verification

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

## Pull request checks

On `f6e2e83ac84edcc5e84e050335887cd50cce361f`, the [aggregate PR Gate](https://github.com/anton-abyzov/persi/actions/runs/52346795154/job/161907688069) passed. The successful jobs include all 12 configured checks for the web and package suite, covering typecheck, three package shards and eight web shards. The server matrix was skipped. This PR has no full web lint job. The full lint result above comes from the local checks gate.

```chart
stack | GitHub checks on f6e2e83ac | jobs
Passed | 19
Skipped | 14
```

`gh pr checks 2185 --repo anton-abyzov/persi --required` exited 1 with `no required checks reported on the 'fix/web-lint-followups-1709' branch`. The full command without `--required` exited 0. We checked the names and conclusions against the configured checks using `gh pr view 2185 --repo anton-abyzov/persi --json headRefOid,statusCheckRollup`.

Skipped jobs, as reported by GitHub:

- `Collect PR targets`
- `Label PR ${{ matrix.target.number }}`
- `Web transform cache`
- `PR Gate (first run)`
- `PR Gate (server ${{ matrix.job }})`
- `PR Gate (feature library)`
- `Security / Dependency vulnerabilities (osv-scanner)`
- `Security / Workflow security (zizmor)`
- `PR Gate (Google)`
- `PR Gate (Slack)`
- `PR Gate (release)`
- `PR Gate (fleet ${{ matrix.shard }}/3)`
- `PR Gate (Linux worker rollout)`
- `PR Gate (mobile native)`
