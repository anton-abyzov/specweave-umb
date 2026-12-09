# Cross-check group 10 (web-a, chunk-46)

Sampled 14 of 23 delete rows (rows 1-7, 9, 11, 15, 16, 18, 22, 23). Reversed 1. Agreement 13/14 = 93%.

Reversed: `useConversationFollow.test.tsx`, "useConversationFollow through a window resize" > "keeps a following reader at the end through a resize". The cited twin (browser-scroll case) does not exercise the resize path. The other two resize cases cover the paused reader only, so a following reader losing the end on resize would go unseen.

All other sampled rows are copy, label, ordering, static-href or mock-mirror cases, or have a real twin.
