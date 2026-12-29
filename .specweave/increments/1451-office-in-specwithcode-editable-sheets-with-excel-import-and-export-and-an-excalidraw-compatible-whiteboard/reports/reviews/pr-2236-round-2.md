# Review (round 2): PR #2236 Keep the keyboard in the sheet after menus and tab actions
Verdict: ship · risk: low · 6 files · 1 finding (1 medium)
Reviewer context: new session (gemini-4-neon on Antigravity; reviewed commit `7494e089b6786cbc3b5ca234665ac83928b89a66`, base `origin/main` `39846d98fc94a3507baddca2c0d859db0edbde24`, prior round `8f3c1ea33a7de48e8d95607c9066f0d6dd95d637`)

## [medium] apps/web/src/components/office/useMenuFocusReturn.ts:13-22 `picked` survives into a later non-pick close on the controlled tab menu (`SheetTabs.tsx:121-128`)

`useMenuFocusReturn` clears `picked.current` in two places: `onOpenChange(true, ...)` (`useMenuFocusReturn.ts:15`) and `onOpenChangeComplete(false)` (`useMenuFocusReturn.ts:20`). For the three uncontrolled `<Menu>` instances in `SheetFormatBar.tsx`, Base UI always invokes `onOpenChange(true, ...)` when the menu reopens, so `picked.current` cannot leak across opens there.

However, `SheetTabs.tsx:121-128` renders a controlled `<Menu open={menu !== null}>` with no `<MenuTrigger>`, opened solely via `setMenu(...)` in `onContextMenu` (`SheetTabs.tsx:93-98`). Base UI syncs a controlled `open` prop via `store.useControlledProp('openProp', openProp)` (`@base-ui/react/esm/menu/root/MenuRoot.js:98`) and never calls `onOpenChange(true, ...)` on a controlled open. Furthermore, `onOpenChangeComplete(true)` (`MenuPopup.js:65`) hits `if (open || !picked.current) return;` (`useMenuFocusReturn.ts:19`) without clearing `picked.current`.

Failure: focus starts outside the grid (for example on a tab button or another input), the user right-clicks a tab and picks `Delete tab`, `Add tab` or `Rename` (`onOpenChange(false, { reason: "item-press" })` sets `picked.current = true` and starts the 90 ms fade-out in `apps/web/src/components/ui/menu.tsx:111`, while Base UI sets `inert: true` on the closing positioner/backdrop so clicks on the tab strip pass through immediately). If the user right-clicks a tab again within that 90 ms fade-out:

1. `setMenu(...)` flips controlled `open` from `false` back to `true`.
2. `useOpenChangeComplete` (`useOpenChangeComplete.js:23-27`) aborts its `AbortController`, so `onOpenChangeComplete(false)` never runs for the first close and never resets `picked.current`.
3. Neither `onOpenChange(true, ...)` nor `onOpenChangeComplete(true)` clears `picked.current`, so `picked.current` stays `true` for the reopened menu.
4. When the user dismisses that second menu with `Escape` (`escape-key`), clicks a non-focusable area outside (`outside-press`), or switches project pages (`imperative-action`), `onOpenChange(false, details)` leaves `picked.current === true`. When the close completes, `forceUnmount()` calls `onOpenChangeComplete(false)` synchronously before `FloatingFocusManager` unmounts (`popupStoreUtils.js:207`). Because `document.activeElement` is still inside `popup`, `reclaimFocus(popup)` calls `focusGrid()`, overriding `FloatingFocusManager` (`FloatingFocusManager.js:462`) and `EscapeFocusReturn` (`menu.tsx:64-69`) so focus is pulled into the grid instead of returning to the opener (or into a hiding page on `imperative-action`).

Note that the new hook unit test (`sheetFocus.test.tsx:205-208`) missed this because it manually fires `report(true, "trigger-press")` between the pick and the `escape-key` close, which occurs for uncontrolled menus in `SheetFormatBar.tsx` but never for the controlled `<Menu>` in `SheetTabs.tsx`.

Fix: accept an optional `open?: boolean` in `useMenuFocusReturn(onPicked, open)` and clear `picked.current = false` whenever `open` transitions to `true` (e.g. in a `useLayoutEffect`), or expose a `reset()` / `onOpen()` method and call it alongside `setMenu(...)` in `SheetTabs.tsx:97`. Add a `SheetTabs` test with `holdFade(popup)` that picks an item, right-clicks a tab before the fade resolves, presses `Escape`, and checks that focus returns to the prior element instead of the grid.

## Round 1 findings re-checked

1. **Fixed** (`[high]` `reclaimFocus` matching any open `[role="menu"]`): `useSheetEditor.ts:164-169` now takes `popup: HTMLElement | null` from each menu's `popupRef` (`MenuPopup` forwards `ref` in React 19 to `MenuPrimitive.Popup`) and checks `!active || active === page.body || popup?.contains(active)`. Verified against `sheetFocus.test.tsx:156-173` ("stays in a menu opened while the picked one fades out") and `evidence/sheets-after.log` (`ok Control borders menu still open (2 menus right after the click)`). Open menus closed by `KeptProjectPages` (`imperative-action`) no longer trigger `reclaimFocus` because `picked.current` stays `false` (except in the controlled-reopen race above or if a menu was already in its 90 ms post-pick fade-out when the page hides).
2. **Fixed** (`[medium]` `closedByKey` staying `true` after `Enter` on a refused tab name): `SheetTabs.tsx:45-58` now takes `byKey = false` and sets `closedByKey.current = byKey` only after `props.onRename` accepts the name (line 55). Verified by `sheetFocus.test.tsx:175-182`.
3. **Fixed** (`[medium]` `Esc` from keyboard-opened toolbar menu losing the toolbar button): `useMenuFocusReturn.ts:15-16` only marks `picked.current = true` for `reason === "item-press"`, so `escape-key` leaves Base UI's `FloatingFocusManager` and `EscapeFocusReturn` in charge. Verified by `sheetFocus.test.tsx:146-154` and `evidence/sheets-after.log` (`ok Control focus after Esc`, `ok Meta focus after Esc`).
4. **Fixed** (`[low]` missing negative tests and rename save assertions): `sheetFocus.test.tsx` now includes the three negative focus tests, `saves` assertions for `Escape` (0 saves) and `Enter` (1 save), and the direct double-close-report test for `useMenuFocusReturn`.

## Double close-report rule check

- Verified in Base UI `@base-ui/react/esm/menu/root/MenuRoot.js:185-194` and `floating-ui-react/hooks/useHoverFloatingInteraction.js:98`: after `item-press` flips `open` to `false`, `MenuRoot` re-enables `hoverEnabled`, so `mouseleave` during the fade-out emits a second `onOpenChange(false, { reason: "trigger-hover" })`.
- Keeping `picked.current = true` across non-`item-press` close reports preserves the pick through that second report and resets on `onOpenChangeComplete(false)` or `onOpenChange(true, ...)`.
- For the three uncontrolled menus in `SheetFormatBar.tsx`, `picked.current` cannot survive into a later close because any reopen goes through `MenuRoot`'s `setOpen(true, ...)` and calls `onOpenChange(true, ...)`. The only leak path is the controlled `<Menu>` in `SheetTabs.tsx` described in the finding above.

## Checks verified

- Targeted unit tests: `node ../../node_modules/vite-plus/bin/vp test run src/components/office/sheetFocus.test.tsx` from `apps/web` passed (10/10 tests in 3.59 s).
- Reviewed `evidence/sheets-after.log` (108 `ok` checks, 0 failures) and `apps/web/tests/office-sheets/extra.mjs`.
- Verified `git diff -w origin/main...HEAD -- apps/web/src/components/office/SheetFormatBar.tsx` contains only the `useMenuFocusReturn` wiring on the three menus and formatter line breaks.

Nits: `useSheetEditor.ts:155` recreates `focusGrid` each render (carried from round 1; guarded by `!closedByKey.current` in `SheetTabs.tsx:41`).
