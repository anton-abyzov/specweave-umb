# What slows a phone with many connected computers

**Android now does less work for each machine that reconnects.** On a physical Redmi 9A, median time to all 19 machines current fell from 43.84 to 4.27 seconds across 10 process starts per build. The first thread row appeared in 0.87 seconds, down from 2.95 seconds. Median chat wait was 0.997 seconds, down from 24.472 seconds. These [device measurements](android.md) used 19 controlled local peers and a read-only 300-message conversation. Chat opened after the revised app had caught up. The baseline was still catching up when the same request arrived. These measurements do not establish rendering speed in isolation or performance on a live account.

[Search all 288 PR comparisons](changes/phone.html) by number or topic. The [second run](android.md#repeat-after-review) includes the follow-up clock fix.

## What the original experiment measured

The [original post and image](https://x.com/theo/status/2139155422548500778) compare a Moto e15 running 2.6.3 with a development build. The [author’s reply](https://x.com/theo/status/2139155424616309029) names a stress case of 19 linked environments with roughly half a terabyte of history on the hosts. The phone did not download that history. The goal of under 3 seconds was aspirational.

| Metric | Earlier | Later | Runs shown, earlier / later |
| --- | ---: | ---: | ---: |
| All 19 current | ~74 s | ~8 s | 3 / 7 |
| Open a chat 20 s after launch | 25–46 s | 1.1–1.2 s | 2 / 3 |
| First list | ~6 s | ~8 s | 7 / 7 |
| CPU over 75 s | 100 s | 34 s | 1 / 1 |
| Peak memory | 529 MB | 407 MB | 1 / 1 |

The quoted [launch update](https://x.com/theo/status/2138872117508874386) leads back to [the 22-machine reconnect note](https://x.com/theo/status/2138793269094146456) and the [earlier announcement](https://x.com/theo/status/2138758299894108562). The [update guide](https://x.com/theo/status/2138793270822203797) concerns how that client receives an update. The [second image](https://x.com/theo/status/2138888367316324688/photo/1) measured cached publication at 13.787 → 2.949 seconds on the Moto, while all-current improved only from 15.812 to 12.319 seconds. Its 45-second resume was a single trial on each build. These are distinct comparisons. The author subsequently [reported availability](https://x.com/theo/status/2138935199866261871).

I checked the original post, media, quote chain, visible replies and the author-filtered conversation. The two other indexed author replies concern [testing on an older iPhone](https://x.com/theo/status/2139185575295066440) and [shipping native fixes](https://x.com/theo/status/2139210567676313944). The latter answers a link to [#70235](https://github.com/pingdotgg/t3code/pull/70235), a proposal to keep Gboard from restoring a sent draft. Its editor reset and generation scheme are specific to that native bridge. The post gives no performance commit. The PR matches below come from Git history and PR descriptions. X did not expose a complete archive of every nested third-party reply.

## Review coverage and limits

The [upstream range](https://github.com/pingdotgg/t3code/compare/4065801a00cf8604f8970914afc1b188a7e4bc2c...c981e9cdfbea52a9abe9647219b6dcc5d1d59a18) begins immediately after the November 24, 2026 endpoint of increment 1474. I verified ancestry and read the subjects and changed paths for **12,143 commits** through the January 2, 2027 UTC fetch. The public history extended past the archived endpoint. The later fetch included [#71225](https://github.com/pingdotgg/t3code/pull/71225) and additional commits. Neither the preservation pin nor the app’s licenses changed.

```chart
stack | Commits screened | commits
Mobile paths, shared runtime or phone subject | 2670
Other timing keywords or relevant paths | 1735
Outside the initial screen | 7738
```

The [comparison index](changes/comparisons.tsv) identifies the mechanism and Persi assessment for each of the 255 performance-labelled commits in the first group and 33 further changes. These 288 comparisons include the work already in native clients, proposed changes, follow-up tests and changes specific to a different stack. The 12 sections below explain the priorities. The full range index starts [here](changes/range-01.tsv). Each row has a SHA, source date, PR when the subject supplies one, search signals, triage group and detailed comparison group if selected. The last column is blank for screening-only rows. The broad keyword screen deliberately includes false positives. A source path match alone does not establish product parity. Source and diff inspection concentrated on the high-impact paths below. This is a full range screen and targeted code review, not a line-by-line review of 12,143 patches.

[Persi main](https://github.com/anton-abyzov/persi/tree/1da23e93ad5874406f213d22226c10bc76ca0059) is the comparison point. The reviewed code and follow-up [Android diff](https://github.com/anton-abyzov/persi/compare/1da23e93ad5874406f213d22226c10bc76ca0059...20c93d788c13657ba5cb261403c1d07deb070616) is independent of [#2281](https://github.com/anton-abyzov/persi/pull/2281), checked at `b4ee5e51a5`. Both patches apply together. Both phone builds included the same #2281 overlay. Only the separate JVM projection benchmark measured #2291 without it. The Android change [merged into main](https://github.com/anton-abyzov/persi/commit/ee405d199e657813a122513bc6293eefaefb5074) on January 2, 2027. The separate iPhone cache work in 2148 also [merged](https://github.com/anton-abyzov/persi/pull/2293). Neither merge establishes a release or an iPhone timing result. [#2281](https://github.com/anton-abyzov/persi/pull/2281) was still open when this audit closed. Increment 1624’s desktop/server benchmarks do not measure this workload.

## Highest impact first

### 1. Fleet publication

**Implemented for Android.** [#70306](https://github.com/pingdotgg/t3code/pull/70306), [#70499](https://github.com/pingdotgg/t3code/pull/70499), [#50483](https://github.com/pingdotgg/t3code/pull/50483) and [#66858](https://github.com/pingdotgg/t3code/pull/66858) address repeated start work, consolidated updates and slow peers. The [paint gate](https://github.com/pingdotgg/t3code/blob/c981e9cdfbea52a9abe9647219b6dcc5d1d59a18/apps/mobile/src/lib/launchPaintGate.ts#L6-L45) holds host answers through first draw and batches the flush. [#71297](https://github.com/pingdotgg/t3code/pull/71297) was open. In its eight alternating Moto runs the time to all connections fell from 13.9 to 8.5 s but time to current rows rose from 8.0 to 8.5 s. An earlier draw can still leave the user unable to send.

[Android](https://github.com/anton-abyzov/persi/blob/20c93d788c13657ba5cb261403c1d07deb070616/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveEngine.kt#L285-L330) already has one connection per machine, an engine dispatcher, and a 50 ms publication timer. It bypassed the timer for the most frequent notifications. The patch updates the reducer, cursor and active chat as each event arrives. It schedules one fleet projection at the first change and never pushes the deadline back. An explicit operation still publishes immediately and cancels the timer. No wait for all machines. [Swift](https://github.com/anton-abyzov/persi/blob/1da23e93ad5874406f213d22226c10bc76ca0059/apps/ios/SWCKit/Sources/SWCSync/LiveEngine.swift#L552-L619) already schedules shell publications. No JavaScript scheduler or splash gate was added.

### 2. Row dependencies

**Implemented for Android.** [#49737](https://github.com/pingdotgg/t3code/pull/49737), [#49766](https://github.com/pingdotgg/t3code/pull/49766), [#49808](https://github.com/pingdotgg/t3code/pull/49808), [#55075](https://github.com/pingdotgg/t3code/pull/55075) and [#65902](https://github.com/pingdotgg/t3code/pull/65902) reduce row churn. Persi had a per-machine cache but compared the whole directory and every listed ID. Reconnecting 19 independent hosts with 100 rows each could classify 36,100 rows for 19 status publications. The same scenario now needs 1,900 row classifications after the initial build. Those are counts from the cache rules, separate from stopwatch measurements.

The [cache](https://github.com/anton-abyzov/persi/blob/20c93d788c13657ba5cb261403c1d07deb070616/apps/android/sync/src/main/kotlin/com/specwithcode/sync/ShellSummaries.kt#L85-L182) tracks each snapshot's owner, executor and handoff references, including destinations absent on the previous pass. It builds an ID index only for a referenced destination. Real placement, project visibility, provider, display name, colour and clock changes still invalidate. Sorted lists survive a cache hit. A changed machine still classifies its own rows together because delegation and attention depend on siblings. [Compose already uses stable keys](https://github.com/anton-abyzov/persi/blob/1da23e93ad5874406f213d22226c10bc76ca0059/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/home/ProjectSidebar.kt#L235-L288). [#70824](https://github.com/pingdotgg/t3code/pull/70824) closed without merging. [#71168](https://github.com/pingdotgg/t3code/pull/71168) was open. Their React list mechanics have no direct Kotlin equivalent.

### 3. Persistent cache

**Partial on main. Separate work in 2140 and 2148.** [Startup rows](https://github.com/pingdotgg/t3code/blob/c981e9cdfbea52a9abe9647219b6dcc5d1d59a18/apps/mobile/src/state/startup-shells.ts), [#69228](https://github.com/pingdotgg/t3code/pull/69228), [#62907](https://github.com/pingdotgg/t3code/pull/62907), [#60000](https://github.com/pingdotgg/t3code/pull/60000) and [#71105](https://github.com/pingdotgg/t3code/pull/71105) reduce startup cache and config work. [#63428](https://github.com/pingdotgg/t3code/pull/63428), [#63223](https://github.com/pingdotgg/t3code/pull/63223) and [#70510](https://github.com/pingdotgg/t3code/pull/70510) shrink and incrementally encode saved turns.

[Android’s fleet cache](https://github.com/anton-abyzov/persi/blob/1da23e93ad5874406f213d22226c10bc76ca0059/apps/android/sync/src/main/kotlin/com/specwithcode/sync/FleetCache.kt) stores shell files and a separate index. 2140 reads saved colours from that index, eliminates duplicate full-list reads and avoids unchanged registry rewrites on both platforms. 2148 covers iPhone cached startup. Android still lacks a small first-paint projection, persistent bounded chats and a versioned config digest. Measure cache I/O separately with the reconnect changes applied. A minimal home projection would need per-account invalidation, safe removal and an explicit stale state. Never cache authorization as current.

### 4. Wire size

**Largest remaining candidate for large histories.** [#48467](https://github.com/pingdotgg/t3code/pull/48467) adds [opt-in default elision and repeated string IDs](https://github.com/pingdotgg/t3code/blob/c981e9cdfbea52a9abe9647219b6dcc5d1d59a18/packages/contracts/src/orchestrationV2ShellWire.ts#L10-L60). [#71166](https://github.com/pingdotgg/t3code/pull/71166) bounds old delegated work. [#48472](https://github.com/pingdotgg/t3code/pull/48472), [#48506](https://github.com/pingdotgg/t3code/pull/48506), [#48522](https://github.com/pingdotgg/t3code/pull/48522), [#48441](https://github.com/pingdotgg/t3code/pull/48441) and [#56325](https://github.com/pingdotgg/t3code/pull/56325) shrink old turns and incremental text.

[Persi already windows long turns](https://github.com/anton-abyzov/persi/blob/1da23e93ad5874406f213d22226c10bc76ca0059/apps/android/transport/src/main/kotlin/com/specwithcode/transport/MachineHttp.kt#L232-L290) with older-server fallback. Its [server’s compact option](https://github.com/anton-abyzov/persi/blob/1da23e93ad5874406f213d22226c10bc76ca0059/apps/server/src/orchestration-v2/http.ts#L105-L140) filters some nested rows and routing data. It does not implement the same wire schema. Android requests a full active shell. Do not silently drop children that inform parent attention, pending approvals, dependencies or handoff placement. Next measure decoded bytes and peak heap against a versioned lossless codec, with the same HTTP and resumed stream behavior across older clients.

### 5. Connections

**Existing capability plus one correctness fix.** [#70523](https://github.com/pingdotgg/t3code/pull/70523) removes Android WebView initialization and raises the per-host request cap from 5 to 24. [Persi already uses native OkHttp](https://github.com/anton-abyzov/persi/blob/1da23e93ad5874406f213d22226c10bc76ca0059/apps/android/transport/src/main/kotlin/com/specwithcode/transport/WebSocketConnection.kt#L43-L82), with cancellation, staggered route probes, ticket reuse and foreground resubscription. 2140 protects a pending Android handshake from online hints. The current patch prevents a replacement socket inheriting the previous catch-up timestamp. It keeps the distinction between seeded lists and server-confirmed synchronization.

[#69944](https://github.com/pingdotgg/t3code/pull/69944) overlaps a preload with connection work. [#63094](https://github.com/pingdotgg/t3code/pull/63094) shortens a direct dial. [#57086](https://github.com/pingdotgg/t3code/pull/57086), [#48468](https://github.com/pingdotgg/t3code/pull/48468), [#54292](https://github.com/pingdotgg/t3code/pull/54292) and [#59475](https://github.com/pingdotgg/t3code/pull/59475) cover route and resume work. Persi still gates the snapshot on a matching configuration. [#70539](https://github.com/pingdotgg/t3code/pull/70539) closed without a demonstrated speedup. [#70540](https://github.com/pingdotgg/t3code/pull/70540) and [#71100](https://github.com/pingdotgg/t3code/pull/71100) were unmerged relay proposals. No change to authentication or host validation. Measure actual same-host queue depth and relay memory pressure before changing concurrency.

### 6. Chat and history

**Partial on main.** [#71163](https://github.com/pingdotgg/t3code/pull/71163) prioritizes a linked chat, with a potential delay to other machines. [#66167](https://github.com/pingdotgg/t3code/pull/66167), [#65905](https://github.com/pingdotgg/t3code/pull/65905), [#61738](https://github.com/pingdotgg/t3code/pull/61738) and [#56151](https://github.com/pingdotgg/t3code/pull/56151) index deltas and reuse prefixes. [Persi retains eight closed chats in memory](https://github.com/anton-abyzov/persi/blob/1da23e93ad5874406f213d22226c10bc76ca0059/apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveSessions.kt#L192-L227), resumes by sequence, pages older history and skips unrelated shell changes. Its [transcript](https://github.com/anton-abyzov/persi/blob/1da23e93ad5874406f213d22226c10bc76ca0059/apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ChatScreen.kt#L510-L540) uses keyed visible rows. A killed process loses the in-memory window. Benchmark notification-to-first-message with a full fleet before adding a second disk cache. Keep queued drafts and pending actions separate from read-only content.

### 7. Markdown and previews

**Partial.** [#61586](https://github.com/pingdotgg/t3code/pull/61586), [#70393](https://github.com/pingdotgg/t3code/pull/70393), [#70916](https://github.com/pingdotgg/t3code/pull/70916) and [#65073](https://github.com/pingdotgg/t3code/pull/65073) localize parsing and the first document draw. The native renderer and attachment viewer bypass the React bridge. Whole-message streaming work and large PDF first-page cost remain worth tracing. A fixed fleet list benchmark cannot establish parser or PDF latency. [#70765](https://github.com/pingdotgg/t3code/pull/70765) was still a proposal.

### 8. Native client

**Different implementation.** [#70457](https://github.com/pingdotgg/t3code/pull/70457) fixes idle React Native frame callbacks, superseding [#70421](https://github.com/pingdotgg/t3code/pull/70421). Native Compose does not run that callback. [#53259](https://github.com/pingdotgg/t3code/pull/53259) adds an Android ART profile. The [two APKs](measurements/lab-apk.csv) already bundle ART profiles. That corrects the initial concern that no profile ships. A dedicated Persi startup profile still needs release traces, evidence of app method coverage and a matched compilation state. Terminal glyph optimizations [#66605](https://github.com/pingdotgg/t3code/pull/66605) and [#69610](https://github.com/pingdotgg/t3code/pull/69610) concern a different renderer. The iOS text and scrolling changes belong with native Swift profiling.

### 9. Attachments and input

**Existing local protections, additional device checks warranted.** Persi downscales photos, keeps drafts and separates sending from display. [#63455](https://github.com/pingdotgg/t3code/pull/63455) cuts photo memory, [#64128](https://github.com/pingdotgg/t3code/pull/64128) parallelizes iOS attachment transfers and [#71107](https://github.com/pingdotgg/t3code/pull/71107) protects interrupted dictation. [#71035](https://github.com/pingdotgg/t3code/pull/71035) was an open Nitro offline proposal. Do not infer durable offline delivery from an in-memory retry or a draft. Check Gboard’s late edits, large images and background voice independently. No microphone or real user draft was used for this work.

### 10. Search and picker

**Lower priority for launch.** [#60853](https://github.com/pingdotgg/t3code/pull/60853), [#61536](https://github.com/pingdotgg/t3code/pull/61536) and [#71225](https://github.com/pingdotgg/t3code/pull/71225) concern search inputs, model scoring and favorite selection. Persi has lazy model groups and per-thread model drafts. The live engine still derives model choices at publication. Reducing publications helps, but the large-catalog lookup needs its own trace.

### 11. Review and tools

**Mostly on-demand work.** [#66371](https://github.com/pingdotgg/t3code/pull/66371), [#70091](https://github.com/pingdotgg/t3code/pull/70091), [#48480](https://github.com/pingdotgg/t3code/pull/48480) and [#65910](https://github.com/pingdotgg/t3code/pull/65910) delay optional queries and reuse parsed patches. Android’s main launch follows settings and device state alongside the shell. It does not mount the upstream desktop PR dashboard. Device subscriptions are separate from the list and still deliver data. Profile idle subscription bytes before deferring them.

### 12. Host and tooling

**Independent follow-up.** [#70448](https://github.com/pingdotgg/t3code/pull/70448), [#69815](https://github.com/pingdotgg/t3code/pull/69815), [#70213](https://github.com/pingdotgg/t3code/pull/70213) and [#71155](https://github.com/pingdotgg/t3code/pull/71155) concern read concurrency, shared snapshots, archived branches and write volume. Persi uses read snapshots, immediate enrichment and bounded history. Host-side wins need an isolated database benchmark with overlapping phones. Android does not use Metro, the React compiler or the Nitro release pipeline. [#48543](https://github.com/pingdotgg/t3code/pull/48543) is the useful process change here. Keep a reproducible byte, timing and correctness comparison with each performance change.

## Decision

Keep the native changes where the cost was demonstrated. Next compare a lossless smaller shell and a compact Android startup index, in that order if live transfer dominates, reversed if the first cached list dominates. Measure first draw, first rows, half and all confirmed machines, active chat content, CPU and memory separately. Count late and missing hosts explicitly. The source history and local JVM result cannot establish the speed of a phone on a live account.
