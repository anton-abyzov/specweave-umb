<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=. base=56411a9629e376585abd6c0e2687cf8f4a33851c head=e624fe20af4fd0e53259d76adcddb98b5f15baa0 at=2026-12-29T06:24:40.243Z -->
# Review: 1709 Models settings area (whole increment, round 1)
Verdict: fix first · 7 findings (0 critical, 2 high, 3 medium, 2 low)
Reviewed commit: `e624fe20af4fd0e53259d76adcddb98b5f15baa0` (PR #2204, base `717ad0468`)
Reviewer context: new session (Gemini 4 Neon on Antigravity; author: Claude Opus 5.6)

Shortened by the closing session from the reviewer's final message. The reviewer's own file was not opened. Paths are under `apps/web/src/components/` unless they start with `routes/`.

## Criteria
All eight are met in code. AC-06, AC-07 and AC-10 are met with bugs.

| Criterion | Direct test |
|---|---|
| AC-03 | none |
| AC-04 | only the disconnected text |
| AC-06 | move targets and keys; none for the list, row menu or Undo |
| AC-07 | moving the second source to first; none for Undo or the refused moves |
| AC-08 | yes |
| AC-09 | search, scope and moved anchors; none for the two redirects |
| AC-10 | yes; none for the offline text or "This machine only" |
| AC-11 | yes |

## Findings
1. **High**, `ui/switch.tsx:38`: a switch that differs between machines replaces the caller's `aria-description` with its own hint, so a screen reader loses the explanation of automatic review.
2. **High**, `settings/ModelTracksSettings.tsx:1401-1406`: the new tooltip sits on a `<span>` that keyboard focus cannot reach.
3. **Medium**, `settings/MachineDifferenceNote.tsx:59-74`: "Use this on all machines" is offered when a machine's provider is not installed, or cannot do text generation for that setting; it is withheld for a custom model; and it reads `provider.enabled` without the machine's settings.
4. **Medium**, `settings/ModelTracksSettings.tsx:697, 734-752, 839-842`: moving a source to first changes the row's key, which closes the source list and drops focus.
5. **Medium**, `settings/ModelTracksSettings.tsx:724-730, 744-750, 1119-1126`: the move toast shows before the save finishes, also without permission to write settings, and a project part shows two Undo toasts.
6. **Low**, `settings/MachineDifferenceNote.tsx:133-148`: "This machine only" can target a remote machine when the primary one is offline.
7. **Low**, `settings/settingsSearch.test.ts:470`: a stale `/settings/agents` fixture, and missing direct tests. `routes/settings.model-overview.tsx:5-10` also drops the hash.

## Checks
15 files, 518 focused tests passed. No running app, full suite, lint or typecheck.

Verdict: fix first
