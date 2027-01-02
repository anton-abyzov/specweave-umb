## Persi 1.3.36

### Highlights

- Host Shared Desktop on Linux and unlock it from an approved device
- In Full access mode, Git work for the task no longer needs approval
- Persi now detects and links project copies by default

### Improvements and fixes

- Activity lights keep moving while you work in the preview
- Smaller tool results for threads, clearer refusals
- Advisor tries the next provider if sandboxing is unavailable
- Reduce repeated background work on busy machines

### Verify your download

- macOS: signed with an Apple Developer ID and notarized (`spctl -a -vv /Applications/Persi.app`).
- Windows: signed by EasyChamp, Inc. with Azure Trusted Signing (`Get-AuthenticodeSignature .\Persi-<version>-x64.exe`).
- Linux: each AppImage and .deb has a GPG signature (`.asc`) by `specwithcode-release-key.asc`.
- Every file: SHA-256 in `SHA256SUMS` (macOS, CLI) and `SHA256SUMS-windows-linux` (signed, `.asc`), and a build provenance attestation (`gh attestation verify <file> --owner anton-abyzov`).

Steps: https://github.com/anton-abyzov/persi/blob/main/docs/user/install.md#verify-a-download
