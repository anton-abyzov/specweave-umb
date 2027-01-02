# Review: 1606 Simpler machine Allow
Verdict: fix first
Reviewer context: fresh Codex session, OpenAI GPT-6.2-Sol, reviewing Claude Fable 5.2 work. PR #1207, commit `6046f385270acd68d087461dba1a62e383fc920f`, compared with `origin/main`.

## [blocking] apps/web/src/components/settings/MachinesSettings.tsx:891 Incoming Allow can open the outgoing management-key confirmation
If a grant snapshot arrives after the row press and removes the incoming step before the effect runs, the effect uses the whole details panel as its search root. The outgoing Add button can still be enabled on an unlisted machine that both sides manage. It carries the same marker at `apps/web/src/components/settings/MachinesSettings.tsx:1415`. Clicking it opens the confirmation at line 1317 to give this machine a year-long management key to the other machine. The wrong action still requires confirmation, but it asks for access in the opposite direction from the row the owner pressed.

I ran the reviewed effect body against a DOM with the incoming step absent and the outgoing Add button present. It clicked Add. With the incoming step present, it clicked Allow. With the incoming button disabled or the outgoing intent set to focus only, it clicked neither. The snapshot timing was traced in source. Fix by limiting activation to the explicitly requested incoming step. Use the panel fallback for focus only. Test with the incoming step removed and the outgoing action still enabled.

## [should fix] apps/web/src/components/settings/machineDirections.logic.ts:66 An open card can say work is allowed until a date that already passed
On a duration-capable server, a nonrenewing sign-in may expire while Settings remains open. The incoming snapshot atom has no periodic refresh (`apps/web/src/studio/fleet.ts:94`), and this branch treats its old active status as current even when the newly displayed expiry is in the past. The server computes active status from the current clock when it makes a fresh snapshot (`apps/server/src/fleet/workGrantsSnapshot.ts:150`). Fix by refreshing the snapshot at the effective end time and on return to the page. Cover an active snapshot crossing its nonrenewing expiry, with the outgoing and incoming controls still deriving from the refreshed server status.

## [should fix] apps/web/src/components/settings/MachinesSettings.test.tsx:1131 The tests resolve confirmation before checking what a second press does
The success test starts with a resolved Confirm. The double-press test at line 1190 waits for the first Cancel to settle and then presses again. These tests can pass with duplicate confirmation or an early side effect while the first dialog is pending. Hold the confirmation promise open, press twice, check for one confirmation and zero fleet calls, then resolve Confirm and check one grant. In the same flow, select a nondefault level and assert it appears in the confirmation and reaches the grant call. Cover the ⋯ menu as a focus-only entry point.

## [minor] apps/web/src/components/settings/MachinesSettings.tsx:1263 Failure toasts expose English application text in translated settings
The toast title is translated, but its body copies the hook message, including the English fallback at `apps/web/src/components/settings/IncomingWorkerSetup.tsx:368` and the application-authored setup errors, such as line 95. The same English body appears in the inline message. Localize application-authored failures where they are built and pass the resulting string to both surfaces. Keep diagnostics from the remote machine intact where needed.

## [minor] apps/web/src/components/settings/IncomingWorkerSetup.tsx:443 One failure can be announced twice
The inline failure uses an assertive alert. The new toast added at `apps/web/src/components/settings/MachinesSettings.tsx:1259` also sends its title and body through the toast viewport's live region. Both sources are present after the same failure. Use one announcer in this card while keeping both messages visible and preserving the inline alert for callers without a toast. This was verified in the rendered component paths. Screen-reader speech was not tested.

## Evidence
- Both focused unit files passed, 49 tests total. `git diff --check origin/main...HEAD` passed. PR typecheck and web gates were pending when checked. Full checks and a browser run were outside this review's verification.
- The changed application source and tests range from 201 to 1,429 lines. All eight existing translation catalogs already exceeded 1,500 lines and each grew by three lines. They now range from 5,848 to 6,153 lines. No file newly crossed the limit.
- The incoming selector stays card-local and the hook requires an explicit Confirm before fleet calls. The normal path passes the same selected level into copy and grant operation, and Cancel exits before the grant or either toast. Old servers omit `renews` by contract and show the expiry. The outgoing record exposes credential expiry and renewal capability, with no remote policy end field. A renewable outgoing credential can therefore be described as renewing, while the remote owner policy continues to control when it can be used.

Verdict: changes needed
