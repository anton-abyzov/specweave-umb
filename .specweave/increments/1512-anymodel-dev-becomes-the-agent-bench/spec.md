# Retire AnyModel and point visitors to Persi

## Problem

The owner approved retirement (D) on December 19, 2026. Increment 1511 recorded one tagged landing and zero tagged download clicks. The December 11 site change removed the tag for the last 35 hours, so the measured values understate any traffic from that link during that period. The owner decision governs this change.

## Scope

Keep the domain registered, the GitHub source readable, and existing npm releases installable. Preserve the MIT license, the legacy notices, and the hosted API retirement response. Persi's open-model routes (1513) stay independent. The agent bench, hero animation and CLI work (E) are cancelled.

## Acceptance Criteria

- [x] AC-01: `https://api.anymodel.dev/v1/messages` and every other path answer 410. The JSON body names the README section and says the package runs locally with the user's own key. `/health` answers 410 too. The old Worker source stays in the repository, so a redeploy restores it.
- [x] AC-02: The README and npm page for 2.0.1 state:
  - the hosted endpoint is retired (with the date);
  - AnyModel is free and open source (MIT) and never sells, pools or resells model access.

- [x] AC-06: Visitors to the apex, www and old paths including /bench reach the Persi homepage. The API still returns 410 with a valid README anchor. The source explains retirement and points to the saved benchmark and license notices.
- [x] AC-07: All published anymodel versions carry a retirement warning in npm. The version list, latest tag and tarball integrity values remain unchanged.
- [x] AC-08: GitHub reports the repository archived and public, with the retirement notice readable, a Persi homepage and no open pull requests or issues.

## Approach

1. Keep the Worker retirement and the 2.0.1 release from T-01 and T-02. Record the cancelled requirements AC-03 through AC-05 with their original task IDs below.
2. Put a temporary, non-cacheable redirect on the existing Vercel project. Send reads to the exact Persi homepage. Never forward request bodies. Deploy only the parking configuration and a static fallback. Retain historical site files in Git. Verify a preview before production, then check public HTTP responses.
3. Deprecate the package with npm as its maintainer. Retain existing binaries, package name and release history. No new release.
4. Merge after review and green CI. Check the public site and repository before archiving. Undo by restoring the previous Vercel deployment, clearing the npm warning and unarchiving the repository if required.

## Decisions

### Asked
- D-01: The owner chose D on December 19, 2026. Keep C, cancel E and retire AnyModel.
### Defaulted
- D-02: Keep the API on HTTP 410. No domain, cloud resource, package or source deletion.
- D-03: Use HTTP 302 for web navigation so the destination can change later. The public package page retains its historical README and gains a deprecation notice.
### Open
- None.

## Tasks

### T-01 Retire the hosted Worker with a 410
- AC: AC-01 | Files: repositories/anton-abyzov/anymodel/worker/index.mjs, repositories/anton-abyzov/anymodel/worker/wrangler.toml, repositories/anton-abyzov/anymodel/worker/test/retired.test.mjs | Test: curl -s -o /dev/null -w '%{http_code}' https://api.anymodel.dev/v1/messages prints 410

### T-02 README note and 2.0.1 release
- AC: AC-02 | Files: repositories/anton-abyzov/anymodel/README.md, repositories/anton-abyzov/anymodel/package.json, repositories/anton-abyzov/anymodel/CHANGELOG.md | Test: npm view anymodel@2.0.1 readme | grep -i "hosted endpoint"

### T-03 Cancelled website redesign (former AC-03)
- Files: repositories/anton-abyzov/anymodel/site/index.html | Test: superseded by T-06

### T-04 Cancelled hero motion (former AC-04)
- Files: repositories/anton-abyzov/anymodel/site/script.js | Test: superseded by T-06

### T-05 Cancelled bench command (former AC-05)
- Files: repositories/anton-abyzov/anymodel/cli.mjs | Test: no CLI changes

### T-06 Redirect the site and document retirement
- AC: AC-06 | Files: repositories/anton-abyzov/anymodel/vercel.json, repositories/anton-abyzov/anymodel/retired/index.html, repositories/anton-abyzov/anymodel/README.md, repositories/anton-abyzov/anymodel/CHANGELOG.md | Test: curl -sSL -o /dev/null -w '%{url_effective} %{http_code}' https://anymodel.dev/bench and node --test worker/test/retired.test.mjs

### T-07 Deprecate published versions in place
- AC: AC-07 | Files: .specweave/increments/1512-anymodel-dev-becomes-the-agent-bench/reports/npm-after.json | Test: npm view anymodel@'>=0.0.0' version deprecated dist.integrity --json

### T-08 Archive the public source after the site ships
- AC: AC-08 | Files: .specweave/increments/1512-anymodel-dev-becomes-the-agent-bench/reports/archive.json | Test: gh repo view anton-abyzov/anymodel --json isArchived,visibility,homepageUrl
