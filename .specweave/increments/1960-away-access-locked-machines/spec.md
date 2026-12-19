# 1960 Shared Desktop away access to locked machines through the OS's own sign-in

SpecWeave moved this increment from `1957-away-access-locked-machines` on December 19, 2026. The owner card and four plan reviews use the original number. The unrelated board work on `main` keeps 1957.

## Problem

Anton will be away for 11 to 12 days. He wants to see and control m1 (MacBook Pro, macOS 27.3) and linux-mini (Ubuntu 26.04.1, GNOME 50.1 Wayland) from M5, including while they are locked, and to sign in only in ways the OS itself provides.

The original baseline is app `07e988ce62`, December 18, 2026. The local evidence in `reports/measurements.md` covers the Connect checks against `57ce9c9102` and the limits on the evidence.

- **m1 locked.** The installed viewer in the December 18 screenshot showed the old 1490 D-02 placard and disabled Request control. Increment 1958 now owns the change to D-02 for an already signed-in, locked Mac. Its m1 probe established that macOS could provide lock-screen pixels and accept test input. It did not prove a full sign-in from M5, restart recovery or a released feature.
- **m1 restart or app quit:**
  - FileVault is on and automatic login is off.
  - Persi's screen host lives in the Electron app, and the app is not a login item.
  - Quitting the app stops its screen host until it runs again. A restart also stops access through Persi until someone unlocks the startup disk and signs in.
  - An automatic macOS update and confirmed manual restarts both occurred. A restart left the machine at FileVault overnight. The local report records the timeline and the limits on attribution.
- **m1 time limits:**
  - The host advertises a 2-hour maximum. The screen socket also ends at its own session expiry (`apps/server/src/screenShare/ScreenShareHttp.ts:219,396-400`). For a normal 1-hour DPoP session (`apps/server/src/auth/EnvironmentAuthPolicy.ts:17`), the remaining time may be less than an hour. This is a code finding. No timed live run has established the exact cutoff.
  - View and control grants end 30 days after their last use.
  - The Connect client expects a 7-day account sign-in. “Sign in again now” keeps the saved machines on renewal to the same account. An ordinary early sign-out removes them. The panel must show the earlier applicable end time and let the owner start a fresh authenticated session.
- **linux-mini:**
  - Persi has no Linux host (`SCREEN_SHARE_SUPPORTED_PLATFORMS = ["darwin"]`).
  - Its screen never locks, but after any reboot it waits at GDM with nobody logged in.
  - A reboot has been pending since December 10.

[Apple Screen Sharing](https://support.apple.com/guide/mac-help/share-the-screen-of-another-mac-mh14066/mac) and [GNOME Remote Login](https://ubuntu.com/desktop/docs/en/latest/how-to/share-your-desktop-remotely/) provide OS sign-in interfaces. Neither proposed path through Persi has been proved on these machines.

Local evidence stays in this increment’s `reports/` folder.
- `machine-facts.md`: both machine checks and the restart follow-up.
- `research-design.md`: original OS research. Where renewal or restart advice differs, use the later `measurements.md` and `before-travel.md`.
- `critique.md`: completeness gaps.
- `reviews/review-gemini-4-neon-1.md` to `-4.md`: design review rounds 1 to 4, each "fix first". All findings are folded in below.

## Scope

**Implementation boundary, December 19, 2026.** The owner card describes the previous Mac lock rule. Its first question overstates the restriction on a locked Mac. This increment does not reopen 1958 D-19 or implement another Persi unlock flow. It owns the travel window, authenticated reconnects, readiness, the Linux proposal and both trip checks. The Apple Screen Sharing bridge below remains a separate proposal pending the card. A decision about 1958 does not enable that bridge or grant access here.

The PR breakdown and native criteria below describe the reviewed proposal. T-01 must reconcile the selected routes before implementation. Reuse 1958 for the ordinary Mac viewer. Keep this task's OS-only sign-in boundary. Never collect a password in this feature, relay an automatic unlock or treat a sliding control grant as a fixed travel expiry. Before claiming shared files, integrate the reviewed 1958 work or agree the file split with its owner. The overlap includes the screen-share contracts, host, store, IPC, HTTP, guard test, viewer, settings and docs.

**In:**
- "Sign in remotely" (native access): an owner-only, opt-in, expiring Persi pipe from the Persi panel on M5 to one fixed OS service:
  - m1: Apple Screen Sharing at `127.0.0.1:5900`;
  - linux-mini: GNOME Remote Login (RDP) at `127.0.0.1:3389`.
- Grants created at the machine, fresh authentication for every open, end conditions, revocation and an audit log.
- Re-locking m1 after each session.
- Pausing agent screen access on the target during a session.
- Showing the effective session deadline and requiring fresh authentication on reopen. Keep existing expiry enforcement unless the owner explicitly approves an authentication change.
- A read-only readiness card per machine.
- Docs.
- Validation on the real m1 and linux-mini.
- A before-travel checklist that the owner carries out at each machine.

**Out:**
- Implementing a Mac lock-screen input path here. The lock of a signed-in session belongs to 1958. No pre-login agent or privileged helper.
- Any FileVault or LUKS unlock, automatic unlock or automatic login.
- Turning on an OS service remotely.
- A Persi-owned VNC or RDP client: it would have to handle the account password.
- A Linux portal host (1490 slice 7).
- Third-party remote-desktop tools.
- Protection against programs already running as the owner on M5 or on the target (D-31).
- Follow-ups after travel:
  - a server-verifiable per-open Touch ID signature from a Secure Enclave key (it needs Apple provisioning and the Electron `RunAsNode` fuse turned off);
  - an m1 restart recovery through linux-mini.

## Acceptance Criteria

- [ ] AC-01: Native access is off on every machine. A grant is created only at the target, by a person:
  - **macOS:** in Persi Settings, after `personPresent` (Touch ID or the account password).
  - **Linux:** with `persi native-access grant`, run without `sudo` by the owner on a local text console. The CLI checks that `tty` reports `/dev/ttyN` and that the logind session holding that TTY (read with `loginctl`) has Type `tty`, a seat and Remote=no. It refuses graphical terminals, ptys, SSH and `sudo`. Ubuntu's `use_pty` would give a `sudo` run a pty anyway. The owner picks the device from the server's own approved-device list.

  No HTTP route, RPC method, MCP tool, other CLI or settings file creates, extends or restores a grant. `noAgentPath.test.ts` scans `/native[-_ ]?(access|pipe)/i` as well as screen sharing.
- [ ] AC-02: A grant names:
  - one approved person device;
  - the fixed target for its OS;
  - an absolute end date chosen at creation, at most 21 days ahead.

  Use never extends a grant. Both ends show the time left.
- [ ] AC-03: Each open re-checks every condition, fresh:
  - a valid Connect sign-in on M5;
  - Touch ID on M5 for this open (a local check);
  - the person-device knock;
  - a live grant;
  - on macOS, the sharing switch on;
  - on Linux, a grant file owned by the owner with mode 0600 in the server's state folder, which the server can delete on revoke;
  - no other native session on that machine;
  - at most 12 opens per device per 10 minutes.

  Each refusal shows a named reason. No TCP connection reaches the target port before every check passes.

  A native session is its own session kind. It does not touch `screenShareSession.logic.ts`, and a Persi view of the same machine may run beside it.

  For a selected OS route, show the corresponding action only with a live grant and advertised support. On linux-mini use the machine row in the Shared Desktop panel, since Linux has no Persi view. Preserve 1958's lock panel on m1. A missing grant offers no native action.
- [ ] AC-04: The pipe carries only sealed records over the existing guarded screen-share sockets, through the managed tunnel, with no TURN.
  - Within one native session it carries sequential TCP streams, one at a time: 1 on macOS, and up to 4 on Linux for GNOME Remote Login's 3-connection server redirection. A session with no open stream for 15 s ends, so closing Screen Sharing.app or Windows App ends it.
  - Flow control is end to end, by credit: each side grants the other a window of at most 256 KiB, and a sender stops reading its TCP socket when its credit runs out. The relay never holds more than the windows, far below its 8 MiB limit.
  - Its code imports no logger and writes no file.
  - This feature adds no Persi field for an OS password. The OS client handles sign-in.

  End bounds:

  | End | Bound |
  |---|---|
  | Stop, revoke, grant expiry, sharing off | 2 s |
  | Device removal | Target 5 s. Measure the full close. A 5 s polling interval alone does not prove this bound. |
  | OS viewer closed (no open stream) | 15 s |
  | Panel quiet or host-link loss | 120 s |
  | Session cap | 2 h |

  End at the earliest of grant expiry, session expiry, revocation, loss of trust, inactivity and the 2-hour cap. Cookie and DPoP expiry still apply. No automatic reconnect. Every open requires fresh authentication and a new Touch ID check on M5. The displayed deadline must never promise more time than the server can provide.
- [ ] AC-05: On macOS, every native-session end leaves m1's console locked within 5 s. The Persi server enforces this, so it works even if the Persi app is gone:
  - It runs `pmset displaysleepnow`.
  - It confirms `CGSSessionScreenIsLocked`.

  An open is refused unless `sysadminctl -screenLock status` reports `immediate`. If the lock cannot be confirmed, the audit records `relock_failed`, and the next open is refused until someone at m1 clears it.
- [ ] AC-06: While a native session is open on a machine, that machine refuses Persi computer use, live-control capture and agent screenshots. The refusal is enforced in the server and on the desktop.

  M5 likewise refuses Persi computer use and agent screenshots while one of its native sessions is open, so an agent on M5 cannot capture the remote desktop through Persi. An open is refused while Ask Persi live control is running on M5 (`liveControlGate`), and asking for live control during a native session is refused.

  On M5 the bridge listens only on loopback, on a fixed port for that target, only while the session lives. It accepts one connection at a time from the approved OS client. T-10 must prove which process owns the live connection and verify its signing identity. Reject ambiguous, changed or unverifiable peers before forwarding any data. A signature check on a file alone is insufficient.
- [ ] AC-07: The owner can revoke a travel grant at the target or from the approved viewer panel. The target deletes it, ends any session using it and records the revoke. An offline viewer shows a pending revoke until the target confirms it.

  Both ends keep an audit of open, end, device, duration, bytes each way and end reason, with no content, within the 500-entry cap.
- [ ] AC-08: A read-only readiness card per machine changes no setting and lists every gap as a step starting "On <machine>: ...". It shows:
  - the OS and Persi versions, plus the app and service updater state;
  - whether the OS service answers on loopback;
  - sleep on AC, lid and battery;
  - FileVault or LUKS;
  - automatic macOS updates;
  - a pending reboot;
  - time left on the grant and on M5's sign-in;
  - on Linux, linger, greeter suspend, port negotiation, loopback restrictions and network at the greeter. Report unknown where the service lacks visibility. Never invoke `sudo` as a readiness probe.
  - known OS-native routes outside Persi, labeled "not governed by Persi expiry". Report unknown for routes that have not been verified.

## Approach

```mermaid
flowchart LR
  V["Screen Sharing.app or Windows App on M5"] -->|"loopback, fixed port per target, signed client only"| MAIN["Persi main process on M5: listener, Touch ID, heartbeat"]
  MAIN <-->|"MessagePort"| R["Persi renderer on M5: DPoP knock, sealed socket"]
  R -->|"sealed records over the managed tunnel"| S["Persi server on target: relay, grant check, end conditions, re-lock (macOS)"]
  S <--> HOST["Native host: m1 = Persi app; linux-mini = Persi server"]
  HOST -->|"TCP 127.0.0.1"| OS["m1: Apple Screen Sharing :5900 / linux-mini: GNOME Remote Login :3389"]
  C["Connect relay"] -.->|"sign-in and DPoP renewal only"| R
```

### Trust model (D-31)

This keeps the documented screen-sharing model (`docs/studio/screen-sharing.md:397-402`): a program already running as the owner on the machine is not defended against. "No agent path" means Persi offers no RPC, MCP tool, HTTP route or CLI that creates, extends or uses native access from an agent shell.

Against an owner-level process on M5 or on the target, the hard gate is the OS's own sign-in. On m1 that is the account password. On linux-mini it is the RDP credential plus the GDM password. Persi never holds either.

Touch ID on M5 is therefore a local gate, the same as 1519's `personPresent`, and the target cannot verify it. Making it verifiable at the target is the Secure Enclave follow-up.

The readiness card, the docs and the before-travel checklist all say so.

### Where the pieces live

- **M5.**
  - The renderer already holds the DPoP key and the sealed screen-share socket (`apps/web/src/components/screenShare/screenShareBrowser.ts:87-115,311-322`), so it keeps them.
  - The Electron main process owns the loopback listener, the Touch ID prompt and the heartbeat timer.
  - Bytes move between the two over a `MessagePort`. The main process sends the port with `webContents.postMessage`, and the preload hands it to the page with `window.postMessage` and a transfer list, because a port cannot pass through `contextBridge`.
  - The heartbeat runs in the main process, tied to the panel's `WebContents` lifecycle, so Chromium's background throttling cannot cause a `viewer_silent` end. The panel window also sets `backgroundThrottling: false`.
  - Native bridge IPC goes in a new contract file. `packages/contracts/src/ipc.ts` (1,828 lines) is not edited.
- **Target on macOS.**
  - The native host runs in the Persi app. That is where the sealed grant store, the sharing switch and the desktop computer-use gates already live (`apps/desktop/src/screenShare/ScreenShareStore.ts:7-10`).
  - The Persi server, which launchd keeps alive, owns the relay. So it sees every session end, including an app crash. On every end it re-locks m1 (AC-05).
  - While a grant is live, the server reopens the Persi app in the background if it exits (`open -g -b`, so the display does not wake), and the host comes back without a person. Reopen runs only after the re-lock has finished, at most 3 times in 10 minutes, and stops when sharing is turned off, which also clears the hint. The app writes a non-secret "grant live until" date for the server. It is used only to decide whether to reopen the app, never to authorize anything.
  - The sealed store is read through `safeStorage`, which uses the Keychain. Whether it decrypts while m1 is locked is measured in T-10, before the host is built on it.
- **Target on Linux.** The native host runs in the Persi server, a lingering systemd user unit. linux-mini stays logged out at GDM, so no desktop app runs there. The sharing switch is the grant file (owner-owned, 0600) plus Remote Login being enabled. The server deletes the file on revoke.
- **Sockets and routes.** Native records ride the existing guarded host and view sockets. The session kind (`view` or `native`) travels in the signed knock and in the host's `open` message, because `ScreenShareHttp.ts:365` admits the viewer before any hello. The relay admits a native session without a Persi view host on Linux, and beside a Persi view on macOS. `ScreenShareHost.ts` routes a native `open` to the new module, never to `screenShareSession.logic.ts`. No HTTP route is added, and `apps/server/src/server.ts` (1,999 lines) is not edited. The new session kind lives in new modules. `screenShareSession.logic.ts` (1,729 lines) is not edited.
- **Server modules.** Every server-side native module lives in `apps/server/src/screenShare/native/`, behind one barrel that `ScreenShareHttp.ts` and `ScreenShareRelay.ts` import statically. There is no side-effect registration. That keeps `noAgentPath.test.ts:121-163` true: nothing outside `screenShare/` names the relay. The guard test's exact lists gain four named exceptions, and nothing else: `apps/server/src/nativeAccess/LinuxGrantFile.ts`, `apps/server/src/cli/nativeAccess.ts`, `apps/server/src/binCli.ts` (which registers that CLI), and `apps/server/src/environment/ServerEnvironment.ts` (the capability flag). None of them imports the relay.
- **Shared session flag.** A neutral module holds the set of active native sessions that the computer-use gates read. `screenShareImports.test.ts:20-27` forbids screen-share code from importing computer use, and a neutral module keeps that rule.
- **Session lifetime.** Retain both the explicit expiry timer in `ScreenShareHttp.ts` and the revoke and device-trust watch in `EnvironmentAuth.ts`. A 2-hour cap is an upper bound. Reopening goes through the panel and all AC-03 checks. Extending a socket beyond a credential's expiry is outside the current authorization.
- **Re-lock on m1.** `pmset displaysleepnow` combined with the "require password immediately" setting. `PreventUserIdleDisplaySleep` does not block an explicit display sleep. There is no synthetic lock shortcut and no private `SACLockScreenImmediate`. Before coding, measure on m1 with a Persi view open, and record that a Screen Sharing disconnect does not wake the display.
- **Remote Login on linux-mini.** Keep it off pending the owner's decision. Require a local review of the existing firewall and an explicit plan to restrict the fixed RDP port to loopback before enabling the service. Preserve existing management connections. No generic firewall change, new forwarding route or ungoverned fallback is part of this plan. Reject an unverified configuration.
- **Windows App.** The bridge launches it with a temporary `.rdp` file: `full address:s:127.0.0.1:<port>`, and server redirection kept on the same address. The owner accepts the certificate once, after comparing its SHA-256 fingerprint with the one read at linux-mini.

### Order and PRs

**Before implementation.** Resolve the existing card in T-01. The real-client and host checks in T-10 gate the applicable routes. The wire format depends on those measurements. The following split is conditional on the choices and needs review again if changed.

**PR 1, core plus macOS:** T-02 contracts, T-03 pipe core, T-04 sockets and expiry enforcement, T-05 macOS host and re-lock, T-06 computer-use gates, T-07 M5 bridge, T-08 web panel, T-09 web readiness and the linux-mini row (shown only once a machine reports the Linux capability), T-11 docs, then T-12 validation on m1.

**PR 2, Linux:** T-13 Linux host, grant CLI and capability flag, T-14 Linux readiness, then T-15 validation on linux-mini.

The m1 scope depends on 1958 and the owner's decision about a separate OS client. Do not make Linux wait on a second Mac implementation that the owner has not selected.

T-04, T-05, T-13 and T-14 share `screenShare/native/index.ts`. Serialize edits to it. After T-04, work only on selected routes. If both are selected, finish T-05 before T-13. T-04 writes typed stubs, and each later task swaps its stub for a static import. T-02 adds the Linux capability flag to `packages/contracts/src/environment.ts` in PR 1, so T-09 compiles before the Linux host exists.

### Rejected

| Option | Why |
|---|---|
| A second Mac unlock implementation here | 1958 owns the locked user session. A pre-boot login is a different problem and remains excluded. |
| C: Linux portal host | GNOME closes portal sessions at lock and refuses new ones. |
| D: third-party tools | No Persi expiry. Adds a vendor root agent. |
| Per-open Secure Enclave signature in v1 | Needs `keychain-access-groups`, an application identifier and a provisioning profile (Apple TN3137). It also needs the `RunAsNode` fuse off, and the build flips no fuses (`git grep FuseV1Options` finds nothing). Moved to a follow-up. |
| GNOME "Allow Locked Remote Desktop" extension | Disables a security feature. |
| Turning off FileVault | Disables a security feature. |
| TPM or Clevis automatic unlock | Breaks "no automatic unlock". |

### Risks

| Risk | Handling |
|---|---|
| A reachable service does not prove sign-in works through it. | Require an owner test from M5. The 1958 probe did not use Apple Screen Sharing. |
| Apple Screen Sharing (5900) and SSH (22) on m1 accept clients outside Persi: LAN and Tailscale. While they stay open, Persi's expiry and revoke contain nothing; this increment adds a governed, audited route, not containment. Turning the OS service off at m1 is the only hard stop. | D-21 decides. Shown on the readiness card. |
| A process running as the Linux user can write files that user owns. | Treat system privileges as unknown. Do not infer human presence from a sudo result or claim protection from same-user processes. |
| The OS client may use another process for the connection. | Refuse the connection until T-10 establishes a reliable check. Do not drop AC-06. |
| A relay or tunnel outage blocks new opens. A tunnel down for 5 minutes or longer may be reaped (`docs/internals/studio-connect.md:108-143`). | Validation includes a 6-minute outage. |
| A power cut sleeps m1 after 1 minute on battery. linux-mini had 2 unclean stops in its last 4 boots, one lasting 36 hours. | D-32. |
| A confirmed restart or an automatic update can leave m1 at FileVault. | Keep disk protection on. Arrange local recovery before relying on m1. See the local report in `reports/machine-facts.md`. |

**Effort:** 9 to 11 working days for PR 1, 4 to 6 for PR 2, and about 2 days of validation. These are estimates, not measurements. See D-25.

## Decisions

### Asked

- D-18, D-19, D-21 and D-22 were asked on a decision card in this thread on December 19, 2026. They are listed under Open until the owner answers.

### Defaulted (change any before sw-do)

- D-20: Review updates locally before departure. Keep security and update settings unchanged. Plan any needed maintenance while someone is there to sign in again.
- D-23: Grants are absolute and never extended by use. A grant ends on a date chosen at creation, at most 21 days ahead. For this trip it is created on departure day and ends the day after return. A 1-hour choice exists for tests. Reversible.
- D-24: The proposed upper bounds are 2 hours per open and 2 minutes of panel silence. Enforce earlier expiry. Require Touch ID per open, no automatic reconnect, one native session per machine and at most 12 opens per device per 10 minutes.
- D-25: Assess each machine separately at least 3 days before departure. Without a released build and the required real checks, mark it unverified. No fallback is assumed.
- D-26: FileVault stays on. Assume no Persi access after an m1 restart until someone locally signs in.
- D-27: m1 stays on its adapter with the lid open. "Prevent automatic sleeping on power adapter when the display is off" is on. Lock settings are not changed. Reversible.
- D-28: linux-mini's pending reboot happens before travel, at a time the owner picks, with no live thread bound there. `Automatic-Reboot` stays false. Reversible.
- D-29: Record the client, host and service versions for every real test. Recheck after a version change. Leave updaters alone. m1 reported 1.3.6 and linux-mini 1.3.8.
- D-30: Design and code reviews go to Gemini 4 Neon on Copilot (High) first, then on Antigravity. Round 1 ran on Antigravity, because both Copilot accounts were at 100% until January 1, 2027. Reversible.
- D-31: The trust model of `docs/studio/screen-sharing.md:397-402` holds. Owner-level programs are out of scope, and the OS sign-in is the hard gate. "No agent path" means no Persi route, tool or CLI. Reversible.
- D-32: Power. The owner decides at home whether to put a UPS on the router, m1 and linux-mini, and sets linux-mini's firmware "power on after AC loss". Neither is required to ship. Reversible.

### Open (owner, on the card)

- D-18: Does the owner want a separate, expiring connection to OS clients through Persi? The card's wording about changing D-02 is obsolete for the existing Mac viewer. 1958 D-19 covers that case.
  - If selected, the owner signs in only in the OS client's own UI. Keep this separate from a Persi screen view.
  - No extra Mac bridge by default while 1958 is active.
  - Persi relays the OS protocol's bytes without parsing them, and never draws, logs or stores the password.
  - Recommendation for m1 is to validate 1958 first. No grant or new service follows from that choice.
- D-19: linux-mini route? Recommended: GNOME Remote Login, set up at linux-mini with a new credential and TLS certificate, port 3389 fixed, firewalled to loopback, and the local session logged out at GDM. The alternative is Desktop Sharing inside today's logged-in session, which is lost at the first reboot.
- D-21: Existing direct OS routes operate outside Persi. Should the owner rely on them as a separate fallback for this trip?
  - Such a connection cannot establish that a Persi session ends on time.
  - Never assume the OS console is locked when the client disconnects.
  - Leave the existing configuration unchanged pending the decision. These routes cannot satisfy a Persi expiry or revocation check.
  - No policy or service changes without additional authorization.
- D-22: Departure and return dates. They set the D-25 deadline.

## Review

- Reviewer: copilot (gemini-4-neon, high), then antigravity (gemini-4-neon)
- Depth: deep
- Required: yes

Gemini 4 Neon on Antigravity reviewed `f94a3f071`, `ef4a4cf9a`, `31d30c6c6` and `b13503000`. The four rounds returned 11, 9, 5 and 2 findings. The last two file ownership fixes landed in `fa5389378`. These reviews covered the earlier proposal. Recheck the selected design after T-01. Each PR still requires review and green required CI.

## Validation plan

No test window has been booked yet. Coordinate with each machine owner before any live sign-in, lock, sleep, network, logout, update or reboot test. Before each disruptive action run `specweave-studio db query` on that machine and check for bound threads and active turns. Defer when there is any live work at risk. Never open the SQLite file. Use a separate viewer test network and record the actual route. Shorten timers only with the unit-test clock. Release builds have no test overrides.

| Event | On the real machine | Simulated | Real time | Proof limit stated |
|---|---|---|---|---|
| Lock | m1 locked while signed in, through the selected path. Only the owner signs in. Record the client and build. | gate and locked-state tests | none | ordinary lock only, no pre-boot |
| Resume | Persi's view returns within 5 s after sign-in. linux-mini: GDM, sign-in, redirection to the headless session, then disconnect and reconnect resumes it | redirection test with 3 sequential streams | none | per version |
| Re-lock | Verify the chosen path after End, loss of contact and exit of a disposable test instance. Apply AC-05 only to the proposed native session. Use the 1958 policy for its own viewer. | session tests | measure elapsed time | no forced exit of live apps |
| Expiry | Observe real grant expiry and a real session ending at its earliest deadline. Check the 2-hour cap separately when the shorter limits allow it. | fake-clock tests for every deadline and a 21-day grant | record actual times | no 12-day claim from a shortened test |
| Revocation | Revoke a disposable travel grant on each end. Use only a separately approved test device for device removal. Confirm immediate refusal of subsequent opens. | store and session tests | measure close time | no changes to existing owner approvals |
| Reconnect | End, then open again with fresh authentication. | check the 12-open rate limit with a fake clock | measure each open | no rate-limit test on the owner account |
| Sign-in renewal | On M5 use “Sign in again now” for the same account, reopen from the panel, verify no new device approval is needed | machine retention on day 6 | none so far | no account was used in the simulation |
| Sleep | m1 on AC, display off and console locked. Observe reachability at 0, 12 and 24 hours. | none | 24 h planned | this checks display sleep only. No 12-day inference. |
| Network loss | Use an isolated test network and coordinate with the owners. Confirm reconnection after a short outage and one exceeding 5 minutes. Never disconnect a shared router or a live machine. | host-link tests | record actual outage | no general ISP guarantee |
| Reboot | linux-mini: a real reboot, reachable with nobody logged in. m1: one restart, no access until login (stated limit) | none | about 10 min each | an unattended macOS update restart and a power outage are not proven |
| Agent refusal | during a native session, computer use, live control and agent screenshots on the target are refused | gate tests | none | under D-31, owner processes outside Persi are not covered |

## Tasks

App paths start at the umbrella root. Run app tests in the verification copy through `specweave-studio checks run -- <command>`. The dependency list reflects the proposed routes. T-01 must update it if a route changes.

### T-01 Record the owner's answers and apply them
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: .specweave/increments/1960-away-access-locked-machines/spec.md, .specweave/increments/1960-away-access-locked-machines/reports/before-travel.md, .specweave/increments/1960-away-access-locked-machines/reports/machine-facts.md | Test: specweave verify 1960-away-access-locked-machines

### T-02 Native access contracts: session kind, stream records, grants, end reasons, bridge IPC
- AC: AC-02, AC-04 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/nativeAccess.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/nativeAccess.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/nativeAccessIpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/screenShare.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/environment.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run packages/contracts/src/nativeAccess.test.ts
**Dependencies**: T-01, T-10

### T-03 Sealed pipe core: sequential streams, backpressure, byte counts, end reasons, no logging
- AC: AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/shared/src/nativePipe.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/nativePipe.test.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/nativeSessionFlag.ts, repositories/anton-abyzov/specwithcode/packages/shared/package.json | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run packages/shared/src/nativePipe.test.ts
**Dependencies**: T-02

### T-04 Sockets: native session kind on the guarded sockets, credential expiry and reconnect, relay admission, agent-path guard, and the `screenShare/native/` barrel with typed stubs that T-05, T-13 and T-14 fill
- AC: AC-01, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareHttp.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareRelay.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/ScreenShareRelay.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/screenShareDpopLifetime.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/noAgentPath.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/index.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/server/src/screenShare
**Dependencies**: T-03

### T-05 macOS native host in the app, desktop readiness probes, server re-lock and app reopen on every end
- AC: AC-02, AC-03, AC-05, AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/nativeHost.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/nativeHost.session.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareHost.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/ScreenShareStore.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/screenShare.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareReadiness.logic.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/screenShare/screenShareReadiness.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/macRelock.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/macRelock.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/macAppReopen.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/macAppReopen.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/index.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/desktop/src/screenShare/nativeHost.session.test.ts apps/desktop/src/screenShare/ScreenShareStore.test.ts apps/desktop/src/screenShare/screenShareReadiness.logic.test.ts apps/server/src/screenShare/native
**Dependencies**: T-04

### T-06 Refuse computer use, live control and agent screenshots during a native session
- AC: AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/computerUse/ComputerUseBroker.ts, repositories/anton-abyzov/specwithcode/apps/server/src/liveAgent/LiveAgentHttp.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/computerUse.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/window/liveControlGate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/computerUse/nativeSessionRefusal.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/server/src/computerUse/nativeSessionRefusal.test.ts
**Dependencies**: T-03

### T-07 M5 bridge: Touch ID per open, fixed-port listener, peer signature check, MessagePort, main-process heartbeat, `.rdp` and `vnc://` launch
- AC: AC-03, AC-04, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/desktop/src/nativeAccess/nativePipeBridge.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/nativeAccess/nativePipeBridge.test.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/nativeAccess/loopbackPeer.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/methods/nativePipe.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/channels.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/ipc/DesktopIpcHandlers.ts, repositories/anton-abyzov/specwithcode/apps/desktop/src/preload.ts, repositories/anton-abyzov/specwithcode/apps/web/src/vite-env.d.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/desktop/src/nativeAccess
**Dependencies**: T-03

### T-08 Web: placard button, native panel with countdown, End and Revoke, grant settings and audit
- AC: AC-02, AC-03, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/NativeAccessPanel.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/nativeAccessPanel.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/nativeAccessPanel.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareBrowser.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenViewer.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/ScreenShareSettings.tsx | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/web/src/components/screenShare
**Dependencies**: T-02, T-07

### T-09 Web readiness card (read-only) and linux-mini's Machines-row entry point
- AC: AC-03, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareReadiness.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/screenShareReadiness.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/MachineScreenReadiness.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/screenShare/linuxMachineRow.tsx | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/web/src/components/screenShare/screenShareReadiness.logic.test.ts
**Dependencies**: T-02, T-08

### T-10 Measure before coding: re-lock on macOS 27.3 with a view open; Screen Sharing and Windows App on a loopback port, with the peer found by `lsof` and checked by `codesign`; `safeStorage` while m1 is locked; GNOME redirection over a relayed loopback port
- AC: AC-04, AC-05 | Files: .specweave/increments/1960-away-access-locked-machines/reports/measurements.md | Test: test -s .specweave/increments/1960-away-access-locked-machines/reports/measurements.md

### T-11 Docs: what works while locked and after a restart, the trust model, ungoverned OS paths, the lost-M5 runbook
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/docs/studio/screen-sharing.md, repositories/anton-abyzov/specwithcode/docs/studio/away-access.md, repositories/anton-abyzov/specwithcode/docs/internals/studio-connect.md | Test: grep -q "not governed by Persi" repositories/anton-abyzov/specwithcode/docs/studio/away-access.md && grep -q "lost" repositories/anton-abyzov/specwithcode/docs/studio/away-access.md
**Dependencies**: T-01, T-10

### T-12 Validate on m1 (macOS 27.3)
- AC: AC-03, AC-04, AC-05, AC-06, AC-07 | Files: .specweave/increments/1960-away-access-locked-machines/reports/validation-m1.md | Test: test -s .specweave/increments/1960-away-access-locked-machines/reports/validation-m1.md
**Dependencies**: T-05, T-06, T-07, T-08, T-09, T-11

### T-13 Linux native host in the server, owner-only grant file, local-console grant CLI, Linux capability flag
- AC: AC-01, AC-02, AC-03, AC-04, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/LinuxNativeHost.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/LinuxNativeHost.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/nativeAccess/LinuxGrantFile.ts, repositories/anton-abyzov/specwithcode/apps/server/src/nativeAccess/LinuxGrantFile.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/nativeAccess.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/nativeAccess.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/binCli.ts, repositories/anton-abyzov/specwithcode/apps/server/src/environment/ServerEnvironment.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/index.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/noAgentPath.test.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/server/src/screenShare/native/LinuxNativeHost.test.ts apps/server/src/nativeAccess apps/server/src/cli/nativeAccess.test.ts
**Dependencies**: T-04

### T-14 Linux readiness (read-only)
- AC: AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/linuxReadiness.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/linuxReadiness.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/screenShare/native/index.ts | Test: cd repositories/anton-abyzov/specwithcode && npx vp test run apps/server/src/screenShare/native/linuxReadiness.test.ts
**Dependencies**: T-13

### T-15 Validate on linux-mini (Ubuntu 26.04.1)
- AC: AC-01, AC-03, AC-04, AC-08 | Files: .specweave/increments/1960-away-access-locked-machines/reports/validation-linux-mini.md | Test: test -s .specweave/increments/1960-away-access-locked-machines/reports/validation-linux-mini.md
**Dependencies**: T-06, T-07, T-08, T-09, T-11, T-14

Verify and close 1960.
