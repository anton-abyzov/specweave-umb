# Persi Jarvis setup shows one access readiness and a summary built from the selections

## Problem

Anton ran Persi Jarvis setup in Persi 1.3.0 on another Mac on December 17, 2026. The access step showed Act, See and Hear as allowed. The last page, "Ready when you are", then showed "Persi Jarvis needs access on this Mac before it can start." with an **Allow access** button and a disabled **Agree and start**. He also asked for the summary to be shorter and to follow the chosen model instead of always reading like the OpenAI setup.

Why the two pages disagree (`apps/web/src/components/settings/HandsWelcome.tsx` on main `00e4faebeb`):

- The access step and the last page read the same `report` state, but the last page never reads macOS again. It warns on `!report?.ready`, which is also true when there is no reading at all.
- `refresh()` replaces the reading with `null` whenever a read fails (`busy` or `unavailable` from the desktop: another window's voice practice, a helper still exiting, a held Live Control gate, a locked screen). The voice step re-reads on every window focus, so one failed read there empties the reading; `go("review")` then clears the error text, and the last page shows only "needs access".
- A second path: a later read can report the stop keys (Input Monitoring) as needed while Act, See and Hear stay allowed. The last page had no way to name it.
- A voice practice report, built for another mode, was written over the reading that gates Start.
- Consent not yet given is not mixed into this warning in code, but the page gave no way to tell "still checking", "could not check" and "macOS turned it off" apart.

The summary: "What leaves this Mac" ends with "only the text is sent" for a setup that sends nothing; a model on this Mac with a cloud safety check says requests "stay on your server" and that the check "gets your request" in the same row; Cost says "Free" and hides the spending limit while a paid check runs; a hosted OpenRouter model with Jev on OpenRouter names the same company twice.

## Scope

In: the last page of setup (readiness line, Start button, summary rows), the permission reading shared by the access, voice, sample and last pages, a voice row, unit tests, the headless fixture, the user guide's matching sentences.

Out: the "Choose a model" step (increment for model routes), the welcome voice check (1913), the shortcut step (1912), the Settings page, the native helper, the server's recipient names and consent text, any new permission.

## Acceptance Criteria

- [ ] AC-01: One function (`setupReadiness`) decides readiness for the access step and the last page from one reading. The last page shows no warning and no "Allow access" when everything needed is allowed.
- [ ] AC-02: The reading is taken again when the last page opens (from the voice step, from a model change, from voice options) and when the window regains focus on it. A read that fails keeps the earlier reading, marked unconfirmed, and never turns it into "needs access".
- [ ] AC-03: The last page tells these apart: checking; could not check (with Check again); consent not given (no warning, the button says Agree and start); something missing. A missing item is named (Act, See, Stop keys, with the list name this Mac's System Settings uses) with its own action: Open System Settings, Quit and reopen, or a note that the administrator blocks it.
- [ ] AC-04: Start reads macOS again before it starts; a revoked permission stops the start and names the item. A voice practice report changes only Microphone and Speech Recognition in the reading.
- [ ] AC-05: Model, Safety check, What leaves this Mac, Cost and Voice come from one function over the saved selections: OpenAI key, ChatGPT plan, OpenRouter, Ollama, another server (on this Mac or hosted), each with OpenAI Decisions, Jev, Same model or Built-in rules only, and spoken replies on or off.
- [ ] AC-06: A setup where model and check run on this Mac says nothing leaves this Mac. A model on this Mac with a cloud check names only the check's company and says it gets the request and each step as text, never a screen picture. OpenAI is never named unless OpenAI receives something. No company is named twice. No text implies Persi sells or resells usage.
- [ ] AC-07: Cost names who bills the model and the check, and shows the spending limit whenever anything is billed per use.
- [ ] AC-08: "What leaves this Mac" is at most 2 sentences and under 200 characters for every combination (today: 3 sentences, about 290 characters).

## Verification

Unit tests cover all grants, partial grants, revocation, pending and failed reads, and every model and safety route above. The headless fixture saves a screenshot of each state outside the repository. T-04 verifies AC-01 through AC-08 and records the proof limits for real macOS grants.

## Approach

- `apps/web/src/components/settings/askPersiReadiness.ts` (new, pure): `setupReadiness({ report, check, status, consent })` over `accessSummary`; `mergeVoiceGrants`.
- `apps/web/src/components/settings/askPersiSummary.ts` (new, pure): `liveAgentRoute(config)` from the shared route module agreed with the model routes worker; `setupSummary(input, tx)` returns the row texts.
- `apps/web/src/components/settings/AskPersiReadinessNote.tsx` (new): the line under the summary.
- `HandsWelcome.tsx`: `refresh()` keeps the last reading; `openReview()` reads inside the transition; the focus recheck also runs on the last page and is queued when another task holds the lock; `launch()` reads before start; rows call `setupSummary`. Edits stay in the ranges agreed with PR 1753 (merged) and the model routes worker.
- Rejected: caching readiness in the desktop (a second source); enabling Start on an unconfirmed reading without a fresh read (a revoke would get through to a refusal with no reason); writing cloud speech-to-text copy (no such path exists: recognition requires on-device, and live replies use the Mac voice only).
- Risk: other workers edit the same file; ranges are agreed and the branch is rebased before merge.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 `LIVE_AGENT_CONSENT_VERSION` stays 3: the data sent and who gets it are unchanged, only the wording.
- D-02 Consent still uses the server's `status.recipients`; display uses product names (OpenRouter, Ollama) and falls back to the host.
- D-03 Hear stays optional: a missing microphone never blocks Start.
- D-04 No cloud speech-to-text branch: none exists. The voice row has two variants, replies shown or spoken with the Mac voice.
### Open
- none

## Tasks

### T-01 Readiness logic and its line
- AC: AC-01, AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiReadiness.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiReadiness.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/AskPersiReadinessNote.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/askPersiReadiness.test.ts

### T-02 Summary logic
- AC: AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/askPersiSummary.test.ts

### T-03 Setup window uses both
- AC: AC-01, AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/HandsWelcome.test.tsx

### T-04 Headless fixture, guide and evidence
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/main.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/hands-welcome/verify.mjs, repositories/anton-abyzov/specwithcode/docs/user/computer-use.md | Test: node apps/web/tests/hands-welcome/verify.mjs <site> <evidence>

### T-05 Share route names and billing facts with the model picker
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/liveAgent/modelRoutes.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/askPersiSummary.test.ts

The owner of 1916 requested that 1914 land the route-only section from its branch first. Use one shared implementation. Local means the first hop. A server on this Mac can forward data.

### T-06 Keep access failures and spending information accurate during edits
- AC: AC-02, AC-03, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/askPersiSummary.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/HandsWelcome.test.tsx | Test: node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/askPersiSummary.test.ts apps/web/src/components/settings/HandsWelcome.test.tsx

Keep a single error for a failed check on return to review. Preserve limit validation while refreshing. Show pending Jev billing and a limit even for a plan or a local model. Handle an empty server address.
