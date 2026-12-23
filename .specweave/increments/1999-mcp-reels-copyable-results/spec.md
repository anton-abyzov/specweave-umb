# MCP reels: one result you can copy

## Problem

The 1584 series explained what MCP is in five published films (m1, m2, m3, m4, m6). None of them lets a viewer copy one concrete result in a minute, and the strongest references open on a finished result: De-LrmAixqM (734K views, 18,119 comments) and DfnY4hMvnl5 (595K views, 8,290 comments), read November 30, 2026. The fifth script (m5) was never produced. The campaign publisher confirmed the gap on December 23, 2026, and says Russian is the thinner side of the YouTube queue.

## Scope

In: a reference audit that adds new viral links, audio measurements and an overlap map; three original vertical films in English and Russian (six masters); one real downloadable resource per comment keyword; publishing packages handed to the campaign publisher.

Out: publishing or scheduling (thread `mcp:7bc3d7a5-24b6-4714-abcf-c5360e860088` only); new face recordings; the cross-machine agent film, the "Claude and a second model" film and the six Instagram recreations, which have other owners; paid generation outside existing plan credits.

## Acceptance Criteria

- [ ] AC-01: `reports/audit.md` lists every supplied and screenshot reference with its analysis file, at least 8 further viral links with counts and read dates, audio measurements for every obtainable reference, and an overlap verdict per concept with the evidence file.
- [ ] AC-02: Each film opens on the finished result inside the first 2 seconds, and every product claim is backed by a recording of a run that happened, with its prompt, log and output kept.
- [ ] AC-03: Each film exists in English and in Russian as its own 1080x1920 master with its own voice, captions and Persi screens in that language. No spoken line overlaps another, and a transcript of the master matches the script.
- [ ] AC-04: Each master decodes without errors, measures -14 LUFS within 1 LU and a true peak of -1.0 dBTP or lower, has music within 9 to 13 dB of the voice above 300 Hz, keeps text inside the safe zone, and shows no private name, path, email or token in frames sampled 4 times a second.
- [ ] AC-05: Each film has one keyword, and its resource is a real file that was followed from a clean folder and worked.
- [ ] AC-06: Each language package holds the master, SHA-256, cover, title, caption, pinned comment, resource, AI-use answer with a reason, and music rights, and the publisher thread has received it.
- [ ] AC-07: An independent reviewer from another model family has seen the final frames, scripts and claims, and its blocking findings are fixed.

## Approach

1. Audit first, and reuse the 1561 and 1584 breakdowns instead of redoing them.
2. Record real runs in an isolated Persi server with an empty data folder and neutral project names, driven headless. Nothing is captured from Anton's own workspace.
3. Compose in HTML with deterministic frame rendering, using the 1584 narration factory for voice timing. Each film follows its reference's structure and pacing with an original script and original shots.
4. Send each film as soon as it passes, without waiting for the series.

Order: R1 a floor plan becomes a 3D room through Blender MCP; R2 a browser server finds and fixes a phone layout bug; R3 a measured answer to "MCP is dying": 91 tools loaded up front against tool search. R3 replaced "one server, every agent" after the overlap map scored that idea 8 of 12 against published posts.

Rejected: five more "what is MCP" explainers (already published), a talking-head avatar (no new face recordings), redrawn product screens.

Risks: a run may not give a clean result, in which case the claim changes and the footage does not. An MCP server that executes code is a real risk for viewers, so the resource says what each server can touch.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Three films rather than nine → quality over count (reversible)
- D-02 Voice → Anton's existing ElevenLabs voice on current plan credits
- D-03 No avatar → screen, 3D and motion only
### Open
- none

## Tasks

### T-01 Reference audit, audio measurements and overlap map
- AC: AC-01 | Files: [.specweave/increments/1999-mcp-reels-copyable-results/reports/audit.md] | Test: [every link in the audit has a count, a read date and an evidence path]

### T-02 Real runs and recordings
- AC: AC-02, AC-05 | Files: [.specweave/increments/1999-mcp-reels-copyable-results/reports/runs/] | Test: [each run folder has the prompt, the log and the output]

### T-03 R1 floor plan to 3D room, English and Russian
- AC: AC-02, AC-03, AC-04 | Files: [.specweave/increments/1999-mcp-reels-copyable-results/reports/films/r1/] | Test: [reports/films/qa.py r1]

### T-04 R2 phone layout bug, English and Russian
- AC: AC-02, AC-03, AC-04 | Files: [.specweave/increments/1999-mcp-reels-copyable-results/reports/films/r2/] | Test: [reports/films/qa.py r2]

### T-05 R3 is MCP dying, measured, English and Russian
- AC: AC-02, AC-03, AC-04 | Files: [.specweave/increments/1999-mcp-reels-copyable-results/reports/films/r3/] | Test: [reports/films/qa.py r3]

### T-06 Independent review and fixes
- AC: AC-07 | Files: [.specweave/increments/1999-mcp-reels-copyable-results/reports/findings-log.md] | Test: [no open blocking finding]

### T-07 Packages and handoff to the publisher
- AC: AC-05, AC-06 | Files: [.specweave/increments/1999-mcp-reels-copyable-results/reports/packages/] | Test: [checksums match and the publisher thread acknowledged each package]
