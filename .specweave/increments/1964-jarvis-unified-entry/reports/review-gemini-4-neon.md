<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=antigravity depth=deep repo=repositories/anton-abyzov/specwithcode base=c10b83a736f289644da5a1d214b99d12507f291e head=4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1 at=2026-12-29T00:05:44.172Z -->
---
title: "Review 1964 closure review"
thread: "thread:delegated-task:command%3Amcp%3A6c40ab58-6188-4500-8f59-f806b90a1ec2%3Adelegate-task%3Aeaeece7d-1964-closure-df24307-review-1"
threadTitle: "Review Jarvis unified entry closure"
increment: "1964-jarvis-unified-entry"
savedAt: "2026-12-29T00:04:46.347Z"
---

# Review: 1964 Unify Ask Persi into Persi Jarvis (closure review)
Verdict: ship · risk: low · 10 files · 4 findings (0 critical, 0 high, 1 medium, 3 low)
Reviewer context: new session (Gemini 4 Neon on Antigravity reviewing Claude Fable 5.2; umbrella `df24307c71bf9d8cf975dff860b00c31ac56d9c0` / PR #584, app `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1`)

## Closure decision

Increment `1964-jarvis-unified-entry` may be closed on this record. No critical or high findings survive against umbrella commit `df24307c71bf9d8cf975dff860b00c31ac56d9c0` and app `main` commit `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1`.

## Check of the 5 questions

### 1. Earlier 5 findings from `reports/post-verify-review.md`

1. **Finding 1 (High, Jarvis 2 Mac default):** Verified true in `packages/shared/src/jarvis2/protocol.ts:131-150` and `packages/shared/src/jarvis2/safetyAndCommands.ts:15-36,129-136`. PR `#2168` (`8f10b2a23f20561d6321277eb6d639deb802da0b`) merged on December 28, 2026 (`13:56:43 UTC`), after 1964's code PRs merged (`#1890` on December 19, `#1995` and `#2004` on December 24). Scoped out honestly in `.specweave/increments/1964-jarvis-unified-entry/spec.md:17` and tracked in `.specweave/increments/2100-jarvis2-local-answers/spec.md`.
2. **Finding 2 (High, carried speech prefix):** Verified fixed in `apps/desktop/src/liveAgent/liveAgentLoop.ts:3470-3473,3646,3715,3749-3751` (`settled` replaces `final` for `projectRequest`, `jarvisIntent`, `#jarvisAssistantIntent`, and `#bareFontIntent` when the carried source has not spoken or drawn). Verified test at `apps/desktop/src/liveAgent/liveAgent.test.ts:5571-5597`. The remaining incomplete-prefix boundary (`"how do I make the"`) is inherent because the fragment is not yet recognizable as local, and the merged prose in `reports/review-answers.md:30` has one minor stale sentence (low finding below).
3. **Finding 3 (Medium, bare `"make it bigger"` focus check):** Verified fixed in `apps/desktop/src/liveAgent/liveAgentLoop.ts:2920-2941,2960,3015,3749-3760,8504`. Partial speech parks via `#isLocalJarvisRequest` (`parseJarvisAssistantIntent`), settled final words check `readWindowContext()` for `ctx?.focused === true` with stale-generation guard at line `3755`, unfocused bare requests still fall through to desktop window resize, and `#openAsk` keeps `#answersOnThisMac`. Verified tests at `apps/desktop/src/liveAgent/liveAgent.test.ts:1081-1092,1133-1155`.
4. **Finding 4 (Medium, headless dialog captures):** Confirmed absent from the repository; five captures on `m3` (`/Users/antonabyzov/.specwithcode/m3/evidence/1964-dialog-2026-12-28/`) cannot be inspected from `linux-mini` (`unknown`). Does not block closure (see section 3 below).
5. **Finding 5 (Low, parser details):** Two of three verified fixed in `apps/desktop/src/liveAgent/jarvisPreferences.ts:32,35` (`"Persi"` prefix and mixed closing punctuation containing `?`), tested at `apps/desktop/src/liveAgent/liveAgent.test.ts:1157-1165`. The third answer in `reports/review-answers.md:50` contains a false claim about the web dialog (low finding below).

### 2. Is moving Jarvis 2 out of scope to increment 2100 honest?

Yes. 1964's original scope (`spec.md:13`), approach (`spec.md:33`), and tasks (`spec.md:62-63,68-69`) named only the classic Persi Jarvis files (`apps/desktop/src/liveAgent/` and `DesktopWindow.ts`) plus the web modal (`ProjectAgent.tsx`). All five tasks shipped on December 19 and December 24, 2026, before PR `#2168` made Jarvis 2 the macOS default on December 28, 2026. Adding the explicit `Out:` note at `spec.md:17` and planning increment `2100-jarvis2-local-answers` (7 ACs, 5 tasks, including the zoom conflict, new `setPersiFontSize` safety class, pre-session typed routing without consent/helper, and a fresh-profile Mac check) is an honest scope boundary, not a hidden unmet criterion. Note that the owner's December 28 go-ahead is asserted in commit `b953fced1` and `spec.md:17`; independent verification outside git/gh is unknown.

### 3. Do missing headless dialog images block closure?

No. No acceptance criterion (`spec.md:22-27`) and no task (`spec.md:56-69`) requires screenshot images inside the repository. `spec.md:14` (Scope In) mentions headless browser verification with saved screenshot evidence, and `spec.md:34` (Approach 4) explicitly specifies `headless browser verification of the unified modal saved outside the repo`. Rendered-modal behavior for AC-01 through AC-05 is directly proven by `apps/web/src/components/studio/ProjectAgent.test.tsx`, which passed in full CI run `52411416248` on `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1`.

### 4. Reader-verifiable evidence per AC and task

| Item | Openable evidence in `df24307c7`, `gh`, and `4d1c746ea` |
| --- | --- |
| AC-01 | `ProjectAgent.tsx:128-159,739-752,853-920`, `ProjectAgent.logic.ts:21-33`, `ProjectWorkspaceSurface.tsx:415,2570-2635`, `ProjectAgent.test.tsx:637-655,788-807`, Persi PR `#1890` (`c8896dd6`), CI run `52411416248`. |
| AC-02 | `jarvisAssistant.ts:116-122,324-373`, `ProjectAgent.tsx:230-247,312-322,509-520`, `liveAgentIpc.ts:382,390-408`, `jarvisPreferences.ts:192-210`, `jarvisAssistant.test.ts:18-27,175-192`, `ProjectAgent.test.tsx:637-655`, `liveAgent.test.ts:981-1042,1167-1195`, CI run `52411416248`. |
| AC-03 | `jarvisAssistant.ts:9,125-145,375-401`, `ProjectAgent.tsx:323-328`, `jarvisPreferences.ts:212-222`, `jarvisAssistant.test.ts:29-49,193-198`, `ProjectAgent.test.tsx:657-666`, `liveAgent.test.ts:1043-1050,5571-5597`, CI run `52411416248`. |
| AC-04 | `jarvisAssistant.ts:62-98,147-236,248-309,403-466`, `ProjectAgent.tsx:351-390`, `liveAgentIpc.ts:409-474`, `DesktopWindow.ts:1833-1865`, `jarvisPreferences.ts:260-290`, `liveAgentLoop.ts:3749-3825`, `jarvisAssistant.test.ts:51-173,200-210`, `ProjectAgent.test.tsx:668-717,744-786`, `liveAgent.test.ts:1051-1155`, PRs `#1890`, `#1995`, `#2198`, CI run `52411416248`. |
| AC-05 | `ProjectAgent.tsx:522,525-693,913-920`, `ProjectAgent.logic.ts:51-104`, `ProjectAgent.test.tsx:618-636,726-742`, PR `#1890`, CI run `52411416248`. |
| AC-06 | `liveAgentLoop.ts:2664,2920-2926,2960,3015,3470-3473,3646,3710,3715,3744,3749-3760,3821`, `jarvisPreferences.ts:26-71,78-128,172-290`, `liveAgent.test.ts:784-850,981-1195,5571-5597`, PRs `#1890`, `#2004`, `#2198`, CI run `52411416248`. |
| T-01..T-05 | All 5 tasks map to merged PRs `#1890` (`c8896dd6`), `#1995` (`a3ea0931`), `#2004` (`c259f011`), and `#2198` (`4d1c746ea`), with all listed files present and covered by green CI run `52411416248`. Historical report paths named in `ledger.jsonl:2-4,12-16` were never tracked in git. |

### 5. `reports/verify.json` and CI proofs

`reports/verify.json` passed (`ok: true`, `strictClose.errors: []`, `acs: 6/6`, `tasks: 5/5`, `ranAt: 2026-12-28T23:55:23.443Z`) on umbrella commit `950f470c5` (only `reports/review-answers.md` changed in `df24307c7`) and app commit `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1`.

Independently confirmed via `gh`:
- `gh run view 52411416248 --repo anton-abyzov/persi`: exists and passed (`main Checks`, including `PR Gate` job `162127269568`, `packages 1/3..3/3`, `web 1/8..8/8`, `server 1..12`, `typecheck`, `fleet 1/3..3/3`, `first run`, security checks).
- `gh api repos/anton-abyzov/persi/commits/4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1/check-runs?per_page=100`: `head_sha` matches `4d1c746ea0441c6e4a26de96eacb5d24b2bd02b1`, `44` passed, `18` skipped, `0` failed, `0` pending, `PR Gate` ID `162127269568` `conclusion: "success"`.
- `gh api repos/anton-abyzov/persi/commits/74a57e1c8b323f58eeb616823083b9832d6ae5b2/check-runs?per_page=100`: `16` passed, `16` skipped, `0` failed (matches `review-answers.md:63`).

## Findings

## [medium] .specweave/increments/1964-jarvis-unified-entry/reports/review-answers.md:65 external dialog captures and historical ledger report links are not inspectable from this commit

The five headless dialog captures on `m3` (`/Users/antonabyzov/.specwithcode/m3/evidence/1964-dialog-2026-12-28/`) are not in git and cannot be verified from `linux-mini` (`unknown`). Likewise, historical report filenames cited in `.specweave/increments/1964-jarvis-unified-entry/ledger.jsonl:2-4,12-16` (`reports/reviews/review-gemini-4-neon-1..3.md`, `reports/pr-1995-verification.md`, `reports/pr-2004-verification.md`) were never committed. Neither blocks closure because no AC (`spec.md:22-27`) or task (`spec.md:56-69`) requires in-repo screenshots, `spec.md:34` explicitly calls for headless screenshots saved outside the repo, and green CI run `52411416248` proves all suites on `4d1c746ea`.

How to settle: non-blocking; optionally transfer the `m3` captures into shared evidence storage once the machine link recovers, or note in closure that rendered-modal Vitest tests in CI carry the web proof.

## [low] .specweave/increments/1964-jarvis-unified-entry/reports/review-answers.md:50 false claim that the web dialog gives window info for "Where am I"

Line 50 states: `The web dialog has no location answer and gives the window.` In `apps/web/src/components/studio/ProjectAgent.tsx:404-484,509`, `projectRequest(trimmed)` runs before `parseJarvisAssistantIntent(trimmed)`, matches `"Where am I"` as `{ kind: "place", use: "current" }` (`packages/shared/src/liveAgent/jarvisProject.ts:20-25`), handles `route.kind === "place"` via `lookupFact`, and returns early even when `jarvisScope` is missing or disabled (`ProjectAgent.tsx:423-427`, tested in `ProjectAgent.test.tsx:607-617`). `"Where am I"` never reaches `window_info` in the web dialog either.

How to settle: amend `reports/review-answers.md:50` to state that both desktop and web route `"Where am I?"` through `projectRequest` first, while `"what is this window?"` and other window/version queries answer with window info on both surfaces.

## [low] .specweave/increments/1964-jarvis-unified-entry/reports/review-answers.md:30 stale description of partial-speech joined-prefix parking

Line 30 states that a plan on partial speech is parked when partial words joined with the sentence they finish are a local request. That explicit joined-prefix check was removed as dead code in PR `#2198` commit `74a57e1c8` because `apps/desktop/src/liveAgent/liveAgentLoop.ts:2954` (`task && !task.finished && !task.speculative`) already parks all partial speech while any joinable task is active. Runtime behavior is correct; only the report wording predates `74a57e1c8`.

How to settle: update `reports/review-answers.md:30` if editing the report before closure.

## [low] apps/desktop/src/liveAgent/liveAgentLoop.ts:3470-3473 multi-hop carry resets output flags and four regression tests remain open

Confirmed carried over from PR `#2198` round 2 (`reports/2026-12-28-review-1964-pr-2198-round-d53b49-2cc7f5.md`): a 3-part carried utterance resets `drew: false` and `said: []` at `liveAgentLoop.ts:3516-3517`, and four narrow regression unit tests in `liveAgent.test.ts:1133-1165` remain unwritten. Already recorded as non-blocking follow-ups in `reports/review-answers.md:63`.

How to settle: track as a small follow-up (`priorOutput` boolean on `Task` + the four unit tests).

Nits: `verify.json` labels the CI proof repo as `anton-abyzov/specwithcode` (local folder name) while linking to `anton-abyzov/persi`.
