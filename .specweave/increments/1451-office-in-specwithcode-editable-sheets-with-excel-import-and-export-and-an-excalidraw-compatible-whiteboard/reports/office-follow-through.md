# Office editor follow-through

December 13, 2026 · [PR #1648](https://github.com/anton-abyzov/specwithcode/pull/1648) · `8cedead735495148ca6664b668a9e61b6a3c098f`

| December 4 finding | Regression coverage |
| --- | --- |
| Excel dates and hidden sheets | A 1904 workbook with a very hidden sheet warns about all three losses. A time near midnight rounds into January 1 of the following year. |
| Styles on blank cells | A filled and bordered pair keeps its unstyled gap. |
| Workbook conflicts | A rejected edit stays pending until the host reports a new workbook revision. Identical sheet JSON can then be retried. |
| Excel formatting | Text, ungrouped numbers, negative parentheses, hidden columns and disabled gridlines survive export and import. |
| Word numbering | Repeated saves preserve foreign definitions and reuse the writer’s definitions. Adding an ordered list adds one number instance. |
| Whiteboard startup | A simulated frame receives the latest disk revision once when it becomes ready. |

Five focused suites ran with generated documents and a private test home. 78 tests passed. Focused lint exited successfully with eight warnings. No live collaboration change or live document was involved.

## Interoperability evidence still needed

All three LibreOffice tests skipped on M5. AC-05 lacks a current headless recalculation result. AC-11 lacks current LibreOffice PDF and text conversion and a save over a LibreOffice-authored file. A prior task receipt alone does not establish these outcomes. No application was installed.

## Evidence

- [Focused results](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/tests.log)
- [Focused lint](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/lint.log)
- [Build queue](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/builds.log)

[Gemini 4 Neon review](/Users/anton/Projects/github/specweave-umb/.specweave/increments/1451-office-in-specwithcode-editable-sheets-with-excel-import-and-export-and-an-excalidraw-compatible-whiteboard/reports/reviews/review-gemini-4-neon-2.md) on Antigravity returned ship. The reviewer confirmed all six prior findings closed. I checked the reviewed base, head, code paths and test totals. Persi recorded the review delivery as `2274109`.

The reviewer also noted two existing Excel limits. Some built-in numeric formats lose grouping or negative-number details. The sheet model caps hidden columns at 200. The regression suite covers the custom formats written by Persi.

## Merge and remaining gates

[PR #1648](https://github.com/anton-abyzov/specwithcode/pull/1648) merged on December 13, 2026 as [`9a429971f`](https://github.com/anton-abyzov/specwithcode/commit/9a429971fc54e1990baf5e861fb3bbbe93d17b48). GitHub checked the expected head `8cedead735495148ca6664b668a9e61b6a3c098f`. The [pre-merge checks](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/premerge.json) show 11 successes and 11 workflow skips. The [merge receipt](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/merged.json) confirms the same reviewed head. Both diffs produced stable patch ID `9ba30715def7ae3f1aca86acec30e8e95c2c1af0`. The merged commit is on `origin/main`.

The original T-05 and T-08 implementation receipts remain intact. T-13 records the three missing interoperability checks. [Current acceptance status](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/acceptance.log) shows AC-05 and AC-11 open. The earlier verification report predates this follow-up.

## Merged builds

The [gated run](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/merged-builds.log) checked out `9a429971fc54e1990baf5e861fb3bbbe93d17b48` in the verification copy. Both the [web build](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/web-build.log) and [server build](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/server-build.log) passed. The server packaged the web app into `dist/client`. The outer command exited with code 0.

The [first queue attempt](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/builds.log) timed out before either command ran. The [merged workflow](/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-88fdb8f6/1451-evidence/merged-ci.json) skipped component jobs. The build evidence above comes from the local verification copy.

Strict closure is pending the three LibreOffice checks for AC-05 and AC-11. Increment 1451 remains active.
