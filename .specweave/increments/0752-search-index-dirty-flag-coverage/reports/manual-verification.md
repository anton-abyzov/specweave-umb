# 0752 T-010 live verification (partial, agent side)

Status: publish side recorded; block side waits on Anton (a production repo-block is a prod data write).

## Deploy (T-009 follow-up), October 21, 2026

`npx wrangler deployments status` (read-only): worker `verified-skill-com` serves version `8a62538e-3da1-4b83-9862-a61e3e1a72be` at 100%, deployed October 20, 2026 20:10:25 UTC. `npx wrangler versions view 8a62538e...` shows `RELEASE_GIT_SHA=7440e153` (vskill-platform main, PR #175).

`git merge-base --is-ancestor 47a65aa7 7440e153` is true, so PR #171 ("Remove repo-blocked skills from search shards, flag after writes", merged October 20, 2026 14:10 UTC) is live. `7440e153:src/app/api/v1/admin/repo-block/route.ts` calls `updateSearchShard(kv, buildSearchEntry(skill), "remove")` (:289) and `markSearchIndexDirty()` once after the writes (:227). The "deploy 47a65aa7" prerequisite from October 20 is met.

## Why AC-US8-04 cannot pass as written

- `/api/v1/stats` reports `totalSkills: 2121365` (October 21, 2026). `buildSearchIndex` throws `SearchIndexTooLargeError` above 60,000 skills (`src/lib/search-index.ts:244`), so the 2h cron logs "rebuild skipped" and the line `[cron] search index rebuild completed` never appears in production.
- `/api/v1/skills/search` is edge KV first with a Postgres fallback (`src/app/api/v1/skills/search/route.ts:134, 205-291`). A newly published skill is found through Postgres within seconds, independent of the dirty flag or the cron.

## Publish side, observed without a manual rebuild

Recently certified skills from `GET /api/v1/skills?sort=newest`, searched by full name with `GET /api/v1/skills/search?q=<name>`:

| Skill | certifiedAt (UTC) | Searched (UTC) | Found |
|---|---|---|---|
| mhassan0000/skills/cloudflare-api-key-automation | 06:10:01 | 06:10:16 | yes |
| realjustawall/perfect-ai/ztf-bs-tab-panels-docs | 06:08:45 | 06:10:16 | yes |
| tano2026/omc-fullstack-kit/social-publisher | 06:08:45 | 06:10:16 | yes |
| lukasa1993/tanstack-skills-extracted/tanstack-lit-hotkeys | 06:08:37 | 06:10:16 | yes |
| cyberstrikeus/cyberstrike/cis-k8s-v1120-5-1-2 | 06:09:40 | 06:09:55, 06:10:34, 06:11:24, 06:12:01 | no |

October 20, 2026: `neversight/learn-skills.dev/apify-actorization`, certified 14:11:25 UTC, was found within about 2 minutes (ledger, T-010 block note).

The cyberstrikeus miss is a search-matching issue, not indexing: the skill exists (`GET /api/v1/skills/cyberstrikeus/cyberstrike/cis-k8s-v1120-5-1-2` returns it), both edge and Postgres ran (`server-timing: edge;dur=256.0, postgres;dur=230.0`), and other `cis-k8s-v1120-5-1-2` skills from other repos are found by display name. Likely the full-name tsquery on a dotted/numeric slug. Out of scope for 0752.

No repo-block has been made since the deploy: none of the 774 entries in `GET /api/v1/blocklist?limit=500` carries a `[bulk repo block: ...]` reason after October 20, 2026 20:10 UTC.

## Block side (Anton)

1. Pick a throwaway public repo you own with one published skill (or publish one: `vskill submit anton-abyzov/<test-repo> --skill <test-name>`, then wait for `vskill find <test-name>` to return it).
2. Signed in to https://verified-skill.com as admin (GitHub SSO), open the browser console on that site and run (there is no admin UI form for repo-block):
   `fetch('/api/v1/admin/repo-block',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({repoUrl:'https://github.com/anton-abyzov/<test-repo>',threatType:'other',severity:'medium',reason:'0752 T-010 live check'})}).then(r=>r.json()).then(console.log)`
   Valid values: `threatType` one of prompt-injection, credential-theft, malicious-code, policy-violation, data-exfiltration, typosquatting, malware-distribution, reverse-shell, auto-updater-trojan, platform-impersonation, other; `severity` one of critical, high, medium (`admin/repo-block/route.ts:36-50`).
3. Within 2 minutes, `vskill find <test-name>` and `GET https://verified-skill.com/api/v1/skills/search?q=anton-abyzov/<test-repo>/<test-name>` return no row for it. No `POST /api/v1/admin/rebuild-search` call.
4. Add the timestamps and outputs below.

## December 29, 2026: block not run, admin sign-in missing

Anton approved blocking one throwaway test skill. The block was not sent.

- Live build: worker version `1f2e99f0`, `RELEASE_GIT_SHA` `1c3200787fbf5ff60393f3b33b26f3e259c26f4d`, created December 29, 2026 at 00:44 UTC.
- Candidate: `anton-abyzov/greet-anton-test/hello-skill`. The December 29 board report names no skill, so the agent picked this one. Its public record shows category `testing`, 0 installs, 0 unique installs and 0 active users. Its repository has 0 stars and 0 forks, and it holds only this skill. The platform's end-to-end setup uses the same name, but only in a local database.
- State at about 05:21 UTC: `CERTIFIED`, `isDeprecated: false`, and returned by `vskill find hello-skill`.
- Admin check at 05:21:56 UTC: the read-only `GET /api/v1/admin/repo-block?repoUrl=https://github.com/anton-abyzov/greet-anton-test` answered 401 "Missing or invalid Authorization header" in M5's Chrome, and `/admin` showed the sign-in form. A new sign-in was outside the approval, so the agent stopped.

Checked again at 05:45 UTC: the site's silent session renewal also answered 401 in the paired Chrome profile. Another M5 profile may hold the admin session. The reviewed request and checks are in `2026-12-29-admin-loading-and-prepared-block.md`.

### Route, once signed in

`POST /api/v1/admin/repo-block` with `{"repoUrl":"https://github.com/anton-abyzov/greet-anton-test","threatType":"other","severity":"medium","reason":"0752 T-010 live check","notify":false}`. Run the read-only `GET` first and confirm it lists one skill. `anton-abyzov` is a trusted owner, so the block does not taint Anton's other skills.

### Undo: three steps, not tested

Corrected after the Gemini 4 Neon review on December 29, 2026.

1. The block adds a repository entry, and a name entry (`hello-skill`) if the repository has a submission. `POST /api/v1/admin/blocklist/<id>/unblock` on each one lifts the block.
2. Unblocking the name entry puts the skill back in the search shards at once, before any new scan. The skill row stays deprecated, at trust tier T0, with its newest version yanked.
3. Unblocking alone sets the database state to `RECEIVED`, but it does not queue a scan, and the KV copy stays `BLOCKED` for up to 30 days. The reconcile job can then set the database back to `BLOCKED`.

A full restore needs a new passing scan that publishes the skill again. After unblocking, `POST /api/v1/admin/reenqueue` with `{"submissionId":"<id>"}` queues that scan for one submission and asks for a KV reset to `RECEIVED`. Nobody has tried this after a repo block, so do not count on it: the restore is likely possible, not guaranteed.

### Corrections to the October 21 steps above

Add `"notify":false`, or the route emails the admins. The accepted values are now at `repo-block/route.ts` lines 65 to 79. "Return no row" may not hold: the blocklist entry itself can show up in search, marked `BLOCKED`.

### Gates on `1c320078`

- Scoped Vitest: 869 passed, 1 skipped (253 in the search-index and route suites, 616 and the skip in `src/lib/submission`).
- `npx tsc --noEmit`: fails, 347 errors.
