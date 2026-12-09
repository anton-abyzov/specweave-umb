# web-a group 9 cross-check (chunk-41 to chunk-45)

Delete rows: 368. Sampled: 46 (every ~10th with varying offset, plus all each-row rows seen). Reversed: 0. Agreement: 100%.

Spot-verified against code: the IME Enter / Cmd+Enter duplicate (composer-logic.test.ts rows 247-248 cover isComposing and keyCode 229), the rename Escape twin (SidebarChatRow.rename.test.tsx:137), and the unchanged-title rename (a no-op close, no write). Other sampled rows are copy-style, mock-mirror, trivial or each-row with surviving twins, and touch no high-consequence path.
