<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=standard repo=repositories/anton-abyzov/specwithcode base=03d9d4e46ea9b911b732a841ae75a0453ac74fc4 head=8d402c936d331c6febdc3185793489ebad6d8f3b at=2026-12-18T03:07:51.230Z -->
# Review: 1925 Jarvis requested speed and spoken app recognition (round 3)
Verdict: ship · risk: low · 3 files · 0 findings
Reviewer context: new session (Gemini 4 Neon on Antigravity, reviewing GPT-6.3-Astra delta `8f4f3f4b61f4666807f5c92c56c657535cda394e..8d402c936d331c6febdc3185793489ebad6d8f3b`, PR 1782, base `03d9d4e46ea9b911b732a841ae75a0453ac74fc4`)

## Prior round 2 findings (all closed)

- Finding 1 (`apps/desktop/src/liveAgent/liveAgentLoop.ts:2039-2042,3107`): Fixed. Guide watch in `#begin` now captures the initial preview with `this.#observe(task, gen, "persi")` before calling `this.#run(task, gen, preview)`, yielding Persi when frontmost while keeping follow-up polls at `liveAgentLoop.ts:3107` unyielded (`this.#observe(task, gen)`). Verified in `apps/desktop/src/liveAgent/liveAgent.test.ts:7459-7480` asserting `yield` sequence `["persi"]` on sample 1 and `["persi", undefined]` on sample 2.
- Finding 2 (`apps/desktop/src/liveAgent/liveAgentLoop.ts:2925,2930-2935,3110`): Fixed. Guide watch now rejects `obs.focusOnOtherDisplay` before sending any frame to `server.turn`, speaks `"Keep the same Photo Booth window in front on the shared display."` and finishes `"asked"`, and includes `next.focusOnOtherDisplay` in the poll loop at `liveAgentLoop.ts:3110` so a secondary-display switch stops even if shared-display pixels match. Verified in `apps/desktop/src/liveAgent/liveAgent.test.ts:7459-7480` for both sample 1 (`0` turns) and sample 2 (`1` turn).
- Finding 3 (`apps/desktop/src/liveAgent/liveRequests.ts:1-6,9-24,47-55`): Fixed. Shared `instruction(text)` rejects `?`, `\r`, `\n`, and `\b(?:dont|don['’]t|never|not|without|stop|cancel)\b` on raw text before stripping spoken wake words and fillers via `withoutFillers(text).text`, and is used consistently across `parallelRequest`, `pendingWatch`, and `watchPhotoBooth`. Verified directly across 17 edge cases (wake words `Hey Jarvis` / `Hey Persi` / `Okay, can you`, quotes, `?`, `dont` / `don't` / `don’t`, `stop`) and in `apps/desktop/src/liveAgent/liveAgent.test.ts:7481-7497`.

## Verification

- Delta reviewed: `git diff 8f4f3f4b61f4666807f5c92c56c657535cda394e..8d402c936d331c6febdc3185793489ebad6d8f3b` (3 files, 60 insertions, 10 deletions; no regressions found).
- Ancestry confirmed: PR base `03d9d4e46ea9b911b732a841ae75a0453ac74fc4` is an ancestor of `8d402c936d331c6febdc3185793489ebad6d8f3b`.
- Focused test run (isolated `HOME=/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-17-review-1925-r3/home`): `packages/shared/src/liveAgent/openApps.test.ts`, `apps/desktop/src/liveAgent/liveAgentOpen.test.ts`, `apps/desktop/src/liveAgent/liveAgent.test.ts`, `apps/server/src/liveAgent/liveAgent.test.ts` — `4 passed (4)`, `672 passed (672)` in 23.78s.
