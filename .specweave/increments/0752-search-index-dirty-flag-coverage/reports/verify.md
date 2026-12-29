# Verify — 0752-search-index-dirty-flag-coverage

FAIL · 2026-12-29T05:34:00.788Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (16s)

```
test_absent_and_idempotent (__main__.SafetyTests) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests) ... ok

----------------------------------------------------------------------
Ran 13 tests in 15.913s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (1s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 1.040s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.128s

OK
recorded
```

## Acceptance criteria

32/36 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-US1-01 | x (tasks) | met | New file `src/lib/search-index/mark-dirty.ts` exports a single async function `markSearchIndexDirty(): Promise<void>`. |
| AC-US1-02 | x (tasks) | met | Helper resolves `SEARCH_CACHE_KV` via `getWorkerEnv()` first, falling back to `getCloudflareContext({ async: true })` — same dual-path pattern currently inlined at `src/lib/submission/publish.ts:657-674`. |
| AC-US1-03 | x (tasks) | met | Helper writes the value `'1'` to key `'search-index:dirty'` with `{ expirationTtl: 86400 }` (24h) — closes the TTL gap currently present in `publish.ts:671`. |
| AC-US1-04 | x (tasks) | met | Helper is best-effort: wraps the resolution and put in try/catch and never throws; on failure, logs at debug level and returns. No caller ever sees a rejection. |
| AC-US1-05 | x (tasks) | met | New file `src/lib/search-index/__tests__/mark-dirty.test.ts` covers exactly four cases: (a) KV resolved via worker env, put called with `expirationTtl: 86400`; (b) KV resolved via CF context fallback when worker env returns null; (c) both unavailable → no throw; (d) `KV.put` rejects → swallowed, no throw. |
| AC-US2-01 | x (tasks) | met | `src/lib/submission/publish.ts` no longer contains an inline `searchKv.put('search-index:dirty', '1')` invocation; the env-resolution code at lines 657-674 is removed. |
| AC-US2-02 | x (tasks) | met | `publish.ts` imports `markSearchIndexDirty` from `@/lib/search-index/mark-dirty` (or relative path) and calls it exactly once, after the DB transaction commits, on the success path. |
| AC-US2-03 | x (tasks) | met | All existing `publish.ts` tests continue to pass unchanged. |
| AC-US2-04 | x (tasks) | met | A new (or updated) test in `src/lib/submission/__tests__/publish.test.ts` mocks `markSearchIndexDirty` and asserts it is invoked exactly once on a successful publish, and zero times when the surrounding DB transaction throws/rolls back (the helper must be called only after the commit). |
| AC-US3-01 | x (tasks) | met | In `src/app/api/v1/internal/finalize-scan/route.ts`, the blocklist BLOCKED path calls `markSearchIndexDirty()` exactly once, after `updateState(..., "BLOCKED", ..., { delist: true })`, whatever the submission's prior non-terminal state. |
| AC-US3-02 | x (tasks) | met | The LLM-confirmed-threat and vendor hard-fail BLOCKED paths do the same: `updateState(..., { delist: true })`, then `markSearchIndexDirty()` exactly once. |
| AC-US3-03 | x (tasks) | met | The DCI-violation BLOCKED paths call `markSearchIndexDirty()` exactly once after the state write. With a Tier 2 verdict they also pass `{ delist: true }`; without one they do not delist, because a judge outage must not take a skill off the catalog. |
| AC-US3-04 | x (tasks) | met | The flag does not depend on the prior state, and setting it adds no database query. A submission that is already `PUBLISHED` is terminal in this route: it is answered `already_terminal`, with no state write and no flag. |
| AC-US3-05 | x (tasks) | met | Tests in `src/app/api/v1/internal/finalize-scan/__tests__/route.test.ts` assert, for every BLOCKED path, that the flag is set exactly once and after the state write when the prior state is `RECEIVED`, and that nothing is written when the submission is already `PUBLISHED`. |
| AC-US4-01 | x (tasks) | met | `src/app/api/v1/admin/submissions/[id]/reject/route.ts` refuses a `PUBLISHED` submission with 409 before any write, so it sets no flag. A published skill is taken down through block, delete or the rescan delist path, and each of those removes it from the search shards. |
| AC-US4-02 | x (tasks) | met | For a rejectable prior state, the reject itself does not set the flag. The flag is set once when the reject changes the active blocklist, by creating an entry or lifting the repository's entry on `BLOCKED → REJECTED`, because the blocklist decides index membership. |
| AC-US4-03 | x (tasks) | met | The conditional uses the prior state already read by the route (no extra DB roundtrip). |
| AC-US4-04 | x (tasks) | met | Test in `src/app/api/v1/admin/submissions/[id]/reject/__tests__/route.test.ts` asserts 409, no state write and no flag for `PUBLISHED`; no flag for `RECEIVED → REJECTED`; and one flag for each blocklist change in AC-US4-02. |
| AC-US5-01 | x (tasks) | met | At `src/app/api/v1/admin/repo-block/route.ts` (~line 116), if the `updateMany` result indicates ANY rows that were previously `PUBLISHED` were affected, call `markSearchIndexDirty()` exactly once after the `updateMany` returns. |
| AC-US5-02 | x (tasks) | met | The helper is NOT called when the block changes nothing the index reads: no `PUBLISHED` row was blocked, no skill was delisted and no blocklist name was added. If any of those happened, it is called exactly once, after those writes. |
| AC-US5-03 | x (tasks) | met | The "any PUBLISHED row affected" check is implemented either by scoping the `updateMany` `where` clause to `state: 'PUBLISHED'` and using `count > 0`, or by querying the matched rows once before the update — whichever requires no additional KV calls. |
| AC-US5-04 | x (tasks) | met | Test in `src/app/api/v1/admin/repo-block/__tests__/route.test.ts` asserts: (a) when `updateMany` reports 5 PUBLISHED rows blocked, helper is called exactly 1 time (not 5); (b) when nothing the index reads changed (AC-US5-02), helper is NOT called; (c) when only a delisted skill or a new blocklist name changed, helper is called exactly 1 time. |
| AC-US6-01 | x (tasks) | met | At `src/app/api/v1/admin/submissions/[id]/approve/route.ts:134`, call `await markSearchIndexDirty()` immediately after the `updateMany` succeeds and before any subsequent code path that could throw. |
| AC-US6-02 | x (tasks) | met | The later call to `publishSkill()` (which now also calls the helper internally per US-002) is allowed to set the flag a second time — double-set is documented as harmless and idempotent. |
| AC-US6-03 | x (tasks) | met | Test in `src/app/api/v1/admin/submissions/[id]/approve/__tests__/route.test.ts` asserts: (a) on the success path, helper is observed to be called at least once (twice is acceptable); (b) when `publishSkill()` is mocked to throw AFTER the `updateMany` commits, the early helper call still fired (the flag is set even though publishSkill blew up). |
| AC-US7-01 | x (tasks) | met | New file `src/lib/search-index/__tests__/state-transition-coverage.test.ts` greps `src/` (excluding any path containing `__tests__`, `.test.ts`, or `scripts/build-worker-entry.ts` — the cron handler that consumes the flag, not produces it) for the three string patterns: `state: 'PUBLISHED'`, `state: 'BLOCKED'`, `state: 'REJECTED'` (and double-quote variants). |
| AC-US7-02 | x (tasks) | met | For each match, the test reads a sliding window of the next 15 lines (within the same file) and asserts at least one of: a literal `markSearchIndexDirty(` substring OR a literal `publishSkill(` substring appears in that window. |
| AC-US7-03 | x (tasks) | met | When any match fails the proximity check, the test fails with a clear message naming the offending `file:line` and the matched pattern, so the contributor knows exactly where to add the helper call. |
| AC-US7-04 | x (tasks) | met | The test is purely string-based (no AST parsing, no TypeScript compiler usage) to keep it fast and dependency-free; it runs as a regular Vitest case under `npx vitest run`. |
| AC-US7-05 | x (tasks) | met | The test passes after US-001 through US-006 are implemented — i.e., every existing PUBLISHED/BLOCKED/REJECTED write in the codebase already satisfies the proximity rule once this increment lands. |
| AC-US8-01 | x | met | All new and modified Vitest tests pass via `npx vitest run` scoped to `src/lib/search-index src/lib/submission src/app/api/v1/internal/finalize-scan src/app/api/v1/admin/submissions src/app/api/v1/admin/repo-block`. |
| AC-US8-02 |   | open | `npx tsc --noEmit` reports zero errors in vskill-platform. |
| AC-US8-03 | x | met | The Cloudflare Worker is built (`npm run build:worker`) and deployed (`npx wrangler deploy`) from `repositories/anton-abyzov/vskill-platform`. |
| AC-US8-04 |   | open | A fresh test skill is submitted via `vskill submit anton-abyzov/<test-repo> --skill <test-name>`, and within 2 minutes of its certification `vskill find <test-name>` returns it through the incremental search update, without any manual `POST /api/v1/admin/rebuild-search`. |
| AC-US8-05 |   | open | The same test skill is then blocked via the admin repo-block route; within 2 minutes the incremental shard removal has taken effect and `vskill find <test-name>` no longer returns it, again without manual rebuild. |
| AC-US8-06 |   | open | Manual verification steps and observed timestamps/log lines are recorded at `reports/manual-verification.md` inside the increment folder. |

### AC guidance warnings (non-blocking)

- 36 acceptance criteria exceed the recommended cap of 8 verifiable product outcomes; trim or split the increment

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-001a | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-001b | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-002a | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-002b | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-003a | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… | Route sets the flag unconditionally at all 4 BLOCKED sites … |
| T-003b | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-004a | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… | AC-US4-01 gap: PUBLISHED is not in REJECTABLE_STATES, so PU… |
| T-004b | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-005a | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… | Test exposed a prod bug: route called markSearchIndexDirty … |
| T-005b | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-006a | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-006b | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-007a | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-007b | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-008 | done | claude@antons-macbook-m4max | cd /Users/antonabyzov/Projects/github/specweave-umb/reposit… |  |
| T-009 | done | claude@antons-macbook-m4max | Not redeployed by this worker. Live worker verified-skill-c… | Deployed by other sessions via scripts/release.sh from main… |
| T-010 | blocked | claude@anton-m5max-proled |  | Needs a signed-in platform admin on M5: the admin route ans… |
| T-011 | done | claude@antons-macbook-m4max | Fresh-context review of 2e0c6247: reports/code-review-repor… |  |
| T-012 | blocked | claude@anton-m5max-proled |  | Closing waits for the live publish and block check in T-010… |

17/19 done · 0 skipped · 0 claimed · 2 blocked · 0 stale · 0 open
