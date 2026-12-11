# DeepSeek picker verification

On December 10, 2026, the headless Persi preview rendered ModelPickerUsageBand from the worktree with a synthetic DeepSeek account. The component received the real modelAvailability and availabilityText results. The screenshot uses fixture amounts. It does not disclose the owner's balance.

The browser rendered “4.2500 USD remaining (1.0000 granted, 3.2500 topped up). Checked just now. DeepSeek reports granted credit in currency. It does not provide a remaining free-token count.”

The focused modelAvailability and ModelUsage suites passed 31 tests. They cover preserved decimals, zero granted credit, currency, unavailable balance, account switching and the per-token badge. The usage read controls the displayed text. It grants no automatic spending permission.

The second headless screenshot exercises the same component with a synthetic Antigravity tier and two model-scoped buckets. The rendered band shows the tier, unknown account email, separate percentages and both reset intervals. These fixture amounts and times are unrelated to live account readings. The model-scoped band unit suite passed eight tests.
