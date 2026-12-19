# 1957 Shared Desktop away access to locked machines through the OS's own sign-in

## Problem

Anton will be away for 11 to 12 days and wants to see and control m1 (MacBook Pro, macOS 27.3) and linux-mini (Ubuntu 26.04.1, GNOME 50.1 Wayland) from M5, including while they are locked, with sign-in the OS itself offers.

Persi cannot do this today:

- **m1, locked:** Persi's viewer shows the "m1 is locked" placard, with Request control disabled. This is 1490 D-02 working as designed: Persi never sends the lock screen and never unlocks. Only a person at m1 can bring the picture back (`apps/desktop/src/screenShare/screenShareSession.logic.ts:985-993`, `native/screen-control/Gate.swift:61-80`; the screenshot attached by the coordinator, December 18, 2026).
- **m1, restart or app quit:** FileVault is on and automatic login is off. Persi's host lives in the Electron app, which is not a login item. Any restart, crash or update-on-quit therefore ends viewing until someone signs in at m1. macOS updates install by themselves there: the December 16 reboot followed the 27.3 install.
- **m1, longer gaps:** a session lasts at most 2 hours. View and control grants end 30 days after last use. The M5 Connect sign-in lasts a fixed 7 days. A device that M5 shows as new needs a code answered at m1.
- **linux-mini:** Persi has no Linux host (`SCREEN_SHARE_SUPPORTED_PLATFORMS = ["darwin"]`). Its screen never locks, but after any reboot it waits at GDM with nobody logged in. A reboot has been pending since December 10.

Evidence:
- `reports/machine-facts.md`: both machines, read-only, December 19, 2026.
- `reports/research-design.md`: OS facilities and current Persi behavior, with sources.
- `reports/critique.md`: gaps in the first draft, all folded in below.

Both OSes have a supported route to their own lock and login screens: Apple Screen Sharing and GNOME Remote Login. Both ask for the password in the OS's own UI. Persi can reach neither.

## Scope

**In:**
- **"Sign in remotely" (native access):** an owner-only, opt-in, expiring Persi pipe from the Persi panel on M5 to one fixed OS service. On m1 that is Apple Screen Sharing at `127.0.0.1:5900`. On linux-mini it is GNOME Remote Login (RDP) at `127.0.0.1:3389`.
- **The pipe's lifecycle:** grants created at the machine, fresh authentication for every open, end conditions, revocation and an audit log.
- **On the target:** m1 locks again after each session, and agent capture pauses while a session is open.
- **Readiness:** a read-only card per machine.
- **Docs.**
- **Validation on the real m1 and linux-mini**, plus a before-travel checklist the owner carries out at each machine.

**Out:**
- Persi drawing or typing into a lock screen or login window (Option A: a pre-login agent and an Apple entitlement). That would reverse D-02, and it cannot be built before travel.
- Any FileVault or LUKS unlock, automatic unlock or automatic login.
- Turning on an OS service remotely.
- A Persi-owned VNC or RDP client (it would have to handle the account password).
- A Linux portal host (1490 slice 7).
- Third-party remote-desktop tools.
- A Secure Enclave presence signature, a peer-process check and an m1 restart recovery through linux-mini. These come after travel, as follow-ups.

## Acceptance Criteria

- [ ] AC-01: Native access is off on every machine.
  - A grant is created only at the target by a person:
    - On macOS, through Persi Settings with `personPresent` (Touch ID or the account password).
    - On Linux, with `persi native-access grant`, which needs a 6-digit code from M5 typed in a local-seat session (`loginctl` Remote=no) and refuses a remote or seatless shell.
  - No HTTP route, RPC method, MCP tool, remote CLI or settings file creates, extends or restores a grant.
  - `noAgentPath.test.ts` covers every new record type.
- [ ] AC-02: A grant names one approved person device and the fixed target for its OS. It has an absolute end date chosen at creation, at most 21 days ahead. Use never extends it. Both ends show the time left.
- [ ] AC-03: Each open re-checks all of these, fresh:
  - a valid Connect sign-in on M5;
  - Touch ID on M5 for this open;
  - the person-device gate and knock;
  - a live grant;
  - the sharing switch on (or the Linux equivalent);
  - no other native session on that machine.

  Each refusal shows a named reason. No TCP connection reaches the target port before every check passes. A native session is its own session kind. A Persi view of the same machine may run beside it, and neither one refuses the other as `busy`.

  With a live grant, Persi's Locked placard offers "Sign in with Screen Sharing" (m1) or "Sign in with Remote Login" (linux-mini), which starts this flow. Without a grant, the placard is unchanged.
- [ ] AC-04: The pipe carries only sealed records over the managed tunnel's WebSocket, with no TURN. The pipe code imports no logger and writes no file. No Persi screen has a field for an OS password. The session closes the target socket and the M5 listener within these bounds:
  - within 2 s on Stop, revoke, sharing off, grant expiry or sign-out;
  - within 120 s on panel quiet or host-link loss;
  - after 2 hours at the latest.

  There is no automatic reconnect, and every new open needs a new Touch ID.
- [ ] AC-05: On macOS, when a native session ends, m1's console ends up locked within 5 s, by an Apple-supported mechanism. If no supported mechanism works on macOS 27.3, the session refuses to open and shows why.
- [ ] AC-06: While a native session is open, these pause on the target: Persi computer use, live-control capture, and agent screenshots of that machine.
  - The M5 listener binds to 127.0.0.1 on a random port.
  - It accepts exactly one connection within 10 s of Touch ID and closes at session end.
  - It refuses to open while an agent turn is running in a Persi thread on M5, unless the owner overrides that for this open.
- [ ] AC-07: The viewer can revoke the grant. The target then deletes the grant, ends the session and records the revoke. Both ends keep an audit of open, end, device, duration, bytes each way and end reason, with no content, within the 500-entry cap.
- [ ] AC-08: A read-only readiness card per machine lists every gap as a step that starts "On <machine>: ...". It changes no setting. It shows:
  - the OS version, and Persi auto-update off or pinned to the same version as M5;
  - the OS service answering on loopback;
  - sleep on AC, lid and battery state;
  - FileVault or LUKS state;
  - automatic macOS updates;
  - a pending reboot;
  - time left on the grant and on M5's sign-in;
  - on Linux: linger, greeter suspend, `sudo -n true` failing, and the network being up at the greeter;
  - any OS-native path that is reachable outside Persi. For example, m1's 5900 over Tailscale. It is labeled "not governed by Persi expiry".

## Approach

```mermaid
flowchart LR
  V["Screen Sharing.app or Windows App on M5"] -->|"TCP 127.0.0.1, one connection"| BR["Persi app on M5: Touch ID per open, one-shot listener"]
  BR -->|"sealed records, WebSocket over the managed tunnel"| H["Persi server on the target (launchd or systemd keep-alive): grant check, end conditions"]
  H -->|"TCP 127.0.0.1"| OS["m1: Apple Screen Sharing :5900 / linux-mini: GNOME Remote Login :3389"]
  C["Connect relay"] -.->|"sign-in and DPoP renewal only"| BR
```

**Code facts:** app `origin/main` at `07e988ce62`, December 18, 2026, under `repositories/anton-abyzov/specwithcode`.

**Where the pieces live:**

- **The target host runs in the Persi server, not the Electron app.** The server is launchd KeepAlive on m1 and a lingering systemd user unit on linux-mini, so it survives an app crash or quit (critique 5). On macOS the app keeps the grant UI, the lock-on-end step and the computer-use pause. It reaches the server over the existing local desktop channel.
- **macOS grants are signed with a Secure Enclave key that needs user presence for every signature** (Touch ID or the account password). A key that is only bound to Persi's code signature is not enough: the build flips no Electron fuses, so `RunAsNode` is on, and any process can run its own script under Persi's signature with `ELECTRON_RUN_AS_NODE=1` (`git grep FuseV1Options` on `origin/main` finds nothing). The server only verifies signatures, so no agent can forge or extend a grant without the owner's finger.
- **A Linux grant needs two things:** a root-owned file written by the local-seat CLI (AC-01), and a co-signature by M5's presence-gated Secure Enclave key over the same grant. linux-mini appears to have passwordless sudo (`reports/machine-facts.md`), so an agent there could write the file directly. Without M5's Touch ID co-signature the server ignores the file.
- **A native session is a new session kind,** with its own admission check. Today's `admit()` refuses with `busy` and `no_permission` (`screenShareSession.logic.ts:445-451`), so native sessions cannot be a record inside today's session. `screenShareSession.logic.ts` is 1,729 lines, over the 1,500-line limit, so it gets at most a one-line dispatch.
- **The person-device gate and knock are written inline** in `apps/server/src/screenShare/ScreenShareHttp.ts:315-410`. They are first extracted into `personDeviceGate.ts`, unchanged in behavior, and then reused.

**Re-locking m1 (AC-05)** is the main unverified mechanism. The candidates:
- `pmset displaysleepnow`, with m1's existing "require password immediately" setting (`sysadminctl -screenLock` reports immediate);
- the standard lock shortcut posted through the existing control helper.

The private `SACLockScreenImmediate` is not used. The mechanism is measured on m1 before the code is written.

**Order:**
1. Contracts.
2. Pipe core.
3. Gate extraction and relay kind.
4. Server host and grants.
5. macOS desktop side.
6. M5 bridge.
7. Web panel.
8. Readiness.
9. Linux grant CLI.
10. Docs.
11. Validation.

Two PRs: PR 1 is T-02 to T-09 and T-11 (core plus macOS), PR 2 is T-10 plus the Linux parts of T-05 and T-09. m1 goes first, because its host, grants and relay already exist.

**Rejected:**

| Option | Why rejected |
|---|---|
| A: Persi draws the lock screen or login window | Reverses D-02. Needs a root pre-login agent and the Apple `persistent-content-capture` entitlement. Keyboard at the login window is unmeasured. 20 to 30 days. |
| C: Linux portal host | GNOME closes portal sessions at lock and refuses new ones. |
| D: third-party tools | Access lives outside Persi, with no expiry, and adds a vendor root agent. |
| GNOME "Allow Locked Remote Desktop" extension | Disables a security feature. |
| Turning off FileVault | Disables a security feature. |
| TPM or Clevis automatic unlock | Breaks "no automatic unlock". |

**Risks:**

| Risk | Mitigation or limit |
|---|---|
| Typing at macOS's lock screen over Screen Sharing is widely used but not documented by Apple. | Measured on m1. |
| An M5 process running as the owner can race the one-shot loopback listener. | Narrowed by AC-06, not closed. |
| Apple Screen Sharing on 5900 and Remote Login on 3389 accept clients outside Persi (LAN, and Tailscale for m1 today). Persi expiry and revoke do not close them. | Turning the OS service off at the machine is the only hard stop. Stated in AC-08 and the docs. |
| Renewing the Connect sign-in on M5 may create a new DPoP key that m1 treats as a new device (unverified). | Tested before travel. If true, the plan fails at the day-6 renewal. |
| A view over Connect may be cut when its 1-hour DPoP session renews (unverified). | Checked in the 2-hour validation run. |
| A relay or tunnel outage blocks new opens. | No second route unless the owner adds one. |
| A Persi view beside the native session holds `prevent-display-sleep`, which may defeat the re-lock. | Measure the re-lock with a view open (AC-05). |
| Tailscale node keys may expire mid-trip, and the Tailscale app on m1 starts only after login. Both affect the D-21 fallback. | Read node-key expiry on M5, m1 and linux-mini, and the tailnet ACL for 5900, 3389 and 22, before travel. |

**Effort:** 8 to 10 working days for PR 1, 4 to 6 for PR 2, plus about 2 days of validation. These are estimates, not measured. If departure is sooner than that, see D-25.

## Decisions

### Asked

- none yet. D-18, D-19, D-21 and D-22 were asked on a decision card in this thread on December 19, 2026.

### Defaulted (change any before sw-do)

- D-23: The grant is absolute and never extended by use. It ends on a date chosen at creation, at most 21 days ahead; for this trip, create it on departure day, ending on the return date plus 1 day. There is also a 1-hour choice for tests. Reversible.
- D-24: Sessions last at most 2 hours, end after 2 minutes of panel quiet, need Touch ID per open, have no automatic reconnect, and allow one native session per machine, the same as today's screen sharing. Reversible.
- D-25: If PR 1 is not merged, released, installed on M5 and m1, and validated on m1 at least 3 days before departure, the trip goes without Persi native access. The fallback is the owner's choice in D-21. Reversible.
- D-26: FileVault stays on. An unplanned m1 restart ends m1 access until return. SSH FileVault unlock through linux-mini is a post-travel follow-up. Reversible.
- D-27: m1 stays on its adapter with the lid open, and "Prevent automatic sleeping on power adapter when the display is off" is on (`pmset` already reads `sleep 0` on AC). Lock settings are not changed, and no days-long display assertion is held. Reversible.
- D-28: linux-mini's pending reboot happens before travel, at a time the owner picks, with no live thread bound there. `Automatic-Reboot` stays false. Reversible.
- D-29: Persi auto-update is paused, or pinned to one version, on M5, m1 and linux-mini for the trip, so the pipe protocol matches on both ends. Reversible.
- D-20: m1 updates for the trip: install every pending update at m1 before travel, then turn off "Install macOS updates" until return, keeping Security Responses on. The owner does this at m1. Reversible.
- D-30: The design is reviewed by Gemini 4 Neon on Copilot (High) first, then on Antigravity. Reversible.

### Open (owner, on the card)

- D-18: Amend D-02? A session that Persi carries as a sealed byte pipe to the OS's own Screen Sharing or Remote Login may show the OS's own lock screen or login window. The owner types his password into that OS UI. Persi's own viewer still never sends the lock screen, and Persi never draws, parses, logs or stores the password. Recommended: yes.
- D-19: linux-mini route? Recommended: GNOME Remote Login (system RDP, new credential and TLS certificate, set up at linux-mini), with the local session logged out and the machine left at GDM. It survives reboots. The alternative is Desktop Sharing inside today's logged-in session: it is lost at the first reboot, and the session must stay unlocked.
- D-21: Keep the ungoverned paths for the trip? m1's Apple Screen Sharing (5900) and SSH (22) are already on and reachable from M5 over Tailscale, outside Persi. This is an exception to "no indefinite session", not a way to meet it: there is no expiry, and m1 stays unlocked after a disconnect until its idle lock fires. While 5900 stays open, Persi's expiry and revoke contain nothing; for this trip 1957 adds audit and a second governed route, not containment. Recommended: keep both as the trip fallback, because it is the only route that survives a Persi, relay or tunnel failure. Lock m1 with Ctrl-Cmd-Q before disconnecting, and confirm "require password immediately". Review after return. Alternatives: block 5900 and 22 on the tailnet once the Persi path is verified, or turn Screen Sharing off (then there is no locked access).
- D-22: Departure and return dates. These set the release and validation deadline (D-25).

## Review

- Reviewer: copilot (gemini-4-neon, high), then antigravity (gemini-4-neon)
- Depth: deep
- Required: yes

## Validation plan

Tests on m1 and linux-mini are scheduled with the owner. Before any lock, sleep, network, logout, update or reboot test on a machine, run `specweave-studio db query` to confirm that no thread is bound there and no agent turn is running. Never open the sqlite file. Viewer tests run from M5 on a phone hotspot, so the path goes through Connect and the tunnel, not the LAN. Timers are shortened only in unit tests, with the fake clock in `screenShareSession.testkit.ts`. Release builds have no test overrides.

| Event | On the real machine | Simulated | Real time | Proof limit stated in the report |
|---|---|---|---|---|
| Lock | m1 locked: placard in Persi's view; the native session shows Apple's lock screen and sign-in works | gate and placard tests | none | measured only on macOS 27.3 and Ubuntu 26.04.1 |
| Resume | Persi's view returns within 5 s after sign-in; a linux-mini reconnect resumes through GDM | `sendLive` test | none | per version |
| Re-lock | m1 is locked again within 5 s after End, quiet and Wi-Fi loss | session tests | none | mechanism named in the report |
| Expiry | a real 1-hour grant expires; a real 2-hour session ends with `time_limit` | each end condition, fake clock; 21-day grant | 1 h, 2 h | the 21-day expiry is not watched in real time |
| Revocation | revoke from M5, measure the close; remove the grant at m1; turn the OS service off | store and session tests | none | on Linux, an owner process could undo a viewer revoke |
| Reconnect | End, then reopen: Touch ID again; the opens limit is hit on purpose | session tests | none | none |
| Sign-in renewal | sign out and in on M5, then open with no prompt at m1 | none | none | fails the plan if the device key changes |
| Sleep | m1 on AC, display off, lock on: reachable at 0, 12 and 24 h | none | 24 h | 12 days not proven; lid close not tested |
| Network loss | M5 Wi-Fi toggle; m1 Wi-Fi off for 60 s (scheduled); router reboot (scheduled) | host-link tests | none | ISP outages not simulated |
| Reboot | linux-mini: real reboot, reachable with nobody logged in; m1: one restart, no access until login (stated limit) | none | about 10 min each | an unattended macOS update restart and a power outage are not proven |

## Tasks

`P` is `repositories/anton-abyzov/specwithcode`. Test commands run inside a checks copy, via `specweave-studio checks run -- <command>`.

### T-01 Record the owner's answers
- AC: AC-01, AC-02, AC-03, AC-04, AC-05, AC-06, AC-07, AC-08 | Files: .specweave/increments/1957-away-access-locked-machines/spec.md | Test: specweave verify 1957-away-access-locked-machines

### T-02 Native access contracts
- AC: AC-02, AC-04 | Files: P/packages/contracts/src/nativeAccess.ts, P/packages/contracts/src/nativeAccess.test.ts, P/packages/contracts/src/index.ts | Test: cd P && npx vp test run packages/contracts/src/nativeAccess.test.ts

### T-03 Sealed pipe core: chunking, backpressure, byte counts, end reasons, no logging
- AC: AC-04 | Files: P/packages/shared/src/nativePipe.ts, P/packages/shared/src/nativePipe.test.ts | Test: cd P && npx vp test run packages/shared/src/nativePipe.test.ts

### T-04 Extract the person-device gate; relay native records; extend the agent-path test
- AC: AC-01, AC-03 | Files: P/apps/server/src/screenShare/personDeviceGate.ts, P/apps/server/src/screenShare/ScreenShareHttp.ts, P/apps/server/src/screenShare/ScreenShareRelay.ts, P/apps/server/src/screenShare/ScreenShareRelay.test.ts, P/apps/server/src/screenShare/noAgentPath.test.ts | Test: cd P && npx vp test run apps/server/src/screenShare

### T-05 Server native host, grant verification, one session per machine, end conditions, audit
- AC: AC-02, AC-03, AC-04, AC-07 | Files: P/apps/server/src/nativeAccess/NativeHost.ts, P/apps/server/src/nativeAccess/NativeGrants.ts, P/apps/server/src/nativeAccess/NativeHost.test.ts, P/apps/server/src/nativeAccess/NativeGrants.test.ts | Test: cd P && npx vp test run apps/server/src/nativeAccess

### T-06 macOS desktop: signed grants via personPresent, re-lock on end, pause agent capture
- AC: AC-01, AC-05, AC-06 | Files: P/apps/desktop/src/screenShare/nativeAccessDesktop.ts, P/apps/desktop/src/screenShare/nativeAccessDesktop.test.ts, P/apps/desktop/src/ipc/methods/screenShare.ts, P/apps/desktop/src/preload.ts | Test: cd P && npx vp test run apps/desktop/src/screenShare/nativeAccessDesktop.test.ts

### T-07 M5 bridge: Touch ID per open, one-shot loopback listener, agent-turn check, open the OS viewer
- AC: AC-03, AC-04, AC-06 | Files: P/apps/desktop/src/screenShare/nativePipeBridge.ts, P/apps/desktop/src/screenShare/nativePipeBridge.test.ts, P/apps/desktop/src/ipc/methods/nativePipe.ts | Test: cd P && npx vp test run apps/desktop/src/screenShare/nativePipeBridge.test.ts

### T-08 Web: placard button, native panel with countdown, End and Revoke, grant settings and audit
- AC: AC-02, AC-03, AC-07 | Files: P/apps/web/src/components/screenShare/NativeAccessPanel.tsx, P/apps/web/src/components/screenShare/NativeAccessPanel.test.tsx, P/apps/web/src/components/screenShare/ScreenViewer.tsx, P/apps/web/src/components/screenShare/screenViewer.logic.ts, P/apps/web/src/components/screenShare/ScreenShareSettings.tsx | Test: cd P && npx vp test run apps/web/src/components/screenShare

### T-09 Readiness card (read-only), macOS and Linux
- AC: AC-08 | Files: P/apps/desktop/src/screenShare/screenShareReadiness.logic.ts, P/apps/desktop/src/screenShare/screenShareReadiness.logic.test.ts, P/apps/server/src/nativeAccess/linuxReadiness.ts, P/apps/server/src/nativeAccess/linuxReadiness.test.ts, P/apps/web/src/components/screenShare/screenShareReadiness.logic.ts, P/apps/web/src/components/screenShare/screenShareReadiness.logic.test.ts, P/apps/web/src/components/screenShare/MachineScreenReadiness.tsx | Test: cd P && npx vp test run apps/desktop/src/screenShare/screenShareReadiness.logic.test.ts apps/server/src/nativeAccess/linuxReadiness.test.ts apps/web/src/components/screenShare/screenShareReadiness.logic.test.ts

### T-10 Linux grant CLI with a local-seat code and a root-owned grant file
- AC: AC-01, AC-02 | Files: P/apps/server/src/cli/nativeAccess.ts, P/apps/server/src/cli/nativeAccess.test.ts, P/apps/server/src/nativeAccess/LinuxGrantFile.ts, P/apps/server/src/nativeAccess/LinuxGrantFile.test.ts | Test: cd P && npx vp test run apps/server/src/cli/nativeAccess.test.ts apps/server/src/nativeAccess/LinuxGrantFile.test.ts

### T-11 Docs: what works while locked, after a restart, ungoverned OS paths, lost-device runbook
- AC: AC-03, AC-08 | Files: P/docs/studio/screen-sharing.md, P/docs/studio/away-access.md, P/docs/internals/studio-connect.md | Test: cd P && npx vp test run apps/server/src/screenShare/noAgentPath.test.ts

### T-12 Validate on m1 (macOS 27.3)
- AC: AC-03, AC-04, AC-05, AC-06 | Files: .specweave/increments/1957-away-access-locked-machines/reports/validation-m1.md | Test: test -s .specweave/increments/1957-away-access-locked-machines/reports/validation-m1.md

### T-13 Validate on linux-mini (Ubuntu 26.04.1)
- AC: AC-01, AC-03, AC-04, AC-08 | Files: .specweave/increments/1957-away-access-locked-machines/reports/validation-linux-mini.md | Test: test -s .specweave/increments/1957-away-access-locked-machines/reports/validation-linux-mini.md

### T-14 Before-travel checklist, run with the owner at each machine
- AC: AC-08 | Files: .specweave/increments/1957-away-access-locked-machines/reports/before-travel.md | Test: test -s .specweave/increments/1957-away-access-locked-machines/reports/before-travel.md

Verify and close 1957.
