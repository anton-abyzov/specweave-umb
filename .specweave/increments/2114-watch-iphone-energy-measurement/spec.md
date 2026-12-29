# Measure Watch and iPhone energy use on real devices

## Problem

1870 changed the code that wakes, redraws and sends sound on the Watch and the iPhone. Nobody measured energy before or after, so it is not known whether the battery lasts longer. On December 14, 2026 the paired Watch could not open the Bluetooth connection the measurement needs.

The "10x" in the title of 1870 is a target. No reading supports it, and no reading contradicts it.

## Scope

In: energy, voice delay and missed updates on one real iPhone and its paired Watch, for the build before 1870 and a current build.

Out: new battery fixes. If a reading shows no gain, or a loss, write it down as it is and open a separate increment for the fix.

## Acceptance Criteria

- [ ] AC-01: For the iPhone and for the Watch, `reports/power.md` gives the median energy per minute used by the app, before and after, for each matched active and background trial. It says for each trial whether the after value is at most 10% of the before value. A reading below the noise of the idle device is written as "not resolved", never as a pass.
- [ ] AC-02: The same trials record delivered voice turns, missed updates and the 95th percentile voice delay. No turn or update is lost, and the added delay is at most 100 ms.

### Taken over from 1870

On December 29, 2026 the unmeasured criterion of `1870-watch-iphone-battery-drain` moved here with its task T-02. It was not met there.

| 1870 criterion | Original wording | Here |
|---|---|---|
| AC-04 | For each device, median app-attributable energy per minute is at most 10% of baseline in each matched active and background trial. Preserve delivered turns, no missed sync and no more than 100 ms added p95 voice latency. | AC-01, AC-02 |

The hardware gates B1 to B6 in the Approach of 1870 give the longer scenarios. They are optional here, after the paired trials.

## Approach

A person must do this. It needs the iPhone and the Watch in hand, both unlocked and trusted by the Mac, and it cannot run on a simulator.

1. On the Mac with Xcode: check out the app repository `anton-abyzov/persi` twice, at `9754f6edcc^` (before 1870) and at current `main` (after). Build both in Release with the same signing.
2. On the iPhone: turn on Developer Mode, charge above 80%, turn off Low Power Mode, set a fixed brightness, and stay on the same Wi-Fi. On the Watch: turn on Developer Mode, charge above 80%, set a fixed brightness.
3. On the Mac: open Xcode, then Window > Devices and Simulators, and wait until the iPhone and the paired Watch both show as connected. This is the step that failed on December 14, 2026. If the Watch does not connect, stop and write that down.
4. On the Mac: with the "before" build installed, open Instruments and record the iPhone with the Power Profiler template for 15 minutes. Unplug the iPhone and record wirelessly, because a charging phone gives no usable reading. If Instruments offers no power reading for the Watch, note the battery percentage in Watch Settings > Battery at the start and the end of a run of at least 60 minutes, and say in the report that this is a coarse reading.
5. Record 15 minutes with the app closed on both devices. This is the idle value to subtract.
6. Active trial, 15 minutes: open Home on the Watch, open the same three conversations in the same order, and speak the same ten prompts, one each minute.
7. Background trial, 15 minutes: start one conversation, lower the wrist and lock the iPhone. Count the updates that arrive.
   - Voice delay: film the screen with sound during every prompt, and take the time from the last spoken word to the first word of the answer. This works for both builds.
   - For the Watch, also save the `watch-trace` lines (subsystem `com.specwithcode.live`) from Console on the Mac after each trial. Both builds write them. The per-turn `firstAudioMs` value on the iPhone exists only in the newer build, so it cannot be used for the comparison.
8. Do steps 6 and 7 three times for each build. Alternate the builds (before, after, after, before, before, after), so that battery level and heat do not favor one of them.
9. Write each reading, the medians, the iPhone and Watch models, the OS versions and both commits into `reports/power.md`.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Which build is "before" → the parent of `9754f6edcc`, the first commit of 1870. Later battery work (1883, 1907) is part of "after", so the result is for all of it together.
### Open
- none

## Tasks

### T-01 Run the paired trials on a real iPhone and Watch and write the report
- AC: AC-01, AC-02 | Files: .specweave/increments/2114-watch-iphone-energy-measurement/reports/power.md | Test: test -s .specweave/increments/2114-watch-iphone-energy-measurement/reports/power.md
