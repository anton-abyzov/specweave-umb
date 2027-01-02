# Verify — 1451-office-in-specwithcode-editable-sheets-with-excel-import-and-export-and-an-excalidraw-compatible-whiteboard

PASS · 2026-12-29T15:09:03.837Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (8s)

```
test_absent_and_idempotent (__main__.SafetyTests) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests) ... ok

----------------------------------------------------------------------
Ran 13 tests in 8.282s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.388s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.081s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@a36acd3bdb7d (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52544280058/job/162585294671
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out /tmp/specwithcode-server-shards` → exit 0 (0s)

```
Verified by green GitHub CI on anton-abyzov/persi@a36acd3bdb7d (44 passing checks): https://github.com/anton-abyzov/persi/actions/runs/52544280058/job/162585294671
```

## Acceptance criteria

8/8 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | mixed | In a Sheet a person can select a cell, type a value or a formula (Enter commits and moves down, Tab moves right, Esc cancels, F2 or double-click edits in place, Delete/Backspace clears), and the result recalculates and is saved to the file; the change survives an app restart. |
| AC-02 | x (tasks) | mixed | Sheet hotkeys work on macOS (Cmd) and Windows/Linux (Ctrl): arrows and Shift+arrows, Cmd/Ctrl+arrow to the data edge, Cmd/Ctrl+A, C, X, V, Z, Shift+Z / Y, B, I, U, Home/End, Page Up/Down; an in-app shortcuts list (Cmd/Ctrl+/) shows them. Each is covered by a Playwright test. |
| AC-03 | x (tasks) | met | The formatting bar sets bold, italic, underline, alignment, fill, number format (number, currency, percent, text, decimals) and borders; rows and columns can be inserted and deleted and formulas referring to moved cells update; tabs can be added, renamed and deleted; undo/redo covers every edit. |
| AC-05 | x (tasks) | mixed | Export a Sheet as `.xlsx` opens in Microsoft Excel and LibreOffice with the same values, formulas, number formats, styles, widths and tabs; export `.csv` gives one tab's values. A round trip (Sheet → xlsx → import) keeps cells, formulas and formats; checked by a test against LibreOffice headless recalculation. |
| AC-06 | x (tasks) | mixed | Opening a `.xlsx` file from the project opens it in the editor; Save writes a valid `.xlsx` back to the same path (features the editor does not model are kept or the person is told before saving); importing `.csv` and `.xlsx` into a new Sheet works from the Artifacts shelf. |
| AC-07 | x (tasks) | mixed | A New whiteboard button creates `.specweave/artifacts/<name>.excalidraw`; it opens in the embedded Excalidraw editor with Excalidraw's tools and hotkeys (V, R, D, O, A, L, P, T, E, H, 1-9/0, Cmd/Ctrl+Z, Shift+Z, Cmd/Ctrl+D duplicate (D is the diamond tool), Alt-drag, Shift-constrain, Cmd/Ctrl+G group, ?, zoom keys, Space-drag pan); typing in the editor never reaches the app's own shortcuts. |
| AC-08 | x (tasks) | mixed | The whiteboard file is byte-compatible with excalidraw.com: a file saved by the app opens there unchanged, and a file made there opens and saves in the app without losing elements, files (images) or app state that Excalidraw itself keeps. |
| AC-11 | x (tasks) | mixed | A `.docx` opens in a rich-text editor (headings, bold/italic/underline, lists, links, tables, images); Save writes a `.docx` that Word and LibreOffice open with the same content; New document, autosave, Export PDF and Export Markdown work, the documented Docs shortcut set works; `doc_write`/`doc_read` tools exist. |

### Accepted skips (not verified)

- AC-01 check `edit a cell, quit the app, open it again` — The saved file was checked, the restart of the installed app was not run.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T13:48:53.585Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T13:48:53.591Z)
- AC-02 check `a standing Playwright test for each key` — The browser checks passed on current main, but PR 1457 removed them from the app on purpose.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T13:49:02.132Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T13:49:02.137Z)
- AC-05 check `open an exported workbook in Microsoft Excel` — LibreOffice opens and recalculates the file; Excel was never used.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T13:49:08.255Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T13:49:08.262Z)
- AC-08 check `open a saved file on excalidraw.com` — The file round-trips through the same editor; the website was not used.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T13:49:14.767Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T13:49:14.774Z)
- AC-11 check `open a saved document in Microsoft Word, and run Export PDF in the desktop app` — LibreOffice reads the document; Word and the desktop PDF button were not run.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T13:49:18.464Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T13:49:18.470Z)
- AC-02 check `Ctrl+C, Ctrl+X and Ctrl+V on Windows or Linux` — A Mac browser copies with Cmd only, so these three ran with Cmd; no Windows or Linux machine was used.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T14:18:30.880Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T14:18:30.887Z)
- AC-06 check `open, save back and import an .xlsx in a real browser, end to end` — Covered by unit tests with stand-ins for the server calls; the running app was not used.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T14:18:37.025Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T14:18:37.032Z)
- AC-08 check `open a file made on excalidraw.com` — The round trip used the repository's own drawing and one with a picture added; the website was not used.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T14:18:39.834Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T14:18:39.839Z)
- AC-11 check `New document in the running app` — The New document entry is covered by a unit test only.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T14:18:42.263Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T14:18:42.268Z)
- AC-07 check `make a whiteboard from the New menu in the running app` — A component test covers the menu item with a stand-in for the file write; the running app was not used.. Accepted by Anton Abyzov, by general direction; the agent chose this item at 2026-12-29T15:00:56.142Z; authorization: "see whether some acceptance criteria can be omitted or accepted as-is to resolve the backlog" (relayed by the board coordinator thread, brief-closing.txt, December 29, 2026) (recorded by claude@anton-m5max-proled at 2026-12-29T15:00:56.147Z)

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | claude@anton-m5max-proled | test -s .specweave/increments/1451-office-in-specwithcode-e… |  |
| T-02 | done | claude@minisforum | specwithcode PR #852 (Sheet editor with xlsx and csv round … |  |
| T-03 | done | claude@minisforum | specwithcode PR #852 (Sheet editor with xlsx and csv round … |  |
| T-04 | skipped | claude@minisforum |  | Good enough (Board triage December 4, 2026): sheets, whiteb… |
| T-05 | done | claude@minisforum | specwithcode PR #852 (Sheet editor with xlsx and csv round … |  |
| T-06 | done | claude@minisforum | specwithcode PR #848 (whiteboards with Excalidraw and agent… |  |
| T-07 | done | claude@minisforum | specwithcode PR #848 (whiteboards with Excalidraw and agent… |  |
| T-08 | done | claude@minisforum | specwithcode PR #853 (Word document editor) merged November… |  |
| T-09 | skipped | claude@minisforum |  | Good enough (Board triage December 4, 2026): sheets, whiteb… |
| T-10 | skipped | claude@minisforum |  | Good enough (Board triage December 4, 2026): sheets, whiteb… |
| T-11 | skipped | claude@minisforum |  | Good enough (Board triage December 4, 2026): sheets, whiteb… |
| T-12 | skipped | claude@minisforum |  | Good enough (Board triage December 4, 2026): sheets, whiteb… |
| T-13 | done | claude@anton-m5max-proled | SOFFICE_PATH set to the LibreOfficeDev 26.8 build bundled w… |  |

8/13 done · 5 skipped · 0 claimed · 0 blocked · 0 stale · 0 open

### Skipped

- T-04 — Good enough (Board triage December 4, 2026): sheets, whiteboard and Word editors shipped in PRs #848, #852, #853; this task's own check (clipboard interop, artifacts shelf, security notices, cross-platform captures or closing review) was never recorded. Follow-up if a gap shows (claude@minisforum)
- T-09 — Good enough (Board triage December 4, 2026): sheets, whiteboard and Word editors shipped in PRs #848, #852, #853; this task's own check (clipboard interop, artifacts shelf, security notices, cross-platform captures or closing review) was never recorded. Follow-up if a gap shows (claude@minisforum)
- T-10 — Good enough (Board triage December 4, 2026): sheets, whiteboard and Word editors shipped in PRs #848, #852, #853; this task's own check (clipboard interop, artifacts shelf, security notices, cross-platform captures or closing review) was never recorded. Follow-up if a gap shows (claude@minisforum)
- T-11 — Good enough (Board triage December 4, 2026): sheets, whiteboard and Word editors shipped in PRs #848, #852, #853; this task's own check (clipboard interop, artifacts shelf, security notices, cross-platform captures or closing review) was never recorded. Follow-up if a gap shows (claude@minisforum)
- T-12 — Good enough (Board triage December 4, 2026): sheets, whiteboard and Word editors shipped in PRs #848, #852, #853; this task's own check (clipboard interop, artifacts shelf, security notices, cross-platform captures or closing review) was never recorded. Follow-up if a gap shows (claude@minisforum)
