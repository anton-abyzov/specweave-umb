# Rounds 5 and 6 response

Rounds 2 to 6 kept swinging between two failure modes: the phone holding a handoff in doubt forever, and the phone inferring "nothing moved" from a typed failure or a source snapshot that later proved unreliable (`busy` from a peer that lost the source, an empty snapshot from an unreadable store, `failed` passed back by a source).

The iPhone app is the spec for this lane. It keeps every failure after dispatch in doubt until the source confirms the move. Android now does the same, with two releases that are proven rather than inferred:

- the request never left the phone (`TransportException.Closed(sent = false)`), and
- the machine refused it before running it (`EnvironmentAuthorizationError` from the RPC middleware).

The answered-note reconciliation, the replica `not_found` release and the typed-failure-plus-snapshot release are removed.

A lock is resolved by the person, not by inference: the in-doubt handoff sheet has "Forget this handoff" with a confirmation that says to check the machines first. It sends nothing; the source's own hold still guards the thread and the server checks again on the next handoff. Test `onlyAProvenRefusalReleasesAHandoffAndThePersonCanForgetTheRest` covers both releases, typed failures staying in doubt with a ready source, and forgetting.

Kept from earlier rounds: the lease-held check, the saved continuation on reopen and on a failed status read, Refresh shown whenever in doubt, the failed-save rollback, and the in-memory retry of a failed clear.
