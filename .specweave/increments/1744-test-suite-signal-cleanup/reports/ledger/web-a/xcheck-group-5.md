# Cross-check web-a group 5 (chunk-21 to chunk-25)

Sampled 24 delete rows across all five chunks (each-row, duplicate, copy-style, mock-mirror, trivial, 17 read in full against production code, the rest judged from the ledger reason plus the neighbouring kept cases). Reversed 1. Agreement 23/24 (96%).

Reversed:
- chunk-22, `MachineColor.test.tsx`, MachineColorButton, "keeps the computer name when none was chosen": the ledger twin is the pick-saves case, but that case has a nickname set. This one covers the `custom ?? ""` branch in `MachineColor.tsx` pick(), which writes the machine identity with no nickname. Different branch, writes settings.

Agreed deletes of note: MessagingSettings row2 (automated label comes from `projectListVisibility.ts`, same disabled-save branch); MachineRemoteControl connecting row (phase !== connected, same as disconnected); Keybindings Tab/F5 rows (same path through keybindingFromKeyboardEvent).
