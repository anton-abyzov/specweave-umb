# persi CLI text uses the command name the user ran

## Problem

Someone who runs `npm i -g persi` gets one command, `persi`. The CLI still tells them to run `specweave-studio ...`, which that package does not ship. Reproduced on December 27, 2026 with persi 1.3.45 in a temporary prefix: `persi --help` points to "specweave-studio managed-agents --help", and `persi service status` prints "Next: Run `specweave-studio service install`".

There are two causes. Many messages hard-code the old name. And `invokedCliName` lets `STUDIO_CLI_NAME` beat the command's own path, so in a shell inside a Persi thread, which inherits `STUDIO_CLI_NAME=specweave-studio`, even the usage line of `persi` is wrong.

A third cause was found while planning. `persi service install` runs the server through a launcher that is always called `specweave-studio`, so the server and the agents it starts carry that name on every install.

## Scope

In: help, status, warning and error text of the CLI; messages of a running server; the instructions agents receive; the desktop app; web pages that show a command; the triage playbook; the npm package name in the uninstall text.

Out: package names, the release archive and its executable, data paths, systemd and launchd unit names, credential owner values, the checkpoint subject prefix, `linuxWmClass`, and the older commands, which keep working. Text that already says `specwithcode` for another machine stays, by the `crossMachineCliName` rule.

## Acceptance Criteria

- [ ] AC-01: `persi --help`, `persi service status` and an error path, run from the built npm package, name `persi` and never `specweave-studio <command>`, with `STUDIO_CLI_NAME` unset and with it inherited as `specweave-studio`.
- [ ] AC-02: `specwithcode` and `specweave-studio` still work and print their own name, through an npm link and through a launcher that runs `bin.mjs`.
- [ ] AC-03: A server started by the background service, and the agents it starts, are given a command that is installed on that machine.
- [ ] AC-04: The uninstall text names the npm package that is really installed.
- [ ] AC-05: A test fails when text in the server, desktop, web or shared code hard-codes `specweave-studio <command>`.
- [ ] AC-06: `crossMachineCliName` behaves as before.

## Approach

Every fleet, `install.sh`, desktop and pinned-runtime launcher runs `bin.mjs` and sets the variable; an npm command is a link named after itself. So the entry's own name wins, and the variable decides when the entry is `bin.mjs`. The single executable is the exception: its file is always called `specweave-studio`, so there the variable wins.

`bin.ts` puts the resolved name in `STUDIO_CLI_NAME` before anything else loads. After the server has read the person's PATH it replaces the launcher's fixed name with a command that is installed. Text then asks one helper.

No name exists on every install type, so a lookup checks PATH, the folder of the running Node.js and `~/.local/bin`, prefers `persi`, and skips another program that owns that name. When nothing is found the text says `persi`, which every current installer adds.

Risk: `persi update` and `persi uninstall` find the launcher through the same variable. With the corrected name they no longer pick the outer shell's launcher.

## Decisions

### Asked
- none

### Defaulted (change any before sw-do)
- D-01 Which signal wins → the command's own path, except in the single executable.
- D-02 Name without an invoking command → an installed one, `persi` first, `persi` when none is found.
- D-03 Version labels such as `specweave-studio@1.3.45` → "Persi 1.3.45", because they name the product and not a command.
- D-04 `node bin.mjs` with no name at all → `persi` instead of `specweave-studio`.

### Open
- none

## Tasks

### T-01 Resolve the name and use it in every message
- AC: AC-02, AC-03, AC-04, AC-05, AC-06 | Files: [repositories/anton-abyzov/specwithcode/apps/server/src/, repositories/anton-abyzov/specwithcode/apps/desktop/src/, repositories/anton-abyzov/specwithcode/apps/web/src/, repositories/anton-abyzov/specwithcode/packages/, repositories/anton-abyzov/specwithcode/docs/, repositories/anton-abyzov/specwithcode/.github/triage/PLAYBOOK.md] | Test: node node_modules/vite-plus/bin/vp test run apps/server/src/cli/cliName.test.ts apps/server/src/cli/cliNameText.test.ts packages/shared/src/installedCli.test.ts

### T-02 Check the built npm package
- AC: AC-01, AC-02 | Files: [.specweave/increments/2087-persi-cli-command-name/reports/] | Test: test -s .specweave/increments/2087-persi-cli-command-name/reports/npm-package-check.md
- Depends: T-01
