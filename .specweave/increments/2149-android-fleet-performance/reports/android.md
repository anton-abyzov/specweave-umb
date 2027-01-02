# Android fleet performance evidence

**The Redmi 9A is released.** No benchmark package was installed. The phone returned to the MIUI home screen, and all ADB commands stopped. No phone timing, account result or performance screenshot is available.

## Device attempt on January 2, 2027

After QA released the phone and the coordinator handed it over, the selected Redmi was online, awake and showing Home. Preflight confirmed model `M2006C3LG`, Android 10 (API 29), 32-bit `armeabi-v7a` and no lab package. The [signed baseline](measurements/lab-signed.csv) matched the selected file. The package installer opened `com.miui.permcenter.install.AdbInstallActivity` and returned the following result.

```text
adb: failed to install /Users/anton/.specwithcode/evidence/t3-android-b9e2ecc9/fleetlab-signed/fleetlab-before.apk: Failure [INSTALL_FAILED_USER_RESTRICTED: Install canceled by user]
```

The result does not distinguish an expired prompt from an explicit decline. There was no retry. A lab-only package lookup returned no match, and the foreground activity was `com.miui.home/com.miui.home.launcher.Launcher`. No benchmark process ran, no port mappings were added and no cleanup uninstall was necessary. The production package, signed-in account and app data were left alone. No M5 screen or iPhone interaction was used.

Physical measurements remain open. A person at the phone must handle the MIUI installer prompt for the isolated lab. Production installation and Play distribution remain separate.

## Offline measurements

```chart
bars | CPU for 19 list updates on the JVM | ms
Before | 312.113
After | 30.459
```

Each bar is the median of 10 runs. The 90th percentile fell from 322.885 to 37.644 ms. The median reduction was **90.24%**. This measures a single thread preparing the list, excluding networking, persistence, rendering and startup. The host was busy. Wall time varied more than CPU time, from a median of 390.210 ms and p90 of 614.372 ms to 33.081 ms and 41.415 ms.

## Repeat after review

[The reverse-order run](measurements/jvm-review.csv) used the revised cache at `20c93d788c13657ba5cb261403c1d07deb070616` first, followed by the same baseline. Median CPU time fell from 331.512 to 31.448 ms, a **90.51%** reduction. The p90 fell from 343.813 to 33.891 ms. The same 1,900-row correctness check passed on every run.

The host was concurrently building another APK. Median elapsed time fell from 707.198 to 278.654 ms, with p90 of 1,181.915 and 448.820 ms respectively. That variability is why the CPU comparison is the primary result. A 90% reduction in this one computation does not predict an equivalent reduction in phone startup time. See the [review findings and follow-up](review.md) for the clock fix and 174-case run.

## What was held constant

[The Kotlin workload](benchmark/FleetWorkload.kt) builds a saved list for 19 independent machines with 100 threads each. One by one, all 19 become available. Each update runs the whole projection. This deliberately gives the new timer no credit. Every run checks all 1,900 threads and the full model against an uncached build. Each arm ran 5 warmups, then 10 recorded rounds on JDK 21. The main arm ran first. These are repeated executions of one synthetic workload. Projects with many cross-machine links will reuse fewer rows.

The pre-change Android code comes from [the baseline](https://github.com/anton-abyzov/persi/commit/1da23e93ad5874406f213d22226c10bc76ca0059). The changed projection matches [the submitted change](https://github.com/anton-abyzov/persi/commit/f0837b8c11df4ca94620a7ba3c9018a14981b69c). A subsequent reconnect guard in the same change does not run in this workload. Neither JVM arm includes [the other reconnect patch](https://github.com/anton-abyzov/persi/pull/2281). The matched phone builds include it in **both** arms at `b4ee5e51a5`.

[Source measurements](measurements/jvm.csv) contain the 20 observations in nanoseconds. [The evidence check](benchmark/check.py) verifies the commit range, comparisons, round numbers, medians, nearest-rank p90 and CPU target. It requires separate device records for the phone gate.

## Correctness

[PR #2291](https://github.com/anton-abyzov/persi/pull/2291) built a minified Android release APK locally. See [focused cases](measurements/tests.csv), the [temporary marker test](benchmark/two-sockets.patch) and [integration results](measurements/protocol.csv).

The focused Android suites ran 167 tests with zero failures, errors or skips. They cover the publication deadline and immediate flush, independent rows, placement and handoff visibility, shell reduction, direct and Connect sessions. The virtual clock test adds a 19th machine after 49 ms. The first deadline still publishes the final list at 50 ms. A manual flush cancels the scheduled rebuild.

A separate reconnect test held back the second socket's completion marker. The old code exposed the previous timestamp and failed. The patched code showed no catch-up time until the second socket's own marker. A stale saved list can still be shown while this happens.

The Kotlin engine with the reconnect patch applied reached 19 current peers and 1,900 threads. With one peer deliberately silent, the other 18 reached 1,800 threads. Both opened a full 300-row conversation. The first draft had 300 messages but only one visible timeline item. The corrected peer emits an item for each message, and the check now requires all 300 transcript model rows. The peer has no fleet discovery endpoint, so the direct pairings remain independent.

## Package checks before installation

The matched comparison uses `1da23e93ad` and `20c93d788c`, both with [#2281](https://github.com/anton-abyzov/persi/pull/2281) at `b4ee5e51a5`. The revised build took 4 minutes 24 seconds and supersedes the unsigned package at `f0837b8c11`.

The [repeat protocol test](measurements/protocol-review.csv) uses test projects tagged `origin=automated`. An ordinary project can open its coordinator automatically. With both 19 and 18 responsive hosts the test confirmed that Home stayed selected, so the first list draw can be measured separately. The benchmark excludes automatic coordinator opening.

Both isolated, unsigned release builds passed [offline inspection](benchmark/lab_apk.py). The [package record](measurements/lab-apk.csv) includes SHA-256 hashes, version codes and compiled sizes. The manifests and shortcut targets match. All 4 schemes and 4 provider authorities belong to the lab and all 3 shortcuts target it. Both have version code 14 and include 32-bit ARM. Push configuration is empty. Release optimization kept the draw markers. Only the changed build contains the new cache reference type in its R8 mapping.

The APKs are the same length but their compiled code differs. Each APK already includes an ART baseline profile. This does not demonstrate coverage of Persi’s cold path. Do not reset the device or compilation state. Keep equal warmups and identify the order and possible profile carryover in the results. The runner checks the code and manifest against the recorded build for each side.

## Isolated signing on M5

Both builds of `com.specwithcode.android.fleetlab` use the same disposable local test certificate. The [signed package record](measurements/lab-signed.csv) ties each unsigned hash to the signed file and certificate. Both signed APKs are 26,772,237 bytes. Every one of the 205 archive entries in each package matched its unsigned input byte for byte. Each APK passed alignment checks, v2 and v3 signature verification and a separate API 29 check using v3. Neither manifest requests a shared UID. The one-time test key was discarded after signing both builds. No production signing material was used or moved.

The offline checks rejected both swapped packages, both unsigned packages, the production certificate fingerprint and an unknown signer. Four simulated package checks covered an absent lab, a known lab, an unknown file and an unrelated package path. The test allowed only the local Android archive, signing and alignment tools to run. It blocked network and device commands.

The runner pins the full signed file hashes and test certificate. Package queries are scoped to the lab. An unknown installation stops the run. Each sample identifies its signed build. No part of this check authorizes a production update or Play upload.

## Matched phone protocol

Use only the two isolated, test-signed builds after the coordinator hands over the phone. The [staging script](benchmark/prepare.py) exports Android sources from each revision, applies the same reconnect patch, replaces the application ID, URL schemes and shortcut targets, and injects timing markers. It does not install anything. Keep release minification, version code 14, 32-bit ARM and push disabled. Never instrument the release app, clear data, reset compilation state or downgrade. After the last measurement remove only the verified lab package, remove its reverse mappings and return to the home screen. Keep raw logs private.

[The peer service](benchmark/fleet.py) binds 19 loopback ports. Each simulated host takes 35–47 ms per HTTP request, 40 ms for configuration and 35 ms before confirming the cursor. Its list includes 100 active threads. Opening the first conversation exercises older-server fallback and 300 messages. One additional trial deliberately stalls the last machine for 120 seconds. These are controlled direct routes. They cannot measure Clerk, relay congestion, production fleet sizes or cellular latency.

[The runner](benchmark/run.py) accepts only the recorded lab pair and its local test certificate. It supplies explicit activity components and checks that the launcher is in front before installation, initial launch and return from the background. Later trials require the lab to retain focus. The first launch provisions synthetic direct pairings only once and is excluded from the repeated cold launches. Each measured launch starts a fresh process with retained data. The runner records model, API, ABI, battery temperature, process-relative times, CPU at catch-up and one PSS sample after opening chat. PSS is not a peak. It retains per-process timing logs and captures only the foreground lab.

- Measure the first window draw separately from the first rendered thread row. A draw callback does not measure panel latency.
- Count a machine as current only after it is online, has a timestamp and is no longer stale. The full mark also requires all 1,900 rows. A cached row or a transport connection alone cannot pass.
- Request the first chat 20 seconds after launch starts. Measure from intent delivery to the first drawn chat row. Record the process-relative intent time in `open_ms` so request timing can be checked separately from the chat draw.
- Record a 45-second background interval and measure from the same process's return to all current. Check for process loss.
- With one machine stalled, require 18 current and a usable chat without a false all-current mark. Keep misses and failed samples separate from successful timings.

## Reproduction

From a private export of the app, point `WORKLOAD` to this report’s [benchmark directory](benchmark/). In the Android project run `./gradlew --max-workers=2 --init-script "$WORKLOAD/workload.gradle" :sync:test --tests '*FleetWorkload'` for each revision. The [protocol test](benchmark/FleetProtocol.kt) runs through the real Kotlin HTTP and WebSocket code. From the export root, run `bash "$WORKLOAD/protocol.sh" "$PRIVATE_OUTPUT"` with Python and aiohttp in a private environment. The protocol test never contacts a device.

Run `python3 -B "$WORKLOAD/check.py" --signed-dir "$LOCAL_LAB"` to verify both signed files offline. This does not contact a device.

For each signed lab APK, the runner takes `--owner-handoff-confirmed --qa-release-confirmed --coordinator-handoff-confirmed --serial "$SERIAL" --repo "$EXPORT" --side "$SIDE" --apk "$APK" --output "$PRIVATE_OUTPUT"`. Use distinct output folders. Combine measurements after checking the logs. Run `python3 "$WORKLOAD/check.py" --device-results` to require both matched samples, chat, background and silent-peer trials. Keep the [source comparison](upstream.md) with the results.
