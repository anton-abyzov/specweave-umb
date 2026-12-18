<!-- specweave review: reviewer=gpt-6.2-sol model=gpt-6.2-sol family=openai author=claude depth=standard repo=../../../.specwithcode/m4/worktrees/specwithcode/android-thread-controls base=7672c1374c1d5d9081a820e0ced23fbcdfdadcf9 head=e3f69c42fc82bba7531fbcdcfe04df6ffdb5836d at=2026-11-29T03:59:43.953Z -->
# Review: 1561 Android thread controls, round 8
Verdict: ship

Reviewed the Android delta from `7672c1374c1d5d9081a820e0ced23fbcdfdadcf9` through squash commit `e3f69c42fc82bba7531fbcdcfe04df6ffdb5836d` for PR #1073. All Android files match the PR head `989d0734098fb1c0b36ee5dfc1e54d1d9df5cf9c`.

## [low] apps/android/app/src/main/kotlin/com/specwithcode/android/ui/chat/ThreadSheets.kt:285 Forget can stay visible after the journal entry is gone

Open a handoff the phone holds in doubt and confirm Forget. If the local clear succeeds but the source status RPC then fails, the sheet reports the status error and still offers Forget. The success path at lines 281–284 clears the uncertainty and saved continuation in the sheet but leaves `heldByPhone` true until `show` receives a successful read. The engine throws the read error once the journal entry is gone (`apps/android/sync/src/main/kotlin/com/specwithcode/sync/LiveThreadControls.kt:154`), so the error block at line 263 renders the stale button. Clear `heldByPhone` after the local clear succeeds. Verified by tracing the success-then-error branch in the squash source. The source still guards the thread.

## Verification

- `git diff --check 7672c1374 e3f69c42 -- apps/android` passed. The existing increment verification report shows 9/9 acceptance criteria and 6/6 tasks.
- In a scratch export of the squash commit, 106 focused unit tests passed across LiveEngineTest, ModelDraftTest, ComposerInputTest, ThreadControlsTest and DictationTest. `:app:assembleDebug` passed. Log: `/Users/antonabyzov/.specwithcode/m4/scratch/pr1073-r8.DG5I69/gradle.log`.
- The merged send passes the picked model and images through the same engine call. Upload tickets become attachments on the command alongside the selection. The failure handler restores text, photos and the model draft in one local update. The focused tests exercise the photo and model paths separately. The combined payload and restore path were checked in source.
- The manual Forget no longer registers a failed clear for retry. The machine-removal test waits for cache and model publication separately. Live handoff and connected-device checks were outside this run.
