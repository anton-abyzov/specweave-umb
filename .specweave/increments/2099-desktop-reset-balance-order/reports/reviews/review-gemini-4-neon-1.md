<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=f09627d262b2302c6443dfeb984c0f0d8cbd0300 head=bfad9146ea9a395bf511fb666442be078ace9df8 at=2026-12-28T22:55:29.353Z -->
# Review: PR #2192 Usage banner without a weekly reading
Verdict: ship · risk: low · 4 files · 0 findings
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Opus 5.6)
Reviewed commit: bfad9146ea9a395bf511fb666442be078ace9df8 (base 96341de14)

No findings.

## Checks against review questions
- Criterion (2099 proposed AC-04): Met. `resetPlan` in `apps/web/src/components/usage/alerts/resetBanner.logic.ts:122` returns `null` when `weekly === null`, and `ResetExpiryBannerView` in `apps/web/src/components/usage/alerts/ResetExpiryBanner.tsx:98` omits `<p data-testid="reset-expiry-plan">` when `model.plan` is null. Rows, times, countdowns, the `Use reset` button, and the confirmation dialog (`confirm.limit` fallback at `resetBanner.logic.ts:198-200`) stay intact.
- Other consumers of `plan` or `resetPlan`: None affected. A repo-wide search found only `ResetExpiryBanner.tsx`, `UsagePage.tsx` (passes `resetBannerModel` to `ResetExpiryBanner` without reading `plan`), and the two test files. `resetPlan([], weekly, clock)` now returns `null` instead of `""`, which has no production callers because `resetBannerModel` returns `null` at `resetBanner.logic.ts:165` when `rows` is empty.
- Output with a weekly reading: Unchanged. `resetBanner.logic.ts:123-137` is byte-for-byte unchanged for any non-empty `rows` and non-null `weekly` (including `resetsAt: null`), and `ResetExpiryBanner.tsx:98` renders the same `<p>` for every non-empty string.
- Test validity: Both new tests fail without the fix. Reverting `resetBanner.logic.ts:122` fails `expect(unread.plan).toBeNull()` (`resetBanner.logic.test.ts:69`) and both negative assertions in `ResetExpiryBanner.test.tsx:63-64`; reverting only `ResetExpiryBanner.tsx:98` leaves an empty `<p data-testid="reset-expiry-plan">` in the DOM and fails `ResetExpiryBanner.test.tsx:63`.
- Clock-change test coverage: No coverage lost. Changing `weekly` from `null` to `{ usedPercent: 61, resetsAt: null }` in `resetBanner.logic.test.ts:97-101` still runs `before()`, `timeOnly()`, `dayWord()`, and `nextDayKey()` across the March 8, 2026 DST transition and also exercises the `startsOver === null` branch at `resetBanner.logic.ts:133`.
- Reading of 1558 AC-02: Right for the banner. Increment 1558 Scope and AC-05 apply AC-02 to both reminders and the Usage banner, and AC-02 requires saying nothing with no weekly reading (matching `fullResetHint` at `packages/shared/src/fullResetReminders.ts:108`). The removed fallback advised using a reset without knowing whether the weekly limit resets first or how much is used.

## Evidence
- Focused tests in `apps/web`: `pnpm exec vp test run --project unit src/components/usage/alerts/resetBanner.logic.test.ts src/components/usage/alerts/ResetExpiryBanner.test.tsx` (2 test files, 12 tests passed).
- Reviewed checkout `git status --short` is clean.

## Not checked
- Increment 2099 `spec.md` was not present in `/srv/work/github/specweave-umb/.specweave/increments/` or this worktree; reviewed against the proposed AC-04 text in the request and increment 1558 `spec.md`.
- Full typecheck, lint, build, remaining test suites, and live UI rendering were not run (per review limits).

Nits: none.
