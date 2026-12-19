# Review and CI for remote unlock

December 19, 2026. Review remains open. The verdict in each row applies only to the named commit.

| Pull request | Commit | Verdict |
|---|---|---|
| [#1873](https://github.com/anton-abyzov/persi/pull/1873) | `3b6daa5abbf59dd9146370bfc4f101940029e951` | Ship. Gemini 4 Neon on Antigravity found no remaining issues on the reviewed change. |
| [#1874](https://github.com/anton-abyzov/persi/pull/1874) | `7389dfbf4a46440d356e4728271386c2d76e465d` | Pending |
| [#1875](https://github.com/anton-abyzov/persi/pull/1875) | `4a1e67bfa050549bb448bd0ce2144bd4804476b1` | Pending |
| [#1876](https://github.com/anton-abyzov/persi/pull/1876) | `89ca29a7af716cf4574ca40ff78a219eb5a64fb6` | Pending |

## Native helper

The first Copilot High attempt hit its quota. Gemini 4 Neon on Antigravity reviewed the first commit and then the [two corrections](./helper-corrections.md). I checked the four-file diff against both findings and the [760 native checks](./task-T-24.txt). The follow-up was a static review. A packaged helper check after release is still required.

## Web check on the integrated branch

The [failed job](https://github.com/anton-abyzov/persi/actions/runs/50449433900/job/155663992684) at `749014d5f0` reported one failed test. The viewer showed retired padlock artwork. The same source scan also flagged nonvisual message tags, a grant audit prefix, and DOM IDs. The [complete failing assertion](./web-749014d.log) lists all 35 matches.

I removed the icon and gave the viewer submit event a distinct name. The host and viewer now share the audit prefix. The desktop components reference fixed constants for the same native and capture values as before. The consent checkbox and explanation have matching identifiers, with a test for the accessible description. The retired icon guard is unchanged.

| Branch tested | Local checks | Evidence |
|---|---|---|
| Viewer at `7389dfbf4a` | 36 passed | [T-25](./task-T-25.txt) |
| Bridge at `4a1e67bfa0` | 97 passed | [T-26](./task-T-26.txt) |
| Integrated at `89ca29a7af` | 35 passed | [T-27](./task-T-27.txt) |
| Integrated at `89ca29a7af` | 755 passed in 57 files | [Verification copy](./integration-89ca29a7af.log) |

The typecheck gate at `89ca29a7af` found zero new diagnostics in five packages. The raw server check still has errors recorded in the baseline.

The checks overlap. Each includes the original icon guard. The [scoped lint warning](./scope-lint.log) for the control-character expression predates this change. These local results leave the GitHub checks to run.

In a headless preview at `89ca29a7af`, the synthetic viewer first offered [Request control](./desktop-viewer-request.png) without a password field. The [approved viewer](./desktop-viewer-locked.png) showed a text heading and an empty password field. No connection to a Mac or password entry was involved.
