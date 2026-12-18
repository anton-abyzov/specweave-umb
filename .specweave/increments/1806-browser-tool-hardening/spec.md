# Browser tool hardening

## Problem

A December 11, 2026 review of the app's browser tools listed four places where a guard that already exists does not cover every tool or address it should. The app is `repositories/anton-abyzov/specwithcode`, read at `origin/main` `624247344`.

1. The preview browser accepts any http or https address. It should keep opening local and LAN dev servers and refuse addresses that are never a preview target.
2. The credential-store path guard (`apps/server/src/provider/AgentProtectedPaths.ts`) covers `preview_upload` and not `chrome_upload`.
3. Thread permission modes: confirm that no MCP path gives a thread a broader mode than its caller.
4. The cloud-console delete confirmation (increment 1679) covers `chrome_click` and not `chrome_press` or `chrome_evaluate`.

## Scope

In: the four items above, with tests. Item 3 is an audit; it changes code only if a thread can end up with a broader mode than its caller.

Out: a general check of links, downloads and payments (not decided). Any change to how workers inherit the caller's mode.

## Acceptance Criteria

- [x] AC-01: The preview browser refuses link-local and cloud instance-metadata addresses for every request a page makes, including after a redirect, for a name that resolves to one, and for alternative spellings of the address. `localhost`, loopback, private LAN, carrier-grade NAT (Tailscale) and `.local` previews work as before. Tests run through the real headless browser.
- [x] AC-02: `chrome_upload` refuses a path that is, links to, or contains an entry of the protected-path list, with symlinks resolved, and reads the file it checked. Tests cover a direct path, a symlink and a folder.
- [x] AC-03: Every MCP path that creates a thread or sets its mode is listed with the rule that caps it. A path that can exceed the caller's mode is fixed with a test; otherwise the list records the behaviour as by design.
- [x] AC-04: `chrome_press` and `chrome_evaluate` hold an action that the click guard would hold, show the same person-only card, and run after the person allows it, on this machine and through another machine's Chrome. The limit of what a script check can see is written in the code comment.
- [x] AC-05: Reviewed on the project's Review track, required Checks green, merged to `main`.

## Approach

Each guard is extended where it already runs, with new logic in new modules (`ServerBrowser.ts` is over the 1,500-line rule already). The preview check runs when a connection is made, not on the address text, so redirects and name resolution are covered. Details are settled per task after reading the code.

## Decisions

### Asked
- none
### Defaulted (change any before sw-do)
- D-01 Preview keeps every address except link-local and instance-metadata ones → people preview local and LAN servers (reversible).
- D-02 Thread mode inheritance is left as it is → the coordinator and its workers rely on it.
### Open
- none

## Tasks

### T-01 Preview browser address check
- AC: AC-01 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/preview/, repositories/anton-abyzov/specwithcode/packages/shared/src/] | Test: [pnpm --filter @specweave-studio/server test -- src/preview]

### T-02 Upload path guard for chrome_upload
- AC: AC-02 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/, repositories/anton-abyzov/specwithcode/apps/server/src/provider/AgentProtectedPaths.ts] | Test: [pnpm --filter @specweave-studio/server test -- src/browserExtension]

### T-03 Thread mode audit
- AC: AC-03 | Files: [.specweave/increments/1806-browser-tool-hardening/reports/] | Test: [test -f .specweave/increments/1806-browser-tool-hardening/reports/thread-mode-audit.md]

### T-04 Confirmation for chrome_press and chrome_evaluate
- AC: AC-04 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/browserExtension/, repositories/anton-abyzov/specwithcode/apps/server/src/mcp/toolkits/chrome/, repositories/anton-abyzov/specwithcode/packages/shared/src/] | Test: [pnpm --filter @specweave-studio/server test -- src/browserExtension src/mcp/toolkits/chrome]

### T-05 Review and merge
- AC: AC-05 | Files: [.specweave/increments/1806-browser-tool-hardening/reports/] | Test: [gh pr view --repo anton-abyzov/specwithcode --json state]
