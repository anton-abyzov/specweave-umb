# Antigravity sessions survive a user MCP server that fails to connect

## Problem

Increment 1980 (PR 1923, shipped in Persi 1.3.20) made Antigravity threads load the user's MCP servers from `~/.gemini/config/mcp_config.json` and the legacy file, with "Load my Antigravity MCP servers" on by default. On M5 on December 20, 2026, the user's `higgsfield` entry (`serverUrl` only, OAuth sign-in) reached the Antigravity agent, which runs on Persi's private profile without that sign-in. The agent then stopped the whole session:

```text
The MCP server 'higgsfield' failed to initialize: calling "initialize": sending "initialize": Unauthorized. Fix the MCP server, or remove it from your configuration and start a new session, to continue.
```

With the setting turned off, the same request answered `OK` with `studio-code`. So one remote server that needs a sign-in breaks every Antigravity thread on that machine, including Persi's own tools and Antigravity reviews.

## Scope

In: check each remote (HTTP) user MCP server before an Antigravity session starts and leave out any that does not accept an MCP `initialize`, logging which were left out. Local (stdio) servers pass through unchanged. Changelog line.

Out: reusing the user's own Antigravity OAuth sign-ins in Persi's private profile (where the agent stores them is unverified, and the profile isolates credentials on purpose). Checking stdio servers before start (that would mean spawning them). Changing the setting's default or text (8 translations key on the text).

## Acceptance Criteria

- [ ] AC-01: A remote user MCP server that answers `initialize` with 401, is offline, or does not answer within 4 seconds is left out of `session/new`; reachable remote servers, stdio servers and `studio-code` still reach the agent, in order.
- [ ] AC-02: The check sends a real MCP `initialize` POST with the entry's own headers and is cached for 2 minutes, so respawns do not repeat it.
- [ ] AC-03: The Antigravity adapter applies the check whenever "Load my Antigravity MCP servers" is on; with it off nothing changes.

## Approach

`apps/server/src/provider/acp/AntigravityMcpServers.ts` gains `probeRemoteMcpServer` (POST `initialize`, 2xx means usable, best-effort `DELETE` of the probe session, 4 s timeout, 2 minute cache) and `reachableAntigravityMcpServers`. `AntigravityAdapterV2.ts` runs the reader's result through it and takes an optional `remoteMcpProbe` so tests need no network.

Rejected: detecting the agent's error text and restarting without the server. The text is the agent's own wording, it arrives as an assistant message, and a retry would replay the user's prompt. A probe is deterministic and costs one request per server per 2 minutes.

Risk: a server that needs a sign-in which Persi's profile does hold would also be left out. Persi's profile has no way to sign in to MCP servers today, so nothing works now that would break.

## Decisions

### Asked
- D-01 Until the fix ships, turn "Load my Antigravity MCP servers" off on M5? → yes, with a follow-up increment (Anton, December 21, 2026).
### Defaulted (change any before sw-do)
- D-02 Usable means the server answers `initialize` with 2xx → default (the agent fails on any other answer).
- D-03 Keep the setting on by default → default.
### Open
- none

## Tasks

### T-01 Check remote servers before an Antigravity session
- AC: AC-01, AC-02 | Files: apps/server/src/provider/acp/AntigravityMcpServers.ts, apps/server/src/provider/acp/AntigravityMcpServers.test.ts | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/provider/acp/AntigravityMcpServers.test.ts

### T-02 Apply the check in the Antigravity adapter
- AC: AC-01, AC-03 | Files: apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.ts, apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts, CHANGELOG.md | Test: node node_modules/vite-plus/bin/vp test run AntigravityAdapterV2.test CursorAdapterV2.test AcpRegistryAdapterV2.test
