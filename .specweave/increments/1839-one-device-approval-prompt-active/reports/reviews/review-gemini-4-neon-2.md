<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=standard repo=repositories/anton-abyzov/specwithcode base=b36f8aa5e70ef22bf9b28ef89f79cf0bd610f4d1 head=e57999208fb9765b27c323038cff9a4f1d5df775 at=2026-12-12T20:53:55.528Z -->
# Review: 1835 One device approval prompt in the active app
Verdict: ship · risk: low · 19 files · 0 findings (0 critical, 0 high, 0 medium, 0 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing GPT-6.3-Astra on Codex)

Reviewed repository `repositories/anton-abyzov/specwithcode`, branch `active-device-prompt`, PR #1621, commit `e57999208fb9765b27c323038cff9a4f1d5df775` (`e57999208`), delta `6629fddac..e57999208` (19 files in delta; 21 files total on branch).

## Scope and verification

- Diff remains strictly web presentation and i18n copy (`approvalPresentation.ts`, `ConnectDeviceHosts.tsx`, `ConnectDeviceViews.tsx`, `ConnectDeviceHosts.test.tsx`, `MachinesSettings.tsx`, plus 16 locale phrase files across `de`, `es`, `fr`, `ja`, `ko`, `pt`, `ru`, `zh`). No auth, consent, trust, Later storage, waiting card, or thread alert logic was modified.
- Post-verification evidence in `reports/verify.md` is green on December 12, 2026 across all 5 configured checks, including green GitHub CI on `e57999208fb9` and 6 server shards with 0 failures.
- Re-verified focused synthetic tests under isolated `HOME` (`ConnectDeviceHosts.test.tsx`, `ConnectDeviceViews.test.tsx`, `i18n.test.ts`): 3 files, 432 tests passed in 5.11s.

## Delta verification (`6629fddac..e57999208`)

- Resolved medium finding (`apps/web/src/components/devices/approvalPresentation.ts:24-42`): `useApprovalSlot` now tracks slot ownership with a module-level `owner: symbol | null` and per-hook `token` symbol, tying release cleanup to `[open, token]` while keeping ownership across non-null `key` changes. The active dialog and `useOneAtATime()` action serialization stay mounted when the active host's pending set changes, while `CodeForm` still resets typed input via its request-set `key` (`ConnectDeviceViews.tsx:387-388`). Cleanup releases `owner` on close or unmount and is safe under React StrictMode. Covered by the regression test at `apps/web/src/components/devices/ConnectDeviceHosts.test.tsx:636-652` asserting DOM element identity and stable host ownership across simultaneous list updates.
- Resolved low finding (`apps/web/src/components/devices/ConnectDeviceHosts.tsx:319,328-332`): `expiryTick` state is included in the expiry timer `useEffect` dependencies (`[earliest, expiryTick]`), so an early wakeup re-arms the timer until `Date.now() >= earliest` filters the expired request.
- Resolved test mock nit (`apps/web/src/components/devices/ConnectDeviceHosts.test.tsx:153-155,439,630`): `connectDevices.later` mock records the target `environmentId` and tests assert `later env-m4 request-a` directly.
- Translations (`39f229863`, `apps/web/src/i18n/phrases/*.ts` and `apps/web/src/i18n/phrases/allowedDevices/*.ts`): all five new approval prompts are translated across all eight locales with matching `{device}` and `{machine}` placeholders, and both retired keys are removed from all eight base catalogs.

## Acceptance criteria

- AC-01: Met. Only the selected visible, focused notification-owner client interrupts for a current, approvable list; failed, expired, and superseded lists are cleared or ignored.
- AC-02: Met. Concurrent hosts never stack dialogs or share typed input; active dialog stays mounted across list updates while input resets; other requests remain available under `Settings > Machines > Across machines`; `Later` targets only the displayed host.

Nits: `ConnectDeviceHosts.tsx:278-284,305` treats `usePrimaryEnvironmentId()` as `"local"` even for a non-loopback primary when `read.status === "unknown"`; `ConnectDeviceHosts.tsx:536-549` has no expiry timer between 4-second polls in `RemoteWaitingList` and renders bare waiting blocks without a card frame under `Across machines`.
