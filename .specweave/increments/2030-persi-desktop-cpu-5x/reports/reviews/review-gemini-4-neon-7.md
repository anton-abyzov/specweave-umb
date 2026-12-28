<!-- specweave review: reviewer=gemini-4-neon model=gemini-4-neon family=google author=claude depth=standard repo=repositories/anton-abyzov/specwithcode base=55683de0aa0200b4f44556768d065f175d5f38b6 head=f7ad1e9e83945db4622c6ba426d9093b2f1497e8 at=2026-12-25T04:00:19.677Z -->
# Review: 2030-persi-desktop-cpu-5x PR #2037
Verdict: fix first · risk: high · 6 files · 8 findings (0 critical, 5 high, 1 medium, 2 low)
Reviewer context: new session (gemini-4-neon on Antigravity reviewing Claude Opus 5.6, commit `f7ad1e9e83945db4622c6ba426d9093b2f1497e8`, base `e250c67c70cebe8d076f659cfcae3a67e3d71b35`)

## [high] apps/web/vite/scopeFreeCallbacks.ts:123-128 TypeScript assertions inside destructuring and `for-of` assignment targets are missed, producing silent stale reads and dropped writes

`listVariables` only unwraps TypeScript assertions when the top-level `left`/`argument` node itself satisfies `target.isTypeScript()`. When a non-null assertion (`!`) or `as` assertion sits inside an `ObjectPattern`, `ArrayPattern`, `RestElement`, or `AssignmentPattern`, `target` is the pattern node, `target.isTypeScript()` returns `false`, and `listVariables` returns early. Because Babel's `scope.crawl()` does not record a `constantViolation` for identifiers wrapped in TypeScript assertions, `canMove` treats the variable as never reassigned and hoists callbacks reading or writing it to module-level factories.

Concrete inputs and observed wrong results (executed through `vite-plus` build + `@rolldown/plugin-babel` + `scopeFreeCallbacksPreset()` in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/agents/review-2037/attack.mjs` and `attack3.mjs`, reproducing in both `as-written` and `compiled` modes):

- Object destructuring in callback (`let a: number | undefined = 0; const set = useCallback(() => { ({ x: a! } = { x: 42 }); }, []); const get = useCallback(() => a, []);`): before `"42"`, after `"0"` (`set` mutates `_cb`'s parameter copy and `get` reads stale `0`).
- Array destructuring in callback (`[a!] = [42]`): before `"42"`, after `"0"`.
- Rest destructuring in callback (`[...a!] = [1, 2]`): before `"1,2"`, after `""`.
- `for-of` destructuring in callback (`for ([a!] of [[1], [9]]) {}`): before `"9"`, after `"0"`.
- `as`-assertion in destructuring (`({ x: (a as number) } = { x: 42 })`): before `"42"`, after `"0"`.
- Render-body destructuring after `useCallback` (`const get = useCallback(() => a, []); ({ x: a! } = { x: 99 });`): before `"99:1"`, after `"0:1"`.
- Loop destructuring (`for (const item of [{ v: "a" }, { v: "b" }]) { ({ v: last! } = item); reads.push(useCallback(() => last, [])); }`): before `"b,b"`, after `"a,b"`.

Smallest fix: in `listVariables`, recursively walk the assignment target (`ObjectPattern` property values, `ArrayPattern` elements, `RestElement.argument`, `AssignmentPattern.left`), unwrapping any `isTypeScript()` wrapper via `expression`, and call `path.scope.getBinding(id.node.name)?.reassign(path)` for every wrapped identifier found.

## [high] apps/web/vite/scopeFreeCallbacks.ts:157-161,249-274 callbacks inside `catch` destructuring parameter defaults drop `catch` bindings and silently bypass `checkUses`

In Babel's scope tracker, `CatchClause` registers its parameter bindings on `CatchClause.body`, not on `CatchClause.param`. Inside a default initializer of a destructured `catch` parameter, `scope.getBinding(name)` does not see the `catch` binding at all: Babel classifies the identifier as a global or binds it to a same-named module-level variable. `variablesFromAround` therefore emits a zero-argument factory `const _cb = () => () => a;`. Because Babel already counted `a` as a global (or module reference) before moving, `usesOfModuleNames` produces the same count before and after, so `checkUses` passes without error.

Concrete inputs and observed wrong results (executed in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/agents/review-2037/attack.mjs`, `attack3.mjs`, and `attack5.mjs`, reproducing in both `as-written` and `compiled` modes):

- `try { throw { a: 42 }; } catch ({ a, b = useCallback(() => a, []) }: any) { ... }`: before `"42:1"`, after `ReferenceError: a is not defined`.
- Same snippet with module-level `const a = "MODULE_A"` in the file (`throw { a: "CAUGHT_A" }`): before `"CAUGHT_A:1"`, after `"MODULE_A:1"` (silent wrong value, no build or runtime error).
- `try { throw {}; } catch ({ self = useCallback(() => self, []) }: any) { ... }`: before `"true:1"`, after `ReferenceError: self is not defined` (and in a browser, silently resolves to `window.self`).

Smallest fix: in `canMove`, return `false` when `fn` is inside a `CatchClause`'s `param` (for example, `fn.findParent((p) => p.node === render || (p.parentPath?.isCatchClause() && p.key === "param"))?.parentPath?.isCatchClause()`).

## [high] apps/web/vite/scopeFreeCallbacks.ts:187-189 Temporal Dead Zone crashes for callbacks inside parameter defaults and named `ClassExpression` headers

`canMove` sets `declaration = path.isVariableDeclarator() || path.isClassDeclaration() ? path.node : identifier` and allows the move whenever `finished.has(declaration)`. Two AST shapes exit `identifier` before the binding is initialized:

1. Function parameter `AssignmentPattern` defaults: Babel traverses `left` (exiting every binding `Identifier` and adding it to `finished`) before traversing `right`. Any callback inside `right` that captures a binding from `left` (either self-referencing or referencing a sibling in a destructured pattern) sees `finished.has(identifier) === true` and is rewritten to `_cb(binding)`, evaluating `binding` inside its TDZ.
2. Named `ClassExpression` `extends` clauses and computed property keys: `path.isClassDeclaration()` is `false` for `ClassExpression`, so `declaration` falls back to the class `id` (`identifier`), which exits before `superClass` and `body` are traversed.

Concrete inputs and observed wrong results (executed in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/agents/review-2037/attack.mjs`, `attack3.mjs`, and `attack4.mjs`, reproducing in both `as-written` and `compiled` modes):

- `export function Test({ self = useCallback(() => self, []) }: any = {})`: before `"true:1"`, after `ReferenceError: Cannot access 'self' before initialization`.
- `function inner([a, b]: any = [42, useCallback(() => a, [])])`: before `"42:1"`, after `ReferenceError: Cannot access 'a' before initialization`.
- `function inner({ a, b }: any = { a: 42, b: useCallback(() => a, []) })`: before `"42:1"`, after `ReferenceError: Cannot access 'a' before initialization`.
- `const C = class Box extends base(useCallback(() => Box, [])) { ... }`: before `"true"`, after `ReferenceError: Cannot access 'Box' before initialization`.
- `const C = class Box { [(saved = useCallback(() => Box, []), "k")] = 1; ... }`: before `"true"`, after `ReferenceError: Cannot access 'Box' before initialization`.

Smallest fix: include `path.isClassExpression()` alongside `path.isClassDeclaration()` when computing `declaration`, and for `kind === "param"` reject any move where `fn` is inside the `right` subtree of an `AssignmentPattern` whose `left` contains `identifier` (or conservatively bail out when `fn` is inside a parameter `AssignmentPattern` and `declaration` is not finished outside that `AssignmentPattern`).

## [high] apps/web/vite/scopeFreeCallbacks.ts:179,202-211 moving callbacks that reference private class fields (`#field`) fails the build with a parse error

`canMove` checks `namesThis(fn)` only for `ArrowFunctionExpression` and checks only `ThisExpression|Super`, `new.target`, `arguments`, and `this`. It does not check for `PrivateName` nodes. A callback inside a class method or class field initializer can access a private field on another instance (`other.#secret`) or test private-brand membership (`#secret in other`) without referencing `this`. Moving that function to module level places the private identifier outside its enclosing class body, which is a syntax error.

Concrete inputs and observed wrong results (executed in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/agents/review-2037/attack2.mjs` and `attack3.mjs`, reproducing in both `as-written` and `compiled` modes):

- Class method: `class Box { #secret = 42; make(other: Box) { const a = useCallback(() => other.#secret, [other]); const b = useCallback(() => #secret in other, [other]); ... } }`: before `"42:true"`, after build fails with `[PARSE_ERROR] Private identifier '#secret' is not allowed outside class bodies`.
- Class field initializer: `class Box { #x = 77; a = useCallback((other: Box) => other.#x, []); b = useCallback(() => 1, []); }`: before `"77:1"`, after build fails with `[PARSE_ERROR] Private identifier '#x' is not allowed outside class bodies`.

Smallest fix: in `canMove`, check both `ArrowFunctionExpression` and `FunctionExpression` for any `PrivateName` node (outside a nested class declared inside `fn`, or conservatively any `PrivateName`) and return `false`.

## [high] apps/web/vite/scopeFreeCallbacks.ts:235-245 non-hoisted `const _cb = ...` factories crash circular imports and imports placed after code that call a hoisted exported function

`declarationOf` emits factories as `const _cb = (...) => ...;`. In ES modules, `export function helper(...) {}` is hoisted and callable during module evaluation of a circular dependency or an `import` placed after code, before the exporting module's top-level statements run. Because `const _cb` is not hoisted (and Rolldown lowers it to uninitialized `var _cb` in bundles), calling the exported function during dependency evaluation fails when it invokes `_cb(...)`.

Concrete inputs and observed wrong results (executed in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/agents/review-2037/attack.mjs`, cases `B1` and `B3`, reproducing in both `as-written` and `compiled` modes):

- `fixture.tsx` imports `./dep.ts` (either at top of file or after `export function helper`) and exports `export function helper(x: number) { const a = useCallback(() => x + 1, [x]); const b = useCallback(() => x + 2, [x]); ... }`; `./dep.ts` imports and calls `helper(5)` during top-level module evaluation: before `"<span>13</span>"`, after `TypeError: _cb is not a function` (and `ReferenceError: Cannot access '_cb' before initialization` in unbundled ESM).

Smallest fix: emit hoisted `FunctionDeclaration` factories in `declarationOf` (`function _cb(show, project) { return (id) => show(project, id); }`), which are initialized at module instantiation time alongside `export function` while keeping identical per-call closure scope isolation.

## [medium] apps/web/vite/scopeFreeCallbacks.ts:162-168 type-only references (`typeof localVar` and local class annotations) are captured as runtime factory arguments

`variablesFromAround` traverses `ReferencedIdentifier`, which in Babel includes identifiers inside TypeScript type annotations (`TSTypeQuery` and `TSTypeReference`). Because `scopeFreeCallbacks` runs before Oxc strips TypeScript, type-only references to local variables or classes in uncompiled components (or components skipped by the React Compiler) are emitted as runtime arguments to `_cb(...)`, unnecessarily evaluating those expressions at callback creation time and blocking valid moves when the referenced declaration appears later.

Concrete inputs and observed results (executed in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/agents/review-2037/attack4.mjs`, cases `R4-5`, `R4-8`, `R4-9`, `R4-10`):

- `const bigLocal = { data: [1, 2, 3] }; const a = useCallback((v: typeof bigLocal) => v.data.length + x, [x]);` (as-written): emits `var _cb = (bigLocal, x) => (v) => v.data.length + x;` and `useCallback(_cb({ data: [1, 2, 3] }, x), [x])`.
- `const localFn = () => x; const a = useCallback((v: ReturnType<typeof localFn>) => v + 1, []);` (as-written): emits `var _cb = (localFn) => (v) => v + 1; useCallback(_cb(localFn), []);`.
- `class LocalClass { v = big; } const a = useCallback((u: LocalClass) => u.v.length + x, [x]);` (both as-written and compiled, since React Compiler skips local classes): emits `var _cb = (LocalClass, x) => (u) => u.v.length + x; useCallback(_cb(LocalClass, x), [x]);`.
- `const a = useCallback((v: typeof laterConst) => v + x, [x]); const laterConst = 42;`: refuses to move `a` solely because of the type annotation.

Smallest fix: in `variablesFromAround`, skip TypeScript type subtrees (add `TSType: (path) => path.skip()` in `fn.traverse`, or ignore `ReferencedIdentifier` when `path.findParent((p) => p.isTSType())`).

## [low] apps/web/vite/scopeFreeCallbacks.test.ts:18-87,148-174 `useMemo` moving and four `canMove`/`planMoves` safety guards have no test coverage

Mutation testing against the real fixture in `scopeFreeCallbacks.test.ts` (run in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/agents/review-2037/attack_mutations.mjs`) shows that while removing the plugin entirely (`rendersInMemory = 101`), renaming `"react/compiler-runtime"` (`rendersInMemory = 101`), or making `canMove` always return `true` (3 failures as-written, 4 compiled) are all caught, two large parts of the implementation are uncovered:

- Deleting `|| (hook === "useMemo" && made.has(fn.node))` (`scopeFreeCallbacks.ts:102`) leaves all 4 tests passing.
- Deleting all four guards simultaneously — `program.scope.hasGlobal("eval")` (`:136`), `namesThis` (`:179`), `scope.getFunctionParent()?.block !== render` (`:183`), and `scope.path.isSwitchStatement()` (`:185`) — leaves all 4 tests passing.

Smallest fix: add fixtures in `scopeFreeCallbacks.test.ts` covering `useMemo` returning callbacks (both correctness and memory retention), direct `eval`, arrow functions referencing `this`/`arguments`/`super`/`new.target`, callbacks referencing a variable from an outer enclosing function, and `switch` case declarations.

## [low] apps/desktop/src/telemetry/RendererHeapProfile.ts:339-344 `+Infinity` readings bypass the unknown-reading guard and reset `belowStopSinceMs`

`decideHeapProfileStep` (`RendererHeapProfile.ts:57`) rejects non-finite readings with `if (!Number.isFinite(input.workingSetBytes)) return "none";`. However, `observe` (`RendererHeapProfile.ts:340`) checks only `if (!(workingSetBytes > 0)) return;`, which filters `0`, negatives, `-Infinity`, and `NaN` but lets `Number.POSITIVE_INFINITY` fall through to line 342 (`if (workingSetBytes >= HEAP_PROFILE_STOP_BYTES) session.belowStopSinceMs = null;`), resetting the 5-minute pause countdown. Production callers in `DesktopRendererHistory.ts:87-88` filter via `nonnegative` (`Number.isFinite`), so this affects only direct callers of `makeRendererHeapProfiler`.

Concrete input and observed result (executed in `/Users/anton/.specwithcode/m4/scratch/2026-12-24-renderer-cpu/agents/review-2037/attack_heap.mjs`): start sampling at 3 GiB, observe `HEAP_PROFILE_STOP_BYTES - 1` at `t + 30s`, observe `Number.POSITIVE_INFINITY` at `t + 4m30s`, observe `HEAP_PROFILE_STOP_BYTES - 1` at `t + 6m` → profiler remains attached (`attached === true`) instead of pausing.

Smallest fix: change `RendererHeapProfile.ts:340` to `if (!Number.isFinite(workingSetBytes) || workingSetBytes <= 0) return;`.

## Checked and found clean

- **Existing tests**: `apps/web/vite/scopeFreeCallbacks.test.ts` (4/4 passing) and `apps/desktop/src/telemetry` (3 files, 54/54 passing).
- **Semantics verified clean (as-written and compiled)**: default parameter referencing outer variable shadowed by body `const`/`var`/`function`; `for (var ...)` and `var` declared inside loop bodies (Babel marks loop `var` declarators as `constantViolations`, so `canMove` leaves them in place); plain destructuring assignments, logical assignment operators (`??=`, `||=`, `&&=`), `++`/`--`, `try/finally` assignments after creation, earlier closure mutations, and enclosing assignments; local `const`/`param` named `_cb` (Babel's `generateUid("cb")` avoids inner references and emits `_cb2`); `async` and generator (`function*`) functions; named `FunctionExpression` shadowing outer variable; `FunctionExpression` using its own `this`, `arguments`, and `new.target`; arrow functions using `this` (including in default params and `<this.Row />`), `arguments`, `new.target`, and `super`; direct `eval` inside a component; `var` redeclaration of a parameter or hoisted function; hoisted block-scoped `function` declarations; deep `JSXMemberExpression` (`<a.b.c />`), object shorthand, computed keys, spread props, and module-level `let` mutated by a moved callback; `useMemo` returning nested shadowed closures; module-level directives (`"use client"`, `"use no memo"`) preserved above generated factories.
- **React interaction verified clean**: multi-render `useCallback` / `useMemo` identity, `React.memo` skip behavior, `useEffect` dependency firing, `Function.length`, named `FunctionExpression.name`, and error stack frames (only synthetic React Compiler temporary names like `"t2"` on anonymous arrow variables become `""`, and whitespace in `fn.toString()` reflects module-level indentation).
- **Compiler-upgrade detection and Vitest wiring verified**: mutating `"react/compiler-runtime"` in `keptFunctions` is caught by `scopeFreeCallbacks.test.ts` (`rendersInMemory = 101`); spying on Vitest transforms confirmed `scopeFreeCallbacksPreset()` runs on `jsdom` unit tests (`client` environment) and skips `node`-only tests (`ssr` environment, matching `reactCompilerPreset()`).
- **`RendererHeapProfile.ts` verified clean** (aside from the `+Infinity` edge case above): 5-minute pause countdown reset on readings `>= 2.75 GiB`, unknown `0`/`NaN` handling, detach without spurious `debugger-detached` stop log, DevTools opened while paused then closed allowing restart at 3 GiB, 2-profile per-process cap preserved across pause/resume and direct jump to 4.25 GiB, new renderer PID retirement, and `DesktopRendererHistory.ts` wiring.

## Not checked

- Full monorepo test suites, full web production build, and repository-wide TypeScript typecheck (excluded per review instructions; covered by PR CI).
- Real Electron `webContents.debugger` runtime behavior with `HeapProfiler.disable` immediately followed by `debugger.detach()` in a live desktop window (verified only against mocked `HeapProfileWebContents` and Chromium CDP contract).
- Browser-side source map line mapping after moving callbacks to top of module.
