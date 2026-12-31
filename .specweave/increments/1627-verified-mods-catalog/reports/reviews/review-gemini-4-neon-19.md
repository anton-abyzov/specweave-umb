<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/vskill-platform base=b3d3af941c609585b45ab648e1652c45d2417b56 head=fb96cbae2bd22dde5399f6911731e2c7f6c82109 at=2026-12-29T00:54:15.331Z -->
# Review: 1627 Verified Mods catalog install button (vskill-platform PR #265, round 2)
Verdict: ship · risk: low · 2 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: fresh session (Gemini 4 Neon on Antigravity, `gemini-4-neon`), reviewing code written by Claude Fable 5.2
Reviewed commit: `fb96cbae2bd22dde5399f6911731e2c7f6c82109` (`origin/1627-mod-install-button`, PR #265 `https://github.com/anton-abyzov/vskill-platform/pull/265`, diff against round 1 `d98850d9e82734539d8413aeac9c6f0a23eaf96c`)

## Findings

No findings.

## Verification summary

- **Persi 1.3.49 version claim (`src/lib/mods/mods.ts:201-206`):**
  - Confirmed in `/Users/anton/Projects/github/specweave-umb/repositories/anton-abyzov/specwithcode` after `git fetch origin --tags`:
    - Tag `v1.3.49` (`72ed53b9958ecd90995638e07970f3620885697e`) contains `5e6fb66bfee7d128b47a2f43e51f64692165f928` (`git merge-base --is-ancestor` exited 0; `git tag --contains 5e6fb66bfee7d128b47a2f43e51f64692165f928` returns only `v1.3.49`).
    - Tag `v1.3.48` (`ea6b02c88d55528a9ff137130b6f9ef650949a7f`) does not contain `5e6fb66bfee7d128b47a2f43e51f64692165f928` (`git merge-base --is-ancestor` exited 1).
    - `apps/desktop/package.json` at `v1.3.49` declares `"version": "1.3.49"`.
    - Zero commits between `5e6fb66bfee7d128b47a2f43e51f64692165f928` and `v1.3.49` modify `apps/server/src/mods`, `apps/desktop/src/mods`, `apps/web/src/mods`, `examples/mods`, or `apps/desktop/src/electron/ElectronProtocol.ts`, so the install handler and starter hashes verified in round 1 are intact in `v1.3.49`.
  - Confirmed on GitHub via `gh release view v1.3.49 -R anton-abyzov/persi`:
    - Release `Persi 1.3.49` (`tagName: v1.3.49`) is published (`isDraft: false`, `isPrerelease: false`, published December 28, 2026 at 20:27:38 UTC, `https://github.com/anton-abyzov/persi/releases/tag/v1.3.49`).
    - Contains 57 uploaded assets covering all three desktop platforms: macOS (`Persi-1.3.49-arm64.dmg`, `Persi-1.3.49-arm64.zip`, `latest-mac.yml`), Windows (`Persi-1.3.49-x64.exe`, `Persi-1.3.49-arm64.exe`, `latest.yml`, `studio-1.3.49-win32-x64.zip`, `studio-1.3.49-win32-arm64.zip`), and Linux (`Persi-1.3.49-amd64.deb`, `Persi-1.3.49-arm64.deb`, `Persi-1.3.49-x86_64.AppImage`, `Persi-1.3.49-arm64.AppImage`, `latest-linux.yml`, `latest-linux-arm64.yml`, `studio-1.3.49-linux-x64-72ed53b9958e.tar.gz`, `studio-1.3.49-linux-arm64-72ed53b9958e.tar.gz`).

- **Code and test changes (`git diff d98850d9 fb96cbae`, 2 files, +8/-7 lines):**
  - `src/lib/mods/mods.ts:201-206`: sets `MOD_INSTALL_LINK_MIN_APP_VERSION` (`string | null`) to `"1.3.49"` and updates the JSDoc comment. `modInstallRequirement()` (`src/lib/mods/mods.ts:209-213`), invoked at `src/app/mods/[slug]/page.tsx:87`, now renders `"The button needs the Persi desktop app, version 1.3.49 or newer."`.
  - Checked all repository references to `MOD_INSTALL_LINK_MIN_APP_VERSION` and `modInstallRequirement` at `fb96cbae`: `src/lib/mods/mods.test.ts:313-314` passes explicit `null` and `"1.2.3"` arguments, and `src/app/mods/__tests__/page.no-install-link.test.tsx:24` checks `not.toContain("The button needs")`, so neither test breaks.
  - `src/app/mods/__tests__/page.test.tsx:59-63,75`: asserts `MOD_INSTALL_LINK_MIN_APP_VERSION` is `"1.3.49"` and that the rendered `note` contains the literal string `"The button needs the Persi desktop app, version 1.3.49 or newer."`; fixes the round 1 helper nit by escaping every dot (`text.replace(/\./g, "\\.")`); adds `expect(note).not.toMatch(/specwithcode/i)` so both `hero(html)` and `note` guard against the old product name. All round 1 assertions remain present and intact.

- **PR #265 CI checks (`gh pr checks 265 -R anton-abyzov/vskill-platform`):**
  - Passing (2): `Supply-chain scan / Payload scan`, `Supply-chain scan / npm audit signatures`.
  - Failing (0): none.
  - Pending (6, all `IN_PROGRESS` at review time): `unit tests / vitest shard 1/4`, `unit tests / vitest shard 2/4`, `unit tests / vitest shard 3/4`, `unit tests / vitest shard 4/4`, `0826 E2E (Skill Studio Private Repos) / e2e`, `0896 hosted private publishing / private-sandbox-and-worker`.

## Not verified by reading

- Did not run `vitest`, `tsc`, `next build`, or `next lint` on this machine (prohibited by the read-only / no local checks limit).
- The 6 pending PR #265 CI checks listed above (`vitest shard 1/4` through `4/4`, `e2e`, and `private-sandbox-and-worker`) had not finished at review time; merge still waits for required CI to finish green.
- Did not open a browser or test clicking `studio://install-mod?...` into an installed Persi 1.3.49 desktop build (no browser windows allowed).
