# Handoff sends only what the target lacks

## Problem

On December 9, 2026 the owner could not hand the linux-mini thread "Persi controls work on every machine" to M5: "M5 can't take it yet: The project folder's own repository: The checkpoint bundle is 136 MB, over the 64 MB handoff limit."

Evidence:

- A handoff names each repository by its path relative to the project folder (`repositoryPath`, `""` for the folder itself). linux-mini's project folder is the nested `specweave` checkout; M5's is the umbrella `specweave-umb`. Member `""` is therefore a different repository on M5.
- The destination answers the negotiation (`HandoffReceiver.negotiate`, `knownCommits`) from the repository at that path. The umbrella holds none of the `specweave` commits, so it answers "none", and the source bundles the whole history. A full bundle of `specweave` measures 134.8 MB on M5; the refusal said 136 MB.
- Had the bundle been under 64 MB it would have been fetched into the umbrella repository on M5: the wrong repository, silently.
- A destination that holds the right repository but an old fetch of it (nested clones lag their remotes) also answers with fewer commits than `origin` could give it, so commits that are already pushed travel in the bundle.
- `HANDOFF_MAX_BUNDLE_BYTES` (64 MB) is a hard refusal in `createBundle`, in the handoff check (`measureTravel`) and in the route's body limit. A bundle travels as one HTTP body held in memory on both sides, with a 120 second timeout.
- The handoff check builds the whole bundle (no cap) every time the dialog asks, per repository.

## Scope

In: repository identity in the handoff negotiation, with the destination mapping a member to its own checkout of the same origin; the destination fetching from `origin` before it answers; bundles over one frame travelling in parts; the check measuring without building a bundle it cannot send; wording of the refusals that remain.

Out: the project folder move on linux-mini (`folder_changed`, increment 1729); declared repositories and managed clones (1729): a destination with no checkout of the origin refuses, it does not clone; sync extras (`ProjectSyncExtras.ts`) keep the one-frame limit; UI changes beyond the text the server returns.

## Acceptance Criteria

- [ ] AC-01: The source sends each repository's canonical origin with the negotiation. A destination whose repository at the same relative path has that origin answers as today.
- [ ] AC-02: When the repository at that path on the destination has another origin (or there is none), the destination finds its own checkout of that origin inside the linked project folder and answers with that checkout's path and the commits it holds there. The source uses the answered path for every frame of that member, for single-repository threads and for worktree sets. Covered by a test with the real topology: source project folder is repository A with member B added; destination project folder is an umbrella holding A and B at nested paths.
- [ ] AC-03: When the destination has no checkout of that origin in the project, or more than one, nothing is bundled or sent and the refusal names the repository and the machine, for example "M5's copy of this project has no checkout of github.com/anton-abyzov/specweave." A whole foreign history is never written into another repository.
- [ ] AC-04: Before answering, a destination that lacks the base commit fetches from its own `origin` (bounded, never failing the negotiation) and answers again. A thread whose base commit is on origin sends only its checkpoint and unpushed commits.
- [ ] AC-05: A bundle larger than one frame travels in parts of at most 8 MB to a destination that names the capability, is verified by size and SHA-256 there, and lands exactly as a one-frame bundle does. A part that fails can be sent again; an abandoned upload is removed. The ceiling is 2 GB per repository.
- [ ] AC-06: A destination without the capability still gets the 64 MB refusal, and it says that updating SpecWithCode there lifts it. Machines on the previous release interoperate in both directions for bundles under 64 MB (the `previousRelease` and compat fixtures stay green; new wire fields are optional).
- [ ] AC-07: The handoff check reports a size without writing a bundle to disk when the estimate is over one frame, and reports "over the limit" only when the transfer would really be refused.
- [ ] AC-08: A source on this release talking to a destination from before it, with no commit in common, refuses instead of bundling the whole history, and says the repository may be a different one there or that machine needs an update.

## Approach

Files, in order, all under `repositories/anton-abyzov/specwithcode/apps/server/src/handoff/` unless noted:

1. `handoffWire.ts`: `NegotiateRequest.origin` (optional canonical origin), `NegotiateResponse.repositoryPath` and `.origin` (optional), capability `handoff.bundle-parts`, peer path `bundle-part`, `ReplicateMeta.bundleUpload` and `setPart` upload reference (optional `{ id, bytes, sha256 }`).
2. `bundleGit.ts`: `originOf(root)` through `canonicalOrigin` (`../fleet/handoffGitTypes.ts`); `locateRepository(projectRoot, repositoryPath, origin)`; `fetchOrigin(root)`; `estimateBundleBytes`; `createBundle` takes the cap from its caller.
3. `bundleParts.ts` (new): the destination's store of uploads in progress (per source machine and thread, private temp folder, size and count caps, TTL) and the source's splitter.
4. `HandoffReceiver.ts`, `HandoffSetReceiver.ts`, `HandoffSetMoves.ts` (destination half), `handoffRoute.ts`: negotiate maps and fetches; replicate reads the bundle from an upload when the frame names one.
5. `HandoffMoves.ts`, `HandoffSetMoves.ts` (source half), `handoffPeers.ts`: send origin, adopt the answered path, refuse on no common commit with an old destination, send in parts over one frame.
6. `handoffPlan.ts`, `handoffPlanRead.ts`: measure by estimate; limit by what the destination can take.

Decisions: paths on the wire stay destination-relative after mapping, so every later step on the destination (takeover, secrets check, worktree building) runs unchanged. The destination search is confined to the linked project folder, with one exception: when no checkout inside it has the origin, the repository the project folder itself sits in is compared too (a project linked to a subfolder of its repository). A repository at the same path with no origin of its own is taken only when it already holds a commit of the member's history. The fetch uses the destination's own `origin` and credentials; a failure only means a larger bundle. Rejected: raising the 64 MB limit alone (it would have copied the CLI history into the umbrella on M5); cloning on the destination (1729 owns that).

Risk: mixed releases across six machines. Every new field is optional and gated by the capability the destination names.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Ceiling for a bundle in parts → 2 GB per repository, parts of 8 MB (reversible constant).
- D-02 A destination without a checkout of the origin → refuse with the reason; cloning is left to 1729.
- D-03 Sync extras keep the 64 MB one-frame limit in this increment.
- D-04 Release → the scheduled six-hour release. Not urgent: the stuck thread's source machine runs 1.1.53 and is not helped until it updates.

### Open
- none

## Tasks

### T-01 Repository identity in negotiation, mapped on the destination
- AC: AC-01, AC-02, AC-03, AC-08 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffWire.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/bundleGit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/bundleGit.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffReceiver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffMoves.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffSetMoves.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffSetMoves.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffRepositoryIdentity.test.ts | Test: `bun run --cwd apps/server test src/handoff/bundleGit.test.ts src/handoff/HandoffSetMoves.test.ts src/handoff/handoffRepositoryIdentity.test.ts`

### T-02 Destination fetches from origin before it answers
- AC: AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/handoff/bundleGit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/bundleGit.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffReceiver.ts | Test: `bun run --cwd apps/server test src/handoff/bundleGit.test.ts`

### T-03 Bundles over one frame travel in parts
- AC: AC-05, AC-06 | Files: repositories/anton-abyzov/specwithcode/packages/contracts/src/handoffMode.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/bundleParts.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/bundleParts.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffWire.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffRoute.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffPeers.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffReceiver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffSetReceiver.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffMoves.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/HandoffSetMoves.ts | Test: `bun run --cwd apps/server test src/handoff/bundleParts.test.ts src/handoff/handoffMove.test.ts src/handoff/handoffMove.compat.test.ts src/handoff/handoffTransferCompat.test.ts`

### T-04 The check measures without building what it cannot send
- AC: AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffPlan.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffPlanRead.ts, repositories/anton-abyzov/specwithcode/apps/server/src/handoff/handoffPlan.test.ts | Test: `bun run --cwd apps/server test src/handoff/handoffPlan.test.ts src/handoff/handoffPlanRead.test.ts`
