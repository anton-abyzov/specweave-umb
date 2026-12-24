# Contract: broker, session rules, session agent and desktop app

Version 2, December 24, 2026. Both sides build against this file. Change it here first.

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

The broker accepts only the enrolled uid, from a process in that user's active session. One JSON object per line, at most 16 KiB. No picture, key press, password or key ever crosses it. The first line is `{"t":"hello","v":1,"role":"agent"|"windows"|"settings"}`.

| From | Message | Meaning |
|---|---|---|
| rules to agent | `{"t":"windows_needed","on":true\|false}` | Start or stop the windows program |
| rules to windows | `{"t":"prompt","view"}`, `{"t":"prompt_gone"}`, `{"t":"banner","id","view"}`, `{"t":"banner_gone"}` | `view` is the Mac `ScreenSharePromptView` or `ScreenShareBannerView` |
| windows to rules | `{"t":"answer","sid","answer":"deny"\|"once"\|"always","unlock"}` | A click. Anything but `deny` only starts the polkit question |
| windows to rules | `{"t":"banner_ready","id"}`, `{"t":"banner_lost","id"}`, `{"t":"stop"}` | |
| rules to settings | `{"t":"state","state"}` | A `ScreenShareLocalState` |
| settings to rules | `{"t":"get"}`, `{"t":"remove_grant","thumbprint"}`, `{"t":"set_unlock","thumbprint","on"}`, `{"t":"set_login","thumbprint","on"}`, `{"t":"off"}` | Widening asks polkit; narrowing takes effect at once |

The banner is an X11 window, because a Wayland client cannot place itself or stay on top. GNOME hides it while the overview is open. The session goes on then, and the docs say so.

## Server credential

On `/host` the client first sends `{"t":"system_hello","v":1}`. The server answers `{"t":"challenge","nonce"}` with 32 fresh random bytes in base64url, and the service answers `{"t":"system_proof","sig"}`: an Ed25519 signature over `persi-screen-host-v1`, a zero byte, the nonce bytes, a zero byte and the server's environment id. The server verifies with `/etc/persi/screen-host.pub`, which must be a regular file owned by root and not writable by others. It accepts this only from this machine, only on that route, with no ticket, and closes the link when the file changes or goes. The service opens a new challenge every 4 minutes. A system host takes the host slot from an app host and is never replaced by one. The server's address comes from a root-independent source: the rules try the loopback ports the installed service uses, and the environment id is part of what is signed.

While `/etc/persi/screen-host.conf` exists, the desktop app never registers as a host.
