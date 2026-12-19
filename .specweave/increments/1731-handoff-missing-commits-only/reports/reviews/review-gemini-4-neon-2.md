<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=../../../.specwithcode/worktrees/specwithcode/1731-handoff-missing-commits-only base=bf8cc858aad11985a844953c8eb19cf471000c33 head=a0fa29a7e551fca5a1708fbcccceb5126ca3dc1b at=2026-12-09T08:27:01.922Z -->
# Review: 1731-handoff-missing-commits-only (PR #1433, round 2)
Verdict: ship

Reviewed commit: `a0fa29a7e551fca5a1708fbcccceb5126ca3dc1b` (branch `1731-handoff-missing-commits-only`, diff `99c6be663dd5b3a382b8cc45a128127b45650ae0..a0fa29a7e551fca5a1708fbcccceb5126ca3dc1b`, 2 commits across 13 files)
Reviewer: Gemini 4 Neon on Gemini CLI (fresh context, read-only)
Focused tests run in `apps/server`: 9 files, 203/203 passed (`bundleParts.test.ts`, `handoffRepositoryIdentity.test.ts`, `HandoffSetMoves.test.ts`, `handoffPlan.test.ts`, `handoffPlanRead.test.ts`, `bundleGit.test.ts`, `handoffMove.test.ts`, `handoffMove.compat.test.ts`, `limitHandoffTrack.test.ts`).

## Blocker / Critical

None.

## High

None.

## Medium

### 1. Invalid part 0 with `bytes.byteLength > total` evicts live uploads and leaks an empty upload until TTL
- **Location:** `apps/server/src/handoff/bundleParts.ts:128-197`
- **Why it is wrong:** Lines 128-130 check `input.bytes.byteLength <= HANDOFF_BUNDLE_PART_BYTES` (8 MB) but do not check `input.bytes.byteLength <= input.total` before entering the `upload === undefined` creation path. A malformed `offset: 0` request with `total < bytes.byteLength` (for example `total: 100`, `bytes: 200`) synchronously evicts active uploads to reserve `total` bytes (lines 142-157), creates an empty `.bundle` file and sets `created.file = file` (lines 166-171), inserts `created` into `uploads`, and only then fails at line 185 (`held.received + input.bytes.byteLength > held.total`). Because `held.file` is already non-empty, line 195 (`if (held.file === "" && uploads.get(slot) === held) await drop(slot)`) does not remove it, leaving an empty upload entry and 0-byte file reserving `total` bytes for 30 minutes (`BUNDLE_UPLOAD_TTL_MS`).
- **Concrete fix:** Check `if (input.offset + input.bytes.byteLength > input.total) throw refused("The parts add up to more than the bundle's size.");` before the `if (upload === undefined)` creation/eviction block (right after line 130), and in the `written.catch` cleanup at line 195 drop `slot` whenever `held.received === 0 && uploads.get(slot) === held`.

### 2. Eager `rm -rf` of `<stateDir>/handoff-bundle-parts` on construction wipes in-flight uploads if two receivers share a `stateDir`
- **Location:** `apps/server/src/handoff/bundleParts.ts:69-84`, `apps/server/src/handoff/handoffBundleReceiver.ts:40-44`
- **Why it is wrong:** `makeBundleUploads` starts `void directory().catch(() => undefined)` unconditionally during construction whenever `options.directory` is set, and `directory()` runs `NodeFSP.rm(options.directory, { recursive: true, force: true })` followed by `mkdir`. `apps/server/src/server.ts` memoizes `HandoffReceiver.layer` once per running server, so a single server boot does not collide with itself; however, if two receivers ever share `config.stateDir` (an overlapping server restart, a second process against the same `stateDir`, or a test harness instantiating two receivers on one `stateDir`), constructing the second receiver immediately deletes the first receiver's active upload directory and files. The unawaited fire-and-forget FS mutation also runs outside Effect's lifecycle and can race with short-lived teardown.
- **Concrete fix:** Put each receiver instance's files in a per-instance subfolder (`<stateDir>/handoff-bundle-parts/<instanceId>`) and prune only stale sibling folders older than `BUNDLE_UPLOAD_TTL_MS`, or run cleanup lazily on first upload / inside a scoped Effect finalizer (matching `HandoffSetMoves.ts`'s `makeSetOffers` recovery pattern).

## Low

### 3. `held.tail` swallows creation failure for concurrent duplicate part 0 and re-arms timers after eviction
- **Location:** `apps/server/src/handoff/bundleParts.ts:178-197`
- **Why it is wrong:** Two concurrent races in the `held.tail` chain:
  1. If two concurrent `offset: 0` requests arrive for the same `slot` and `created.tail` rejects (for example `mkdir` or `writeFile` fails), request 1 replaces `held.tail` with `written.catch(() => undefined)`, so request 2's `.then` still executes with `held.file === ""` and calls `NodeFSP.appendFile("", input.bytes)`, surfacing a raw `ENOENT` on `""`.
  2. If a subsequent part is queued on `held.tail` before `evict(slot)` detaches `held`, lines 188-189 (`clearTimeout(held.timer); held.timer = arm(slot)`) still re-arm a 30-minute timer for an upload no longer in `uploads` and write bytes to a file `remove(held)` is about to delete.
- **Concrete fix:** At the top of the `held.tail.then` callback, fail if `held.file === ""` or if `held` has been marked evicted, and only re-arm `held.timer` when `uploads.get(slot) === held`.

### 4. Missing integration coverage for `handoffPlanRead` refusal capture and set-handoff-in-parts
- **Location:** `apps/server/src/handoff/handoffPlanRead.ts:385-402`, `apps/server/src/handoff/HandoffSetMoves.ts:496-543`
- **Why it is wrong:** Two paths added or wired in this increment lack end-to-end tests:
  1. `handoffPlan.test.ts` exercises `buildHandoffPlan` with a hand-constructed `refusal` field, but no test drives `HandoffMoves.ts:888-917` through `handoffPlanRead.ts:385-402` to verify `error.refused === true` propagation and its precedence relative to `thread.check` (`handoffPlan.ts:814-824`).
  2. No end-to-end test runs a worktree-set handoff where a member bundle exceeds one frame and travels through `bundle-part` into `HandoffSetReceiver.ts:103` -> `saveBundle` (`bundleGit.ts:795-802`).
- **Concrete fix:** Add one test in `handoffPlanRead.test.ts` where `deps.known` rejects with `{ message, refused: true }` (and one with `refused: false`) and one end-to-end test in `bundleParts.test.ts` or `HandoffSetMoves.test.ts` sending a multi-repo set with a member larger than `frameBytes`.

## Round 1 findings verification

1. **Origin-less repository at same path (`bundleGit.ts:173-232`, `handoffBundleReceiver.ts:68-71`):** Fixed. `locateRepository` saves an origin-less same-path repo as `unnamed` and scans `projectRoot` for a matching checkout first; if none is found it returns `origin: null`, and `handoffBundleReceiver.ts:69-71` refuses with `noCheckoutOf` when `known.length === 0`. Covered by `handoffRepositoryIdentity.test.ts:337-375`.
2. **Concurrent first-part race, cross-source collision, cap bypass (`bundleParts.ts:88-174`):** Fixed. Uploads are keyed by `(sourceEnvironmentId, sourceThreadId, id)`, reserved in `uploads` before any `await`, evictions detach synchronously, files use destination UUIDs, and creation runs inside `tail`. (New edge cases noted in Medium #1 and Low #3.)
3. **Persistent `stateDir` and aggregate byte cap (`handoffBundleReceiver.ts:40-44`, `bundleParts.ts:31, 66, 148-157`):** Fixed. Uses `<stateDir>/handoff-bundle-parts` and caps open uploads at `2 * 2 GB` with oldest-first eviction. (Startup clear caveat noted in Medium #2.)
4. **Set path collision checked against source paths (`HandoffSetMoves.ts:439-508`):** Fixed. Two-pass negotiation collects every answered target path before checking `".."` and duplicate target paths across members, then renames and bundles. Covered by `handoffRepositoryIdentity.test.ts:249-273`.
5. **Handoff check hiding refusals (`HandoffMoves.ts:891-915`, `handoffPlanRead.ts:385-402`, `handoffPlan.ts:814-818`):** Fixed. `deps.known` marks definite peer refusals and `adoptNegotiation` failures as `refused: true`, and `buildHandoffPlan` surfaces `thread.refusal` instead of `"Not measured yet."`.
6. **Upward search (`bundleGit.ts:207-215`, `spec.md`):** Fixed. Narrowed to run only when `checkoutsUnder(projectRoot)` yields zero matches and documented as an explicit exception in `spec.md`.
7. **`fetchOrigin` and negotiate timeout (`bundleGit.ts:282-284`, `handoffPeers.ts:142`):** Fixed. Passes `--no-recurse-submodules` and `remoteEnv()`, and `TIMEOUT_MS.negotiate` is raised to 25 s.
8. **Estimate accuracy (`handoffPlan.ts:489-505`):** Fixed for one-frame destinations (`estimate` is only used when `target.parts` is true; one-frame targets always measure the real bundle). Near the 2 GB ceiling for parts-capable targets, `git rev-list --disk-usage` remains an approximation (loose objects can overestimate and excluded delta bases can underestimate); that trade-off is acceptable here because building a multi-hundred-MB or ~2 GB bundle on every dialog check would violate AC-07.
9. **`replicateBundle` read errors and short reads (`bundleParts.ts:274-311`):** Fixed. File reads are wrapped in `Effect.tryPromise` with caller-typed `failed`, and short reads loop until `buffer.byteLength` or EOF.
10. **`negotiationCandidates` oldest ancestor (`bundleGit.ts:57-59`):** Fixed. Adds `ancestors.at(-1)`.
11. **Tests (`bundleParts.test.ts`, `handoffRepositoryIdentity.test.ts`, `handoffPlan.test.ts`, `limitHandoffTrack.test.ts`):** Added and passing (203/203). Remaining set-in-parts and `handoffPlanRead` refusal coverage noted in Low #4.

Nits: `bundleParts.ts:148-157` evicts in Map insertion order (FIFO) rather than refreshing order on `append` (LRU), so an actively streaming 2 GB upload can be evicted ahead of a stalled upload started slightly later when concurrent uploads exceed 4 GB.

Verdict: ship
