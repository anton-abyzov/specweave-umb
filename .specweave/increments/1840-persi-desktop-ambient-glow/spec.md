# Persi desktop ambient glow and typography

## Problem

The desktop shell separates projects, conversation and threads with flat neutral fills. Anton wants to see whether light behind the panes can help distinguish depth while keeping the conversation easy to read.

## Scope

Compare the installed desktop renderer on synthetic data with a working design study. Limit this branch to review material. Defer product changes until Anton chooses a direction.

## Acceptance Criteria

- [ ] AC-01: A reader can compare current and proposed layouts in light and dark, adjust the light and see an opaque version.
- [ ] AC-02: The study exposes keyboard focus, selection, thread content, composer and settings with named controls.
- [ ] AC-03: The review includes measured text and control contrast, component decisions and a reversible rollout.

## Approach

Capture an isolated local fixture. Give each pane a thin lit edge. Keep light static in the background, with no blur on scrolling content. Use iris for actions and gold for selection. Document changes per component, test the preview and keep implementation separate.

## Decisions

### Asked

Anton wants to review the design before any broad product change.

### Defaulted

Keep native type and current theme overrides. Offer a subtle preset and an off switch. Preserve the three-pane workflow.

### Open

Anton chooses the shipping treatment after reviewing this study.

## Tasks

### T-01 Compare the shell and verify the proposal

- AC: AC-01, AC-02, AC-03 | Files: .specweave/increments/1840-persi-desktop-ambient-glow/reports/ | Test: node .specweave/increments/1840-persi-desktop-ambient-glow/reports/check.mjs
