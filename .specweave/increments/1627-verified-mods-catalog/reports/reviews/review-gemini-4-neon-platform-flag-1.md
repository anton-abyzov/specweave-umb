# Review: 1627 Verified Mods catalog install button (vskill-platform local candidate, round 1)
Verdict: ship · risk: low · 6 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: fresh session (Gemini 4 Neon on Antigravity, `gemini-4-neon`), reviewing code written by Claude Fable 5.2
Reviewed commit: `d98850d9e82734539d8413aeac9c6f0a23eaf96c` (local branch `1627-mod-install-button` in `repositories/anton-abyzov/vskill-platform`, parent `b3d3af941c609585b45ab648e1652c45d2417b56`; compared against `anton-abyzov/persi` commit `5e6fb66bfee7d128b47a2f43e51f64692165f928`)

## Findings

No findings.

## Verification summary

- **Link format, escaping and hash match across all 21 catalog mods:**
  - `src/app/mods/[slug]/page.tsx:79-81` renders `<a className="wv-btn wv-btn--primary wv-btn--lg" href={modInstallLink(mod)}>Install in Persi</a>` using `modInstallLink` (`src/lib/mods/mods.ts:216-218`), which returns `studio://install-mod?slug=${encodeURIComponent(mod.slug)}&sha256=${encodeURIComponent(mod.sha256)}`. React SSR encodes `&` as `&amp;` in the HTML `href` attribute, which browsers decode back to `&` before passing the URI to the OS handler.
  - Compared every one of the 21 catalog entries in `src/lib/mods/catalog/*.ts` at `d98850d9e8273453` against `apps/desktop/src/electron/ElectronProtocol.ts:15-21` (`DESKTOP_PRODUCTION_SCHEME = "studio"`), `apps/desktop/src/mods/ModInstallUrl.ts:15-90` (`MOD_INSTALL_HOST = "install-mod"`, `SLUG_PATTERN`, `SHA256_PATTERN`, `MAX_LINK_LENGTH = 512`), and `apps/server/src/mods/ModInstallLink.ts:255-307`:
    - All 21 slugs match `SLUG_PATTERN` (`/^[a-z][a-z0-9-]{0,63}$/u`), have `mod.slug === mod.name`, and produce links of 106-116 characters with exact lowercase scheme and host and only `slug` and `sha256` query parameters.
    - All 21 `mod.sha256` values match `SHA256_PATTERN` (`/^[0-9a-f]{64}$/u`) and equal `sha256(UTF-8(mod.manifest) + 0x00 + UTF-8(mod.source))`, matching `ModInstallLink.ts:292` and `src/app/api/v1/mods/[slug]/route.ts:18` (`toModDetail`).
    - All 21 JSON payloads (3,273-7,627 bytes) and individual file sizes are well under `MAX_DOWNLOAD_BYTES` (1,671,168 bytes), `MAX_MANIFEST_BYTES` (16 KB) and `MAX_MODULE_BYTES` (256 KB).
    - All 7 built-in starters in `apps/server/src/mods/starters.json` at `5e6fb66bfee7d128` (`focus-timer`, `headroom`, `morning-brief`, `needs-me`, `new-year`, `pr-radar`, `quota-gauge`) hash identically to their 7 catalog entries at `d98850d9e8273453`, so none trigger the starter hash-mismatch refusal (`ModInstallLink.ts:489-493`).
    - Confirmed live `GET https://verified-skill.com/api/v1/mods/quota-gauge` returns HTTP 200 with `content-type: application/json` and no redirect, matching `ModInstallLink.ts:261-274`.

- **Copy accuracy, version omission and brand compliance (`src/app/mods/[slug]/page.tsx:84-97`, `src/lib/mods/mods.ts:199-213`):**
  - `MOD_INSTALL_LINK_MIN_APP_VERSION` is `null`, so `modInstallRequirement()` returns `"The button needs an up-to-date Persi desktop app."` and names no version number.
  - New app (non-starter): clicking the link downloads from `verified-skill.com`, verifies `sha256`, saves pending files with `forgetApproval: true` (`ModInstallLink.ts:435`), and opens `ModApprovalCard` (`apps/web/src/mods/ModInstallNotice.tsx:193-207`); nothing runs until approved.
  - New app (7 built-in starters): `ModInstallLink.ts:487-501` writes nothing and returns `status: "starter"`; `apps/web/src/mods/modInstallLink.ts:69-80` and `ModInstallNotice.tsx:110-114` show an info toast and open `Settings > Mods` at `#mod-<slug>` so the user reviews and approves it there.
  - Older Persi app (pre-`5e6fb66bf`): `studio://` activates the app and ignores the unknown host, matching `"If the button opens Persi and nothing else happens, update Persi or add the mod by hand."` followed by the `"Persi starters"` and hand-copy instructions (labels verified against `apps/web/src/components/settings/ModsSettings.tsx:230,258`).
  - Person without Persi: the first sentence states the button needs the Persi desktop app; nothing promises behavior the app does not provide.
  - Zero `SpecWithCode` occurrences in the diff or rendered page copy.

- **Tests and repository-wide impact:**
  - `src/app/mods/__tests__/page.test.tsx:41-77` covers flag on (`MOD_INSTALL_LINK_ENABLED === true`), button presence and exact HTML-escaped `href`, single `studio://` link, button order before `All mods`, both new note sentences, `MOD_INSTALL_LINK_MIN_APP_VERSION === null`, no version string in the note, and the hand-copy steps.
  - The round-5 low finding (unchecked `indexOf` bound in `page.test.tsx`) is fixed at `src/app/mods/__tests__/page.test.tsx:52-56`: `start` is asserted greater than `html.indexOf(">All mods</a>")` (which line 50 already proved is positive), and `end` is asserted greater than `start`, preventing a `-1` slice bound.
  - `src/app/mods/__tests__/page.no-install-link.test.tsx:1-30` (renamed from `page.install-link.test.tsx`) mocks `MOD_INSTALL_LINK_ENABLED: false` and verifies the button, `studio://` link, and button-specific note sentences disappear while hand-copy steps remain.
  - `src/lib/mods/mods.test.ts:313-314` covers `modInstallRequirement(null)` and `modInstallRequirement("1.2.3")`.
  - Audited all other tests referencing `/mods`, `ModPage`, `ModsPage`, `MOD_CATALOG`, `getMods`, sitemap, metadata and `/llms.txt` (`src/app/mods/__tests__/page.test.tsx:80-133`, `src/app/api/v1/mods/route.test.ts`, `src/lib/public-sitemap.test.ts`, `src/app/llms.txt/__tests__/route.test.ts`, `src/lib/mods/github-source.test.ts`): none assume the detail page lacks an install button, and `/mods` (list page) and `generateMetadata` remain free of `studio://` and `install`.

- **SEO, crawler, CSP and link-safety effects:**
  - Live `https://verified-skill.com/mods/quota-gauge` headers, `next.config.ts`, `src/middleware.ts`, `src/app/layout.tsx` and `wrangler.jsonc` set no `Content-Security-Policy` (`navigate-to` / `form-action`) blocking `studio://` navigation and perform no HTML link rewriting.
  - `src/app/weave-shell.js:34` only intercepts `a[href^="http"]`, leaving `studio://` untouched.
  - The anchor omits `target="_blank"`, avoiding blank orphan tabs on custom-scheme clicks and needing no `rel="noopener"`.
  - `src/app/docs/__tests__/link-checker.test.ts` checks only `DOCS_NAV`; no in-repo link checker or CI job scans `/mods/[slug]` links. Search crawlers ignore custom URI schemes like `studio://`, and sitemap/robots/llms.txt/metadata are unchanged.

## Not verified by reading

- Did not run `vitest`, `tsc`, `next build`, or `next lint` on M5 (prohibited by the read-only / no-checks-on-M5 limit; queued for a separate worker).
- Did not open a browser or test clicking `studio://install-mod?...` through an OS protocol handler into a packaged Persi desktop build (no browser windows allowed, and no published Persi desktop release containing `5e6fb66bfee7d128` has been verified yet).
- Live HTTP checks hit currently deployed `origin/main` (`b3d3af941c609585`), not the unpushed local commit `d98850d9e8273453`.

Nits: `src/app/mods/[slug]/page.tsx:87,96` repeats `"nothing runs until you approve"` twice in one paragraph when the flag is on; `src/app/mods/__tests__/page.test.tsx:74` checks only `hero(html)` (not `note`) for `/specwithcode/i`; `src/app/mods/__tests__/page.test.tsx:63` still uses `text.replace(".", "\\.")` which escapes only the first dot.
