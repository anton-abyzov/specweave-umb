# Cross-check web-a group 4 (chunk-16 to chunk-20)

Sampled 23 delete rows (every ~9th with offsets, plus each-row rows), spread across chunks 16-20 and categories copy-style, duplicate, each-row, trivial, mock-mirror, exotic-edge. Reversed 1. Agreement 22/23 (96%).

Reversed:
- chunk-19, apps/web/src/components/settings/BrowserLinkTargetSetting.test.tsx, BrowserLinkTargetSetting, "resets to the default browser", occurrence 1. It is the only test that the reset button writes the paired patch (browserLinkTarget "system" plus browserExternalTarget null). A half reset leaves a stale profile pick. The literals come from the component, not the test, so it is not a mock-mirror.

Borderline but agreed: AgentInstructionsSettings "sets workflow mode" (twin response-style select-to-update test is kept).
