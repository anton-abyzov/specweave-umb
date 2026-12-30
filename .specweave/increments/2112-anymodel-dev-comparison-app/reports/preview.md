# AnyModel.dev local preview

The [comparison app](../../../../apps/anymodel-dev/README.md) is separate from the live website. It gives a visitor a prompt they can run, two replies they can grade, and a project brief they can copy. The original repository, npm warning, Vercel redirect and API retirement remain in place.

## Reproduce

Use Node 22.20. From the umbrella, run `ONNXRUNTIME_NODE_INSTALL=skip npm --prefix apps/anymodel-dev ci` and `npm --prefix apps/anymodel-dev run dev`. Open [the local site](http://127.0.0.1:8791/). The checked-in configuration has no production binding. The guest comparison, recorded examples, calculator and device history work without a login.

## Evidence on December 29, 2026

[PR #604](https://github.com/anton-abyzov/specweave-umb/pull/604) contains the preview. [Strict verification](verify.md) passed twice on `ef2d993380f39b7efabcc3d2d22a3770da37ffd0` in a clean copy. All seven criteria and four tasks passed without skips. The app passed 8 unit tests, 7 Worker integration tests and 18 headless browser tests. At 320, 390, 768 and 1440 CSS pixels, 18 states per width gave 72 checks with no automated axe violations, page errors, clipping or horizontal overflow. A keyboard-only test covered a long answer and saving.

The dependency audit reported no known vulnerabilities. The Wrangler dry run packaged 41 static files and a 17.41 KiB compressed Worker without uploading anything. The packaging run at `db62df27bda32617698f5ea2aea131046739496d` and both verification runs used the same app tree, `b9886dea0a8e48d257a1ea4caaf5d4b4edc261c8`.

| Scope | What ran | Limits |
|---|---|---|
| AC-01 | Public offer and price calculations, sitemap, third-party link sample, infrastructure inventory and previous attribution evidence | The [strategy](strategy.md) separates observations from hypothetical economics. The full source list and captures stay in the project report. |
| AC-02 | Three pinned models each ran four prompts. Two of twelve replies passed every strict check. A fresh two-model UI run also went from download consent to exported JSON. | The optional real-device run used the same inference implementation as the tested head. It took about 4.5 minutes cold on this connection. These small examples cannot rank general model quality. |
| AC-03 | Direct requests, price filters, key format, explicit consent, no cookie or proxy, cancellation, partial results, billing errors, redaction and no automatic retries | The browser used intercepted replies. A public OPTIONS request returned HTTP 204. No credential or paid inference was used. |
| AC-04 | Random order, tie, neither, pick, note, repeat, local save and delete, exported results and copied brief | Both local models gave a full sentence when asked for the city name alone. The recorded preference preserved that failure. |
| AC-05 | A disposable signing key exercised the production OpenID code with a simulated upstream response. Local D1 enforced state, nonce, session expiry, identity isolation, concurrent save limits, logout across tabs and deletion. | Public Google discovery matched the configured endpoints. No live client registration, Google grant or remote database change occurred. |
| AC-06 | Ten canonical pages, no indexing on previews or private endpoints, static benchmark citations, calculator arithmetic and a local legacy bench redirect | Real Persi client measurements were caught before transmission, including the Mac click. No download or installation is claimed. |
| AC-07 | Responsive layouts, keyboard access, pricing, processing notices, brand and account controls | Chromium on one machine with simulated viewports. Automated checks cannot certify accessibility on every device. |

## Review follow-up

The [first independent review](reviews/review-gemini-4-neon-1.md) of `9981dd57b9b3cfeca5f0b6b265acbc8eef553348` passed with two medium and two low findings. The follow-up preserves partial paid replies for copying, explains provider price restrictions, and keeps incomplete answers out of grading. Google sign-in starts with a same-origin request and a validated top-level navigation. The federated sign-in check uses a second test origin. Dialog focus moves to the running comparison, and a delayed save can no longer mark a newer verdict saved.

The [final independent review](reviews/review-gemini-4-neon-2.md) of `ef2d993380f39b7efabcc3d2d22a3770da37ffd0` confirmed all four fixes and returned **ship** with no blocking findings. Two minor follow-ups remain. Returning from Google with Back on a page outside the comparison can leave the sign-in button disabled until the dialog is dismissed. The HTTP 401 response for a session expiring during a save lacks a dedicated regression test.

The first browser run can be much slower than a repeat. The [decision brief](strategy.md) records both. An instant trial needs no model download. The header names the operator and the terms distinguish the site from similarly named services.

The original task evidence predates the move from 2111 to 2112. The ledger retains the paths as recorded. The latest verification applies to the integrated branch. See the completed task ledger for the exact test commands.

## Activation

Use a company-approved Google web client and a dedicated database if the owner approves. Verify the actual callback on an approved preview. Confirm platform limits, account deletion, protected routes and the web redirect rollback before moving traffic. Keep the old API on HTTP 410. No live DNS, route, OAuth consent, billing or paid service change is part of this preview.
