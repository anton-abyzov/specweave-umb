# Redmi 9A fleet performance

```chart
bars | Median time until all 19 machines were current | s
Before | 43.841
After | 4.274
```

Time to all 1,900 current rows went from **43.84 to 4.27 seconds**. Median wait from opening a chat to its first drawn message went from **24.472 to 0.997 seconds**. All 20 cold starts returned the expected rows and opened the chat. CPU time through catch-up fell 91.1%. The chat request arrived during catch-up on every baseline run and after catch-up on every revised run. The faster opening shows the benefit of avoiding that queue. It does not isolate the renderer.

Both APKs included the Android changes from [#2281](https://github.com/anton-abyzov/persi/pull/2281) at `b4ee5e51a5`, still open at measurement time. The phone comparison isolates the additional effect of [#2291](https://github.com/anton-abyzov/persi/pull/2291) in that combination. The JVM list benchmark below compares the PR to its base without #2281.

[Explore the timings and 288 upstream comparisons](changes/phone.html) · [Read the full audit](upstream.md) · [Review and CI](review.md)

## Cold starts with saved data

Each build had 1 excluded warmup and 10 measured process starts on the same Xiaomi Redmi 9A, model `M2006C3LG`, Android 10 (API 29), 32-bit `armeabi-v7a`. Values are seconds unless specified. The change column compares medians. The p90 is the ninth of 10 ordered samples. The rows of the table describe overlapping intervals.

| Measurement | Before | After | Change | Before p90 | After p90 |
| --- | ---: | ---: | ---: | ---: | ---: |
| First window draw | 0.433 | 0.320 | -26.0% | 0.601 | 0.401 |
| First thread row | 2.952 | 0.872 | -70.5% | 3.103 | 1.054 |
| 10 machines current | 30.980 | 3.971 | -87.2% | 32.055 | 4.161 |
| 19 machines current | 43.841 | 4.274 | -90.3% | 45.117 | 4.560 |
| Chat to content | 24.472 | 0.997 | -95.9% | 25.873 | 1.051 |
| CPU to all current | 98.565 | 8.753 | -91.1% | 101.537 | 9.328 |
| PSS after chat, MiB | 100.244 | 98.613 | -1.6% | 107.838 | 100.715 |

Each launch request came from the same host. Chat launch targeted 20 seconds after the host started each trial. Android delivered the intent 19.850–20.139 seconds after process creation before the change and 19.822–20.148 seconds after the change. Chat latency starts at intent delivery. It can include outstanding catch-up. The draw callback measures client drawing. Panel latency is outside that interval. Process CPU sums work across cores. Memory is one proportional set size reading after each trial reached both chat and fleet milestones.

No regression was apparent in first draw or the single memory reading per run. The measurements do not establish improvements in either. The fastest baseline catch-up was 43.149 seconds. The slowest revised catch-up was 4.746 seconds. That separation was consistent across these runs, but a second baseline was not run after the update to isolate the effect of run order.

## Where the delay occurred

Measured on the host from the first environment lookup, the median time until the first chat request changed from 43.34 to 19.74 seconds. The last shell subscription arrived at a median of 17.77 seconds before the change and 2.66 seconds after it. With the revised build, catch-up had already finished by the scheduled chat opening in every cold run. On the baseline it was still in progress in every run. The fallback from the bounded route to the full 300-message response added a median of 47.0 and 42.0 ms between requests. All host intervals use the same monotonic clock. No timestamp from one machine was subtracted from another machine's clock.

Each cold run reached 19 distinct subscriptions. On every run the process-relative time to all rows exceeded the host interval from first lookup to last subscription plus the configured 35 ms marker delay. This is a necessary lower bound. It cannot by itself prove ordering across clocks because the first host lookup occurs after process creation. The app also checked that each machine was online and current with a catch-up timestamp, and that 1,900 rows were present.

## Background and silent peer

Each build returned after 45 seconds in the background without losing its process. It drew a saved row in 241 ms before the change and 239 ms after. The revised app reached full freshness in 6.056 seconds. All 19 new subscriptions were observed.

**AC-04 resume miss.** The baseline gave a false signal on return. It reported all 19 current at 27.787 seconds. The [per-launch service records](measurements/device-subscriptions.csv) show that only 2 of 19 hosts received a new shell subscription before the next run. The other 17 could not have sent their new completion markers. This rules out a valid baseline time for resume. The earlier progress estimate treated that signal as real and is withdrawn. The aggregate events do not identify the cause. No resume speedup is claimed. The cold-start comparison remains valid. All 20 cold starts made 19 shell subscriptions each.

With machine 19 unresponsive, time to the other 18 changed from 39.26 to 4.22 seconds. Chat wait changed from 20.05 to 0.91 seconds. Neither build reported the silent machine as current. Each scenario ran once per build, so treat these as behavior checks.

## Evidence and limits

[Per-run samples](measurements/device.csv), [app events](measurements/device-marks.csv), [service request counts](measurements/device-peers.csv), [host arrival intervals](measurements/device-arrivals.csv) and [signed build hashes](measurements/lab-signed.csv) preserve the measurements. The device was on USB. Its reported battery temperature before each run ranged from 32.3–33.9 °C for the baseline to 34.0–34.7 °C for the revised build. The baseline ran first. These were consecutive runs, so the operating system's caches, compilation state and heating may affect the difference. Both versions used the same lab ID and retained its data. Only the first warmup provisioned the machine records.

The phone used an isolated test installation with synthetic data and no account. The 19 servers were independent loopback listeners on M5 with injected latency. The comparison does not establish signed-in performance, cellular network speed, relay behavior or production service availability. It does not reproduce Theo’s entire deployment. His comparison used different hardware, data and releases.

## Phone release and evidence

On January 2, 2027, at 2:29 AM EST, the lab worker released the Redmi. The [cleanup log](/Users/anton/.specwithcode/evidence/t3-android-b9e2ecc9/device/release.log) confirms that the installed lab hash matched the revised build. All 19 temporary port mappings were gone. Only `com.specwithcode.android.fleetlab` was removed. The final check found no lab package and confirmed MIUI Home in front. All device commands then stopped. Production Persi 1.1.0 (14), the signed-in account, pairing records and MIUI security settings were untouched.

| Captured on the Redmi | First list | Chat |
| --- | --- | --- |
| Baseline | [Saved rows](/Users/anton/.specwithcode/evidence/t3-android-b9e2ecc9/device/before-second/list.png) | [Waiting for content](/Users/anton/.specwithcode/evidence/t3-android-b9e2ecc9/device/before-second/warmup-check.png) · [Final exchange](/Users/anton/.specwithcode/evidence/t3-android-b9e2ecc9/device/before-second/chat.png) |
| Revised | [Saved rows](/Users/anton/.specwithcode/evidence/t3-android-b9e2ecc9/device/after/list.png) | [Final exchange](/Users/anton/.specwithcode/evidence/t3-android-b9e2ecc9/device/after/chat.png) |

The list screenshots show the lab after the warmup started. The chat screenshots come from cold run 1. The on-screen online count tracks sockets. Only the separate app events and service requests establish that a connection is current.

### Installation history

After QA released the phone and the coordinator handed it over, the selected Redmi was online, awake and showing Home. Preflight confirmed model `M2006C3LG`, Android 10 (API 29), 32-bit `armeabi-v7a` and no lab package. The [signed baseline](measurements/lab-signed.csv) matched the selected file. The package installer opened `com.miui.permcenter.install.AdbInstallActivity` and returned the following result.

```text
adb: failed to install /Users/anton/.specwithcode/evidence/t3-android-b9e2ecc9/fleetlab-signed/fleetlab-before.apk: Failure [INSTALL_FAILED_USER_RESTRICTED: Install canceled by user]
```

The initial attempt left no installation. After a new handoff, Xiaomi showed the time-limited “Install via USB” prompt for “Persi performance lab”. The second attempt succeeded without automated interaction with that prompt. The revised APK then updated the same isolated package in place. Hash checks confirmed the installation before each run.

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

The APKs are the same length but their compiled code differs. Each APK already includes an ART baseline profile. This does not demonstrate coverage of Persi’s cold path. The runner checked the code and manifest against the recorded build for each side. It used equal warmup counts and left the phone and its compilation state intact. The second build may have benefited from profile carryover.

## Isolated signing on M5

Both builds of `com.specwithcode.android.fleetlab` use the same disposable local test certificate. The [signed package record](measurements/lab-signed.csv) ties each unsigned hash to the signed file and certificate. Both signed APKs are 26,772,237 bytes. Every one of the 205 archive entries in each package matched its unsigned input byte for byte. Each APK passed alignment checks, v2 and v3 signature verification and a separate API 29 check using v3. Neither manifest requests a shared UID. The one-time test key was discarded after signing both builds. No production signing material was used or moved.

The offline checks rejected both swapped packages, both unsigned packages, the production certificate fingerprint and an unknown signer. Four simulated package checks covered an absent lab, a known lab, an unknown file and an unrelated package path. The test allowed only the local Android archive, signing and alignment tools to run. It blocked network and device commands.

The runner pins the full signed file hashes and test certificate. Package queries are scoped to the lab. An unknown installation stops the run. Each sample identifies its signed build. No part of this check authorizes a production update or Play upload.

## Matched phone protocol

The [staging script](benchmark/prepare.py) exported the two Android revisions, applied the same reconnect changes, replaced the application ID, URL schemes and shortcut targets and added timing markers. Both minified builds used version code 14, included 32-bit ARM and had push disabled. No instrumentation, data clearing, compilation reset or downgrade occurred.

The [peer service](benchmark/fleet.py) bound 19 loopback ports. Each peer waited 35–47 ms per HTTP request, 40 ms for configuration and 35 ms before confirming the cursor. Its list included 100 active threads. Opening a conversation exercised the older-server fallback and 300 messages. The silent peer held its responses for 120 seconds. These direct routes excluded account authentication, relay congestion and cellular latency.

The [runner](benchmark/run.py) targeted the isolated activity explicitly. It checked launcher or lab focus before each trial. The first launch provisioned synthetic direct pairings. A fresh process with saved data started each measured trial. The full catch-up event required 19 online machines with current timestamps and all 1,900 rows. The lab's activity drew the first list row and first chat item separately. Returning from the background used the same process. The silent trial required 18 responsive machines and a usable chat without a false 19th acknowledgment. Private logs stayed on the host.

## Reproduction

From a private export of the app, point `WORKLOAD` to this report’s [benchmark directory](benchmark/). In the Android project run `./gradlew --max-workers=2 --init-script "$WORKLOAD/workload.gradle" :sync:test --tests '*FleetWorkload'` for each revision. The [protocol test](benchmark/FleetProtocol.kt) runs through the real Kotlin HTTP and WebSocket code. From the export root, run `bash "$WORKLOAD/protocol.sh" "$PRIVATE_OUTPUT"` with Python and aiohttp in a private environment. The protocol test never contacts a device.

Run `python3 -B "$WORKLOAD/check.py" --signed-dir "$LOCAL_LAB"` to verify both signed files offline. This does not contact a device.

For each signed lab APK, the runner takes `--owner-handoff-confirmed --qa-release-confirmed --coordinator-handoff-confirmed --serial "$SERIAL" --repo "$EXPORT" --side "$SIDE" --apk "$APK" --output "$PRIVATE_OUTPUT"`. Use distinct output folders. Combine measurements after checking the logs. Run `python3 "$WORKLOAD/check.py" --device-results` to require both matched samples, chat, background and silent-peer trials. Keep the [source comparison](upstream.md) with the results.
