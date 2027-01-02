# 2147: what was checked in a running copy

Date: January 2, 2027. An isolated copy of the app, built from pull request #2289 (`af26c6c3f1`), with its own data folder, its own port and neutral demo files. Headless Chromium at 1440 x 960 and at 390 x 844 with touch. The live app, its database and the filming copy were not touched.

![Every place with the button, desktop above and phone below](edit-video-places.png)

## The auto-continue box (pull request #2287, merged)

![Project settings with the machine setting on](auto-continue-box.png)

With the machine setting on, the box is ticked and locked and says where to change it. With the machine setting off, it shows the project's own value and can be changed.

## Edit video opens the right file

Nine runs, each at both widths, 18 of 18 passed: the settings box, a reply, a thread's artifact, a project's artifact, a saved report with its own and a linked video, a video an HTML page links to, a video sent to the coordinator, one not sent yet, and a new chat before its first message. Each editor run checks the file's name in the header, that the keyboard is in the editor and that nothing scrolls sideways. In the report, Back and Escape return to the same scroll position, with the keyboard on the button that was pressed.

![The editor in front of a report, and a coordinator draft on a phone](edit-video-editor.png)

## An edit stays with its own video

Four runs, each at both widths, 8 of 8 passed. Each compares the note and the SHA-256 of the footage the editor plays.

| Run | Result |
|---|---|
| One clip in an older message, in a thread's message box and in a new chat's | Three separate edits, also after both are sent |
| Edit made before the upload is done, then reload, change, send, reload | The last change is on the sent message |
| First edit made only after a reload, in a thread | It is on the sent message |
| The same in the coordinator | It is on the sent message, and not on an earlier one with the same file |

## Found by these runs, and fixed

- An edit made before sending was lost, because sending gives a file a new id.
- On a phone the header grew by a row.
- With the side panel open, a large view opened from a message lost the keyboard, and the first Escape closed the panel instead of the view. This fault is older than this work.

## Left out

- A video inside an HTML page. The page runs in a locked frame that the app cannot reach into.
- A video that plays straight from another website. The app cannot read that file.
- The quick pop-up window, which has no viewer, and the phone apps, which have no editor.
- Coming back from an editor that was opened over a linked Markdown document shows that document from its top.
