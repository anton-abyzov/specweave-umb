# Two Persi Dock icons after a fresh 1.3.2 install and update to 1.3.3

December 18, 2026. Nothing was read from or changed on the reporter's MacBook Air, and no Dock preference was changed on any machine.

## Result

The one confirmed defect is that macOS Persi takes no single-instance lock. Any launch that macOS does not fold into the running copy becomes a second full Persi with its own Dock icon. Increment 1933 adds the lock. The reporter's exact trigger cannot be proven without reading their Mac, so the two causes below stay possible and are covered by the guidance in `docs/studio/mac-self-install.md`.

| Candidate | Verdict | How it was checked |
|---|---|---|
| No single-instance lock on macOS | Confirmed, fixed | Shipped 1.3.3 `app.asar`: Clerk bridge requests the lock only if `process.platform !== "darwin"`; no other caller |
| Stale recent-apps tile from the first launch off the disk image (App Translocation path) | Plausible, cannot fix in code | Code reading; needs the reporter's read-only Dock dump |
| Squirrel.Mac moves the whole bundle on update, so a tile bound to the old folder goes stale | Plausible, weakened | m4 did the same in-app update and kept one pinned tile |
| Helper processes (screen control, live control, voice, resource monitor, permission probes) with their own Dock icon | Refuted | Binaries inspected; probe scripts run on M5 never registered with Launch Services |
| Different bundle identity between 1.3.2 and 1.3.3 | Refuted | Same id, name, Team ID `NMCB2JZ7QG`, identical `icon.icns` |
| "Persi has a new icon / Reload Dock" fired because of the update | Refuted | Identical `icon.icns`; fires only with a kept record from v1.1.68 or earlier |

## The prompt

The app's only icon-reload dialog is "Persi has a new icon" (`apps/desktop/src/updates/macIconRefresh.ts`). It needs a saved `mac-icon-refresh.json` whose icon stamp differs from the running build's, so it could have shown only if the Mac kept a Persi or SpecWithCode data folder from v1.1.68 or earlier. Other dialogs on this path: "Install Persi" (first launch from the disk image), and macOS's own notification-permission alert raised by the first "Persi 1.3.3 is available" notice.

## Real macOS observations

- m4 (macOS, in-app update 1.3.2 → 1.3.3 at about 11:48 PM ET on December 17, 2026): one pinned tile at `/Applications/Persi.app`, one main process, `icon refresh: bundle registered` with `offerDockRestart: false`. Evidence on m4: `/Users/antonabyzov/.specwithcode/m4/evidence/persi-dock-duplicate/m4/`.
- m3 (still on 1.2.2, never installed 1.3.x): one pinned tile, one process. Evidence on m3: `/Users/antonabyzov/.specwithcode/m4/evidence/persi-dock-duplicate/m3/evidence.txt`.
- M5 (macOS 27.3): the shipped permission probe and Settings-window tracker scripts, run as children of Persi, did not appear in `lsappinfo list`. Evidence: `/Users/anton/.specwithcode/m4/evidence/persi-dock-duplicate/m5/osascript-probe-dock-attribution.txt`.

## Real macOS check of the lock (M5, macOS 27.3)

A scratch Electron 44.10.1 app (Persi's Electron version, bundle `dev.persi.scratch.lockprobe`, `LSUIElement` so it never enters the Dock) was launched twice with `open -n` and a clean environment (`lock-probe-m5.txt`):

| Case | Main processes after two launches | Launch Services entries |
|---|---|---|
| No lock (Persi 1.3.3 on macOS today) | 2 | 2 |
| Lock taken before ready (this increment) | 1 | 1 |

With the lock, the second launch logged "lock refused: secondary quits" and the first logged "second-instance received". A normal app gets one Dock icon per Launch Services entry, so the control case gives two Persi icons, the symptom the reporter saw (their exact trigger is unconfirmed). Persi's own wiring of the lock is covered by unit tests with Electron mocked (`macInstanceLock.test.ts`, `DesktopClerk.test.ts`). A packaged Persi with the fix has not been launched twice on a Mac yet; that happens after the next release.

## Artifacts

Signed release bundles extracted (never launched): `/Users/anton/.specwithcode/m4/scratch/2026-12-17-dock-duplicate/x/`. Investigation workflow output and fix design: `/Users/anton/.specwithcode/m4/scratch/2026-12-17-dock-duplicate/design.md`.
