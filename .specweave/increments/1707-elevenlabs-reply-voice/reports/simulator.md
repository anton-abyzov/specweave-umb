# Persi reply voice on iPhone and Apple Watch

The iPhone 17 Pro Simulator on m4 ran iOS 27.2. The sample-data Settings test opened the reply voice editor and found the saved-key indicator. All credentials and voices in this fixture are synthetic. The hosted phone and companion Watch Simulator builds succeeded.

| Check | Evidence on m4 |
| --- | --- |
| iPhone audio playback, interruption, timeout and fallback, seven tests | /Users/antonabyzov/.specwithcode/m4/evidence/1707/playback-tests.log |
| Watch bridge, 22 tests including chunking and lock refusal | /Users/antonabyzov/.specwithcode/m4/evidence/1707/1707-watch-test.log |
| Voice settings, 11 tests | /Users/antonabyzov/.specwithcode/m4/evidence/1707/settings-sample-tests.log |
| Server key redaction and sparse updates | /Users/antonabyzov/.specwithcode/m4/evidence/1707/server-settings-key.log |
| Watch build with decoder fallback | /Users/antonabyzov/.specwithcode/m4/evidence/1707/1707-watch-fallback-build.log |
| Settings UI test | /Users/antonabyzov/.specwithcode/m4/evidence/1707/ui-test.log |

Physical iPhone and Watch playback remains unverified. The repository's iPhone CI checks layout. Distribution to the owner uses a separately numbered TestFlight archive with the Watch companion embedded.

## Simulator playback and Settings

The host-app test submitted the phrase “Here is your reply from Persi.” to ComputerVoiceSpeaker twice. With a synthetic spoken MP3, AVAudioPlayer reached its completion callback and the local voice count was zero. With an empty audio result, SystemVoiceSpeaker finished the same phrase and the local voice count was one. Both ran with the production speaking audio session. The Settings test replaced the sample computer's fake key and captured the Saved state with the key field cleared.

- Simulator result bundle: /Users/antonabyzov/.specwithcode/m4/evidence/1707/fixed-callback.xcresult
- Test and audio completion log: /Users/antonabyzov/.specwithcode/m4/evidence/1707/fixed-callback.log
- Settings screenshot: /Users/antonabyzov/.specwithcode/m4/evidence/1707/iphone-reply-settings.png
- Spoken MP3 fixture: /Users/antonabyzov/.specwithcode/m4/evidence/1707/reply.mp3
- Test harnesses: /Users/antonabyzov/.specwithcode/m4/evidence/1707/simulator-playback-test.swift and /Users/antonabyzov/.specwithcode/m4/evidence/1707/simulator-settings-test.swift
- Preferred-machine change regression: /Users/antonabyzov/.specwithcode/m4/evidence/1707/seat-tests.log

The first fallback run timed out. An instrumented run observed that Apple's finished-utterance callback can arrive while isSpeaking still reports true. The iPhone speaker now identifies the utterance from the callback. The fixed-callback run passed on the Simulator.

## Final-head verification

On commit `490b63e061dc614c383d94fb308ee83514aafe92`, the test app completed fixture MP3 playback and on-device fallback. The Settings UI test replaced the synthetic key and found the saved indicator. Both tests passed. The Watch bridge regression rejected synthesis of a later desktop reply in the same chat.

- /Users/antonabyzov/.specwithcode/m4/evidence/1707/head-490b63e06.log
- /Users/antonabyzov/.specwithcode/m4/evidence/1707/head-490b63e06.xcresult
- /Users/antonabyzov/.specwithcode/m4/evidence/1707/1707-watch-origin-test.log
- /Users/antonabyzov/.specwithcode/m4/evidence/1707/1707-watch-origin-build.log

PR #1402 passed round two review at 490b63e061dc614c383d94fb308ee83514aafe92. The final CI wait reported all 19 checks green. GitHub squash-merged the PR as 3901e00162c4001d85ecbabd7ca7f44bbf4a7e0a on December 8, 2026. The main commit includes #1398.

## AntonDuo deployment

The signed Release build 0.1.9 (64) was built from main at 3901e00162c4001d85ecbabd7ca7f44bbf4a7e0a, with the Watch companion at the same version and build. It includes #1398 and #1402. The device initially had build 63. The install command reported an interrupted connection, then an independent application inventory returned build 64, and CoreDevice successfully launched com.specwithcode.ios. A later fixture launch for the banner inspection was refused while AntonDuo was locked. The signed executable contains the machine-specific Review and Dismiss labels. A Watch query failed with RemotePairingError 1035, so the installed Watch version is unverified.

- Installed version: /Users/antonabyzov/.specwithcode/m4/evidence/1707/phone-after.json
- Launch: /Users/antonabyzov/.specwithcode/m4/evidence/1707/phone-launch.json
- Banner labels: /Users/antonabyzov/.specwithcode/m4/evidence/1707/phone64-banner-binary.txt
- Build: /Users/antonabyzov/.specwithcode/m4/evidence/1707/device64-main-build.log
- Build source: /Users/antonabyzov/.specwithcode/m4/evidence/1707/installed-source-sha.txt
- Watch query: /Users/antonabyzov/.specwithcode/m4/evidence/1707/watch-after.json
