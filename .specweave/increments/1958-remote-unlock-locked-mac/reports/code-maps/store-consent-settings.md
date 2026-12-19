**Grants, consent and Settings map for 1958 (T-08, plus the agent-path tests in T-10)**

All files are under `/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/repositories/anton-abyzov/specwithcode/` at `08f0d1bb18`. Paths below are relative to that folder.

## Spec errors to fix first

1. **The import test is in the wrong folder in the spec.** `screenShareImports.test.ts` is at `apps/desktop/src/screenShare/screenShareImports.test.ts`, not `apps/server/...`. T-10's Files and its Test command name a file that does not exist. Today it asserts one thing: no file under `apps/desktop/src/screenShare/` and no `ipc/methods/screenShare.ts` imports a `computerUse` path (`:17-27`).
2. **T-08's Files list is too short.** The change also needs:
   - `apps/desktop/src/screen-share-preload.ts`
   - `apps/desktop/src/preload.ts:224-229`
   - `apps/desktop/src/ipc/channels.ts:198-209`
   - `packages/contracts/src/screenShare.ts` at `:1080` and `:1241`
   - `apps/desktop/src/screenShare/screenShareSession.logic.ts` and `screenShareSession.deps.ts`
   - `apps/desktop/src/screenShare/ScreenShareWindows.test.ts`
   - `apps/web/src/components/devices/DeviceName.test.tsx`, the only test that renders `ScreenShareSettingsView`.
3. **A text grep for `unlock` fails today.** `apps/server/src/mcp/McpSessionRegistry.ts:626,630,746` (`issueUnlocked`, `invalidateThreadsUnlocked`), `OrchestratorMcpService.ts:3978-4255` (`unlocked:`), `toolkits/project/handlers.ts` and `toolkits/orchestrator/requestAccess.ts` all contain the word, and so does `packages/contracts/src/orchestratorMcp.ts:1509` ("what it unlocks"). The AC-79 assertion must check names, not file text (see the agent-path section).

## 1. `ScreenShareStore.ts`, `unlockGrants`

**Today.** The store has no lock concept.
- `Stored` (`:41-62`): `grants`, `controlGrants?` (`:61`, optional so the file stays `v: 1`), `strikes`, `known`, `audit`.
- `parseStored` (`:137-180`): a control list that does not read is dropped whole (`:163-167, :178`). Audit entries are only checked for a string `id` (`:173-175`); outcomes are never validated.
- Control grant methods: `liveControlGrants`/`controlGrants`/`hasControlGrant` (`:339-353`) filter by `SCREEN_SHARE_GRANT_IDLE_MS` (30 days, `packages/contracts/src/screenShare.ts:46`). `addControlGrant` is at `:356-365` and `touchControlGrant` at `:368-376`; the touch rewrites the list with expired entries removed.
- `removeGrant` (`:328-337`) removes the view grant, the control grant and `known`.
- There is no "remove control only" method, and Settings has no such button. "Removing control" today only happens when the control grant expires.

**Change.**
- Add `readonly unlockGrants?: ReadonlyArray<ScreenShareUnlockGrant>` to `Stored` after `:61`, with the same comment pattern as `controlGrants`. The shape is minimal: `{ thumbprint: string; grantedAt: string; lastUsedAt: string }`. The device's name comes from its control grant, so `refreshGrantNames` (`:311`) does not need to touch this list.
- `parseUnlockGrant` checks three strings plus `Date.parse(lastUsedAt)`. In `parseStored`, a list that does not read is dropped whole, like control.
  - Invariant: when the control list fails to read (`controlReadable === false`), set `unlockGrants: []` as well.
  - `fresh()` (`:196-207`) gets `unlockGrants: []`.
- New methods:
  ```ts
  private liveUnlockGrants()  // idle filter AND a matching liveControlGrants() entry
  get unlockGrants(): ReadonlyArray<ScreenShareUnlockGrant>
  hasUnlockGrant(thumbprint): boolean      // the one read the lock module uses
  addUnlockGrant(thumbprint): boolean      // false when no live control grant, or not written
  removeUnlockGrant(thumbprint): boolean
  touchUnlockGrant(thumbprint): boolean    // on unlock_ok
  ```
  `addUnlockGrant` returns false without a live control grant. Cap the list at `MAX_GRANTS` (`:69`).
- Changes to existing methods:
  - `removeGrant` (`:328`) also filters `unlockGrants`.
  - `addControlGrant` (`:356`) removes any unlock entry for that thumbprint. A new consent then decides afresh, and an unticked box leaves no old unlock behind. `startControl` adds unlock after this call (section 3).
  - `touchControlGrant` (`:368`) also prunes unlock entries whose control grant has expired, so the file holds no orphans.
- "Ends 30 days after last use" needs a definition of "use". My recommendation is `touchUnlockGrant` on `unlock_ok` only. Then a Can unlock that sits unused for 30 days expires even while control is used daily. If that is unwanted, also touch it in `startHelper` (`screenShareSession.logic.ts:1439`) when `hasUnlockGrant`. State the choice in the spec.
- **A hazard the spec missed.** AC-68's 15-minute pause is not in the store. Strikes are kept on disk on purpose (`:413-419`, "so restarting the app does not clear it"). If the pause lives only in memory, quitting and reopening Persi clears it. Either persist `unlockPause: Record<thumbprint, until>` as an optional key, or state that macOS's own throttle covers that case.

**Tests that pin today's behaviour** (`apps/desktop/src/screenShare/ScreenShareStore.test.ts`). These stay green unchanged:
- `:380` "opens a store written by 1.0.443 as it is"
- `:426` "writes a store an older app still opens…": the frozen `Slice1AuditEntry`/`slice1Opens` (`:344-376`)
- `:447` "a control list that does not read drops control only"
- `:461` "removing a device removes its control grant too"
- `:470` "a control grant ends 30 days after its last use…"
- `:187`, `:201`

New tests:
- an older app's reader (`slice1Opens`) still opens a file that holds `unlockGrants`;
- an unreadable unlock list drops only unlock;
- an unreadable control list drops unlock too;
- an expired control grant means no unlock;
- `removeGrant` removes unlock;
- `addControlGrant` resets unlock;
- unlock expires 30 days after its last touch;
- `addUnlockGrant` without a control grant returns false.

## 2. Audit entries (AC-78): do not add `outcome` literals

**The chain.** `parseStored:173` keeps audit entries unvalidated. `getState` (`ipc/methods/screenShare.ts:672-687, :689-699`) encodes through `ScreenShareLocalState`, and `makeIpcMethod` runs `Schema.encodeUnknownEffect(method.result)` (`apps/desktop/src/ipc/DesktopIpc.ts:307,314`). `ScreenShareAuditEntry.outcome` is `ScreenShareAuditOutcome` (`contracts :1019-1024, :1035`).

**What breaks.** If `unlock_tried` and the rest become `outcome` values, an older app that opens a newer store fails to encode `getState`, and its Settings stays on "Checking…". A new entry like that also fails the frozen `Slice1AuditEntry` if it gets recorded in `:426`. In addition, `sessionOutcome` (`ScreenShareSettings.tsx:55-62`) labels any unknown outcome "Always allowed".

**Fix.** Use an optional key on the session's entry, the way 1519 added `control` (`contracts :1044-1050`):
```ts
lock: Schema.optionalKey(Schema.Array(Schema.Struct({
  event: Schema.Literals(["unlock_tried","unlock_ok","unlock_failed","relocked","relock_failed","unlock_grant_added","unlock_grant_removed"]),
  at: Schema.String,
}))),
```
Older Schema decoding ignores the extra key. Grant changes made in Settings happen outside a session, so they get their own entry, like `recordLink` (`ipc/methods/screenShare.ts:577-590`): `id: "unlock-grant-${at}"`, the device's label and shortId, `mode: "view"`, `outcome: "allowed_always"` (added) or `"refused"` (removed), and `lock: [{event, at}]`. Store no length and no timing.

## 3. Consent dialog: checkbox, preload, parse, Touch ID

**Today.**
- `screenShareWindows.logic.ts:155-166`, `controlPromptHtml`: heading `:160`, D-17 sentence `:161`, buttons `deny` and `always` `:162`, "Allowing asks for Touch ID or your password." `:163`. The data attribute `kind: "control"` is at `:165`.
- `SCREEN_SHARE_PROMPT_SIZE` is `{460, 268}` (`:17`). `PROMPT_STYLE` (`:143-152`) fixes `#panel` height from it.
- `ScreenShareWindows.showPrompt` (`ScreenShareWindows.ts:103-139`) creates one window at that size and reuses it for the view prompt and the control prompt. It has `setContentProtection(true)`.
- `ScreenShareWindowAction` and `parseWindowAction` (`:194-215`) accept only `{window, sid, answer}`.
- The preload (`screen-share-preload.ts:13-19`) builds each message before any click: `on(answer, { window: "prompt", sid, answer })`.
- The handler type is `answer: (sid, answer) => void` (`ScreenShareWindows.ts:30`), forwarded at `:88`. It is wired at `ipc/methods/screenShare.ts:539`: `answer: (sid, answer) => void sessions.answerPrompt(sid, answer)`.
- `answerPrompt(sid, answer)` is at `screenShareSession.logic.ts:584` and sends live sessions to `answerControlPrompt` (`:1247-1275`). That asks `personPresent` (`:565-581`) for `always allow "${label}" (${shortId}) to control this Mac, also with nobody at it` (`:1259`), then calls `startControl(session, "allowed_always")`, which calls `store.addControlGrant` (`:1340-1347`).

**Change.**
1. **HTML.** In `controlPromptHtml`, between `:161` and `:162`, add:
   ```html
   <label class="check"><input type="checkbox" id="unlock" checked> Can unlock this Mac</label>
   <p class="soft small" id="unlock-note">It can also type this Mac's login password at the lock screen to unlock it. That password also opens the keychain and FileVault. Persi never keeps it.</p>
   ```
   Write the sentence as a literal; do not pass it through `escapeHtml`, which would turn `'` into `&#39;` and break an exact-text test. `default-src 'none'` allows a checkbox. Show it only when `view.unlockOffer === true`, a new optional field on `ScreenSharePromptView` (`screenShareSession.deps.ts:53-68`). The session sets it in `requestControl` (`:1234-1241`) when the platform supports it. AC-76 says the box always shows; if so, always set it.
2. **Size.** The panel is a fixed 268 px, and the control prompt already carries a long D-17 sentence. Add `SCREEN_SHARE_CONTROL_PROMPT_SIZE` (about 460×350) and call `window.setSize(...)` in `showPrompt` by `view.kind`, because the same window is reused. `PROMPT_STYLE` then needs the height for each kind. No test pins `268`.
3. **Preload.** For "always", read the box at click time:
   ```ts
   const unlock = kind === "prompt" && document.body.dataset.kind === "control"
     && (document.getElementById("unlock") as HTMLInputElement | null)?.checked === true;
   ipcRenderer.send(CH, unlock ? { window:"prompt", sid, answer:"always", unlock:true } : { window:"prompt", sid, answer });
   ```
4. **`parseWindowAction`.** Add `readonly unlock?: true` to the prompt variant. Accept it only with `answer === "always"` and `message.unlock === true`; drop anything else, so a missing field means no unlock. The existing `:102` test uses `toEqual` on a message without the field, so the parser must omit the key when the box is not ticked.
5. **Handler chain.**
   - `ScreenShareWindowHandlers.answer(sid, answer, unlock?: boolean)` (`ScreenShareWindows.ts:30`), with `:88` passing `action.unlock === true`.
   - `ipc/methods/screenShare.ts:539` forwards it: `answer: (sid, answer, unlock) => void sessions.answerPrompt(sid, answer, unlock === true)`.
   - `answerPrompt(sid, answer, unlock = false)` and `answerControlPrompt(session, answer, unlock)`. The default false keeps every existing `answerPrompt(SID, "always")` call in tests the same: `screenShareText.session.test.ts:10,81,116`, `screenShareActions.session.test.ts:11`, `screenShareSpeed.session.test.ts:36`.
6. **Touch ID wording.** When ticked, `:1259` becomes `always allow "${label}" (${shortId}) to control and unlock this Mac, also with nobody at it`. `dialogReason` (`ipc/methods/screenShare.ts:119-124`) cuts the reason at 160 characters. The prefix plus the suffix is 64 characters, so a label of up to about 90 characters keeps "and unlock" visible. `displayName` caps a plain label at 60, but `viewerName()` of a machine can be longer: put "and unlock" before the variable tail, as above, and do not append it at the end. One Touch ID approves both, because the dialog names both.
7. **Grant.** `startControl` takes `{ unlock: boolean }`. When `outcome === "allowed_always"` and `addControlGrant` succeeds, and `unlock` is true, call `store.addUnlockGrant(thumbprint)` and record `unlock_grant_added` on the session's `lock` audit. If the write fails, control still stands and unlock does not. Then re-run `sendLive` so the features line includes `lock_screen` (section 5).
8. **Old grants.** The `allowed_by_grant` path (`:1222-1223`) never adds unlock (AC-76).

**Tests.**

Stay green unchanged:
- `screenShareWindows.logic.test.ts:136` and `:146`
- `screenShareControl.session.test.ts:213`
- `screenShareViewerName.session.test.ts:135` (both use `toContain('… to control this Mac')`; true without unlock)
- `:49` (no `<script>`, CSP)
- `:180-195` (`<h1 id="title">${who} wants to control this Mac</h1>`)

Need an update:
- `:102`: add `unlock: true` accepted only with `always`; `unlock: "yes"` and `unlock` with `once` are rejected.

New:
- the checkbox (`id="unlock"`, `checked`) and the exact sentence render for `kind: "control"` and never for the view prompt;
- a session test: ticked consent leads to `hasUnlockGrant`, unticked does not, and the reason contains "control and unlock".

## 4. IPC: a new method and its guard

**Today.** The renderer gets three screen-share channels on this Mac's own store: `GET_STATE`, `SET_ENABLED` and `REMOVE_GRANT` (`channels.ts:198-200`, handlers `ipc/methods/screenShare.ts:689-726`). Every handler goes through `DesktopIpc` `isTrustedSender`, which accepts the main frame of an app window or an installed-page window (`DesktopIpc.ts:198-237`), and payloads are Schema-decoded. Off macOS, the stub loop at `:417-425` answers `NOT_HERE`. The bridge type is `ScreenShareBridge` (`contracts :1228-1241`), and `preload.ts:224-229` wires it. The prompt and banner channel (`channels.ts:208-209`) is never on the bridge.

**Add.**
- `channels.ts`: `SCREEN_SHARE_SET_UNLOCK_CHANNEL = "desktop:screen-share-set-unlock"`.
- `ipc/methods/screenShare.ts`, after `:726`:
  ```ts
  ipc.handle(makeIpcMethod({ channel: SCREEN_SHARE_SET_UNLOCK_CHANNEL,
    payload: Schema.Struct({ thumbprint: Schema.String, on: Schema.Boolean }),
    result: ScreenShareLocalState,
    handler: ({ thumbprint, on }) => Effect.promise(() => sessions.setUnlockGrant(thumbprint, on)).pipe(Effect.map(state)) }))
  ```
  Add the channel to the non-darwin loop at `:417`.
- `state()` (`:672-687`): `unlockGrants: [...store.unlockGrants]`. `ScreenShareLocalState` gets `unlockGrants: Schema.optionalKey(Schema.Array(ScreenShareUnlockGrant))` after `contracts :1080`.
- `ScreenShareBridge`: `readonly setUnlock?: (thumbprint: string, on: boolean) => Promise<ScreenShareLocalState>`. `preload.ts`: `setUnlock: (thumbprint, on) => ipcRenderer.invoke(IpcChannels.SCREEN_SHARE_SET_UNLOCK_CHANNEL, { thumbprint, on })`.
- **Never write to the store from the handler.** `ScreenShareSessions.setUnlockGrant` follows `setEnabled` (`:640-657`):
  ```ts
  async setUnlockGrant(thumbprint: string, on: boolean): Promise<boolean> {
    this.unlockUses += 1;                       // like switchUses: stale answers dropped
    if (!on) { saved = store.removeUnlockGrant(t); audit unlock_grant_removed; re-announce if this.session is that device; changed(); return saved; }
    if (!store.hasControlGrant(t)) return false;
    if (store.hasUnlockGrant(t)) return true;
    const use = this.unlockUses;
    const present = await this.personPresent(`let "${label}" (${shortId}) unlock this Mac by typing its login password at the lock screen`);
    if (present !== "present" || use !== this.unlockUses || !store.hasControlGrant(t)) { changed(); return false; }
    saved = store.addUnlockGrant(t); audit unlock_grant_added; re-announce; changed(); return saved;
  }
  ```
  This shares the `asking` guard and the `AUTHENTICATE_PAUSE_MS` (3 s) pause (`:276, :565-581`) with every other dialog, so two prompts are never up at once. Turning it off needs no prompt (AC-75).
- **Self-grant (D-19.3).** Viewer windows are installed-page windows and pass `isTrustedSender`, and under D-17 a controlling device can operate Settings and type the password at this prompt. This matches D-19.3; the docs must say it.

## 5. Session wiring for T-07

- `liveFeatures(...)` is called in `sendLive` (`:875-888`). The lock module needs `store.hasUnlockGrant(thumbprint)` added as an input.
- **Hazard.** `sendLive` begins with `session.showingLocked = false` (`:876`). Re-announcing after a Settings toggle or a consent while the Mac is locked would clear that flag, so the next tick would not send the placard state again. The re-announce needs a features-only resend, or must keep `showingLocked`.
- **Mid-session.** Turning Can unlock off should drop `lock_screen` at once without ending the session. Removing the device still ends it with `grant_removed` (`:659-663`), which AC-69 treats as a re-lock trigger. These tests pin that and stay green unchanged: `screenShareSession.logic.test.ts:350` ("starts over for a device that was removed") and `:530` (`grant_removed` end).

## 6. Settings (`apps/web/src/components/screenShare/ScreenShareSettings.tsx`)

**Today.**
- Props are at `:80-104`.
- The device rows merge `grants` and `controlGrants` (`:361-370`). The control line ("May also control this screen with nobody here…") is at `:502-512`, and the only button is Remove (`:514-521`).
- The bridge is wired at `:641-657`, and `busy` disables controls while Touch ID is up (`:89-90`).
- The model for a switch is the enable row (`:384-402`).
- Strings use `tx(...)`, and the repo has no separate locale catalog.

**Change.**
- Add the prop `onSetUnlock?: ((thumbprint: string, on: boolean) => void) | undefined`.
- Add `unlock: state.unlockGrants?.find(g => g.thumbprint === grant.thumbprint)` to the row map at `:366-370`.
- Inside `{control ? … }` after `:511`, add a row:
  - a label "Can unlock this Mac" (`id` built from the thumbprint);
  - the AC-76 sentence, the same as the dialog;
  - `<Switch checked={unlock !== undefined} disabled={busy || onSetUnlock === undefined} onCheckedChange={(on) => onSetUnlock?.(grant.thumbprint, on)} data-screen-share-unlock-grant="" />`;
  - when the grant is on, "last used {used}. Ends after 30 days unused."
  - No switch on rows without control.
- Wire `onSetUnlock={bridge.setUnlock === undefined ? undefined : (t, on) => change(bridge.setUnlock!(t, on))}` next to `:657`.
- Extend `sessionOutcome` and the session list so the `lock` events read correctly.

**Tests.** `DeviceName.test.tsx:109-160` renders the view without `onSetUnlock`, and its assertions stay green. Add a case: a row with control shows the switch and the sentence; a row without control shows no switch; `unlockGrants` set means checked.

## 7. Agent-path tests (AC-79)

**Today, `noAgentPath.test.ts`** (`apps/server/src/screenShare/`):
- `:40-48`: no `WS_METHODS` key or value and no `CLIENT_GUARDED_RPC_SCOPES` key matches `/screen[-_ ]?shar/i`.
- `:50-56`: no file under `server/src/mcp` mentions screen sharing.
- `:58-78`: only the host and view sockets answer.
- `:80-110`: socket refusals.
- `:112-119`: the host hello proof.
- `:121-163`: only `server.ts` touches the relay, and only three files name screen sharing.
- `ScreenShareHttp` exports exactly five names.

**Add, checking names only:**
- `WS_METHODS` keys and values and the scope keys filtered by `/unlock/i` give `[]`. They match nothing today; verified, only "skill locks" appears in `clientRpcPermissions.ts:628`.
- MCP: read the registered tool names from the toolkits' `name:` literals or the contract tool list, and require none to match `/unlock|lock[_-]?screen/i`. Do not grep file text (spec error 3).
- HTTP: `screenShareSocketOf(`${SCREEN_SHARE_ROUTE_PREFIX}/unlock`, "websocket")` gives null, and `ScreenShareHttp` still has its five exports.
- Keep away from `away/awaySleepRoute.ts:9` ("woke or was unlocked", `POST /api/away/v1/wake`); a route-text check would match it.

**`screenShareImports.test.ts`** (desktop): add a test that no `ipc/channels.ts` export besides `SCREEN_SHARE_SET_UNLOCK_CHANNEL` names unlock, and that the unlock record type never appears in `preload.ts`. The record travels on the viewer's sealed wire, never on the bridge.

## Open choices for the coordinator

- Whether the dialog's checkbox depends on a `gate: 3` helper (`unlockOffer`) or always shows (AC-76 as written).
- What counts as a "use" for the 30-day idle expiry (section 1).
- Whether to persist the failure pause (section 1).