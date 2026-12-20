# Cut the Connect relay's fixed-timer polling and the tunnel re-registration loop

## Problem

`relay.spec-weave.com` served 256,773 requests on December 12-18, 2026 from 34 linked machines: 1,107 per machine per day, about 46 per machine per hour. Most of it is fixed timers that run whether or not anything changed. Source: Cloudflare GraphQL, data in `~/.specwithcode/m4/scratch/connect-traffic-20261219/`, context in the "December 19, 2026 addendum" of `.specweave/increments/1153-connect-network-traffic-at-scale/reports/connect-traffic-at-scale.md`.

| Source | Requests in the week | Cause |
|---|---|---|
| `GET /v1/environments/:id/client-keys/removed` | 115,560 (45%) | Two loops per machine ask the same question |
| `POST /v1/environments/:id/status` | 46,380 (18%) | Every discovery refresh probes every listed machine |
| `POST /v1/environments/:id/tunnel` | 10,512 (4%) | A connector that never registers asks for recovery every 3 minutes |

Read from the code at `92574d292` (paths relative to `repositories/anton-abyzov/specwithcode`):

1. **Tunnel re-registration.** `watchConnectorRegistration` (`apps/server/src/cloud/ManagedEndpointRuntime.ts:291-305`) sleeps `CONNECTOR_REGISTRATION_TIMEOUT` (3 minutes, `:93`), offers a recovery request and repeats until the connector registers. The relay hands back the same tunnel and token, so the config key is unchanged, the same connector keeps running and the loop never ends. Four machines sent 1,442, 1,179, 806 and 784 calls in 3 days; 1,442 is exactly one per 3 minutes. Each call makes about 5 Cloudflare API calls on the relay (`infra/relay/src/environments/EnvironmentTunnelRecovery.ts`), against a limit of 1,200 per 5 minutes per account.
2. **Removed-key polls.** `ConnectLinkWatch.layerWatch` (`apps/server/src/cloud/ConnectLinkWatch.ts:30,127-147`, #294) calls the endpoint every 2 minutes to learn whether the machine was deregistered and drops the body. `ConnectPhoneRevocation.layerStartupSync` (`apps/server/src/cloud/ConnectPhoneRevocation.ts:205-211,566-593`, #1378) calls the same endpoint every 10 minutes, or every 2 minutes while locked-phone voice is on, to end the sessions of removed phones. That is 864 calls a day per machine with voice off and 1,440 with it on. One answer carries both facts: a 200 lists the removed phone keys, and a 401 with `environmentLink: "revoked"` says the machine was deregistered.
3. **Status fan-out.** `RelayEnvironmentDiscovery.refresh` (`packages/client-runtime/src/relay/discovery.ts:205-311`) wipes its state and probes every listed machine. `ConnectRouteReconciler` (`apps/web/src/cloud/ConnectRouteReconciler.tsx:236-244`) calls it every 5 minutes, in every window, for as long as one saved machine is unreachable, although it only reads the ids. The six machines that each got about 880 probes a day were all reachable (243-448 successful connects each in 3 days), so the probes mostly hit online machines. On December 18, 6,360 of 6,474 status calls came from desktop builds and 113 (1.7%) from iOS.

## Scope

In: a growing backoff on the registration watchdog; one removed-key loop that serves deregister detection and phone revocation, with a cadence that follows what a removed phone could still use; a "due only" discovery refresh for background callers; tests next to each change; the user docs line on deregistration; a re-measurement of relay traffic after release.

Out: the iOS probe loop in `apps/ios/SWCKit/Sources/SWCSync/LiveEngine+Connect.swift` (1.7% of status calls, no periodic timer; not worth an iOS release); any `infra/relay` change, so no relay deploy; moving the DPoP replay guard out of D1; edge rules (wait on a Cloudflare token permission); the connector exit path and the recovery consumer's unbounded retry (`apps/server/src/server.ts:1673-1683`), which the measured 3-minute cadence does not implicate; the list calls themselves (`GET /v1/environments`); the retry caps of increment 1902 in `packages/client-runtime/src/connection/supervisor.ts`.

## Acceptance Criteria

- [ ] AC-01: A connector that never registers asks for recovery at 3 minutes after it starts, as today. Each further request waits twice as long as the one before (6, 12, 24, 48 minutes), capped at 60 minutes, shortened by up to 25% of random jitter. The schedule belongs to the service, not the connector: a restarted connector or a recovered config with a new token continues it instead of starting again at 3 minutes.
- [ ] AC-02: A registered tunnel connection resets the schedule, and so does `applyConfig(null)` (relink, unlink, Team rules off, shutdown). `requestRecovery`, the rejected-registration path, the edge-loss path and the exit path still request recovery at once, unchanged.
- [ ] AC-03: One loop makes the `client-keys/removed` request for both consumers. A 200 ends the sessions of the listed phone keys and forgets their approvals; a 401 with `environmentLink: "revoked"` forgets the link; anything else changes nothing. No second loop calls the endpoint, and an unlinked machine sends no request.
- [ ] AC-04: The loop asks at start and then by mode, measured from the last answer: every 2 minutes while locked-phone voice is on; every 10 minutes while a Connect session is unexpired or connected and voice is off; every 60 minutes otherwise. A session that appears on an idle machine is seen within 2 minutes and checked as soon as the last answer is older than 10 minutes.
- [ ] AC-05: The loop asks at once, without waiting for its cadence, when the link credential changes (a relink by any path), when `requestSync` is called, and when the relay refuses a tunnel recovery as unauthorized. Requests from these triggers are at least 2 minutes apart for the same credential; a trigger inside the gap is deferred, not dropped. After a failed check the next one waits 2, 4, 8 minutes and so on, up to the mode's interval.
- [ ] AC-06: The hardware-identity catch-up still runs after a linked answer, at most 3 attempts per link. The outbox of pending phone removals is still retried at start and every 2 minutes, with no relay request while it is empty.
- [ ] AC-07: `RelayEnvironmentDiscovery` has `refreshDue` next to `refresh`. `refresh` behaves as today: it lists, shows every row as `checking` and probes every machine. `refreshDue` lists, then probes only machines that are due and shows the others with their last answer, never as `checking`.
- [ ] AC-08: In `refreshDue` an offline machine is due 5 minutes after its probe, then after an interval equal to how long it has been offline, capped at 30 minutes. An online machine with a compatible descriptor is due 30 minutes after its probe. A machine with no remembered answer, an error, an incompatible descriptor, a changed endpoint or a clock that moved back is always due. The memory is cleared on an account change and pruned to the listed machines, and an answer from an earlier account never enters it.
- [ ] AC-09: The background callers use `refreshDue`: the reconciler's 5-minute timer, the granted-machine lookup, the onboarding list's 5-second empty poll and the refresh after connectivity returns. Explicit refresh and return to the app stay on `refresh`: buttons, mount of a list, focus and visibility, a link change, the banner request, after a host update, and an account change.
- [ ] AC-10: `docs/user/remote-access.md` states the new time to notice a deregistration. The code comments that name the old intervals are updated.
- [ ] AC-11: Relay requests by path are measured again with the same Cloudflare GraphQL query after the release with these changes reaches the machines, split by app version, and the before and after numbers per machine per hour are in `reports/`.

Detection latency after this change, when the relay's own order to the machine is missed:

| What | Voice off | Voice on |
|---|---|---|
| A removed phone's sessions end | 10 minutes while a Connect session is live (as today). With none live there is nothing to end, and the relay already refuses the phone. | 2 minutes (as today) |
| The machine learns it was deregistered | 60 minutes idle, 10 minutes while a Connect session is live, at once when its tunnel recovery is refused or it restarts (was 2 minutes) | 2 minutes (as today) |

Expected calls per machine per day to `client-keys/removed`: 24 idle, 144 while a Connect session is always live, 720 with voice on (was 864, 864 and 1,440).

## Approach

All paths are under `repositories/anton-abyzov/specwithcode`. One pull request to `main` (anton-abyzov/persi#1931) with one commit per fix, in this order. The files do not overlap.

1. **Tunnel** (`apps/server/src/cloud/ManagedEndpointRuntime.ts`). A pure `connectorRegistrationRetryDelayMillis(promptsSent, unit)` next to `relayClientInstallRetryDelayMillis`. A service-level `Ref<{ promptsSent, nextAtMillis } | null>` next to `restartDelayRef`. `watchConnectorRegistration` keeps its first 3-minute sleep, then loops: stop when connected; when due, re-check `connected`, record the next due time, log with the next wait and offer; otherwise sleep a 15-second tick (like `EDGE_LOSS_CHECK_INTERVAL`) and compare the wall clock, so a Mac that slept past its due time asks within one tick of waking. The `connected` branch and a null `applyConfig` clear the Ref.
2. **Removed keys** (`apps/server/src/cloud/ConnectPhoneRevocation.ts`, `ConnectLinkWatch.ts`, `server.ts`). `ConnectPhoneRevocation` gains `checkRelay()`, one classified request (`not_linked`, `linked` with the phones ended, `revoked` with the credential used, `unknown`), and a sliding trigger queue that `requestSync()` offers to. `ConnectLinkWatch.layerWatch` becomes the one loop: a 2-minute local tick that reads the voice switch (`lockedPhoneVoiceAt`) and `SessionStore.listActive()` for `cloud-connect` sessions, decides the mode, and asks when due or triggered. `layerStartupSync` keeps only the outbox retry. `server.ts` offers a trigger when `recoverManagedTunnel` fails with `rejection: "unauthorized"`. `checkLinkOnce` and `syncRemovedClientKeys` stay as thin wrappers so their tests keep their meaning.
3. **Status** (`packages/client-runtime/src/relay/discovery.ts`, `apps/web/src/state/relayDiscovery.ts` and the four background callers). A `probeMemo` Ref outside `state` (which `refresh` wipes), a pure exported `probeDue(memo, environment, now)`, and `refreshWith("all" | "due")`. Memo writes check the account generation like `updateEnvironment`. The atom gets its own single-flight key so a button press never joins a background run.

Key decisions:

- Client-only. The relay keeps no per-environment throttle, but adding one needs a relay deploy and would not help machines that already updated.
- The watchdog alone is backed off. 480 calls a day per stuck machine is one per 3 minutes, the watchdog's cadence, not the 2-minute cooldown of the other producers (720 a day).
- The removed-key cadence follows exposure. The poll only matters when the relay's signed order did not arrive. A removed phone can use only sessions it already holds; with no live Connect session there is nothing to end, and the relay refuses new sign-ins and mints. Lateness in noticing a deregistration has no security cost: the relay refuses the credential and the tunnel address stops at once.
- Voice on keeps a flat 2 minutes. A voice login lasts 7 days, and #1378 promised 2 minutes while the switch is on; a finer rule by connected voice socket would save calls on few machines and reopen that review.
- "Live Connect session" means any unrevoked `cloud-connect` session that is unexpired or connected, not only phones: the device type comes from the client's own user agent, so it is not a safe filter.
- Online machines are remembered too. Gating only offline ones would cut about one probe in six on the measured fleet.

Rejected: a relay push for deregistration (relay change); `tunnelConnected` as a trigger (single consumer, `HeldHooksWaker`); probing nothing in the background (rows shown elsewhere would go stale without bound).

Risks:

- Machines on older versions keep the old timers until they update. On December 18 the largest share of status calls came from 1.3.2. The re-measurement is split by version.
- A stuck connector holds a possibly dead token for up to 60 minutes between requests. If the machine then reaches a working network and the edge rejects the token in wording `isRejectedRelayClientTunnelOutput` does not know, recovery waits for the next request. The exit path and an app restart still recover at once.
- The memo is per window, so several open windows each probe on their own schedule. Expected probes per window per machine per day: 48 online, about 50 offline, against 288.
- A machine with no saved Connect route can read online or offline for up to 30 minutes after it changes, until an explicit refresh.
- A plain 401 on the removed-key request (a credential the relay no longer knows but did not mark revoked) backs off to the mode interval and never unlinks, as today.

Proof limits: the fleet effect, real cloudflared behaviour when it cannot register, and timer behaviour across macOS sleep cannot be shown with fixtures. AC-11 measures the first; the other two are recorded as unverified.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Deregistration is noticed within 60 minutes on an idle machine instead of 2 (10 with a live Connect session, 2 with voice on). No security cost; the docs say so.
- D-02 Voice on keeps a flat 2-minute check (720 calls a day, half of today).
- D-03 iOS is out: 1.7% of status calls on December 18.
- D-04 No relay change and no relay deploy.
- D-05 Tunnel backoff: 3, 6, 12, 24, 48, then 60 minutes, jitter shortens by up to 25%, state in memory (an app restart starts again at 3).
- D-06 Discovery: offline 5 to 30 minutes growing, online 30 minutes, 30 seconds of slack for early timers.
### Open
- none

## Tasks

### T-01 Back off the registration watchdog
- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cloud/ManagedEndpointRuntime.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/ManagedEndpointRuntime.test.ts | Test: cd ~/.specwithcode/m4/worktrees/specwithcode/connect-relay-poll-backoff && node node_modules/vite-plus/bin/vp test run apps/server/src/cloud/ManagedEndpointRuntime.test.ts

### T-02 One removed-key loop with a cadence by mode
- AC: AC-03, AC-04, AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cloud/ConnectPhoneRevocation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/ConnectPhoneRevocation.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/ConnectLinkWatch.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/ConnectLinkWatch.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/http.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: cd ~/.specwithcode/m4/worktrees/specwithcode/connect-relay-poll-backoff && node node_modules/vite-plus/bin/vp test run apps/server/src/cloud/ConnectLinkWatch.test.ts apps/server/src/cloud/ConnectPhoneRevocation.test.ts apps/server/src/cloud/http.test.ts

### T-03 Due-only discovery refresh for background callers
- AC: AC-07, AC-08, AC-09 | Files: repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/discovery.ts, repositories/anton-abyzov/specwithcode/packages/client-runtime/src/relay/discovery.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/state/relayDiscovery.ts, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/ConnectRouteReconciler.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/GrantedAccountMachines.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/GrantedAccountMachines.test.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/cloud/CloudEnvironmentConnectList.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/cloud/CloudEnvironmentConnectList.test.tsx | Test: cd ~/.specwithcode/m4/worktrees/specwithcode/connect-relay-poll-backoff && node node_modules/vite-plus/bin/vp test run packages/client-runtime/src/relay/discovery.test.ts apps/web/src/cloud/GrantedAccountMachines.test.tsx apps/web/src/components/cloud/CloudEnvironmentConnectList.test.tsx

### T-04 Docs and comments
- AC: AC-10 | Files: repositories/anton-abyzov/specwithcode/docs/user/remote-access.md | Test: cd ~/.specwithcode/m4/worktrees/specwithcode/connect-relay-poll-backoff && grep -n "60 minutes" docs/user/remote-access.md

### T-05 Re-measure relay traffic after release
- AC: AC-11 | Files: .specweave/increments/1981-connect-relay-poll-backoff/reports/relay-traffic-after.md | Test: test -s /Users/antonabyzov/Projects/github/specweave-umb/.specweave/increments/1981-connect-relay-poll-backoff/reports/relay-traffic-after.md
