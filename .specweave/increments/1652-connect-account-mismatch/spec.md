# A machine linked to one Connect account is never relinked or relabelled by another account's sign-in

## Problem

The window's Clerk session and the machine's Connect link are separate. The link lives on the server as `CLOUD_LINKED_USER_ID`. When the owner signs out of account A on a linked Mac and signs in as account B (planned on M5, December 4, 2026), three things go wrong. Gemini 4 Neon confirmed each one in the code:

1. **Silent relink.** `makeCloudLinkProof` (`apps/server/src/cloud/CloudLink.ts`) signs a proof for any relay challenge, whatever account it was issued to. The client asks the relay to link first and applies the config second. The relay's `revokeOtherAccounts` then moves the machine key from A to B, so A's phone loses the Mac and B gets A's notifications. The local `applyCloudRelayConfig` refuses with `CloudLinkAccountMismatchError`, but only after the relay has already moved the link.
2. **Wrong-account unlink.** Turning Connect off as B unlinks the machine locally first. The relay `DELETE` is then sent with B's token, which does not own the link, so A's relay record is orphaned.
3. **Wrong label.** Settings > Machines shows "Connect: linked as <B's email>" for a machine linked to A.

Projects are machine-scoped and stay visible whatever account is signed in. That is intended and stays as it is (decision recorded in the 1641 thread).

## Scope

In:
- A server refusal of a link proof for another account.
- A client refusal to link or unlink while the window's account is not the machine's linked account.
- An honest label in Settings > Machines.

Out (follow-ups):
- The account menu, the onboarding dialog and Percy texts.
- Dropping non-Connect saved machines on an account switch.
- `forgetLink` session revocation.

## Acceptance Criteria

- [ ] AC-01: With `CLOUD_LINKED_USER_ID` set to A, a link proof requested for a challenge issued to B, or for a challenge whose user cannot be read, fails with `CloudLinkAccountMismatchError` and signs nothing. A challenge for A, or any challenge on an unlinked machine, still gets a proof.
- [ ] AC-02: With the machine linked to A and the window signed in as B, turning Connect on or off (or changing its mode) makes no link, unlink or relay call. The error then reads "This machine is linked to another SpecWithCode Connect account. Sign in with that account to change it."
- [ ] AC-03: Settings > Machines shows "Connect: linked to another account" for a machine linked to an account other than the window's. It never shows the window's email for that machine and asks for no phone step for it. The text is translated in all eight languages.

## Approach

1. `CloudLink.ts`:
   - `makeCloudLinkProof` reads the challenge's user with `challengeUserId`.
   - When the machine is linked and that user is unknown or different, it fails with `CloudLinkAccountMismatchError` before signing.
   - The proof call sites' error unions and the HTTP error mapping gain the mismatch error.
2. `useCloudLinkController.ts`:
   - Before any link or unlink, compare the cached link state's `cloudUserId` with Clerk's `userId`.
   - A mismatch reports the error and returns `false`.
3. `machineNextStep.logic.ts`:
   - `machineConnect` takes the window's user id and the link's `cloudUserId`.
   - An "on" link for another account becomes `{ kind: "on", account: null, otherAccount: true }`.
   - `connectFact` and `machineNextStep` read it.
   - `MachineSummary.tsx` passes the ids, and the phrases go in all eight languages.

Rejected: per-email project isolation. Projects are files on this machine, and hiding them per account would strand work.

Risk: an older relay whose challenge carries no `sub` would now be refused on a linked machine. Production challenges carry `sub` (`challengeUserId` is already used for the hardware identity).

## Decisions

### Asked
- D-01: fix the mismatch now, in a new increment → "Fix now, new increment" (owner, December 4, 2026).
### Defaulted (change any before sw-do)
- D-02: switching accounts on a linked machine means signing in as the linked account and turning Connect off first, as the server's existing error message already says. There is no forced-unlink button in this increment (reversible).
### Open
- none

## Tasks

### T-01 Refuse a link proof for another account
- AC: AC-01 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/cloud/CloudLink.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloud/CloudLink.lifecycle.test.ts | Test: `node node_modules/vite-plus/bin/vp test run apps/server/src/cloud/CloudLink.lifecycle.test.ts`

### T-02 Refuse link and unlink from a window signed in to another account
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/cloud/useCloudLinkController.ts, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/cloudLinkAccount.ts, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/cloudLinkAccount.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/cloud/useCloudLinkController.test.tsx | Test: `node node_modules/vite-plus/bin/vp test run apps/web/src/cloud/cloudLinkAccount.test.ts apps/web/src/cloud/useCloudLinkController.test.tsx`

### T-03 Say when the machine is linked to another account
- AC: AC-03 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineNextStep.logic.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/machineNextStep.logic.test.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/settings/MachineSummary.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/*.ts | Test: `node node_modules/vite-plus/bin/vp test run apps/web/src/components/settings/machineNextStep.logic.test.ts`
