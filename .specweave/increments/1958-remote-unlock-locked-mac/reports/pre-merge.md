# Remote unlock before merge

December 19, 2026. Increment [1958](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/spec.md). The four changes are open for review. No release or end-to-end Mac password sign-in is claimed here.

| Change | Scope | Submitted commit |
|---|---|---|
| [#1873](https://github.com/anton-abyzov/persi/pull/1873) | Native helper and contracts | `54fde61b6373188876ec326c228e7026238d35f6` |
| [#1874](https://github.com/anton-abyzov/persi/pull/1874) | Installed viewer | `cd5487043b144b1f4fc42093b467aa56c2e1dc2d` |
| [#1875](https://github.com/anton-abyzov/persi/pull/1875) | Host bridge, grants and capture | `b95134096bc4eca8c4f12173d53dd53bae5316ec` |
| [#1876](https://github.com/anton-abyzov/persi/pull/1876) | Policy, integration and docs | `749014d5f056a01b164fec4fc250d5554630e0e3` |

## On M5

The headless fixture uses Persi's actual viewer and CSS with synthetic session states. Both screenshots show the case where macOS provides no usable picture. The request state showed no password field. The active control state showed a local password field, Unlock and Send keys directly.

![Viewer after control is approved](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/reports/desktop-viewer-locked.png)

[Viewer before control is approved](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/reports/desktop-viewer-request.png)

| Check | Result |
|---|---|
| Screen-sharing suites in the shared checks copy at `749014d5f056a01b164fec4fc250d5554630e0e3` | [751 passed in 56 files](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/reports/integration-749014d5.log) |
| Swift gate and helper build at the same head | [741 assertions passed](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/reports/native-749014d.log) |
| Local Apple silicon helper, macOS 14 target, input permission disabled in the test protocol | [Denied a synthetic record. No marker on stdout or stderr.](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/reports/helper-guard.json) |
| Web and server builds at `848684bd276e5cac299d3a1a3af928e06dde5e2e` | Passed in the shared copy. Only documentation and Swift comments changed after that commit. |
| Typecheck at the build commit | The raw server command exited 1. The project's gate compared five packages with the checked-in baseline and found zero new diagnostics. [Build and typecheck summary](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/reports/build-summary.txt) |
| Scoped lint and format | All 58 TypeScript files matched the formatter. [11 lint warnings and no errors](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/reports/scope-lint.log) |
| Intel helper | Typechecking passed. The local linker lacked Intel slices in the Swift compatibility libraries on both the prior and current sources. [Linker log](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/reports/intel-link.log) |

I stopped an early `specweave verify` run after it automatically started the configured app suite in the worktree despite the explicit command list. I confirmed the child processes exited and ran the focused suites through the checks gate in the verification copy. The closing verification still needs CI proof for the reviewed commit. The interrupted run supplies no proof.

The earlier advisor saw partial files. The current source includes the helper build lists, prompt and settings handlers, viewer panel and host session logic. The session module now measures 1,417 lines. An uncertain pipe write retires that helper and clears the pending request. It preserves the exit-lock safeguard because the write may have reached the helper before the error. The failure and stop cases are covered by the bridge tests. A lost picture revokes clicks, a new picture requires a draw acknowledgement, and a missing post-unlock banner ends the session at the 2-second deadline.

The synthetic marker was tested across the viewer, real sockets and server logs, then through a real host session and a simulated child process. The separate local native check kept input disabled. Neither test used a Mac password.

## On M1

The [spike](/Users/anton/.specwithcode/worktrees/specweave-umb/remote-unlock-locked-mac/.specweave/increments/1958-remote-unlock-locked-mac/reports/lock-spike-m1.md) selected tier 1 full for the logged-in user session. The machine was locked at the start and end. A test character appeared as a dot and was removed. No password was submitted. A shipped helper check and the owner's own sign-in remain distinct from this evidence.
