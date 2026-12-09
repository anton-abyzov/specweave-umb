# Missing end-to-end coverage (task T-04, increment 1744)

Three journeys have no deterministic automated check on every PR or nightly. Each scenario below would run headless against a private test home with the replay provider and finish in under two minutes. None was added in this pass, because the shared scenario host (a two-server fixture) is what the removed `studio-logical-projects` scripts used and it needs its own increment.

1. **Handoff between two servers.** Start two servers with private homes, create a thread with a replay-provider reply on the first, hand it off, and assert the second shows the same history and the first marks it moved. Today only `src/handoff` unit tests cover it.
2. **Review round.** Start a server with the replay provider as author and reviewer, run one review round on a small diff, and assert the findings card appears and a second round is counted. Today nothing covers it.
3. **Update.** Install the previous build into a private home, offer the current build through a local release feed, run the update, and assert the version changed and the data survived. Today `linux-update-proof.yml` runs on dispatch only and failed 6 of 15 runs; `verify-release.mjs` covers release metadata, not the update itself.

Partly covered: pairing a machine has the fleet test job but no run between two real servers.

## Lane web-a

- `apps/web/src/components/chat/AccessRequestCard.tsx` (`PendingAccessRequestPanel`, `acceptBlockedOn`): no test renders the prompt with `acceptBlockedOn`; Allow and Always-allow must be disabled, Deny enabled, person-only note shown. Smallest test: render with a machine name and assert those three.
- Same file: a failed `answerAccessRequest` must reach `accessRequestFailureMessage`; Success or interrupt shows nothing. Smallest test: mock `useAtomCommand` with Failure then Success.
