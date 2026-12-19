# Review and CI for remote unlock

December 19, 2026. All four reviewed commits have a ship verdict. Each merge also requires a green PR Gate. The verdict in each row applies only to the named commit.

| Pull request | Commit | Verdict |
|---|---|---|
| [#1873](https://github.com/anton-abyzov/persi/pull/1873) | `3b6daa5abbf59dd9146370bfc4f101940029e951` | Ship. Gemini 4 Neon on Antigravity found no remaining issues on the reviewed change. |
| [#1874](https://github.com/anton-abyzov/persi/pull/1874) | `7389dfbf4a46440d356e4728271386c2d76e465d` | Ship. Gemini 4 Neon on Antigravity identified two low-severity findings. Both corrections belong to the integrated branch. |
| [#1875](https://github.com/anton-abyzov/persi/pull/1875) | `4a1e67bfa050549bb448bd0ce2144bd4804476b1` | Ship. Gemini 4 Neon on Antigravity reported two low findings. Corrections are on the integrated branch. |
| [#1876](https://github.com/anton-abyzov/persi/pull/1876) | `e84437224143679506dffbef6f48d2d7acb29ea8` | Ship. Gemini 4 Neon on Antigravity confirmed the corrections to `ca09a7c24c` and found no remaining issues in the nine changed files. |

## Native helper

The first Copilot High attempt hit its quota. Gemini 4 Neon on Antigravity reviewed the first commit and then the [two corrections](./helper-corrections.md). I checked the four-file diff against both findings and the [760 native checks](./task-T-24.txt). The follow-up was a static review. A packaged helper check after release is still required.

## Web check on the integrated branch

The [failed job](https://github.com/anton-abyzov/persi/actions/runs/50449433900/job/155663992684) at `749014d5f0` reported one failed test. The viewer showed retired padlock artwork. The same source scan also flagged nonvisual message tags, a grant audit prefix, and DOM IDs. The [complete failing assertion](./web-749014d.log) lists all 35 matches.

I removed the icon and gave the viewer submit event a distinct name. The host and viewer now share the audit prefix. The desktop components reference fixed constants for the same native and capture values as before. The consent checkbox and explanation have matching identifiers, with a test for the accessible description. The retired icon guard is unchanged.

| Branch tested | Local checks | Evidence |
|---|---|---|
| Viewer at `7389dfbf4a` | 36 passed | [T-25](./task-T-25.txt) |
| Bridge at `4a1e67bfa0` | 97 passed | [T-26](./task-T-26.txt) |
| Integrated at `89ca29a7af` | 35 passed | [T-27](./task-T-27.txt) |
| Integrated at `89ca29a7af` | 755 passed in 57 files | [Verification copy](./integration-89ca29a7af.log) |

The typecheck gate at `89ca29a7af` found zero new diagnostics in five packages. The raw server check still has errors recorded in the baseline.

The checks overlap. Each includes the original icon guard. The [scoped lint warning](./scope-lint.log) for the control-character expression predates this change. These local results leave the GitHub checks to run.

In a headless preview at `89ca29a7af`, the synthetic viewer first offered [Request control](./desktop-viewer-request.png) without a password field. The [approved viewer](./desktop-viewer-locked.png) showed a text heading and an empty password field. No connection to a Mac or password entry was involved.

## Viewer review

The Copilot High run reached its monthly quota. The Antigravity follow-up reviewed all ten files at `7389dfbf4a`. It reported two low-severity issues and three small UI corrections. I checked each against the reviewed code and the combined work. Neither review replaces live macOS testing.

- A local Stop or a host withdrawal could leave the viewer saying “Unlocking” for up to ten seconds when control returned. At `6e92382bfb`, both paths clear the pending status. The previous send time still limits retries. A host that reports an operation in progress still takes precedence.
- The reviewer found a gap in measurement while the ordinary locked notice appeared. The integrated branch at `89ca29a7af` already checked both the last rendered state and the current state. The measurement test covers the transition in both directions.
- The form discards old validation messages when it disappears. A disconnected socket now ends the view with a connection error. A view without a submission handler shows the ordinary locked notice.

The [regression run before the correction](./viewer-before.log) reproduced the incorrect progress, validation alert and connection error. The [focused repeat](./task-T-28.txt) passed all 45 checks. The integrated PR includes these changes in its review scope.

The [verification copy at `6e92382bfb`](./viewer-6e92382bfb.log) passed 757 tests across 57 files. The web typecheck exited 0 with no new diagnostics.

## Merges to main

### Native helper and contracts

On December 19, 2026, [#1873](https://github.com/anton-abyzov/persi/pull/1873) merged at [`845c4317c5b4e9a05003562f9efdc77540cb18e4`](https://github.com/anton-abyzov/persi/commit/845c4317c5b4e9a05003562f9efdc77540cb18e4). Git confirms two parents, `786c2777c0549ceb9f2181248d2fc406e7292fe0` and the reviewed `3b6daa5abbf59dd9146370bfc4f101940029e951`. I verified that the merge reached `origin/main`.

GitHub reported 20 passed and 8 skipped checks, including a successful [PR Gate](https://github.com/anton-abyzov/persi/actions/runs/50450639494/job/155672780643). The [macOS job](https://github.com/anton-abyzov/persi/actions/runs/50450639429/job/155667740669) built the helper for the runner architecture and reported `gate tests: 760 of 760 passed`. The Intel link and packaged helper still need release evidence.

I retargeted [#1874](https://github.com/anton-abyzov/persi/pull/1874) to `main`. Its reviewed commit stayed at `7389dfbf4a46440d356e4728271386c2d76e465d` and its diff still covers the same ten files.

## Bridge review

Copilot High exhausted its monthly quota. The Antigravity follow-up reviewed the 16-file change at `4a1e67bfa0`. I checked both low findings and both additional notes against the source. The bridge alone does not request lock-screen frames. The following changes are in [#1876](https://github.com/anton-abyzov/persi/pull/1876), where the host first enables the feature.

- At `84b0aafa0`, a per-display reference now includes the source method, dimensions and a digest of the unscaled bitmap. The capture requests the previous desktop dimensions during lock. An unchanged image or a source that cannot be compared yields no picture. The host resizes a distinct frame to the viewer's current window after that check. No image is stored in the reference. The [initial failures](./capture-review-before.log) used simulated Electron thumbnails. [26 checks passed](./task-T-29.txt) after the fix, including source timeout and a session starting locked.
- At `ca09a7c24c`, a failed initial configuration does not report an unexpected exit for a link that never started. A missing or malformed control list drops the associated unlock entries. The shutdown promise waits for orphan verification even when called independently. The [initial failures](./lifecycle-before.log) reproduced all three issues. [109 checks passed](./task-T-30.txt) after the fix.

The [integrated verification](./bridge-ca09a7c24c.log) at `ca09a7c24c79f7f16176ba95f80020279fa6f7b3` passed 765 tests in 58 files. The desktop typecheck found no new diagnostics. No real desktop captures, password entries or permission changes were involved in these regressions.

### CI on the bridge

The [first server attempt](https://github.com/anton-abyzov/persi/actions/runs/50451140910/job/155670706168) timed out inside an unrelated headless Chrome test. The HTML renderer and test runner have no changes in the diff. GitHub declined the [initial retry](./server-1875-attempt-1.log) while the workflow was running. A green rerun is required before merge.

I ran the [timed-out test in isolation](./1875-html-4a1e67bfa0.log) through the checks service at the reviewed `4a1e67bfa0` commit on macOS. It passed in 333 ms with Chrome Headless Shell build 1223, the same browser build as CI. The name filter excluded 18 other tests. The Linux CI rerun remains required. The server 3 job was still active when GitHub declined the retry.

### Installed viewer

On December 19, 2026, [#1874](https://github.com/anton-abyzov/persi/pull/1874) merged to `main` at [`7cbfd58e79102f9215db7e1433434fefa6489145`](https://github.com/anton-abyzov/persi/commit/7cbfd58e79102f9215db7e1433434fefa6489145). The two parents are `58ffdce08ad6e64494d32b36b7f1f2990539ffdb` and the reviewed `7389dfbf4a46440d356e4728271386c2d76e465d`. I confirmed the merge is on `origin/main`. GitHub reported 12 passed checks and 11 skipped. Both the [web job](https://github.com/anton-abyzov/persi/actions/runs/50451139447/job/155671737586) and the [aggregate gate](https://github.com/anton-abyzov/persi/actions/runs/50451139447/job/155678520978) succeeded.

I retargeted [#1875](https://github.com/anton-abyzov/persi/pull/1875) to `main`. At `4a1e67bfa0`, the 16-file diff against the new base matched the reviewed diff byte for byte. The [second server attempt](https://github.com/anton-abyzov/persi/actions/runs/50451140910/job/155678028527) was running at retarget. GitHub cancelled a duplicate size job in favor of [the successful size label](https://github.com/anton-abyzov/persi/actions/runs/50451140927/job/155669321246) on the same commit.

## Bridge CI rerun

The [second server job](https://github.com/anton-abyzov/persi/actions/runs/50451140910/job/155678028527) passed. I downloaded its [result archive](https://github.com/anton-abyzov/persi/actions/runs/50451140910/artifacts/17295964550), checked that its SHA-256 matched the upload log and read the shard summary. Both shards exited 0. Shard 3 reported 4,066 tests and shard 4 reported 3,735, with no failures.

The [aggregate job](https://github.com/anton-abyzov/persi/actions/runs/50451140910/job/155682506845) downloaded a different archive with the same name. Its ID was `17295965681`, dated to the first attempt. The job reported the earlier failure.

```text
failed: src/htmlRender/HtmlRender.test.ts
Server shards: shard 4 failed
##[error]Process completed with exit code 1.
```

GitHub accepted a [full workflow rerun](https://github.com/anton-abyzov/persi/actions/runs/50451140910/attempts/3) on `4a1e67bfa050549bb448bd0ce2144bd4804476b1` to regenerate the complete set of outputs. The required gate stays in effect.

## Integrated review

Gemini 4 Neon on Antigravity returned **fix first** on `ca09a7c24c79f7f16176ba95f80020279fa6f7b3` after Copilot High reached its quota. The reviewer read the 49-file change and identified one high, one medium and one low issue. I confirmed all three and the two smaller observations. The follow-up covers nine files.

| Finding | Correction | Evidence |
|---|---|---|
| High. A picture became stale during a transition and the host ended the session as `banner_lost`. | At `3111966e8`, the host substitutes a safe state in the existing channel, redraws and accepts acknowledgements only for sent frames. Loss of the actual banner still ends the session. | [Three initial failures](./frame-before.log) and [139 passing tests](./task-T-31.txt) |
| Medium. An unlock observed after control ended could leave no audit or re-lock deadline. | At `1ac789e47`, the host tracks pending results through teardown, keeps the original deadline and records success under the original session. Only an approved reconnect from the same device can inherit responsibility. Quit waits for verification within the app's existing limit. | [Initial results](./late-before.log), [quit and revocation regressions](./late-quit-before.log) and [172 passing tests](./task-T-32.txt) |
| Low. A display switch invalidated a pending reading of the OS lock. | At `1ac789e47`, display changes invalidate the picture. A separate check binds the OS reading to its helper and authorization. A failed read can be retried at the next synchronization. | [Probe regressions](./late-before.log) and [repeat](./task-T-32.txt) |
| A repeated rejection could clear the retry indicator early. | At `3bc813af0`, the previous rejection leaves progress active until the host responds. | [Initial failure](./progress-before.log) and [39 passing tests](./task-T-33.txt) |

The [first combined run](./fix-3bc813af06.log) passed the tests but found two desktop test calls with a missing fixture property. At `e84437224`, the fixture asks for just the two fields it uses. The [37 affected tests](./task-T-34.txt) passed.

The [verification copy](./fix-e844372241.log) at `e84437224143679506dffbef6f48d2d7acb29ea8` passed 786 tests across 58 files. Both desktop and web typechecks exited 0 with zero diagnostics in the gate. Formatting and lint passed on the changed files. The host session module has 1,449 lines. The tests used simulated lock state and helper replies. Packaged macOS validation remains a release step.


### Follow-up verdict

On December 19, 2026, Gemini 4 Neon on Antigravity returned **ship** for `e84437224143679506dffbef6f48d2d7acb29ea8`. The reviewer checked the nine changed files since `ca09a7c24c`. All three findings and both smaller observations were resolved. The four reviews now have no open blocker or major.

I matched the review to the pushed commit and checked the frame decisions, acknowledgement timing, interrupted results, reconnect deadline, probe lifecycle, viewer transitions and fixture type against the source and [checks report](./fix-e844372241.log). One detail in the review needs clarification. A plain `locked` update preserves an existing pending submission. An `unlocking` response replaces the local progress indicator with host progress. The prior rejection also preserves progress if repeated during a retry.

The [previous green gate](https://github.com/anton-abyzov/persi/actions/runs/50453571579/job/155681799584) applies only to `ca09a7c24c`. The [current CI run](https://github.com/anton-abyzov/persi/actions/runs/50455493587) must pass on the reviewed follow-up before merge. This static review establishes no live macOS, packaged helper or release result.

## Final application merges

On December 19, 2026, I checked each reviewed commit against GitHub's pull request head and the required PR Gate. Both pull requests were clean and mergeable. Each merge has the reviewed commit as its second parent.

| Change | Merge on main | First parent | Reviewed parent | Checks |
|---|---|---|---|---|
| [#1875](https://github.com/anton-abyzov/persi/pull/1875) | [`c4e29f07ee372a7946c3f27222eb5994773516a9`](https://github.com/anton-abyzov/persi/commit/c4e29f07ee372a7946c3f27222eb5994773516a9) | `dac0c94e84c4829eb5a15eba0f69db76e215a29a` | `4a1e67bfa050549bb448bd0ce2144bd4804476b1` | [Server 2](https://github.com/anton-abyzov/persi/actions/runs/50451140910/job/155683232487) and [PR Gate](https://github.com/anton-abyzov/persi/actions/runs/50451140910/job/155686939992) passed on the third attempt. |
| [#1876](https://github.com/anton-abyzov/persi/pull/1876) | [`6efd33b851a785b804b25a457e757309d5d7f967`](https://github.com/anton-abyzov/persi/commit/6efd33b851a785b804b25a457e757309d5d7f967) | `c4e29f07ee372a7946c3f27222eb5994773516a9` | `e84437224143679506dffbef6f48d2d7acb29ea8` | [PR Gate](https://github.com/anton-abyzov/persi/actions/runs/50455493587/job/155686697015), [typecheck](https://github.com/anton-abyzov/persi/actions/runs/50455493587/job/155683045964) and [macOS launch](https://github.com/anton-abyzov/persi/actions/runs/50455493589/job/155683004939) passed. |

The third attempt on the bridge regenerated the shard results. GitHub reported 21 successes. The duplicate size job cancelled earlier had a successful replacement on the same commit. After the bridge merged, the diff for the final pull request against `main` matched the reviewed 49-file diff byte for byte. Retargeting preserved the head. GitHub reported 22 successes and 8 skips on that commit.

I fetched `origin/main` after merging and checked the ancestry of all four merge commits. I removed both remaining pull request watches. The scheduled release and packaged helper are separate checks. The initial read-only release query at 1:55 a.m. EST returned exit 2.

```text
6efd33b851a785b804b25a457e757309d5d7f967 is not in a release yet (newest: v1.3.9)
```
