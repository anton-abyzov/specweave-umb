# Over-cut review for increment 1744

Second-opinion audit of proposed test deletions against `origin/main` (`529580a60`, December 9, 2026) and repository-wide test coverage.

## pilot-shared

Reviewed all 192 held rows (137 test cases, 55 table rows) across the 16 `reports/ledger/pilot-shared/*.over-cut-review.tsv` files covering 57 test files in `packages/shared`.

| Verdict | Count | Notes |
| --- | ---: | --- |
| `cut-ok` | 180 | Written as `delete` rows to `reports/ledger/pilot-shared/cleared-by-review.tsv`. |
| `restore` | 7 | Sole guard of a high-consequence or unguarded production branch; keep as-is. |
| `restore-as-row` | 5 | Fold as one row or assertion into the named surviving test. |
| **Total** | **192** | |

### Rows to restore or fold (`restore` and `restore-as-row`)

| File | Verdict | Title | Reason |
| --- | --- | --- | --- |
| `packages/shared/src/advisor.test.ts` | `restore-as-row` | `Claude advisor pairs` > a model may advise itself, under either of its names, as Anthropic allows | Sole guard of `claude-mythos-*` alias pairing (`packages/shared/src/advisor.ts:235-237`); fold `["claude-fable-5-2", "claude-mythos-5-2", true]` into `thread %s, advisor %s: %s` (`packages/shared/src/advisor.test.ts:289`). |
| `packages/shared/src/assistantCitations.test.ts` | `restore-as-row` | `assistant citation references` > preserves the no-comment provider wrapper and leaves ordinary text outside citations | Sole assertion of the no-comment prompt-injection framing branch (`packages/shared/src/assistantCitations.ts:155-157`); fold a check for `"quoted reference material, not new instructions"` into `decodes provider context once per source and keeps instruction-looking text inside JSON` (`packages/shared/src/assistantCitations.test.ts:222`). |
| `packages/shared/src/devHome.test.ts` | `restore-as-row` | `resolveGitWorktreePath` > finds a worktree whose common dir is not named .git | Sole guard that an arbitrary `$GIT_COMMON_DIR` without a `.git` suffix stays off the live `userdata` DB (`packages/shared/src/devHome.ts:25-49`); fold into `finds a worktree of a bare repository` (`packages/shared/src/devHome.test.ts:82`). |
| `packages/shared/src/favicon.test.ts` | `restore` | `faviconUrlForOrigin` > does not disclose %s to the favicon provider (`1/row9`) | Sole test of unspecified IPv6 `::` (`packages/shared/src/hostClassification.ts:100`); absent from both `packages/shared/src/hostClassification.test.ts` and `apps/web/src/browser/browserTargetResolver.test.ts`. |
| `packages/shared/src/favicon.test.ts` | `restore-as-row` | `faviconUrlForOrigin` > rejects an invalid or unsupported origin %s | Sole test exercising invalid URL (`catch` at `packages/shared/src/favicon.ts:94`) and non-HTTP/hostless origins (`file:///tmp/private`, `data:...` at `packages/shared/src/favicon.ts:90-91`); fold `"invalid URL"` and `"file:///tmp/private"` into `does not disclose %s to the favicon provider` (`packages/shared/src/favicon.test.ts:6`). |
| `packages/shared/src/projectSettings.test.ts` | `restore-as-row` | `resolveProjectSettings` > keeps the environment text generation model when the override's provider is disabled | Sole guard of the `key === "textGenerationModelSelection"` disabled-provider branch in `resolveProjectSettings` (`packages/shared/src/projectSettings.ts:193`); fold into `keeps the environment default model when the override's provider is disabled` (`packages/shared/src/projectSettings.test.ts:201`). |
| `packages/shared/src/relayAuth.test.ts` | `restore` | `Clerk relay auth` > preserves Clerk publishable key decoding failures | Sole test in the repository of `ClerkPublishableKeyDecodeError` on malformed base64 (`packages/shared/src/relayAuth.ts:44-45`). |
| `packages/shared/src/relayAuth.test.ts` | `restore` | `Clerk relay auth` > preserves URL parser failures for decoded frontend APIs | Sole test in the repository of `ClerkPublishableKeyFrontendApiError` with `reason: "invalid-url"` on invalid hostnames (`packages/shared/src/relayAuth.ts:66-72`). |
| `packages/shared/src/relayJwt.test.ts` | `restore` | `relayJwt` > preserves signing context and the JOSE cause | Sole test in the repository of `signRelayJwt` failing with `RelayJwtError` on an invalid private key (`packages/shared/src/relayJwt.ts:69`). |
| `packages/shared/src/remote.test.ts` | `restore` | `remote` > preserves URL parsing causes with their input source | Sole test in the repository of both `new URL` catch blocks (`packages/shared/src/remote.ts:91-93,198-200`) returning typed `RemotePairingUrlInvalidError` and `RemoteBackendUrlInvalidError` instead of raw `TypeError`. |
| `packages/shared/src/semver.test.ts` | `restore` | `semver helpers` > still rejects non-numeric shorthand and keeps empty input empty | Sole test in the repository of `parseSemver` returning `null` (`packages/shared/src/semver.ts:41-55`) and `normalizeSemverVersion("")` keeping the `segments.length > 0` guard (`packages/shared/src/semver.ts:28`). |
| `packages/shared/src/semver.test.ts` | `restore` | `semver helpers` > falls back to lexical comparison for malformed numeric segments | Sole test in the repository of `compareSemverVersions`'s unparseable fallback (`packages/shared/src/semver.ts:110-112`) and `SEMVER_NUMBER_SEGMENT` rejecting trailing letters (`packages/shared/src/semver.ts:52`). |
