<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specweave-status base=fbfe82233dd47eb78ec671d2e1630e33017c20b6 head=f7073e74c7ecd1959f724ef322d34261cfde61b6 at=2026-12-29T14:42:42.063Z -->
# Review: 2085 PR #11 (specweave-status) - Round 3
Verdict: ship · risk: low · 4 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: new session (gemini-4-neon on Antigravity, cross-family review of Claude Opus 5.6)

## Reviewed target

- `anton-abyzov/specweave-status` PR #11 (`https://github.com/anton-abyzov/specweave-status/pull/11`), head `f7073e74c7ecd1959f724ef322d34261cfde61b6` (delta from Round 2 head `6c13cde1c9541e53ff177a7fd2667dc6c7c6699c`, base `origin/main` `fbfe8223`).
- Checkout: `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-brand/umb/repositories/anton-abyzov/specweave-status`.
- Spec: `/Users/anton/Projects/github/specweave-umb/.specweave/increments/2085-persi-status-page/spec.md`.

## Round 2 findings status

1. **Closed (High)** - `scripts/check-site.mjs:7,38,42`: removed the hand-maintained `LEVELS` set and imported `isLevel` from `../public/model.mjs`, so all seven live levels (`major_outage`, `partial_outage`, `degraded`, `unknown`, `maintenance`, `pending`, `operational`) are accepted for both `status.level` and every `status.services[].level`. `test/check-site.test.mjs:35-42` tests every level in `LEVELS` for both `persi` and `dependencies`.
2. **Closed (Medium)** - `scripts/check-site.mjs:63-66`: `own()` now filters out `i?.group === 'dependencies'` in addition to `i?.origin === 'upstream'`, so upstream provider `detail` strings and component names containing `formerly` (for example `Slow answers in Gemini (formerly Bard)`) do not trigger `OLD_NAMES`. Covered by `test/check-site.test.mjs:38`.
3. **Closed (Medium)** - `scripts/check-site.mjs:13,27,46-47,55-56,64-66`:
   - `PARTS` now requires every file except `.nojekyll` to be non-empty (`!read(name)` at line 27), catching 0-byte `style.css`, `assets/persi.svg`, and `.github/workflows/pages.yml`.
   - `services.json` requires `Array.isArray(services.groups)` containing `id === 'persi'` with all group and service group ids inside `GROUPS` (lines 46-47), closing both the empty/missing `groups` false pass and the non-array `TypeError` nit from Round 2.
   - `OLD_NAMES` is case-insensitive (`/i`, line 13) and scans `services.json` group names/descriptions and Persi service names, descriptions, `usedBy`, and check names (line 64), while stripping `http(s)://...` URLs and `specwithcode.com` (line 66).
   - `.github/workflows/pages.yml` must contain both `actions/deploy-pages@` and `.github/notify.mjs` (lines 55-56).
   - All four failure modes are tested in `test/check-site.test.mjs:32,52-55`.

## Findings

No findings.

## What I checked

- Ran `npm test` in `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-brand/umb/repositories/anton-abyzov/specweave-status`: 55/55 tests pass (151.9 ms).
- Ran `node scripts/build.mjs && node scripts/check-site.mjs dist-persi` in `/Users/anton/.specwithcode/m4/scratch/2026-12-29-active-brand/umb/repositories/anton-abyzov/specweave-status`: exited 0 (`dist-persi: the site is complete`).
- Ran `node scripts/check-site.mjs /Users/anton/.specwithcode/m4/scratch/2026-12-29-active-brand/umb/repositories/anton-abyzov/persi-status`: exited 0 (`persi-status: the site is complete`).
- Inspected the full Round 3 commit diff (`6c13cde1..f7073e74`), full PR #11 diff against `origin/main` (`scripts/check-site.mjs`, `test/check-site.test.mjs`, `test/model.test.mjs`, `.github/workflows/check.yml`), and interactions with `scripts/build.mjs`, `scripts/collect.mjs`, `scripts/feed.mjs`, `scripts/incidents.mjs`, `public/model.mjs`, `config/services.json`, `site-persi/.github/workflows/pages.yml`, and live `data/`.
- Exercised `siteProblems()` in memory against `siteData(SITES.persi, ...)` on live `data/` across ordinary live states: all seven `LEVELS` on Persi services, upstream `partial_outage` with `formerly` in provider `detail`, component names, and upstream incident titles, a written incident with XML special characters and `specwithcode.com`, and an empty `incidents` list. All returned `[]`.
- Re-tested every Round 2 false pass in memory (`groups: []`, omitted `groups`, `"Formerly SpecWithCode"` and `"Formerly a relay"` in a service description, empty `pages.yml`, gutted `pages.yml`, empty `style.css`, empty `assets/persi.svg`): every one was refused.

Nits: `scripts/check-site.mjs:64` excludes `dependencies` entries from `services.json` `labels` even though their `name`/`description`/`usedBy` are Persi-authored (still covered by `test/build.test.mjs:56-58`) and assumes `s.checks` is an array if present; `scripts/check-site.mjs:66` exempts `specwithcode\.com` case-sensitively while `OLD_NAMES` is case-insensitive.
