# Review: 1627 Install a catalog mod from a studio:// link (anton-abyzov/persi#2156, round 3)
Verdict: ship · risk: low · 8 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: fresh session (Gemini 4 Neon, `gemini-4-neon` on Antigravity reviewing Claude Fable 5.2), round 3
Reviewed commit: `e4e1f23c8c5486ca7aa72746b76da3b2a52687ce` (single fix commit over last reviewed head `42a39a8b56b92b51e6ef6ac5c8f0178a46c4e417`; 8 files, +196 -27)

## Round 2 findings status

1. **[medium] Stale `written` entry lets `discard` delete a folder the person explicitly replaced (`apps/server/src/mods/ModInstallLink.ts`, `apps/web/src/mods/ModInstallNotice.tsx`) — Resolved.**
   - **Fix verified:** `makeModInstallLinkState` (`apps/server/src/mods/ModInstallLink.ts:85-117`) now tracks `written` as a `Map<string, string>` keyed by `slug` with `forgetWritten(slug)` and clears the entry on `takeWritten`. `saveDownload` calls `deps.state.forgetWritten(slug)` whenever an existing matching folder is found approved (`ModInstallLink.ts:403`) and whenever a replacement is agreed (`ModInstallLink.ts:425`), and emits `created: true` only when `expectedExisting === null` (`ModInstallLink.ts:464`). `ModInstallLinkResult` (`packages/contracts/src/modInstallLink.ts:62`) and `modInstallView` (`apps/web/src/mods/modInstallLink.ts:25-26,53`) carry `created`, and `ModInstallNotice.tsx:97` gates `discardUnapproved` on `!shown.created` while keeping `view.saved` for accurate copy (`ModInstallNotice.tsx:178-180`). `docs/studio/mods.md:44` documents the rule.
   - **Regression tests:** `ModInstallLink.test.ts:915-955` ("keeps a folder the person agreed to replace, also one a link made earlier") reproduces the exact round 2 sequence and fails without the fix (both on `created` and because `discard: true` previously deleted the replaced folder). `ModInstallLink.test.ts:957-967` ("forgets what a link made once the person approved it") fails without line 403. `apps/web/src/mods/modInstallLink.test.ts:14-33` verifies `saved: true` without `created` maps to `created: false`.
   - **New defects:** None. Keeping `forgetWritten` scoped to `own.status === "approved"` at line 403 avoids clearing `written` if a second check runs while an undecided fresh install is still pending. If `propose` returns `existingChanged` after `forgetWritten` and retries onto a newly deleted folder, `expectedExisting === null` correctly re-marks it `created: true`.

2. **[low] Wall-clock backward jump pins rate-limit timestamps until wall clock catches up (`apps/server/src/mods/ModInstallLink.ts:91-98`) — Resolved.**
   - **Fix verified:** `state.enter(nowMs)` now filters with `at <= nowMs && nowMs - at < LINK_WINDOW_MS` (`ModInstallLink.ts:93`), dropping future-dated entries after a backward clock step rather than pinning them for `Δ + 60s`. Checking `busy` on line 94 still prevents concurrent downloads even across a backward step.
   - **Regression test:** `ModInstallLink.test.ts:1011-1021` fills the 6-slot window at `100_000`, confirms `enter(100_000)` and `enter(159_999)` are `false`, and asserts `enter(0)` is `true`. Fails without the fix (`0 - 100_000 < 60_000` previously stayed `true`).
   - **New defects:** None.

3. **[low] `state.enter` runs outside `Effect.ensuring`, leaving an interrupt window that can strand `busy = true` (`apps/server/src/mods/ModInstallLink.ts:512-531`) — Resolved.**
   - **Fix verified:** Replaced `state.enter(...)` + `Effect.ensuring` with `Effect.acquireUseRelease(Clock.currentTimeMillis.pipe(Effect.map(state.enter)), (entered) => (entered ? download : Effect.succeed(refused(MOD_LINK_MESSAGES.tooMany))), (entered) => (entered ? Effect.sync(state.leave) : Effect.void))` (`ModInstallLink.ts:527-531`). Confirmed directly in `apps/server/node_modules/effect/dist/internal/effect.js:1914` that Effect v4 implements `acquireUseRelease` via `uninterruptibleMask`, pushing `onExitPrimitive` before `restore(use(a))`, so there is no interrupt window between `state.enter` and registering `state.leave`, and a rejected caller (`entered === false`) cannot clear another fiber's `busy`.
   - **Regression test:** `ModInstallLink.test.ts:969-989` ("gives its place back when a link's call is interrupted") forks `machine.install`, waits for `fetcher` to be entered, interrupts the fiber, and confirms `state.enter(0)` succeeds again and nothing was written. Note that because `reached` resolves once inside `downloadCatalogMod` (past the old `Effect.ensuring` boundary), this test would also pass on `42a39a8b56`; it verifies the in-flight interrupt release behavior of `acquireUseRelease`, while closure of the pre-`ensuring` yield window is guaranteed structurally by `Effect.acquireUseRelease`.
   - **New defects:** None.

4. **Round 2 nits — Both resolved.**
   - `refusalForNoFolder` (`ModInstallLink.ts:342-358`) now runs both before download (`line 509`) and inside `saveDownload` after download (`line 387`), refusing any symlink or non-directory that appears mid-download. Confirmed by `ModInstallLink.test.ts:991-1009`, which fails without line 387 (previously returned `{ status: "replace", existingSha256: "" }`).
   - `StudioMods.discardPending` (`apps/server/src/mods/StudioMods.ts:844-845`) now checks `if (starters.some((starter) => starter.name === input.name)) return false;` directly for defense in depth.

## New findings

None.

## Security audit summary

- **Sandbox and approval boundaries unchanged:** No changes to the mod sandbox or loader. `mods.installFromLink` remains gated by `AuthSettingsWriteScope`, `OWNER_ONLY_RPC_METHODS`, and per-call `requirePerson(...)` (`ModInstallLink.ts:548-557`). Every saved mod clears prior approvals (`forgetApproval: true`), refuses if status is still `"approved"`, and executes nothing until a person approves the exact SHA-256.
- **`discard` invariants strengthened:** `discard` can remove a folder only when `MOD_NAME_PATTERN` and `SHA256_PATTERN` match, `state.takeWritten(slug, sha256)` confirms the link created that folder from nothing and it was neither replaced nor found approved since, `StudioMods.discardPending` confirms the name is not a starter (`StudioMods.ts:845`), the target inside `modsDir` is a real directory (not a symlink or file), the directory holds exactly `mod.json` and flat `mainFile` hashing to `sha256`, and no approval or disable record matches `sha256` (`StudioMods.ts:840-877`). Project mods and paths outside `modsDir` are unreachable.
- **Verification and limits:** GitHub CI on `e4e1f23c8c5486ca7aa72746b76da3b2a52687ce` reports 37 successful, 10 skipped, 0 failing, and 0 pending checks (including all server, web, packages, typecheck, and desktop unpack/install jobs). Per owner limits for M5, no local builds, type checks, test suites, or browser windows were run; review was performed by static inspection of the diff, surrounding code, Effect internals, and CI results.

Nits: none.
