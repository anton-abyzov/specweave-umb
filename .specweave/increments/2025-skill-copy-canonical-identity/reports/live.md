# Skill copy canonicals

## What went wrong

On December 24, 2026, the [copy](https://verified-skill.com/skills/jantoniofc/skillsbank/infinite-gratitude) named the [original](https://verified-skill.com/skills/francostino/opencode-skills-collection/infinite-gratitude) in both the canonical and the attribution. Their rendered excerpts contained 1,006 and 1,381 characters. Both responses were direct HTTP 200 with `no-store`. Headless Chrome confirmed the server HTML.

The detail page used the catalog ID `sk_published_<name>`. The version query missed and the page fetched GitHub HEAD. The comparison in [PR #240](https://github.com/anton-abyzov/vskill-platform/pull/240) used the original's persisted ID and read the scanned commit instead. The live Worker `2bd9604d-068e-4c4d-ae96-5c1d85e9548c` ran `0ff8bc1cea3a344c64121b1e979fb2199fb4dbbc`, which includes both the comparison and the later scanned-commit policy.

## Production evidence

PostgreSQL 17 on port 5433 reported `transaction_read_only=on`. All statements were SELECTs. One public row matched each name. The query below counts zero versions for both public IDs. The copy has one version with a blank commit. The original has three and its latest commit is `a17e8c9ff9b65b5f5bf9787943a07a09f470599b`. Neither has stored text.

```sql
SELECT s.name,s.id AS skill_id,'sk_published_'||s.name AS page_id,
 (SELECT count(*) FROM "SkillVersion" v WHERE v."skillId"='sk_published_'||s.name) AS page_versions,
 (SELECT count(*) FROM "SkillVersion" v WHERE v."skillId"=s.id) AS real_versions,
 (SELECT count(v.content) FROM "SkillVersion" v WHERE v."skillId"=s.id) AS stored,
 (SELECT quote_nullable(v."gitSha") FROM "SkillVersion" v WHERE v."skillId"=s.id ORDER BY v."createdAt" DESC,v.id DESC LIMIT 1) AS approved_sha,
 (SELECT v."contentHash" FROM "SkillVersion" v WHERE v."skillId"=s.id ORDER BY v."createdAt" DESC,v.id DESC LIMIT 1) AS scan_hash
FROM "Skill" s WHERE s."tenantId" IS NULL AND s.name IN ('francostino/opencode-skills-collection/infinite-gratitude','jantoniofc/skillsbank/infinite-gratitude');
```

```text
name|skill_id|page_id|page_versions|real_versions|stored|approved_sha|scan_hash
francostino/opencode-skills-collection/infinite-gratitude|73c4ce33-c31f-4a8e-a400-439f836581df|sk_published_francostino/opencode-skills-collection/infinite-gratitude|0|3|0|'a17e8c9ff9b65b5f5bf9787943a07a09f470599b'|077cb0e70a8efce2fe1f25563d2c4cf30cc2f712ff7960a8ec4a3d00f1d82747
jantoniofc/skillsbank/infinite-gratitude|e223e0a7-db62-43e1-b405-51eaf7b397af|sk_published_jantoniofc/skillsbank/infinite-gratitude|0|1|0|''|077cb0e70a8efce2fe1f25563d2c4cf30cc2f712ff7960a8ec4a3d00f1d82747
(2 rows)
```

The copy's GitHub HEAD and the original's scanned file both hashed to `077cb0e70a8efce2fe1f25563d2c4cf30cc2f712ff7960a8ec4a3d00f1d82747`. The original's HEAD hashed to `137bc55d96a854ef5bb24a6a4ee97f506843ff93b001973d80abc01aaa463308`. The first candidate in rank order lacked a usable commit. The second was the original above.

[PR #255](https://github.com/anton-abyzov/vskill-platform/pull/255) uses the persisted ID for detail-page reads and ranking. Public API callers keep the existing ID. A version with no stored content and no valid commit no longer falls through to unscanned HEAD. In a limited block sample of 500 public, non-deprecated rows, 231 had this combination. The sample does not establish a catalog-wide rate. I used only SELECTs for the database investigation. No skill rows were changed or rescanned.

## Tests

Both new regressions failed before the change. The old code rendered changed HEAD text and chose a cross-page canonical. After the change, all 86 tests across five focused suites passed, including the blank commit case. A further 12 version tests passed. The pre-deploy audit sampled 165 pages and reported zero problems despite the mismatch, so the two direct URL assertions are separate.

Machine evidence on M4 lives in `/Users/antonabyzov/.specwithcode/m4/evidence/2026-12-24-webmaster`.

## Deployment and live proof

[PR #255](https://github.com/anton-abyzov/vskill-platform/pull/255) merged as `cfae8f1290b6852e7f2802c492b5baf94334016a`. All seven checks passed and the merged tree matched the reviewed head `dfdf3bbddc229c2443dbab298bf406013bfe293f`. The [merge run](https://github.com/anton-abyzov/vskill-platform/actions/runs/51632384318) passed. The local verification copy passed 10,286 tests with 14 skipped.

Cloudflare routed 100% of requests to Worker `5f6b7244-d4fc-4443-a44c-2224979157e7` built from the merge commit. The release ran with `--no-migrate`. Queue health passed. The 90-second gate observed 1,053 events with zero HTTP 5xx responses and zero failed invocations. Both the baseline and the verification window logged two connection terminations within the gate threshold.

The optional cache refresh later returned `cache-warm HTTP 503`. The stats API, queue health, skills and publishers all answered HTTP 200 on readback. The refresh can write cached statistics, so I did not manually repeat it. A read-only query showed the platform and queue database snapshots still predated this release.

- The [copy](https://verified-skill.com/skills/jantoniofc/skillsbank/infinite-gratitude) returned HTTP 200 with a single self-canonical and no attribution. Its approved version has no excerpt.
- The [original](https://verified-skill.com/skills/francostino/opencode-skills-collection/infinite-gratitude) returned HTTP 200 with a self-canonical. The 1,006 characters matched the former copy excerpt exactly. The normalized text hashed to `df246adbac8fff7f82cbb3a80f7e7747dc6a28c9bf7c1a7a49afde1b8d20248f`.
- Headless Chrome and the audit parser agreed. Direct reads repeated after the gate confirmed both results. The API retained `sk_published_jantoniofc/skillsbank/infinite-gratitude`.
- The default webmaster audit found 0 problems among 165 pages fetched from verified-skill.com with 6,029 sitemap URLs. IndexNow returned HTTP 200 for the copy alone. This confirms submission only.
- The scratch worktree had no thread bindings or unique changes. Git unregistered it but reported `Directory not empty`. The partial cleanup left only Finder metadata in the dependency directory. All 2,408 remaining tracked files matched the merged tree. The scratch checkout was removed after submission.

[Release log](/Users/antonabyzov/Projects/github/specweave-umb/.specweave/state/release-logs/platform-20261224T172408Z.log) · [Live parser output](/Users/antonabyzov/.specwithcode/m4/evidence/2026-12-24-webmaster/final/parsed.json) · [Audit](/Users/antonabyzov/.specwithcode/m4/evidence/2026-12-24-webmaster/audit-after.log) · [IndexNow](/Users/antonabyzov/.specwithcode/m4/evidence/2026-12-24-webmaster/indexnow.log)
