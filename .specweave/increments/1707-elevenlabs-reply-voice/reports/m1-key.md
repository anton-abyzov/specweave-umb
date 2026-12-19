# T-05: owner's ElevenLabs key on m1

Date: December 7, 2026. Machine: m1 (MacBook Pro M1 Max).

## Version

- Installed: `1.1.53` (server reports `serverVersion` 1.1.53).
- Pending: `SpecWithCode-1.1.59-arm64.zip` already downloaded by the app's updater; 1.1.59 is the current Latest release.
- Not applied: m1 had 5 running turns (`orchestration_v2_projection_provider_turns` status `running`), so the update was left to the app's own quiet-moment install. Nothing was forced.

## Voice settings (no key values)

| Field | Before | After |
|---|---|---|
| `voice.provider` | unset (default, built-in) | `elevenlabs` |
| `voice.elevenLabsVoiceId` | unset | `EXAVITQu4vr4xnSDxMaL` (Sarah) |
| `voice.elevenLabsApiKey` in `settings.json` | redaction marker, 6 chars (an older key was already in the secret store) | redaction marker, 6 chars (`••••••`), not plaintext |

## How it was set

- Key source: the owner's Obsidian note `ElevenLabs api key token.md`, line 16, one `sk_` token of 51 characters.
- A script read the key from the note and the credentials from stdin and sent it with `server.updateSettings` `{ patch: { voice: { provider, elevenLabsVoiceId, elevenLabsApiKey } } }` over the running server's WebSocket (`127.0.0.1:8319`). The key never appeared in a command argument, log or output.
- Auth: `specweave-studio auth session issue` refuses while the app runs, so the script used a CLI pairing (`specweave-studio pair --ttl 2m`, scopes `settings:write`, `orchestration:operate`, `orchestration:read`, label `1707-T05 voice key`), exchanged it at `/oauth/token`, and revoked its own session at `/api/auth/session/revoke` afterwards (HTTP 200). No auth rule or grant changed.
- The RPC reply returned the key redacted (not `sk_`).

## Synth receipt

- `voice.synthesize` with `{ text: "Hi, I'm Persi.", language: "en" }` returned MP3 audio: 16,761 bytes.
