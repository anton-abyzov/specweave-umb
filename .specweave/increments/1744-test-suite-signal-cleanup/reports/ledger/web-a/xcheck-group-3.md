# xcheck web-a group 3 (chunk-11..15)

Sampled: 33 delete rows (all each-row and copy-style/duplicate/trivial picks across chunks 11-15; no wrong-title rows present).
Reversed: 1. Agreement: 32/33 (97%).

Reversed:
- chunk-15, UsageLimitRecoveryBanner.test.tsx, `manual fallback availability %s is selectable: %s`, 1/row6 (excluded). `canSelectManualFallback` has a separate `excluded` term; no kept test asserts an excluded model stays manually selectable (the reason-string test is itself deleted). A regression blocks a user's manual fallback choice.

Noted, not reversed: ProviderModelPicker `antigravity` row (shares an `||` term with opencode in the selected-model fallback; minor label effect); UsageLimitRecoveryBanner rows 2 and 4 (unverified, full) are likewise separate `||` terms but share the same outcome as kept rows.
