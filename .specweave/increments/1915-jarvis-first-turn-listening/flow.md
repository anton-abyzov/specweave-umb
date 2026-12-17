# Persi Jarvis setup and first request

December 17, 2026. Revised with subscription design input from the second model and the four setup owners. The setup dialog treats the shortcut as a test until the dialog closes.

| Step | Action | Evidence shown |
| --- | --- | --- |
| Welcome | Turn on Persi Jarvis or Continue | An optional, explicitly requested voice check can prove this Mac recognized the test phrase. End with “The microphone is off.” No command runs. |
| Choose a model | Continue | “Saved” means a configuration exists. “Connected” means the server listed models and, for OpenRouter, accepted the key. “Reads pictures” requires a correct answer to the test picture. |
| Access on this Mac | Check again, Continue or Continue without Hear | Report actual macOS grants. Act and See are required. Hear needs both Microphone and Speech Recognition. |
| Shortcut and speech | Continue | “Shortcut works” and “This was a test. Nothing started.” Reply speech stays optional. |
| Review | Agree and start listening, or Agree and start with typing | The summary names the actual recipients and permissions. The Voice row uses the same Hear result as the button and reports the reply mode separately. Omit “Agree and” after consent. Recheck both grants. A typing choice never escalates. |
| First request | Speak or type in the bar | The first recognized request or the first typed keystroke closes the one-shot mic. Only the shortcut or an explicit mic click can open it again. |

A matching model shows “Model found. Check that it can read pictures.” Only a correct synthetic number earns “Model found. It read the number in the test picture.” The check never captures the screen, clicks a control or proves a live request. Use status for routine hints and progress. Reserve alerts for problems.

Use sentence case, Back on the left, Continue on the right and Done in subviews. Use Retry for a failed load. Pair icons with words and semantic tokens. Ready means proven, Needs you means action required, Not allowed means explicitly denied, Optional means skippable. Use Checking… while busy. Use gold only for highlights. Describe failures and fixes inline in one or two lines with the error token and alert role. Use the warning token and status role for optional cautions. Name what was tested. Keep tests separate from live commands.

Below the final button, explain one request and the typing alternative, or state the mic is off. Do not promise automatic listening in the absence of either grant. Neither a permission grant nor an ordinary start arms a turn.

| Bar state | Text and visual signal |
| --- | --- |
| Starting mic | Wait for the engine. Typing is available. |
| Listening | Say what you want or type. Three bars and a breathing iris ring, 1.6 seconds per cycle. |
| Hearing you | Taller bars follow sound energy. Reduce Motion gives fixed short or tall bars and a steady ring. |
| Your words | Show live recognition in the bar, separate from the typed draft and the reply window. |
| Thinking | Turn the one-shot mic off before processing. Show the real mic state alongside progress. |
| Mic off | Slashed microphone. Use the shortcut, click the mic, or type. |
| Mic stays on | Clicking the mic from its normal off state enables continuous voice until turned off or stopped. Distinct pinned dot. |
| No speech heard | After eight seconds the mic is off. Click the mic to retry one request or type. |
| Mic or speech not allowed | Name the missing permission and its System Settings pane. Offer typing. |
| No mic, mic failed or recognition failed | Name the failure, give a fix or retry, and keep typing available. |

Keep recovery text visible even with the field open. The mic is round and has a short VoiceOver action name plus help. Turning the microphone off leaves the action and typing available. The separate Stop capsule ends the action and session. Pressing Esc twice does the same.
