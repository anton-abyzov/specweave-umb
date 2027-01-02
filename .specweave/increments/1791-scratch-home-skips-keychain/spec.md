# Scratch servers with a redirected HOME never call the macOS Keychain

## Problem

On December 11, 2026 Anton saw the macOS dialog "Keychain Not Found. A keychain cannot be found to store `/var/folders/.../T/studio-slack-soJGzQ/data:slack-user-token`" several times on M5. Its second button is "Reset To Defaults".

The Slack worker (increment 1769) ran `scripts/studio-slack/verify.mjs` four times. The script starts a built server with `HOME` set to a temporary folder. That server is not under Vitest, so it builds the real Keychain store and runs `/usr/bin/security -i add-generic-password`. `security` looks for keychains under `$HOME/Library/Keychains`, finds none (`HOME=<empty dir> security default-keychain` exits 1: "A default keychain could not be found") and macOS raises the dialog.

The same path exists on `main` for the Google OAuth store, the Hetzner token and the voice OpenAI key: each is guarded only by `process.env.VITEST` or the platform.

## Scope

In: one shared check that the login Keychain is reachable, used by `makeKeychainToken` and `makeGoogleKeychainStore`; tests. Out: the unmerged Slack branch (its owner applies the same helper in `keychainSecrets.ts` after rebasing); changing where real users' secrets live.

## Acceptance Criteria

- [x] AC-01: With `HOME` pointing at a folder that has no `Library/Keychains`, `makeKeychainToken` and `makeGoogleKeychainStore` return an unavailable store on macOS and never spawn `security`; secrets go to the server's file store.
- [x] AC-02: With a normal home folder on macOS the stores behave as before; off macOS they stay unavailable.

## Approach

`apps/server/src/auth/loginKeychain.ts` exports `loginKeychainReachable({ platform, home, exists })`: true only on macOS when `<home>/Library/Keychains` exists (`home` defaults to `os.homedir()`, which follows `HOME`). Both store constructors add it to their existing "unavailable" condition. The pipe test mocks the helper because the Linux CI host has no such folder.

Rejected: comparing `HOME` with the account's home from the password database (a relocated or symlinked home would lose its stored secrets); a `STUDIO_DISABLE_KEYCHAIN` flag (every scratch script would have to remember it).

Risk: a Mac user without `~/Library/Keychains` falls back to the file store. macOS creates that folder with the login keychain, so this only happens where `security` would fail anyway.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 folder check on `$HOME/Library/Keychains` instead of an opt-out flag (reversible)
### Open
- none

## Tasks

### T-01 Shared reachability check and guards
- AC: AC-01, AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/auth/loginKeychain.ts, repositories/anton-abyzov/specwithcode/apps/server/src/auth/loginKeychain.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/keychainToken.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cloudEnvironments/keychainToken.pipe.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/integrations/google/googleKeychainStore.ts] | Test: cd apps/server && pnpm exec vp test run src/auth/loginKeychain.test.ts src/cloudEnvironments/keychainToken.test.ts src/cloudEnvironments/keychainToken.pipe.test.ts src/integrations/google
