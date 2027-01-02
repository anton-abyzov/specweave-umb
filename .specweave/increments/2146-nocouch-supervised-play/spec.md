# 2146 Supervised play through NoCouch

## Problem

Readers need a reproducible example and an honest account of the two supervised sessions.

## Scope

Document measured results, prior work, account risk and an external agent interface. No app or pairing changes.

## Acceptance Criteria

- [ ] AC-01: README links to the guide and reports real driving and local input. The guide covers sources, risks, failures and timing definitions.
- [ ] AC-02: A runnable example passes an offline check, constrains input and reads and records lessons without bundling gameplay or identifiers.

## Approach

Use Python and the installed helper. Keep screenshots temporary and require a supervised choice.

## Decisions

Default to offline. Keep the model external and make each live step opt-in.

## Tasks

### T-01 Publish supervised play guide and example

- AC: AC-01, AC-02 | Files: repositories/anton-abyzov/farstick/README.md, repositories/anton-abyzov/farstick/docs/ai-player.md, repositories/anton-abyzov/farstick/examples/ai-player/player.py, repositories/anton-abyzov/farstick/examples/ai-player/controls.json, repositories/anton-abyzov/farstick/examples/ai-player/lessons.json | Test: cd repositories/anton-abyzov/farstick && python3 examples/ai-player/player.py
