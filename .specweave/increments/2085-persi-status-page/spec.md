# Persi status page at status.persi.dev

## Problem

On December 27, 2026 the owner opened `status.persi.dev`, got `ERR_NAME_NOT_RESOLVED`, and asked why Persi has no status page like another coding app's new one or `status.claude.com`. Read on December 27 and 28, 2026; full evidence in `reports/investigation.md`.

- Persi does have public monitoring, but nobody can find it. It runs at `https://status.spec-weave.com` (GitHub Pages, public repository `anton-abyzov/specweave-status`, live since October 16, 2026). The page is titled "SpecWeave Status" and shares one page and one overall state with vskill and the SpecWeave CLI. `origin/main:config/services.json` holds 4 groups, 21 services and 22 checks; the Persi group has 10 services and 14 checks, plus 5 provider feeds.
- `status.persi.dev` has no DNS record. `persi.dev` was registered on December 6 and went live on December 10; increment 1756 added the Persi checks on December 9 and kept the old host. No later work moved it. `https://persi.dev/status` returns 404, the persi.dev pages link to no status page, and the app repository names the host only in a test fixture.
- The overall state is wrong for a Persi reader. On December 28 at 03:53 UTC the page said "1 service needs attention" because of vskill's crawl workers, open since November 14. All 10 Persi services were operational.
- The Persi rows show false history. Four rows show 21.56% to 25.06% uptime because their expected URLs went stale after the move to persi.dev (incidents from December 10 to December 24, 15:59 UTC). One part was real: `persi.dev/install.sh` returned HTTP 404 from December 10 to December 18, about 8.4 days, and nobody was told, because the page alerts no one.
- Checks still use old names and miss whole platforms: releases are read from `anton-abyzov/specwithcode` (renamed `persi` on December 16) with `SpecWithCode-arm64.dmg`; "Documentation via SpecWithCode" lands on SpecWeave's docs while `persi.dev/docs/` is unchecked; `persi-home` is said to depend on GitHub although Vercel serves it. Nothing checks Windows or Linux installers or their update feeds, `install.ps1`, the `persi` npm package, the sign-in return page or the store listings.
- Nobody can write on the page. Incidents open and close only by probe (two failed checks, then two healthy). The incident record has no text field, so there is no way to say what broke, what still works or what the reader should do. There is no feed and no subscription.
- One scheduler, one vantage, one host: GitHub runs the checks, stores them and serves the page. Over 8,770 intervals the median gap was 10.0 minutes, 13 gaps passed 45 minutes and the longest was 269 minutes.

The benchmark page is 3 services, 1-minute checks, 90 daily bars, hand-written incidents and one `status.json`. It has no feed, no subscription, no groups and no provider view. Ours already has more coverage; it lacks the Persi address, the Persi brand, written incidents, an alert and a feed.

## Scope

In: a Persi-only page at `https://status.persi.dev` built from the existing collector; corrected and widened Persi checks, including Windows and Linux; corrected December history; written incidents with staged updates; an alert to the owner and an Atom feed; a documented `status.json`; the M5 Cloudflare website monitoring as the second vantage; links from persi.dev and from the app's own Status page, which also shows the public Persi state; removal of the Persi group from `status.spec-weave.com`.

Out: email, SMS and Slack subscriptions (they need a mail provider, so new spend or a new account); response-time graphs; per-region rows; a canary machine for per-machine Connect tunnels, push and webhook delivery; a third prober on linux-mini or Hetzner; a redesign of `status.spec-weave.com` beyond removing the Persi group; any managed status vendor.

## Acceptance Criteria

- [ ] AC-01: `https://status.persi.dev/` answers 200 over HTTPS with the title "Persi Status". It lists only Persi services and the providers Persi runs on. Its overall state is computed from Persi services alone. No user-visible "SpecWithCode", "SpecWeave Studio", "SpecWeave Status" or "formerly" appears on the page, in its feed or in its JSON labels. The page states its real cadence in words that match the measurements (checks about every 10 minutes from GitHub, publication a few minutes later). No copy claims 1-minute status.
- [ ] AC-02: Every existing Persi check points at its current destination: repository `anton-abyzov/persi`, `Persi-arm64.dmg`, `https://persi.dev/docs/`. `persi-home`, the download page and the install script depend on Vercel and Cloudflare DNS; sign-in depends on Clerk; `specwithcode.com` is shown as "Old address redirect". New checks exist and pass on the day they ship: Windows installers (`Persi-x64.exe`, `Persi-arm64.exe`) and Linux installers (`Persi-x86_64.AppImage`, `Persi-arm64.AppImage`, `Persi-amd64.deb`, `Persi-arm64.deb`) through `https://persi.dev/download/<file>`; update feeds `latest.yml`, `latest-linux.yml`, `latest-linux-arm64.yml`; the Linux server installer `https://persi.dev/download/install.sh` with `SHA256SUMS.asc`; `https://persi.dev/download/install.ps1`; npm package `persi`, labelled `persi@<version>`; the sign-in return page; the relay's OAuth discovery document; the model manifest; the App Store, Google Play and Chrome Web Store listings. Providers show Vercel, Clerk, Google (Gemini and Antigravity), xAI and the Copilot component of GitHub's feed, next to GitHub, Cloudflare, npm, Claude and OpenAI.
- [ ] AC-03: A feed or installer that the newest release does not carry yet shows "Pending release" and counts as up for 2 hours after that release was published. Past 2 hours the row reads "Needs attention: serving v<earlier version>" while an earlier stable release still serves the file (for installers and install scripts, what `https://persi.dev/download/<file>` redirects to; for update feeds, the newest stable release that has the feed, as the updater resolves it). That state does not count against uptime, raises one alert for the late release instead of one per row, and closes it when the files arrive. A row reads "Outage" only when no release serves the file or the address fails. Unit tests cover both sides of the limit and both outcomes past it.
- [ ] AC-04: The four December records are corrected in `incidents.json` and `history.json`: the stale-URL periods no longer count against uptime and are labelled "Monitoring error, service was up"; the install script keeps its real outage of December 10 to December 18 with a written note. Phone and desktop show the same uptime figure for a service. A maintainer can publish an incident with a title, the affected services, a level and dated updates in the stages Investigating, Identified, Monitoring and Resolved, each with free text for what still works and what the reader should do, by editing one file from the GitHub phone app or by a `workflow_dispatch` form. It reaches the live page in one workflow run, and past incidents keep their text.
- [ ] AC-05: When a Persi incident opens or resolves, by probe or by hand, an issue is opened or closed in the page's repository, so the owner gets GitHub's email and phone notification. `https://status.persi.dev/feed.xml` is a valid Atom feed of incidents and their updates, linked from the page. `https://status.persi.dev/status.json` answers with open CORS, ids free of old product names (D-11), a documented schema (`schemaVersion`, `generatedAt`, overall `level`, per-service level and detail, open incidents) and no vskill or SpecWeave CLI entries. Data older than 45 minutes shows "Current status unavailable" on the page and `level: "unknown"` to a reader that checks `generatedAt`.
- [ ] AC-06: persi.dev links the status page from its footer, and `https://persi.dev/status` redirects to `https://status.persi.dev/`. The app's Status page shows a "Persi services" section read from `status.json` (overall state, Connect relay, sign-in, updates) with a link to the public page, and says "Could not read Persi status" when the fetch fails. The app's own snapshot, which holds machine and project names, is never sent anywhere. `https://status.spec-weave.com` no longer lists the Persi group; it carries one line linking to `https://status.persi.dev`. Its vskill and SpecWeave CLI rows and history are unchanged.
- [ ] AC-07: `collect.mjs` has unit tests for expected URL, retry, slow response, the pending rule and the vantage merge; `scripts/ui-check.mjs` runs headless in `check.yml` against both builds at 1440 and 390 pixels wide. Reports hold screenshots of the old page before and of both pages after. A Linux install check downloads the x64 AppImage, the amd64 deb and the server installer, verifies SHA-256 and the release signature, and runs the installer with `--dry-run` (`repositories/anton-abyzov/persi-site/public/install.sh:71`). It runs daily on a GitHub Ubuntu runner and feeds one row, "Linux install". A run on linux-mini, when it is reachable, is recorded in `reports/linux-mini.md`.
- [ ] AC-08: The M5 Cloudflare website monitoring is the second vantage for the URLs it already watches: no second probe set is added, `config/services.json` stays the one list of what is checked, a failure seen by one vantage shows "Needs attention", an outage needs both vantages or two failed rounds from one, and a silent vantage shows "Not checked", never "Down". The page's stated cadence includes the second vantage's interval.

## Approach

One collector, one data set, two builds. `anton-abyzov/specweave-status` keeps collecting and keeps serving `status.spec-weave.com`. Its build gains a second output, `dist-persi/`, holding the page, `status.json`, `history.json`, `incidents.json` and `feed.xml` for Persi and its providers only. The workflow force-pushes that folder as a single commit to the `site` branch of a new public repository, `anton-abyzov/persi-status`, using a deploy key that can write only to that repository. A workflow there deploys the branch to Pages with the custom domain `status.persi.dev`. A push by deploy key starts workflows; a branch-published site would not do, because GitHub limits those to about 10 builds an hour (confirm the current figure in GitHub's Pages limits before T-10) and the collector pushes 6 times an hour plus incident posts. One commit, force-pushed, keeps the new repository from growing by 120 commits a day.

Order: correctness first (T-01 to T-04), then the page and its words (T-05 to T-08), then the address (T-09, T-10), then links and the app (T-11, T-12), then the second vantage and Linux (T-13, T-14), then the old page and proof (T-15, T-16).

Notes for whoever builds it:

- Start `specweave-status` work from `origin/main`. The umbrella's checkout of that repository is on `codex/1196-status-evidence`, 6,987 commits behind.
- The repository's Pages site deploys from an Actions workflow, so its `CNAME` file is ignored; `scripts/build.mjs:13` still writes the old host. Both sites deploy from Actions, so each domain is set through the Pages API or Settings, not a file.
- `data/**` is in `paths-ignore` of `status.yml`, so a data push alone deploys nothing. Never commit per minute: the repository already has about 8,780 data commits.
- `scripts/collect.mjs` has no `--dry-run` today. T-01 adds it: run every check, print the result, write nothing.
- The scheduled run commits `data/` every 10 minutes. The T-04 correction therefore runs as an idempotent step inside `status.yml`, after collection and before the commit, and a test proves the collector does not recompute over it.
- `persi-site` deploys by hand (`repositories/anton-abyzov/persi-site/DEPLOY.md`) and has a static-export mode in `next.config.ts:16` where `redirects()` does not apply. T-11 confirms the Vercel build honours the redirect and the building thread deploys it.
- The npm check hardcodes the label `specweave@<version>` in `scripts/collect.mjs`.
- `https://persi.dev/install.ps1` is 404 by design; the script lives under `/download/`. `https://persi.dev/download/<file>` does not serve `.yml` feeds, and `/download/` answers are cached for 60 seconds.
- Windows and Linux files are attached after the macOS release. A check on `releases/latest` scores that gap as a major outage today; AC-03 exists for this.
- Pages serves with `max-age=600`. The fastest path from failure to public page is about 2 to 4 minutes plus that cache.
- Certificate trap recorded in project memory: set the Pages domain only after the DNS record resolves; if the certificate stalls, clear the domain and set it again. `.dev` is HSTS-preloaded, so HTTPS must work on the first visit. The DNS record must be DNS-only (not proxied).
- The public repositories `specweave-status`, `persi-status` and `persi` carry no mention of other products' status pages in code, commits, issues or PR text.
- The Cloudflare monitoring's shape is unknown from m4 (see Open). T-13 starts by reading it and writing down which URLs it covers and how its results can be read. If it cannot publish results without a paid plan or a secret in a public repository, T-13 stops at the alert it already gives the owner and AC-08 is cut to "owner alert reused", with the reason in the report.

Rejected:

- Moving the whole site to `status.persi.dev`. A Pages site takes one domain; vskill and the SpecWeave CLI would sit under a Persi address and keep turning the Persi banner amber.
- A second collector in the new repository. It doubles the probes and lets two copies of the engine drift.
- A page that loads JSON from `status.spec-weave.com` in the browser. No key needed, but the feed and `status.json` would live on the old host.
- Hosting the page on Vercel beside persi.dev or on a Cloudflare Worker. The page would fail together with the site or with the relay it reports on. GitHub Pages shares only Cloudflare DNS with them.
- A managed status product. Free tiers lack a custom domain or enough monitors; paid ones are new monthly spend (prices in the report are unverified).
- A new 1-minute prober on linux-mini or Hetzner. linux-mini is unreachable, and the Cloudflare monitoring already exists.

Risks: a second vantage with a bad network publishes false outages (AC-08's merge rule); the deploy key is a new secret in Actions (repository-scoped, write to one repository); GitHub can stop scheduled workflows in a repository with no activity for 60 days, which the data commits prevent only while they stay in git; rewriting published history can read as hiding an outage, so AC-04 labels it instead of deleting it.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 A Persi-only page in its own repository, fed by the existing collector; `status.spec-weave.com` stays for vskill and the SpecWeave CLI.
- D-02 Hosting stays on GitHub Pages at $0. No managed vendor, no Worker-hosted page.
- D-03 Second vantage: the Cloudflare website monitoring that M5's Cloudflare thread already runs (coordinator's instruction of December 27, 2026), not a new prober.
- D-04 Owner alert and public subscription both ride on GitHub issues plus an Atom feed. Email, SMS and Slack subscriptions are out.
- D-05 The December stale-URL periods are relabelled "Monitoring error, service was up" and leave the uptime figure; the real 8.4-day install script outage stays, with a note.
- D-06 Wording: Operational, Needs attention, Outage, Pending release, Not checked; page title "Persi Status".
- D-07 One uptime window on every screen: 90 days, with fewer, wider bars on a phone.
- D-08 The app reads the public `status.json`; the public page never reads the app.
- D-09 "Pending release" lasts 2 hours. Measured on v1.3.40 to v1.3.45: Windows and Linux feeds arrived 24 to 26 minutes after publication in 5 of 6 releases, and v1.3.41 never got them before v1.3.42 replaced it 52 minutes later.
- D-12 A late platform release is not an outage (changed December 28, 2026). v1.3.46 had no Windows or Linux files 7 hours after publication; the page opened four Outage issues although `persi.dev/download/` still served v1.3.45 and the updater falls back to the newest release that has a feed. Late files read "Needs attention", in line with the per-platform release rule that a missing platform shows pending.
- D-11 Published ids are a contract once the app reads `status.json`: group `specwithcode` becomes `persi` and `specwithcode-home` becomes `old-address`, with the stored history and incidents migrated in T-04. Other ids stay.
- D-10 Incident text lives in one file per incident in `specweave-status` (`incidents/<date>-<slug>.md`), edited from the GitHub phone app.
- D-13 The 15 criteria are regrouped into 8, because the verify gate refuses more than 8 (December 29, 2026). Every clause is kept word for word; the references in Approach and Tasks follow the new numbers. Old to new: 01 and 11 to 01 (the second vantage's interval went to 08), 02, 03 and 05 to 02, 04 to 03, 06 and 07 to 04, 08 and 09 to 05, 12 and 13 to 06, 14 and 15 to 07, 10 to 08. Reports and ledger lines written before that day use the old numbers.
- D-14 O-01 is answered: the M5 monitoring is two private Persi routines, not a Cloudflare product. See `reports/cloudflare-monitoring.md`.
### Open
- O-01 The Cloudflare monitoring on M5: which product it is (Health Checks, a Worker, another tool), which URLs it watches, its interval, and whether results can be read without a paid plan. Owner of the answer: M5's Cloudflare thread.
- O-02 Whether the saved Cloudflare DNS token covers the `persi.dev` zone. Not checked, because that means opening the keychain.
- O-03 Increment 1756 required the owner's approval before publication; PR 4 merged 19 minutes after its plan and no approval was found. Recorded, not blocking.

## Scope narrowed on December 29, 2026

Anton asked, through the board owner, to see which criteria can be omitted or accepted as they are. The agent doing the board pass chose this one. The Approach above already allowed the cut.

- Criterion omitted, not built and not verified: AC-08 (the second vantage, AC-10 before the regrouping). It is cut to "owner alert reused".
- One clause of AC-07 falls away with it: "and the vantage merge". There is no merge code, so there is no test of it. The other named tests exist.
- Reason: the M5 monitoring keeps its results in a private thread. Showing them on the public page needs new code and a write credential on M5 for a public repository.
- Accepted limitation: every public check runs from one place, a GitHub Actions runner. A network fault there can show an outage after two failed rounds while the service is up.
- Where it lives now: the M5 routines keep alerting Anton privately, every 5 minutes. The public second vantage lives nowhere, dropped.
- Known and unchanged: the Linux installer check has not run on linux-mini, which was unreachable; the criterion asks for it only when the machine is reachable. The daily run on GitHub's Ubuntu runner passes.

## Tasks

### T-01 Point every Persi check at today's addresses
- AC: AC-02 | Files: repositories/anton-abyzov/specweave-status/config/services.json, repositories/anton-abyzov/specweave-status/scripts/collect.mjs, repositories/anton-abyzov/specweave-status/test/model.test.mjs | Test: cd repositories/anton-abyzov/specweave-status && npm test && node scripts/collect.mjs --dry-run (every Persi check operational, no URL containing `anton-abyzov/specwithcode`)

### T-02 Collector tests, the pending rule and the npm label
- AC: AC-03, AC-07 | Files: repositories/anton-abyzov/specweave-status/scripts/collect.mjs, repositories/anton-abyzov/specweave-status/public/model.mjs, repositories/anton-abyzov/specweave-status/test/collect.test.mjs | Test: cd repositories/anton-abyzov/specweave-status && npm test (expected URL, retry, slow, pending inside and past 2 hours, `persi@` label)

### T-03 Add Windows, Linux, npm, sign-in, store and provider checks
- AC: AC-02 | Files: repositories/anton-abyzov/specweave-status/config/services.json, repositories/anton-abyzov/specweave-status/scripts/collect.mjs, repositories/anton-abyzov/specweave-status/test/collect.test.mjs | Test: cd repositories/anton-abyzov/specweave-status && npm test && node scripts/collect.mjs --dry-run (each AC-02 check and each AC-02 provider reports a level)

### T-04 Correct the December records and migrate ids
- AC: AC-04, AC-05 | Files: repositories/anton-abyzov/specweave-status/.github/workflows/status.yml, repositories/anton-abyzov/specweave-status/data/incidents.json, repositories/anton-abyzov/specweave-status/data/history.json, repositories/anton-abyzov/specweave-status/scripts/correct-history.mjs, repositories/anton-abyzov/specweave-status/test/model.test.mjs | Test: cd repositories/anton-abyzov/specweave-status && node scripts/correct-history.mjs --check (four records labelled, install script outage December 10 to 18 kept) && npm test

### T-05 Written incidents with staged updates
- AC: AC-04 | Files: repositories/anton-abyzov/specweave-status/incidents/README.md, repositories/anton-abyzov/specweave-status/scripts/incidents.mjs, repositories/anton-abyzov/specweave-status/public/model.mjs, repositories/anton-abyzov/specweave-status/public/app.mjs, repositories/anton-abyzov/specweave-status/.github/workflows/status.yml, repositories/anton-abyzov/specweave-status/test/incidents.test.mjs | Test: cd repositories/anton-abyzov/specweave-status && npm test && node scripts/build.mjs with a fixture incident, then the headless ui-check shows its four updates

### T-06 Persi build: page, status.json, feed
- AC: AC-01, AC-04, AC-05 | Files: repositories/anton-abyzov/specweave-status/scripts/build.mjs, repositories/anton-abyzov/specweave-status/scripts/feed.mjs, repositories/anton-abyzov/specweave-status/public/index.html, repositories/anton-abyzov/specweave-status/public/app.mjs, repositories/anton-abyzov/specweave-status/public/style.css, repositories/anton-abyzov/specweave-status/public/assets/persi.svg, repositories/anton-abyzov/specweave-status/test/build.test.mjs | Test: cd repositories/anton-abyzov/specweave-status && node scripts/build.mjs && npm test (dist-persi has no vskill or CLI entry, no banned brand string, a valid Atom feed, the schema fields of AC-05)

### T-07 Alert the owner through issues
- AC: AC-05 | Files: repositories/anton-abyzov/specweave-status/scripts/notify.mjs, repositories/anton-abyzov/specweave-status/.github/workflows/status.yml, repositories/anton-abyzov/specweave-status/test/notify.test.mjs | Test: cd repositories/anton-abyzov/specweave-status && npm test (open, update and close map to one issue per incident, no duplicates on re-run)

### T-08 Headless page check in CI for both builds
- AC: AC-07 | Files: repositories/anton-abyzov/specweave-status/scripts/ui-check.mjs, repositories/anton-abyzov/specweave-status/.github/workflows/check.yml | Test: gh run list -R anton-abyzov/specweave-status --workflow check.yml (green on the PR; screenshots at 1440 and 390 saved as artifacts)

### T-09 Owner: approve the address and the new repository
- AC: AC-01 | Files: .specweave/increments/2085-persi-status-page/reports/setup.md | Test: the decision card's answer is recorded in setup.md. Needs Anton's yes: a public repository `anton-abyzov/persi-status`, and in the Cloudflare zone `persi.dev` one record: CNAME `status` to `anton-abyzov.github.io`, DNS-only.

### T-10 Create the repository, the deploy key, the record and the Pages domain
- AC: AC-01, AC-05 | Files: repositories/anton-abyzov/specweave-status/.github/workflows/status.yml, repositories/anton-abyzov/persi-status/.github/workflows/pages.yml, .specweave/increments/2085-persi-status-page/reports/setup.md | Test: dig +short CNAME status.persi.dev returns anton-abyzov.github.io.; curl -sI https://status.persi.dev/ is 200; curl -sI https://status.persi.dev/status.json shows access-control-allow-origin: *; gh api repos/anton-abyzov/persi-status/pages shows https_enforced true. After T-09 only.

### T-11 Link the page from persi.dev
- AC: AC-06 | Files: repositories/anton-abyzov/persi-site/src/site/config.ts, repositories/anton-abyzov/persi-site/src/components/SiteFooter.tsx, repositories/anton-abyzov/persi-site/next.config.ts, repositories/anton-abyzov/persi-site/tests | Test: cd repositories/anton-abyzov/persi-site && npm test; after deploy, curl -sI https://persi.dev/status shows a redirect to https://status.persi.dev/

### T-12 App Status page shows Persi services
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/statusPage/catalog.ts, repositories/anton-abyzov/specwithcode/apps/server/src/statusPage/feeds.ts, repositories/anton-abyzov/specwithcode/apps/server/src/statusPage/statusPage.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/status/statusModel.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/status/statusModel.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/status/StatusView.tsx | Test: pnpm --filter specweave-studio exec vitest run src/statusPage/statusPage.test.ts && pnpm --filter @specweave-studio/web exec vitest run src/components/status/statusModel.test.ts; headless screenshot of /status with the feed up and with it failing

### T-13 Second vantage from the Cloudflare monitoring
- AC: AC-08 | Files: .specweave/increments/2085-persi-status-page/reports/cloudflare-monitoring.md, repositories/anton-abyzov/specweave-status/scripts/vantage.mjs, repositories/anton-abyzov/specweave-status/scripts/collect.mjs, repositories/anton-abyzov/specweave-status/public/model.mjs, repositories/anton-abyzov/specweave-status/test/vantage.test.mjs | Test: cd repositories/anton-abyzov/specweave-status && npm test (one vantage failing is Needs attention, both is Outage, a silent vantage is Not checked). First step: answer O-01 with M5's Cloudflare thread.

### T-14 Linux install check
- AC: AC-07 | Files: repositories/anton-abyzov/specweave-status/scripts/linux-install-check.sh, repositories/anton-abyzov/specweave-status/.github/workflows/linux-install.yml, repositories/anton-abyzov/specweave-status/config/services.json, .specweave/increments/2085-persi-status-page/reports/linux-mini.md | Test: gh workflow run linux-install.yml -R anton-abyzov/specweave-status, then gh run watch; on linux-mini: bash scripts/linux-install-check.sh, output saved to reports/linux-mini.md

### T-15 Take the Persi group off the old page
- AC: AC-06 | Files: repositories/anton-abyzov/specweave-status/scripts/build.mjs, repositories/anton-abyzov/specweave-status/public/index.html, repositories/anton-abyzov/specweave-status/README.md, repositories/anton-abyzov/specweave-status/package.json | Test: curl -s https://status.spec-weave.com/data/status.json has no Persi service; the page links https://status.persi.dev. After T-10 is live.

### T-16 Live proof and report
- AC: AC-01, AC-07 | Files: .specweave/increments/2085-persi-status-page/reports/live.md | Test: headless screenshots of https://status.persi.dev at 1440 and 390 wide beside the December 27 screenshots; a test incident published and resolved end to end with the issue and feed entry shown; measured minutes from a forced failing check to the public page
