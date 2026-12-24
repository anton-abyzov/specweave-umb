# Watch to a real server (December 4, 2026)

A private test server on the build machine (loopback, empty test home, no provider sign-in), a test Percy created on it with `origin: "automated"`, the iPhone simulator paired to it by link, and the watch simulator sending "What is running?".

Result: the message went watch, iPhone app, server. The server answered `Choose a model for the coordinator first.` and the watch showed it (`roundtrip-real-server.json`, `watch.png`, `phone.png`). No model ran: the test server has no signed-in provider, by design.

Speech: the iPhone simulator granted Speech Recognition, then the on-device recognizer failed with `kAFAssistantErrorDomain Code=1101`. On-device recognition cannot be proven in a simulator.
