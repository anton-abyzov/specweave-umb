# Jarvis concurrency and Photo Booth guidance

[Persi PR 1782](https://github.com/anton-abyzov/persi/pull/1782) at `8d402c936d331c6febdc3185793489ebad6d8f3b`

```mermaid
flowchart TD
 A["Play chess while you create a slide about gravity"] --> B["Review the slide request"]
 B -->|Cancel| C["Stop both"]
 B -->|Physical Send| D["Assistant accepts message"]
 D --> E["Queue slide work"]
 D --> F["Start Chess in the foreground"]
 E --> G["Read back the answer when ready"]
```

A busy assistant can queue the slide. Jarvis starts Chess without waiting for the answer. The user can edit the slide request before sending. Stopping the foreground does not recall a sent message.

[Apple Accessibility](https://developer.apple.com/documentation/applicationservices/1462091-axuielementperformaction) targets actions exposed by individual elements. [Scripting Bridge](https://developer.apple.com/documentation/scriptingbridge) depends on each app’s scripting support. Neither supplies an independent second mouse. The existing assistant queue lets document work proceed while one controller owns the keyboard and pointer. The patch does not include a Keynote adapter.

## Guide

“Watch Photo Booth and guide me” samples the shared display while the same Photo Booth process and window remain in front. Other visible content can be included. Jarvis does not open the camera. Following [Apple’s guidance on late frames](https://developer.apple.com/library/archive/technotes/tn2445/_index.html), Jarvis avoids a backlog. It checks for a fresh screen one second after a response finishes, skips unchanged images and accepts only speech. It stops at 6 model turns, 30 follow-up checks or the session limits. Brief events can be missed. Watching requires a ChatGPT plan session.

## Verification

698 checks passed across 6 focused suites. Typed and spoken dispatch, cancellation, takeover, failed submission, duplicate frames, focus changes, off-display frames, wake words, closing and provider restrictions used simulated helpers and servers. The checks establish dispatch order. No native slide, camera result or end-to-end timing was produced. Actual speed depends on tier availability.

## Local recognition on m4

```chart
bars | Median parse and match time | ms
Hey Jarvis, quickly open Photo Boost | 0.098
Open Photo Booth | 0.091
Swarm it, open Chess | 0.087
```

The production parser and matcher at `8d402c936d331c6febdc3185793489ebad6d8f3b` ran 1,000 times per phrase after 50 warm-ups against 155 installed bundles. The first two phrases selected `com.apple.PhotoBooth`. The third selected `com.apple.Chess`. Timings exclude index creation, speech recognition, model inference and app launch.

Two additional offline end-to-end checks passed with a local server, a simulated helper and simulated provider responses. The installed version on m4 was `1.3.2`. It did not contain the pending patch.

[Benchmark output](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-17-jarvis-speed/bench.jsonl) · [Offline tests](/Users/antonabyzov/.specwithcode/m4/scratch/2026-12-17-jarvis-speed/e2e)

## Merge and verification

[PR 1782](https://github.com/anton-abyzov/persi/pull/1782) merged into app `main` as `2a47f47bf2e6b47912eb2bbd428fad6d5efe445b`. Its stable patch ID `0705f8c32882e256c82ed57a1e6c14f5105f9ed2` matches the reviewed branch diff. GitHub reported 22 passing checks and 8 skipped. [SpecWeave verification](/Users/antonabyzov/.specwithcode/m4/worktrees/specweave-umb/feat-jarvis-speed-and-app-recognition/.specweave/increments/1925-jarvis-speed-app-recognition/reports/verify.md) passed all 5 criteria and 5 tasks. The local proof mapping used all three package and all three server shards in place of obsolete job names. The worktree configuration was restored unchanged.

## Review provenance

Gemini 4 Neon approved the exact product commit in round 3 before the last CI jobs finished. Persi declined the duplicate review because the same commit was already approved. After verification, the original approval was recorded again with `specweave review --record`. Entry 4 is a receipt for round 3. No new reviewer ran. The 12 files in scope match the merged files byte for byte.

The increment closed with no linked Jira or Azure DevOps stories. The optional tracker hooks reported missing credentials. The release and live device checks remain separate.
