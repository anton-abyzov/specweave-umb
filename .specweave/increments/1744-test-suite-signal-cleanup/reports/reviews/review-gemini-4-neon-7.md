<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a head=dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a at=2026-12-29T14:38:04.166Z -->
# Review: 1744-test-suite-signal-cleanup (AC-05 re-read, batch 4: fleet settings, studio handoff/workers, draft store, relay, client-runtime)
Verdict: fix first · risk: medium · 48 files · 1 finding (0 critical, 1 high)
Reviewer context: new session (Gemini 4 Neon on Antigravity; independent model family re-reading Claude-proposed test cuts)

- Reviewed repository: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/app` (`anton-abyzov/persi`, `main`)
- Reviewed commit: `dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a` (compared against pre-cleanup `268b32b73`)
- Scope: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/cuts/batch-4.md` (135 applied cuts, IDs `4-001` through `4-135`)
- Verdict table: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-ci/cuts/verdicts-4.tsv`
- Date: December 29, 2026
- Summary: 134 `clear`, 1 `restore` across batch 4. Every cut (`4-001` through `4-135`) was verified against production code and surviving tests at `dc8dc56cb98dd75825de712fc30dba1cb7a7fd9a`.

## [high] packages/client-runtime/src/connection/registry.ts:1454-1457 (`4-134`) registry networkStatus propagation from connectivity.changes unguarded
Cut `publishes network status changes independently of connection state` in `packages/client-runtime/src/connection/registry.test.ts` was labeled as a trivial harness ref passthrough, which is inaccurate: `EnvironmentRegistry` constructs its own `SubscriptionRef` (`networkStatus` at `registry.ts:314`, exposed at `:1510`) and spawns a background scoped fiber (`Effect.forkScoped` at `registry.ts:1454-1457`) forwarding `connectivity.changes` into `networkStatus`. That ref feeds `packages/client-runtime/src/state/connections.ts:102-112` (`networkStatusAtom` / `networkStatusValueAtom`) driving offline/online connection state on web (`apps/web/src/state/environments.ts:88,109`) and mobile (`apps/mobile/src/state/environments.ts:36`, `apps/mobile/src/state/workspaceModel.ts:38`, `apps/mobile/src/features/home/workspace-connection-status.ts:11,20`). Searching `packages/client-runtime/src/connection/`, `packages/client-runtime/src/state/`, `apps/web/src/state/`, `apps/mobile/src/state/`, and the full repository at `dc8dc56cb9` for `registry.networkStatus`, `networkStatusAtom`, `networkStatusValueAtom`, and `connectivity.changes` shows zero surviving tests reading `registry.networkStatus` after a `connectivity.changes` update: if someone removed or broke lines `1454-1457`, no test would fail and clients would stop reflecting offline/online transitions. Restore `it.effect("publishes network status changes independently of connection state", ...)` in `packages/client-runtime/src/connection/registry.test.ts`, setting `harness.networkStatus` to `"offline"` and asserting `SubscriptionRef.changes(registry.networkStatus)` emits `"offline"` and `SubscriptionRef.get(registry.networkStatus)` equals `"offline"`.

Nits: none.
