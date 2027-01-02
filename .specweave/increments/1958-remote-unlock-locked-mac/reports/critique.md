**Verdict: fix first.** The core architecture is right. The lock screen of a logged-in user is in that user's Aqua session, so the existing user-session helper is the right first try, and no root daemon is needed. But the spike as written can give a false "refused" result. It can also leave m1 locked with no stated way back. And five design gaps could type the password into the wrong place, strand the Mac, or hide a missing condition from the viewer.

**Corrections**

1. **D-19 needs the owner's confirmation before it is recorded.** AGENTS.md says to ask before auth changes, and a new remote path into the login session is one. The owner's quote ("be more flexible ... unlock it even if it's locked") does not cover these choices, which are the design's own:
   - lock-screen keys and clicks pass;
   - Can unlock is ticked by default;
   - "Leave unlocked";
   - a device can turn on its own Can unlock remotely;
   - browser tabs are excluded.

   Confirm them in one `ask_user` card before AC-55, the way AC-32 recorded D-17. D-19 must also amend 1519 D-15, which says the future video track is "cut before a lock-screen frame can leave (D-02)".

2. **The probe will not compile as written.** The local SDK marks `CGDisplayCreateImage` `SCREEN_CAPTURE_OBSOLETE(10.6,14.4,15.0)`. Plain `swiftc` targets 27.3 and rejects it as unavailable. Build with `swiftc -target arm64-apple-macos14.0`, or drop that call and keep ScreenCaptureKit plus `screencapture`.

3. **Spike results can't tell "no permission" from "lock screen filtered".** Before every `key` and `grab`, the probe must print `CGPreflightPostEventAccess()` and `CGPreflightScreenCaptureAccess()`. It must also check `log show` for "Sender is prohibited from synthesizing events". A posting failure with preflight false is a TCC result, not a lock-screen result.

4. **Step 6 (the launchd Aqua agent) is a guaranteed false negative.** A probe started by launchd is its own responsible process. It has no PostEvent or Screen Recording grant, so its keys are dropped whatever the lock does. Granting the probe would take owner clicks under "System & App Protection Override" on 27.3. So either drop step 6, or report it as "untestable without a grant" and never as "refused".

5. **Tier 2 rests on a weak premise.** If a child of the app can't post to the lock screen, a launchd Aqua agent for the same user in the same session is unlikely to do better. Vendors differ by their root LoginWindow agent and their entitlements, not by being launchd agents. `SMAppService.agent` also needs its own TCC grants, which means new owner clicks. Real fallbacks, in order:
   - the other event taps and IOHIDPostEvent;
   - a CoreHID `HIDVirtualDevice` (the entitlement needs an Apple request from the owner's account), or the Karabiner DriverKit VirtualHID (a system extension the owner approves at the Mac);
   - Apple Screen Sharing, which the owner turns on.

   Each of these is an owner decision. Label them that way in the tier table.

6. **The spike must say how m1 gets unlocked.** "Leave the unlock to the owner, at m1 or later through the built feature" can leave m1 locked for weeks. Meanwhile Persi screen sharing to m1 shows only the placard, and computer use on m1 stops working. Before step 2:
   - get an `ask_user` yes that the owner can unlock m1 within a stated window, because they are at it;
   - or confirm Screen Sharing is already on for m1 with `launchctl print-disabled system | grep screensharing`, read only;
   - confirm with `specweave-studio db query` that no thread is driving m1's screen or holds a screen-share session there.

   Also record whether m1 has a display online. A headless Mac's lock-screen results don't carry over to Macs with a display.

7. **Leftover keys in the password field.** If step 4's `a` lands and Backspace doesn't, the owner's first unlock fails. Steps 4 and 5 also run back to back. Post Escape at the end, which clears the field, and tell the owner the field may hold one character. Step 5's `log show` lines may be redacted as `<private>`, so a missing line does not prove the key never arrived. Fall back to the owner looking at the screen.

8. **New risk found on the web: focus.** On Tahoe 26.4.1, an unlock plug-in's password field took no keys until someone physically clicked it ([thread 824458](https://developer.apple.com/forums/thread/824458)). That is a third-party plug-in, but the spike should add a case where it posts Return or a click at the field before typing. The unlock handler may need a focus step that works without a picture.

9. **The unlock handler can type the password into the wrong window.** Today's `screenBlock` counts a running screen saver or loginwindow in front as locked, even when `CGSSessionScreenIsLocked` is false. Two cases:
   - With a password-less saver, or the "require password after N minutes" grace period, the wake dismisses the saver.
   - Someone at the Mac unlocks it while the password is being typed.

   In both, the remaining characters and Return go into whatever app is in front. Required: `screenLocked == true` and loginwindow in front, re-read before every character. Abort and zero the buffer the moment either changes. Add an AC for this. It is the most serious gap.

10. **Blind clicks at the lock screen can strand the Mac.** When `picture:false`, clicks have no target. A click on "Switch User" moves the console to the login window, so `onConsole` turns false and the hard block applies. A Restart or Shut Down on a FileVault Mac ends at pre-boot, which nothing reaches. Must-have: refuse clicks at `lock_screen` unless `lockScreen.picture` is true, and keep keys. That fits D-17's spirit, because keys still pass.

11. **The failure cap can be bypassed through plain keys.** Plain lock-screen keys plus Return are a second guessing path that AC-67 never counts. Either count "Return pressed at `lock_screen`, still locked 5 s later" as a failure too, or state that the cap covers only the Unlock record and macOS's own throttle is the real limit. Also, the key path shows the password's length and timing on the wire. That is acceptable under D-17, but say so, make the panel's Unlock record the default, and keep receipts (`keysBlocked` and its kin) from recording key counts at the lock screen.

12. **The viewer cannot show the "Turn on Can unlock" line.** In the skew table's last row, a new machine without the grant does not announce `lock_screen`. So the viewer can't tell it from an old machine and can't show that line. Add a second signal: a feature such as `lock_screen_available`, or `lockScreen:{allowed:false}` on `live`.

13. **The "installed viewer" gate is undefined.** "Verified machine link (`viewer.machine`, AC-52)" is the banner-naming announce. AC-52 also covers a failed link, which falls back to the claimed name. Gate on a link that succeeded and was proven, not on the field being present. As written, the gate also shuts out the iPhone app, which D-19 says it allows. Either define how the iPhone proves it is the app, or drop the iPhone from D-19.

14. **Re-lock timing and how it can fail.**
    - `SCREEN_SHARE_SILENCE_MS` is 2 minutes. A silent drop leaves the Mac unlocked for up to 2 minutes, so AC-68's "within 3 s" must be measured from the host's end event.
    - The opposite problem: a socket close re-locks at once, so a Wi-Fi blip means typing the password again. For flexibility, add a reconnect grace of about 30 to 60 s.
    - Re-lock depends on a posted Ctrl+Cmd+Q chord. The helper exits after 120 s idle, and the user can remap the shortcut. The host must start the helper if needed, read `CGSSessionScreenIsLocked` 2 s later, and record `relock_failed` and tell the viewer when it is still unlocked.
    - The helper should re-lock by itself on stdin EOF or SIGTERM after an unlock, unless "Leave unlocked" was sent. That closes most of the gap the design lists as "a Persi crash after an unlock".

15. **Typing layout.** Secure input forces an ASCII-capable layout. Map key codes with `TISCopyCurrentASCIICapableKeyboardLayoutInputSource`, not the desktop's active layout. The lock screen's input source can differ from the desktop's.

16. **The password in JS memory.** "Zero the buffer" is only possible in Swift. JS strings can't be wiped. Carry the password as a `Uint8Array` from the viewer field through the host to the helper and `fill(0)` it after use. The base64 line to the helper is a JS string too, so write the bytes directly or keep the window short and say so. The 256-byte padding needs a length prefix and a stated maximum password length, with longer passwords refused.

17. **Can unlock is self-grantable.** `promptTouchID` accepts the account password (the comment at `screenShare.ts:560` says "Touch ID, Apple Watch or the account password"). Under D-17 a remote viewer can type that password, so a device can grant itself Can unlock. That is fine for flexibility, but the design must state that Can unlock adds no protection beyond the password. Default-ticked in the dialog is acceptable only if the person approving sees the lock-screen sentence. AC-73 should check that the checkbox and its wording are visible.

18. **AC fixes.**
    - AC-61: wake, up to 2 s wait, typing and a 5 s poll can run past 7 s. Set 10 s, and define `ok` as the lock key false within 5 s.
    - AC-63: mean luminance under 2 can misread a dark wallpaper. Use the share of pixels that are not zero, and compare with the unlocked baseline.
    - AC-74: list the sinks the marker search covers (helper stderr capture, desktop main log, server log, the `ScreenShareStore` file, receipts, telemetry mock payloads), or it can't be tested.
    - AC-80: the hardware check on a fast-user-switched session needs a second account on m1. Creating one is an account change that needs owner approval, so keep that case in unit tests. The "scripted agent check" also clashes with D-16 (agents have no path to screen sharing). Define it as running the packaged helper binary directly, and add a lock-screen capture check through the real `desktopCapturer`. The spike only infers that result from ScreenCaptureKit.
    - Missing AC: a session that starts while the Mac is already locked. Today `sendLive` runs before the first `tick` (verified), so the viewer gets `features` first. Test that an opt-in sent while `showingLocked` takes effect.

19. **Re-pin the line numbers.** origin/main is now `fc3eb18e95`, not `e2a6e48970`. `screenShareSession.logic.ts` is still 1,729 lines, but check the other line numbers before writing the tasks.

**What holds up:**
- The decision to run no root daemon and no LoginWindow agent.
- The out-of-scope list: FileVault pre-boot, the login window before login, system sleep.
- Lock state as an optional field on `live` rather than a new phase.
- The opt-in on viewport record type 20.
- The helper gate-3 compatibility rule.
- Not depending on the picture.
- The browser-tab exclusion is justified by the 1490 edge threat. Ask the owner about it in the card from item 1 rather than dropping it.

Code checks were read-only at `origin/main` `fc3eb18e95`: `native/screen-control/Gate.swift`, `native/screen-control/Actions.swift`, `apps/desktop/src/screenShare/screenShareSession.logic.ts`, `apps/desktop/src/ipc/methods/screenShare.ts` and `packages/contracts/src/screenShare.ts`. The SDK header was `/Library/Developer/CommandLineTools/SDKs/MacOSX.sdk/System/Library/Frameworks/CoreGraphics.framework/Headers/CGDirectDisplay.h`.

Sources:
- [SFAuthorizationPluginView password field needs a click on Tahoe 26.4.1](https://developer.apple.com/forums/thread/824458)
- [macOS 27.3 PostEvent under System & App Protection Override](https://developer.apple.com/forums/thread/860768)
- [CGEventPost from an app vs. the command line](https://developer.apple.com/forums/thread/724603)
- [Synthetic input at the pre-login window](https://developer.apple.com/forums/thread/62687)
- [Objective-See, Synthetic Reality](https://objective-see.org/blog/blog_0x36.html)