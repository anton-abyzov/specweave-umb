<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/vskill-platform base=1c3200787fbf5ff60393f3b33b26f3e259c26f4d head=5c7058b6ee4807bcd38169f9a7c795f52ab57cf7 at=2026-12-29T08:28:25.796Z -->
# Review: 0752 Admin skill block & undo (PR #266 round 5, commit 5c7058b6)
Verdict: fix first · risk: high · 1 high, 1 medium, 1 low
Reviewer context: new session (gemini-4-neon reviewing claude-opus-5-6 on anton-abyzov/vskill-platform PR #266 at head `5c7058b6ee4807bcd38169f9a7c795f52ab57cf7`, base `1c3200787fbf5ff60393f3b33b26f3e259c26f4d`, diff from round 4 `2528c765..5c7058b6`, December 29, 2026)

## Findings

### [high] Queue consumer strips `undoFrom` when `processSubmission` rethrows on DB outage, contradicting a still-blocked row and overwriting Postgres on transient recovery
- **Where**: `src/lib/queue/consumer.ts:278-283,561,594-596,601-608`, `src/lib/queue/process-submission.ts:474-478`, `src/lib/queue/held-row-state.ts:18-26`, `src/lib/submission/kv-store.ts:241-257,280-284,515-536`, `src/lib/submission/db-persist.ts:198-207`, `src/lib/queue/dlq-consumer.ts:37-38,79-85`
- **Problem**: Round 4 finding #3 was addressed in `process-submission.ts:478` by rethrowing the DB read error when KV holds `undoFrom` (`if (current?.undoFrom) throw err;`). However, `undo-next-steps.test.ts:127-133` only calls `processSubmission()` directly and never calls its production caller `handleSubmissionQueue` (`src/lib/queue/consumer.ts`). When `handleSubmissionQueue` catches that rethrown error, both error-handling paths call `updateState(...)`, which executes `delete submission.undoFrom` (`kv-store.ts:246`), overwrites `sub:<id>` in KV with a non-terminal state, and runs `persistStateChangeToDb` (`db-persist.ts:198-207`, which has no state guard and retries once after 1 second):
  1. **Path A (DB circuit open, the standard DB outage error from `src/lib/db.ts:108`, `"DB circuit open — skipping Submission.findUnique"`)**:
     - A one-skill undo fails at commit (or times out on `TX_TIMEOUT_MS` while `kv.put` lands), leaving Postgres `BlocklistEntry.isActive = true` and `Submission.state = "BLOCKED"` (or `"PUBLISHED"`), and KV `sub:<id>` = `{ state: "RECEIVED", undoFrom: "BLOCKED" | "PUBLISHED" }`.
     - A queue message for `sub:<id>` (e.g., an in-flight retry, earlier rescan, or redelivered message) runs in `handleSubmissionQueue` while DB throws `"DB circuit open — skipping Submission.findUnique"`.
     - `process-submission.ts:478` rethrows the error.
     - `consumer.ts:561` calls `classifyInfrastructureError(error)` (`src/lib/queue/infra-retry.ts:102` matches `/circuit open/i`), returning `{ reason: "db_unavailable" }`.
     - `consumer.ts:595` calls `deferForInfrastructure` -> `consumer.ts:280` `setHeldRowState(kv, id, "RESCAN_REQUIRED", holdMessage)` -> `held-row-state.ts:23` `updateState(id, "RESCAN_REQUIRED", holdMessage)`.
     - `kv-store.ts:241-257` overwrites KV `sub:<id>` to `{ state: "RESCAN_REQUIRED" }` and deletes `undoFrom`.
     - **Impact**:
       - Even if Postgres stays down, KV now says `RESCAN_REQUIRED` with no `undoFrom`. After DB recovers, `getSubmissionFull(id)` (`kv-store.ts:515`) skips the DB check (because `undoFrom` is gone and `RESCAN_REQUIRED` is not in `TERMINAL_STATES`) and returns `RESCAN_REQUIRED` for a row that is still `BLOCKED` in Postgres. This violates requirement (a): KV contradicts a row that is still blocked.
       - If Postgres recovers before `persistStateChangeToDb` finishes (or during its 1-second retry at `db-persist.ts:234`), `db.submission.update({ where: { id }, data: { state: "RESCAN_REQUIRED" } })` overwrites Postgres `Submission.state` from `BLOCKED` (or `PUBLISHED`) to `RESCAN_REQUIRED` while `BlocklistEntry.isActive` is still `true`.
       - `deferForInfrastructure` (`consumer.ts:294`) sends a delayed copy (`infraRetries: 1`). For a `PUBLISHED` row, once DB recovers, `process-submission.ts:465` sees `!kvSub.undoFrom && !TERMINAL_STATES.includes(kvSub.state)` and scans the skill as if an admin reenqueued it.
  2. **Path B (any DB error not matching `"circuit open"`, `"timed out"`, or `"fetch failed"`, such as `ECONNREFUSED`, Prisma `P1001`/`P1002`, `"Connection terminated unexpectedly"`, or `"database down"` as used in `undo-next-steps.test.ts:65`)**:
     - `consumer.ts:561` returns `infra = null`.
     - `consumer.ts:601-605` computes `isDbError = false`.
     - `consumer.ts:607` calls `await updateState(body.submissionId, "RECEIVED", "Queue retry: error (attempt ...)")`, which strips `undoFrom` (`kv-store.ts:246`), writes unmarked `RECEIVED` to KV, and fires `persistStateChangeToDb`.
     - **Impact**:
       - Even after DB recovers, `getSubmissionFull(id)` returns `RECEIVED` without querying DB, contradicting the still-`BLOCKED` Postgres row.
       - If DB recovers before `persistStateChangeToDb` completes, Postgres `Submission.state` is overwritten from `BLOCKED` to `RECEIVED` while `BlocklistEntry.isActive` is still `true`.
       - If retries exhaust into DLQ while DB stays unreadable, `dlq-consumer.ts:38,79-85` reads `kv: "RECEIVED"` (no `undoFrom`) and `db: null`, and transitions the row to `REJECTED`.
- **Reproduced**: Yes, via live Vitest against the real `handleSubmissionQueue`, `processSubmission`, `setHeldRowState`, `updateState`, `getSubmissionFull`, `handleDLQ`, `BLOCK`, and `UNBLOCK` modules (full test text and output below).
- **Fix**: Throw a dedicated non-mutating retry error from `process-submission.ts:478` (or inspect `sub:<id>.undoFrom` in `consumer.ts`'s catch block before lines 588, 594, and 606) so `handleSubmissionQueue` retries the message directly (`message.retry()`) without calling `tryFinalizeFromScanResults`, `deferForInfrastructure`, or `updateState(..., "RECEIVED", ...)`. Add regression tests in `undo-next-steps.test.ts` calling real `handleSubmissionQueue` for both `"DB circuit open"` (sustained and transient) and `"database down"` (including subsequent `getSubmissionFull` and `handleDLQ`).

### [medium] KV read/write inside `db.$transaction` holds multi-table Postgres row locks across external I/O and can race `TX_TIMEOUT_MS`
- **Where**: `src/lib/skill-unblock.ts:46,58-93,111-131`, `src/lib/trust/taint-propagation.ts:126-132`, `src/lib/db.ts:98-140`, `prisma/schema.prisma:624`
- **Problem**: Moving `resetKvCopy(target)` to the last step inside `db.$transaction(..., { timeout: 15_000 })` fixes Round 4 #2 (no KV mutation on `UndoConflict`, lost concurrent undo, or early DB failure) and avoids the post-commit KV-failure drift where `reconcileActiveFromKv` / `recoverStuckSubmissions` / `submission-list-route` would copy a stale `BLOCKED` KV state back over a `RECEIVED` DB row. However, running `kv.get` + `kv.put` inside the interactive transaction has concrete costs:
  1. **Lock duration and scope**: While awaiting two Cloudflare KV RTTs (including any KV retry/backoff on 429 or edge hiccup), the open transaction holds a pooled Postgres connection plus row locks on the `BlocklistEntry` row(s), the target `Submission` row, the `Skill` row, and every `isTainted = true` `Skill` row of `skill.author` touched by `propagateAuthorTaint` (`taint-propagation.ts:126-132`). Note also that `taint-propagation.ts:128` queries `author: { equals: author, mode: "insensitive" }`, whereas `prisma/schema.prisma:624` has case-sensitive `@@index([isTainted, author])` (no `LOWER(author)` expression index), so on a large tainted set or prolific author the taint update can consume part of the 15s budget before KV I/O starts.
  2. **Non-cancellation on timeout**: If DB queries plus `kv.get` + `kv.put` exceed `TX_TIMEOUT_MS` (15,000 ms), Prisma aborts the transaction with `P2028` and rolls back Postgres without cancelling an in-flight `kv.put`. If `kv.put` lands, KV holds `{ state: "RECEIVED", undoFrom }` while Postgres stays `BLOCKED`, making the `[high]` `consumer.ts` failure reachable during slow KV rather than only on rare PG commit errors.
  3. **`$transaction` wrapper**: `db.ts:100` only wraps `$allModels.$allOperations` with the 15s `Promise.race`, not `$transaction` begin/commit itself.
- **Recommendation**: For a low-QPS admin-only undo, keeping `resetKvCopy` as the last step inside `$transaction` is an acceptable tradeoff **once** the `[high]` `consumer.ts` bug is fixed so an orphaned `undoFrom` KV copy is truly inert under every queue/DLQ/recovery path. Still, bound `resetKvCopy` with a short timeout (e.g., 3-4s) so a slow KV call fails fast and rolls back cleanly well before `TX_TIMEOUT_MS` rather than holding locks for 15s and racing `P2028`.

### [low] Direct KV-patching admin routes do not clear a leftover `undoFrom` marker
- **Where**: `src/app/api/v1/admin/repo-block/route.ts:232-235`, `src/app/api/v1/admin/reenqueue/route.ts:269-275`, `src/app/api/v1/admin/rescan-published/route.ts:500-504`, `src/app/api/v1/admin/bulk-reprocess/route.ts:223-229`
- **Problem**: `block/route.ts:200` explicitly deletes `sub.undoFrom` when directly patching `sub:<id>` in KV, and `updateState` / `updateStateMulti` clear it at `kv-store.ts:246,335`. The four other admin routes that read-modify-write `sub:<id>` directly do not delete `sub.undoFrom`:
  - If a submission has a leftover `{ state: "RECEIVED", undoFrom: "PUBLISHED" }` from a failed one-skill undo and an admin then runs `/api/v1/admin/repo-block`, `repo-block/route.ts:233` writes `{ state: "BLOCKED", undoFrom: "PUBLISHED" }`. During a subsequent DB outage, `getSubmissionFull` (`kv-store.ts:535`), `dlq-consumer.ts:38`, and `finalize-scan/route.ts:596-600` evaluate `undoFrom ?? state` and report `"PUBLISHED"` instead of `"BLOCKED"`.
  - Similarly, bulk `reenqueue`, `rescan-published`, and `bulk-reprocess` write `state = "RECEIVED"` directly without clearing a stale `undoFrom`, causing `getSubmissionsFresh` (`kv-store.ts:582`) to return `null` and `process-submission.ts:478` to throw on DB outage until `updateState` runs.
- **Fix**: Add `delete sub.undoFrom;` (or `delete kv.undoFrom;`) in those four direct KV patch blocks.

## Round 4 Fixes Verification (`2528c765..5c7058b6`)

1. **Round 4 #1 (High: stale `lastScore` in KV settled a scanning row when `/api/v1/submissions` ran)**: **Fixed**. `src/lib/skill-unblock.ts:77` deletes `delist`, `lastScore`, `contentHashAtScan`, and `bundleHashAtScan` before writing the reset KV copy. Verified in `undo-next-steps.test.ts:82-92`.
2. **Round 4 #2 (Medium: KV written before transaction guards)**: **Fixed**. `src/lib/skill-unblock.ts:129` moves `resetKvCopy(target)` to the final step inside `$transaction`, after `blocklistEntry.updateMany` (`count === 0` exit), `submission.updateMany` (`UndoConflict`), and `alsoWrite` (`activeEntriesFor` `UndoConflict` + `restoreSkill`). `src/lib/queue/process-submission.ts:465` checks `!kvSub.undoFrom` so a marked KV copy never triggers the `PUBLISHED` admin-reenqueue drift path when DB is readable. Verified in `undo-next-steps.test.ts:95-125`.
3. **Round 4 #3 (Low: KV fallbacks ignored `undoFrom` when DB was unreadable)**: **Partially fixed (broken at the queue consumer boundary)**. Fixed in `dlq-consumer.ts:37-38`, `finalize-scan/route.ts:596-600`, and `process-submission.ts:478`, but broken by `handleSubmissionQueue` in `src/lib/queue/consumer.ts` (see `[high]` finding above).

## Out-of-Scope Known Items Check

Checked `unblock/route.ts:105-115` (non-one-skill unblock path), `unblock/route.ts:180-212` (`restoreSkill`), `admin/skills/route.ts`, `block/route.ts`, and `taint-propagation.ts`. None of the pre-existing out-of-scope items were made worse by `2528c765..5c7058b6`.

## Failure Sequences Tried

- **Failed undo (PG rollback after `resetKvCopy`) + queue consumer (`handleSubmissionQueue`) during DB circuit open**: **Broke** (High finding Path A1 & A2: KV overwritten to unmarked `RESCAN_REQUIRED`, contradicting DB `BLOCKED` even after recovery; transient recovery overwrites Postgres `BLOCKED` -> `RESCAN_REQUIRED` while entry stays active).
- **Failed undo + queue consumer (`handleSubmissionQueue`) during non-classified DB error (`"database down"`, `ECONNREFUSED`, `P1001`)**: **Broke** (High finding Path B: KV overwritten to unmarked `RECEIVED`, contradicting DB `BLOCKED`; DLQ rejects the row when DB stays unreadable; transient recovery overwrites Postgres `BLOCKED` -> `RECEIVED`).
- **Failed undo + `repo-block` + DB outage**: **Broke** (Low finding: `repo-block` preserves `undoFrom: "PUBLISHED"` alongside `state: "BLOCKED"`).
- **Failed undo + `getSubmissionFull` (DB up and DB down)**: **Held** (`kv-store.ts:515-536` queries DB when `undoFrom` is set and falls back to `undoFrom` on DB error, as long as nothing stripped `undoFrom`).
- **Failed undo + `/api/v1/submissions` list (`getSubmissionsFresh` / `submission-list-route`)**: **Held** (`kv-store.ts:582` returns `null` when `undoFrom` is set, so list keeps the Postgres row state).
- **Failed undo + `finalize-scan` during DB outage**: **Held** (`finalize-scan/route.ts:596-600` checks `current.undoFrom ?? current.state` and returns `already_terminal_kv`).
- **Failed undo + `handleDLQ` directly during DB outage (when `undoFrom` was not yet stripped)**: **Held** (`dlq-consumer.ts:38,79` keeps the row).
- **Failed undo + `reconcileActiveFromKv` / `recoverStuckSubmissions`**: **Held** (`reconcileActiveFromKv` only queries active DB rows and ignores non-terminal `RECEIVED` KV).
- **Succeeded undo + `queue.send` failure or lost commit answer**: **Held** (`Submission.state = "RECEIVED"`, `priority >= PRIORITY_PERSON`, `Submission.updatedAt` refreshed via `@updatedAt`; `recoverWaitingPriority` re-enqueues after 3 minutes; `scanRunStartedAt` + deleted `bundleHashAtScan`/`lastScore` stop `getDecisiveScanScore` and `submission-list-route` from settling on pre-undo scans; repeating `POST /unblock` returns `200` with `alreadyLifted: true` and re-runs `propagateAuthorTaint` + `markSearchIndexDirty`).
- **Concurrent double-undo on same entry**: **Held** (`blocklistEntry.updateMany({ where: { id: { in: entryIds }, isActive: true } })` serializes on PG row locks; second caller gets `count: 0`, skips `resetKvCopy` and `queue.send`, returns `alreadyLifted: true`).
- **Concurrent block + undo (conflict or new covering entry added mid-flight)**: **Held** (`activeEntriesFor(tx, ...)` inside `$transaction` throws `UndoConflict` before `resetKvCopy`, leaving KV untouched; `block/route.ts:200` clears `undoFrom` and re-activates reused entries).
- **Undo failure mid-transaction (after `restoreSkill` / `propagateAuthorTaint`)**: **Held** (runs inside `$transaction`, so sibling author taint rolls back cleanly and retry succeeds).
- **Consumer crash after `processSubmission` throws when an older pre-undo scan result exists**: **Held** (`tryFinalizeFromScanResults` calls `getDecisiveScanScore` with `since: startTime` and `sub.scanRunStartedAt` and checks `bundleHashAtScan`, which `resetKvCopy` deleted).

## What Was Run vs Only Read

### Executed (in clean verification copy `/Users/anton/.specwithcode/verify/vskill-platform` at `5c7058b6ee4807bcd38169f9a7c795f52ab57cf7`, via `persi checks run`)
- `src/app/api/v1/admin/skills/[owner]/[repo]/[skill]/block/__tests__/undo-next-steps.test.ts`, `preview-block-undo.test.ts`, `undo-restores.test.ts`: **3 files, 74 tests passed** (1.06s).
- `src/app/api/v1/admin/blocklist/[id]/unblock/__tests__/route.test.ts` (4 passed), `src/app/api/v1/admin/skills/[owner]/[repo]/[skill]/block/__tests__/route.test.ts` (7 passed), `src/app/api/v1/admin/skills/__tests__/route.test.ts` (5 passed), `src/app/admin/skills/__tests__/page.test.tsx` (4 passed), `src/app/admin/skills/[owner]/[repo]/[skill]/__tests__/page.test.tsx` (10 passed): **5 files, 30 tests passed**.
- `src/app/api/v1/admin/blocklist/[id]/unblock/__tests__/cert-tier-derivation.test.ts` (with cwd set to verify copy): **1 file, 7 tests passed** (566ms).
- Temporary reproducer `__review_r5_repro.test.ts` (deleted after run; `git status` clean): **1 file, 3 tests passed** (2.73s) confirming the `[high]` finding.

### Read Only (not executed)
- `tests/integration/0896/admin-block-undo.test.ts` (requires live Postgres / integration harness; not run).
- Full `vskill-platform` test suite and typecheck (not run).
- Downstream production files audited statically at `5c7058b6`: `src/lib/skill-unblock.ts`, `src/app/api/v1/admin/blocklist/[id]/unblock/route.ts`, `src/app/api/v1/admin/skills/[owner]/[repo]/[skill]/block/route.ts`, `src/lib/submission/kv-store.ts`, `src/lib/submission/db-persist.ts`, `src/lib/submission/publish.ts`, `src/lib/submission/version-yank.ts`, `src/lib/submission/upsert.ts`, `src/lib/submission/recovery.ts`, `src/lib/queue/consumer.ts`, `src/lib/queue/process-submission.ts`, `src/lib/queue/infra-retry.ts`, `src/lib/queue/dlq-consumer.ts`, `src/lib/queue/held-row-state.ts`, `src/lib/queue/decisive-scan-score.ts`, `src/lib/queue/recovery.ts`, `src/lib/queue/rescan-required-recovery.ts`, `src/lib/trust/taint-propagation.ts`, `src/lib/blocklist-delist.ts`, `src/lib/blocklist-scope.ts`, `src/lib/db.ts`, `src/app/api/v1/internal/finalize-scan/route.ts`, `src/app/api/v1/submissions/submission-list-route.ts`, `src/app/api/v1/admin/repo-block/route.ts`, `src/app/api/v1/admin/reenqueue/route.ts`, `src/app/api/v1/admin/rescan-published/route.ts`, `src/app/api/v1/admin/bulk-reprocess/route.ts`, `prisma/schema.prisma`.

## Reproducer Test (Full Text and Output)

### Test File (temporarily placed at `src/app/api/v1/admin/skills/[owner]/[repo]/[skill]/block/__tests__/__review_r5_repro.test.ts` in `/Users/anton/.specwithcode/verify/vskill-platform`, then removed)

```ts
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { createWorld, type World } from "@/lib/__tests__/helpers/skill-block-world";

const ref = vi.hoisted(() => ({ world: null as unknown as World }));

vi.mock("@/lib/db", () => ({
  getDb: async () => ref.world.db,
  getDbUrl: () => "postgresql://test",
  withDbTimeout: async (op: () => Promise<unknown>) => op(),
  dbCircuitAllows: () => true,
}));
vi.mock("@/lib/worker-context", () => ({
  getWorkerEnv: () => ref.world.env,
  runWithWorkerEnv: async (_env: unknown, fn: () => Promise<unknown>) => fn(),
}));
vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: async () => ({ env: ref.world.env, ctx: { waitUntil: () => {} } }),
}));
vi.mock("@/lib/auth", async (orig) => ({
  ...(await orig<typeof import("@/lib/auth")>()),
  requireAdmin: async () => ({ sub: "admin-1", githubUsername: "admin" }),
  isAuthError: (r: unknown) => r instanceof Response,
}));
vi.mock("@/lib/email", () => ({ sendAdminBlockNotification: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/cache/publisher-cache", () => ({ invalidatePublisherCaches: vi.fn(), resolveKV: vi.fn().mockResolvedValue(null) }));
vi.mock("@/lib/queue/bounded-query", () => ({
  boundedQuery: async (_db: unknown, _ms: number, _label: string, fn: () => Promise<unknown>) => fn(),
  QueryBudgetExceededError: class extends Error {},
}));
vi.mock("@/lib/queue/queue-metrics-client", () => ({
  queueMetricsStore: () => ({
    deadLetter: async () => {},
    startInflight: async () => {},
    recordOutcome: async () => {},
  }),
}));

import { handleSubmissionQueue } from "@/lib/queue/consumer";
import { handleDLQ } from "@/lib/queue/dlq-consumer";
import { getSubmissionFull } from "@/lib/submission-store";
import { POST as BLOCK } from "../route";
import { POST as UNBLOCK } from "../../../../../../blocklist/[id]/unblock/route";

const NAME = "example-owner/example-repo/example-skill";
const REPO = "https://github.com/example-owner/example-repo";
const SUB = "sub-example-skill";
const MESSAGE = {
  type: "process_submission",
  submissionId: SUB,
  repoUrl: REPO,
  skillName: "example-skill",
  skillPath: "skills/example-skill/SKILL.md",
  enqueuedAt: "2026-12-29T00:00:00Z",
} as const;

let world: World;
const row = () => world.tables.submission[0];
const kvCopy = () => JSON.parse(world.kv.get(`sub:${SUB}`)!);
const post = (body: unknown) => new NextRequest("http://localhost/x", { method: "POST", body: JSON.stringify(body) });

async function failedUndo(state = "BLOCKED") {
  const blockRes = await BLOCK(
    post({ threatType: "other", severity: "medium", reason: "synthetic", confirmName: NAME }),
    { params: Promise.resolve({ owner: "example-owner", repo: "example-repo", skill: "example-skill" }) },
  );
  const id = (await blockRes.json()).entry.id as string;
  row().state = state;
  world.failTransaction = true;
  expect((await UNBLOCK(post({ confirmName: NAME }), { params: Promise.resolve({ id }) })).status).toBe(500);
  world.failTransaction = false;
  expect(row().state).toBe(state);
  expect(kvCopy()).toMatchObject({ state: "RECEIVED", undoFrom: state });
}

function makeBatch() {
  const msg = { id: "m-1", timestamp: new Date(), body: MESSAGE, attempts: 1, ack: vi.fn(), retry: vi.fn() };
  return { msg, batch: { queue: "submission-processing", messages: [msg] } as never };
}

beforeEach(() => {
  world = createWorld();
  ref.world = world;
  Object.assign(world.env, { QUEUE_METRICS_KV: world.kvBinding });
  world.addSkill(NAME);
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
});

describe("R5 repro: consumer.ts strips undoFrom when processSubmission rethrows a DB outage", () => {
  it("Path A1 (DB circuit open): consumer overwrites KV to RESCAN_REQUIRED without undoFrom, so getSubmissionFull contradicts still-BLOCKED DB even after recovery", async () => {
    await failedUndo("BLOCKED");
    const origFindUnique = world.db.submission.findUnique;
    const origUpdate = world.db.submission.update;
    // Simulate DB circuit open across the entire consumer attempt
    world.db.submission.findUnique = async () => { throw new Error("DB circuit open — skipping Submission.findUnique"); };
    world.db.submission.update = async () => { throw new Error("DB circuit open — skipping Submission.update"); };

    const { msg, batch } = makeBatch();
    await handleSubmissionQueue(batch, world.env as never);

    // Consumer deferred the message and stripped undoFrom via setHeldRowState -> updateState
    expect(msg.ack).toHaveBeenCalledTimes(1);
    expect(world.sent).toHaveLength(1);
    expect(kvCopy().state).toBe("RESCAN_REQUIRED");
    expect(kvCopy().undoFrom).toBeUndefined();

    // DB recovers: Postgres still has BLOCKED + active blocklist entry, yet getSubmissionFull returns RESCAN_REQUIRED
    world.db.submission.findUnique = origFindUnique;
    world.db.submission.update = origUpdate;
    expect(row().state).toBe("BLOCKED");
    expect(world.tables.blocklistEntry[0].isActive).toBe(true);
    const full = await getSubmissionFull(SUB);
    expect(full?.submission.state).toBe("RESCAN_REQUIRED");
  });

  it("Path A2 (transient DB circuit open): if DB recovers before persistStateChangeToDb finishes, consumer overwrites Postgres BLOCKED -> RESCAN_REQUIRED while blocklist entry stays active", async () => {
    await failedUndo("BLOCKED");
    const origFindUnique = world.db.submission.findUnique;
    // First read fails (circuit open), then DB recovers before setHeldRowState -> updateState persists
    world.db.submission.findUnique = async (args) => {
      world.db.submission.findUnique = origFindUnique;
      throw new Error("DB circuit open — skipping Submission.findUnique");
    };

    const { batch } = makeBatch();
    await handleSubmissionQueue(batch, world.env as never);

    expect(world.tables.blocklistEntry[0].isActive).toBe(true);
    expect(row().state).toBe("RESCAN_REQUIRED");
    expect(kvCopy().state).toBe("RESCAN_REQUIRED");
    expect(kvCopy().undoFrom).toBeUndefined();
  });

  it("Path B (unclassified DB error like 'database down'): consumer resets KV to unmarked RECEIVED, contradicting DB BLOCKED and letting DLQ reject the row", async () => {
    await failedUndo("BLOCKED");
    const origFindUnique = world.db.submission.findUnique;
    const origUpdate = world.db.submission.update;
    world.db.submission.findUnique = async () => { throw new Error("database down"); };
    world.db.submission.update = async () => { throw new Error("database down"); };

    const { msg, batch } = makeBatch();
    await handleSubmissionQueue(batch, world.env as never);

    expect(msg.retry).toHaveBeenCalledTimes(1);
    expect(kvCopy().state).toBe("RECEIVED");
    expect(kvCopy().undoFrom).toBeUndefined();

    // Even if DB recovers right now, getSubmissionFull returns RECEIVED (does not query DB)
    world.db.submission.findUnique = origFindUnique;
    expect(row().state).toBe("BLOCKED");
    expect((await getSubmissionFull(SUB))?.submission.state).toBe("RECEIVED");

    // And if retries exhaust into DLQ while DB is still unreadable, DLQ rejects it!
    world.db.submission.findUnique = async () => { throw new Error("database down"); };
    await handleDLQ({ messages: [{ body: MESSAGE, attempts: 3, ack: () => {}, retry: () => {} }] } as never, world.env as never);
    expect(kvCopy().state).toBe("REJECTED");

    world.db.submission.findUnique = origFindUnique;
    world.db.submission.update = origUpdate;
  });
});
```

### Exact Vitest Output

```text
 RUN  v3.2.7 /Users/anton/.specwithcode/verify/vskill-platform

 ✓ src/app/api/v1/admin/skills/[owner]/[repo]/[skill]/block/__tests__/__review_r5_repro.test.ts (3 tests) 2016ms
   ✓ R5 repro: consumer.ts strips undoFrom when processSubmission rethrows a DB outage > Path A1 (DB circuit open): consumer overwrites KV to RESCAN_REQUIRED without undoFrom, so getSubmissionFull contradicts still-BLOCKED DB even after recovery  1011ms
   ✓ R5 repro: consumer.ts strips undoFrom when processSubmission rethrows a DB outage > Path A2 (transient DB circuit open): if DB recovers before persistStateChangeToDb finishes, consumer overwrites Postgres BLOCKED -> RESCAN_REQUIRED while blocklist entry stays active 2ms
   ✓ R5 repro: consumer.ts strips undoFrom when processSubmission rethrows a DB outage > Path B (unclassified DB error like 'database down'): consumer resets KV to unmarked RECEIVED, contradicting DB BLOCKED and letting DLQ reject the row  1003ms

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  03:26:39
   Duration  2.73s (transform 341ms, setup 10ms, collect 540ms, tests 2.02s, environment 0ms, prepare 25ms)
```
