#!/bin/bash
# install.sh              build and start the helper at login
# install.sh --self-test  test it on a synthetic voice, without the microphone
# install.sh --uninstall  stop and remove the helper
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
app="$HOME/Applications/OBS Voice Overlay.app"
label=com.antonabyzov.obs-voice-overlay
plist="$HOME/Library/LaunchAgents/$label.plist"
if [ "${1:-}" = --uninstall ]; then
  launchctl bootout "gui/$UID/$label" 2>/dev/null || true
  rm -f "$plist"; rm -rf "$app"; echo removed; exit 0
fi
build() {
  mkdir -p "$1/Contents/MacOS" "$1/Contents/Resources"
  swiftc -O -swift-version 5 "$here/main.swift" -o "$1/Contents/MacOS/obs-voice-overlay"
  cp "$here/overlay.html" "$here/control.html" "$1/Contents/Resources/"
  cat > "$1/Contents/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>CFBundleIdentifier</key><string>$label</string><key>CFBundleName</key><string>OBS Voice Overlay</string>
<key>CFBundleExecutable</key><string>obs-voice-overlay</string><key>CFBundlePackageType</key><string>APPL</string><key>LSUIElement</key><true/>
<key>NSMicrophoneUsageDescription</key><string>Shows live captions in OBS when you turn them on. Speech is recognized on this Mac and never saved.</string>
<key>NSSpeechRecognitionUsageDescription</key><string>Shows live captions in OBS. Speech is recognized on this Mac.</string></dict></plist>
P
  codesign -f -s - "$1" 2>/dev/null
}
if [ "${1:-}" = --self-test ]; then
  t="$(mktemp -d)"; pid=; trap '[ -z "$pid" ] || kill $pid; rm -rf "$t"' EXIT
  build "$t/t.app"
  say -o "$t/v.wav" --data-format=LEI16@16000 "The quick brown fox jumps over the lazy dog while the band plays on stage."
  "$t/t.app/Contents/MacOS/obs-voice-overlay" --test-file "$t/v.wav" & pid=$!
  u=http://127.0.0.1:47812; for _ in $(seq 50); do curl -s "$u/control" >/dev/null && break; sleep .1; done
  [ "$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: evil.test:47812' $u/control)" = 403 ]
  [ "$(curl -s -o /dev/null -w '%{http_code}' -H 'Sec-Fetch-Site: cross-site' $u/events)" = 403 ]
  [ "$(curl -s -o /dev/null -w '%{http_code}' -X POST "$u/mode?always")" = 403 ]
  # A header hidden in a plain-text body, as any web page can send, must not count.
  [ "$(curl -s -o /dev/null -w '%{http_code}' -H 'Content-Type: text/plain' --data-binary $'X-Overlay: 1\r\n' "$u/mode?always")" = 403 ]
  [ "$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'X-Overlay: 1' -H 'Sec-Fetch-Site: cross-site' "$u/mode?always")" = 403 ]
  [ "$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'X-Overlay: 1' -H 'Origin: https://evil.test' "$u/mode?always")" = 403 ]
  [ "$(curl -s -o /dev/null -w '%{http_code}' -H 'Origin: https://evil.test' "$u/events")" = 403 ]
  [ "$(curl -s -o /dev/null -w '%{http_code}' -X POST -H 'X-Overlay: 1' -H 'Sec-Fetch-Site: same-origin' -H 'Origin: http://127.0.0.1:47812' "$u/mode?glow")" = 200 ]
  curl -sN -m 12 "$u/events?overlay" > "$t/off" & o=$!; sleep 1; kill $o; wait $o 2>/dev/null || true
  grep -q '"mode":"glow"' "$t/off"; ! grep -q '"mic":true' "$t/off"
  curl -sN -m 12 "$u/events?overlay" | while IFS= read -r l; do echo "$(date +%s) $l"; done > "$t/on" & o=$!
  sleep .5; curl -s -X POST -H 'X-Overlay: 1' "$u/mode?dictation" >/dev/null; wait $o || true
  n=$(grep -o '"text":"[^"]\+"' "$t/on" | sort -u | wc -l | tr -d ' ')
  echo "caption updates: $n"; tail -2 "$t/on" | head -1 | cut -c1-200
  [ "$n" -ge 3 ]; grep -qi 'brown fox' "$t/on"
  sleep 12; curl -s -X POST "$u/none" >/dev/null; curl -sN -m 1 "$u/events" > "$t/end" || true
  grep -q '"mode":"glow"' "$t/end"
  echo "self-test passed"; exit 0
fi
# Never restart the helper under a live stream or recording.
if pgrep -xq OBS; then uv run -q "$here/scenes.py" --idle || { echo "OBS is live or could not be checked; nothing changed"; exit 1; }; fi
launchctl bootout "gui/$UID/$label" 2>/dev/null || true
build "$app"
cat > "$plist" <<P
<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>Label</key><string>$label</string><key>ProgramArguments</key><array><string>$app/Contents/MacOS/obs-voice-overlay</string></array>
<key>RunAtLoad</key><true/><key>KeepAlive</key><true/><key>ProcessType</key><string>Interactive</string></dict></plist>
P
launchctl bootstrap "gui/$UID" "$plist"; echo installed
