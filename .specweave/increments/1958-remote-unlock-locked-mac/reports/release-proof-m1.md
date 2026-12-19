# Persi remote unlock release evidence

On December 19, 2026, GitHub published [Persi v1.3.11](https://github.com/anton-abyzov/persi/releases/tag/v1.3.11) at 3:17:42 a.m. EST. This is the first published version containing the final merge from [#1876](https://github.com/anton-abyzov/persi/pull/1876).

## Release and package verification on M5

The read-only command `bash scripts/release/request-release.sh --released 6efd33b851a785b804b25a457e757309d5d7f967` exited 0.

```text
6efd33b851a785b804b25a457e757309d5d7f967 is released in v1.3.11
```

GitHub's [comparison with the tag](https://github.com/anton-abyzov/persi/compare/6efd33b851a785b804b25a457e757309d5d7f967...v1.3.11) confirms that the merge is an ancestor of tag commit `2ac073960a21435fe54940fa45c2f9f9850666fc`. None of the five later commits changed the screen control or screen sharing files.

| Item | Evidence |
|---|---|
| ARM64 release | The [ZIP](https://github.com/anton-abyzov/persi/releases/download/v1.3.11/Persi-1.3.11-arm64.zip) and [disk image](https://github.com/anton-abyzov/persi/releases/download/v1.3.11/Persi-1.3.11-arm64.dmg) were published. The downloaded ZIP contains 186,216,726 bytes. Its SHA-256 matched the release asset digest `178eb9fbd4d481a5011b9a5221f52c7bbdd60605ee2228d1c55cfa0fbe692391`. |
| Bundle | The ZIP's `Persi.app/Contents/Info.plist` reports version `1.3.11`. |
| Helper | The archive member `Persi.app/Contents/Resources/screen-control/studio-screen-control` has SHA-256 `1f8ef9b2bde22aa8e897eaa10a32db97b271138ff6429a16b0ba8a57941a8340`. |
| Signature | `codesign --verify --strict` passed. The signer was `Developer ID Application: EasyChamp, Inc. (NMCB2JZ7QG)`. The identifier is `studio-screen-control`. |
| Architecture | `lipo -archs` reported `arm64`. This package does not establish an Intel build. |

The [review and merge record](./review.md) names the reviewed application commit `e84437224143679506dffbef6f48d2d7acb29ea8`. SpecWeave's proof resolver found [22 successful GitHub checks](https://github.com/anton-abyzov/persi/actions/runs/50455493587/job/155686697015) for that clean application checkout and accepted them for both configured application commands.

## Packaged helper on M1

Live validation remains pending. The earlier [Tier 1 spike](./lock-spike-m1.md) used a separate test program. Its results do not establish the behavior of the released binary.

## Proof limit

Only the owner can demonstrate a full password unlock from M5 to M1. No real login password is needed for the automated checks.

## Paired session remains unverified

After publication, the owner reported a disabled Request control button. The viewer was still running `1.3.2`, with the `1.3.11` download in the updater cache. Its running client lacks the lock-screen opt-in and Unlock panel. The matching-time session receipt indicates a successful machine-link announcement and no control. It does not identify the host or confirm any host grant.

The [compatibility and negotiation tests](./negotiation-e844372241.log) passed 74 checks across five files. In particular, an older viewer stays on its locked notice even with an upgraded host and all permissions. Existing control approvals carry no automatic Can unlock permission. A successful interactive sign-in and resumed desktop on the owner's paired machines remain unverified.
