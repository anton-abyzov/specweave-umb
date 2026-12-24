# Claude for Apple Watch: what exists and how it works (December 3, 2026)

Research for increment 1630. Clean-room: behaviour only, from public sources. No code, artwork, logos or text of theirs is used in our app.

## What was released

Anthropic released **Claude for Apple Watch** on December 1, 2026. It is the consumer Claude app, shipped inside the Claude iPhone app (`com.anthropic.claude`, App Store id 6473753684). It is **not a Claude Code app**: no official source mentions Claude Code, coding sessions or remote control on the watch. Third-party apps (ClaudeWatch, Rover, Tempo, Usage for Claude) monitor Claude Code or usage; none is from Anthropic.

Sources:

- Changelog, "Claude is now available on Apple Watch", Generally available December 1, 2026: https://claude.com/changelog/claude-comes-to-apple-watch
- Help article "Use Claude for Apple Watch": https://support.claude.com/en/articles/18637277-use-claude-for-apple-watch
- App Store listing (version 1.261202.19 on December 3, 2026; "Requires watchOS 26.0 or later"): https://apps.apple.com/us/app/claude-by-anthropic/id6473753684
- 9to5Mac, December 1, 2026: https://9to5mac.com/2026/12/01/anthropic-just-released-the-first-claude-app-for-apple-watch/
- Gadgets & Wearables, December 1, 2026: https://gadgetsandwearables.com/2026/12/01/claude-apple-watch-app/
- Designer's post on X (Robert Bye, December 2, 2026, has media, not fetched): https://x.com/RobertJBye/status/2127960837868634450

## Real screenshots collected

Three published images, kept outside Git in the thread folder `research/claude-watch/untrusted-downloads/`:

| File | Screen | Source |
|---|---|---|
| `9to5-a.webp` | Home: wordmark, gear, "New session" pill, "Recents" list | https://9to5mac.com/wp-content/uploads/sites/6/2026/12/416x521bb-2.webp (App Store watch screenshot republished by 9to5Mac) |
| `9to5-b.webp` | Voice session, "Talking" | https://9to5mac.com/wp-content/uploads/sites/6/2026/12/416x521bb.webp |
| `changelog-thinking.png` | Voice session, "Thinking" | https://assets.claude.com/b28d7a728575a9a07792f44c01cb6eaa595cf875.png |

No published image was found of the approval card, the settings screen, the complication or the "Looking for iPhone…" state. Those screens are known from the help article's text only.

## Added source: post on X by Edwin Arbus (December 3, 2026)

Asked for by the owner. Read from X's public embed data, no sign-in, no human check met.

- Post: https://x.com/edwinarbus/status/2128557115824542162 by **edwin (@edwinarbus)**, verified account, December 3, 2026, 1:28 PM EST. Text: "I freaking love Claude on my wrist. It has widgets/complications so it's super handy on the watch face! It's sooo fast too. (Video below was a live interaction with @StuartJRitchie!)". His role is not stated in the data read; treat him as a user account, not as an official source.
- It quotes the official post by **Claude (@claudeai)**, December 3, 2026, 10:11 AM EST, https://x.com/claudeai/status/2128507514912407674: "Claude is now on Apple Watch. Start a voice conversation from your wrist, or continue a recent one. Available on all plans. Update the Claude app on your iPhone to get started." with a 7.5 s product video.

Media, kept outside Git in `research/claude-watch/untrusted-downloads/x-edwinarbus/`:

| File | What it shows |
|---|---|
| `photo.jpg` | A real watch face (Wednesday, December 2, 7:51) with a rectangular complication: the Claude mark, "Voice Chat", "Talk to Claude" |
| `video.mp4` (18.8 s, real watch on a wrist, captions burned in) | One live voice exchange, start to end |
| `official.mp4` (7.5 s, rendered) | The session screen cycling Talking, Listening, Thinking |
| `frames/sheet-1.jpg`, `frames/official-1.jpg` | One frame per second of each video |

What the videos add (observed):

- The session has a third state, **"Listening"**: the line is flat (dotted in the render) while silent and becomes a bar waveform over the blob while the person speaks. So the three marks are: bars (Listening, person speaking), loop (Thinking), squiggle (Talking).
- The exchange is hands-free and continuous: after the spoken reply the screen returns to "Listening" by itself, with no tap.
- The system's orange microphone indicator sits beside the clock for the whole session, so the microphone stays open.
- Timing in the live clip: the question ends at about 5 s, "Thinking" lasts about 1.5 s, the reply is spoken from about 7 s to 15 s.
- The request carried out an action: "can you let them know I'm running 5 min late?" was answered "I've let Stuart know you're late." No approval card appeared in the clip (the chat may be set to Auto, or the tool was already allowed; not known).
- The mute and end buttons and the gear stay in place in every state.

Still not seen anywhere: the approval card, settings, the "Looking for iPhone…" state and the small complication families.

Effect on our design: the session returns to listening by itself after a reply (our session reopens dictation after speech ends when "Hands-free" is on), and the rectangular complication carries a title and one line.

## Observed (from the sources above)

**Home.** Wordmark top left, clock top centre, round gear button top right. One wide accent-coloured pill, "New session", with a waveform glyph. Below it a "Recents" heading and rounded rows: chat title, relative time ("40 minutes ago"). Tapping a row resumes that chat with its context.

**Voice session.** Black screen. Clock top left, gear top right. In the centre an accent blob with a hand-drawn white line through it that changes shape by state; a one-word state label under it. Published states: "Thinking" (line makes a loop), "Talking" (line makes a waveform). The help article says the screen shows whether Claude is listening, thinking or talking. Bottom left: round dark microphone button (mute). Bottom right: round red button with a cross (end). Volume is changed during the conversation (the article does not say how; the Digital Crown is the likely control). If music or a call interrupts and the conversation does not continue, a "Resume" control appears.

**Approval card.** When Claude needs permission to use a tool, the watch shows a card. "Show details" opens the request. Choices: "Allow once", "Always allow", "Decline". For location, calendar and reminders only "Allow once" and "Decline". "Always allow" for a connected tool applies everywhere the account is used. In English the request may also be asked aloud and answered by saying yes or no. In chats set to Auto some actions run without asking.

**Settings.** Voice, language, speed and model. An "On this device" section shows a row when a system permission is missing.

**Complication.** A watch-face complication starts voice mode (9to5Mac).

**Connection and sign-in.** No sign-in on the watch: it signs in through the paired iPhone, which must have the current Claude app and be signed in. The account gets a "new Apple Watch" email. The watch then works without the iPhone on Wi-Fi or cellular. About every 14 days it needs the iPhone nearby to sign in again. "Looking for iPhone…" is the state when it cannot. Signing out on the iPhone signs the watch out. A lost watch is ended from claude.ai > Settings > Account.

**Limits.** watchOS 26 or later. All plans; off by default for Enterprise; not for HIPAA, CMEK, FERPA, Chat-off or Mobile-blocked organizations. Calendar and reminders are read-only.

## Inferred (not confirmed)

- The watch holds its own credential issued through the iPhone (it works standalone and is listed as its own session). Medium confidence.
- Voice runs as a streamed audio session directly from the watch to Anthropic's service (standalone use over cellular; states listening/thinking/talking). Medium confidence.
- It is a SwiftUI watchOS app embedded in the iPhone app, with a WidgetKit complication. High confidence for the embedding (App Store lists Apple Watch under one app); the UI toolkit is a guess.

## Unknown

- The binary. **It was not inspected.** A watchOS app is delivered only through the App Store to a signed-in Apple ID and is FairPlay-encrypted. Getting it would need the user's Apple ID and decrypting it would bypass DRM; both are outside what the rea skill and this task allow. REA was therefore not run on the app; every statement above comes from public pages and published screenshots.
- Wire protocol, audio codec, token storage, how the 14-day renewal works, haptics, notification behaviour, Smart Stack, Action button, double tap. No source mentions them.

## Behaviour spec for our app (clean room)

What we take is the concept and the layout pattern, in SpecWithCode's own brand, text and code:

1. **Home**: product name, gear, one wide primary button that starts talking to a coordinator, then lists. Ours adds a "Needs you" list above "Recent", because answering waiting threads is the main job of a SpecWithCode remote.
2. **Session**: a central state mark with a one-word state (Listening, Thinking, Talking), a microphone button bottom left, a red end button bottom right, gear top right.
3. **Approval card**: the request in a sentence, "Show details", then the choices the machine offers.
4. **Settings**: who "New session" talks to, spoken replies, speaking speed, and a connection row.
5. **Complication**: opens a new session.
6. **Sign-in**: none on the watch.

Where ours differs, and why:

| Topic | Claude | SpecWithCode 1630 |
|---|---|---|
| Who it talks to | Claude chat | Percy or a project coordinator on your own machines |
| Network | Standalone on Wi-Fi or cellular, own credential | Through the iPhone app (WatchConnectivity). The watch holds no credential, so nothing changes in sign-in. Standalone is a later decision because it adds a credential on the watch |
| Voice in | Live audio stream | System dictation. watchOS has no Speech framework (checked in the watchOS 27.2 SDK) and our machines take text |
| Voice out | Streamed speech | The reply text spoken on the watch with the system voice |
| Model switch | In settings | Not in 1630 |
