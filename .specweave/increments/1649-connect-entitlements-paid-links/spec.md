# Connect entitlements, cost guardrails and paid managed links

## Problem

Cloud environments (1648) create VMs in the user's own Hetzner account with the user's own token, so Hetzner bills the user and SpecWithCode pays nothing for compute. The one hosted cost that grows with free users is Connect: every linked machine, laptop or VM, holds one managed Cloudflare tunnel and one DNS record. Cloudflare includes 1,000 tunnels per account and charges $4.50 a month per tunnel of capacity past that (https://developers.cloudflare.com/tunnel/features/tunnels-for-platforms/). The owner, December 4, 2026: "if users start using it and we pay for all users, it will not be beneficial for us."

Three gaps let free use cost money today (Gemini 4 Neon review, December 4, 2026; checked in code):

- Unlinking a machine whose connector is still online leaves its Cloudflare tunnel alive and clears the DNS record (`infra/relay/src/environments/ManagedEndpointProvider.ts:780-824`). After 15 minutes the allocation stops holding an account or global slot (`ManagedEndpointAllocations.ts:255-283`), and idle cleanup is off by default and skips orphans (`Config.ts:11-31`, `ManagedEndpointReaper.ts:300-316`). Link, unlink and re-link can grow the tunnel count past both caps.
- Founders are capped at 300 accounts with 10 links each (`infra/relay/migrations/d1/20261102120000_founders_seat_cap_300/migration.sql:3`). That is up to 3,000 free links against a pool of 1,000.
- Limits are per Clerk user, and the hardware identity is salted per user (`EnvironmentUnlink.ts:110-124`), so one person with several free accounts gets several sets of free links.

An audited admin route already sets a per-account machine limit (`POST /v1/admin/accounts/:userId/machine-limit`, `infra/relay/src/admin/ConnectAdminActions.ts`). It covers manual grants, but there is no paid entitlement, period end or free/paid split.

Analysis: `.specweave/increments/1643-optional-folder-environments/reports/monetization.md`.

## Scope

In: count live Cloudflare tunnels, not allocations; never leave an unlinked tunnel uncounted; enforced cleanup; free links capped inside the included pool, founders included; multi-account guard; a paid entitlement on top of the free limit with expiry; required production cap, kill switch and alerts; the at-limit choice in the app; checkout behind a flag that stays off; pricing copy. Out: turning checkout on (needs the owner's approval of a payment flow), Team and Enterprise plans (0897), Clerk organizations, and 1648's own changes (sleep releases the link, the invite goes through the same reserve, wake never moves the Hetzner token to our servers).

## Acceptance Criteria

- [x] AC-01: A tunnel counts against its account and the global cap until Cloudflare confirms it deleted. Unlinking an online machine disconnects and deletes its tunnel, or keeps the slot held until it does. Cleanup of idle and orphan tunnels runs in production, not dry-run.
- [x] AC-02: The global cap is checked against the live Cloudflare tunnel count for the account (all stages share it), refreshed by cron, and refuses new tunnels when free links reach their cap. A production deploy fails when the cap is unset. A kill switch refuses new managed links and keeps existing ones.
- [x] AC-03: Free links, founders included, share one free pool capped at 800, or the zone's DNS record limit if lower. A founder keeps 10 links while the pool has room. When it is full, new free links of any kind wait and the app says why. Paid links are outside the free pool.
- [x] AC-04: A paid entitlement row (Clerk user, extra links, source, period end) adds to the free limit: limit = override, else max(founder, free) + paid. When a period ends, the extra links stop counting, the newest links over the limit are unlinked after 7 days of notice, and nothing past the limit keeps a tunnel.
- [x] AC-05: Managed links need a verified email. The relay keeps an unsalted per-install device hash next to the salted one and refuses a second free account's link from the same install (warning only for 30 days, then enforced).
- [x] AC-06: Alerts reach the owner by email or push at 800 and 900 tunnels. The zone's record limit and Cloudflare capacity billing are checked and written in this spec before any cap is raised.
- [ ] AC-07: At the limit the app offers three choices: your own route (Tailscale or your own Cloudflare tunnel, with their plan terms named), unlink a machine, or get an extra link (hidden while checkout is off). Checkout and the billing portal run on the web, never in the desktop app, behind a flag that is off by default. A webhook writes the entitlement row by Clerk user, and account deletion removes it.
- [ ] AC-08: /pricing, /studio and the READMEs say the same thing: the app and your own cloud are free; machines on your own route take no managed link; extra managed links are paid; Hetzner bills you directly; SpecWithCode never resells models or compute.

## Approach

Relay:
- New D1 migration: `relay_connect_entitlements` (user, extra links, source, period end) and its audit table.
- `ManagedTunnelLimits.ts` resolves override, else max(founder, free) + paid.
- The atomic reserve (`ManagedEndpointProvider.ts:1115-1145`, `ManagedEndpointAllocations.ts`) checks the free pool and paid capacity separately, and keeps a slot held while its tunnel exists.
- The unlink path disconnects before delete. `ManagedEndpointReaper.ts` defaults to enforce in production and handles orphans.
- `Config.ts` adds `RELAY_FREE_MANAGED_TUNNEL_CAP` and `RELAY_MANAGED_LINKS_DISABLED`, with the required-cap check in the deploy workflow.
- A cron reads the account's tunnel count from Cloudflare and sends alerts.
- `account/AccountDeletion.ts` clears entitlements. The existing admin machine-limit route stays for overrides.

App: the at-limit card and copy in `packages/client-runtime/src/relay/errorPresentation.ts` plus the link flow UI.

Web: `repositories/anton-abyzov/specweave/docs-site/src/pages/pricing.tsx` and the READMEs.

Price math, worst case past the pool. It assumes 27% VAT inside the price (Hungary, the highest in the EU) and a merchant-of-record fee of about 5% plus $0.50:

| Price | After VAT | After fee | Minus $4.50 tunnel |
|---|---|---|---|
| $6 a month | $4.72 | $3.92 | loses $0.58 |
| $8 a month | $6.30 | $5.40 | earns $0.90 |
| $80 a year | $62.99 | $58.49 | earns $4.49 |

If Cloudflare bills bought capacity rather than live tunnels, capacity is bought only in steps matched to paid links sold. The margin then holds only while paid links fill that capacity, so AC-06 checks the billing model first.

Rejected:
- A Pro subscription with 10 links for $15. Ten live links cost $45 past the pool.
- A hosted sleep scheduler. It would hold the user's Hetzner token.
- Clerk organization entitlements. The Hobby plan caps organizations, and teams belong to 0897.

## Findings (December 5, 2026)

- Cloudflare bills tunnel capacity, not live tunnels: 1,000 tunnels are included per account, inactive tunnels count, and creation fails at the limit until more capacity is bought in advance (Dashboard > Tunnels > Buy more tunnels, $4.50 per tunnel a month). Usage billing is Enterprise only. So the margin table holds only while paid links fill bought capacity, and capacity is bought in steps.
- The `spec-weave.com` zone is on Pro: 3,500 DNS records, so the record limit is not the binding cap. The DNS record count itself could not be read (wrangler token lacks DNS read, 403).
- Production before this change: global cap `1500` (above Cloudflare's hard 1,000), cleanup `dry-run`, 119 tunnels on the account, 114 allocations, 112 live managed links, founders 99 of 300 granted.
- Set: global cap `950`, free pool `800`, cleanup `enabled`. Dry run of the new predicate on production D1: 114 slots occupied, 108 in the free pool, 6 granted, 2 unlinked tunnels for the reaper; most links on one account is 6.
- Install hash (deviation from the fifth criterion): the install hash is peppered (a relay-held random secret), not unsalted, so the stored value cannot be matched against a hardware id outside the relay. It is compared only across accounts.
- At-limit choice (partial on the seventh criterion): the at-limit choices ship with the extra-link choice hidden. The checkout, portal and entitlement webhook wait on D-05; manual grants use the admin machine-limit route or an entitlement row (`docs/operations/connect-launch.md`, Extra machine links).

## Close (December 27, 2026)

- Review round 4 (Gemini 4 Neon on Antigravity, owner approved) read `cae41a239` and the changes on main since the merge: verdict ship, no critical, high or medium finding. Both round 3 fixes confirmed.
- Production, read on December 27: 157 live managed links on 21 Cloudflare tunnels, 141 rows with a confirmed deleted tunnel, 76 tunnels recorded again since the December 5 cleanup (machines get their tunnel back when they come online), 51 links with an install hash, caps `950` and `800`, cleanup `enabled`, no entitlement rows.
- Criteria one to six are proven by the relay tests and these readings. The alerts at 800 and 900 are proven by tests only; the count has never come near.
- Not proven, left unticked:
  - The seventh criterion in part. Shipped: the at-limit choices, with the extra-link choice hidden behind a flag that is off. Not built: checkout, the billing portal and the entitlement webhook. They wait on D-05.
  - The eighth criterion in part. Shipped: the pricing page and the app README give the extra-link price and say own routes take no link. Missing: "Hetzner bills you directly" on either, and any of it on the product page.
- Open low findings, none of which can raise the bill, since Cloudflare refuses tunnels past bought capacity:
  - A sleeping linked machine may wake past the global cap. It matters only if other stages or hand-made tunnels hold more than 50 tunnels on the account; they hold about 5.
  - The census stamps its time after the count returns, so a tunnel made in that instant is missed until the next count.

## Decisions

### Asked
- D-01: Sell extra managed links? → Yes, $8 a month or $80 a year (owner, December 4, 2026, via ask_user). 3 free links; founders keep 10 while the free pool has room; a merchant of record handles VAT when checkout turns on; manual grants until then. Checkout itself still needs the owner's approval of the payment flow.
### Defaulted (change any before sw-do)
- D-02: Checkout stays off until the owner approves a payment flow. Manual grants through the existing admin route test demand first.
- D-03: If D-01 is yes, 0897's four conflicting lines (`spec.md:15`, `:26`, `:30`, `:33`) are amended to allow charging for extra hosted relay hostnames only.
- D-04: AC-01, AC-02, AC-03 and AC-05 ship whatever D-01 says. They stop free use from costing money.
### Open
- D-05: Approval of the payment flow (merchant of record and checkout) before AC-07's flag is turned on.

## Tasks

### T-01 Count every live tunnel; enforced cleanup
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/environments/ManagedEndpointProvider.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/ManagedEndpointAllocations.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/ManagedEndpointReaper.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/Config.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/TunnelCensus.ts, repositories/anton-abyzov/specwithcode/.github/workflows/deploy-relay.yml, repositories/anton-abyzov/specwithcode/docs/operations/connect-launch.md | Test: npm --prefix repositories/anton-abyzov/specwithcode/infra/relay test

### T-02 Free pool with founders, entitlements and expiry
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/environments/ManagedTunnelLimits.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/persistence/schema.ts, repositories/anton-abyzov/specwithcode/infra/relay/migrations/d1, repositories/anton-abyzov/specwithcode/infra/relay/src/account/AccountDeletion.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/ConnectGuardrails.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/admin/ConnectAdminQueries.ts | Test: npm --prefix repositories/anton-abyzov/specwithcode/infra/relay test

### T-03 Multi-account guard and alerts
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/environments/HardwareIdentity.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/EnvironmentLinker.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/worker.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/LinkEligibility.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/environments/EnvironmentLinks.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/relay.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/CloudLink.ts | Test: npm --prefix repositories/anton-abyzov/specwithcode/infra/relay test

### T-04 At-limit choice and checkout behind a flag (checkout blocked on D-01 and payment approval)
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/errorPresentation.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.ts | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/relay/errorPresentation.test.ts

### T-05 Pricing copy
- AC: AC-08 | Files: repositories/anton-abyzov/specweave/docs-site/src/pages/pricing.tsx, repositories/anton-abyzov/specwithcode/README.md | Test: grep -q "\$8 a month" repositories/anton-abyzov/specweave/docs-site/src/pages/pricing.tsx
