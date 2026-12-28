# Viewer keyboard capture spike

November 30, 2026. macOS 27.2.1 (26B8132). Accessibility trusted the scratch executable. No remote session was opened.

| Probe | Observation |
| --- | --- |
| Session tap, head insert | The active tap consumed the tagged down and up for both Cmd+Tab and Cmd+Space. The independently calibrated tail listener received zero of the four events. SpecWithCode was frontmost before and after each chord. Spotlight had zero visible windows at all three samples. |
| Explicit disable | The disable call returned in 0.091 ms. Quartz reported the tap disabled. The following tagged calibration event reached the tail listener. |
| SIGKILL inside callback | A separate process observed the active tap disappear 0.140 ms after the parent received the callback log. The monitor polled every 2 ms. This sample is an observation interval, not a precise kernel latency. |
| SIGSTOP inside callback | The first subsequent tagged event reached a separate downstream listener after 1,048.285 ms while the helper was still stopped. On resume the helper received a timeout notification. The periodic probes bound observed recovery, rather than the exact kernel timeout. |

The production active tap needs a watchdog outside the helper. Test the watchdog by suspending the helper while armed and measuring when the next input reaches the downstream listener. The observed operating-system fallback exceeds the 200 ms disarm budget.

## Scope and safety

The key probe marked each synthetic event with a random per-run 62-bit tag. The callback suppressed only the matching tag, chord and key event type. An unmatched tagged key-up calibrated the downstream listener before the chords and after explicit disable. Other input passed through. The failure probes subscribed only to null events, so a stopped process could never hold a person's keyboard input. Each child had a seven-second alarm and an independent eight-second parent kill timer.

The frontmost-app and Spotlight observations are point samples. No unsuppressed shortcut was posted as a positive control on the occupied desktop. The crash and hang timings exercise Quartz tap lifecycle with harmless events. Signed-app focus, renderer handoff and real-key behavior remain integration checks.

An initial attempt to measure crash recovery by waiting for the *in-flight* event after SIGKILL timed out. The monitor instead measured tap removal. During SIGSTOP the tap inventory did not report a disabled transition within five seconds. The independent event listener established when delivery resumed.

## Raw output

The first timestamp is receipt time relative to that child's launch. The second timestamp, where present, comes from the child. Cross-process intervals below use the parent monotonic clock.

```text
keys 13.054ms | 10.331 mode=keys AX=true
keys 50.154ms | 47.477 before front=com.specweave.studio SpotlightWindows=0
keys 163.330ms | 160.629 downstream type=11
keys 468.869ms | 466.116 suppressed code=48 type=10
keys 468.980ms | 466.220 suppressed code=48 type=11
keys 889.451ms | 886.660 after Cmd+Tab front=com.specweave.studio SpotlightWindows=0
keys 890.829ms | 888.118 suppressed code=49 type=10
keys 890.919ms | 888.221 suppressed code=49 type=11
keys 1520.032ms | 1517.347 after Cmd+Space front=com.specweave.studio SpotlightWindows=0
keys 1520.749ms | 1518.097 enabled=0 disable_ms=0.091
keys 1522.035ms | 1519.375 downstream type=11
keys 1833.949ms | 1831.256 downstream count=2
keys exit 0
kill 13.259ms | 10.223 mode=kill AX=true
monitor 82.389ms | active tap enabled
kill 194.734ms | 191.720 tagged null in callback
monitor 193.357ms | active tap absent
kill transition observed after 0.140 ms
kill exit -9
```

```text
observe 13.404ms | 10.174 mode=observe AX=true
observe 25.993ms | 22.809 ready
ping 12.716ms | 10.014 mode=ping AX=true
observe 65.869ms | 62.693 downstream type=0
stop 11.556ms | 8.946 mode=stop AX=true
stop 194.524ms | 191.941 tagged null in callback
ping 12.656ms | 9.729 mode=ping AX=true
ping 12.628ms | 9.802 mode=ping AX=true
ping 12.419ms | 9.624 mode=ping AX=true
ping 12.333ms | 9.531 mode=ping AX=true
ping 12.301ms | 9.497 mode=ping AX=true
ping 12.866ms | 9.855 mode=ping AX=true
ping 11.964ms | 9.235 mode=ping AX=true
ping 12.452ms | 9.567 mode=ping AX=true
ping 12.403ms | 9.592 mode=ping AX=true
ping 12.382ms | 9.568 mode=ping AX=true
ping 12.180ms | 9.432 mode=ping AX=true
ping 13.352ms | 10.385 mode=ping AX=true
ping 12.432ms | 9.530 mode=ping AX=true
ping 12.662ms | 9.726 mode=ping AX=true
ping 12.482ms | 9.692 mode=ping AX=true
ping 13.220ms | 10.157 mode=ping AX=true
ping 12.380ms | 9.476 mode=ping AX=true
observe 1310.224ms | 1307.029 downstream type=0
ping 13.134ms | 10.105 mode=ping AX=true
suspended helper: first downstream tagged null after 1048.285 ms
observe 1378.402ms | 1375.221 downstream type=0
observe 1378.439ms | 1375.286 downstream type=0
stop 1311.085ms | 1308.528 downstream type=0
stop 1311.098ms | 1308.557 timeout notification
stop 1311.125ms | 1308.583 downstream type=0
stop 1311.132ms | 1308.593 downstream type=0
```
