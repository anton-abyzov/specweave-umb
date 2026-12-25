# Contract: broker, session rules, session agent and desktop app

Version 4, December 24, 2026. Both sides build against this file. Change it here first. The last two sections list what versions 3 and 4 settled; where they differ from the text above, the later one wins.

## Programs

| Program | File | Runs as | Job |
|---|---|---|---|
| Broker | `/usr/lib/specwithcode/persi-screen-broker` (Rust, `native/linux-screen-broker`) | uid 0, groups `video` and `render`, bounding set `CAP_SYS_ADMIN CAP_SETUID CAP_SETGID CAP_KILL` | Capture, input, session state, polkit, logind |
| Password check | `persi-screen-broker check-password`, started by the broker for one attempt | uid 0, every capability dropped, no device open | PAM only |
| Rules | `screen-host.cjs`, run by the installed app executable with `ELECTRON_RUN_AS_NODE=1` | `persi-screen`, no login, no capabilities, `no_new_privs` | The session rules, grants, sealed channel, audit, server link |
| Session agent | `persi-screen-broker agent`, started from `/etc/xdg/autostart` | the desktop user | Waits on the app socket and starts the windows program when it is needed |
| Windows | the app executable with `--screen-share-windows --ozone-platform=x11` | the desktop user | Draws the prompt and the banner |
| Settings | the ordinary desktop app | the desktop user | Shows state, sends intents |

`persi-screen-broker enable` and `persi-screen-broker disable` are run through `pkexec`. `persi-screen-broker relock-if-armed` is the unit's `ExecStopPost`.

## Files

| Path | Owner, mode | Content |
|---|---|---|
| `/etc/persi/screen-host.conf` | root, 0644 | JSON `{"v":1,"uid":1000,"user":"alex"}`: the enrolled user |
| `/etc/persi/screen-host.pub` | root, 0644 | Ed25519 public key, SPKI PEM |
| `/var/lib/persi-screen/` | `persi-screen`, 0700 | `host-key.pem` (private), `store.bin`, `store.key`, `attempts.json` |
| `/run/persi-screen/app.sock` | root, socket 0666, folder 0755 | Desktop side socket. The broker checks every peer |
| `/run/persi-screen/armed` | root, 0600 | Exists while a remote unlock or sign-in must be undone. Content: the logind session id |

## Process and socket

The unit starts the broker. The broker creates a `SOCK_STREAM` socketpair, starts the rules with a clean environment and passes one end as file descriptor 3. If either side goes away, the broker releases all input, locks the session if armed, and exits non-zero so that systemd starts both again. If the broker itself crashes, the kernel removes the virtual devices, which lets go of every key, and `ExecStopPost` locks the session named in `armed`.

## Frame types

Every message is a 4-byte big-endian length of what follows, one type byte, then the payload. JSON payloads are UTF-8 objects. Each side closes the link on an unknown type, malformed JSON or a payload over the limit: 64 KiB towards the broker, 8 MiB towards the rules.

| Type | Direction | Payload | Meaning |
|---|---|---|---|
| `0x01` | rules to broker | empty | Open a control run. One at a time. |
| `0x02` | both | one line of the Mac helper protocol, no newline | Control commands and replies, as in the header of `native/screen-control/main.swift` |
| `0x03` | rules to broker | empty | Close the control run: release everything, lock if armed |
| `0x04` | broker to rules | `{"code":0}` | The control run ended; 0 means everything was released |
| `0x10` | rules to broker | `{"id","display","maxEdge","quality","previousDigest"\|null,"want":"desktop"\|"lock"\|"login"}` | Take one picture |
| `0x11` | rules to broker | `{"on":true\|false}` | Keep the display awake, and wake it now |
| `0x20` | rules to broker | `{"id","action":"view"\|"control"\|"unlock"\|"login","device","shortId"}` | Ask a person through polkit |
| `0x21` | rules to broker | `{"id"}` | Cancel that question |
| `0x22` | rules to broker | empty | Turn hosting off: the broker disables the unit and stops |
| `0x30` | broker to rules | `{"conn","role":"agent"\|"windows"\|"settings"}` | A desktop program connected; user and active session already checked |
| `0x31` | both | `{"conn","data"}` | One message on that connection |
| `0x32` | both | `{"conn"}` | That connection is closed |
| `0x90` | broker to rules | 2-byte big-endian header length, JSON header, JPEG | Answer to `0x10` |
| `0x91` | broker to rules | `{"displays":[{"id","label","primary","x","y","width","height","scale"}],"reason":null\|"no_display"\|"unsupported"}` | Displays, at start and on change |
| `0x92` | broker to rules | `{"generation","session":"user"\|"greeter"\|"other"\|"none","locked":true\|false\|null,"armed":true\|false}` | Session state, at start and on change |
| `0x93` | broker to rules | `{"v":1,"uid","user","hostname"}` | First message on the link |
| `0xA0` | broker to rules | `{"id","result":"approved"\|"denied"\|"silent"\|"unavailable"}` | Answer to `0x20` |

`x`, `y`, `width` and `height` are logical layout units, `scale` the display's scale. A blanked display stays in the list with its last or preferred mode, and a picture of it answers `none`. `no_display` means no connector is connected.

## Session state

- `user` is the enrolled user's active session on `seat0`; `greeter` is an active GDM greeter; `other` is anyone else's session or a text console; `none` is no active session. Only logind's system bus is asked.
- `locked` is logind's `LockedHint`, `null` when unreadable. **It can be forged by a program of the same user.** So a claimed lock must never open anything: while locked, ordinary input is refused and no password is typed anywhere. The remaining effect of a forged lock is that a device which already may view and unlock sees the desktop without a banner. Say so in the docs.
- `generation` grows by one on every change of session, active VT or lock.
- **Old picture after a switch.** After the active session changes, the scanout can still be the last session's picture. The broker keeps the framebuffer ids seen before the change and answers `none` until the primary plane shows an id that is not among them. It fails closed: no timer releases a picture.

## Pictures

The `0x90` header is `{"id","kind":"frame"|"same"|"none"|"refused","width","height","digest","generation","nonBlack","grabMs","encodeMs","quality"}`. The broker reads the session before and after the capture. If the state does not match `want`, or `generation` moved, it answers `refused` with no picture. `desktop` needs `user` and `locked:false`; `lock` needs `user` and `locked:true`; `login` needs `greeter`. The digest covers the scaled pixels. Every active plane is drawn, so the cursor is part of the picture. Scaling happens on the GPU. Capture handles are closed when no picture has been asked for in 10 seconds, so an idle service holds no device open.

## Control

The ready line is `{"t":"ready","trusted":true,"gate":3,"actions":false,"text":false,"ack":true}`. Pointer positions arrive in the layout units of `0x91`; absolute values are scaled over the extent of all displays. The broker checks the session before each batch.

| State | Pointer and keys | Unlock line |
|---|---|---|
| `user`, not locked | allowed | refused, `not_lock_screen` |
| `user`, locked | presses refused, releases pass; `gate` says `lock_screen` | allowed when `config.lockScreen` is on |
| `greeter` | allowed only when `config.login` is on; `gate` is `null` then, else `locked` | refused |
| `other`, `none` | presses refused, releases pass; `gate` says `locked` | refused |

`config` carries one more field than on a Mac: `login`. The virtual keyboard's event node is root-only (a udev rule shipped with the package, loaded before the device exists). The kernel drops an absolute position equal to the last one, so the broker sends a neighbouring value first when the same point is asked for again. It releases everything after 120 seconds without a command, and locks if armed.

**Unlock.** The line has the same fixed length and form as on a Mac and is matched as raw bytes. The broker starts the password check, writes the password to its standard input and wipes its own copy. The check runs PAM service `persi-screen` (`pam_nologin`, `common-auth`, `common-account`) for the enrolled user, authentication and account both, and refuses any prompt other than one hidden-password prompt. Uid 0 is never accepted. The broker then checks that the same session is still active, owned by that user and locked, writes `armed`, calls logind `UnlockSession` and waits up to 5 seconds for `LockedHint` to clear. It answers `{"t":"unlock","ok":true}` or `ok:false` with a fixed reason: `wrong_password`, `not_lock_screen`, `still_locked`, `busy`, `malformed`, `unavailable`. The broker keeps its own limit as well: 3 failures, then 15 minutes, in memory; the rules keep theirs in `attempts.json`.

**Re-lock.** `relock` calls logind `LockSession` and waits for `LockedHint`. `leave_unlocked` removes `armed`. A sign-in at the login screen during a control run arms as an unlock does, for the new session.

**Waking.** `0x11` with `on` moves the pointer by one unit and back through a separate relative device that is used for nothing else, and holds a logind `idle:sleep` inhibitor. It is allowed while locked.

## Approval

`0x20` calls polkit `CheckAuthorization` with a `unix-process` subject: the connected session agent (its pid, start time and uid). Never `unix-session`: polkit 127 aborts on it. Actions are `dev.persi.screen.view`, `.control`, `.unlock`, `.login`, all `auth_admin` for the active session and `no` otherwise, never `_keep`. The first call has no interaction flag; if it is authorized, the answer is `silent`, which the rules treat as denied. The second call has the flag and a `polkit.message` that names the device, its short id and the permission. No agent connected: `unavailable`. One question at a time, 2 minutes at most.

Turning hosting on is `pkexec persi-screen-broker enable` (action `dev.persi.screen.enable`, `auth_admin`). It refuses a silent approval in the same way, enrols `PKEXEC_UID`, creates the key pair, and enables and starts the unit. Turning it on for another user needs `disable` first.

## Desktop side socket

The broker accepts only the enrolled uid, from a process in that user's active session. One JSON object per line, at most 48 KiB. No picture, key press, password or key ever crosses it. The first line is `{"t":"hello","v":1,"role":"agent"|"windows"|"settings"}`.

| From | Message | Meaning |
|---|---|---|
| rules to agent | `{"t":"windows_needed","on":true\|false}` | Start or stop the windows program |
| rules to windows | `{"t":"prompt","view"}`, `{"t":"prompt_gone"}`, `{"t":"banner","id","displays","set","view"}`, `{"t":"banner_gone"}` | `view` is the Mac `ScreenSharePromptView` or `ScreenShareBannerView` |
| windows to rules | `{"t":"answer","sid","answer":"deny"\|"once"\|"always","unlock"}` | A click. Anything but `deny` only starts the polkit question |
| windows to rules | `{"t":"banner_ready","id"}`, `{"t":"banner_lost","id"}`, `{"t":"stop"}` | |
| rules to settings | `{"t":"state","state"}` | A `ScreenShareLocalState` |
| settings to rules | `{"t":"get"}`, `{"t":"remove_grant","thumbprint"}`, `{"t":"set_unlock","thumbprint","on"}`, `{"t":"set_login","thumbprint","on"}`, `{"t":"off"}` | Widening asks polkit; narrowing takes effect at once |

The banner is an X11 window, because a Wayland client cannot place itself or stay on top. GNOME hides it while the overview is open. The session goes on then, and the docs say so.

## Server credential

On `/host` the client first sends `{"t":"system_hello","v":1}`. The server answers `{"t":"challenge","nonce"}` with 32 fresh random bytes in base64url, and the service answers `{"t":"system_proof","sig"}`: an Ed25519 signature over `persi-screen-host-v1`, a zero byte, the nonce bytes, a zero byte and the server's environment id. The server verifies with `/etc/persi/screen-host.pub`, which must be a regular file owned by root and not writable by others. It accepts this only from this machine, only on that route, with no ticket, and closes the link when the file changes or goes. The service opens a new challenge every 4 minutes. A system host takes the host slot from an app host and is never replaced by one. The server's address comes from a root-independent source: the rules try the loopback ports the installed service uses, and the environment id is part of what is signed.

While `/etc/persi/screen-host.conf` exists, the desktop app never registers as a host.

## Settled in version 3

### Broker link

1. The limits apply to the payload; the length field may be one more, for the type byte.
2. A reader ignores fields it does not know, and closes the link on a missing or badly typed one.
3. `data` in `0x31` is the message itself, a JSON object, never a string. The broker parses each line of a desktop program and closes only that connection when it is not a JSON object.
4. A `0x02` payload that is empty or holds a newline byte closes the link.
5. `id` and `conn` are whole numbers from 1 to 2^53-1; `generation` is a whole number from 0. A display `id` is 1 to 64 characters and unique in the list, a `label` 1 to 200, at most 16 displays. `digest` is a string of 1 to 128 characters. `maxEdge`, `width` and `height` of a picture are whole numbers from 1 to 16384, `quality` from 1 to 100. `grabMs` and `encodeMs` are numbers from 0 to 600000. `nonBlack` is true or false. `code` is 0 to 255. `device` is 1 to 200 characters, `shortId` 1 to 32, `user` 1 to 256, `hostname` 1 to 255. `uid` is never 0.
6. In `0x90`, `id`, `kind` and `generation` are always present. The other fields are required with `frame` and ignored otherwise. Only `frame` has JPEG bytes after the header. The header is at most 4096 bytes.
7. `0x11` works at the lock screen too: the viewer sends no input there, so nothing else wakes the display.

### Peers and the session agent

8. **Who may connect.** The broker accepts a peer whose uid (`SO_PEERCRED`) is the enrolled uid while that user owns the active session on `seat0`. It does not look up the session of the peer's process: GNOME and Persi start programs in scopes under `user@UID.service`, which have no session id of their own.
9. **After turning on.** The session agent normally starts from `/etc/xdg/autostart`, so right after the first `enable` there is none. The Settings app then starts `persi-screen-broker agent` itself. The broker keeps one agent and refuses a second while the first is connected; a refused agent exits 0.
10. **Agent life.** It reconnects with a growing wait when its socket closes. If its own executable was replaced it runs the new one again; if that is gone, it exits.
11. **Windows program.** The agent starts it as its own child, with the session's `DISPLAY`, `XAUTHORITY`, `WAYLAND_DISPLAY`, `XDG_RUNTIME_DIR` and `DBUS_SESSION_BUS_ADDRESS`, without `ELECTRON_RUN_AS_NODE`, with exactly `--screen-share-windows --ozone-platform=x11`, and stops it with SIGTERM. Restarts wait longer each time.
12. When `0x91` adds, removes, moves or resizes a display, the rules treat the banner as not ready and send `banner` again with a new `id`; no desktop picture and no input pass until its `banner_ready`. After `banner_lost` the rules end the session or send a banner with a new `id`.

### Settings, enable and disable

13. The rules answer every Settings message with one `state` when the request is settled: at once for `get`, `remove_grant` and turning a permission off, after the polkit answer for turning one on, also when it was denied. `off` is answered by closing the connection. The `state` carries as many of the newest session entries as fit in one line.
14. `enable` and `disable` exit 0 when done. Any failure is a code other than 126 and 127, which are pkexec's own, with one plain line on standard error.
15. `/etc/persi/screen-host.conf` and `.pub` exist exactly while hosting is turned on: `disable` and `0x22` remove both before the unit stops. Grants stay for the same user and are deleted when another uid is enrolled.

### Package

16. The package stops the unit before its files are replaced or removed. `relock-if-armed` exits 0 when nothing is armed, may run twice, and may run outside the unit. On removal the package deletes `/etc/persi/screen-host.*`, `/var/lib/persi-screen` and `/run/persi-screen/armed`; the `persi-screen` account stays.

### Viewer

17. After an unlock or a sign-in the host sends the live state without `lockScreen` and `loginScreen` at once, and the first desktop picture only when the banner is ready. The viewer says it waits for the banner until then, and sends only releases.
18. Every unlock attempt goes through `state: "unlocking"`. `wrong_password` and `unavailable` reach the viewer as `lockScreen.failure` beside `still_locked` or `paused`, never in a list a released viewer has closed.

### Server link

19. The service opens exactly `/api/screen-share/host` over loopback with no query, `Authorization`, `Cookie` or `Origin`. Any of those, or no valid key file, gets HTTP 401 before the upgrade. A challenge is good for 5 seconds and one answer; a verified signature stands for 10 minutes. A changed or removed key file ends the link within about 5 seconds.
20. A program of the desktop user that listens on a loopback port can relay the handshake and hold the host slot as a pipe. It cannot read pictures, input or passwords, which are sealed end to end; it can only drop them.

## Settled in version 4 (after the first review of the rules side)

21. **File names.** The unit is `persi-screen-host.service`. The udev rule is `71-persi-screen.rules`. The rules bundle is installed as `/usr/lib/specwithcode/screen-host.cjs`, beside the broker. In the system files `@APP_DIR@` is the app's folder and `@APP_EXECUTABLE@` the executable's file name without a folder. The sources are in `apps/desktop/resources/linux/screen/`.
22. **Once or always.** `0x20` carries `"once":true|false`, always present with `view` and absent otherwise. The system dialog says which: "to see this screen this once" or "to see this screen from now on, without asking again". A `view` question without the field closes the link.
23. **The id in the dialog.** `shortId` in `0x20` is the long device id: 16 characters in four groups, `7K3Q-ABCD-EFGH-JKMN`, made by the rules from the key the device proved, never from what the server said. Its first group is the four-character id shown elsewhere. The viewer shows the same long id while it waits. The name before it is only what the device or the server calls it. A session whose claimed short id does not match its key ends.
24. **What counts as a remote unlock.** Only an `unlock` answer with `ok:true`, or, when that answer was lost, `armed:true` in `0x92` together with `locked:false` once the wait for the answer is over. `armed:true` alone proves nothing: it is also sent before an unlock that then fails, after typing at the login screen, and for `relockOnExit`. A local unlock inside that wait looks the same as a remote one. A lock state that changes by itself counts as someone at the machine: no attempt is given back, no grant is renewed and nothing is armed.
25. **Displays and the banner.** `{"t":"banner"}` to the windows program carries `displays`: how many different places the displays of `0x91` have, at least 1. `banner_ready` is sent only when at least that many displays each have a drawn banner. It also carries `set`, a number from 1 that changes each time a display came, went, moved or changed its size. When the windows program itself sees such a change it draws every banner again: the old ones stay up with their Stop until then, but cover nothing.
26. **Accepted limit.** A program of the desktop user can take the `windows` role and claim a banner it did not draw, stop the agent, or keep the host slot busy. A check of the parent process does not prevent it, because such a program can also start or replace the agent. It gains no picture, input or grant; a device that was already allowed may then be used without a banner, or hosting is blocked. The docs say so.
27. **Unlock refused, control allowed.** With Can unlock ticked, the control question comes first and the unlock question second. Refusing the second gives control without unlock.
28. **`leave_unlocked` may get no answer.** While an earlier run's session still has to be locked, the broker does not answer it. The rules take that as "not done" and never wait for it again.
29. **Turning off.** `pkexec persi-screen-broker disable` asks for an administrator, because polkit before 0.107 ignores `exec.argv1` and an open `disable` would open `enable` too. `0x22` from the app needs no password.
30. **Owner file.** `/etc/persi/screen-host.owner` names the last enrolled uid. The package removes it with the other `screen-host.*` files.

## Settled in version 5 (after the proof in a virtual machine)

31. **A machine-wide pause.** The broker's pause covers every device. An `unlock` refused because of it is `{"t":"unlock","ok":false,"reason":"unavailable","pauseMs":N}`, with the time left in whole milliseconds, 1 to 900000. It is a duration because the broker counts on the boot clock and the rules on the wall clock. The field is absent in every other refusal, also when the attempts file could not be written. The rules show the pause to any device and leave that device's own count alone.
32. **When a banner counts.** `banner_ready` is sent after the banner was painted and, when no banner was reported for this `set` before, 1.5 seconds later. If the displays change during that wait, it starts again. Nobody looks for the banner in the picture: Night Light, colour profiles, scaling and an open overview would make that check fail on ordinary desktops. The docs name the limit.
33. **Mirrored displays** share one banner, sized for the narrowest of them.
34. **The viewer's last record.** When the viewer closes right after `end`, the rules still read that record, and only that one, so Leave unlocked holds.
