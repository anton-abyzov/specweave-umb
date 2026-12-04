# 1630 Config as code: plan, apply and export over a checked-in .specwithcode/workspace.yaml

## Problem

A machine's SpecWithCode setup (projects, model tracks, routines, MCP connections, skills) exists only as live state changed by hand in Settings or by one-off tool calls. A team cannot review a change to it, repeat it on a second machine, or see drift. The December 4, 2026 research on Anthropic's Terraform provider (`.specweave/reports/threads/2026-12-04-anthropic-terraform-provider-rea-104d21-c13b89.md`) named this the primary gap, and the owner approved "Layer 1": a provider-neutral, native answer with no Terraform and no Claude lock-in (project memory `decision_config_as_code_layer1.md`). The CLI verbs it builds on merged in app PR 1246.

## Scope

In: `specwithcode plan`, `apply` and `export` over `.specwithcode/workspace.yaml` for this machine's running app, covering projects, model tracks (machine and per project), routines, MCP connections, skills and a reference to the repository's team rules; four guardrails (target guard, secrets by reference, two-step deletion protection, plan-time wiring checks); export/apply round-trip; a user doc and a short terminal demo.

Out: a Terraform or OpenTofu provider (Layer 2); applying to another machine over `--url` (each machine applies its own file); writing the machine's administrator-owned `team-rules.json`; removing or pinning skills; provider sign-ins and accounts; any change to the app's server routes, RPCs or stores.

## Acceptance Criteria

- [ ] AC-01: `specwithcode plan` reads `.specwithcode/workspace.yaml` (or `--file`), compares it with the running app and prints each create, update and delete per resource without changing anything; exit 0 when nothing differs, 2 when changes are pending, 1 when the file or a check is refused. `--json` prints the same plan as data.
- [ ] AC-02: `specwithcode apply` makes exactly the planned changes for projects, model tracks, routines, MCP connections and skills, and a second `apply` of the same file reports no changes.
- [ ] AC-03: `specwithcode export` writes a manifest of the running app, and `apply` of that unedited file against the same app reports no changes and writes nothing to the app.
- [ ] AC-04: Target guard. The manifest names the machine's environment id; `plan` and `apply` refuse before opening any connection to the app when this machine's id differs or the target is missing. The only opt-out is the literal `unchecked` in the file, and every run that uses it says so.
- [ ] AC-05: Secrets by reference. A manifest carrying a secret value (a webhook signing secret, a connection credential) is refused at parse time, naming the field. Secrets are named as `env:NAME` or `file:PATH`, read only when a write needs them (by `apply` to write, by `plan` to say one cannot be read), and never appear in plan output, JSON output, the state file or an error.
- [ ] AC-06: Two-step deletion. Projects and routines are protected unless the manifest says `deletionProtection: false`. Removing a protected entry from the manifest makes `plan` and `apply` refuse that deletion and change nothing else in that run; the deletion goes through only after an earlier `apply` recorded the entry as unprotected. Resources the manifest never managed are never deleted.
- [ ] AC-07: Wiring checks at plan time. A routine or track naming a model whose provider this machine does not have, a skill that is not installed and names no repository to install it from, a duplicate name, folder or connection id, a project folder that does not exist, a model or connection the repository's team rules forbid, a GitHub webhook guard without a signature, and a secret reference that cannot be read are each reported as errors with the manifest path of the offending entry. A webhook routine on a machine with no public address, a `once` time already past and an allowed tool the connection did not offer are warnings. Errors stop `apply`; warnings do not.
- [ ] AC-08: `docs/user/config-as-code.md` documents the file, the three commands, the guardrails and their limits, the command-line doc links to it, and a recorded terminal demo shows export, an edit, plan and apply against a real app on a scratch home.

## Approach

All code lives in the app repository (`repositories/anton-abyzov/specwithcode`).

1. `apps/server/src/configAsCode/` holds pure logic with no I/O: `model.ts` (the shared plain-data shapes), `manifest.ts` (a strict hand-written reader that names the path of each fault, YAML parse and print with the existing `yaml` dependency, secret-value refusal, stable key order so export is deterministic), `plan.ts` (manifest + live snapshot + state gives an ordered list of changes, refusals and warnings), `wiring.ts` (the plan-time checks), `exportManifest.ts` (live snapshot to manifest), `state.ts` (what earlier applies managed).
2. `apps/server/src/configAsCode/live.ts` defines one `LiveWorkspace` interface (read a snapshot, apply one change) and its real implementation over surfaces that already exist: projects over `GET /api/projects` and `POST /api/projects/mutate`; routines over the `list_scheduled_tasks`, `schedule_task`, `update_scheduled_task` and `delete_scheduled_task` tools through `withStudioMcp`; model tracks and the skill install scope over `server.getSettings` and `server.updateSettings`; connections over `projects.connectionsRead`, `connectionSave`, `connectionCredentialSet` and `connectionRevoke`; skills over `projects.skillsRead` and `projects.skillsUpdate`. The socket calls follow `cli/percy.ts`.
3. `apps/server/src/cli/workspace.ts` adds the three top-level commands, registered in `binCli.ts` and listed by `agent-context`.

The manifest speaks SpecWithCode's own terms: tracks are `daily`, `complex` and `review` lists of `provider/model` strings with an optional `ultracode` switch; a routine has `every`, `at`, `weekdays`, `monthly`, `once`, `manual` or `webhook`, the same words as `routine create`. Nothing in the schema is specific to one model vendor.

State. Deletion protection needs a memory of what was managed and whether it was unprotected, and live resources have no field for it. `apply` keeps a small JSON file per target in the CLI home (`<base-dir>/config-as-code/<environmentId>.json`): resource keys, live ids, the protection flag and the secret reference text with its `secretVersion`. It holds no secret value. With no state (a new CI runner) nothing is ever deleted, which is the safe failure. An entry in the manifest that matches a live resource by name is adopted, which is what makes export round-trip.

Secrets. The app never returns a stored secret, so a secret is compared by its reference text and `secretVersion` against state; a write happens when either changes or the app reports none set. Adoption with a secret already set writes nothing.

Rejected: a Terraform provider first (wrong first experience for people on their own subscriptions, per the research); new server RPCs or MCP tools for tracks and connections (the existing ones are enough, and new guarded RPCs widen the review); making the manifest authoritative for everything on the machine (one forgotten entry would delete a project).

Risks: three transports in one command means a partly applied plan when the app stops mid-run; `apply` applies in dependency order, stops at the first failure, records what it finished and says what is left, and a re-run converges. The clean-room rule: no Anthropic code, resource names or doc text; the four guardrails are implemented from the behaviour described in the research report.

## Decisions

### Asked
- D-01 Build Layer 1, provider-neutral, Layer 2 out of scope → yes (owner, December 4, 2026).

### Defaulted (change any before sw-do)
- D-02 Commands are top-level `plan`, `apply`, `export`, as the brief names them, not under a `workspace` noun.
- D-03 This machine only: the commands talk to the app running from this home. `--url` to another machine is refused, because tracks, connections and skills are not reachable with an MCP token. Each machine applies its own file.
- D-04 Unmanaged resources are left alone and listed as "not managed"; only entries a previous apply managed can be deleted (state file, see Approach).
- D-05 Secret sources are `env:NAME` and `file:PATH`. No Keychain source: the app has no named durable secret store to point at.
- D-06 Team rules are referenced and checked, never written: the machine file is administrator-owned and the repository file is already checked in at `.specwithcode/team-rules.json`.
- D-07 Skills are install-only. A skill removed from the manifest is reported, not uninstalled.
- D-08 A routine cannot be placed on another machine from the file; it runs where it is applied (the app's own rule).
- D-09 Deletion protection covers projects and routines. Connections and track rows are removed when removed from the manifest, since they hold no work.
- D-10 Exit codes follow the existing verbs: 0 done or no changes, 1 refused or failed, 2 changes pending (`plan` only).

- D-11 A connection removed from the manifest is revoked, not deleted: the app has no delete for connections. Putting it back turns it on again.
- D-12 Changing a connection's name, command, arguments or variable names makes the app drop its stored credentials; the plan says so and `apply` writes them again from their references.
- D-13 `export` leaves skills out (the app cannot tell a project's own skills from the machine's), and leaves out revoked connections and routines tied to one thread. `export --all` covers every project on the machine; the default is the projects inside the repository.
- D-14 The state file is per machine and not checked in: `<base-dir>/config-as-code/<environmentId>.json`, or `--state`. A CI runner that wants deletions keeps that file between runs.

- D-15 A project that still has threads is deleted only with `apply --delete-threads`: the two applies do not stand in for the app's own confirmation that threads go with it (review round 1).
- D-16 A run that stops part way records only the changes it made. Adoption and a lowered `deletionProtection` are recorded when the whole plan has run (review round 1).
- D-17 Routine state is keyed by id when the entry gives `id:`, by name otherwise, and a record follows its routine from one key to the other (review round 1).

### Open
- none

## Review
- Reviewer: google (gemini-4-neon)
- Depth: standard
- Required: no

Rounds are delta-scoped: round 1 reads the whole diff, each later round reads only the change since the last reviewed commit plus the open findings.

## Tasks

### T-01 Manifest schema, YAML and secret refusal
- AC: AC-05 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/model.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/manifest.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/manifest.test.ts | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/configAsCode/manifest.test.ts`

### T-02 Plan engine, state, deletion protection and wiring checks
- AC: AC-06, AC-07 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/plan.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/wiring.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/state.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/exportManifest.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/plan.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/plan.testkit.ts | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/configAsCode/plan.test.ts`

### T-03 Live workspace over the app's existing routes, tools and RPCs
- AC: AC-02 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/live.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/live.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/live.testkit.ts, repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/apply.ts | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/configAsCode/live.test.ts`

### T-04 The plan, apply and export commands with the target guard
- AC: AC-01, AC-02, AC-03, AC-04 | Files: repositories/anton-abyzov/specwithcode/apps/server/src/configAsCode/commands.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/workspace.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/workspace.test.ts, repositories/anton-abyzov/specwithcode/apps/server/src/binCli.ts, repositories/anton-abyzov/specwithcode/apps/server/src/cli/agentContext.ts | Test: `cd repositories/anton-abyzov/specwithcode && node node_modules/vite-plus/bin/vp test run apps/server/src/cli/workspace.test.ts apps/server/src/cli/agentContext.test.ts`

### T-05 Docs and the terminal demo against a real app on a scratch home
- AC: AC-03, AC-08 | Files: repositories/anton-abyzov/specwithcode/docs/user/config-as-code.md, repositories/anton-abyzov/specwithcode/docs/user/command-line.md, repositories/anton-abyzov/specwithcode/assets/readme/config-as-code.gif, repositories/anton-abyzov/specwithcode/README.md | Test: `test -s repositories/anton-abyzov/specwithcode/assets/readme/config-as-code.gif && grep -q "config-as-code" repositories/anton-abyzov/specwithcode/docs/user/command-line.md`
