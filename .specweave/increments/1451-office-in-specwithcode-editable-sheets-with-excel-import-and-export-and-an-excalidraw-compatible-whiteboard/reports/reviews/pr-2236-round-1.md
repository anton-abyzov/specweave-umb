# Review: PR #2236 Keep the keyboard in the sheet after menus and tab actions
Verdict: fix first · risk: medium · 5 files · 4 findings (1 high, 2 medium, 1 low)
Reviewer context: new session (gemini-4-neon on Antigravity; reviewed commit `8f3c1ea33a7de48e8d95607c9066f0d6dd95d637`, base `origin/main` `39846d98fc94a3507baddca2c0d859db0edbde24`)

## [high] apps/web/src/components/office/useSheetEditor.ts:167 `reclaimFocus` matches any open `[role="menu"]` on the page and closes it

`reclaimFocus` checks `active.closest('[role="menu"]')` across the whole document rather than scoping to the menu that closed. Every `MenuPopup` stays mounted for a 90 ms close transition (`apps/web/src/components/ui/menu.tsx:111`, 80 ms under `prefers-reduced-motion`, confirmed in `evidence/sheets-after.log` where `TIMELINE Meta fill menu` shows `menuitem/1 menuitem/1 grid/0`), while Base UI immediately sets `inert: true` on the closing positioner and backdrop (`MenuPositioner.js:238,253`) so pointer clicks elsewhere are unblocked right away.

Failure: pick an item in `Fill` (or close any sheet menu) and within the 90 ms fade-out open another menu, such as the adjacent `Borders` or `Number format` menu, a tab or row context menu, an app shell menu, or a menu in a second open `SheetView` (or have `KeptProjectPages` invoke `popups.unmountAll()` while another menu holds focus). The new menu opens and moves focus into its `[role="menu"]`. When the first menu finishes closing and calls `onOpenChangeComplete(false)` (`popupStoreUtils.js:221`), `reclaimFocus()` matches the newly opened menu via `active.closest('[role="menu"]')` and calls `focusGrid()`. Because Base UI's `MenuPopup` runs `FloatingFocusManager` with `modal: false` and `closeOnFocusOut: true` (`MenuPopup.js:119`, `FloatingFocusManager.js:280-291`) and the new menu's previously focused element was the closing menu item, `document.body`, or another sheet's grid, moving focus to `scrollRef.current` fires `REASONS.focusOut` and immediately closes the newly opened menu.

Fix: pass the closing menu's popup element (via ref on `MenuPopup`) into `onMenuClosed(popup)` and check `popup?.contains(active)` in `reclaimFocus(popup)` instead of `active.closest('[role="menu"]')`. Also ignore closes triggered by `KeptProjectPages` page-hide (`imperative-action` reason in `onOpenChange`) so a hiding page never calls `focusGrid()`.

## [medium] apps/web/src/components/office/SheetTabs.tsx:72-73 `closedByKey` stays `true` after `Enter` on a refused tab name

In `SheetTabs.tsx:72-73`, `closedByKey.current` is set to `true` before `finish(true)` checks `props.onRename(renaming.index, renaming.name)`. When the name is refused (empty or duplicate, returning a non-null problem string), `finish(true)` sets `problem` and returns early at lines 46-49 while leaving `renaming` open and `closedByKey.current` set to `true`.

Failure: type a duplicate tab name such as `Summary`, press `Enter` (refused; `closedByKey.current` stays `true`), then fix the name without another `keydown` (for example via context-menu Paste/Cut/Undo, or after a live peer removes or renames the conflicting tab) and click into another input such as the chat box or formula bar. `onBlur` calls `finish(true)`, which now succeeds and sets `renaming` to `null`. `useLayoutEffect` at lines 37-41 sees `renaming === null && closedByKey.current === true` and calls `onRenameClosed()` (`editor.focusGrid()`), stealing focus away from the field the user clicked.

Fix: pass `byKey: boolean` into `finish(save: boolean, byKey: boolean)` and assign `closedByKey.current = byKey` only after the `if (result !== null) return;` check, right before `setRenaming(null)`.

## [medium] apps/web/src/components/office/SheetFormatBar.tsx:204,227,249 keyboard-only `Escape` from format bar menus ejects focus from the toolbar

`SheetFormatBar` passes `onOpenChangeComplete={closed}` to all three toolbar `<Menu>` roots without distinguishing mouse clicks (where `onMouseDown={keepFocus}` keeps focus on the grid) from keyboard-opened menus dismissed with `Escape`.

Failure: a keyboard-only user tabs to `Fill colour`, `Borders`, or `Number format`, opens it with `Enter` or `Space`, and presses `Escape` to cancel and keep tabbing along the toolbar. Base UI calls `onOpenChangeComplete(false)` inside `forceUnmount()` before `FloatingFocusManager` unmounts (`popupStoreUtils.js:221`), while `document.activeElement` is still inside `[role="menu"]`. `reclaimFocus()` moves focus to `scrollRef.current`, which causes both `FloatingFocusManager` (`FloatingFocusManager.js:462`) and `EscapeFocusReturn` (`apps/web/src/components/ui/menu.tsx:64-69`) to skip returning focus to the trigger button. The user loses their toolbar position and is ejected to the grid.

Fix: track whether the menu opened via keyboard (or whether the trigger held focus on open) and the `onOpenChange` close reason; on `escape-key` from a keyboard-opened toolbar menu, let Base UI return focus to the trigger instead of calling `onMenuClosed()`.

## [low] apps/web/src/components/office/sheetFocus.test.tsx:94-98 row-menu test passes without this fix, and negative focus cases are untested

`"returns to the sheet after the row menu"` (`sheetFocus.test.tsx:94-98`) exercises `SheetContextMenu`, which is untouched by commit `8f3c1ea33a` and already passed before the fix (confirmed in `evidence/sheets-before.log`: `ok Control keys after row menu`). The other 5 tests in `sheetFocus.test.tsx` do fail without the fix (in jsdom, `fill`/`borders`/`number` return focus to the trigger button, tab add stays on `[data-sheet-tab-add]`, and tab delete and rename fall to `document.body`). However, `sheetFocus.test.tsx` has no negative tests verifying that focus is not stolen from another input or a newly opened menu, no test for `Enter` on a refused tab name, and no `onSave` spy asserting `Escape` does not save and `Enter` does not double-save on blur.

## Checks verified

- Targeted test run: `node ../../node_modules/vite-plus/bin/vp test run src/components/office/sheetFocus.test.tsx` passed (6/6 tests).
- Verified `Escape` in the tab rename field does not save the dropped name and `Enter` does not double-save on blur: `finish` unmounts the `<input>` before `useLayoutEffect` calls `focusGrid()`, avoiding a synchronous `blur`.
- Verified read-only sheets (`!canSave` / `!editable`) hide `SheetFormatBar` and tab add/rename/context actions without errors.
- Verified sheet unmount aborts Base UI's `useOpenChangeComplete` `AbortController` and `reclaimFocus()` guards `scrollRef.current?.ownerDocument`.
- Verified `SheetFormatBar.tsx` non-whitespace diff contains only `onMenuClosed`, `closed`, and `onOpenChangeComplete={closed}` on the three menus.

Nits: `useSheetEditor.ts:155` recreates `focusGrid` every render, so `SheetTabs.tsx:37-41` re-runs its `useLayoutEffect` on every parent render (currently guarded by `!closedByKey.current`).
