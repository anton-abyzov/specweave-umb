<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/vskill-platform base=1c3200787fbf5ff60393f3b33b26f3e259c26f4d head=9b98f57cf30ec1866404eb866c220687d0fea83c at=2026-12-29T08:46:00.337Z -->
# Review: 0752 Admin skill block & undo (PR #266 round 6, commit 9b98f57c)
Verdict: ship · risk: low · 0 critical, 0 high, 1 medium, 3 low
Reviewer context: new session (gemini-4-neon reviewing claude-opus-5-6 on anton-abyzov/vskill-platform PR #266 at head `9b98f57cf30ec1866404eb866c220687d0fea83c`, base `1c3200787fbf5ff60393f3b33b26f3e259c26f4d`, diff from round 5 `5c7058b6..9b98f57c`, December 29, 2026)

## Round 5 Fix Verification

1. **Round 5 [high] Consumer stripping `undoFrom` on DB outage: fixed.**
   - `RowUnreadableError` (`src/lib/queue/infra-retry.ts:58-63`) extends `InfrastructureRetryError` (`reason: "db_unavailable"`).
   - `src/lib/queue/process-submission.ts:476,478` throws `RowUnreadableError` when the DB read fails and either KV also fails or KV holds `undoFrom`.
   - `src/lib/queue/consumer.ts:592-601` computes `rowRead = !(error instanceof RowUnreadableError)`, skips `tryFinalizeFromScanResults`, and passes `hold = rowRead` (`false`) into `deferForInfrastructure`, skipping `setHeldRowState("RESCAN_REQUIRED")` and re-sending with `infraRetries + 1` up to `MAX_INFRA_DEFERRALS = 8` (~55 to 66 minutes of backoff) before acking without mutating KV or Postgres.
   - **Ordinary submissions check**: For an ordinary row (no `undoFrom`), `RowUnreadableError` is thrown only when both DB and KV fail on the same attempt. If either recovers on any of the 9 attempts, normal processing resumes. If both remain down through attempt 9, acking without writes leaves active/held rows (`RECEIVED`, `RESCAN_REQUIRED`, `TIER1_SCANNING`, `TIER2_SCANNING`, `AUTO_APPROVED`) in Postgres for the recovery crons to pick up once DB recovers. The one narrow ordinary-submission exception is noted as a `[low]` finding below (`forceRescan: true` on a terminal row).
2. **Round 5 [medium] 4 s `KV_TIMEOUT_MS` on `resetKvCopy` inside the 15 s transaction: implemented (`src/lib/skill-unblock.ts:49,132`).**
   - Bounding the KV step prevents slow KV from holding Postgres row locks up to `TX_TIMEOUT_MS` (15 s).
   - If a KV write lands after the 4 s limit and no retry occurs, `undoFrom` protects readers, `processSubmission`, `finalize-scan`, `dlq-consumer`, and recovery crons.
   - Residual post-timeout / post-retry late-write drift is documented in the `[medium]` finding below.
3. **Round 5 [low] Direct KV-patching routes clearing `undoFrom`: fixed.**
   - Verified `delete sub.undoFrom` / `delete kv.undoFrom` at `src/app/api/v1/admin/repo-block/route.ts:234`, `src/app/api/v1/admin/reenqueue/route.ts:271`, `src/app/api/v1/admin/rescan-published/route.ts:502`, and `src/app/api/v1/admin/bulk-reprocess/route.ts:225`.
4. **Author's claim on other `updateState` / `setHeldRowState` callers outside `processSubmission`**:
   - Audited all callers in `src/`. Guarded or intentionally admin-overridden: `consumer.ts:69,78` (`tryFinalizeFromScanResults`, gated by `rowRead`), `consumer.ts:284` (`deferForInfrastructure`, gated by `hold = rowRead`), `claim-submission/route.ts:64,88` (DB CAS `RECEIVED`), `unclaim-submission/route.ts:81,111,137` (DB CAS `TIER1_SCANNING`), `finalize-scan/route.ts:575-604` (DB check with `undoFrom ?? state` KV fallback), `submission-state/route.ts:63,88,93` (DB `findUnique` + admin override), `judge-lease.ts:258,262,282` (DB `RESCAN_REQUIRED`), `rescan-required-recovery.ts:317` (DB `RESCAN_REQUIRED`), `recovery.ts:117,1313,1327` (DB queries; `getStuckSubmissions` KV fallback filters `STUCK_STATES`, skipping `RECEIVED`), `admin/rejections/route.ts:169,190,296,307,308` (DB failed states), `admin/reenqueue/route.ts:64,91,340,379` (single-ID explicit admin override; bulk modes query DB / `STUCK_STATES`), `publish.ts:289` (active blocklist check), `multi-skill-expand.ts:109` (runs only after `processSubmission`'s DB/KV gate), and `submission-list-route.ts:257-304` (`getSubmissionsFresh` returns `null` when `sub.undoFrom` is set).
   - Two narrow counterexamples were found and reproduced (`consumer.ts:612` on 120 s timeout during a hung read, and `dlq-consumer.ts:83` when both KV and DB reads fail during `readCurrentState`); both are rated `[low]` below.

## Findings

### [medium] `resetKvCopy` does not abort after `KV_TIMEOUT_MS`, and a late `kv.put` landing after a successful retry leaves stale `undoFrom` in KV for up to 30 days
- **Where**: `src/lib/skill-unblock.ts:49,61-96,132`, `src/lib/with-timeout.ts:13-21`, `src/lib/submission/kv-store.ts:515-536`, `src/app/api/v1/internal/finalize-scan/route.ts:593-602`
- **Problem**:
  1. **Uncancelled slow `kv.get`**: `withTimeout(resetKvCopy(target), KV_TIMEOUT_MS, ...)` (`src/lib/skill-unblock.ts:132`) races `resetKvCopy` against a 4 s timer (`src/lib/with-timeout.ts:13-21`) without passing a cancellation flag or deadline into `resetKvCopy`. If `kv.get(key)` (`src/lib/skill-unblock.ts:64`) takes > 4 s and resolves while Postgres is rolling back the transaction, `resetKvCopy` still proceeds to line 82 and issues `kv.put(key, { state: "RECEIVED", undoFrom: target.state, ... })` even though the undo already aborted.
  2. **Late `kv.put` landing after a successful retry**: If Attempt 1 times out at 4 s (either slow `kv.get` issuing a post-timeout `kv.put`, or an already-dispatched `kv.put` accepted late by Cloudflare KV), the admin retries (Attempt 2 succeeds, commits `RECEIVED`, and starts/completes the scan, clearing `undoFrom` via `updateState`), and Attempt 1's delayed `kv.put` lands afterward (KV has no conditional CAS):
     - **If Attempt 1's write lands while Attempt 2's scan is in `TIER1_SCANNING`/`TIER2_SCANNING` and DB has a transient hiccup**: `POST /api/v1/internal/finalize-scan` (`src/app/api/v1/internal/finalize-scan/route.ts:593-602`) falls back to KV, reads `current.undoFrom` (`"BLOCKED"`), sees it in `TERMINAL_STATES`, and returns `200 { ok: true, skipped: true, reason: "already_terminal_kv" }`, dropping the passing scan until `releaseStuckScanning` resets it ~30 min later.
     - **If Attempt 1's write lands after Attempt 2 finishes as `PUBLISHED` (or `REJECTED`)**: Postgres stays `PUBLISHED` (the `Skill` row and search index are unaffected), but KV is overwritten back to `{ state: "RECEIVED", undoFrom: "BLOCKED" }`. `getSubmissionFull` (`src/lib/submission/kv-store.ts:515-536`) queries DB and returns `PUBLISHED` when DB is up, yet never deletes or repairs the mismatched KV entry (`kv-store.ts:530-532`). The stale `undoFrom: "BLOCKED"` therefore persists for up to 30 days (`TTL.SUBMISSION`). During any DB outage in that window, `getSubmissionFull` executes `if (submission.undoFrom) submission.state = submission.undoFrom` (`kv-store.ts:535`) and reports the live `PUBLISHED` submission as `BLOCKED`.
- **Reproduced**: Yes, via temporary Vitest suite against real `liftSkillBlock`, `updateState`, and `getSubmissionFull` (full test text and output below).
- **Recommendation**: Pass an `aborted` / deadline check into `resetKvCopy` so it skips `kv.put` if `kv.get` resolved after `KV_TIMEOUT_MS`. Optionally, when `getSubmissionFull` (`src/lib/submission/kv-store.ts:530-532`) detects `submission.undoFrom` and `dbRecord.state !== submission.state` for a terminal DB state, best-effort delete or refresh `sub:<id>` so a late KV write self-heals on the first online read.

### [low] `handleSubmissionQueue` calls `updateState(..., "RECEIVED")` without reading the row when `MESSAGE_TIMEOUT_MS` (120 s) fires during a hung DB/KV read
- **Where**: `src/lib/queue/consumer.ts:553,564-565,592,606-613`, `src/lib/queue/process-submission.ts:421-422,476`
- **Problem**: If `withTimeout(processSubmission(...), MESSAGE_TIMEOUT_MS, ...)` rejects after 120 s while `getDb()` or `getSubmission(id)` (`kv.get` has no timeout) is hung before the row state is read, `error` is `TimeoutError("Timeout after 120000ms: <id>")`. In the catch block, `isTimeout` is `true`, `infra` is `null` (line 565), `rowRead` is `true` (line 592), and `isDbError` is `false` (lines 606-610 match `"circuit open"`, `"timed out"`, and `"fetch failed"`, not `"Timeout after"`). Line 612 then calls `updateState(body.submissionId, "RECEIVED", "Queue retry: timeout (attempt 1)")`, stripping `undoFrom` from KV and writing `RECEIVED` to Postgres if DB answers. Pre-existing pattern; narrow in practice because Prisma model queries time out at 15 s (`src/lib/db.ts`), so hitting 120 s before the row read requires `getDb()` setup or `kv.get` itself to hang for 2 minutes.
- **Reproduced**: Yes, via temporary Vitest test against real `handleSubmissionQueue` (below).
- **Recommendation**: Track whether `processSubmission` cleared its initial row-read gate (e.g. via `onStarted` or an `onRowRead` callback) and skip `updateState(..., "RECEIVED")` on timeout when the row was never read.

### [low] `handleDLQ` collapses simultaneous KV and DB read errors into `{ kv: null, db: null }` and calls `updateState(..., "REJECTED")`
- **Where**: `src/lib/queue/dlq-consumer.ts:30-54,78-85`, `src/lib/queue/consumer.ts:298-311`
- **Problem**: If `deferForInfrastructure(..., hold = false)` fails `env.SUBMISSION_QUEUE.send(...)` (`consumer.ts:298-310`) across `max_retries`, the message routes to `handleDLQ`. Inside `readCurrentState` (`dlq-consumer.ts:30-54`), errors from both `env.SUBMISSIONS_KV.get` (line 39) and `db.submission.findUnique` (line 48) are caught and return `{ kv: null, db: null, hasKv: false }`, indistinguishable from "missing". Line 79 evaluates to `false` and line 83 calls `updateState(id, "REJECTED", "Processing failed after multiple retries.")`. If KV or DB recovers between line 78 and line 83 (or `env.SUBMISSIONS_KV` is omitted while `getKV()` resolves), `updateState` strips `undoFrom` and overwrites `BLOCKED` with `REJECTED`. Pre-existing pattern requiring simultaneous DB + KV + queue-send failure followed by immediate recovery between the two calls.
- **Reproduced**: Yes, via temporary Vitest test against real `handleDLQ` (below).
- **Recommendation**: Return read-failure booleans from `readCurrentState`; if neither store could be read cleanly, throw / `message.retry()` instead of falling through to `updateState(id, "REJECTED", ...)`.

### [low] `forceRescan: true` on a terminal ordinary row can be acked without holding `RESCAN_REQUIRED` if both DB and KV stay down across all 9 deferrals (or if `SUBMISSION_QUEUE` is unbound)
- **Where**: `src/lib/queue/process-submission.ts:476`, `src/lib/queue/consumer.ts:273,282-295,592-600`, `src/lib/submission/upsert.ts:976-977`
- **Problem**: `requeueForcedRescan` sends `{ forceRescan: true }` while leaving the Postgres row in its terminal state (`PUBLISHED`, `REJECTED`, `TIER1_FAILED`, or `DEQUEUED`). When both DB and KV throw in `process-submission.ts:476`, `RowUnreadableError` runs `deferForInfrastructure(..., hold = false)`. Under a simultaneous DB + KV outage lasting past `MAX_INFRA_DEFERRALS = 8` (~55 to 66 minutes), `consumer.ts:293` acks the message without holding `RESCAN_REQUIRED`, and no recovery cron picks up terminal DB rows. This does not regress simultaneous outages (when both DB and KV are down, `hold = true` cannot write `RESCAN_REQUIRED` either), and only drops immediately on attempt 1 if `env.SUBMISSION_QUEUE` is missing (`canResend === false`).
- **Recommendation**: No urgent change needed; worth noting alongside `canResend` if `SUBMISSION_QUEUE` binding absence should call `message.retry()` instead of `message.ack()` when `hold === false`.

## Verification Performed

### What was run
All tests were executed in a clean verify copy at exact head `9b98f57cf30ec1866404eb866c220687d0fea83c` (`/Users/anton/.specwithcode/verify/vskill-platform`, created via `persi checks copy repositories/anton-abyzov/vskill-platform --ref 9b98f57cf30ec1866404eb866c220687d0fea83c`). The repository under review (`/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/vskill-platform`) was not modified.

1. Admin block/unblock, UI, and direct KV-patching route tests:
   - Command: `persi checks run -- env -C /Users/anton/.specwithcode/verify/vskill-platform npx vitest run src/app/api/v1/admin/skills/ src/app/api/v1/admin/blocklist/ src/app/admin/skills/ src/app/api/v1/admin/repo-block/__tests__/route.test.ts src/app/api/v1/admin/reenqueue/__tests__/route.bulk-rescan-required.test.ts src/app/api/v1/admin/rescan-published/__tests__/route.test.ts`
   - Result: **18 files passed, 195 tests passed** (1.43 s).
2. Queue consumer, infra-defer, finalize-tier, DLQ, infra-retry, process-submission, and KV scan-run tests:
   - Command: `persi checks run -- env -C /Users/anton/.specwithcode/verify/vskill-platform npx vitest run src/lib/queue/__tests__/consumer.test.ts src/lib/queue/__tests__/consumer.infra-defer.test.ts src/lib/queue/__tests__/consumer.finalize-tier.test.ts src/lib/queue/__tests__/dlq-consumer.test.ts src/lib/queue/__tests__/infra-retry.test.ts src/lib/queue/__tests__/process-submission.test.ts src/lib/queue/__tests__/process-submission.reads.test.ts src/lib/submission/__tests__/kv-store-scan-run.test.ts`
   - Result: **8 files passed, 149 tests passed** (623 ms).
3. Temporary adversarial Vitest reproducers (run in `/Users/anton/.specwithcode/verify/vskill-platform` and deleted immediately after):
   - Result: **2 files passed, 4 tests passed** (459 ms).

### What was only read (not executed directly)
- `src/app/api/v1/admin/bulk-reprocess/route.ts` (verified `delete kv.undoFrom` at line 225 by inspection).
- `src/app/api/v1/internal/claim-submission/route.ts`, `src/app/api/v1/internal/unclaim-submission/route.ts`, `src/app/api/v1/internal/submission-state/route.ts`, `src/app/api/v1/internal/finalize-scan/route.ts`, `src/app/api/v1/admin/rejections/route.ts`, `src/app/api/v1/admin/submissions/[id]/approve/route.ts`, `src/app/api/v1/admin/submissions/restore-published/route.ts`, `src/app/api/v1/submissions/submission-list-route.ts`, `src/lib/queue/judge-lease.ts`, `src/lib/queue/rescan-required-recovery.ts`, `src/lib/queue/recovery.ts`, `src/lib/queue/multi-skill-expand.ts`, `src/lib/submission/publish.ts`, `src/lib/submission/upsert.ts`, `src/lib/with-timeout.ts`.

### Failure sequences tried
1. Undo fails at commit (or times out on `KV_TIMEOUT_MS`) leaving `{ state: "RECEIVED", undoFrom: "BLOCKED" }` in KV while Postgres stays `BLOCKED`; queue consumer runs during DB outage (`circuit open`, generic DB error, and DB+KV dual outage) -> **held** (`RowUnreadableError` skips `tryFinalizeFromScanResults` and `setHeldRowState`, re-sends up to 8 times, then acks without writing state).
2. Ordinary submission (no `undoFrom`) hits DB outage with KV up, then DB+KV dual outage across 9 attempts -> **held** for active/held rows (recovery crons re-enqueue once DB returns); narrow `forceRescan: true` terminal-row exception noted as `[low]`.
3. Slow `kv.get` (> 4 s `KV_TIMEOUT_MS`) during `liftSkillBlock` -> **reproduced** (`resetKvCopy` still calls `kv.put` after `withTimeout` rejects).
4. Late `kv.put` from timed-out Attempt 1 landing after Attempt 2 succeeds and scan completes as `PUBLISHED` -> **reproduced** (`getSubmissionFull` leaves stale `undoFrom: "BLOCKED"` in KV when DB is up and returns `BLOCKED` during a subsequent DB outage; also inspected `finalize-scan/route.ts:596` dropping a scan as `already_terminal_kv` if the late write lands during `TIER1_SCANNING` + transient DB outage).
5. All 4 direct KV-patching admin routes (`repo-block`, `reenqueue`, `rescan-published`, `bulk-reprocess`) overwriting a row with leftover `undoFrom` -> **held** (all 4 delete `undoFrom`).
6. Submissions list rehydration (`submission-list-route.ts:249-307`) and `reconcileActiveFromKv` (`recovery.ts:990-1060`) seeing an `undoFrom` KV copy -> **held** (`getSubmissionsFresh` returns `null` for `undoFrom`; `reconcileActiveFromKv` ignores non-terminal KV `RECEIVED`).
7. `handleSubmissionQueue` hitting 120 s `MESSAGE_TIMEOUT_MS` while DB/KV read hangs -> **reproduced** (`consumer.ts:612` calls `updateState(..., "RECEIVED")`).
8. `handleDLQ` hitting simultaneous KV + DB read failure in `readCurrentState` -> **reproduced** (`dlq-consumer.ts:83` calls `updateState(..., "REJECTED")`).

## Reproducer Test Text and Output

### Test 1: `src/lib/__tests__/r6-adversarial-unblock.test.ts` (temporary, deleted after run)
```ts
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const kvMap = vi.hoisted(() => new Map<string, string>());
const mockKvGet = vi.hoisted(() => vi.fn());
const mockKvPut = vi.hoisted(() => vi.fn());
const mockKvDelete = vi.hoisted(() => vi.fn());
const mockFindUnique = vi.hoisted(() => vi.fn());
const mockQueueSend = vi.hoisted(() => vi.fn());

vi.mock("@opennextjs/cloudflare", () => ({
  getCloudflareContext: vi.fn(async () => ({
    env: {
      SUBMISSIONS_KV: { get: mockKvGet, put: mockKvPut, delete: mockKvDelete },
      SUBMISSION_QUEUE: { send: mockQueueSend },
    },
  })),
}));

vi.mock("@/lib/submission/db-persist", () => ({
  persistStateChangeToDb: vi.fn().mockResolvedValue(undefined),
  persistStateOnlyToDb: vi.fn().mockResolvedValue(undefined),
  getSubmissionFullFromDb: vi.fn(async (id: string) => ({
    submission: { id, state: "PUBLISHED", repoUrl: "https://github.com/acme/repo", skillName: "demo", skillPath: "SKILL.md", createdAt: "2026-12-28T00:00:00.000Z", updatedAt: "2026-12-29T00:00:00.000Z" },
    scanResult: null,
    stateHistory: [],
    publishedSkillName: "demo",
  })),
  isSubmissionId: () => true,
  logDbPersistError: vi.fn(),
  isWasmError: () => false,
  sleep: vi.fn(),
  persistSubmissionToDb: vi.fn(),
  persistSubmissionBatchToDb: vi.fn(),
  persistScanResultToDb: vi.fn(),
  persistStateEventToDb: vi.fn(),
  persistStateChangeRaw: vi.fn(),
  buildScanResultFromDbRows: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  getDb: vi.fn(async () => ({
    submission: { findUnique: mockFindUnique },
  })),
}));

vi.mock("@/lib/env-resolve", () => ({
  resolveEnv: vi.fn(async () => ({
    SUBMISSIONS_KV: { get: mockKvGet, put: mockKvPut, delete: mockKvDelete },
    SUBMISSION_QUEUE: { send: mockQueueSend },
  })),
}));

import { liftSkillBlock } from "@/lib/skill-unblock";
import { getSubmissionFull, updateState } from "@/lib/submission/kv-store";
import { TimeoutError } from "@/lib/with-timeout";

const SUB_ID = "01JABCDEF0123456789ABCDEFG";

function makeDb() {
  const tx = {
    blocklistEntry: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    submission: { updateMany: vi.fn().mockResolvedValue({ count: 1 }) },
    submissionStateEvent: { create: vi.fn().mockResolvedValue({}) },
    skill: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) },
  };
  return {
    $transaction: vi.fn(async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx)),
  } as never;
}

const target = {
  id: SUB_ID,
  state: "BLOCKED",
  priority: 0,
  repoUrl: "https://github.com/acme/repo",
  skillName: "demo",
  skillPath: "SKILL.md",
  createdAt: new Date("2026-12-28T00:00:00.000Z"),
};

describe("R6 adversarial: skill-unblock KV timeout and late write", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    kvMap.clear();
    mockKvGet.mockImplementation(async (k: string) => kvMap.get(k) ?? null);
    mockKvPut.mockImplementation(async (k: string, v: string) => { kvMap.set(k, v); });
    mockKvDelete.mockImplementation(async (k: string) => { kvMap.delete(k); });
    mockQueueSend.mockResolvedValue(undefined);
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("issues kv.put after KV_TIMEOUT_MS already rejected a slow kv.get", async () => {
    vi.useFakeTimers();
    kvMap.set(`sub:${SUB_ID}`, JSON.stringify({ id: SUB_ID, state: "BLOCKED", version: 5 }));

    let releaseGet!: (val: string | null) => void;
    mockKvGet.mockImplementationOnce(
      () => new Promise<string | null>((resolve) => { releaseGet = resolve; }),
    );

    const p = liftSkillBlock(makeDb(), ["bl-1"], target, "admin-1", async () => {});
    const assertion = expect(p).rejects.toBeInstanceOf(TimeoutError);
    await vi.advanceTimersByTimeAsync(4_001);
    await assertion;

    expect(mockKvPut).not.toHaveBeenCalled();

    releaseGet(kvMap.get(`sub:${SUB_ID}`) ?? null);
    await Promise.resolve();
    await Promise.resolve();

    expect(mockKvPut).toHaveBeenCalledTimes(1);
    const written = JSON.parse(kvMap.get(`sub:${SUB_ID}`)!);
    expect(written).toMatchObject({ state: "RECEIVED", undoFrom: "BLOCKED", version: 6 });
  });

  it("late kv.put landing after a retry + PUBLISHED persists stale undoFrom and reports BLOCKED during DB outage", async () => {
    vi.useFakeTimers();
    kvMap.set(`sub:${SUB_ID}`, JSON.stringify({ id: SUB_ID, state: "BLOCKED", version: 5 }));

    let landAttempt1Put!: () => void;
    mockKvPut.mockImplementationOnce(
      (k: string, v: string) => new Promise<void>((resolve) => {
        landAttempt1Put = () => { kvMap.set(k, v); resolve(); };
      }),
    );

    const attempt1 = liftSkillBlock(makeDb(), ["bl-1"], target, "admin-1", async () => {});
    const expectTimeout = expect(attempt1).rejects.toBeInstanceOf(TimeoutError);
    await vi.advanceTimersByTimeAsync(4_001);
    await expectTimeout;

    const attempt2 = await liftSkillBlock(makeDb(), ["bl-1"], target, "admin-1", async () => {});
    expect(attempt2).toEqual({ lifted: true, transitionedCount: 1, scansQueued: 1 });
    await updateState(SUB_ID, "TIER1_SCANNING", "Started");
    await updateState(SUB_ID, "PUBLISHED", "Passed");
    expect(JSON.parse(kvMap.get(`sub:${SUB_ID}`)!).state).toBe("PUBLISHED");
    expect(JSON.parse(kvMap.get(`sub:${SUB_ID}`)!).undoFrom).toBeUndefined();

    landAttempt1Put();
    await Promise.resolve();
    expect(JSON.parse(kvMap.get(`sub:${SUB_ID}`)!)).toMatchObject({ state: "RECEIVED", undoFrom: "BLOCKED" });

    mockFindUnique.mockResolvedValueOnce({ id: SUB_ID, state: "PUBLISHED" });
    const online = await getSubmissionFull(SUB_ID);
    expect(online?.submission.state).toBe("PUBLISHED");
    expect(JSON.parse(kvMap.get(`sub:${SUB_ID}`)!)).toMatchObject({ state: "RECEIVED", undoFrom: "BLOCKED" });

    mockFindUnique.mockRejectedValueOnce(new Error("DB connection failed"));
    const duringOutage = await getSubmissionFull(SUB_ID);
    expect(duringOutage?.submission.state).toBe("BLOCKED");
  });
});
```

### Test 2: `src/lib/__tests__/r6-adversarial-consumer-dlq.test.ts` (temporary, deleted after run)
```ts
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { QueueKV, QueueMessageBatch, SubmissionQueueMessage } from "@/lib/queue/types";

const mockProcessSubmission = vi.hoisted(() => vi.fn());
const mockUpdateState = vi.hoisted(() => vi.fn());
const mockSetHeldRowState = vi.hoisted(() => vi.fn());
const mockGetDecisiveScanScore = vi.hoisted(() => vi.fn());
const mockStoreDLQEntry = vi.hoisted(() => vi.fn());
const mockRecordDeadLettered = vi.hoisted(() => vi.fn());
const mockFindUnique = vi.hoisted(() => vi.fn());

vi.mock("@/lib/queue/process-submission", () => ({ processSubmission: mockProcessSubmission }));
vi.mock("@/lib/ai/ai-router", () => ({ createAiRouter: vi.fn(() => ({})) }));
vi.mock("@/lib/queue/metrics-store", () => ({
  recordProcessed: vi.fn().mockResolvedValue(undefined),
  recordFailed: vi.fn().mockResolvedValue(undefined),
  recordRetried: vi.fn().mockResolvedValue(undefined),
  recordTimeout: vi.fn().mockResolvedValue(undefined),
  recordDeadLettered: mockRecordDeadLettered,
}));
vi.mock("@/lib/queue/scan-log-store", () => ({ writeScanLog: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/queue/search-index-consumer", () => ({ handleSearchIndexUpdate: vi.fn() }));
vi.mock("@/lib/worker-context", () => ({
  runWithWorkerEnv: vi.fn((_env: unknown, cb: () => Promise<void>) => cb()),
}));
vi.mock("@/lib/submission-store", () => ({
  updateState: mockUpdateState,
  updateStateMulti: vi.fn(),
  publishSkill: vi.fn(),
  getKV: vi.fn().mockResolvedValue({ get: vi.fn(), put: vi.fn(), delete: vi.fn() }),
  upsertSubmission: vi.fn(),
}));
vi.mock("@/lib/queue/held-row-state", () => ({ setHeldRowState: mockSetHeldRowState }));
vi.mock("@/lib/queue/decisive-scan-score", () => ({ getDecisiveScanScore: mockGetDecisiveScanScore }));
vi.mock("@/lib/queue/dlq-store", () => ({ storeDLQEntry: mockStoreDLQEntry }));
vi.mock("@/lib/db", () => ({
  getDb: vi.fn(async () => ({ submission: { findUnique: mockFindUnique } })),
}));

import { handleSubmissionQueue } from "@/lib/queue/consumer";
import { handleDLQ } from "@/lib/queue/dlq-consumer";

const msgBody: SubmissionQueueMessage = {
  type: "process_submission",
  submissionId: "sub-undo-1",
  repoUrl: "https://github.com/acme/repo",
  skillName: "demo",
  skillPath: "SKILL.md",
  enqueuedAt: "2026-12-29T00:00:00.000Z",
};

describe("R6 adversarial: consumer timeout and DLQ unreadable row", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateState.mockResolvedValue(undefined);
    mockSetHeldRowState.mockResolvedValue(undefined);
    mockGetDecisiveScanScore.mockResolvedValue(null);
    mockStoreDLQEntry.mockResolvedValue(undefined);
    mockRecordDeadLettered.mockResolvedValue(undefined);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("consumer calls updateState(RECEIVED) without reading the row when MESSAGE_TIMEOUT_MS fires during a hung read", async () => {
    vi.useFakeTimers();
    mockProcessSubmission.mockImplementation(() => new Promise(() => {}));

    const message = { id: "m1", timestamp: new Date(), body: msgBody, attempts: 1, ack: vi.fn(), retry: vi.fn() };
    const kv = { get: vi.fn().mockResolvedValue(null), put: vi.fn().mockResolvedValue(undefined), delete: vi.fn().mockResolvedValue(undefined) } as unknown as QueueKV;
    const env = {
      QUEUE_METRICS_KV: kv,
      SUBMISSIONS_KV: kv,
      WORKER_SELF_REFERENCE: { fetch: vi.fn() },
      INTERNAL_BROADCAST_KEY: "k",
      SUBMISSION_QUEUE: { send: vi.fn().mockResolvedValue(undefined) },
    };

    const run = handleSubmissionQueue(
      { queue: "submission-processing", messages: [message] } as unknown as QueueMessageBatch<SubmissionQueueMessage>,
      env as never,
    );
    await vi.advanceTimersByTimeAsync(120_001);
    await run;

    expect(mockUpdateState).toHaveBeenCalledWith(
      "sub-undo-1",
      "RECEIVED",
      "Queue retry: timeout (attempt 1)",
    );
    expect(message.retry).toHaveBeenCalledTimes(1);
  });

  it("handleDLQ calls updateState(REJECTED) when both KV and DB reads fail during readCurrentState", async () => {
    const kv = {
      get: vi.fn().mockRejectedValue(new Error("KV 503")),
      put: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
    } as unknown as QueueKV;
    mockFindUnique.mockRejectedValue(new Error("DB down"));

    const message = { id: "m2", timestamp: new Date(), body: msgBody, attempts: 3, ack: vi.fn(), retry: vi.fn() };
    await handleDLQ(
      { queue: "submission-dlq", messages: [message] } as unknown as QueueMessageBatch<SubmissionQueueMessage>,
      { QUEUE_METRICS_KV: kv, SUBMISSIONS_KV: kv },
    );

    expect(mockUpdateState).toHaveBeenCalledWith(
      "sub-undo-1",
      "REJECTED",
      "Processing failed after multiple retries.",
    );
    expect(message.ack).toHaveBeenCalledTimes(1);
  });
});
```

### Reproducer Vitest output
```text
 RUN  v3.2.7 /Users/anton/.specwithcode/verify/vskill-platform

 ✓ src/lib/__tests__/r6-adversarial-consumer-dlq.test.ts (2 tests) 4ms
 ✓ src/lib/__tests__/r6-adversarial-unblock.test.ts (2 tests) 6ms

 Test Files  2 passed (2)
      Tests  4 passed (4)
   Start at  03:44:21
   Duration  459ms (transform 304ms, setup 22ms, collect 514ms, tests 10ms, environment 0ms, prepare 56ms)
```
