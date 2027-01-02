# Sign in or sign up in one step and a first run that works on a brand-new machine

## Problem

On December 4, 2026 the owner set up a brand-new MacBook Air and signed in to SpecWithCode Connect with an email that had no Connect account yet. The Clerk modal showed a card-level banner "Account not found. Please sign up or try signing in to a different account." over an empty email field, with a separate "Don't have an account? Sign up" link. A new person stops there.

Two causes, both confirmed on December 4, 2026:

1. **The modal is sign-in only.** Every in-app sign-in calls `clerk.openSignIn(resolveClerkSignInProps(...))` (`apps/web/src/components/clerk/useStudioConnectAuthPrompt.tsx`, `apps/web/src/components/cloud/ConnectCliAuthSurface.tsx`). Clerk's UI turns the combined sign-in-or-up flow on only with `withSignUp` (`isCombinedFlow` in `@clerk/ui` 1.47.2 `contexts/components/SignIn.js:27`), which the app never passed. Reproduced headless on the production instance (`reports/clerk-modal/before-*`): a new email gets "Couldn't find your account." With `withSignUp: true` the modal reads "Continue to SpecWithCode" and the same new email moves to "Create your account" with the address filled in (`reports/clerk-modal/after-*`).
2. **The banner is a stale Google or Apple return.** The exact text is Clerk's localization of `external_account_not_found` (`ui-common` chunk of `@clerk/ui` 1.47.2), not of the email path (`form_identifier_not_found`, "Couldn't find your account.", from `POST /v1/client/sign_ins`). A Google or Apple identity with no account comes back from the browser as `__clerk_status=failed&__clerk_error_code=external_account_not_found` with the attempt `transferable`. clerk-js then creates the account (`_handleRedirectCallback`, `signUp.create({ transfer: true })`). The spec-weave.com return page (1453) titles that return "Sign-in did not finish". When the return never reaches the app (Chrome's "Open SpecWithCode?" prompt dismissed on a new machine, the tab closed, the 180 s wait over), the attempt stays on the client, and `SignInStart` shows its error as a banner the next time the modal opens (`SignInStart.js:368-391`). That is exactly the screenshot: the banner and an empty field. Inference: the Air's log is not reachable from this fleet, so which of these stopped the return is not known. Also, in the sign-in-only flow a transfer that needs more steps goes to `https://accounts.spec-weave.com/sign-up/continue`, outside the app (`buildSignInOAuthTransportCallbackParams`); the combined flow keeps it in the modal (`create/continue`).

## Scope

In: the combined flow everywhere the app opens Clerk; settling a stale attempt before the modal opens again; the return page's wording for a new account; the setup row's wording; a headless walk of the released app's first run on a scratch home.

Out: the new-project dialog (another worker owns it); Clerk instance settings, session lifetime (decision_connect_sign_in_lifetime keeps the free 7 days) and existing accounts, none of which change; iOS and Android, which use their own Clerk SDKs.

## Acceptance Criteria

- [ ] AC-01: Every in-app sign-in opens Clerk with `withSignUp: true`: the modal reads "Continue to SpecWithCode", a new email continues to "Create your account" in the same modal, and an existing email still signs in.
- [ ] AC-02: Opening sign-in again after a Google or Apple return that never reached the app does not show "Account not found". A transferable attempt this window started in the last 15 minutes is finished (the account is created and signed in); an older one, or any other failed attempt, is replaced by an empty one so the modal opens clean.
- [ ] AC-03: The return page says "Almost done. Return to SpecWithCode" for `external_account_not_found` and still forwards to `studio://app/` with the same query; other failures keep "Sign-in did not finish".
- [ ] AC-04: The setup's sign-in row tells a new person the same button creates the account, in all nine languages.
- [ ] AC-06: In the desktop app the sign-up step never leaves the modal: its "Already have an account? Sign in" link (to Clerk's hosted page, which the window hands to the system browser) is hidden.
- [ ] AC-05: A headless walk of the released app on a scratch home (offscreen Electron, explicit non-default `STUDIO_HOME`, auto-update off, never the live app or its database) goes from first launch through every setup stage to the main window; screenshots and results are in `reports/`.

## Approach

1. `authRedirect.ts`: `resolveClerkSignInProps` returns `withSignUp: true`; both callers use it.
2. `settleStaleSignIn.ts`, called by `useStudioConnectAuthPrompt` before `openSignIn`. It reloads the attempt first (a lost return leaves the copy in memory `unverified`). "Recent" is the existing sign-in-started note (15 minutes), read before a new note is written, and never for a renew. One open at a time in the window. The note is written after settling, or just before `setActive` for a finished sign-up. A failed reset ("stuck") leaves no note, so the next press never counts the old attempt as recent. The `/connect` CLI page settles with `recent: false`.
5. `desktopClerkAppearance` hides `footerAction__signUp` in the Electron shell. Rejected after review round 2: a relative `signInUrl` on the provider, which keeps that link in the modal but makes clerk-js send OAuth failures to `studio://app/sign-in`, reloading the window.
3. Return page in `repositories/anton-abyzov/specweave/docs-site/static/connect/return/index.html`, deployed by `deploy-docs.yml` on push to `develop`.
4. Setup row text plus the eight phrase catalogs.

Rejected: the app's own email form in front of Clerk (more code, same result); the hosted Account Portal (leaves the app and breaks the 1453 return path).

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Merge sign-in and sign-up → yes, with Clerk's own combined flow, no instance setting change. The trade-off: a typo in an email, or a different Google identity, now leads to "Create your account" instead of an error, so a person can end up with a second, empty account. The email is verified by a code before any account exists, and the account button shows the signed-in email, so this is visible and recoverable. It is the right trade for an optional, one-per-person account.
- D-02 Proof of a new email → stop at "Create your account" with an address nobody owns, so no account is created on the production instance.
- D-03 Finishing a stale transferable attempt → only one this window started in the last 15 minutes.

### Open
- none

## Proof limits

- The installed app's Clerk modal cannot be driven offscreen: Electron reports an offscreen window as type `offscreen`, and `@clerk/electron`'s `isMainFrameEvent` accepts only `window`, so its token cache refuses the renderer ("token-cache request did not originate from a window's main frame") and setup shows "Sign-in did not load". The owner's Air did load the modal, so this is a harness limit, not a product bug. The modal is proven instead on the production instance in headless Chromium with the same clerk-js 6.32.1 and `@clerk/ui` 1.47.2 (`reports/clerk-modal/`).
- The after-walk on the released 1.1.37 did not run. A copy of the release zip, checksum verified, run from a scratch folder stopped right after "bootstrap start" with no log written, most likely on a macOS Keychain access check for the app's safe-storage key (that copy is a new path), and was stopped. It was not retried, because a retry could put a system prompt on M5's screen. The installed app is still 1.1.33, and this check does not force its update. What the release does hold was checked in its `app.asar`: `withSignUp:!0` (2), the new setup row text (9, all languages) and `footerAction__signUp` (1). The before-walk (`reports/walk-1.1.33-before/`) proves the four setup stages on a fresh home, and this change does not touch them. The 1.1.37 copy did pass `scripts/desktop-e2e/installed-e2e.mjs` (bundled server run as Node on a throwaway home, headless Chromium, no Electron main process, so no Keychain read): server start, pairing, a project, a thread reply and a coordinator reply (`reports/installed-e2e-1.1.37/`). The scratch copy was then unregistered from LaunchServices and deleted; `studio://` still opens `/Applications/SpecWithCode.app`.
- Not run inside the Electron app on 1.1.37: the modal with `withSignUp`, `settleStaleSignIn`, a finished sign-up, Google, Apple and the link step after a new account. On the create step, the hidden footer leaves an existing email typed there with Clerk's "taken" error, and the modal's close button as the way back.
- A completed sign-up (verification code to a real inbox) and Google or Apple in a real browser are not run headless; they need the owner's one manual check on a new machine after the release.

## Tasks

### T-01 Combined sign-in-or-up and stale-attempt settling
- AC: AC-01, AC-02, AC-06 | Files: repositories/anton-abyzov/specwithcode/apps/web/src/components/clerk/clerkAppearance.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/clerk/ElectronManagedAuthShell.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/components/clerk/authRedirect.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/clerk/settleStaleSignIn.ts, repositories/anton-abyzov/specwithcode/apps/web/src/components/clerk/useStudioConnectAuthPrompt.tsx | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/components/clerk

### T-02 Headless first-run walk on a scratch home, before and after
- AC: AC-05 | Files: .specweave/increments/1641-sign-in-or-up-first/reports/ | Test: node ~/.specwithcode/m5/scratch/2026-12-04-first-run/walk.mjs --app /Applications/SpecWithCode.app/Contents/MacOS/SpecWithCode --out .specweave/increments/1641-sign-in-or-up-first/reports/walk

### T-03 Return page and setup wording
- AC: AC-03, AC-04 | Files: repositories/anton-abyzov/specweave/docs-site/static/connect/return/index.html, repositories/anton-abyzov/specwithcode/apps/web/src/components/onboarding/SignInFirstStep.tsx, repositories/anton-abyzov/specwithcode/apps/web/src/i18n/phrases/ | Test: cd repositories/anton-abyzov/specwithcode/apps/web && node ../../node_modules/vite-plus/bin/vp test run src/i18n src/components/onboarding/SignInFirstStep.test.tsx
