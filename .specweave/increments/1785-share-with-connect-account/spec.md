# People: share a report, artifact or project with a named Connect account

## Problem

Anton wants to share between accounts: a project (December 9, 2026, increment 1749) and a single report or artifact (December 10, 2026, increment 1784). On the 1749 decision card he chose "Copy by file, then Connect": account-bound sharing through Connect is the next step, as its own increment. This is that increment, widened from projects to anything that can be frozen.

What exists and what does not (app `origin/main` `51c0e5e23`):

- **No account can name another account.** The relay looks up a machine only by the caller's own account (`infra/relay/src/environments/EnvironmentLinks.ts:497-514`), and a machine mints a Connect session only for its linked account (`apps/server/src/cloud/CloudLink.ts:1892`). Principals are `device` or `coordinator` (`packages/contracts/src/auth.ts:405-408`).
- **The only cross-account path hands over the whole machine.** A join line carries every standard scope plus `access:write`, `fleet:update` and `fleet:skills` (`apps/server/src/fleet/fleetRedemption.ts:24-29`).
- **1747 links name no one.** Anyone holding the link opens the page; forwarding the link forwards the artifact.
- **1749 and 1784 by file have no channel.** He must send the file himself, and she learns of a new version only when he tells her.
- **The relay stores no files** (`infra/relay/src/worker.ts:183-211`) and calls into machines only for health, mint and webhooks, so it cannot push anything to a machine.
- **A per-share invite is too heavy for reports.** The 1749 phase 2 design had one invite code and one three-word check per share. That is right for a project and wrong for the fifth report sent to the same person.

Design and diagram: `.specweave/increments/1784-shareable-report-snapshots/reports/shareable-reports-design.md` (reports and artifacts) and `.specweave/increments/1749-share-project-across-accounts/reports/project-share-design.md` (phase 2, reviewed twice).

## Scope

In:
- **People**: a list of persons he trusts to receive shares. Adding a person is one ceremony between two accounts; it grants nothing by itself.
- **Share with a person**: an own snapshot (1747 kinds and 1784 reports) or a project package version (1749) is offered to one person. Her machine learns of it, pulls the frozen bytes from his machine and keeps its own copy.
- **Updates** as new versions of the same share, **revoke** per share, and **remove person**.
- "Shared with me" on her side and the Sharing list on his.

Out:
- Any session, seat, role, scope or RPC for another account on the owner's machine (1736). The share route serves frozen bytes only.
- Live or editable shared items, comments, co-editing.
- Bytes at the relay or any hosted store. Delivery needs his machine on (D-06).
- Groups, teams, organisations, seats (0897). Email lookup of accounts.
- Changes sent back over the network (1749 returns stay by file or Git).
- Machine joins across accounts (1296) and the controlled machine role (1388).
- Mobile apps.

## Acceptance Criteria

People

- [ ] AC-01: "Add a person" opens an invite: a public invite id plus an 8-character code from a 32-letter alphabet, valid 10 minutes, one use. Five misses lock that invite; misses are also counted per redeeming account and per address at the relay. An owner has at most five open invites. He gives her the code himself.
- [ ] AC-02: She enters the code in her own app, signed in to her own Connect account. Her server's machine key is the key that is bound; a key that exists only in a window is refused. The relay attests her account and that key, and his account and his machine's key to her.
- [ ] AC-03: Both screens show the same three words from a fixed list of 2,048. Before either key is revealed, each machine sends a commitment to its key and a fresh nonce; the words are derived from both nonces, both key thumbprints and the code, so a relay that swaps a key gets one blind guess. Each side sees the other's account as attested, a "Different Connect account" mark, and names the person with a label of their own choosing. Nothing is stored before each side confirms. Decline and expiry store nothing and say so on the other side. The owner's machine learns of the request by polling the relay while an invite is open; the relay never calls into a machine.
- [ ] AC-04: A person record holds her account id, her paired machine key thumbprints, his label and the Connect account this machine was linked to when it was made, in the share store only, never in the Connect device list. The relay keeps the pair (both accounts, the paired key thumbprints) so it can attest only a paired key. The record grants no session, scope, grant or route by itself: with a person added and nothing shared, every request her key makes to his machine is refused, tested over every RPC method, MCP tool and HTTP route. She adds another machine of hers, or replaces a lost key, with the same ceremony; either side can remove one machine's key. When this machine is linked to a different Connect account, its people, shares and received items from the earlier account are frozen: not shown, not served, not attested.
- [ ] AC-05: "Remove person" on his side ends every share to her at once on his machine, with or without the relay, and tells the relay to close the records when it can. She has her own "Remove person": her app stops polling for him and closes the pair at the relay. When either Connect account is deleted, the relay removes every invite, pair, share record and miss counter that names it, in the same batch as the rest of the account.

Share

- [ ] AC-06: "Share with a person" is offered on an own snapshot and on a project package version, only to a signed-in person in the app, after the same review and confirmation those items already require (1747 AC-04, 1784 AC-05, 1749 AC-01 to AC-08), and only when this machine's Connect link has a managed public address; otherwise the option is off and says why. It creates a share: a random 128-bit id, the person, a stable source (the report or artifact path, or the project), a version number and the sha256 of the envelope. Deleting the snapshot behind a share ends that share.
- [ ] AC-07: The relay holds one record per share: owner account, recipient account, owner machine, share id, version number, state. It holds no title, no file name and no bytes. It answers a poll only from a paired key of her account, with the shares open to her and, per share, the owner machine's address and a short-lived attestation, all taken from its records and never from the request; another machine of hers gets "not paired on this machine" and makes no pull. Her app polls every five minutes while it runs. Closed and revoked records are deleted after 30 days. No relay response alone is accepted as a credential.
- [ ] AC-08: Her machine pulls from his machine over one route that answers only a request carrying a fresh proof by a bound key over method, path, time and a nonce (each used once, kept in a replay store) and a valid attestation (its own token type, his machine as audience, her account, the share id, her key thumbprint, minutes to live), both matched against the person and share records. The share and version are resolved from those records, never from the request path. The route serves only that share's latest frozen bytes from the app's data folder. It mints no session.
- [ ] AC-09: The route sits outside the typed HTTP API and wires explicitly, each with a test: a body limit, failure limits per address and per key in a bucket separate from the one Connect devices use (a refusal of an attested but unpaired or revoked key is not counted as a guess), refusal of any request with a browser origin, and redaction of proofs in logs. One pull at a time per share, "not modified" when she holds the version, a daily byte budget per person, at least 30 seconds between retries. Team rules gain a key `sharing` with `off`, `links` and `people`, which a repository cannot widen; it is checked when a link or share is created, when a person is added and when the route serves, and a broken rules file refuses all three.
- [ ] AC-10: On her side a new share first appears under "Shared with me" as an offer with his label and its size; nothing is pulled before she accepts it. What arrives is the one envelope format: the 1784 file for a report, the same manifest-plus-files layout for other snapshot kinds, the 1749 package for a project. It is stored as a received snapshot (1747 rules: contained viewer, scripts off until she chooses, never for reports; a report is re-rendered from its Markdown) or as a received project package (1749 rules and limits, checked while pulling; untrusted until "Trust this project"). A person share is labelled with his label as a verified sender. What she pulled is hers to keep and opens while his machine is off.
- [ ] AC-11: Sharing a newer snapshot or package version to the same person under the same share shows "Updated" on her side; she pulls it and keeps the earlier one until she removes it.
- [ ] AC-12: Revoke on his machine takes effect at once there. A valid proof for a revoked share gets "sharing ended" and her app stops asking. Her copy stays and is marked. His Sharing list shows, per share, the person, the version she last pulled and when, and says a copy already pulled cannot be taken back.
- [ ] AC-13: Her app tells apart "his machine is off" and "his machine cannot be reached from here", shows which, and retries with a growing delay up to one hour; nothing else is offered.

Release

- [ ] AC-14: A review of the code on the Review track, and a manual run on two real Connect accounts and two machines: add a person, share a report, share a project, update, revoke, remove the person, with what each side saw and a check that her machine holds nothing the reviews did not list.
- [ ] AC-15: A guide, "Share with a person". New strings are in every catalog, no file passes 1,500 lines, new relay contracts and routes are in new files, and CI passes.

## Approach

**Model.** People and shares are two things. A person is a verified pair of accounts and keys that grants nothing. A share is one frozen item offered to one person. So the ceremony happens once per person and a report is then two clicks, while the owner's machine still exposes only what he confirmed, item by item.

**One primitive for three increments.** 1747 snapshots, 1784 reports and 1749 packages are all frozen, hash-pinned bytes in the app's data folder. The route serves "the bytes of share S" and does not know which kind they are.

**Files, in order** (under `repositories/anton-abyzov/specwithcode/`):

1. `packages/contracts/src/people.ts`, `peopleRpc.ts`, `relayShares.ts` (new files; `relay.ts` is past 1,500 lines).
2. Relay: `infra/relay/src/shares/PairingCodes.ts` (code and attestation with a `purpose` field so 1296 can reuse it), `ShareRecords.ts`, `infra/relay/src/http/ShareApi.ts`, a D1 migration under `infra/relay/migrations/d1/`, a token type in `packages/shared/src/relayJwt.ts`.
3. Server: `apps/server/src/people/` with `PeopleStore.ts`, `pairing.ts`, `ShareRecordsClient.ts`, `shareRoute.ts` (mounted in `apps/server/src/server.ts`), `shareProof.ts`, `sharePull.ts`, `shareLimits.ts`; a create-only migration numbered at implementation time and listed in `scripts/studio-fleet/additive_migrations.py`; the `sharing` key in `packages/contracts/src/teamRules.ts` and `packages/shared/src/teamRules.ts`. Relay account deletion in `infra/relay/src/account/AccountDeletion.ts`.
4. Web: `apps/web/src/components/people/` (Add a person, approval, People list, Share with a person, Shared with me), strings in the eight locale files.
5. `docs/user/share-with-a-person.md`.

**Rejected.**
- A seat or read-only role on his machine, and live linked items: 1736, and 1749's option comparison.
- Email lookup at the relay: it would let anyone test which addresses have accounts.
- A per-share invite: see Problem.
- Bytes at the relay or a hosted store, even encrypted to her key: new service and spend, and a place outside his machine that holds his work. It would remove the inbound route and the need for his machine to be on; revisit if that turns out to matter (D-06).

**Seams.**
- Depends on 1747's store, viewer and receive (its pull requests A and B at least), and serves 1784 and 1749 items when those exist. People and the route can be built and tested with 1747 snapshots alone.
- 1749 phase 2 is this increment. 1749's per-share invite is replaced by People.
- 1296 (paused) reuses `PairingCodes.ts`. Its guest session is not built here.

**Risks.**
- This is the first route on the owner's machine that a machine of another account may call. It is held to frozen bytes, bound keys, an attestation, limits and a deny-by-default test, and it ships only after AC-14.
- Her machine learns his machine's Connect address. Accepted and stated in the guide.
- A compromised relay could lie about an account. The commitments and three words bind the keys on both screens, so it cannot substitute a key except by one guess in about eight billion; the label is his own.
- The relay sees who shares with whom, when a version changes and when her app polls. It never sees titles or content. Stated in the guide.
- A copy she pulled cannot be recalled.

## Decisions

### Asked
- D-01 (1749) Sharing model → "Copy by file, then Connect" (user, decision card, December 9, 2026). It accepted for this step that keys stay the credential and the relay attests identity only, that his machine answers one narrow inbound route and must be on for her to pull, and that it is an auth change with its own review and a run on two real accounts.
- D-07 Go-ahead to build this auth change, widened from projects to reports and artifacts → yes, after 1784: "Link and file, then Person" (user, decision card on 1784, December 11, 2026). It still ships only after its own Review track round and the run on two real accounts (AC-14).

### Defaulted (change any before sw-do)
- D-02 People are added once; shares are per item (reversible).
- D-03 The relay record holds no title and no bytes (reversible only toward stricter).
- D-04 She keeps what she pulled; revoke ends further pulls (reversible).
- D-05 Review on the Review track: Gemini 4 Neon on Copilot, then on Antigravity; never Gemini CLI (owner's rule, December 10, 2026).
- D-06 No hosted storage; delivery needs his machine on (reversible; needs the owner's yes and new spend).

### Open
- none

## Tasks

### T-01 Owner go-ahead
- AC: AC-14 | Files: .specweave/increments/1785-share-with-connect-account/spec.md | Test: awk '/^### Asked/{f=1;next}/^### /{f=0} f && /^- D-07 .*\(user/{ok=1} END{exit !ok}' .specweave/increments/1785-share-with-connect-account/spec.md

### T-02 Relay: pairing codes, attestation, share records
- AC: AC-01, AC-02, AC-03, AC-05, AC-07 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/relayShares.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/index.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/relayJwt.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/shares/PairingCodes.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/shares/ShareRecords.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/shares/PairingCodes.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/shares/ShareRecords.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/ShareApi.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/account/AccountDeletion.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/account/AccountDeletion.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/persistence/schema.ts, repositories/anton-abyzov/specwithcode/infra/relay/migrations/d1 | Test: cd repositories/anton-abyzov/specwithcode/infra/relay && node ../../node_modules/vite-plus/bin/vp test run --config ../../vite.config.ts --dir . src/shares

### T-03 Server: people store and pairing
- AC: AC-02, AC-03, AC-04, AC-05, AC-09 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/people.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/peopleRpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/rpc.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/PeopleStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/pairing.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/ShareRecordsClient.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/PeopleStore.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/pairing.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations, repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations.ts, repositories/anton-abyzov/specwithcode/scripts/studio-fleet/additive_migrations.py, repositories/anton-abyzov/specwithcode/packages/contracts/src/teamRules.ts, repositories/anton-abyzov/specwithcode/packages/shared/src/teamRules.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts, repositories/anton-abyzov/specwithcode/apps/server/src/observability/RpcInstrumentation.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/people/PeopleStore.test.ts apps/server/src/people/pairing.test.ts apps/server/src/auth

### T-04 Server: share route, proof, limits and deny-by-default
- AC: AC-04, AC-06, AC-08, AC-09, AC-12 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/people/shareRoute.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/shareProof.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/shareLimits.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/shareRoute.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/shareRouteDenyAll.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/shareLimits.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/server.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/people/shareRoute.test.ts apps/server/src/people/shareRouteDenyAll.test.ts apps/server/src/people/shareLimits.test.ts

### T-05 Server: pull, updates and Shared with me
- AC: AC-10, AC-11, AC-12, AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/people/sharePull.ts, repositories/anton-abyzov/specwithcode/apps/server/src/people/sharePull.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/artifactSnapshots/SnapshotReceive.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/people/sharePull.test.ts

### T-06 Web: People, Share with a person, Shared with me
- AC: AC-01, AC-03, AC-05, AC-06, AC-10, AC-11, AC-12, AC-13 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/people, repositories/anton-abyzov/specwithcode/apps/web/src/components/artifactSnapshots, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases, repositories/anton-abyzov/specwithcode/apps/web/tests/people | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/web/src/i18n/i18n.test.ts && node node_modules/vite-plus/bin/vp build --config apps/web/tests/people/vite.config.ts && node apps/web/tests/people/verify.mjs "$PWD/.artifacts/people"

### T-07 Guide, review and acceptance on two accounts
- AC: AC-14, AC-15 | Files: repositories/anton-abyzov/specwithcode/docs/user/share-with-a-person.md, .specweave/increments/1785-share-with-connect-account/reports/acceptance.md | Test: specweave verify 1785-share-with-connect-account
