# T-08 Two-machine proof

December 28 and 29, 2026. Synthetic files, sent with `studio_file_transfer` between two Macs. The app was 1.3.49 on M5 and 1.3.50 on m4.

| Check | Result |
| --- | --- |
| Folder, M5 to m4 | 308 of 308 files, 4,752,308,769 bytes, 0 failed, about 1.25 MB per second |
| File over 4 GB | `big-4500mb.bin`, 4,718,592,000 bytes, arrived whole |
| Link in the folder | not copied, listed as `many/link: Link` |
| Progress while running | files, bytes, speed and the current file were reported at every read |
| Second pass with 2 new files | 2 copied, 308 already there, 0 failed |
| SHA-256 on m4 | all 308 files match the list made on M5; both added files match too |
| Partial files left on m4 | none |
| Folder, m4 to M5 | 6 of 6 files; one file's SHA-256 compared and equal |

Not shown here: a dropped link or a restart during the copy, a destination conflict, an external volume, and the m1 copy. No link dropped during the run.

Seen on the way:

- With `folder: true` and a `destinationPath`, a send takes the older route and refuses a file over 4 GB: "Only regular files without hard links up to 4 GB can move in a folder." Without `folder` the same folder went through.
- A folder inside the app's own data folder on m4 could not be fetched. That is the protected-folder rule, but the message says "is not a regular file".
