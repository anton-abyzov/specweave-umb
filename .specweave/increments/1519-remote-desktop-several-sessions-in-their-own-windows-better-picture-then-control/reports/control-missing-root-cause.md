---
title: Why "Request control" was missing when M5 viewed m1
increment: 1519
date: November 28, 2026
---

# Why "Request control" was missing when M5 viewed m1

## Root cause

The SpecWithCode app on m1 does not have macOS Accessibility.

On 1.0.467, the host announces `control` only if two things hold when a session starts. First, the helper must be executable. Second, `currentPermissions().accessibility` must be true. The host never checks again and never tells the viewer why control is missing, so the viewer drew no button and gave no explanation.

## Evidence from m1

The evidence comes from read-only checks by a thread running on m1, on November 28, 2026.

- **App version:** `/Applications/SpecWithCode.app` is 1.0.467.
- **Helper:** `Resources/screen-control/studio-screen-control` is present. It is executable (`-rwxr-xr-x`, 168064 bytes) and signed (TeamIdentifier `NMCB2JZ7QG`, hardened runtime).
- **macOS permission log (`tccd`, last 8 hours):** every Accessibility check made for the app's bundle ID was denied.

  ```text
  2026-11-28 14:38:10.398 subject=com.specweave.studio authValue=0, authReason=4
  2026-11-28 14:38:10.411 subject=com.specweave.studio authValue=0, authReason=4
  2026-11-28 14:38:10.619 subject=com.specweave.studio authValue=0, authReason=4
  2026-11-28 14:38:10.639 subject=com.specweave.studio authValue=0, authReason=4
  ```

  The four checks match the session start:
  - two from the app's own `isTrustedAccessibilityClient`;
  - two from the `osascript` probe in `currentPermissions`, which runs only when the first check says no.

  `authValue=0` means denied.
- **Agent shell:** its `trusted:true` came from a launchd `node` service (`~/.local/share/specweave/node22/bin/node`, `authValue=2`). That process is not the app, so it says nothing about the app's grant.

## Owner step

On m1: open SpecWithCode > Settings > Machines > Screen sharing and click **Open Accessibility settings**, or open System Settings > Privacy & Security > Accessibility directly. Turn on SpecWithCode there.

- On 1.0.467, start a new view after granting.
- With the fix, an open view gets **Request control** within about 3 seconds.
