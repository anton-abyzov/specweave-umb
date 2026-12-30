# macOS identity across the rename, December 29, 2026

Read on M5. No secret value was read and nothing was changed.

| Question | Evidence | Result |
| --- | --- | --- |
| Did the app's own updater do the rename? | `~/Library/Caches/com.specweave.studio.ShipIt/ShipIt_stderr.log`. December 9, 4:26 PM: installed at `/Applications/SpecWithCode.app`. December 10, 3:21 AM: moved `/Applications/SpecWithCode.app` to `/Applications/Persi.app`, installed the new version there and launched it. Every later update went to `Persi.app`. | Yes |
| Is the Keychain item the same? | `security find-generic-password -s "studio Safe Storage"` (attributes only). Created and last modified on November 11, 2026, a month before the rename. | Yes |
| Can macOS still match its privacy grants? | `codesign -dr -` on the released `SpecWithCode.app` 1.1.68 and on the installed `Persi.app` 1.3.49. Bundle id `com.specweave.studio`, team `NMCB2JZ7QG`, the designated requirement and the entitlements are identical. macOS ties a grant to these, not to the file name. | Expected, not read directly |

Not done: reading the macOS privacy database before and after a rename, and opening a saved secret as a test. `npm view persi bin` shows the command `persi` at 1.3.52. Release v1.3.52 still carries the version-free `SpecWithCode-*` downloads next to `Persi-*`.
