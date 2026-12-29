# 0752: admin loading pages and the prepared block

December 29, 2026. Read-only. Nothing was submitted, blocked or changed in production. Code read at the live commit `1c320078`.

## Session: the paired Chrome profile is signed out

- `https://verified-skill.com/admin` showed the sign-in form in the M5 Chrome profile that Persi can drive. After one reload it showed the form again.
- The site's own silent renewal, `POST /api/v1/auth/user/refresh`, answered 401 at 05:45 UTC. So no live session exists in that profile. No sign-in was started.
- M5 has 8 Chrome profiles and only one is paired. The admin session that Anton's side saw is probably in another profile. This was not confirmed.
- Because of this, no request, status code, response body or console error from the Skills and Submissions pages was seen.

![Admin sign-in form in the paired profile](2026-12-29-admin-signed-out.png)

## Loading pages: likely causes, from the source only

### Skills: a slow query and a product defect

- `src/app/api/v1/admin/skills/route.ts` line 59 sorts by `certifiedAt`. The Prisma schema has no index on that column. Line 63 counts every matching row on each request. The table holds about 2.4 million skills.
- A search adds three "contains" filters (lines 31 to 33), which a normal index cannot serve.
- The route has no time budget of its own. Only the general 15-second limit in `src/lib/db.ts` ends the wait, and the statement can keep running in Postgres.
- `src/app/admin/skills/page.tsx` lines 78 and 117 start a new request for every typed character. Typing `hello-skill` starts 11 slow requests, and nothing cancels the old ones.
- Five timeouts in a row open the database circuit breaker in `src/lib/db.ts` for at least 30 seconds. Other pages served by the same worker instance then fail too.
- The page swallows the error (line 74). After a timeout it shows "No skills found" and 0 skills, which is wrong.

### Submissions: not explained yet

- This route already has budgets: 5 seconds for rows and 2 seconds for counts, then a 503 with a clear message (`src/app/api/v1/admin/submissions/route.ts` lines 31 to 35 and 237).
- The page ignores that message (`src/app/admin/submissions/page.tsx` lines 120 to 126) and shows "No submissions found".
- By the source, loading should end in about 6 seconds. If it really never ends, something else is wrong, and only the live request can show it.

### Blocklist loading proves little

`/api/v1/blocklist` is a public route, so it loads without an admin session. In four calls it answered 200 twice and 503 twice. One of the 503 replies was Cloudflare `error code: 1105`. The cause is unknown and worth its own check.

### Proposed fix, not shipped

1. Skills API: use the same 5-second budget as Submissions, take one extra row instead of an exact count, and sort by an indexed column such as `createdAt`. An index on `certifiedAt` would keep today's order, but it is a database migration and needs Anton's approval.
2. Skills page: search only on submit, cancel the previous request, and show the server's error.
3. Submissions page: show the 503 message.

The live cause should be confirmed first.

## No admin page can do this block

- **Skills**: read-only, no block button.
- **Blocklist**: lists entries and has "Deactivate". It cannot add one.
- **Submission detail**: "Add to Blocklist" appears only for `REJECTED` and `TIER1_FAILED` submissions (`src/app/admin/submissions/[id]/page.tsx` line 124). The skill is published, so the button should not appear.
- **Community Reports**: resolving a malware or security report with "Auto-add to blocklist" adds an entry and delists the skill in the database. It does not remove the skill from the search shards, so it would not prove AC-US8-05. It also needs a public report to be filed first. Do not use it here.

AC-US8-05 names the admin repo-block route, and that route has no page.

## Prepared block, for review

Target: `anton-abyzov/greet-anton-test/hello-skill`, a test skill with 0 installs.

1. Open `https://verified-skill.com/admin/blocklist` in a Chrome profile that is signed in as admin.
2. Read-only preview from that page: `GET /api/v1/admin/repo-block?repoUrl=https://github.com/anton-abyzov/greet-anton-test`. Continue only if `listedSkills` is 1 and `alreadyBlocked` is false. Note the submission counts.
3. The request to approve, sent from the same page so the browser uses its own session:

```json
POST /api/v1/admin/repo-block
{
  "repoUrl": "https://github.com/anton-abyzov/greet-anton-test",
  "threatType": "other",
  "severity": "medium",
  "reason": "0752 T-010 live check: throwaway test skill",
  "notify": false
}
```

There is no button. Sending this request is the step that needs approval.

### What it touches

- **Skill**: delisted, trust tier T0, newest version yanked.
- **Repository**: a repository entry blocks every current and future skill in `greet-anton-test`. A second entry names `hello-skill`.
- **Submission**: moves to `BLOCKED`.
- **Author**: `anton-abyzov` is a trusted owner, so Anton's other skills are not marked.

### Check within 2 minutes

1. The reply should show `blocked` of at least 1 and `deprecated` of 1.
2. Run `vskill find hello-skill`, then `GET /api/v1/skills/search?q=anton-abyzov/greet-anton-test/hello-skill`. Record the time, the rows, `X-Search-Source` and `Server-Timing`.
3. The skill must not appear as an installable result. The new blocklist entry may show up marked `BLOCKED`. If it does, AC-US8-05 fails as worded and Anton decides.
4. Do not call `POST /api/v1/admin/rebuild-search`.

### Undo

1. Call `POST /api/v1/admin/blocklist/<id>/unblock` for both entries.
2. Call `POST /api/v1/admin/reenqueue` with `{"submissionId":"<id>"}` to queue a new scan.
3. The skill is fully listed again only after that scan passes. Nobody has tested this.

Do not use "Deactivate" on the Blocklist page for this. It only switches the entry off: the skill stays delisted and the submission stays `BLOCKED`.

## Not checked

- Live requests, responses and console errors on Skills and Submissions.
- The production query plan, and whether production has an index that the schema does not list.
- The repo-block preview, which needs the admin session.
