<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=openai depth=deep repo=. base=95f16d754b9c0d1a4d9bb7f710e4d33a32f3b278 head=9981dd57b9b3cfeca5f0b6b265acbc8eef553348 at=2026-12-29T15:12:43.735Z -->
# Review: 2112 AnyModel.dev
Verdict: ship · risk: low · 43 files · 4 findings (0 critical, 0 high, 2 medium, 2 low)
Reviewer context: new session

- **Reviewed commit**: `9981dd57b9b3cfeca5f0b6b265acbc8eef553348` (branch `anymodel-dev-workbench`, base `95f16d754b9c0d1a4d9bb7f710e4d33a32f3b278`)
- **Model**: `gemini-4-neon` (cross-family Google review of OpenAI-authored increment)
- **Scope**: `/Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/anymodel-dev-workbench/.specweave/increments/2112-anymodel-dev-comparison-app/spec.md`, `reports/strategy.md`, `reports/preview.md`, `reports/verify.md`, `apps/anymodel-dev/`, umbrella doc updates (`AGENTS.md`, `README.md`, `CHANGELOG.md`), private strategy draft `/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-29-anymodel-dev/research-draft.md`, and headless evidence under `/Users/antonabyzov/.specwithcode/m4/evidence/anymodel-dev/`.

## Summary of verification and AC coverage

Verification at `9981dd57b9b3cfeca5f0b6b265acbc8eef553348` (`reports/verify.md`) is green across all suites: `fleet-project-sync.py` (13/13), `test_handoff_evidence.py` (46/46), `timing.py` (17/17), `apps/anymodel-dev` unit (8/8), Worker/D1 integration (7/7), headless Playwright E2E (15/15), and `proof:accessibility` (72 states across 320/390/768/1440 px, 0 axe WCAG 2.2 AA violations, 0 overflow, 0 clipped text, 0 console/page errors).

All seven acceptance criteria (AC-01 through AC-07) are satisfied within the stated local-preview boundary:
- **Auth, session & tenant isolation (AC-05)**: `worker/auth.mjs` and `worker/index.mjs` enforce PKCE S256, domain-separated `state`/`nonce`/login/session/CSRF hashes, single-use atomic D1 login consumption, `oauth4webapi` ID token claim and RS256 JWKS signature verification (`validateApplicationLevelSignature` verified against installed `oauth4webapi@3.8.9`), `email_verified === true`, `iat`/`exp`/`azp` checks, `__Host-` `HttpOnly` `Secure` `SameSite=Lax` cookies in production, duplicate-cookie rejection, `(iss, sub)` owner digest isolation, `Origin` + `X-AM-CSRF` checks, atomic 50-save D1 cap, cross-tab logout, account deletion, and fail-closed behavior when OAuth env bindings are absent.
- **Key handling & BYOK (AC-03)**: Direct browser `fetch` to OpenRouter (`credentials: 'omit'`, `referrerPolicy: 'no-referrer'`, `redirect: 'error'`), strict `^sk-or-v1-[a-f0-9]{64}$` key check, explicit billing confirmation with dated catalog rate caps (`provider.max_price` in USD/1M tokens + `request: 0` + `allow_fallbacks: false`), key cleared on submit/mode-switch/`pagehide`, `isSensitive()` checks on inputs/outputs/saves/exports/briefs, and CSP isolation between main pages (`connect-src 'self' https://openrouter.ai`) and `/engine/` worker (`wasm-unsafe-eval` + Hugging Face hosts only).
- **Local inference, blind grading, public SEO, legal & Persi handoff (AC-01, AC-02, AC-04, AC-06, AC-07)**: Two distinct pinned Transformers.js WASM models run sequentially after explicit download-size consent (proven in `device-proof.json`), with cancellation, partial-failure recovery, recorded instant trials, pasted answers, blind `crypto.getRandomValues` shuffling, reproducible benchmark pages, workload calculator arithmetic, canonical URLs, preview/query/API `noindex` boundaries, `/bench` -> `308 /benchmarks/` query-stripping redirect, Persi UTM attribution (`referral-proof.json`), accurate EasyChamp Inc. privacy/terms disclosures, and zero legacy product branding or live infrastructure changes.

## [medium] apps/anymodel-dev/client/hosted.mjs:56-57 paid responses truncated at `max_tokens: 512` are discarded

**Status**: Proven (code inspection and `apps/anymodel-dev/checks/core.test.mjs:158`).
In hosted OpenRouter mode (`client/hosted.mjs:32`), requests cap completions at `max_tokens: 512`, and line 56 rejects any response where `data.choices[0].finish_reason !== 'stop'`. When a user runs a non-trivial prompt or selects a reasoning-capable model from `models.hosted` (such as `qwen/qwen3-32b` or `openai/gpt-oss-20b` in `src/core.mjs:49-64`) and the provider returns HTTP 200 with valid text and `finish_reason: "length"`, the visitor is billed for all 512 tokens while `requestModel` throws `'The answer was cut short or filtered. Check usage before retrying.'` and `partial()` (`client/compare.mjs:203-212`) hides the returned text so it cannot be viewed, copied, or graded. By contrast, local mode (`client/inference.mjs:44`) caps at `128` tokens and still displays truncated outputs (as in `site/trials.json:60`).
**Fix**: Treat `finish_reason === 'length'` with non-empty `content` as a displayable answer marked with a visible truncation badge (while continuing to reject `content_filter`, `error`, and empty content), or surface the partial text in `partial()` with a Copy button.

## [medium] apps/anymodel-dev/worker/index.mjs:136 CSP `form-action` can block Google Workspace federated SSO redirects

**Status**: Plausible (cannot test live Google OAuth in local preview).
Sign-in uses `<form method="post" action="/auth/google">` (`client/account.mjs:253`), and `worker/index.mjs:136` sets `form-action 'self' https://accounts.google.com`. In Chromium, CSP `form-action` applies across the entire redirect chain initiated by a form submission. Personal Google accounts stay on `accounts.google.com`, but Google Workspace accounts using third-party SAML/OIDC SSO (e.g., Okta, Microsoft Entra ID) redirect from `accounts.google.com` to the organization's IdP origin, which Chromium blocks under `form-action 'self' https://accounts.google.com`.
**Fix**: Before live Google OAuth cutover, either switch sign-in initiation to a same-origin `fetch('/auth/google', { method: 'POST' })` returning `{ url }` followed by `location.assign(url)` (which also avoids relying on `Referrer-Policy: same-origin` for form-POST `Origin`), or test Workspace SSO sign-in on the approved staging preview.

## [low] apps/anymodel-dev/client/account.mjs:55-56 modal `<dialog>` close steals focus from `#result h1`

**Status**: Proven (headless Chromium probe against built `apps/anymodel-dev` at commit `9981dd57b9b3cfeca5f0b6b265acbc8eef553348`).
In `client/compare.mjs:316-318` (local) and `331-334` (hosted), the `confirmStep` callback invokes `void run(...)`, which synchronously calls `showResult(...)` (`client/result.mjs:12-21`) to hide `#compose`, reveal `#result`, and call `h.focus({ preventScroll: true })`. Immediately afterward, `confirmStep` (`client/account.mjs:56`) calls `dialog.close()`. Closing the modal `<dialog>` attempts to return focus to the previously focused trigger (`#run` inside the now-hidden `#compose`), causing `document.activeElement` to fall back to `<body>` instead of `<h1>Comparing two models</h1>`.
**Fix**: Close `dialog` before invoking `showResult()` (or pass an option to close the dialog before running fire-and-forget callbacks).

## [low] apps/anymodel-dev/client/result.mjs:122-125 dismissing save dialog with `Escape` mid-POST skips confirmation toast

**Status**: Proven (headless Chromium probe against built `apps/anymodel-dev` at commit `9981dd57b9b3cfeca5f0b6b265acbc8eef553348`).
If a signed-in user clicks `Save privately`, presses `Escape` while `POST /api/records` is in-flight, and clicks `Run again` (`#edit`, which runs `by('result').replaceChildren()` in `client/compare.mjs:157`), the save succeeds in D1, then `done()` (`client/result.mjs:122-125`) dereferences `by('save').textContent = 'Saved'` on `null`. The resulting `TypeError` aborts `account.mjs:139-141` before `notify('Saved to your account.')` runs and is silently swallowed in `confirmStep`'s `catch` (`btn.isConnected` is false).
**Fix**: Guard `const save = by('save'); if (save) { save.textContent = 'Saved'; save.disabled = true }` in `client/result.mjs:122-125`, or move `notify('Saved to your account.')` before `done()`.

## What could not be tested

- Live Google OAuth client registration, real consent screen, real Workspace/SAML SSO redirects, and live `https://anymodel.dev` HTTPS cookie/TLS/WAF/rate-limit behavior (explicitly out of scope for the local preview pending owner activation).
- Live paid OpenRouter completions against real upstream providers (explicitly out of scope; zero spend / no API key used; protocol and preflight verified via intercepted browser responses and `provider-protocols.json`).
- Real mobile hardware / Safari iOS / VoiceOver / TalkBack manual assistive-tech testing (automated proof ran headless Chromium on macOS across simulated viewports).

Nits: `worker/index.mjs:54-55` returns 409 instead of 401 if a session expires mid-`POST /api/records`; `client/account.mjs:292-294` does not refresh a guest tab on `focus` after sign-in in another tab; `site/ui.mjs:100` toggles `[hidden]` on `#notice` at the same tick as text updates; `AGENTS.md:29` and `README.md:7` omit `ONNXRUNTIME_NODE_INSTALL=skip` noted in `apps/anymodel-dev/README.md:10`; `bin/build.mjs:108-116` emits `<link rel="canonical" href="https://anymodel.dev/404/">` on `404.html`.
