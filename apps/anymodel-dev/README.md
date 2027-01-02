# AnyModel.dev

A blind model comparison tool for developers. The app works without a Google account, funded inference, a remote database or an API proxy. The local preview is independent of the parked domain, its archived repository and the retired API.

## Local preview

Use Node 22.20 or a compatible recent release of Node 22. Run these commands in the application directory.

```sh
ONNXRUNTIME_NODE_INSTALL=skip npm ci
npm run dev
```

Open [the preview](http://127.0.0.1:8791/) at the exact origin shown. The Worker checks the origin, including the port. The dev command builds the site, applies the initial schema to local D1 and starts Wrangler on loopback. Rerun `npm run build` after editing the client. Compiled assets and local state are ignored. The configured database identifier is a placeholder used only for local simulation.

Try **Classify a ticket** and **Try recorded answers** for an immediate comparison. For a fresh result, choose **On device** and review the approximate download before starting. The two models run in sequence to limit memory. A recent browser with WebAssembly and substantial free memory works best. A browser may evict the weights. The first download can be hundreds of megabytes. All local models are small and can get simple tasks wrong.

## Data boundaries

- Local prompts go to a disposable same-origin worker. It loads pinned model files from Hugging Face and the WebAssembly runtime from this site. The inference worker cannot contact the hosted provider under the deployed content security policy. The main page cannot download weights on its own.
- Pasted answers are plain text. Deleting browser storage removes local saves and cached files. The device library is shared by people using the same browser profile.
- Hosted mode uses the visitor's own OpenRouter API key for two direct browser requests after confirmation. There is no application proxy, auto-retry, hosted key store or token resale. The routing filter caps listed token rates and rejects request surcharges. Billable reasoning, interrupted requests and upstream policies still apply. If a provider returns a partial text reply at the token limit, you can copy it. A comparison needs two complete replies. Never place keys in prompts, notes or exports. Pattern checks cannot detect every secret.
- Account sign-in is optional. The authorization code flow uses PKCE, state, nonce, a one-use login record and Google's signing keys. Sessions expire after seven days. A digest of the issuer and subject scopes private saves independently of email. A save requires confirmation and the session's CSRF token. A signed-in account can delete a comparison, sign out or delete its data across all sessions. Device saves are separate.
- The only public results are four fixed tasks in the repository. Citations use canonical public URLs. Persi receives a fixed campaign tag. The brief is copied locally and excludes model replies. Nothing is posted to a Persi thread automatically.

## Reproducible checks

The repository uses a shared verification copy for full suites. From the umbrella checkout, run the following after committing. Reuse the existing headless Chromium installation when present.

```sh
head=$(git rev-parse HEAD)
copy=$(persi checks copy "$PWD" --ref "$head")
cd "$copy"
persi checks run --expect-ref "$head" -- sh -ec '
  cd apps/anymodel-dev
  export ONNXRUNTIME_NODE_INSTALL=skip PWDEBUG=0 PLAYWRIGHT_HTML_OPEN=never
  npm ci
  npx --no-install playwright install chromium --only-shell
  npm test
  npm run proof:accessibility
'
```

Tests use temporary D1 and a disposable signing key in the test process. The production bundle does not contain a test issuer, fake-login switch or substitute identity. The browser tests intercept the Google navigation and exercise a simulated company identity redirect back to the real Worker callback. They also intercept OpenRouter requests. No live Google grant or paid request is required.

The accessibility check exercises the full public site and interactive states at four viewport widths. It flags automated axe violations, page errors and overflow. It is not a manual screen reader certification.

Optional proofs write to `EVIDENCE_DIR`, defaulting to the ignored test output directory. Use a separate location for each run and keep `PWDEBUG=0` and `PLAYWRIGHT_HTML_OPEN=never`.

| Command | What it contacts |
|---|---|
| `npm run test:models` | The pinned public model downloads, about 1 GB. Measures three models across four prompts. |
| `npm run proof:device` | The two default public models. Drives a fresh prompt from consent to download of the exported verdict in headless Chromium. |
| `npm run proof:referral` | The running loopback preview and public Persi pages. Intercepts measurement requests and prevents the installer download. |

## Maintenance and activation

The preview accepts no remote route. A local Google integration needs an approved Web application client with the exact authorized redirect `http://127.0.0.1:8791/auth/google/callback`. Supply `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` using private Wrangler bindings, never a source file or browser bundle. With either missing, the UI explains that sign-in is unavailable and the endpoints fail closed. An approved live deployment needs the HTTPS callback at `https://anymodel.dev/auth/google/callback`, a dedicated D1 database, two reserved rate-limit namespaces and `APP_ORIGIN=https://anymodel.dev`. Keep sign-in and registration within the approved environment. Check request logging, database recovery, account allowances and privacy disclosures first.

The repository has no deployment command, live database identifier or DNS binding. A production decision must preserve the current Vercel configuration for rollback and the separate retired API host. Never bind a wildcard. Test real Google sign-in on the approved preview before moving web traffic. Check public redirects, TLS, indexing headers and the retired endpoint again after any separately authorized cutover.

Refresh the [price catalog](https://openrouter.ai/api/v1/models) and provider aliases together. Rerun the public measurements before changing a model revision, decoding setting or test prompt. Review the raw JSON, test-specific observations and measurement date before replacing the checked-in publication. Keep past evidence for citations. The build checks the recorded revisions, prompts and model order. Review the generated [notices](http://127.0.0.1:8791/notices.txt) when changing dependencies.
