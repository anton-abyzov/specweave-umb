Verdict: ship

# Closing review of 1300, GPT-6.2 Sol (Codex), round 5

Reviewed specwithcode `c5600d838` (PR #1160 head, merged as `cf15d0901`) on top of `b2c446c68` (PR #1127).

Round 1 at `b2c446c68`: fix first. AC-18 raw locale in the macOS transcription span; AC-17 a foreign-script sentence beside real words survived; AC-16 a `Specweave` override missed the `spec wave` alias.

Rounds 2 to 4 tightened the fixes: the foreign-script filter now drops, in each stretch between the pinned language's own letters (Latin always allowed) or digits, everything from the first foreign letter on, so numbers, symbols and marks stay (`3.14`, `C++.`, `café.`, `…`); the trace language is one ISO 639 code named by `Intl.DisplayNames`, never a region; a built-in alias follows whichever of the person's lines says something; a bracketed text with a digit is speech, not a sound tag.

Round 5 at `c5600d838`: no confirmed fail-open regression. Low, plausible: an injected `[Music 2]` would now pass; neither checked Whisper noise corpus contains a digit-bearing tag.

- AC-01 to AC-11: not built as written; accepted skips T-01 to T-05, superseded by 1321 and PR #234 (owner, November 24, 2026).
- AC-12 met: T-07, 0 of 8 non-speech samples returned text on the Minisforum.
- AC-13 met: Linux uses the chosen or system language; detection is an explicit choice.
- AC-14 met: T-07, median 3.45 s to 1.09 s on the Minisforum.
- AC-15 met: `apps/desktop/src/ipc/methods/voice.ts:478` feeds built-ins into hints and correction.
- AC-16 met: vocabulary tests cover precedence, casing and aliases.
- AC-17 met: exact-head probes keep spoken amounts and drop stock tags, sign-offs and foreign-script text.
- AC-18 met: `apps/desktop/src/ipc/methods/voice.ts:459,593,615` trace one language code for transcription, local and ElevenLabs replies.
