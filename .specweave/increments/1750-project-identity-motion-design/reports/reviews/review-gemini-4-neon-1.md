<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=397959ae6cb8cd360a3b5368fad88a76db984acc head=7af40d65d15e1d8e8494d3b709e46cc62d68aec3 at=2026-12-27T17:49:40.232Z -->
# Review: 1750 Project identity icons (Phase 1)
Verdict: ship · risk: low · 10 files · 4 findings (0 critical, 0 high, 2 medium, 2 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity, reviewing Claude Fable 5.2)

Reviewed `https://github.com/anton-abyzov/persi/pull/2127`, branch `1750-project-identity-icons`, commit `7af40d65d15e1d8e8494d3b709e46cc62d68aec3` against base `5a3b96d507384b1442400e9bd6abada47502e403` (`origin/main`), scoped to Phase 1 (AC-01, AC-02, AC-03; tasks T-01, T-02).

## [medium] packages/shared/src/projectMark.ts:322 substring tag check can hide a user-edited or comment-bearing SVG

`isAppGeneratedProjectIcon` checks `svg.includes(\`data-generator="${PROJECT_MARK_GENERATOR}"\`)`. Any SVG under 4,096 bytes that mentions that text inside an XML comment, `<desc>`, or `<title>` is treated as app-generated and skipped during automatic discovery. More likely in practice, a developer who opens the app-generated `assets/icon.svg` written by `ManagedProjectFolders.ts:749-754` and replaces the artwork inside `<svg ... data-generator="persi-project-mark">` without removing the root attribute has their custom icon silently hidden, contradicting the edited-file rule already tested for the legacy square at `packages/shared/src/projectMark.test.ts:70-72`.

Evidence: verified with `node -e` against `isAppGeneratedProjectIcon`; both `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><!-- replaced data-generator="persi-project-mark" --><circle cx="32" cy="32" r="20" fill="#ff0000"/></svg>` and a generated SVG with replaced inner shapes return `true`.

Fix: anchor the tag check to the root `<svg>` start tag (e.g. `/^(?:<\?xml[^>]*>\s*)?<svg\b[^>]*\bdata-generator="persi-project-mark"(?=[\s/>])/`) so comments and child nodes never match; if preserving the edited-file guarantee for the new format too, verify the body only contains the generated clipPath/group/text structure rather than trusting the attribute alone.

## [medium] apps/server/src/project/ProjectFaviconResolver.ts:334 skipping app-generated `assets/icon.svg` drops app-created projects to a grey folder icon on Expo mobile

When `ProjectFaviconResolver` skips an app-generated `assets/icon.svg`, `AssetAccess.ts:878` returns `PROJECT_FAVICON_FALLBACK_MARKER`, and `packages/client-runtime/src/projectFaviconCache.ts:189-192` evicts any previously cached image. Web (`apps/web/src/components/ProjectFavicon.tsx:150-160`) and iOS (`apps/ios/SWCKit/Sources/Weave/Components/ProjectAvatar.swift:75-79,99`) render the project's coloured monogram fallback. Expo mobile does not: `apps/mobile/src/lib/projectIcon.ts:51-52` returns `null` when `projectIcon` is unset, `apps/mobile/src/components/ProjectFavicon.tsx:53-55` turns the fallback URL into `null`, and lines `182-189` render a monochrome `SymbolView` (`folder.fill` / `folder`). Every Persi-created project that previously showed its coloured `assets/icon.svg` on mobile now degrades to a plain grey folder glyph, disagreeing with `spec.md:24` ("both keep today's monogram and hue, so a project stays recognisable").

Evidence: traced `ProjectFaviconResolver.ts:333-337` -> `AssetAccess.ts:878` -> `packages/client-runtime/src/projectFaviconCache.ts:189` -> `apps/mobile/src/components/ProjectFavicon.tsx:43,53-55,182-189` (used by `thread-list-v2-items.tsx`, `ArchivedThreadsScreen.tsx`, `NewTaskRouteScreen.tsx`, `SettingsProjectOverviewRouteScreen.tsx`).

Fix: in `apps/mobile/src/components/ProjectFavicon.tsx`, render `ProjectIconGlyphView` with `projectMarkMonogram(props.projectTitle)` and `projectMarkColor(props.projectTitle)` when `!showImage` and `props.projectTitle.trim().length > 0` (falling back to the folder symbol only for an empty title), or record this as an accepted temporary regression until the mobile follow-up increment.

## [low] packages/shared/src/projectMark.test.ts:17 colour-compatibility test reads `PROJECT_MARK_COLORS` from the module under test

`legacyColor` imports `PROJECT_MARK_COLORS` from `./projectMark.ts` (line 4) and indexes it on line 17 (`return PROJECT_MARK_COLORS[index] ?? "blue"`). If someone reorders `PROJECT_MARK_COLORS` in `projectMark.ts`, both `projectMarkColor` and `legacyColor` shift together and `keeps every project's colour and letters` still passes while recolouring every existing project. `apps/web/src/projectIdentity.test.ts:27-32` only checks palette membership, not colour stability.

Evidence: `packages/shared/src/projectMark.test.ts:4,12-17,44-49`.

Fix: inline the 18-colour literal array in `legacyColor` (or assert concrete name-to-colour pairs such as `"Persi"` and `"Silver Orchard"`).

## [low] apps/server/src/project/ProjectFaviconResolver.ts:226 redundant `stat` and unchecked read when the second `stat` fails

`findUserIcon` calls `findExistingFile` (line 224), which already `stat`s the candidate at line 199 and discards the result, then calls `fileSystem.stat(existing)` a second time at line 226. On line 227 (`if (Option.isSome(stats) && Number(stats.value.size) > APP_GENERATED_ICON_MAX_BYTES)`), if the second `stat` returns `Option.none`, control falls through to `fileSystem.readFileString(existing)` at line 230 without a size cap instead of short-circuiting to `return existing`.

Evidence: `apps/server/src/project/ProjectFaviconResolver.ts:199-214,224-231`.

Fix: either share the `stat` result from `findExistingFile` (returning `{ absolutePath, size }`), or change line 227 to `if (Option.isNone(stats) || Number(stats.value.size) > APP_GENERATED_ICON_MAX_BYTES) return existing;`.

## Verified clean

- Colour and monogram compatibility: `PROJECT_MARK_COLORS`, `projectMarkColor`, and `projectMarkMonogram` match `apps/web/src/projectIdentity.ts` and `apps/web/src/projectIconColors.ts` on `origin/main` verbatim.
- Legacy square matcher: tested `LEGACY_GENERATED_ICON` via `node -e` against `namedProjectIconSvg` on `origin/main` across 30+ inputs (1 and 2 initials, CJK, Cyrillic, Turkish, German `ß`, ligatures `ﬃ`, `& < > "`, emoji surrogate pairs, empty/whitespace, CRLF); 0 false negatives, and edited/custom SVGs return `false`.
- Resolver overrides and path safety: saved `faviconPath` (`ProjectFaviconResolver.ts:313-318`), `specweave-studio.json` `iconPath` (`322-331`), and `<link rel="icon">` sources (`342-344`) all bypass `findUserIcon` and still resolve generated files; workspace path containment and file-type checks stay intact.
- Renderer and picker: `projectMark` cache is bounded at 512 entries; `ProjectMonogram.tsx` emits no `<defs>`, `id`, or `filter`; empty title falls back to `FolderCodeIcon` via `ProjectFavicon.tsx:150`; 1-glyph, wide-letter, and CJK metrics stay intact; `ProjectIconPickerPanel.tsx:212` omits `shapes` and renders a plain monogram.
- Repo rules and CI: all 10 changed files are under 1,500 lines (max 1,345); no raw palette classes or design-token violations in web components; no AI attribution; PR #2127 checks showed 38 passing, 0 failing (1 final aggregator pending at check time).

Nits: unrounded float subtraction in `packages/shared/src/projectMark.ts:198,206` emits values like `0.43000000000000005` and `3.4000000000000004`; `"Silver Orchard & Co <x>"` in `packages/shared/src/projectMark.test.ts:56` strips punctuation to `"SX"` so `escapeXml` is not exercised; `apps/web/src/components/ProjectMonogram.tsx:89` could check `shapes?.length`; trailing `\s*$` in `packages/shared/src/projectMark.ts:316` is redundant after `svg.trim()`.
