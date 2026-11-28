---
title: Why "Request control" was missing when M5 viewed m1
increment: 1519
date: November 28, 2026
---

# Why "Request control" was missing when M5 viewed m1

## Root cause

When M5's view of m1 started (14:38:10 EST on November 28, 2026), macOS refused the SpecWithCode app on m1 the right to control the Mac. The app checked twice in its own process, and a fresh `osascript` child checked twice more for the app. All four answers were `authValue=0`, which means denied.

On 1.0.467, m1 decides once, at the start of a session, whether to offer control. It never checks again, and it does not tell the viewer why control is missing. So the viewer drew no button and gave no reason.

The owner says SpecWithCode now reads as on in System Settings > Privacy & Security > **Device Control and Data Access**. That is the macOS 27 name for the old Accessibility list. m1 runs macOS 27.2.1, where System Settings' own strings map `ACCESSIBILITY` to "Device Control and Data Access". The log cannot tell which of these two happened:

1. **The switch was turned on after 14:38:10.** 1.0.467 never asks again during a session, so the button stayed missing.
2. **The switch belongs to another build of the app.** It reads as on while macOS refuses this build.

Two log facts weigh on this:

- **Against case 2:** the installed app's designated requirement is the Developer ID one: identifier `com.specweave.studio`, team `NMCB2JZ7QG`. Updating from one signed release to the next keeps that requirement, so the update from 1.0.458 to 1.0.467 by itself does not leave a stale switch.
- **Not resolved either way:** a switch made for a development build or another copy would still be stale. The text search of the permission log found no change to the app's entry in 24 hours, but that search can miss one.

## Evidence from m1

The evidence comes from read-only checks by a thread on m1, on November 28, 2026. The last check ran at 16:05 EST.

- **macOS:** 27.2.1 (build 26B131).
- **App:** `/Applications/SpecWithCode.app` 1.0.467.
  - Designated requirement: `identifier "com.specweave.studio" and anchor apple generic and ... certificate leaf[subject.OU] = NMCB2JZ7QG`.
  - The app was not running at 16:05:34. Its last process, pid 81027, started at 12:55 EST and was last seen at 16:01:32.
- **Helper:** `Resources/screen-control/studio-screen-control` is present. It is executable (`-rwxr-xr-x`, 168064 bytes) and signed (team `NMCB2JZ7QG`, hardened runtime).
- **Permission log (`tccd`, 24 hours), each check joined to its answer:**

  ```text
  14:38:10.398 subject=com.specweave.studio requesting=com.specweave.studio authValue=0
  14:38:10.411 subject=com.specweave.studio requesting=com.specweave.studio authValue=0
  14:38:10.619 subject=com.specweave.studio requesting=com.apple.osascript  authValue=0
  14:38:10.639 subject=com.specweave.studio requesting=com.apple.osascript  authValue=0
  ```

  - These are the only checks in 24 hours with the app as subject. They match the session start: two checks from `isTrustedAccessibilityClient` in the app, then two from the `osascript` probe in `currentPermissions`, which runs only when the first check says no.
  - Two other checks at 12:56:47 and 16:01:32 were sent by the app's process but charged to Wispr Flow (`subject=com.electron.wispr-flow`, `authValue=2`). They say nothing about SpecWithCode's own grant.
- **Agent shell:** its `trusted:true` came from a launchd `node` service (`~/.local/share/specweave/node22/bin/node`, `authValue=2`), not from the app.

## Ruled out

- **Missing helper:** it is present and executable.
- **The probe answering for `osascript`:** the log charges the probe's checks to `com.specweave.studio`, so the probe asked about the app.
- **A cached answer:** the in-process check and the fresh child process gave the same answer at the same moment.

## What changed

- **PR #1042** (merged): m1 re-checks every 3 seconds while a view is live. The viewer always shows Request control, disabled with the reason. m1's Settings shows the state with a button that opens System Settings. A switch turned on during a view brings Request control in within about 15 seconds. This covers case 1.
- **PR #1045:** every message uses the list's name on the machine's macOS: "Device Control and Data Access" on macOS 27, "Accessibility" on older macOS, and both when an older machine does not say. When the switch reads as on but macOS still refuses, the viewer and Settings say so and give the fix: remove SpecWithCode from the list and add it again. Settings adds **Reset and ask again**, which clears the app's own entry and asks macOS again. This covers case 2.

## Owner step

On m1, once the release with #1042 is installed, open SpecWithCode > Settings > Machines > Screen sharing.

- If "Control from your devices" says **Allowed**, start a new view from M5. Request control is there.
- If it says **Not allowed in macOS** while the switch in Device Control and Data Access reads as on, the switch is stale. In that list, select SpecWithCode, remove it with the minus button, then add `/Applications/SpecWithCode.app` again with the plus button. With #1045 installed, **Reset and ask again** does the same.
