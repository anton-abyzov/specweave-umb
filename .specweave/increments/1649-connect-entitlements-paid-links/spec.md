# Connect entitlements and paid managed links

## Problem

Cloud environments (1648) create VMs in the user's own Hetzner account with the user's own token, so Hetzner bills the user and SpecWithCode pays nothing for compute. The one hosted cost that grows with free users is Connect: every linked machine, laptop or VM, holds one managed Cloudflare tunnel and one DNS record. Tunnels are free up to 1,000 per Cloudflare account and cost $4.50 a month each after that (https://developers.cloudflare.com/tunnel/features/tunnels-for-platforms/). Free accounts get 3 links (`infra/relay/src/Config.ts:68-73`), founders 10, and the only global guard is `RELAY_GLOBAL_MANAGED_TUNNEL_CAP`, which means no cap when unset (`Config.ts:75-78`). There is no way to sell or grant extra links except a hand-written D1 override. The owner, December 4, 2026: "if users start using it and we pay for all users, it will not be beneficial for us."

Analysis: `.specweave/increments/1643-optional-folder-environments/reports/monetization.md`.

## Scope

In: a relay entitlement table and limit resolution, manual grants, a free-only global cap that stays inside Cloudflare's included pool, a required production cap and a kill switch, alerts, the at-limit choice in the app, and checkout behind a flag that stays off. Out: turning checkout on (needs the owner's approval of a payment flow), Team and Enterprise plans (0897), and 1648's own changes (sleep releases the link, the invite goes through the same reserve).

## Acceptance Criteria

- [ ] AC-01: A relay entitlement table (Clerk user or org, extra links, source, period end) feeds the limit resolver. A manual override wins; otherwise the limit is the higher of the founder count and free plus paid links.
- [ ] AC-02: The owner grants extra links by hand through an admin route, and each grant writes an audit row. No checkout is needed to test demand.
- [ ] AC-03: Free links have their own global cap: 180 now, then at most 800 or the zone's DNS record limit once the zone tier is confirmed. Paid links reserve capacity the free cap cannot use, and only that capacity grows with sales, so only paid links can create a billable tunnel.
- [ ] AC-04: A production deploy fails when the global cap is unset. A kill switch refuses new managed links and keeps existing ones.
- [ ] AC-05: Alerts fire at 800 and 900 tunnels account-wide. The zone tier and record limit are checked and recorded before any cap is raised.
- [ ] AC-06: At the limit the app offers three choices: your own route (Tailscale or your own Cloudflare tunnel, with their plan terms named), unlink a machine, or get an extra link (hidden until AC-07 is on).
- [ ] AC-07: Checkout and the billing portal run on the web, never in the desktop app. A webhook writes the entitlement row by Clerk user. The feature sits behind a flag, off by default, and stays blocked until the AC-05 zone check passes.
- [ ] AC-08: /pricing, /studio and the READMEs say the same thing: the app and your own cloud are free; machines on your own route take no managed link; extra managed links are paid; Hetzner bills you directly; SpecWithCode never resells models or compute.

## Approach

Relay: new D1 migration with `relay_connect_entitlements` and `relay_connect_entitlement_audit`; `ManagedTunnelLimits.ts` resolves override, then max(founder, free + paid); the atomic reserve in `ManagedEndpointProvider.ts:1115-1145` checks the free pool and the paid pool separately; `Config.ts` adds `RELAY_FREE_MANAGED_TUNNEL_CAP`, `RELAY_MANAGED_LINKS_DISABLED` and the required-cap check; a cron counts account-wide tunnels for the alerts. App: the at-limit card in the link flow and the copy in `packages/client-runtime/src/relay/errorPresentation.ts`. Web: pricing copy only, until checkout is approved.

Price math (worst case past the pool, 25% VAT inside the price, merchant-of-record fee about 5% plus $0.50): $6 a month loses $0.50 per link, $8 a month earns $1.00, $80 a year earns $5.50. Each paid link pays for its own tunnel and never funds a free one.

Rejected: a Pro subscription with 10 links for $15 (10 live links cost $45 past the pool) and a hosted sleep scheduler (it would hold the user's Hetzner token).

## Decisions

### Asked
- D-01: Sell extra managed links, price, free limits, payment provider. Asked December 4, 2026 with ask_user; recommended: yes, $8 a month or $80 a year, keep 3 free and founders 10, a merchant of record when checkout turns on, manual grants until then.
### Defaulted (change any before sw-do)
- D-02: Checkout stays off until the owner approves a payment flow; manual grants test demand first.
- D-03: 0897's four conflicting lines (`spec.md:15`, `:26`, `:30`, `:33`) are amended to allow charging for extra hosted relay hostnames only, if D-01 is yes.
### Open
- D-01 above.

## Tasks

### T-01 Entitlements, resolver and manual grants
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/environments/ManagedTunnelLimits.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/persistence/schema.ts | Test: npm --prefix repositories/anton-abyzov/specwithcode/infra/relay test

### T-02 Free and paid pools, required cap, kill switch, alerts
- AC: AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/environments/ManagedEndpointProvider.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/Config.ts | Test: npm --prefix repositories/anton-abyzov/specwithcode/infra/relay test

### T-03 At-limit choice in the app
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/errorPresentation.ts | Test: node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/relay/errorPresentation.test.ts

### T-04 Checkout behind a flag (blocked on D-01 and the owner's payment approval)
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.ts | Test: npm --prefix repositories/anton-abyzov/specwithcode/infra/relay test

### T-05 Pricing copy
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/marketing | Test: grep -rq "never resells" repositories/anton-abyzov/specwithcode/apps/marketing
