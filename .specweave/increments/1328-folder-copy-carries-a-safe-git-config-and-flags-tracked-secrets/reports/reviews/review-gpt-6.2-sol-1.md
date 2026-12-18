<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=. base=1dca7f898e16da125f049f6a00cdb73e97c304d2 head=1dca7f898e16da125f049f6a00cdb73e97c304d2 at=2026-11-30T21:16:15.415Z -->
# Review: 1328-folder-copy-carries-a-safe-git-config-and-flags-tracked-secrets Folder copy carries a safe git config and flags tracked secrets
Verdict: fix first · risk: high · 13 files in PR #878 · 3 findings (2 high, 1 medium)

Reviewer: GPT-6.2 Sol (OpenAI, Codex), November 30, 2026, fresh context, read-only. Author: Claude. Gemini 4 Neon was first in order but refused on Copilot Enterprise (monthly quota) and Cursor (not in weekly usage). Reviewed app commit `2b126b3241a1397453d57d324b2436b71b2aa831` (specwithcode PR #878). Static review; tests not run. Finding 1 re-checked by the closing worker: `isUncarriedGitPath` (safeGitConfig.ts:566) skips only `hooks`, so other files under `.git` are copied as they are.

## [high] apps/server/src/fleet/folderTransfer/portableGit.ts:669 Included config files can carry credentials
If `.git/config` includes `private.conf` and `.git/private.conf` holds an HTTPS origin with inline credentials, the snapshot copies that file byte for byte. The sanitizer removes the include directive and rewrites the standard config files (`apps/server/src/fleet/folderTransfer/safeGitConfig.ts:251`, `:554`). The included file still reaches the destination through the manifest (`apps/server/src/fleet/folderTransfer/portableGit.ts:863`). Exclude repository-local include targets from the snapshot and add a regression test that checks the destination files.

## [high] apps/server/src/fleet/folderTransfer/sourceSummary.ts:29 Tracked secrets absent from the working tree get no warning
Commit a matching file such as `.env`, then remove its working-tree copy without staging the deletion. The path remains tracked in the index, and the snapshot carries the committed bytes. The warning scans only filesystem entries, so the transfer review omits the file. Generate hints from the tracked paths already read at `apps/server/src/fleet/folderTransfer/manifest.ts:324`, preserving the 50-entry cap.

## [medium] apps/server/src/fleet/folderTransfer/sourceDrift.ts:375 Removing a stripped origin can still force move review
Give an enabled `.git/config.worktree` a local-path origin as its only entry. The snapshot rewrites the file to zero bytes. Remove that optional config file after copying and drift compares its absence against the empty file's hash, forcing a settings review even though no carried setting changed. Treat an absent optional config and a config with zero retained settings as equivalent in both directions.

Nits: none.
