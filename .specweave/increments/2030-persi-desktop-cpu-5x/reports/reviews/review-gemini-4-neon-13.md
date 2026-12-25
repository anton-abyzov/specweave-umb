<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=55683de0aa0200b4f44556768d065f175d5f38b6 head=25f0a85cd3bfa03682bbd16337269452bed0003b at=2026-12-25T04:59:36.161Z -->
# Review: 2030-persi-desktop-cpu-5x PR #2037 (Round 3)
Verdict: fix first · risk: high · 2 files · 2 findings (0 critical, 1 high, 0 medium, 1 low)
Reviewer context: new session (gemini-4-neon on Antigravity reviewing Claude Opus 5.6, commit `25f0a85cd3bfa03682bbd16337269452bed0003b`, diff from round 2 `d033082249ed64d35d8a6c6df1e88b92c29851e6`)

## [high] apps/web/vite/scopeFreeCallbacks.ts:122-128 `listVariables` still traverses read-only value subtrees inside assignment targets, crashing the build via `checkUses` whenever a moved callback sits inside a target

Switching `target.traverse` in `listVariables` (`apps/web/vite/scopeFreeCallbacks.ts:122-128`) from `Identifier` to `ReferencedIdentifier` stops visiting non-computed property keys and member property names, so it resolves the round 2 shadowing bug. However, it still traverses every read-only value expression inside a `Pattern` or TypeScript assignment/update target, including default value expressions (`AssignmentPattern.right`), computed object pattern keys (`ObjectProperty.key`), computed member indices inside array patterns or TypeScript-wrapped targets, and nested functions inside any of those positions.

Contrary to the reasoning that counting read-only variables inside a target can only keep a callback in place, it crashes the build in `checkUses` in both directions whenever a callback inside `target` moves to module level.

Exact sequence that makes it fail:

1. A component contains a moved callback (for example a `useCallback` or `useMemo` factory with no render-scoped captures) inside an assignment, update, or `for-of` target. Examples include a Rules-of-Hooks-valid computed key `({ [keyOf(useCallback(() => "k", []))]: a } = { k: "found" })`, a TypeScript-asserted element target `arr[idxOf(useCallback(() => 0, []))]! = "val"`, an update expression `arr[idxOf(useCallback(() => 0, []))]!++`, or a destructuring assignment default `({ a = useCallback(() => "def", []) } = {})` / `({ a = useCallback(() => mod, []) } = {})`.
2. During the first `listVariables(program)` pass (`apps/web/vite/scopeFreeCallbacks.ts:43`), `target.traverse({ ReferencedIdentifier })` walks into the callback body inside `target`. If the callback references a module-level binding `mod`, `listVariables` calls `program.scope.bindings.mod.reassign(path)`, adding a bogus `constantViolation`. `usesOfModuleNames(program)` (`apps/web/vite/scopeFreeCallbacks.ts:47,261-262`) then records `expected.get("mod") = 2` (1 reference plus 1 bogus constant violation).
3. `planMoves` (`apps/web/vite/scopeFreeCallbacks.ts:44,173-203`) sees no render-scoped captures for the callback and approves the move.
4. `scopeFreeCallbacks` replaces the callback inside `target` with `_cb()`, sets `uses.set("_cb", 1)` (`apps/web/vite/scopeFreeCallbacks.ts:50-52`), and appends `function _cb() { return () => ...; }` at module level (`apps/web/vite/scopeFreeCallbacks.ts:55`).
5. During the second `listVariables(program)` pass (`apps/web/vite/scopeFreeCallbacks.ts:56`), `target.traverse({ ReferencedIdentifier })` visits the newly inserted `_cb` callee inside `target` and calls `program.scope.bindings._cb.reassign(path)`. Meanwhile, any module-level binding `mod` that moved into `_cb` is no longer inside `target`, so it loses its bogus `constantViolation`.
6. `checkUses(program, uses)` (`apps/web/vite/scopeFreeCallbacks.ts:57,271-279`) compares the module counts: `"_cb"` now has `2` uses (`1` reference plus `1` constant violation) against expected `1`, and `"mod"` (when present) now has `1` use against expected `2`. Either mismatch aborts the build with `Error: apps/web/vite/scopeFreeCallbacks.ts moved a callback to module level that lost its variable "<name>".`

Proof by test (executed through Vite + `@rolldown/plugin-babel` + `scopeFreeCallbacksPreset()` in `/tmp/review-2037-r3/attack_r3.mjs` and `/tmp/review-2037-r3/verify_details.mjs`):

- `E1` / `V1-4`: Rules-of-Hooks-valid computed key `({ [keyOf(useCallback(() => "k", []))]: a } = { k: "found" })` renders `<div>found:ok</div>` before the step and crashes the build after in both `as-written` and `compiled` modes with `apps/web/vite/scopeFreeCallbacks.ts moved a callback to module level that lost its variable "_cb".`
- `E2` / `V1-7` / `V1-8` / `V1-9`: Rules-of-Hooks-valid TypeScript-asserted targets `arr[idxOf(useCallback(() => 0, []))]! = "val"`, `(arr[idxOf(useCallback(() => 0, []))] as any) = "as-val"`, and `arr[idxOf(useCallback(() => 0, []))]!++` all render cleanly before the step and crash the build after in both `as-written` and `compiled` modes on `"_cb"`.
- `V1-1` / `V1-3` / `V1-6` / `V1-11`: `useCallback` or `useMemo` in `ObjectPattern`, `ArrayPattern`, or `ForOfStatement` defaults (`({ a = useCallback(() => "def", []) } = {})`) render cleanly before and crash after in both `as-written` and `compiled` modes on `"_cb"`.
- `V1-2`: `({ a = useCallback(() => mod, []) } = {})` with imported `mod` renders `<div>MOD_VAL:ok</div>` before and crashes after in both `as-written` and `compiled` modes with `apps/web/vite/scopeFreeCallbacks.ts moved a callback to module level that lost its variable "mod".` (proving a module name counted before the move and not after).

Smallest fix: replace `target.traverse({ ReferencedIdentifier: ... })` in `listVariables` (`apps/web/vite/scopeFreeCallbacks.ts:122-128`) with a small recursive helper that walks only the assigned lvalue positions of `target` (`ArrayPattern` non-null `elements`, `ObjectPattern` `ObjectProperty.value` and `RestElement`, `RestElement.argument`, `AssignmentPattern.left`, and unwrapping `isTypeScript()` and `isParenthesizedExpression()` via `expression`), calling `scope.getBinding(node.name)?.reassign(path)` only on `Identifier` targets reached under a TypeScript wrapper. That never descends into defaults, computed keys, member indices, type annotations, or callbacks inside the target.

## [low] apps/web/vite/scopeFreeCallbacks.test.ts:76-86 `NamedLikeProperty` only exercises `scopeFreeCallbacks` in `as-written` mode, not `compiled` mode

In `NamedLikeProperty` (`apps/web/vite/scopeFreeCallbacks.test.ts:76-86`), `pick` captures no render-scoped variables (`useCallback((from) => { ... }, [])`). When the React Compiler runs in `compiled` mode, it outlines `pick` to a module-level `function _temp(from)` and lowers `[box.kit] = [picked]` into `const [t0] = [picked]; box.kit = t0;` before `scopeFreeCallbacks` executes. As a result, `scopeFreeCallbacks` never moves `pick` in `compiled` mode.

Proof by test (executed in `/tmp/review-2037-r3/attack_r3_part3.mjs` and `/tmp/review-2037-r3/verify_details.mjs`):

- On commit `d033082249` (before the round 3 fix), the `scopeFreeCallbacks.test.ts` fixture fails in `as-written` mode with `apps/web/vite/scopeFreeCallbacks.ts moved a callback to module level that lost its variable "early".`, but passes in `compiled` mode.
- Inspecting the `compiled + step` bundle output confirms `NamedLikeProperty` contains `const pick = _temp;` with no `_cb` factory generated for `pick`.

Smallest fix: make `pick` capture a render prop (for example `({ early = "a", kit = "b", tag = "!" })` and returning `box.kit + tag` or passing `tag` into the destructured object) so the React Compiler keeps `pick` inside `NamedLikeProperty` and `scopeFreeCallbacks` moves it in both `as-written` and `compiled` modes.

## Checked and found clean

- Focused unit test: `node ../../node_modules/vite-plus/bin/vp test run vite/scopeFreeCallbacks.test.ts` in `apps/web` passes (4/4 tests across `as written` and `compiled`).
- Assignments through TypeScript wrappers in every valid target shape (tested in `/tmp/review-2037-r3/attack_r3_part2.mjs` across both `as-written` and `compiled` modes): direct `a! = "new"`, `(a as string) = "new"`, `(a satisfies string) = "new"`, `(<string>a) = "new"` (in `.ts`), `a!++`, `++a!`, `(<number>a)++` (in `.ts`), compound/logical assignments (`a! += "!"`, `(a as string) += "!"`, `(a satisfies any) ??= "new"`), nested patterns (`[[a!]]`, `({ x: { y: (a as string) } })`, `({ x: [(a satisfies string)] })`, `[<string>a]`), rest elements (`[...a!]`, `[...(a as string[])]`, `[...(a satisfies string[])]`, `({ ...a! })`, `({ ...(a as any) })`), defaults (`[a! = "def"]`, `[(a as string) = "def"]`, `({ x: a! = "def" })`, `({ x: (a satisfies string) = "def" })`), `for-of` and `for-in` loops (`for (a! of ...)`, `for ((a as string) of ...)`, `for ((a satisfies string) of ...)`, `for ((<string>a) of ...)`, `for (a! in ...)`, `for ([a!] of ...)`, `for ({ x: (a as string) } of ...)`, `for ([...a!] of ...)`, `for ([a! = "def"] of ...)`), and nested wrappers (`((a as string)!)`, `((a!) as string)`). All prevent stale reads.
- Round 2 shadowing patterns and additional TypeScript/JS target constructs when the callback is not inside the target (tested in `/tmp/review-2037-r3/attack_r3_part2.mjs`): non-computed object pattern keys, member property names in array patterns and computed keys, shorthand destructuring with object literal defaults, JSX attributes in defaults, labeled statements in defaults, `TSQualifiedName`, `TSFunctionType` parameters, `TSPropertySignature` keys, `TSMappedType` parameters, and generic type parameters in type assertions. All produce identical output before and after without crashing `checkUses`.

## Not checked

- Other files in PR #2037 outside `git diff d033082249..25f0a85cd3` (`RendererHeapProfile.ts`, `RendererHeapProfile.test.ts`, and `vite.config.ts`), which were reviewed in rounds 1 and 2 and unchanged in round 3.
- Full monorepo test suites, lint, and repository-wide TypeScript typecheck (excluded by review rules).
