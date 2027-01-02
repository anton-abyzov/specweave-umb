# AC-US4-01: reject route and PUBLISHED skills

Date: October 20, 2026. Code read on vskill-platform main 5d72701b (live worker build d52c2d5f contains the same files).

## Question

AC-US4-01 asks the admin reject route to call `markSearchIndexDirty()` when the prior state is `PUBLISHED`. That branch can never run. Should we make PUBLISHED rejectable, or drop the AC?

## Facts

1. **PUBLISHED cannot be rejected.** `REJECTABLE_STATES` is RECEIVED, TIER1_FAILED, AUTO_APPROVED, VENDOR_APPROVED and BLOCKED (`src/app/api/v1/admin/submissions/[id]/reject/route.ts:14`). Any other state gets a 409 before any write (`reject/route.ts:72-77`). So the `if (submission.state === 'PUBLISHED') await markSearchIndexDirty()` branch at `reject/route.ts:125-126` is dead code. The admin UI agrees: `src/app/admin/submissions/[id]/page.tsx:126` leaves PUBLISHED out of its own `REJECTABLE_STATES`, and the Reject button only shows when `canReject` (`page.tsx:260, 309`).
2. **Submission state does not decide what is in search.** `buildSearchIndex` reads Skill rows matching `PUBLIC_SEARCH_WHERE = { isDeprecated: false, tenantId: null, privacy: "PUBLIC" }` (`src/lib/search-index.ts:257`) and skips names on the active blocklist (`search-index.ts:303`). Moving a Submission row to REJECTED would not remove the Skill from search anyway, unless something also deprecates the Skill or adds a blocklist entry.
3. **The cron rebuild does not run in production.** `buildSearchIndex` throws `SearchIndexTooLargeError` above `IN_WORKER_BUILD_MAX_SKILLS = 60_000` (`search-index.ts:244`). The cron logs "rebuild skipped" in that case (`scripts/build-worker-entry.ts:237-250`). `/api/v1/stats` reports `totalSkills: 2087024` (October 20, 2026). The dirty flag is only a backstop, and what actually changes production search is the incremental `updateSearchShard(..., "remove")` calls.

## How a published skill is taken down today

| Path | What it does to search | Evidence |
|---|---|---|
| Admin skill block `POST /api/v1/admin/skills/[owner]/[repo]/[skill]/block` | Creates a blocklist entry, sets certTier BLOCKED, removes the skill from the shards, sets the flag | `admin/skills/[owner]/[repo]/[skill]/block/route.ts:67, 94, 125, 133` |
| Admin skill delete | Removes the skill from the shards, then deletes the row | `admin/skills/[owner]/[repo]/[skill]/delete/route.ts:48` |
| Admin repo block `POST /api/v1/admin/repo-block` | Moves PUBLISHED and other rows to BLOCKED, deprecates linked skills, adds blocklist entries. With PR #171 it also removes those skills from the shards and sets the flag once, after those writes | `admin/repo-block/route.ts` (PR #171) |
| Rescan verdict (REJECTED, BLOCKED, TIER1_FAILED, DEQUEUED) on a published skill | `updateState(..., { delist: true })` sets `isDeprecated`, removes the skill from the shards and sets the flag | `src/lib/submission/delist.ts:20-25, 52, 85, 91`; `src/lib/submission/kv-store.ts:256-257` |
| Stale-source sweep (hourly) and check-source | Deprecate on a definitive 404 and remove the skill from the shards | `src/lib/cron/stale-source-sweep.ts:128, 135`; `src/app/api/v1/skills/check-source/route.ts:154` |

The PUBLISHED branch is dead on two other routes too:
- `submissions/[id]/block` accepts only REJECTED (`admin/submissions/[id]/block/route.ts:15, 82`), so its PUBLISHED branch at `:117-118` never runs.
- `bulk-reject` filters out PUBLISHED on the `ids` path (`admin/submissions/bulk-reject/route.ts:54`) and only matches REJECTED and RECEIVED on the `no_skillmd` path (`:39`), so `hadPublished` (`:78, 85`) is always false.

## Recommendation

Treat AC-US4-01 as moot, and keep PUBLISHED out of `REJECTABLE_STATES`. The way to take down a published skill is to block or delete it, or to let a rescan verdict delist it. Each of those paths already deprecates or blocklists the Skill, removes it from the shards and sets the flag. Making PUBLISHED rejectable would add a fourth takedown path. That path would still need a Skill deprecation and a shard removal to have any effect, and the existing block route already does both.

Concretely:
- Rewrite AC-US4-01 to: "reject never runs on a PUBLISHED submission (409), so the flag is not set; published takedowns go through block, delete or the rescan delist path". AC-US4-04's PUBLISHED case then becomes the 409 assertion the test already makes (`reject/__tests__/route.test.ts`, "refuses PUBLISHED → REJECTED with 409").
- Optionally delete the dead `=== 'PUBLISHED'` branches in reject, `submissions/[id]/block` and bulk-reject. They are harmless, but they suggest these routes handle a case they reject.
- PR #171 makes reject set the flag on blocklist writes (a new entry, or a lifted BLOCKED-era entry), since those do change the index.

Decision needed from Anton: accept the AC rewrite (recommended), or ask for PUBLISHED to become rejectable. That second option would be a product change and would need Skill deprecation plus shard removal in the reject route.
