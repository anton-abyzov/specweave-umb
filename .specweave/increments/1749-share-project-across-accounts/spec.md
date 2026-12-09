# Share one project with another Connect account without sharing the machine

## Problem

Anton, December 9, 2026: "I have a project, and I want to share this project with another user account, for example, with my daughter Anna. [...] Maybe we're not going to use the whole machine so that she could control my machine, right? But probably we're going to just share the project so she could either copy or clone, or whatever is needed to do it right." His example is the cybersecurity project on his machine.

Today there is no way to do this. Evidence (specwithcode `origin/main` `99a32f4a1`, December 9, 2026):

- **Every cross-machine project path assumes one owner.** Add to machine refuses work that came from another machine (`apps/server/src/mcp/toolkits/project/addToMachine.ts:152-155`) and always links the copy; linked copies merge memory both ways (`apps/server/src/project/LinkedMemorySync.ts:40-45`). On the receiving machine, clone, create, folder receive and link accept each refuse unless the caller's grant covers all of that machine's projects (`apps/server/src/mcp/toolkits/project/handlers.ts:1352,1580,1603,1630`). So pushing one project into Anna's machine would need her to give Anton's machine reach over all her projects.
- **Another account cannot be a client of his machine, by design.** A machine mints a Connect session only when the proof's `sub` is its linked account (`apps/server/src/cloud/CloudLink.ts:1892`). Increment 1736 (decision A, December 9, 2026) keeps one instance per Connect account and rejects a guest seat: hiding rows inside one instance stops no terminal, agent or file read.
- **The only cross-account path hands over the whole machine.** A join line gives the redeemer every standard scope plus `access:write`, `fleet:update` and `fleet:skills` (`apps/server/src/fleet/fleetRedemption.ts:24-29`), and the redeem checks no account.
- **A plain folder copy leaks.** Its default selection sends the repository, tracked, untracked and ignored data (`apps/server/src/fleet/folderTransfer/classify.ts:26-31`). The content check reads only the first 64 KB of at most 2,000 untracked files and never a tracked file (`apps/server/src/handoff/snapshotSecrets.ts:3-8`). `.mcp.json` and `.claude/settings.local.json` are not on the secret path list (`apps/server/src/workspace/WorkspaceSensitivePaths.ts:415`).
- **A project is more than its folder.** Memory lives in the app database, not in the folder, so Git does not carry it. Goal and instructions live in the project record. Threads live in the database and are never redacted. Connections keep their values in the machine's secret store.
- **The relay stores no files.** Its bindings are a database, queues, DNS and tunnels (`infra/relay/src/worker.ts:183-211`). Delivery while the owner's machine is off would be new storage and new spend.
- **No principal exists for another person.** Principals are `device` or `coordinator` (`packages/contracts/src/auth.ts:405-408`).

Design, options compared and diagrams: `reports/project-share-design.md`.

## Scope

In:
- A share package: an owner-approved, frozen, filtered copy of one project, signed by the owner's machine.
- Phase 1, no auth change: "Share project…" writes the package to a file; "Import shared project" on the other person's machine creates her own independent project from it. Updates and returned changes travel the same way, or through Git when she has access to the repository.
- Phase 2, an auth change that needs Anton's approval: shares bound to the other person's Connect account. An invite code, an approval on the owner's machine, her machine pulling frozen package versions from the owner's machine, an update notice and revoke.
- A Sharing list (who has what, which version, revoke) and a guide.

Out:
- Any session, seat, role or read access for another account on the owner's machine (1736 decision A, 1296 guest session). The share route serves only frozen package bytes.
- Linking the two copies, live two-way sync, shared threads or a shared coordinator.
- Thread history, transcripts and attachments in a package.
- Returned changes sent over the network into the owner's machine (phase 3, a follow-up after phase 2 is accepted). In this increment they come back as a file or a Git branch.
- Hosted storage for packages, so delivery while the owner's machine is off (new spend, not proposed).
- Managing repository collaborators on GitHub or another host from the app.
- The controlled machine role (1388), joining machines across accounts (1296), anonymous artifact share links and their viewer (1747), Team plans and seats (0897), mobile apps.
- Personal assistant projects. They are never shared.

## Acceptance Criteria

Phase 1: share package by file

- [ ] AC-01: "Share project…" on a project opens a review that lists, per category, what will travel: project title, icon, goal and instructions; each repository (with a choice per repository); increments, reports and artifacts; memory files; connection names. The owner picks, sees the file count and size, and must confirm before anything is written. A personal assistant project has no such action and the server refuses it.
- [ ] AC-02: Repository content in a package is taken only from Git at the commit shown in the review. Untracked, ignored and rebuildable files, `.git/config`, hooks, stashes, worktrees and other branches never travel. Default is the files of that commit with no history. "Include history" is a separate choice that runs the content check over every commit it would send. A repository with a remote can travel as a reference instead (its credential-free URL and commit): the review then states that the other person needs her own access to that repository and that everything tracked there, history included, is hers to read once she has it.
- [ ] AC-03: Memory is opt-in per file, none ticked by default. Files marked local-only and files the memory secret scan flags are not offered. The review warns that notes can describe where credentials are kept even when they hold none.
- [ ] AC-04: Never in a package, whatever is ticked: the secret store, provider sign-ins, settings and per-project overrides, Google account bindings, connection values, files matching the secret path rules or the project's own `secretFiles`, `.mcp.json`, `.claude/settings.local.json`, `.env*`, thread history, attachments, routines, grants, link members, other projects, and any absolute path, environment id, machine name or account id of the owner.
- [ ] AC-05: Every file that travels is content-checked in full, tracked files included, with the union of the app's secret patterns. A hit shows the file, line number and kind, never the value, and blocks the export until the owner removes the file from the share or confirms that one hit. A file that could not be checked blocks too. The export result says what was checked and never claims the package holds no secret.
- [ ] AC-06: The package is one file with a manifest (format version, share id, version number, the owner's chosen display label, a SHA-256 per entry) signed by a key of the owner's machine. The owner may set a passphrase that encrypts it. A package with planted secrets of each kind in tracked files, memory, history and config, and with the owner's home path in a tracked file's content left alone but in no manifest field, passes its test only when every planted item is blocked or absent.
- [ ] AC-07: "Import shared project" on another machine verifies the signature and every hash, shows who it says it is from (the label, marked "not verified" in phase 1), what it contains and its size, and asks for a folder. It refuses an existing non-empty folder, entries outside the target, symbolic links, more than 20,000 files or 512 MB, and an unknown format version. The result is her own project with a new id, not linked to anything.
- [ ] AC-08: A received project is untrusted until she says otherwise. Until "Trust this project" is confirmed, the app runs none of its scripts, worktree setup, hooks, mods or connection definitions, and does not install its pages as apps. Received instructions and memory are shown for review before the first thread and are marked as received in thread context. Received files are marked in the knowledge index. The project starts with the personal assistant kept out.
- [ ] AC-09: A later version of the same share (same share id, same signing key, higher version) imports as an update: repository content arrives on a branch named `swc/shared/<label>/v<N>` and never moves her branches; memory merges three ways against the last received version, her text wins and a conflict is kept as a separate file; goal and instructions show a diff she accepts or declines. A package with the same share id and another key is refused.
- [ ] AC-10: She can send changes back as a return package made with the same filter and checks. On the owner's machine it imports only as a proposal: a branch `swc/from-share/<label>/…` and memory files as proposals beside his own. Nothing merges, runs or reaches a thread's context before he accepts it.
- [ ] AC-11: Every share, export and import is in a Sharing list with the label, what was included, the version and date. The list says plainly that a copy already given cannot be taken back.

Phase 2: shares bound to a Connect account (auth change, behind D-01)

- [ ] AC-12: The owner invites with a one-time code (8 characters, 10 minutes, 5 misses lock it). The other person enters it in her own app, signed in to her own Connect account. The owner's machine then shows an approval with her account as attested by the relay, a "Different Connect account" mark and three words that match the ones on her screen. Nothing is granted before the owner approves. Decline and expiry grant nothing and say so on her side.
- [ ] AC-13: The relay attests identity and holds the share record (owner account, recipient account, owner machine, share id, state). No relay response contains a credential that a machine accepts, and the relay never receives package bytes.
- [ ] AC-14: Her machine pulls package versions from the owner's machine over a route that answers only a request proved with the key approved in AC-12 and a fresh relay attestation for a share that is not revoked. The route serves only frozen package files from the app's data folder. It mints no session and carries no scope: a test walks every method in `CLIENT_GUARDED_RPC_SCOPES`, every MCP tool and every other HTTP route with the share proof and each is refused.
- [ ] AC-15: The owner publishes a new version with the same review as AC-01 to AC-05. Her app shows "Update available" and applies it as in AC-09. When the owner's machine is off she is told so and the pull retries; nothing else is offered.
- [ ] AC-16: Revoke on the owner's machine takes effect at once on that machine: the share route refuses the key even when the relay cannot be reached. Her copy stays and is marked "Sharing ended". The owner's Sharing list reminds him to remove her repository access on the host if he gave it.
- [ ] AC-17: Failed proofs are rate limited per share and per address, and logged without the code or proof. Team rules that turn off Connect reach turn off shares too.
- [ ] AC-18: Manual acceptance on two real Connect accounts and two machines: invite, approve, pull, update, revoke, with a transcript of what each side saw and a check that the recipient's machine holds nothing the review did not list.

Both phases

- [ ] AC-19: A guide, "Share a project with someone", covers both sides, what travels, what never does, what the app cannot control (a host's repository access, a copy already given) and how to end sharing. It shows no real email address or account id.
- [ ] AC-20: New strings are in every catalog, files stay under 1,500 lines, and the app's CI checks pass.

## Approach

**Model.** A share is a copy, never access. The owner's machine freezes a filtered package and the other person's machine builds her own project from it, under her own account, sign-ins and subscription. The two copies are never linked. Each direction is a version the receiver chooses to apply.

**Options compared** (detail in the report):

| Option | Auth change | Passes the four limits | Verdict |
|---|---|---|---|
| A. Copy by file (phase 1) | None | Yes | Build first |
| B. Git clone of a shared repository | None in the app | Yes, but the app cannot filter tracked files or history, and Git carries no memory, goal or instructions | Part of the package as "repository by reference" |
| C. Account-bound share, pull of frozen versions (phase 2) | Yes: relay record, new narrow route | Yes | Recommended after A |
| D. Live sync, linked copies across accounts | Yes, large: a peer route and merge between two owners | No: linking merges memory both ways under same-owner trust | Rejected |
| E. Shared or read-only role on the owner's machine | Yes, largest | No: an other-account session on his machine | Rejected by 1736 |
| F. Hosted package storage | Yes, plus new spend | Yes | Not proposed; only if offline delivery is wanted |

The four limits: no other-account session on the owner's machine; no all-projects grant on hers; no link and no automatic merge; no relay byte storage.

**Files, in order** (all under `repositories/anton-abyzov/specwithcode/`):

1. `packages/contracts/src/projectShare.ts`: manifest, categories, review result, import result, share record.
2. `apps/server/src/project/share/`: `shareSelection.ts` (what may travel; reuses `isSecretLikeProjectPath`, `isUntrackedSecretConfigPath`, the project's `secretFiles`, `localOnlyMemorySet`), `shareContentCheck.ts` (full-file check over the union of `memorySecretScan.ts`, `folderTransfer/secretContent.ts` and `connections/config.ts` patterns), `sharePackage.ts` (write, sign, optional passphrase), `shareGit.ts` (`git archive` of one commit, or a bundle after the history check; never the working folder), `shareImport.ts` (verify, limits, new unlinked project), `shareUpdate.ts`, `shareReturn.ts`, `shareTrust.ts`.
3. A create-only migration for `project_shares` and `project_share_versions`; frozen packages under the data folder, not the project folder and not attachments.
4. RPC methods for review, export, import, update, return and the Sharing list, each added to the authorization and instrumentation maps.
5. Web: `apps/web/src/components/project/share/` (review, import, trust, Sharing list).
6. Phase 2 only: `infra/relay/src/shares/` (invite codes, share records, attestation), `packages/contracts/src/relay.ts`, `apps/server/src/project/share/shareRoute.ts` (the pull route, in its own module, registered beside the other signed routes), `shareApproval.ts`, `sharePull.ts`.
7. `docs/user/share-a-project.md`.

**Key decisions.**
- The pull route serves frozen files only. A bug in it can expose what the owner already approved and nothing else. It is not an RPC, not an MCP tool and mints no session.
- Keys stay the credential and the relay attests identity only, as 1296 D-01 and AC-08 set out. This increment builds the code and attestation for shares; 1296 keeps machine joins.
- Tracked files are checked in full. The existing 64 KB, untracked-only check is not enough for content going to another person.
- The receiving side treats the package as untrusted content from the internet: instructions and memory are prompt injection paths, and scripts, hooks and connection definitions are code. The same applies to a return package on the owner's side.
- Revoking ends updates. It cannot recall a copy, and the app says so.

**Seams with other increments.**
- 1736: unchanged. On one computer, each person still has her own OS user and instance; a share then moves the project between the two instances like between two computers.
- 1747: owns anonymous, revocable snapshot links for single artifacts and the viewer policy for pages that are not yours. 1749 owns account-bound shares of a whole project. They share no table and no route; the Sharing list shows both kinds, and pages inside a received project open under 1747's untrusted policy once it ships (until then they open only after "Trust this project").
- 1388 (paused): its AC-09 unlinked export is covered here for any recipient. 1388 keeps the controlled machine role. Whether to close or narrow 1388 is Anton's call (D-04).
- 1296 (paused): its join code, three words and relay attestation are reused in design for shares only. Its guest session is not built here.

**Risks.**
- A secret the patterns do not know travels if the owner ticks its file. The review shows every file and the result never claims a clean package.
- Repository by reference depends on the host: the app cannot see or end her access there.
- Phase 2 opens a new route on the owner's machine to a caller from another account. It is held to frozen bytes, a bound key, a relay attestation, rate limits and a deny-by-default test, and it needs a second review round on the code plus AC-18 before release.
- Her machine learns the owner machine's Connect hostname in phase 2. Accepted and stated in the guide.
- `ProjectLink.ts` and `LinkedPeerSync.ts` are near 1,500 lines; all new logic goes in new files.

## Decisions

### Asked
- none yet

### Defaulted (change any before sw-do)
- D-02 Memory in a share → opt-in per file, none ticked.
- D-03 Repository content → files of one commit with no history by default; history and "by reference" are choices.
- D-04 1388 → left paused and untouched; its AC-09 is covered here. Closing or narrowing it is Anton's call.
- D-05 Threads → never in a package in this increment.
- D-06 Package passphrase → optional, off by default.
- D-07 Invite → a code the owner gives her himself, not an email lookup at the relay, so the relay cannot be used to test which addresses have accounts.
- D-08 Returned changes over the network → follow-up increment after phase 2 is accepted.
- D-09 1747 seam → separate tables and routes, one Sharing list.

### Open
- D-01 Which sharing model to build (decision card, December 9, 2026): A copy by file, then account-bound shares through Connect (recommended); B copy by file only; C live linked project across accounts; D do not build. Phase 2 is an auth change and is not started without this answer.

## Tasks

### T-01 Owner decision on the sharing model
- AC: AC-12 | Files: .specweave/increments/1749-share-project-across-accounts/spec.md | Test: grep -Eq "^- D-01 .*(user)" .specweave/increments/1749-share-project-across-accounts/spec.md

### T-02 Contracts, selection and content check
- AC: AC-02, AC-03, AC-04, AC-05 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/projectShare.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareSelection.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareContentCheck.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareGit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareSelection.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareContentCheck.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/shareSelection.test.ts apps/server/src/project/share/shareContentCheck.test.ts

### T-03 Package write, sign and planted-secret test
- AC: AC-01, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/share/sharePackage.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/sharePackage.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/plantedSecrets.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/sharePackage.test.ts apps/server/src/project/share/plantedSecrets.test.ts

### T-04 Import, limits and trust
- AC: AC-07, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareImport.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareTrust.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareImport.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareTrust.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/shareImport.test.ts apps/server/src/project/share/shareTrust.test.ts

### T-05 Updates and return packages
- AC: AC-09, AC-10 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareUpdate.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareReturn.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareUpdate.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareReturn.test.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/shareUpdate.test.ts apps/server/src/project/share/shareReturn.test.ts

### T-06 Store, RPC and Sharing list
- AC: AC-01, AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/persistence/Migrations/ProjectShares.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/ShareStore.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareRpc.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/ShareStore.test.ts, repositories/anton-abyzov/specwithcode/packages/contracts/src/clientRpcPermissions.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/RpcAuthorization.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/ShareStore.test.ts apps/server/src/auth

### T-07 Web: review, import, trust and Sharing list
- AC: AC-01, AC-07, AC-08, AC-11 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/project/share/ShareReview.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/project/share/ImportShared.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/project/share/TrustProject.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/project/share/SharingList.tsx, repositories/anton-abyzov/specwithcode/apps/web/tests/project-share/verify.mjs | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp build --config apps/web/tests/project-share/vite.config.ts && node apps/web/tests/project-share/verify.mjs "$PWD/.artifacts/project-share"

### T-08 Phase 2: relay invite codes, share records and attestation
- AC: AC-12, AC-13 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/relay.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/shares/ShareInvites.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/shares/ShareRecords.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/shares/ShareInvites.test.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/persistence/schema.ts, repositories/anton-abyzov/specwithcode/infra/relay/src/http/Api.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run infra/relay/src/shares

### T-09 Phase 2: approval, pull route and deny-by-default test
- AC: AC-12, AC-14, AC-16, AC-17 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareApproval.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareRoute.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareRoute.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/shareRouteDenyAll.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/http.ts | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/shareRoute.test.ts apps/server/src/project/share/shareRouteDenyAll.test.ts

### T-10 Phase 2: pull, update notice and revoke on both sides
- AC: AC-15, AC-16 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/project/share/sharePull.ts, repositories/anton-abyzov/specwithcode/apps/server/src/project/share/sharePull.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/project/share/ShareInvite.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/project/share/ShareApproval.tsx | Test: cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/project/share/sharePull.test.ts

### T-11 Guide and strings
- AC: AC-19, AC-20 | Files: repositories/anton-abyzov/specwithcode/docs/user/share-a-project.md, repositories/anton-abyzov/specwithcode/apps/web/src/i18n | Test: cd repositories/anton-abyzov/specwithcode && test -f docs/user/share-a-project.md && ! grep -Eq "[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.(com|org|net|io|dev)" docs/user/share-a-project.md

### T-12 Acceptance on two real accounts
- AC: AC-18, AC-20 | Files: .specweave/increments/1749-share-project-across-accounts/reports/acceptance.md | Test: specweave verify 1749-share-project-across-accounts
