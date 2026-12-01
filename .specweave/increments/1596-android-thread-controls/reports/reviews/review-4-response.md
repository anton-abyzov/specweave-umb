# Round 4 response

Fixed in `a79e84bbe`:

- High, replica failure cleared the journal: a `continueHere` failure now releases the thread only for `not_found`, the destination's own "no checkpoint here" refusal. Every other code, including `failed`, stays in doubt. The test now feeds `failed` and expects doubt.
- Medium, Refresh missing: the handoff sheet treats any `handing-off` read as in doubt, with or without a returned thread, so the status and Refresh stay on screen.

Accepted as a limit:

- Medium, refusal recovery after a restart: when storage cannot clear the note, it cannot record the refusal either, so after a restart the thread stays in doubt. That is the safe side; nothing is sent twice. Documented at `LiveEngine.refusedHandoffs`.

Checks at `a79e84bbe`: `./gradlew test :app:assembleDebug :app:assembleDebugAndroidTest :app:lintDebug :app:bundleRelease` (wire 76, transport 84, sync 207, app 83, 0 failures).
