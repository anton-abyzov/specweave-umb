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

[PR #255](https://github.com/anton-abyzov/vskill-platform/pull/255) uses the persisted ID for detail-page reads and ranking. Public API callers keep the existing ID. A version with no stored content and no valid commit no longer falls through to unscanned HEAD. In a limited block sample of 500 public, non-deprecated rows, 231 had this combination. The sample does not establish a catalog-wide rate. No data changes or rescans were made.

## Tests

Both new regressions failed before the change. The old code rendered changed HEAD text and chose a cross-page canonical. After the change, all 86 tests across five focused suites passed, including the blank commit case. A further 12 version tests passed. The pre-deploy audit sampled 165 pages and reported zero problems despite the mismatch, so the two direct URL assertions are separate.

Machine evidence on M4 lives in `/Users/antonabyzov/.specwithcode/m4/evidence/2026-12-24-webmaster`.
