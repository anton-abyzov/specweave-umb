# 2052 Cap new crawler rows

## Problem

The crawl VMs post discoveries to `POST /api/v1/submissions/bulk` on verified-skill.com. Every new (repoUrl, skillName) pair becomes a Submission row (about 1,190 bytes with indexes), two SUBMISSIONS_KV writes and a scan the new-name lane reaches at 2,400 a day. The VM-3 crawler redeploy at 01:13 UTC on December 24, 2026 revived the `github-sharded` source, which had been nearly silent since December 8: intake went from 4,300 to 7,500 rows a day to 44,098 (December 24) and 51,957 (19:40 to 19:40 UTC, December 25). 49,945 of those are still RECEIVED; RECEIVED rows created since December 22 reached 92,332. The database host disk is shared and watched by the disk thread, which asked for a daily limit on crawler intake with people and CI left unlimited, proposal first, no bulk update and no row deletion.

Evidence: `~/.specwithcode/m4/scratch/2026-12-24-1996-intake/intake-jump-proposal.md`, `~/.specwithcode/m4/scratch/2026-12-24-1996-lanes/report-24h.md`.

## Scope

In: a cap on new crawler rows in the bulk route, counted in RateLimiterDO like the scan cap; configuration by Worker vars; an internal read-out route; tests that people and CI are not counted. Out: the crawler VMs (no redeploy), the scan lanes, any change to existing rows, a name-based skip of skills already published elsewhere (left as a note).

## Acceptance Criteria

- [ ] AC-01: New crawler rows are bounded to CRAWLER_INTAKE_PER_HOUR (250) an hour and CRAWLER_INTAKE_PER_DAY (6000) a UTC day; a refused entry is answered `deferred` with a reason naming the limit and nothing is queued for it.
- [ ] AC-02: One discovery source gets at most CRAWLER_INTAKE_PER_SOURCE_PER_HOUR (200) new rows an hour, so a burst from one source leaves the others room.
- [ ] AC-03: One repository gets at most CRAWLER_INTAKE_PER_REPO_PER_DAY (20) new rows a UTC day; vendor-org-discovery entries are exempt from this limit only.
- [ ] AC-04: An entry that already has a row goes through the cap untouched and uncounted (a changed live skill waits no longer than before); a refused entry costs one index read, batched per request, and no GitHub probe.
- [ ] AC-05: When the counter store cannot be read, no new crawler row is created and existing-row matches still pass.
- [ ] AC-06: Submissions from people and CI (`POST /api/v1/submissions`, any auth) are never counted or limited.
- [ ] AC-07: `GET /api/v1/internal/intake-cap` reports limits, room left, rows created by source and hour, and refusals by reason and source for today and yesterday.
- [ ] AC-08: Every number is a Worker var; "0" pauses new crawler rows and CRAWLER_INTAKE_CAP_ENABLED "false" turns the cap off, without a code change.

## Approach

`src/lib/submission/intake-cap.ts` takes one from the hour, day, source and repository counters in RateLimiterDO before an entry is admitted, and gives them back when no row was created. The bulk route decides the cap before the SKILL.md probes: once the hour or day is spent a request costs two counter reads and one batched existence query for the refused entries. A refused entry is answered `deferred` with its reason; the crawler does not record a deferred entry as known and offers it again on its next pass (`crawl-worker/lib/inline-submitter.js`). The review of PR 260 found two crawler caches that took every `deferred` as durable: `vendor-org-discovery` marked the repository's `pushed_at` as seen for 7 days, and `submission-scanner` finalises an expanded parent whatever happened to its children. The first is fixed in the crawler (`capDeferredEntries`, a VM-1 deploy); the second logs the refused children, which the sweeps offer again as skills of their own. Counters are taken narrow to wide (source, repository, hour, day) in the window pinned at take time, so a spent source costs the shared counters nothing and a give-back after the hour turned never lowers the next hour's count; a request refuses the rest of a batch on a key it found spent without another counter call, and gives unused admissions back in `finally`. An entry admitted past the cap because a row exists is upserted `existingOnly`: never a new row if that row went away in between. Counts per source and hour are written to the same store and read by the internal route. Rejected: a KV counter (not atomic, billed per write); sending refusals through the intake retry queue (re-runs the whole route, GitHub probes included, up to four times); the name-based skip (can hold back a real skill with a common name, needs a daily snapshot of published names).

## Decisions

### Asked
- D-01 Limits → 6,000 a day, spread as 250 an hour, 20 a repository a day, people and CI unlimited (disk thread owner, December 25, 2026).
- D-02 Counter unreadable → refuse new crawler rows, let existing-row matches through (disk thread owner).

### Defaulted (change any before sw-do)
- D-03 Per-source hour limit 200 of 250: github-sharded created 24,871 of 25,185 rows the VM logs show in 24 hours, so without it the first run of every hour takes all 250.
- D-04 vendor-org-discovery exempt from the per-repository limit: vendor repositories hold many skills on purpose.
- D-05 Refusals are answered without a queue retry (reversible: the crawler re-offers).
- D-06 The repository key is the GitHub owner/repo, so subpath URLs and repo-id entries share one day's budget (review round 1).
- D-08 RateLimiterDO refuses a positive take pinned to a window older than its stored row (review round 2): one row per object, so a slow caller crossing the hour must not replace the new hour's count.
- D-07 vm-expansion children refused by the cap are logged by the scanner and left to the sweeps; the parent is still finalised as expanded (review round 1; reversible).

### Open
- Name-based skip of skills already published 5 or more times (43% of the day's rows): a note, not built.

## Tasks

### T-01 Intake cap module, route gate, config and read-out
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-07, AC-08 | Files: repositories/anton-abyzov/vskill-platform/src/lib/submission/intake-cap.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/__tests__/intake-cap.test.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/submissions/bulk/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/submissions/bulk/__tests__/route.intake-cap.test.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/internal/intake-cap/route.ts, repositories/anton-abyzov/vskill-platform/src/app/api/v1/internal/intake-cap/__tests__/route.test.ts, repositories/anton-abyzov/vskill-platform/src/lib/env.d.ts, repositories/anton-abyzov/vskill-platform/wrangler.jsonc, repositories/anton-abyzov/vskill-platform/src/test-setup.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/upsert.ts, repositories/anton-abyzov/vskill-platform/src/lib/submission/__tests__/upsert-existing-only.test.ts, repositories/anton-abyzov/vskill-platform/src/lib/queue/bulk-intake-retry.ts, repositories/anton-abyzov/vskill-platform/crawl-worker/lib/inline-submitter.js, repositories/anton-abyzov/vskill-platform/crawl-worker/sources/vendor-org-discovery.js, repositories/anton-abyzov/vskill-platform/crawl-worker/sources/submission-scanner.js, repositories/anton-abyzov/vskill-platform/crawl-worker/__tests__/inline-submitter.test.js, repositories/anton-abyzov/vskill-platform/crawl-worker/__tests__/vendor-org-discovery-pushed.test.js | Test: npx vitest run src/lib/submission/__tests__/intake-cap.test.ts src/app/api/v1/submissions/bulk/__tests__/route.intake-cap.test.ts src/app/api/v1/internal/intake-cap

### T-02 People and CI stay unlimited
- AC: AC-06 | Files: repositories/anton-abyzov/vskill-platform/src/app/api/v1/submissions/__tests__/route.skillmd-check.test.ts | Test: npx vitest run src/app/api/v1/submissions/__tests__/route.skillmd-check.test.ts

### T-03 Release, VM-1 crawler deploy and first reading
- AC: AC-01, AC-07 | Files: .specweave/increments/2052-crawler-intake-cap/reports/first-reading.md | Test: curl -s -o /dev/null -w '%{http_code}' -H "X-Internal-Key: $INTERNAL_BROADCAST_KEY" https://verified-skill.com/api/v1/internal/intake-cap
