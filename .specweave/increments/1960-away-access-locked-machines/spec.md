# 1960 Shared Desktop away access to locked machines through the OS's own sign-in

SpecWeave moved this increment from `1957-away-access-locked-machines` on December 19, 2026. The owner card and four plan reviews use the original number. The unrelated board work on `main` keeps 1957.

## Problem

Anton will be away for 11 to 12 days. He wants to see and control m1 (MacBook Pro, macOS 27.3) and linux-mini (Ubuntu 26.04.1, GNOME 50.1 Wayland) from M5, including while they are locked, and to sign in only in ways the OS itself provides.

Persi cannot do this today. All code facts below are from app `origin/main` `07e988ce62`, December 18, 2026.

- **m1 locked:** Persi's viewer shows the "m1 is locked" placard and disables Request control. That is 1490 D-02 working as designed: Persi never sends the lock screen and never unlocks. Only a person at m1 brings the picture back. See `apps/desktop/src/screenShare/screenShareSession.logic.ts:985-993`, `native/screen-control/Gate.swift:61-80`, and the screenshot the coordinator attached on December 18, 2026.
- **m1 restart or app quit:**
  - FileVault is on and automatic login is off.
  - Persi's screen host lives in the Electron app, and the app is not a login item.
  - So a restart, a crash or an update-on-quit ends viewing until someone signs in at m1.
  - macOS updates install by themselves. The December 16 reboot followed the 27.3 install. Two later reboots, on December 16 and December 17, have no visible cause.
- **m1 time limits:**
  - A Persi view over Connect ends when the viewer's 1-hour DPoP session expires, between 1 and 60 minutes after it opens. The socket races `expiresAtMs` (`apps/server/src/screenShare/ScreenShareHttp.ts:219,396-400`), and `DPOP_SESSION_TTL` is 1 hour (`apps/server/src/auth/EnvironmentAuthPolicy.ts:17`). So the 2-hour cap is never reached over Connect.
  - View and control grants end 30 days after their last use.
  - The M5 Connect sign-in lasts a fixed 7 days.
- **linux-mini:**
  - Persi has no Linux host (`SCREEN_SHARE_SUPPORTED_PLATFORMS = ["darwin"]`).
  - Its screen never locks, but after any reboot it waits at GDM with nobody logged in.
  - A reboot has been pending since December 10.

Both OSes ship a supported route to their own lock and login screens: Apple Screen Sharing and GNOME Remote Login. Both ask for the password in the OS's own UI, and Persi reaches neither.

Evidence, all in this increment's `reports/` folder:
- `machine-facts.md`: both machines, read-only, December 19.
- `research-design.md`: OS facilities and current Persi behavior, with sources.
- `critique.md`: completeness gaps.
- `reviews/review-gemini-4-neon-1.md` to `-4.md`: design review rounds 1 to 4, each "fix first". All findings are folded in below.

## Scope

**In:**
- "Sign in remotely" (native access): an owner-only, opt-in, expiring Persi pipe from the Persi panel on M5 to one fixed OS service:
  - m1: Apple Screen Sharing at `127.0.0.1:5900`;
  - linux-mini: GNOME Remote Login (RDP) at `127.0.0.1:3389`.
- Grants created at the machine, fresh authentication for every open, end conditions, revocation and an audit log.
- Re-locking m1 after each session.
- Pausing agent screen access on the target during a session.
- Fixing the 1-hour DPoP cut so that a Connect socket, a Persi view included, runs up to its 2-hour cap.
- A read-only readiness card per machine.
- Docs.
- Validation on the real m1 and linux-mini.
- A before-travel checklist that the owner carries out at each machine.

**Out:**
- Persi drawing or typing into a lock screen or login window (Option A: a pre-login agent plus an Apple entitlement). That reverses D-02 and cannot be built before travel.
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

  With a live grant, Persi's Locked placard offers "Sign in with Screen Sharing" (m1) or "Sign in with Remote Login" (linux-mini), which starts this flow. linux-mini has no Persi view, so its entry point is its row in Persi Settings > Machines. Without a grant, the placard and the row are unchanged.
- [ ] AC-04: The pipe carries only sealed records over the existing guarded screen-share sockets, through the managed tunnel, with no TURN.
  - Within one native session it carries sequential TCP streams, one at a time: 1 on macOS, and up to 4 on Linux for GNOME Remote Login's 3-connection server redirection. A session with no open stream for 15 s ends, so closing Screen Sharing.app or Windows App ends it.
  - Flow control is end to end, by credit: each side grants the other a window of at most 256 KiB, and a sender stops reading its TCP socket when its credit runs out. The relay never holds more than the windows, far below its 8 MiB limit.
  - Its code imports no logger and writes no file.
  - No Persi screen has a field for an OS password.

  End bounds:

  | End | Bound |
  |---|---|
  | Stop, revoke, grant expiry, sharing off | 2 s |
  | Device removal | 5 s, the existing device-trust check |
  | OS viewer closed (no open stream) | 15 s |
  | Panel quiet or host-link loss | 120 s |
  | Session cap | 2 h |

  Every Connect screen-share socket on a DPoP session, Persi views included, runs until revoke, device refusal or the 2-hour cap. A socket on a browser-cookie session still ends at its expiry. There is no automatic reconnect, and every new open needs a new Touch ID.
- [ ] AC-05: On macOS, every native-session end leaves m1's console locked within 5 s. The Persi server enforces this, so it works even if the Persi app is gone:
  - It runs `pmset displaysleepnow`.
  - It confirms `CGSSessionScreenIsLocked`.

  An open is refused unless `sysadminctl -screenLock status` reports `immediate`. If the lock cannot be confirmed, the audit records `relock_failed`, and the next open is refused until someone at m1 clears it.
- [ ] AC-06: While a native session is open on a machine, that machine refuses Persi computer use, live-control capture and agent screenshots. The refusal is enforced in the server and on the desktop.

  M5 likewise refuses Persi computer use and agent screenshots while one of its native sessions is open, so an agent on M5 cannot capture the remote desktop through Persi. An open is refused while Ask Persi live control is running on M5 (`liveControlGate`), and asking for live control during a native session is refused.

  On M5, the bridge listens on a fixed loopback port for that target. The port is open only while the session lives. It accepts one connection at a time, and only from a process that passes Apple's designated requirement for Screen Sharing or Microsoft's for Windows App. It finds the peer with `lsof` and checks it with `codesign --verify -R`, both measured in T-10.
- [ ] AC-07: The viewer can revoke the grant. The target then deletes it, ends the session and records the revoke.

  Both ends keep an audit of open, end, device, duration, bytes each way and end reason, with no content, within the 500-entry cap.
- [ ] AC-08: A read-only readiness card per machine changes no setting and lists every gap as a step starting "On <machine>: ...". It shows:
  - the OS and Persi versions, and whether every Persi updater is paused (app and service updater);
  - whether the OS service answers on loopback;
  - sleep on AC, lid and battery;
  - FileVault or LUKS;
  - automatic macOS updates;
  - a pending reboot;
  - time left on the grant and on M5's sign-in;
  - on Linux: linger, greeter suspend, port negotiation off, whether 3389 is firewalled to loopback, whether `sudo -n true` fails, and network at the greeter;
  - every OS-native path reachable outside Persi (m1's 5900 and 22 over Tailscale today), labeled "not governed by Persi expiry".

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
- **Shared session flag.** A neutral module holds the "native session active" flag that the computer-use gates read. `screenShareImports.test.ts:20-27` forbids screen-share code from importing computer use, and a neutral module keeps that rule.
- **DPoP fix.** For DPoP sessions, `ScreenShareHttp.ts` replaces the expiry race with the existing revoke and device-trust watch (`apps/server/src/auth/EnvironmentAuth.ts:1775-1789`), bounded by `SCREEN_SHARE_SESSION_MAX_MS`. This also fixes today's Persi views over Connect.
- **Re-lock on m1.** `pmset displaysleepnow` combined with the "require password immediately" setting. `PreventUserIdleDisplaySleep` does not block an explicit display sleep. There is no synthetic lock shortcut and no private `SACLockScreenImmediate`. Before coding, measure on m1 with a Persi view open, and record that a Screen Sharing disconnect does not wake the display.
- **Remote Login on linux-mini.** It listens on every interface (`[::]:3389`), and port negotiation is on by default. Before travel (owner, at linux-mini), run `grdctl --system rdp set-port 3389` and `grdctl --system rdp disable-port-negotiation`, and firewall 3389 to loopback. The fallback then runs through SSH over Tailscale: `ssh -L 53389:127.0.0.1:3389 linux-mini`. SSH keys govern that route.
- **Windows App.** The bridge launches it with a temporary `.rdp` file: `full address:s:127.0.0.1:<port>`, and server redirection kept on the same address. The owner accepts the certificate once, after comparing its SHA-256 fingerprint with the one read at linux-mini.

### Order and PRs

**First, before any code:** T-10 measurements on m1 and linux-mini. Their results can change the wire format.

**PR 1, core plus macOS:** T-02 contracts, T-03 pipe core, T-04 sockets and DPoP fix, T-05 macOS host and re-lock, T-06 computer-use gates, T-07 M5 bridge, T-08 web panel, T-09 web readiness and the linux-mini row (shown only once a machine reports the Linux capability), T-11 docs, then T-12 validation on m1.

**PR 2, Linux:** T-13 Linux host, grant CLI and capability flag, T-14 Linux readiness, then T-15 validation on linux-mini.

m1 goes first, because its host, grants and relay already exist.

T-04, T-05, T-13 and T-14 all edit `screenShare/native/index.ts`, so they run in that order and never in parallel. T-04 writes typed stubs, and each later task swaps its stub for a static import. T-02 adds the Linux capability flag to `packages/contracts/src/environment.ts` in PR 1, so T-09 compiles before the Linux host exists.

### Rejected

| Option | Why |
|---|---|
| A: Persi draws the lock screen or login window | Reverses D-02. Needs a root pre-login agent and the `persistent-content-capture` entitlement. Keyboard input at the login window is unmeasured. 20 to 30 days. |
| C: Linux portal host | GNOME closes portal sessions at lock and refuses new ones. |
| D: third-party tools | No Persi expiry. Adds a vendor root agent. |
| Per-open Secure Enclave signature in v1 | Needs `keychain-access-groups`, an application identifier and a provisioning profile (Apple TN3137). It also needs the `RunAsNode` fuse off, and the build flips no fuses (`git grep FuseV1Options` finds nothing). Moved to a follow-up. |
| GNOME "Allow Locked Remote Desktop" extension | Disables a security feature. |
| Turning off FileVault | Disables a security feature. |
| TPM or Clevis automatic unlock | Breaks "no automatic unlock". |

### Risks

| Risk | Handling |
|---|---|
| Typing at the macOS lock screen over Screen Sharing works widely, but Apple does not document it. | Measured on m1. |
| Apple Screen Sharing (5900) and SSH (22) on m1 accept clients outside Persi: LAN and Tailscale. While they stay open, Persi's expiry and revoke contain nothing; this increment adds a governed, audited route, not containment. Turning the OS service off at m1 is the only hard stop. | D-21 decides. Shown on the readiness card. |
| Under D-31, an owner-level process on linux-mini can write the grant file, and `anton` there appears to have passwordless sudo. | The before-travel checklist recommends removing passwordless sudo (live auth, owner at the machine). Readiness shows whether `sudo -n true` fails. |
| The loopback peer check on M5 may need `proc_pidfdinfo` (public libproc). | If it proves unreliable, AC-06 falls back to the D-31 statement, and the review hears about it. |
| A relay or tunnel outage blocks new opens. A tunnel down for 5 minutes or longer may be reaped (`docs/internals/studio-connect.md:108-143`). | Validation includes a 6-minute outage. |
| A power cut sleeps m1 after 1 minute on battery. linux-mini had 2 unclean stops in its last 4 boots, one lasting 36 hours. | D-32. |
| Two unexplained m1 reboots on December 16 and 17. One more ends m1 access for the trip. | Before-travel check of the shutdown cause and panic logs, read-only. |

**Effort:** 9 to 11 working days for PR 1, 4 to 6 for PR 2, and about 2 days of validation. These are estimates, not measurements. See D-25.

## Decisions

### Asked

- D-18, D-19, D-21 and D-22 were asked on a decision card in this thread on December 19, 2026. They are listed under Open until the owner answers.

### Defaulted (change any before sw-do)

- D-20: m1 updates for the trip. Install every pending update at m1 before travel. Then turn off "Install macOS updates" until return, and keep Security Responses on. The owner does this at m1. Reversible.
- D-23: Grants are absolute and never extended by use. A grant ends on a date chosen at creation, at most 21 days ahead. For this trip it is created on departure day and ends the day after return. A 1-hour choice exists for tests. Reversible.
- D-24: Same session rules as today's screen sharing: at most 2 hours, an end after 2 minutes of panel quiet, Touch ID per open, no automatic reconnect, one native session per machine, and 12 opens per device per 10 minutes. Reversible.
- D-25: If PR 1 is not merged, released, installed on M5 and m1, and validated on m1 at least 3 days before departure, the trip goes without Persi native access, on the D-21 fallback. Reversible.
- D-26: FileVault stays on. An unplanned m1 restart ends m1 access until return. Reversible.
- D-27: m1 stays on its adapter with the lid open. "Prevent automatic sleeping on power adapter when the display is off" is on. Lock settings are not changed. Reversible.
- D-28: linux-mini's pending reboot happens before travel, at a time the owner picks, with no live thread bound there. `Automatic-Reboot` stays false. Reversible.
- D-29: Every Persi updater is paused for the trip on M5, m1 and linux-mini, with all three on one version. That covers the app's auto-update and the service updater agent; m1 runs `com.specweave.studio.m1.updater` every 600 s. Today m1 has 1.3.6 and linux-mini has 1.3.8. Reversible.
- D-30: Design and code reviews go to Gemini 4 Neon on Copilot (High) first, then on Antigravity. Round 1 ran on Antigravity, because both Copilot accounts were at 100% until January 1, 2027. Reversible.
- D-31: The trust model of `docs/studio/screen-sharing.md:397-402` holds. Owner-level programs are out of scope, and the OS sign-in is the hard gate. "No agent path" means no Persi route, tool or CLI. Reversible.
- D-32: Power. The owner decides at home whether to put a UPS on the router, m1 and linux-mini, and sets linux-mini's firmware "power on after AC loss". Neither is required to ship. Reversible.

### Open (owner, on the card)

- D-18: Amend D-02?
  - Under the amendment, a session that Persi carries as a sealed byte pipe to the OS's own Screen Sharing or Remote Login may show the OS's own lock screen or login window, and the owner types his password into that OS UI.
  - Persi's own viewer still never sends the lock screen.
  - Persi relays the OS protocol's bytes without parsing them, and never draws, logs or stores the password.
  - Recommended: yes.
- D-19: linux-mini route? Recommended: GNOME Remote Login, set up at linux-mini with a new credential and TLS certificate, port 3389 fixed, firewalled to loopback, and the local session logged out at GDM. The alternative is Desktop Sharing inside today's logged-in session, which is lost at the first reboot.
- D-21: Keep the ungoverned paths for the trip? m1's Screen Sharing (5900) and SSH (22) are already reachable from M5 over Tailscale, outside Persi.
  - This is an exception to "no indefinite session", not a way to meet it.
  - There is no expiry, and m1 stays unlocked after a disconnect until it locks.
  - Recommended: keep them as the trip fallback, lock m1 with Ctrl-Cmd-Q before disconnecting, and review after return.
  - Alternatives: block 5900 and 22 on the tailnet once the Persi path is verified, or turn Screen Sharing off.
- D-22: Departure and return dates. They set the D-25 deadline.

## Review

- Reviewer: copilot (gemini-4-neon, high), then antigravity (gemini-4-neon)
- Depth: deep
- Required: yes

Design review history: 4 rounds on Gemini 4 Neon on Antigravity, December 19, 2026, at `f94a3f071`, `ef4a4cf9a`, `31d30c6c6` and `b13503000`. Findings went 11, then 9, then 5, then 2. Every finding is folded in. Round 4 left two task-file blockers and nothing else, and both are fixed at `fa5389378`. The app stopped automatic rounds after round 4. No high or critical design finding is open. Code review rounds run on each PR.

## Validation plan

Tests on m1 and linux-mini are scheduled with the owner. Before any lock, sleep, network, logout, update or reboot test on a machine, run `specweave-studio db query` and confirm that no thread is bound there and no agent turn is running. Never open the sqlite file. Viewer tests run from M5 on a phone hotspot, so the path goes through Connect and the tunnel, not the LAN. Timers are shortened only in unit tests, with the fake clock. Release builds have no test overrides.

| Event | On the real machine | Simulated | Real time | Proof limit stated |
|---|---|---|---|---|
| Lock | m1 locked: placard in Persi's view; the native session shows Apple's lock screen; sign-in works | gate and placard tests | none | macOS 27.3 and Ubuntu 26.04.1 only |
| Resume | Persi's view returns within 5 s after sign-in. linux-mini: GDM, sign-in, redirection to the headless session, then disconnect and reconnect resumes it | redirection test with 3 sequential streams | none | per version |
| Re-lock | m1 locked within 5 s after End, quiet, Wi-Fi loss, and the app killed mid-session; also with a Persi view open | session tests | none | the mechanism is named |
| Expiry | a real 1-hour grant expires. A real 2-hour native session and a real 2-hour Persi view over Connect both end with `time_limit` | each end condition with a fake clock; the 21-day grant | 1 h, 2 h | the 21-day expiry is not watched in real time |
| Revocation | revoke from M5 and measure the close; remove the grant at m1; remove M5 as a device from the phone and measure the close (lost-M5 runbook) | store and session tests | none | under D-31, an owner process could undo a Linux revoke |
| Reconnect | End, then reopen: Touch ID again. Exceed 12 opens in 10 minutes on purpose | session tests | none | none |
| Sign-in renewal | sign out and in on M5, then open with no prompt at m1 | none | none | the plan fails if the device key changes |
| Sleep | m1 on AC, display off, lock on: reachable at 0, 12 and 24 h | none | 24 h | 12 days not proven; lid close not tested |
| Network loss | M5 Wi-Fi toggle; m1 Wi-Fi off for 60 s; router off for 6 minutes (past the 5-minute tunnel reaper) | host-link tests | about 10 min | ISP outages not simulated |
| Reboot | linux-mini: a real reboot, reachable with nobody logged in. m1: one restart, no access until login (stated limit) | none | about 10 min each | an unattended macOS update restart and a power outage are not proven |
| Agent refusal | during a native session, computer use, live control and agent screenshots on the target are refused | gate tests | none | under D-31, owner processes outside Persi are not covered |

## Tasks

`P` is `repositories/anton-abyzov/specwithcode`. Test commands run inside a checks copy, through `specweave-studio checks run -- <command>`.

### T-01 Record the owner's answers and apply them
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: .specweave/increments/1960-away-access-locked-machines/spec.md, .specweave/increments/1960-away-access-locked-machines/reports/before-travel.md | Test: specweave verify 1960-away-access-locked-machines

### T-02 Native access contracts: session kind, stream records, grants, end reasons, bridge IPC
- AC: AC-02, AC-04 | Files: P/packages/contracts/src/nativeAccess.ts, P/packages/contracts/src/nativeAccess.test.ts, P/packages/contracts/src/nativeAccessIpc.ts, P/packages/contracts/src/index.ts, P/packages/contracts/src/screenShare.ts, P/packages/contracts/src/environment.ts | Test: cd P && npx vp test run packages/contracts/src/nativeAccess.test.ts

### T-03 Sealed pipe core: sequential streams, backpressure, byte counts, end reasons, no logging
- AC: AC-04, AC-06 | Files: P/packages/shared/src/nativePipe.ts, P/packages/shared/src/nativePipe.test.ts, P/packages/shared/src/nativeSessionFlag.ts, P/packages/shared/package.json | Test: cd P && npx vp test run packages/shared/src/nativePipe.test.ts

### T-04 Sockets: native session kind on the guarded sockets, DPoP lifetime fix, relay admission, agent-path guard, and the `screenShare/native/` barrel with typed stubs that T-05, T-13 and T-14 fill
- AC: AC-01, AC-03, AC-04 | Files: P/apps/server/src/screenShare/ScreenShareHttp.ts, P/apps/server/src/screenShare/ScreenShareRelay.ts, P/apps/server/src/screenShare/ScreenShareRelay.test.ts, P/apps/server/src/screenShare/screenShareDpopLifetime.test.ts, P/apps/server/src/screenShare/noAgentPath.test.ts, P/apps/server/src/screenShare/native/index.ts | Test: cd P && npx vp test run apps/server/src/screenShare

### T-05 macOS native host in the app, desktop readiness probes, server re-lock and app reopen on every end
- AC: AC-02, AC-03, AC-05, AC-07, AC-08 | Files: P/apps/desktop/src/screenShare/nativeHost.logic.ts, P/apps/desktop/src/screenShare/nativeHost.session.test.ts, P/apps/desktop/src/screenShare/ScreenShareHost.ts, P/apps/desktop/src/screenShare/ScreenShareStore.ts, P/apps/desktop/src/screenShare/ScreenShareStore.test.ts, P/apps/desktop/src/ipc/methods/screenShare.ts, P/apps/desktop/src/screenShare/screenShareReadiness.logic.ts, P/apps/desktop/src/screenShare/screenShareReadiness.logic.test.ts, P/apps/server/src/screenShare/native/macRelock.ts, P/apps/server/src/screenShare/native/macRelock.test.ts, P/apps/server/src/screenShare/native/macAppReopen.ts, P/apps/server/src/screenShare/native/macAppReopen.test.ts, P/apps/server/src/screenShare/native/index.ts | Test: cd P && npx vp test run apps/desktop/src/screenShare/nativeHost.session.test.ts apps/desktop/src/screenShare/ScreenShareStore.test.ts apps/desktop/src/screenShare/screenShareReadiness.logic.test.ts apps/server/src/screenShare/native

### T-06 Refuse computer use, live control and agent screenshots during a native session
- AC: AC-06 | Files: P/apps/server/src/computerUse/ComputerUseBroker.ts, P/apps/server/src/liveAgent/LiveAgentHttp.ts, P/apps/desktop/src/ipc/methods/computerUse.ts, P/apps/desktop/src/window/liveControlGate.ts, P/apps/server/src/computerUse/nativeSessionRefusal.test.ts | Test: cd P && npx vp test run apps/server/src/computerUse/nativeSessionRefusal.test.ts

### T-07 M5 bridge: Touch ID per open, fixed-port listener, peer signature check, MessagePort, main-process heartbeat, `.rdp` and `vnc://` launch
- AC: AC-03, AC-04, AC-06 | Files: P/apps/desktop/src/nativeAccess/nativePipeBridge.ts, P/apps/desktop/src/nativeAccess/nativePipeBridge.test.ts, P/apps/desktop/src/nativeAccess/loopbackPeer.ts, P/apps/desktop/src/ipc/methods/nativePipe.ts, P/apps/desktop/src/ipc/channels.ts, P/apps/desktop/src/ipc/DesktopIpcHandlers.ts, P/apps/desktop/src/preload.ts, P/apps/web/src/vite-env.d.ts | Test: cd P && npx vp test run apps/desktop/src/nativeAccess

### T-08 Web: placard button, native panel with countdown, End and Revoke, grant settings and audit
- AC: AC-02, AC-03, AC-07 | Files: P/apps/web/src/components/screenShare/NativeAccessPanel.tsx, P/apps/web/src/components/screenShare/nativeAccessPanel.logic.ts, P/apps/web/src/components/screenShare/nativeAccessPanel.logic.test.ts, P/apps/web/src/components/screenShare/screenShareBrowser.ts, P/apps/web/src/components/screenShare/ScreenViewer.tsx, P/apps/web/src/components/screenShare/ScreenShareSettings.tsx | Test: cd P && npx vp test run apps/web/src/components/screenShare

### T-09 Web readiness card (read-only) and linux-mini's Machines-row entry point
- AC: AC-03, AC-08 | Files: P/apps/web/src/components/screenShare/screenShareReadiness.logic.ts, P/apps/web/src/components/screenShare/screenShareReadiness.logic.test.ts, P/apps/web/src/components/screenShare/MachineScreenReadiness.tsx, P/apps/web/src/components/screenShare/linuxMachineRow.tsx | Test: cd P && npx vp test run apps/web/src/components/screenShare/screenShareReadiness.logic.test.ts

### T-10 Measure before coding: re-lock on macOS 27.3 with a view open; Screen Sharing and Windows App on a loopback port, with the peer found by `lsof` and checked by `codesign`; `safeStorage` while m1 is locked; GNOME redirection over a relayed loopback port
- AC: AC-04, AC-05 | Files: .specweave/increments/1960-away-access-locked-machines/reports/measurements.md | Test: test -s .specweave/increments/1960-away-access-locked-machines/reports/measurements.md

### T-11 Docs: what works while locked and after a restart, the trust model, ungoverned OS paths, the lost-M5 runbook
- AC: AC-08 | Files: P/docs/studio/screen-sharing.md, P/docs/studio/away-access.md, P/docs/internals/studio-connect.md | Test: grep -q "not governed by Persi" P/docs/studio/away-access.md && grep -q "lost" P/docs/studio/away-access.md

### T-12 Validate on m1 (macOS 27.3)
- AC: AC-03, AC-04, AC-05, AC-06, AC-07 | Files: .specweave/increments/1960-away-access-locked-machines/reports/validation-m1.md | Test: test -s .specweave/increments/1960-away-access-locked-machines/reports/validation-m1.md

### T-13 Linux native host in the server, owner-only grant file, local-console grant CLI, Linux capability flag
- AC: AC-01, AC-02, AC-03, AC-04, AC-07 | Files: P/apps/server/src/screenShare/native/LinuxNativeHost.ts, P/apps/server/src/screenShare/native/LinuxNativeHost.test.ts, P/apps/server/src/nativeAccess/LinuxGrantFile.ts, P/apps/server/src/nativeAccess/LinuxGrantFile.test.ts, P/apps/server/src/cli/nativeAccess.ts, P/apps/server/src/cli/nativeAccess.test.ts, P/apps/server/src/binCli.ts, P/apps/server/src/environment/ServerEnvironment.ts, P/apps/server/src/screenShare/native/index.ts, P/apps/server/src/screenShare/noAgentPath.test.ts | Test: cd P && npx vp test run apps/server/src/screenShare/native/LinuxNativeHost.test.ts apps/server/src/nativeAccess apps/server/src/cli/nativeAccess.test.ts

### T-14 Linux readiness (read-only)
- AC: AC-08 | Files: P/apps/server/src/screenShare/native/linuxReadiness.ts, P/apps/server/src/screenShare/native/linuxReadiness.test.ts, P/apps/server/src/screenShare/native/index.ts | Test: cd P && npx vp test run apps/server/src/screenShare/native/linuxReadiness.test.ts

### T-15 Validate on linux-mini (Ubuntu 26.04.1)
- AC: AC-01, AC-03, AC-04, AC-08 | Files: .specweave/increments/1960-away-access-locked-machines/reports/validation-linux-mini.md | Test: test -s .specweave/increments/1960-away-access-locked-machines/reports/validation-linux-mini.md

Verify and close 1960.
