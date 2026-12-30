# 1940 T-01: who checks the service's process tree, and the version floor

Read on December 18, 2026 at app `origin/main` `f0dd51e115`.

## Finding

The process-tree checks do not run from the installed update agent. They run from the helpers of the release being installed.

- The installed agent is the files in `update_request.AGENT_FILES` (`scripts/studio-fleet/update_request.py:417`). `quiescence.py` and `update.py` are not among them.
- For each release the agent downloads `studio-<version>-deployment-helpers-<sha12>.tar.gz`, checks it against the release's manifest and extracts it to `updates/helpers/<version>/` (`update_agent.py` `extract_helpers`, `verify_helpers`).
- Snapshot, apply, page proof and reap all run `update.py` from that folder (`update_agent.py` `helper_command`, `quiet_then_install`; `update_agent_reap.py:130`).

So the release that first carries the Mac helper is installed by its own helpers, which know the helper. Every later release brings newer helpers.

## What this settles

- No version floor is needed in the update plan. The open question in the spec is closed.
- An older agent on a Mac does not strand it. The case that still refuses is code older than phase 1 reading a service that already runs the helper: a downgrade to a release from before phase 1, or a fleet update driven from a host whose own scripts are older. Both refuse and can be retried; neither loses work.
- The two-step order stays (coordinator's instruction): phase 1 first, and phase 2 only after every fleet Mac service runs a release that contains phase 1. That keeps a rollback or downgrade to the phase 1 release safe.

## AC-04 reading

"Phase 1 installed" means the service's release version on each Mac is at or above the first release that contains phase 1, read with a supported status read. The agent record version is reported beside it but is not what decides.
