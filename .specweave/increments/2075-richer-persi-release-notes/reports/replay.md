# Persi release notes replay

December 27, 2026. The published text is unchanged. Each replay uses the preceding patch tag as its base. The excerpts omit platform notices and download instructions, which the existing promotion and signing steps maintain.

The previous generator read subjects and release trailers from non-merge commits. Both changes in 1.3.43 were documentation corrections with empty commit bodies. Neither had a highlight signal. The workflow left PR links off. In 1.3.44 two viewer changes survived but three test infrastructure changes were filtered out.

The new draft checks GitHub merge identities and reads only opt-in release text from PR descriptions. The historical examples use reviewed summaries keyed by exact commit, since their PR descriptions also include implementation details. For unannotated future PRs the fallback names affected guides or surfaces when recognizable. Public increment folders are pinned to umbrella main at generation, so they show the status then and remain addressable after moves. The site repository is private. No redirect service is required.

## Persi 1.3.43 before

### Improvements and fixes

- Say that a helper's routine also stops a move, fix archived benchmark paths
- Say exactly when a thread can move

## Persi 1.3.43 after

### Highlights

- **Guide update: when you can move a thread** ([#2113](https://github.com/anton-abyzov/persi/pull/2113), [#2115](https://github.com/anton-abyzov/persi/pull/2115), [Increment 2067](https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2067-persi-library-roll-out))
  - A working chat can join a project and keep running unless the move starts a new thread. To move back to Chats, wait for the thread and its helpers to finish. The project folder only needs to be available if one of them works there.
  - If a routine posts to a helper and the move keeps the same thread, pause or redirect the routine first. Both moves require an online machine.

## Persi 1.3.44 before

### Improvements and fixes

- Screen viewer: a locked machine's notice gets its own mark
- Screen viewer: a designed stage, header and ended, waiting and error states

## Persi 1.3.44 after

### Highlights

- **See what’s happening before a remote screen appears** ([#2116](https://github.com/anton-abyzov/persi/pull/2116), [#2118](https://github.com/anton-abyzov/persi/pull/2118), [Increment 2074](https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2074-screen-viewer-status-states))
  - The viewer distinguishes connecting, waiting for a picture and connection errors. When a session ends, you can reopen it or close the viewer from one place.
  - A distinct icon separates a locked screen from an ended session without relying on color alone.

<details><summary>Maintenance</summary>

- **Catch incomplete test runs** ([#2122](https://github.com/anton-abyzov/persi/pull/2122), [#2120](https://github.com/anton-abyzov/persi/pull/2120), [#2119](https://github.com/anton-abyzov/persi/pull/2119), [Increment 2042](https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2042-ci-merge-ready-2x))
  - The release checks reject missing or duplicate server test groups.
  - Three macOS runners share the fleet tests.
  - Checks now split the server suite into 24 groups and the web suite into 8 using measured run times.

</details>

## Persi 1.3.42 before

### Improvements and fixes

- Copy a thread whose nested repository worktree is gone
- Move threads between Chats and a project, both ways
- Show the last four main features in the guides

## Persi 1.3.42 after

### Highlights

- **Move threads between Chats and a project** ([#2108](https://github.com/anton-abyzov/persi/pull/2108), [Increment 2072](https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2072-move-thread-between-project-and-chats))
  - Move a chat into a project, keep it listed in both places, or move it back to Chats. Moving it back preserves the conversation, working folder and helpers.

### Improvements and fixes

- **Copy a thread after its worktree is removed** ([#2110](https://github.com/anton-abyzov/persi/pull/2110), [Increment 2068](https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2068-handoff-envelope-fit))
  - Persi can now find the saved checkpoint in a nested repository. The handoff dialog also distinguishes an unreachable machine from a reply it could not read.

### Guides and docs

- **Follow four guides with screenshots** ([#2109](https://github.com/anton-abyzov/persi/pull/2109), [Increment 2067](https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2067-persi-library-roll-out))
  - See how to compare models, move a chat to another machine, import projects and set up Persi Jarvis.

## Anonymous link checks

- `200 https://github.com/anton-abyzov/persi/blob/main/docs/user/install.md#verify-a-download`
- `200 https://github.com/anton-abyzov/persi/pull/2108`
- `200 https://github.com/anton-abyzov/persi/pull/2109`
- `200 https://github.com/anton-abyzov/persi/pull/2110`
- `200 https://github.com/anton-abyzov/persi/pull/2113`
- `200 https://github.com/anton-abyzov/persi/pull/2115`
- `200 https://github.com/anton-abyzov/persi/pull/2116`
- `200 https://github.com/anton-abyzov/persi/pull/2118`
- `200 https://github.com/anton-abyzov/persi/pull/2119`
- `200 https://github.com/anton-abyzov/persi/pull/2120`
- `200 https://github.com/anton-abyzov/persi/pull/2122`
- `200 https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2042-ci-merge-ready-2x`
- `200 https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2067-persi-library-roll-out`
- `200 https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2068-handoff-envelope-fit`
- `200 https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2072-move-thread-between-project-and-chats`
- `200 https://github.com/anton-abyzov/specweave-umb/tree/480ec39019df44fa9775f58bb87cc9bbcb171e40/.specweave/increments/2074-screen-viewer-status-states`

## Final draft checks

At `629a54244`, the three drafts passed the publication filter. Only the public umbrella snapshot changed from the second review. All 16 destinations above returned HTTP 200 anonymously. A live request for 60 merged PRs resolved all 60 in 5.93 seconds including the increment lookup. Network timing can vary.

The generator checks the enriched draft against the release rules before writing it. A denied increment name loses its link. A custom rule that rejects the enrichment restores the local draft. The final publication check still applies to edits.

## Design decision log

| Decision | Other options considered | Why |
|---|---|---|
| Link to the public increment folder at draft time | A redirect on persi.dev | Folder moves cannot break the URL. The status reflects that snapshot. |
| Label the 1.3.43 highlight as a guide update | Put it under Guides and docs | Both PRs explain one user decision. Neither introduced thread moves. |
| Use reviewed copy for these historical commits | Quote PR bodies | The bodies mix public guidance with implementation details. Future PRs can supply a release paragraph. |
| Name affected apps when no paragraph exists | Show only the title | A complete file list can establish scope without guessing behavior. |
| Collapse maintenance | Omit it | Readers can inspect the three test changes in 1.3.44. |

## Delivery

[Persi PR 2125](https://github.com/anton-abyzov/persi/pull/2125) merged as `936311364cc1e07bea01fcf7e1d6570048d5d519`. All eight changed files match the reviewed head `629a54244d9da4476e930fa7b61fb1891164400b`. GitHub passed 13 jobs and skipped 14. The checks copy passed 33 release tool tests, 40 release train tests, 149 self-checks, the PR gate and six server shards.

SpecWeave verified five commands and all three criteria, with no task skips. The final cross-family review found no blockers. Its first recording used the umbrella directory. The next record binds the same verdict to the correct Persi repository and delta. Increment 2075 completed on December 27, 2026. Coverage data was unavailable. Jira and Azure DevOps each had zero stories to close and no credentials configured. No release was requested or published by this work.
