# Release each Persi platform independently

## Problem

Every 1.1+ build stays a GitHub prerelease until its macOS, Windows and Linux files are all attached. Only then does `scripts/release/release_train.py promote` make it Latest. Installed Mac apps read only Latest, so a finished, signed and notarized Mac build waits for Windows and Linux. That wait is 20 to 60 minutes, or forever when an attach fails. On December 17, 2026 the attach failed on one dropped upload each for 1.2.5 (HTTP 500) and 1.2.6 (HTTP 408). Neither build reached anyone. 1.3.0 sat as a prerelease while Anton's Mac on 1.2.4 said "No newer update available". Anton's rule (`decision_per_platform_release.md`): each platform releases on its own and a missing platform shows as pending.

## Scope

In:

- The release train promotes a build to Latest once its macOS files are complete.
- Release notes mark Windows and Linux as pending, then available once they attach.
- Installed Mac apps fall back to the newest release with `latest-mac.yml` when Latest has none.
- The persi.dev download buttons go to the newest release that has each file.

Out:

- A Windows or Linux release when the macOS build itself failed. release.sh creates the release, so with no Mac build there is no release to attach to.
- Changes to signing, notarization or verification gates.

## Acceptance Criteria

- [ ] AC-01: `release_train.py promote` promotes the newest unheld build above Latest once `latest-mac.yml` is uploaded and its Windows and Linux attach is either complete or absent. An inconsistent half-attach (release-state exit 4) still waits.
- [ ] AC-02: The promoted notes say which platforms are available and which are pending. When the Windows and Linux files later check out on that release, a train run rewrites the line to list all three. Nothing else in the notes changes.
- [ ] AC-03: A Windows or Linux attach to a build that is already Latest still uploads, verifies and starts the train. Installs on Windows and Linux keep updating from the newest release that carries their manifest (`platformFeed.ts`, unchanged behaviour, covered by tests).
- [ ] AC-04: An installed signed Mac app whose Latest release lacks `latest-mac.yml` reads the newest stable release that has it, instead of failing the check.
- [ ] AC-05: Each persi.dev download button links `/download/<file>`. That route redirects to the newest published, non-draft release with that asset uploaded, and falls back to `releases/latest/download/<file>`. It never 404s while any release has the file.
- [ ] AC-06: `docs/studio/release-train.md` and the workflow comments describe per-platform release, and every test suite listed below passes.

## Approach

1. `scripts/release/release_train.py`: `decide` requires only `latest-mac.yml`. `attach_problems` exit 3 (no Windows or Linux files) means pending, not a wait. `stable_notes` writes a `<!-- release-train: platforms ... -->` marker and an "Available on ..." line. A new `refresh` step runs on every train run and rewrites that line on the current Latest once release-state exits 0. The tests in `scripts/release/test-release-train.py` cover promote-with-pending, refresh, the exit-4 wait and held builds.
2. `apps/desktop/src/updates/platformFeed.ts`: `platformManifestName` returns `latest-mac.yml` on darwin, so `resolveUpdateFeed` uses the same fallback there. The swap updater already picks per manifest. Tests go in `platformFeed.test.ts`.
3. `.github/workflows/release-windows-linux.yml` and `release-train.yml`: comment updates only. The attach already runs the train after it uploads.
4. persi-site: `src/app/download/[file]/route.ts` (a redirect cached for 5 minutes) and `src/site/release.ts` `latestUrl` pointing at it. Tests go in `tests/`.

Rejected:

- Separate GitHub releases per platform. They break the version-to-tag mapping that every updater and the CLI use.
- Copying the previous `latest.yml` onto the new release. Old installs already fall back by themselves (`fallbackTag`, present since before 1.2.4).

Risk: Windows and Linux installs older than `platformFeed.ts` would fail a check while Latest lacks their manifest. Every supported 1.2.x build has the fallback.

## Decisions

### Asked
- D-01 Release platforms independently, pending shown per platform → yes (Anton, December 17, 2026)
### Defaulted (change any before sw-do)
- D-02 macOS is the platform that makes a build Latest, because release.sh creates the release from the Mac build → default
- D-03 Site redirect cache 5 minutes → default
### Open
- none

## Tasks

### T-01 Promote on complete macOS files, pending notes and refresh
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/scripts/release/release_train.py, repositories/anton-abyzov/specwithcode/scripts/release/test-release-train.py | Test: python3 -B repositories/anton-abyzov/specwithcode/scripts/release/test-release-train.py

### T-02 Mac updater fallback to the newest release with latest-mac.yml
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/platformFeed.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/updates/platformFeed.test.ts | Test: npx vitest run apps/desktop/src/updates/platformFeed.test.ts (in the app repository)

### T-03 Docs and workflow comments
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/docs/studio/release-train.md, repositories/anton-abyzov/specwithcode/.github/workflows/release-train.yml, repositories/anton-abyzov/specwithcode/.github/workflows/release-windows-linux.yml | Test: python3 -c "import yaml" check on both workflows

### T-04 persi.dev per-file download redirect
- AC: AC-05 | Files: repositories/anton-abyzov/persi-site/src/app/download/[file]/route.ts, repositories/anton-abyzov/persi-site/src/site/release.ts, repositories/anton-abyzov/persi-site/tests/download-route.test.ts | Test: npm test (in persi-site)
