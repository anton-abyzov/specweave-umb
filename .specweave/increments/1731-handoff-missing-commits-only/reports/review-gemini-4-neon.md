<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=7da4dcb082b8b84c5d63e5c36c97a7a6ef02646b head=b0069ecac2d3e755fbb1bf897c4b445276b301dc at=2026-12-09T09:11:53.695Z -->
# Review: 1731-handoff-missing-commits-only (PR #1433, round 3)
Verdict: ship

Reviewed commit: `b0069ecac2d3e755fbb1bf897c4b445276b301dc` (PR #1433, merged to `main` as `11fcac53f`; delta `a0fa29a7e551fca5a1708fbcccceb5126ca3dc1b..b0069ecac2d3e755fbb1bf897c4b445276b301dc`, 1 file: `apps/server/src/handoff/bundleParts.ts`, +12/-3).

Reviewer context: Gemini 4 Neon on Gemini CLI (fresh context, read-only).

Verification evidence: `reports/verify.md` passes all configured checks on December 9, 2026 (umbrella self-tests pass; GitHub CI green on `anton-abyzov/specwithcode@b0069ecac2d3`, 24/24 checks including `verify:pr` and sharded server tests).

## Blocker / Critical

None.

## High

None.

## Medium

None.

## Low

### 1. No end-to-end integration test for a multi-repo worktree-set handoff with a member in parts
- **Location:** `apps/server/src/handoff/HandoffSetMoves.ts:496-543`, `apps/server/src/handoff/bundleParts.test.ts:331-375`
- **Why it is noted:** Carried over from round 2 finding #4. While `bundleParts.test.ts:331-375` covers a full 72 MB single-repo handoff in parts and `handoffRepositoryIdentity.test.ts` covers multi-repo set handoff with mapped paths, no test drives a multi-repo set handoff where a member bundle exceeds one frame and travels through `bundle-part` into `HandoffSetReceiver`.
- **Blocks shipping:** No. Both single-repo and set transfers share `replicateBundle` and `makeBundleUploads`, and all CI suites are green on `b0069ecac`.
- **Concrete fix:** Optional follow-up test in `bundleParts.test.ts` or `HandoffSetMoves.test.ts` exercising a multi-repo set handoff with a member larger than `frameBytes`.

## Round 2 findings verification

1. **Medium: first part larger than `total` evicted live uploads and left an empty upload (`apps/server/src/handoff/bundleParts.ts:129-131`, `200-206`).** Fixed. `input.offset + input.bytes.byteLength > input.total` is now refused at lines 129-131 before entering the `upload === undefined` creation and eviction block at line 135. In addition, the error cleanup at lines 202-204 now drops `slot` whenever `(held.file === "" || held.received === 0) && uploads.get(slot) === held`, removing both the map entry and any 0-byte file if the first write fails.
2. **Medium: eager clearing of `<stateDir>/handoff-bundle-parts` at construction (`apps/server/src/handoff/bundleParts.ts:69-82`, `169`).** Fixed. The fire-and-forget `void directory().catch(...)` call at construction was removed. `directory()` now runs lazily on the first upload inside `created.tail` (line 169), memoized by `home`, and still removes stale files left by a stopped server (`bundleParts.test.ts:171-185`).
3. **Low: part queued behind a failed creation or an evicted upload (`apps/server/src/handoff/bundleParts.ts:182-186`, `208`).** Fixed. The queued callback now rejects immediately with `refused("This machine no longer holds the earlier parts of the bundle. Hand off again.")` whenever `held.file === "" || uploads.get(slot) !== held`, preventing `ENOENT` on `""` and writes after eviction. Because `written.catch` at line 200 runs before any follower chained onto `written.catch(() => undefined)` at line 199, `drop(slot)` detaches `slot` synchronously before queued followers execute, and `remove(upload)` drains the chain without deadlock. Line 208 guards timer re-arming with `uploads.get(slot) === held`.
4. **Low: test coverage (`apps/server/src/handoff/handoffRepositoryIdentity.test.ts:228-245`, `apps/server/src/handoff/bundleParts.test.ts:331-375`).** Partly closed. `handoffRepositoryIdentity.test.ts:228-245` ("says so in the handoff check when the destination has no checkout of the origin") drives `a.moves.readPlan({ ..., measure: true })` end-to-end and verifies `canTick: false`, `ticked: false`, and the refusal message. The remaining set-handoff-in-parts integration test gap is tracked above as Low #1 and does not block shipping.

## New defects introduced by `a0fa29a7e..b0069ecac`

None.

Nits: comment at `apps/server/src/handoff/bundleParts.ts:201` still mentions only `held.file === ""` after adding `|| held.received === 0`; `bundleParts.test.ts` was not updated with targeted unit tests for the new `offset + bytes > total` and queued-after-eviction guards.

Verdict: ship
