# Verify — 1368-html-file-links-open-rendered-in-a-sandboxed-preview-and-every-file-link-in-a-reply-opens-its-native-preview

PASS · 2026-12-01T06:26:34.110Z · commands from config testing.commands

## Commands

- Working directory: . (config testing.commands)
### `python3 scripts/fleet-project-sync.py --self-test` → exit 0 (10s)

```
test_absent_and_idempotent (__main__.SafetyTests.test_absent_and_idempotent) ... ok
test_dirty_and_untracked_preserved (__main__.SafetyTests.test_dirty_and_untracked_preserved) ... ok
test_existing_empty_and_atomic_race_preserved (__main__.SafetyTests.test_existing_empty_and_atomic_race_preserved) ... ok
test_final_readback_detects_descendant_and_staging (__main__.SafetyTests.test_final_readback_detects_descendant_and_staging) ... ok
test_incomplete_runtime_and_release_never_pass (__main__.SafetyTests.test_incomplete_runtime_and_release_never_pass) ... ok
test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts (__main__.SafetyTests.test_legacy_fetch_repair_preserves_dirty_or_custom_checkouts) ... ok
test_missing_or_diverged_upstream_is_preserved (__main__.SafetyTests.test_missing_or_diverged_upstream_is_preserved) ... ok
test_new_and_legacy_clones_fetch_and_track_future_feature (__main__.SafetyTests.test_new_and_legacy_clones_fetch_and_track_future_feature) ... ok
test_offline_bundle_and_bad_digest (__main__.SafetyTests.test_offline_bundle_and_bad_digest) ... ok
test_remote_drift_preserves_old_checkout (__main__.SafetyTests.test_remote_drift_preserves_old_checkout) ... ok
test_scoped_transport_preserves_identity_and_rejects_redirects (__main__.SafetyTests.test_scoped_transport_preserves_identity_and_rejects_redirects) ... ok
test_unpushed_commit_preserved (__main__.SafetyTests.test_unpushed_commit_preserved) ... ok
test_unsafe_paths_urls_and_symlinks (__main__.SafetyTests.test_unsafe_paths_urls_and_symlinks) ... ok

----------------------------------------------------------------------
Ran 13 tests in 10.250s

OK
```

- Working directory: . (config testing.commands)
### `python3 -m unittest discover -s tests -p test_handoff_evidence.py` → exit 0 (0s)

```
..............................................
----------------------------------------------------------------------
Ran 46 tests in 0.370s

OK
```

- Working directory: . (config testing.commands)
### `python3 scripts/release/timing.py --self-test` → exit 0 (0s)

```
.................
----------------------------------------------------------------------
Ran 17 tests in 0.082s

OK
recorded
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run verify:pr -- --jobs 1 --no-server` → exit 0 (833s)

```

> verify:pr
> bash scripts/studio-verify/pr-gate.sh --jobs 1 --no-server

PR gate: HEAD daab97f1a91 against origin/main (merge base 8b381ad512c); logs in /tmp/swc/studio-pr-gate.q6CpDD
Stage 1: 18 jobs, 1 at a time
STAGE 1                                      RESULT     SECS
contrast                                     pass          5
typecheck                                    pass         66
fleet                                        pass        253
apps/chrome-extension                        pass          1
apps/desktop                                 pass         25
apps/marketing                               pass          0
apps/mobile                                  pass         20
apps/web                                     pass        315
infra/relay                                  pass         18
oxlint-plugin-studio                         pass         10
packages/client-runtime                      pass         16
packages/contracts                           pass          5
packages/effect-acp                          pass          4
packages/effect-codex-app-server             pass          1
packages/shared                              pass         15
packages/ssh                                 pass          7
packages/tailscale                           pass          0
scripts                                      pass         70
Stage 2: not run here (--no-server); the server suite runs in jobs of its own
PR gate: stage 1 passed, server passed, 832s
```

- Working directory: repositories/anton-abyzov/specwithcode (config testing.ownerCommands)
### `npm run test:server:sharded -- --shards 6 --out "$(mktemp -d)"` → exit 0 (1142s)

```

> test:server:sharded
> node scripts/release/test-sharded.mjs --shards 6 --out /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.KLUIsWVWbL

Running the server suite as 6 shards; logs in /var/folders/js/x0hbrvjj2rl7hsgjy5955_r40000gn/T/tmp.KLUIsWVWbL
SHARD  EXIT  SECONDS  FILES  TESTS  FAILED
1      0       641.6    246    3159        0
2      0       863.2    259    4063        0
3      0       847.6    261    3468        0
4      0       843.8    261    3237        0
5      0      1141.7    261    4223        0
6      0       916.2    262    3487        0
Server shards: passed in 1141.7s
```

## Acceptance criteria

10/10 met

| AC | Met | Acceptance | Text |
|---|---|---|---|
| AC-01 | x (tasks) | met | An `.html` or `.htm` file link opened in the viewer overlay or the focused viewer shows the rendered page, not its source. The header says "Page" and the file name. |
| AC-02 | x (tasks) | met | The header has one switch for an HTML file: "View source" shows the highlighted source, "Preview" goes back. A link with a line number opens the source at that line. The artifact viewer (an absolute-path link opened from the thread) has the same switch. The side panel opens every HTML file rendered: showing source there applies to the open file only and is not remembered. |
| AC-03 | x (tasks) | met | In the overlay and the focused viewer a video plays in the native player with seeking, an audio file plays, an image is shown and can be zoomed, and a PDF opens in the PDF viewer. None of them shows a "binary" error. A CSV or TSV shows as a table, a `.pptx` as its slides, and an office document or archive as a card that opens it in its app. |
| AC-04 | x (tasks) | met | A markdown link opens rendered in all three places. In the side panel that is the default until the person chooses source there. |
| AC-05 | x (tasks) | met | A rendered HTML page shows the local pictures, video and audio it names: by `src`, `poster` or `srcset` for a page outside the project folder, and by relative URL for a page inside it. |
| AC-06 | x (tasks) | met | Inside an app frame, an HTML file's scripts and markup cannot reach the app or anything but local files. Measured headless against a real server with a listener on another origin that must receive zero requests: image, script, stylesheet, font, media, `fetch`, XHR, WebSocket, beacon and form submission are refused; `window.open` returns nothing; sending its own frame, its parent or the top window to another origin is refused; `document.cookie` and `parent.document` throw. |
| AC-07 | x (tasks) | met | A link to another site inside a rendered page opens in the browser only when the reader clicks it, through the app. Without a click nothing opens. |
| AC-08 | x (tasks) | met | In the "N files" list, clicking the full path opens the file exactly as its chip does. A missing file's path stays plain text. Inline-code paths and list rows for `.html`, `.mp4`, `.png`, `.pdf` and `.md` each open the preview for their kind. |
| AC-09 | x (tasks) | met | Nothing changes for an HTML file opened as its own tab or window, for attachments and agent HTML renders, or for a PDF. A server older than this change still shows the page in the frame. |
| AC-10 | x (tasks) | met | Before and after screenshots of the `page.html` case, and one of each other kind, are in this increment's `reports/`. |

## Tasks (ledger)

| Task | State | By | Evidence | Note |
|---|---|---|---|---|
| T-01 | done | grok@antons-macbook-m4max | apps/server HtmlFilePreview.test.ts and AssetAccess.test.ts… |  |
| T-02 | done | grok@antons-macbook-m4max | BrowserDocumentFrame.test.tsx: 4 passed HEAD 8f171d1669 |  |
| T-03 | done | grok@antons-macbook-m4max | LinkedFileBody.test.tsx, ViewerLinkedPane.test.tsx, i18n.te… |  |
| T-04 | done | grok@antons-macbook-m4max | ThreadArtifacts.test.tsx and FilePreviewPanel.test.ts passe… |  |
| T-05 | done | grok@antons-macbook-m4max | MarkdownPathList.test.tsx passed HEAD 8f171d1669 |  |
| T-06 | done | grok@antons-macbook-m4max | node scripts/studio-verify/html-file-sandbox.mjs exit 0; sc… |  |
| T-07 | done | grok@antons-macbook-m4max | PR 507 squash-merged. Head 94c5b44263c81c0841394223929bbe46… |  |

7/7 done · 0 skipped · 0 claimed · 0 blocked · 0 stale · 0 open
