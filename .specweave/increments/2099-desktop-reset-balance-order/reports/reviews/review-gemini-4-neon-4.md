<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=01374693f660f1ebf71d27c8a0dad55e0ebf42d2 head=ff40fa2499009f366804f3daa59549806d75e6a2 at=2026-12-28T23:55:55.920Z -->
# Review: 2099 AC-03 Desktop reset reminder capitalization (PR #2197)
Verdict: ship · risk: low · 2 files · 0 findings (0 critical, 0 high)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Opus 5.6)
Reviewed commit: ff40fa2499009f366804f3daa59549806d75e6a2 (base 32524f0cb)

No critical, high, medium, or low findings.

## Checks performed
- Verified `git diff 32524f0cb...ff40fa2499009f366804f3daa59549806d75e6a2`: `packages/shared/src/fullResetReminders.ts:142,148` changes unlabeled lead from `"it expires ..."` to `"It expires ..."` while keeping labeled lead `"${options.label}: it expires ..."` unchanged.
- Checked all callers of `fullResetReminderText`: desktop (`apps/web/src/components/usage/alerts/resetExpiry.ts:175`) omits `options` and now gets `"It expires ..."`; phone (`apps/server/src/usage/FullResetReminders.ts:118-121`) passes `label: safeLabel(provider)` (`apps/server/src/usage/FullResetReminders.ts:61-65`, always non-empty) and stays `"Codex: it expires ..."`. No other production callers exist.
- Checked empty label: `options?.label` is falsy for `""` and `undefined` (`packages/shared/src/fullResetReminders.ts:142`), so both yield `"It expires ..."`.
- Checked deduping and string matching: desktop (`apps/web/src/components/usage/alerts/resetExpiry.ts:173`, `apps/web/src/components/usage/alerts/quotaAlertNotifications.ts:28-85`), server (`apps/server/src/usage/FullResetReminders.ts:199-270`), and relay (`infra/relay/src/agentActivity/RelayNotices.ts:67-70,159-169`) dedupe on reminder keys/IDs rather than body text. Existing tests do not match the old lowercase desktop prefix.
- Checked the new test (`packages/shared/src/fullResetReminders.test.ts:105-110`): strict `.toBe("It expires ...")` fails against pre-fix `"it expires ..."`. Ran `./node_modules/.bin/vp test run --config vite.config.ts packages/shared/src/fullResetReminders.test.ts` on checked-out `ff40fa2499009f366804f3daa59549806d75e6a2`: 10/10 passed.

## Not checked
- Increment 2099 `spec.md` was not present under `.specweave/increments/` in this worktree or `/srv/work/github/specweave-umb`, so only the AC-03 criterion given in the request was verified.
- Did not run `apps/web/src/components/usage/alerts/resetExpiry.test.tsx`, `apps/server/src/usage/FullResetReminders.test.ts`, full suites, typecheck, or lint.
- Did not check out `32524f0cb` to execute the new test against the pre-fix code (verified by reading the base diff).
- Did not test live desktop or phone notifications.

Nits: `options?.label` is not trimmed at `packages/shared/src/fullResetReminders.ts:142` (whitespace-only label would emit `"   : it expires ..."`, unchanged from before and unreachable by current callers); the new test at `packages/shared/src/fullResetReminders.test.ts:105-110` does not also cover `label: ""` or omitted `options`.
