<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=../../../.specwithcode/worktrees/specweave-umb/specweave-studio-8e85a561/repositories/anton-abyzov/specwithcode base=8b679abc8a347cd9eb9ee13e185d4f059b509522 head=5211f3e8f7e33dc21286b52c873895d648356587 at=2026-12-12T13:09:41.656Z -->
# Review: 1744-test-suite-signal-cleanup (Round 3: afe061590..5211f3e8f)
Verdict: ship · risk: low · 2 files · 0 findings (0 critical, 0 high, 0 medium)
Reviewer context: new session (Gemini 4 Neon on Antigravity; independent model family reviewing GPT-6.3-Astra)

- Reviewed repository: `/Users/anton/.specwithcode/worktrees/specweave-umb/specweave-studio-8e85a561/repositories/anton-abyzov/specwithcode`
- Reviewed commit: `5211f3e8f7e33dc21286b52c873895d648356587` against prior reviewed commit `afe061590f2e9830dc0f7668696357c6730dd12f` (verified direct parent)
- Scope: `git diff afe061590f2e9830dc0f7668696357c6730dd12f..5211f3e8f7e33dc21286b52c873895d648356587` (+14 lines across 2 test files)
- Date: December 12, 2026

## Delta verification (`afe061590..5211f3e8f`)

1. **Upload `Content-Type` header guard (`apps/web/src/lib/attachmentUploadQueue.test.ts:457`):**
   Closes Round 2 medium follow-up on `apps/web/src/lib/attachmentUploadQueue.ts:161`. Asserts `TestXmlHttpRequest.requests[0]?.headers.get("Content-Type")` equals `file.mimeType` (`"application/pdf"`), matching the `createUploadUrl` claim (`attachmentUploadQueue.test.ts:442-455`). Verified against `attachmentUploadQueue.ts:161,247-249,291,305-308` and `TestXmlHttpRequest.setRequestHeader` (`attachmentUploadQueue.test.ts:82,101-103`): `headers` is populated only by explicit `xhr.setRequestHeader`, so removing or altering the header call fails this test.

2. **Grant lookup failure guard (`apps/web/src/components/settings/AccessGrantsList.test.tsx:125-135`):**
   Closes Round 2 medium follow-up on `apps/web/src/components/settings/AccessGrantsList.tsx:82`. Mocks `commands.list` returning `{ _tag: "Failure", cause: Cause.fail(new AccessRequestError({ reason: "load_failed" })) }`, mounts `"app"`, and verifies `role="alert"` renders `"Could not load the apps allowed on this machine."` while `"No apps allowed"` is absent. Verified against `AccessGrantsList.tsx:27,29,74-88,104,111-116,153-157`.

3. **Remaining tracked pre-existing gap (non-blocking):**
   Round 2's third medium follow-up (`PendingAccessRequestPanel` wiring in `apps/web/src/components/chat/AccessRequestCard.tsx:150-204` and `accessRequestFailureMessage`) predates the 1744 cuts and remains tracked in `/Users/anton/Projects/github/specweave-umb/.specweave/increments/1744-test-suite-signal-cleanup/reports/missing-coverage.md:13-14`, while `AccessRequestPrompt`'s `acceptBlockedOn` button-disabling stays guarded in `apps/web/src/components/chat/CardAnswerNote.test.tsx:243-292`.

## Verification

- Ran `pnpm --filter @specweave-studio/web exec vp test run --project unit src/components/settings/AccessGrantsList.test.tsx src/lib/attachmentUploadQueue.test.ts`: 2 test files passed, 28 tests passed in 4.33s.
- No sleeps, wall-clock deltas, per-test timeouts, retries, or unreasoned skips introduced.

Nits: none.
