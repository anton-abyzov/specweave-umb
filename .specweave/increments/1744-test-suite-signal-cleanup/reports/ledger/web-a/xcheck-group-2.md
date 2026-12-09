# web-a group 2 cross-check (chunks 06-10)

Sampled: 25 of 163 delete rows (about 15%), spread across chunks 06 (7), 07 (3), 08 (4), 09 (5), 10 (6) and across copy-style, duplicate, each-row, trivial, exotic-edge, one-off-fix, heuristic, mock-mirror.

Reversed: 0. Agreement rate: 25/25 (100%).

Checked against production code: exitLabel (any signal > 0 gives Stopped, so SIGTERM row is the same branch), elevationNote and the exited-sudo case (a second kept test at InlineShellRun.test.tsx:893 asserts it), machineSendLabel (plainSend false branch), resolveAssistantMessageCopyState (Codex directive case kept), collapseLongReports (inline-answer branch asserted by kept tests at MessagesTimeline.test.tsx:1531 and 1573), ModelPickerActions (footer renders unconditionally, so the no-provider case is the same branch), modelChipShows (constant table restated), resolveJumpToLatestShift (pill placement, layout polish).

Closest calls, kept as deletes: 06 InlineShellRun admin-password note on a no-prompt server (duplicate, covered at line 893), 10 ModelPicker no-providers management button (same footer branch).
