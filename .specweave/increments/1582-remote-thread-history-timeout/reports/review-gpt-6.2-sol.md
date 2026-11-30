# Review of app PR #1131 (1582), GPT-6.2 Sol, effort high

Six rounds on November 30, 2026, each a fresh delegated thread on Codex `gpt-6.2-sol`. Final head `03e7d9670`.

## Rounds

1. Fix first: reinstalled-cursor race; relay drop before credential minting not retried; installed-page window gave up at 20 s; `slow` kept in the resume cache. All fixed.
2. Fix first: device approval retried as transport; page found late inherited the expired timer; two clicks ran two retry cycles; a brief "Thread unavailable" between pages; disconnected path checked only the cursor. All fixed.
3. Fix first: a click after a new window joined an obsolete request; a proxy 429 during minting retried; an old success could merge into a reinstalled window. All fixed.
4. Fix first: two callers could both claim the same cursor; a defect could leave history loading. Fixed (atomic claim; every exit clears loading).
5. Fix first: a retry could fall back to a route the supervisor had dropped and send the credential there (high); a timed-out credential exchange read as unreachable. Both fixed. An opaque 502 during credential renewal is not retried: the relay mapper drops the status, so it cannot be told from a 429 (main also required a manual retry).
6. Ship: the route and timeout fixes hold; the 502 decision is accepted as pre-existing.

## Final findings

- High, resolved: a cleared route stops the next attempt before sending credentials (`packages/client-runtime/src/state/threads.ts`).
- Low, resolved: a timed-out credential exchange shows the timeout message (`packages/client-runtime/src/state/threadHistoryRetry.ts`).
- Medium, pre-existing, accepted: manual retry for an opaque credential-renewal 502 (`packages/client-runtime/src/connection/errors.ts`).

No new or materially worsened defects in scope. 14 focused tests passed at `03e7d9670`.

Verdict: ship
