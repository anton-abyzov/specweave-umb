<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=ea3e732ed67d5dad9b95b7f77e3b0208b508727f head=73a5a9e8e4ecab8e279b0781da8341b652f0b08f at=2026-12-25T11:54:48.087Z -->
# Review: PR #2057 (2030-changed-threads-only)
Verdict: ship · risk: low-medium · 15 files · 2 findings (0 critical, 0 high, 1 medium, 1 low)
Reviewer context: new session (gemini-4-neon on Antigravity; reviewed commit 73a5a9e8e4ecab8e279b0781da8341b652f0b08f against ea3e732ed67d5dad9b95b7f77e3b0208b508727f)

## [medium] packages/client-runtime/src/state/threadShell.ts:269-280 environmentShells Atom.family drops keptShells closures on GC
`Atom.family` in `effect@4.0.1` (`effect/dist/reactivity/Atom.js:658-687`) stores each created entry in a `WeakRef`. Every other `Atom.family` in `threadShell.ts` returns an `Atom.Atom` retained strongly by `AtomRegistry` while subscribed, whereas `environmentShells` returns a plain `keptShells(...)` function, calls it inline on line 278 (`environmentShells(environmentId)(get(listedThreadsAtom(environmentId)))`), and immediately discards the reference.

Failing sequence:
1. `threadShellsAtom` evaluates for `env-1` and creates a `keptShells` closure via `environmentShells("env-1")`.
2. No strong reference to that closure survives after line 278 returns.
3. V8 GC collects the closure and clears the `WeakRef` inside `Atom.family`.
4. On the next thread update for `env-1`, `environmentShells("env-1")` constructs a fresh `keptShells` closure starting from `threads = EMPTY_THREADS`, bypassing the `replacedPlaces` fast path and rebuilding `places`, `made`, and running `arrayElementsEqual` across all listed threads for that environment.

No wrong data is returned (the fresh closure computes the full list), so this is a performance and cache-defeat bug rather than a correctness bug. Verified with `node --expose-gc` against the installed `effect/reactivity` `Atom.family` (`creates: 1` before GC, `creates: 2` after `gc()`).

Fix: return `Atom.make((get) => shellsOf(get(listedThreadsAtom(environmentId))))` from `Atom.family` and read it via `get(environmentShells(environmentId))` so `AtomRegistry` retains it while `threadShellsAtom` is subscribed, or store per-environment `keptShells` functions in a `Map` pruned to `enabledEnvironmentIds`.

## [low] packages/client-runtime/src/state/threadShell.ts:112-119 keptShells mutates cached state before callbacks finish (same pattern in apps/web/src/components/ThreadNotificationCoordinator.tsx:492,507)
In `keptShells`, line 114 sets `threads = next` before calling `shows(...)` and `shellOf(...)` on lines 115-119. If either callback throws, `threads` has advanced to `next` while `places` and `shells` still reflect `before`; a subsequent call with the same `next` array hits `replaced = []` and returns stale `shells`. (By contrast, `threadAnswers.ts:188` resets `kept = null` before invoking caller callbacks.)

Similarly, in `ThreadNotificationCoordinator.tsx:492`, `const raising = kept?.raising ?? new Set<number>()` aliases and mutates `kept.raising` in place at lines 497 and 507 before `lastPass.current` is committed at line 1140; a mid-loop throw would leave `lastPass.current.raising` partially mutated while `previous.current` stayed unchanged.

Fix: assign `threads = next` only after `shells` (and `places`) are updated in `keptShells`, and copy `new Set(kept.raising)` in `ThreadNotificationCoordinator.tsx`.

## Area checks

1. `createThreadAnswers` (`packages/client-runtime/src/state/threadAnswers.ts`):
   - Verified `placesDue` checks `nowMs`, `coordinatorIds` (`sameIds`), `unreachable` (`sameIds`), `replacedPlaces(threads)`, `replacedPlaces(shells)`, and `samePlacement` (`deletedAt === null`, `isShownInsideParent`, and `parentThreadId` when inside).
   - Verified `isShownInsideParent` (`threadAnswers.ts:32-38`) matches `isNestedSubagentThread` (`threadSubagents.ts:48-59`) because `isOrchestratorThreadId(id)` is `id.startsWith("project-coordinator:")`.
   - Verified all three callers (`createThreadDependencyGraph`, `createListedRunningSubagents`, `createListedThreadDelegation`) read peers/parents/children exclusively through `ThreadsAround`, never call `Date.now()` (all pass `input.nowMs`), and use equality comparators (`sameSummary`, `sameDelegation`, `Object.is`) covering all returned fields.
   - Verified previously returned maps are never mutated (`new Map(answers)` on updates, `new Map(counts)` in `createListedRunningSubagents`), and `kept = null` before callbacks preserves throw safety.

2. `keptShells` and `environmentThreadIndexAtom` (`packages/client-runtime/src/state/threadShell.ts`):
   - Dispose and remount: both maintain consistent `(threads, places, shells)` / `(threads, places)` tuples; `replacedPlaces` catches any change across unmount/remount regardless of GC.
   - Two registries: `environmentThreadIndexAtom` binds `const at = places` (and reassigns `places` rather than mutating it in place), and `keptShells` never mutates previously returned arrays, so interleaved registries receive accurate values.
   - Exception: `environmentShells` misuses `Atom.family` for a non-atom closure (Finding 1 above).

3. Alert effect (`apps/web/src/components/ThreadNotificationCoordinator.tsx`):
   - Verified partial-pass equivalence (`due !== null`), `raising` tracking (includes both `state.actions.length > 0` and `state.raw.pendingRuntimeRequest !== null`), once-a-minute fast path (`!prior.atWork && prior.coordinatorThreadId === coordinatorThreadId` with refreshed `alertTag`), and closing sweep (`due.map((place) => threads[place]!.id)` catching threads that become `isStaleExecutionCopy` or `isProviderNativeSubagentThread` in place).
   - Verified `observeProjectThread` (`packages/client-runtime/src/state/projectAttention.ts:274-319`) only uses `questionGoesToLead` when `pending !== null`, and `threadRunHealth` (`packages/client-runtime/src/state/models.ts:596-629`) returns `null` independently of `nowMs`, so `atWork: health !== null` is clock-invariant.
   - Verified disconnects (`threads === null` keeps baseline; `connected` flip clears `previous` and `lastPass`), non-owner windows (`isNotificationOwner()` still runs after updating `previous` and `lastPass`), and React StrictMode double-invoked effects match prior behavior.

4. React Compiler and `useState(createX)` in `useMemo`:
   - Compiled `ProjectWorkspaceSurface.tsx`, `ThreadsPane.tsx`, and `BoardThreads.tsx` directly with the repo's installed `babel-plugin-react-compiler` (`target: "19"`). All three compiled (`ProjectWorkspaceSurface` and `ThreadsPane` auto-memoized the `useState(createX)` calls with complete dependency checks; `useBoardThreads` retained its explicit `useMemo` with complete deps; `ThreadNotificationCoordinator.tsx` is not compiled).
   - Abandoned and repeated renders are safe because `createThreadAnswers` never mutates previously returned `Map` instances and always computes the exact delta from its last cached input to the current input.

5. Test changes and removed assertions:
   - `packages/client-runtime/src/state/threadShell.test.ts`: removed assertions were for `environmentThreadRefsByProjectAtom`, which was removed and had zero external callers at `ea3e732ed6`. Justified.
   - `apps/web/src/studio/threadSubagents.test.ts`: removed `runningSubagentCount` tests exercised `projected` filtering (`shellLoaded === false` / `childThreadId === null`) on an export whose only production caller (`listedRunningSubagents`) always passed `projected = []`. Justified.
   - `apps/web/src/components/ThreadNotificationCoordinator.alertToast.test.tsx`: added fenced-execution withdrawal case and host index-shift coverage before subagent approval. Justified.

## Not checked
- Did not run local `vitest` / full package or web test suites, nor run the scratch `compare-old-new` replay tests in a copied checkout (12 GB free disk constraint); relied on static audit, Node `--expose-gc` verification of `Atom.family`, direct `babel-plugin-react-compiler` transform inspection, and GitHub PR #2057 CI checks (at review time: `typecheck`, all 3 `packages` shards, `Slack`, and `web 2/2` passed; `web 1/2` and `server 1/2/3` were still pending).
- Did not run `babel-plugin-react-compiler` to completion on the 17,597-line `apps/web/src/components/ChatView.tsx` (single-file transform exceeded 44s and was cancelled); audited `ChatView.tsx:9517-9562` statically.
