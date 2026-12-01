# Usage ring in thread and coordinator composers for every provider, reading the account's limit from any machine

## Problem

On November 30, 2026 the owner saw no usage ring beside GPT-6.2-Sol in a Codex thread composer on M5, while Claude Code threads show one. The coordinator composer has the same gap. The Usage page on the same screen shows the ChatGPT account at "Weekly is 63% used" with its reset credits.

Cause, from the code and the live fleet:

- M5's managed Codex reports account fingerprint `sha256:319e5f66…`, the same as the four peers; the fingerprint hashes `codex:<email>`, so the chip's account key matches theirs.
- M5 runs managed Codex ("Sign in with ChatGPT" inside SpecWithCode). `apps/server/src/provider/Drivers/CodexManagedProvider.ts` publishes `usageLimits: { windows: [], unavailable: { reason: "unsupported" } }`. Its app-server does emit `account/rateLimits/updated`, but the managed events in M5's provider logs (November 30) carry `primary: null, secondary: null`, and `applyUsageLimitsUpdate` keeps an `unsupported` snapshot anyway. So M5 has no local reading.
- m4, m1, m3 and win run native Codex (CLI sign-in) on the same ChatGPT account (same account fingerprint) and report 67 to 68% weekly used.
- The Usage page (`collectLimitAccounts` in `packages/shared/src/usageLimits.ts`) merges every connected machine's readings by account (`codex:<email>`), so it knows the limit.
- The composer chip (`useModelPickerUsage` → `modelAvailability` in `apps/web/src/studio/modelAvailability.ts`) reads only the snapshot of its own instance on its own machine. `unsupported` with no windows becomes `unreported`, and `meterParts` in `apps/web/src/components/chat/ModelUsage.tsx` draws nothing for `unreported`. Thread and coordinator composers share `ProviderModelPicker`, so both show nothing.
- The same "nothing" applies to every provider that reports no usage here: Muse, Gemini (ACP), and Copilot when its GitHub CLI reading is missing on this machine.

## Scope

In: the composer model chip (thread and coordinator) uses the same account's reading from another connected machine or a usage hub when its own instance has none; a muted dashed ring with "Usage unknown" when no reading exists; tests.

Out: reading ChatGPT usage with the managed token (needs an owner switch, 1401 D-01); server-side fallback routing on peer readings; changes to the Usage page.

## Acceptance Criteria

- [x] AC-01: When the chip's own instance has no usable reading (unreported, or unknown other than not signed in) and another connected machine or hub reports the same account (same driver and email, or same credential fingerprint; ACP agents also the same registry agent), the chip shows that reading's ring, and the tooltip names the machine it was read on.
- [x] AC-02: A peer reading follows the same freshness rules as a local one: an old peer read shows as old (dashed), and a spent limit read elsewhere warns the same way.
- [x] AC-03: A reading from a different account, a different ACP agent with the same email, or an instance that is not signed in is never used.
- [x] AC-04: When no reader knows the account, the chip shows a muted dashed ring and the words "Usage unknown" instead of nothing; billed-per-token sign-ins keep their tag.
- [x] AC-05: The coordinator composer gets the same result, since it uses the same picker.

## Approach

1. `apps/web/src/studio/sharedAccountReading.ts` (new): pure `sharedAccountReading(provider, accounts)` that picks the matching `LimitAccount` from `collectLimitAccounts`, and `withSharedReading(own, provider, shared, read)` that returns the peer state stamped with `readOn` only when the own state is unusable.
2. `apps/web/src/studio/modelAvailability.ts`: optional `readOn` on room, exhausted, denied and stale; `availabilityText` says "Read on m4, signed in to the same account." `unreported` reads "Usage unknown".
3. `apps/web/src/components/chat/ModelUsage.tsx`: `useModelPickerUsage` reads the presentations atom, builds accounts once, and folds the shared reading into `readState`. `meterParts` draws a muted dashed ring for `unreported`.
4. The usage popover behind the ring draws the borrowed reading's bars and says where it was read. A peer limit that reset since its read leaves the unknown ring, since this machine can't read it again.
5. A limit read on another machine names no "next on" model, because the host's fallback hasn't seen that reading.
6. Rechecks still use the local state only, so a stale peer read never makes this machine re-probe its own instance in a loop.

Rejected: reading `chatgpt.com/backend-api/wham/usage` with the managed token (owner switch not given); a server-side merge (the client already holds every machine's snapshot, and the Usage page merges there too).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 A peer reading fills the chip only when the local instance has no usable reading; a local reading, even an old one, wins (reversible).
- D-02 ACP registry agents match only when the registry icon (agent) is the same as well as the email, so Gemini never borrows Copilot's reading.
### Open
- none

## Tasks

### T-01 Shared account reading and muted unknown ring
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/studio/sharedAccountReading.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/sharedAccountReading.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/modelAvailability.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/modelAvailability.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelUsage.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelUsage.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderModelPicker.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ProviderModelPicker.sharedUsage.test.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node_modules/.bin/vp test run --project unit src/studio/sharedAccountReading.test.ts src/studio/modelAvailability.test.ts src/components/chat/ModelUsage.test.tsx src/components/chat/ProviderModelPicker.sharedUsage.test.tsx
