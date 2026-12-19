# Lock-Screen Capture and Input Spike on m1 (Increment 1958)

**Date:** December 18, 2026 (23:26 to 23:35 EST)

**Chosen tier:** `tier 1 full` (keys land, picture works)

An Aqua-session process on m1 (descendant of Persi's runtime, UID 501) captures the full macOS lock screen across all three APIs (`CGDisplayCreateImage`, `ScreenCaptureKit` `SCScreenshotManager`, and `/usr/sbin/screencapture -x`) and delivers keystrokes into the lock screen's password field in all three posting modes (`hid`, `session`, and `unicode`) once the password pill is open and focused.

## 1. Host Environment (Read-Only Pre-Checks)

| Property | Value |
|---|---|
| Host | `m1` |
| macOS | macOS `27.3` (Build `26C62`) |
| FileVault | `FileVault is On.` |
| Screen lock policy | `screenLock delay is immediate` (`sysadminctl -screenLock status`) |
| Initial lock state | Already locked at start (`"CGSSessionScreenIsLocked"=Yes`, `frontmost_bundle_id=com.apple.loginwindow`, pid 451, `screensaver_engine_running=false`) |
| Display | `Built-in Liquid Retina XDR Display`, `3456 x 2234 Retina`, `Online: Yes`, `Connection Type: Internal` (`CGDisplayBounds`: `1728 x 1080` logical points) |
| Lid state | Open (`AppleClamshellState = No`, `AppleClamshellCausesSleep = Yes`) |
| Power (`pmset -g`) | `sleep 0` (prevented by `Claude`, `powerd`, `caffeinate`, `Persi`), `displaysleep 0`, `standby 1`, `powernap 1`, `womp 1`, `hibernatemode 3` |
| Apple Screen Sharing | `"com.apple.screensharing" => enabled` (`launchctl print-disabled system`) |
| Preflight (every invocation) | `CGPreflightPostEventAccess=true`, `CGPreflightScreenCaptureAccess=true` |

### Local State DB Check (`specweave-studio db query`)

Queries run against local state via `specweave-studio db query` (never touching `statev2.sqlite*` directly):

1. Active v2 runs:
   `SELECT r.run_id, r.thread_id, t.title, r.provider, r.status, r.requested_at FROM orchestration_v2_projection_runs r LEFT JOIN orchestration_v2_projection_threads t ON r.thread_id = t.thread_id WHERE r.completed_at IS NULL ORDER BY r.requested_at DESC LIMIT 20`
   Result: 3 running threads, none driving m1's screen:
   - `mcp:4c7b4ad0-bd34-4ca7-8a69-caa0790765a2` ("Lock-screen input spike on m1", this thread)
   - `mcp:2fdd062b-f6b3-4272-a2f7-7188b346aab2` ("m1 SpecWeave thread reconciliation")
   - `mcp:479fd17c-361b-47fa-94ab-af13fda743da` ("Jarvis short replies and approval card")
2. Computer-use tool check on the other two active threads:
   `SELECT thread_id, type, status, updated_at FROM orchestration_v2_projection_turn_items WHERE thread_id IN ('mcp:2fdd062b-f6b3-4272-a2f7-7188b346aab2', 'mcp:479fd17c-361b-47fa-94ab-af13fda743da') AND (payload_json LIKE '%computer_click%' OR payload_json LIKE '%computer_screenshot%' OR payload_json LIKE '%computer_type%' OR payload_json LIKE '%computer_key%' OR payload_json LIKE '%computer_open%')`
   Result: 0 rows.
3. Active `projection_turns` (legacy) and `provider_session_runtime` non-idle rows: 0 rows.
4. Process check (`ps aux | grep -iE "screensharingd|ARDAgent|RFB|vnc|remotedesktop"`): no active remote screen-share session.

## 2. Keyboard Layout Probe

```text
layout_id: com.apple.keylayout.ABC
map[a]: keyCode=0
map[x]: keyCode=7
map[1]: keyCode=18
```

## 3. Baseline and Lock-Screen Capture Results

Because m1 was already locked when the spike started (`CGSSessionScreenIsLocked = 1`, `com.apple.loginwindow` frontmost), Step 1 (unlocked baseline) and Step 2 (posting `Ctrl+Cmd+Q`) were not executed.

All three capture methods succeeded with non-black full-resolution images on every grab (`screencapture` exit code `0`, `SCShareableContent` `display_count=1`).

**Key wake behavior:** Before calling `IOPMAssertionDeclareUserActivity("persi lock spike", kIOPMUserActiveRemote, &id)` (`wake`, `ret=0`), all three APIs captured the animated Golden Gate Bridge wallpaper (`locked-*.png`) without the lock-screen UI overlay. After `wake`, all three APIs captured the complete lock-screen UI: date/clock, status bar (`ABC`, battery, Wi-Fi), user avatar (`Anton Abyzov`), password pill (`Enter Password`), cursor, typed dots (`•`), and submit button (`→`).

| Capture | `CGDisplayCreateImage` (`*-cg.png`, `3456x2160`) | `SCScreenshotManager` (`*-sck.png`, `1728x1080`) | `screencapture -x` (`*-sc.png`, `3456x2160`) | Visual state |
|---|---|---|---|---|
| `locked` (pre-wake) | share `0.999981`, lum `116.7951` | share `0.999983`, lum `116.8608` | exit `0`, share `0.999982`, lum `116.8574` | Animated wallpaper only (no lock UI yet) |
| `dot-hid` (Step 4) | share `0.999999`, lum `118.7002` | share `1.000000`, lum `118.9792` | exit `0`, share `0.999999`, lum `119.0124` | Lock UI awake (`Touch ID or Enter Password` + Apple Watch banner); password pill collapsed |
| `clear-hid` (Step 4) | share `0.999999`, lum `119.0279` | share `1.000000`, lum `118.9593` | exit `0`, share `0.999999`, lum `118.9191` | Password pill open and empty (`\|Enter Password`) |
| `dot-session` (Step 4) | share `1.000000`, lum `113.3165` | share `0.999994`, lum `113.3835` | exit `0`, share `1.000000`, lum `113.3953` | Password pill had auto-collapsed during 22s gap (`Touch ID or Enter Password`) |
| `clear-session` (Step 4) | share `0.999999`, lum `113.2120` | share `0.999998`, lum `113.0902` | exit `0`, share `0.999998`, lum `113.0512` | Password pill open and empty (`\|Enter Password`) |
| `dot-unicode` (Step 4) | share `0.999999`, lum `112.4357` | share `0.999999`, lum `112.4587` | exit `0`, share `1.000000`, lum `112.3870` | **Dot visible (`•\|`)** + submit arrow `→` (pill remained open from `clear-session`) |
| `clear-unicode` (Step 4) | share `1.000000`, lum `111.9091` | share `0.999999`, lum `111.8565` | exit `0`, share `0.999999`, lum `111.8384` | **Dot cleared (`\|Enter Password`)** by Backspace |
| `focus-esc-before` (Step 5a) | share `0.999989`, lum `106.4374` | share `0.999992`, lum `106.3038` | exit `0`, share `0.999989`, lum `106.2982` | After `wake` + Escape: password pill still collapsed (`Touch ID or Enter Password`) |
| `focus-esc-dot-hid` (Step 5a) | share `0.999989`, lum `106.7775` | share `0.999993`, lum `106.7590` | exit `0`, share `0.999990`, lum `106.7251` | Password pill still collapsed; no dot |
| `focus-esc-clear-hid` (Step 5a) | share `0.999993`, lum `107.1392` | share `0.999998`, lum `107.1750` | exit `0`, share `0.999997`, lum `107.1315` | Password pill open and empty (`\|Enter Password`) |
| `focus-click-before` (Step 5b) | share `0.999989`, lum `107.4252` | share `0.999994`, lum `107.3404` | exit `0`, share `0.999991`, lum `107.3145` | After click at `(864, 981)`: **password pill immediately open and focused (`\|Enter Password`)** |
| `focus-click-dot-hid` (Step 5b) | share `0.999993`, lum `107.4175` | share `0.999994`, lum `107.5587` | exit `0`, share `0.999990`, lum `107.5556` | **Dot visible (`•\|`)** + submit arrow `→` across CG, SCK, and `screencapture` |
| `focus-click-clear-hid` (Step 5b) | share `0.999986`, lum `107.7532` | share `0.999992`, lum `107.7749` | exit `0`, share `0.999990`, lum `107.7532` | **Dot cleared (`\|Enter Password`)** by Backspace |
| `focus-open-dot-session` (Step 5b) | share `0.999994`, lum `107.7543` | share `0.999997`, lum `107.6347` | exit `0`, share `0.999992`, lum `107.6210` | **Dot visible (`•\|`)** + submit arrow `→` |
| `focus-open-clear-session` (Step 5b) | share `0.999988`, lum `107.4748` | share `0.999996`, lum `107.5165` | exit `0`, share `0.999991`, lum `107.5285` | **Dot cleared (`\|Enter Password`)** by Backspace |
| `focus-open-dot-unicode` (Step 5b) | share `0.999988`, lum `108.1392` | share `0.999990`, lum `108.5359` | exit `0`, share `0.999990`, lum `108.6347` | **Dot visible (`•\|`)** + submit arrow `→` |
| `focus-open-clear-unicode` (Step 5b) | share `0.999993`, lum `108.9037` | share `0.999994`, lum `108.8151` | exit `0`, share `0.999984`, lum `108.8012` | **Dot cleared (`\|Enter Password`)** by Backspace |
| `final-after-esc` (Step 7) | share `0.999997`, lum `117.7720` | share `0.999998`, lum `117.8101` | exit `0`, share `0.999993`, lum `117.8282` | Empty field dismissed to multi-user picker (`Anton Abyzov` checked, `Administrator`, `Demo User`) |

## 4. Key-Posting Results by Mode and Focus Finding

| Mode | Tap / API | Collapsed pill (Step 4 / 5a) | Open & focused pill (Step 4 unicode / Step 5b) | Proof |
|---|---|---|---|---|
| `hid` | `cghidEventTap` (virtual key `0` / `51`) | Did not type a dot while pill collapsed behind Apple Watch prompt (`dot-hid-sck.png`, `focus-esc-dot-hid-sck.png`) | **PASS** — typed `•` (`focus-click-dot-hid-sck.png`, `-cg.png`, `-sc.png`) and Backspace cleared it (`focus-click-clear-hid-sck.png`) | Visual dot + `→` arrow across all 3 capture APIs; ROI `(790..820, 972..992)` mean RGB diff `19.46` |
| `session` | `cgSessionEventTap` (virtual key `0` / `51`) | Did not type a dot while pill collapsed (`dot-session-sck.png`) | **PASS** — typed `•` (`focus-open-dot-session-sck.png`) and Backspace cleared it (`focus-open-clear-session-sck.png`) | Visual dot + `→` arrow; ROI bright white px `48 -> 0`, mean RGB diff `13.65` |
| `unicode` | `cghidEventTap` + `keyboardSetUnicodeString("a")` | N/A (pill was already open) | **PASS** — typed `•` (`dot-unicode-sck.png`, `focus-open-dot-unicode-sck.png`) and Backspace cleared it (`clear-unicode-sck.png`, `focus-open-clear-unicode-sck.png`) | Visual dot + `→` arrow in both runs; Step 5b ROI bright white px `25 -> 0`, mean RGB diff `22.62` |

### Implementation-Relevant Focus Findings

1. **Collapsed password pill on wake:** After `wake`, macOS 27.3 shows `Touch ID or Enter Password` plus `Apple Watch must be unlocked to unlock this Mac.` without opening the text field. Posting `key 0` immediately while collapsed did not land a dot (and `Escape` does not open the pill).
2. **Opening the password pill:** Clicking the password-field position (`(864, 981)` in logical `1728x1080` coordinates, directly below the user avatar) opened and focused the password pill immediately (`focus-click-before-sck.png`), even while the Apple Watch text was still shown. Posting Backspace (`key 51`) also revealed the pill (`clear-hid`, `clear-session`, `focus-esc-clear-hid`).
3. **Auto-collapse timeout:** Leaving the empty password pill idle for ~20s collapses it back to `Touch ID or Enter Password`.
4. **Escape on an empty field on a multi-user Mac:** Posting Escape (`key 53`) when the password field is empty backs out to the multi-user picker (`final-after-esc-sck.png`: `Demo User`, `Administrator`, `Anton Abyzov`). Do not use Escape as a focus-reset heuristic on multi-user Macs.
5. **Logs / failed logins:** `log show --last 10m | grep -i "prohibited from synthesizing"` returned no matches. Step 6 (deliberate wrong password attempt) was not needed because capture and visual dot confirmation succeeded for every mode; `dscl . -readpl /Users/$USER accountPolicyData failedLoginCount` remains `0`.

## 5. Restore Checklist

- [x] Every key-down was paired with a key-up (`probe.swift` always posted down + 50ms sleep + up); final Escape (`key 53`, `hid`) was posted in Step 7.
- [x] `pmset -g assertions` shows no `"persi lock spike"` `IOPMAssertion` left (`IOPMAssertionRelease` returned `0` on every `wake` call; only WindowServer's standard OS-managed `com.apple.iohideventsystem.queue.tickle.nxevent` from the last HID event appeared transiently).
- [x] `sysadminctl` and `pmset` were only read; no macOS permissions, power settings, or System Settings were changed, and nothing was written under `~/Library/LaunchAgents`.
- [x] `probe.swift` and the compiled `probe` binary were deleted after saving `probe-output.txt` and this report; all PNGs and reports remain in `/Users/antonabyzov/.specwithcode/m1/scratch/2026-12-18-lock-spike/`.

## 6. Post-Spike Machine State

`m1` is left **locked** (`CGSSessionScreenIsLocked = 1`, `com.apple.loginwindow` frontmost) and must be unlocked at the machine (or with the new feature once m1 runs the release). The password field was verified empty before Step 7 Escape (`focus-open-clear-unicode-sck.png` showed empty `Enter Password`, and Step 7 Escape dismissed the empty field to the user picker with `Anton Abyzov` selected in `final-after-esc-sck.png`). Still, if the user unlocks at the machine, they should select `Anton Abyzov` if the user list is still open and confirm the password field is empty before typing.

## 7. Checked on M5 (coordinator thread, December 18, 2026)

The M5 thread fetched all 56 files with `studio_file_transfer` and checked the dot diff itself. `lock-spike-m1/password-field-crops.png` crops the password field from five SCK captures, top to bottom: `focus-click-dot-hid` (dot), `focus-click-clear-hid` (empty after Backspace), `focus-open-dot-session` (dot), `focus-open-dot-unicode` (dot), `dot-unicode` (dot). The dot is plainly there in each, so keys reach the field in all three modes. Full-resolution PNGs are kept in `~/.specwithcode/m4/evidence/1958-lock-spike-m1/`; `lock-spike-m1/` holds 1,200 px JPEG copies of the key captures and the raw `probe-output.txt`.

Proof limits of the spike:

- m1 was already locked when the spike began, so there is no unlocked baseline and the Ctrl+Cmd+Q lock chord was not exercised here (it is Persi's existing `lock` action).
- The probe ran as a descendant of a Persi agent thread; the shipped helper is spawned by Electron main. AC-83 retests with the packaged helper.
- Electron `desktopCapturer` was not measured; ScreenCaptureKit worked, and Chromium captures through it.

## 8. What this decides for the implementation

- **Tier 1 full.** Picture and keys both work from a user-session process. No fallback is needed.
- **Wake first.** Before the wake, capture shows only the wallpaper; after `IOPMAssertionDeclareUserActivity(kIOPMUserActiveRemote)` the lock UI draws.
- **Focus step: Backspace, never Escape.** After the wake the password pill is collapsed and a typed key is lost. Backspace opens and focuses it (and on an empty field does nothing else). Escape does not open it, and on an empty field of a multi-user Mac it backs out to the user picker. The unlock handler therefore posts Backspace, waits about 300 ms, clears any leftover characters with further Backspaces, then types.
- **The pill collapses after about 20 s idle.** The handler types right after the focus step; lock-screen keys from the viewer that arrive after a long pause may need one Backspace first (the viewer's panel says so).
- **Picture check.** A pre-wake lock grab is non-black (wallpaper), so "non-black" alone does not prove the lock UI is shown; the grab is still a correct picture of the screen, so it is sent.
- **Layout.** The ASCII-capable layout on m1 is `com.apple.keylayout.ABC`; `a`, `x`, `1` map to key codes 0, 7, 18.
