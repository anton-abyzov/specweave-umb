# Draft: Live handoff compaction on the main development Mac

Draft of the follow-up to increment 2107. Not an increment yet: it is created with `specweave create-increment` when 2107 closes. Nothing here has been done or approved.

## Problem

Increment 2107 shipped the code that stores a handoff event's id lists once and a command that compacts a copy of the database. On a snapshot copy of the main development Mac's database the compacted file was 28.05 GiB against 49.95 GiB. The live database is unchanged and still holds the repeated lists.

## Owner decisions, asked on December 29, 2026 and not answered

1. Run the compaction on the main development Mac once a release with pull request 2246 is installed there? It needs about 25 minutes with the app stopped and 85 GiB free, so the two kept scratch files (78 GiB) and the two scratch data folders holding APFS clones of them would be removed first; the space comes back only when both are gone.
2. May the first server start on a compacted database be the live swap itself, with the renamed original kept for rollback? The alternative is a server start on a throwaway copy first, which risks resuming real turns.

No step below starts before both are answered.

## Carried from 2107 as not run

- Install a release that contains pull request 2246 (`2089c0f303`) on the main development Mac. Release 1.3.54 contains it (confirmed from its tag on December 30, 2026); the Mac ran 1.3.49 at that time.
- Confirm an installed app applied migration 83, on each machine.
- Confirm an installed app writes and reads back a handoff event in the new format.
- A server start on a compacted database (the part of 2107's AC-05 that was not run).
- The live compaction and swap on the main development Mac, following "Proposed live steps" in 2107's `reports/compaction-result.md`, and a rehearsal of its rollback.
- Measuring other machines' databases, then each machine as its own decision.
- Removing the two kept scratch files and the two scratch data folders holding their APFS clones, only with the owner's approval.

## Also noted in 2107, smaller

- Skip handoff persists that change nothing in `ContextHandoffDelivery`.
- Store the handoff projection's lists once (1.85 GiB on the measured copy).
- No version guard stops an older build from opening a database with stored-once events.
- The command refuses on Windows, which has no check for processes holding the input.
