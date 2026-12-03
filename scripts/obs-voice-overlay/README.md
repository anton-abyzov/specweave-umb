# OBS voice overlay (M5)

An orange glow around the face while Wispr Flow is dictating, and optional live captions. Speech is recognized on this Mac by Apple's English model. Nothing is saved or sent out.

Use it: in OBS, open the "Voice overlay" dock (Docks menu) and press Off, Glow only, Captions while dictating or Captions always. It starts on Glow only, and goes back to it when OBS quits.

Captions listen to the Shure directly, so muting OBS does not stop them. Press Off or Glow only. Viewers see everything you say while captions are on.

- Install or update: `bash install.sh` (macOS may ask for the microphone again after an update)
- Test without the microphone: `bash install.sh --self-test`
- Add to scenes, with OBS open and idle: `uv run scenes.py` (check with `--check`, remove with `--remove`)
- Remove the helper: `bash install.sh --uninstall`

After the very first web source is added, restart OBS once so its browser starts.

## Put OBS back as it was on December 3, 2026

Quit OBS first. This also drops any later scene changes.

```bash
B=~/Movies/OBS/backups/2026-12-03-before-voice-overlay
cd ~/Library/Application\ Support/obs-studio
cp -Rp "$B/basic/." basic/
cp -p "$B/user.ini" user.ini
```
