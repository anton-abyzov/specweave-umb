# Model picker names each provider by its product, not its sign-in method

## Problem

On December 10, 2026 Anton searched "neon" in the model picker. The left column said "Antigravity", but the provider row under Gemini 4 Neon said "Agent Platform" with the same logo. The left column also showed two identical "GitHub Cop…" entries.

Cause (audit of `origin/main` at `6b19511c8`, run `wf_cf53a507-c0c`): `providerShortLabels` (`apps/web/src/components/chat/providerShortLabel.ts`) names a product with one instance by its `auth.label`, which for Antigravity is the sign-in method ("Google account", "Gemini Enterprise", "Gemini API key", "Agent Platform") and for Claude or Codex the plan ("Claude Max Subscription", "ChatGPT Pro 20x Subscription"). The left column (`ModelPickerProviderChips.tsx`) uses the instance's display name, truncated to about 85 px, so "GitHub Copilot" and "GitHub Copilot Enterprise" both read "GitHub Cop…". The same label feeds the picker's limits strip ("Agent Platform until 3 PM").

The audit found the same drift elsewhere: the usage banner says "ACP Registry · GitHub Copilot"; the thread chip names Gemini CLI "Gemini" and, with no instance entry, Antigravity "Gemini"; the project usage card says "Copilot", "Gemini" and "Muse"; Settings says "Signed in with Agent Platform." beside a method list that says "Agent Platform (Vertex AI)"; and an Antigravity account on an API key or Agent Platform still reads "Check Google sign-in" and "Sign in with Google to use Antigravity."

## Scope

In: one rule, applied in the picker (provider rows, left column, limits strip), Settings (Antigravity account line, check button, status text), the usage banner, the project usage card and the thread chip.

Out: the usage contract's missing Copilot and Gemini CLI series; "Claude Code" and "Copilot" as harness names on thread chips (documented on purpose in `shellModel.ts`); Gemini CLI's own "Vertex AI" method name; provider update toasts ("ACP Registry updated"), left for a follow-up.

## Acceptance Criteria

- [ ] AC-01: A picker provider row names the product ("Antigravity", "Gemini CLI", "Claude", "Codex") whatever its sign-in method or plan; two accounts of one product are told apart by what differs ("Copilot", "Copilot Enterprise"). The limits strip uses the same name.
- [ ] AC-02: The picker's left column tells two accounts of one product apart without truncating the difference ("Copilot", "Copilot Enterprise"); one account keeps its full name. The tooltip keeps the full name.
- [ ] AC-03: Settings names the Antigravity method the same way as its method list ("Signed in with Agent Platform (Vertex AI)."), and an Antigravity account on an API key or Agent Platform never says Google sign-in.
- [ ] AC-04: The usage banner names a registry agent by its product ("GitHub Copilot Enterprise", never "ACP Registry · …"); the project usage card says "GitHub Copilot", "Gemini CLI" and "Muse Code"; the thread chip names Gemini CLI "Gemini CLI" and Antigravity "Antigravity" even without its instance entry.
- [ ] AC-05: Headless before and after screenshots of the picker searching "neon" over Antigravity (Agent Platform), Gemini CLI and two Copilot accounts, saved in `reports/`.

## Approach

`providerShortLabels` drops the `auth.label` branch: one instance gets its display name without the parenthetical. The plan or method stays in the group header pill and the logo tooltip. `ModelPickerProviderChips` takes the short labels and shows them only for products with twins. `antigravityAuthLabel("agent-platform")` returns "Agent Platform (Vertex AI)", the method list's own words. `signInAccountName` names Google for Antigravity only for its two browser methods; `AntigravityProvider` words its status by method. `ComposerUsageLimits` uses `providerDisplayLabel`. `shellModel` splits the Antigravity hint from Gemini and names the Gemini CLI harness "Gemini CLI". Fixture `apps/web/tests/model-picker-names/` renders the real picker headless for the screenshots.

Rejected: renaming "Antigravity" to "Google Antigravity" everywhere (the logo already says Google, and the short name is used in 20 places); showing "Antigravity · Agent Platform" on each row (adds a second label to every row of every provider).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 A provider is named by its product everywhere; plan and sign-in method are secondary (tooltip, group pill, Settings). Reversible.
- D-02 Antigravity keeps the short name "Antigravity" (`PROVIDER_DISPLAY_NAMES`); "Google Antigravity" stays the runtime's own title.
### Open
- none

## Tasks

### T-01 Picker rows, left column and limits strip use product names
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/providerShortLabel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerProviderChips.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ModelPickerContent.tsx | Test: vp test run src/components/chat

### T-02 Settings names the Antigravity method consistently
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/provider/antigravityAuthSupport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AntigravityProvider.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/ProviderAuthenticationSection.tsx | Test: vp test run src/components/settings (web) and src/provider (server)

### T-03 Usage banner, project usage card and thread chip
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/chat/ComposerUsageLimits.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/studio/projectUsageModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/studio/shellModel.ts | Test: vp test run src/studio src/components/chat

### T-04 Before and after screenshots
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/model-picker-names/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/model-picker-names/verify.mjs, .specweave/increments/1761-provider-naming-consistency/reports/ | Test: node apps/web/tests/model-picker-names/verify.mjs <reports dir> after
