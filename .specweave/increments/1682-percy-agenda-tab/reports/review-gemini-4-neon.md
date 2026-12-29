<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=c031ccb214f2150408338a76110f523a9073d164 head=e041dba836529690aa7276b26c97433b3a0baabb at=2026-12-29T04:59:25.163Z -->
# Review: 1682 Persi Agenda, PR 1354, round 3
Verdict: ship · risk: low · 2 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: Gemini 4 Neon on Antigravity (Google) in a fresh review thread. Author: Claude Fable 5.2 (Claude). Reviewed head: `e041dba836529690aa7276b26c97433b3a0baabb` (delta from `ffee2e57eb7bc4d131256be01d59a7165de88f40`). Base `origin/main`: `377464c15cdd897068a0b975e0db917a8a79701b`.

Recorded again on December 28, 2026 after `specweave verify`. This is the same round 3 review from 10:14 AM EST that day, not a new one: the Agenda files on app `main` at `4d1c746ea0` are identical to the reviewed head.


No blocking or non-blocking findings remain in the round 3 delta (`apps/web/src/components/studio/ProjectRoutines.tsx` and `apps/web/src/components/studio/ProjectRoutines.test.tsx`).

## Verification of round 2 responses and delta checks

- **Round 2 finding 1 (Medium, frozen clock state across OS sleep) — accepted and closed.**
  - `ProjectRoutines.tsx:170` now reads `const now = new Date()` on each render and passes that single snapshot into `routineAgenda(all, { now, unknownTaskId: unknownRun?.taskId })` at `ProjectRoutines.tsx:324` for both `grouped(tasks, main, "main")` (`ProjectRoutines.tsx:422`) and `grouped(hereTasks, here, "here")` (`ProjectRoutines.tsx:430`).
  - `clock` state (`ProjectRoutines.tsx:169`) is used only to schedule the next local midnight re-render and to trigger a re-render on `visibilitychange` and `window` `focus` (`ProjectRoutines.tsx:171-186`).
  - Not passing `now` to `routineRunTimeLabel` in `RoutineRow` (`ProjectRoutines.tsx:535,540`) is acceptable: `apps/web/src/studio/routinePresentation.ts:99` defaults `now` to `new Date()` during the same render pass, so group buckets and row date labels stay aligned after sleep.
  - **Hooks order:** `const now = new Date()` sits as a plain local value between `useState` (`ProjectRoutines.tsx:169`) and `useEffect` (`ProjectRoutines.tsx:171`). All hooks (`ProjectRoutines.tsx:74-186`) run unconditionally with no early return before them.
  - **Midnight effect dependency on `clock`:** keeping `[personal, clock]` (`ProjectRoutines.tsx:186`) is sound. Each midnight tick, `visibilitychange`, or `window` `focus` updates `clock` via `setClock(Date.now())`, triggering a render and re-running the effect to compute the next local midnight from the updated `clock` with the 1-second floor (`Math.max(1_000, midnight - Date.now())` at `ProjectRoutines.tsx:175`).
  - **Listener cleanup:** `document.addEventListener("visibilitychange", shown)` and `window.addEventListener("focus", shown)` (`ProjectRoutines.tsx:179-180`) both pass the same `shown` handler and are removed alongside `clearTimeout(timer)` in the effect cleanup (`ProjectRoutines.tsx:181-185`).
  - **Non-personal path untouched:** when `!personal`, the effect exits on line 172 without installing any timer or listeners (still asserted by `ProjectRoutines.test.tsx:819-824`), and `grouped` (`ProjectRoutines.tsx:322-335`) takes the `: rows(all, target)` branch without reading `now` or calling `routineAgenda`.
  - **New test proves the fix:** `ProjectRoutines.test.tsx:810-818` inherits `beforeEach`'s `vi.useFakeTimers({ toFake: ["Date"] })` and `vi.setSystemTime(NOW)` (`ProjectRoutines.test.tsx:548-549`), leaving `setTimeout` unfaked so no midnight timer fires (from `18:00Z`, local midnight is at least 15 minutes away in every IANA time zone). After rendering `slot` into `"today"`, it advances only `Date` by 25 hours with no `visibilitychange` or `focus` event, delivers a fresh list via `publish(...)`, and asserts `groupOf("slot")` moves to `"check"`. On `ffee2e57eb`, `clock` remained frozen at `NOW` and kept `"slot"` in `"today"`; on `e041dba836`, it regroups against today.

- **Round 2 finding 2 (Low, removed `ProjectPaneBar.test.tsx` Agenda label test) — accepted.**
  - Verified against `docs/internals/testing.md` (leave out UI wording/labels and a second test of a branch already covered at another layer; `projectPaneModel.test.ts` covers `projectPaneTabLabel`) and `main` commit `cf76635e94` (`1744: web-a remove low-signal component tests (#1467)`), which removed the analogous personal-assistant wording test from `ProjectPaneBar.test.tsx`.

- **Round 2 nits — accepted as non-blocking.**
  - Leaving `refocus.current` alone on a `personal` flip (fixed per project page) and keeping the December 6 evidence JSON while the M5 checks gate is reserved do not block shipping.

## Execution evidence

Local tests, typechecks, builds and browsers were not run (M5 checks gate reserved). On GitHub Actions run `52320779986` for `e041dba836529690aa7276b26c97433b3a0baabb`: `PR Gate (web 1/8–8/8)`, `PR Gate (packages 1/3–3/3)`, `No assistant attribution`, `Test growth (advisory)`, `Security / Secrets in commits (gitleaks)`, `Changed paths`, `Label PR size`, and `Native fingerprint diff` all passed. `PR Gate (typecheck)` remained in progress (`Checkout` step on runner) at review time; wait for `PR Gate (typecheck)` and the final `PR Gate` check to turn green before merging.

Nits: none.
