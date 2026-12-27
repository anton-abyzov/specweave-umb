<!-- specweave review: reviewer=muse-wonder-full-1.0 model=muse-wonder-full-1.0 family=meta author=unknown depth=standard repo=repositories/anton-abyzov/specwithcode base=3c29c40758eba034afac054c02860952a456b1cc head=f59a278a3 at=2026-11-28T19:02:41.629Z -->
# Security review, PR #1038 (viewer machine names)

Reviewer: Muse Wonder Full 1.0 (meta), reasoning effort high. Commit read: `f59a278a3`.

Verdict: ship

## No impersonation path found

A machine link is stored only when all of these hold:
- the device presenting the vouch holds the window key it names;
- the vouch is not self-signed;
- it is addressed to this machine and is fresh;
- the issuing machine is in this machine's own fleet file or nickname map;
- the vouch is signed by the key of a live worker session this machine minted for the issuer, with the coordinator principal it set at mint.

Other checks:
- A vouch and a DPoP proof cannot be confused, in either direction.
- No agent session can obtain a vouch. MCP clients get 401, and `isOwnApp` excludes coordinator, Connect, phone and bound-device sessions.
- AC-08 holds, and names feed no decision about who may view or control.
- Desktop HTML escapes every name.
- Downgrade is safe.

## Minor

- A stored link is never re-proven. This means a stale name, not forgery.
- Relinking to another machine happens silently.
- The vouch endpoint signs any `window` its own app asks for. This is safe because the link step binds the presenter.
- Settings grant rows keep a machine snapshot until the device's next view.

## Nits

- Native Touch ID prompt text is not cleaned of bidi characters.
- A vouch can be replayed within about 420 seconds.
- Neither endpoint is rate limited.
- The name wait is memoized even after it times out.
- `signStatement` is a general-purpose signing entry point; keep it narrow.
- Tests are missing for an expired-only worker row and for a relink.
