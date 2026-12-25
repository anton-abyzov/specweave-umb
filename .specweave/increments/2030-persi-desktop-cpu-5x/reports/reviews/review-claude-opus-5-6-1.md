<!-- specweave review: reviewer=claude-opus-5-6 model=claude-opus-5-6 family=claude author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=1f4ab55fdbce4de33ab3eedf389ba58fd17aa85b head=d680c876d7ea981ec82e243ebaf360190d1c464b at=2026-12-25T22:18:31.958Z -->
# Review: 2030 final: the increment, its report and its evidence
Verdict: ship · risk: low · 10 files · 3 findings (0 critical, 0 high, 0 medium, 3 low)
Reviewer context: one session (Claude Opus 5.6) that started in a fresh context and looked three times on December 25, 2026. The second and third look are by the same session, so they are not independent of the first. App code d680c876d7ea981ec82e243ebaf360190d1c464b, base 752017ed9ebf. Report as of umbrella commit 95edb7c29. The code of each pull request was reviewed by another model family; this review covers the last code change, the report and the criteria. The counts above are the findings still open.

The 10 files are the four files of the last code change, `spec.md`, and in `reports/` the files `results.md`, `persi-cpu.html`, `before.md`, `data/live-m5.json` and `data/all-processes.json`. The other data files were used as evidence.

The first look had 23 findings (4 high, 3 medium, 16 low). The second found 21 of them fixed everywhere, 2 fixed in part, and had 8 open points (1 high, 7 low). The third found all 8 answered. The three points below are new and small. The verdict does not depend on them.

## Findings still open

## [low] .specweave/increments/2030-persi-desktop-cpu-5x/reports/results.md:19 The garbage collection figure leaves out 1.3.29
The new paragraph in the lead compares 0.4 to 0.5 seconds with 1.3.33 only (1.6 to 1.9). The rest of the lead compares with 1.3.29, which took 1.3 seconds (line 193). Correct text: "On 1.3.29 it took 1.3 seconds, on 1.3.33 1.6 to 1.9."

## [low] .specweave/increments/2030-persi-desktop-cpu-5x/reports/persi-cpu.html:90 239 ms reads as if counted from pressing the button
The sentence before it counts from pressing (251 ms), so threads with real content seem to open faster than light ones. 239 and 669 ms count from letting go (`data/window-benchmark-real-threads.json`). From pressing it is 319 instead of 749 ms in the raw rows. Correct text: "opening takes 239 ms from letting go, instead of 669".

## [low] .specweave/increments/2030-persi-desktop-cpu-5x/reports/results.md:311 Four runs name another commit than the text
The text says that the four files with all 20 pull requests used `752017ed9e`. Of their nine runs of the new build, five record that commit. Four record `0af7aeee5f`: both runs of the project page, its busy run, and one of three with ten steps a second. The figures are not affected: `0af7aeee5f` has the same content as `d680c876d7`, and that differs from `752017ed9e` only in tests and one line of a hook.

## What the three looks checked
1. The last code change, 4 files: no defect found. Checks on `d680c876d7`: 31 successful, 16 skipped, none failed.
2. The benchmark: every figure in `reports/data` was recomputed from the raw runs. The totals of all processes were made again with the author's tool and are the same, byte for byte.
3. The installed app: CPU shares, working sets and footprints against the `ps` logs and saved readings, for 1.3.33 and for one and two hours of 1.3.35.
4. The window's standstills, the server profiles and the Mac's cores: recomputed from the captures or compared with the saved readings.
5. How long agents wait: the table and all shares against the saved extract of the calls.
6. Criteria. AC-01: 6.5 times less, and 6.8 and 7.0 with all 20 pull requests. AC-02: no block over 50 ms while agents work, a thread opens in 171 instead of 677 ms (slowest 5%: 260 instead of 846). AC-03: one connection per machine instead of two, provider data 944 times less, server 249 to 134 ms per second.
7. AC-04: shown in `results.md`, "The same answers as before", with two known differences in mention links (D-08). The table says what #2029, #2032 and #2057 say. That the thread list shows groups, counts and statuses was confirmed in the code. My own run of the pull request chains, 10,000 random threads on 1.3.29 and `d680c876d7`, found no difference.
8. AC-05: memory 1,242 to 616 MB, JavaScript data after a collection 170 to 127 MB. That the recorder stops by itself is shown by a test only. AC-06: 1.3.35 holds all 20 pull requests and was measured without a restart. AC-07: shown by its tests. AC-08: 170 to 8 ms, 1,504 to 22 ms, agents at the ordinary rank. The 24 to 33% against 98% of a core stand in #2047, without a raw file.
9. The third look: every sentence changed since the second. The new lead matches the captures. The longest blocks of 326 and 341 ms match the raw runs. The 1.9 GB of JavaScript data and the rank of Chromium now have a raw file, and both match. The page has no mismatched tags and all data files can be read.
10. The two folders with real thread content and the six page pictures no longer exist.

## Never checked
1. The app's own database was not opened. Agents running, stored updates and the waits of agents were compared only with the extracts the author saved. All figures "for each running agent" and "for each stored update" rest on them.
2. Statements without a data file that I could find: none of 77 calls over 5 seconds, 0.6 steps a second for the busiest real thread, the list that keeps its place, and the end of a turn within 0.7 seconds.
3. The sixth standstill of 1.3.29. The copy of the log shows five.
4. The scripts that compared old and new code in #2029, #2032 and #2057. I read their results and did not run them.
5. Whether other copies of the real content exist. The coordinator listed the benchmark's state folder and reports that only the invented seed and two built pages are left. I did not look.
6. Which build the profile with ten steps a second comes from.
7. No test suite and no build was run. The results come from the saved task files and from the checks on GitHub.
8. The running app was not touched, and memory over days was not measured by anyone.

Verdict: ship · risk: low · 10 files · 3 findings (0 critical, 0 high, 0 medium, 3 low)
