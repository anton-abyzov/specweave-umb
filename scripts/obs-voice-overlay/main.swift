// Local helper: tells the OBS overlay when Wispr Flow is dictating and, only when
// captions are switched on, transcribes the Shure mic on this Mac. Nothing is saved.
import AppKit
import AVFoundation
import CoreAudio
import Foundation
import Network
import Speech

let port: UInt16 = 47811
let micName = "Shure MV7+"
let testFile: String? = {
  let a = CommandLine.arguments
  guard let i = a.firstIndex(of: "--test-file"), i + 1 < a.count else { return nil }
  return a[i + 1]
}()
let listenPort = testFile == nil ? port : port + 1
let q = DispatchQueue(label: "state")

// MARK: Wispr Flow microphone flag (no permission, no content)
func address(_ s: AudioObjectPropertySelector) -> AudioObjectPropertyAddress {
  .init(mSelector: s, mScope: kAudioObjectPropertyScopeGlobal, mElement: kAudioObjectPropertyElementMain)
}
func wisprHasMic() -> Bool {
  var a = address(kAudioHardwarePropertyProcessObjectList), n: UInt32 = 0
  let sys = AudioObjectID(kAudioObjectSystemObject)
  guard AudioObjectGetPropertyDataSize(sys, &a, 0, nil, &n) == noErr, n > 0 else { return false }
  var ids = [AudioObjectID](repeating: 0, count: Int(n) / 4)
  guard AudioObjectGetPropertyData(sys, &a, 0, nil, &n, &ids) == noErr else { return false }
  for id in ids.prefix(Int(n) / 4) {
    var r: UInt32 = 0, z: UInt32 = 4, c = address(kAudioProcessPropertyIsRunningInput)
    guard AudioObjectGetPropertyData(id, &c, 0, nil, &z, &r) == noErr, r == 1 else { continue }
    var s: Unmanaged<CFString>?, b = address(kAudioProcessPropertyBundleID)
    z = 8
    guard AudioObjectGetPropertyData(id, &b, 0, nil, &z, &s) == noErr, let s else { continue }
    if (s.takeRetainedValue() as String).hasPrefix("com.electron.wispr-flow") { return true }
  }
  return false
}

// MARK: one on-device transcription session
final class Session: @unchecked Sendable {
  let input: AsyncStream<AnalyzerInput>.Continuation
  private var finalText = ""
  init(format: AVAudioFormat, onText: @escaping @Sendable (String) -> Void, onError: @escaping @Sendable (String) -> Void) {
    let (stream, c) = AsyncStream<AnalyzerInput>.makeStream()
    input = c
    let t = SpeechTranscriber(locale: Locale(identifier: "en_US"), transcriptionOptions: [],
      reportingOptions: [.volatileResults, .fastResults], attributeOptions: [])
    let an = SpeechAnalyzer(modules: [t], options: .init(priority: .userInitiated, modelRetention: .processLifetime))
    Task { [weak self] in
      do {
        for try await r in t.results {
          guard let self else { return }
          let s = String(r.text.characters)
          if r.isFinal { self.finalText = String((self.finalText + s).suffix(400)); onText(self.finalText) }
          else { onText(self.finalText + s) }
        }
      } catch { onError("\(error)") }
    }
    Task {
      do {
        try await an.start(inputSequence: stream)
        try await an.finalizeAndFinishThroughEndOfInput()
      } catch { onError("\(error)") }
    }
  }
  func finish() { input.finish() }
}

// MARK: app state, always touched on q
final class App: NSObject, AVCaptureAudioDataOutputSampleBufferDelegate, @unchecked Sendable {
  enum Mode: String { case off, glow, dictation, always }
  var mode = Mode.glow, dictating = false, speaking = false, text = "", error = ""
  var clients: [ObjectIdentifier: NWConnection] = [:]
  var overlays: Set<ObjectIdentifier> = []
  var capture: AVCaptureSession?, opening = false
  var session: Session?, generation = 0
  var preroll: [AVAudioPCMBuffer] = [], lastVoice = Date.distantPast
  var lastOverlay = Date()
  let fmt = AVAudioFormat(commonFormat: .pcmFormatInt16, sampleRate: 16000, channels: 1, interleaved: true)!
  var wantsMic: Bool { (mode == .dictation || mode == .always) && !overlays.isEmpty }

  func snapshot() -> String {
    // Mode off and glow never carry text.
    let t = (mode == .dictation || mode == .always) ? text : ""
    let o: [String: Any] = ["mode": mode.rawValue, "dictating": mode != .off && dictating,
      "speaking": mode != .off && speaking, "text": t, "error": error, "mic": capture != nil]
    return String(data: try! JSONSerialization.data(withJSONObject: o), encoding: .utf8)!
  }
  func push() {
    let d = Data("data: \(snapshot())\n\n".utf8)
    for c in clients.values { c.send(content: d, completion: .idempotent) }
  }
  func setMode(_ m: Mode) { mode = m; text = ""; error = ""; stopSession(); refresh(); push() }

  func refresh() {
    if wantsMic, capture == nil, !opening { openMic() }
    if !wantsMic, let c = capture {
      capture = nil; speaking = false; preroll = []
      c.stopRunning()
    }
    let want = capture != nil && (mode == .always || (mode == .dictation && dictating))
    if want && session == nil { startSession() }
    if !want && session != nil { stopSession() }
  }
  func startSession() {
    generation += 1; text = ""
    let g = generation
    session = Session(format: fmt, onText: { t in q.async { if g == self.generation { self.text = t; self.push() } } },
      onError: { e in q.async { if g == self.generation { self.error = "Speech recognition stopped: \(e)"; self.push() } } })
    preroll.forEach { session?.input.yield(AnalyzerInput(buffer: $0)) }
  }
  // The session may still report its last words; the overlay clears them itself.
  func stopSession() { session?.finish(); session = nil; generation += 1 }

  func openMic() {
    if let f = testFile { opening = false; capture = AVCaptureSession(); feed(f); return }
    opening = true
    AVCaptureDevice.requestAccess(for: .audio) { ok in q.async { self.opening = false; ok ? self.startMic() : self.fail("Microphone access is off for OBS Voice Overlay") } }
  }
  func fail(_ s: String) { error = s; mode = .glow; push() }
  func startMic() {
    guard wantsMic else { return }
    let all = AVCaptureDevice.DiscoverySession(deviceTypes: [.microphone, .external], mediaType: .audio, position: .unspecified).devices
    // Never fall back to another mic: opening the AirPods mic ruins their sound.
    guard let d = all.first(where: { $0.localizedName.contains(micName) }) else { return fail("\(micName) is not connected") }
    let s = AVCaptureSession(), out = AVCaptureAudioDataOutput()
    out.audioSettings = [AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: 16000, AVNumberOfChannelsKey: 1,
      AVLinearPCMBitDepthKey: 16, AVLinearPCMIsFloatKey: false, AVLinearPCMIsBigEndianKey: false, AVLinearPCMIsNonInterleaved: false]
    out.setSampleBufferDelegate(self, queue: q)
    guard let i = try? AVCaptureDeviceInput(device: d), s.canAddInput(i), s.canAddOutput(out) else { return fail("Could not open \(micName)") }
    s.addInput(i); s.addOutput(out); capture = s; s.startRunning(); refresh(); push()
  }
  func captureOutput(_ o: AVCaptureOutput, didOutput sb: CMSampleBuffer, from c: AVCaptureConnection) {
    if let d = CMSampleBufferGetFormatDescription(sb), let a = CMAudioFormatDescriptionGetStreamBasicDescription(d)?.pointee,
      a.mSampleRate != 16000 || a.mChannelsPerFrame != 1 || a.mBitsPerChannel != 16 {
      fail("Unexpected microphone format: \(a.mSampleRate) Hz, \(a.mChannelsPerFrame) channels, \(a.mBitsPerChannel) bits"); return refresh()
    }
    let n = CMSampleBufferGetNumSamples(sb)
    guard n > 0, let b = AVAudioPCMBuffer(pcmFormat: fmt, frameCapacity: AVAudioFrameCount(n)) else { return }
    b.frameLength = AVAudioFrameCount(n)
    guard CMSampleBufferCopyPCMDataIntoAudioBufferList(sb, at: 0, frameCount: Int32(n), into: b.mutableAudioBufferList) == noErr else { return }
    consume(b)
  }
  func consume(_ b: AVAudioPCMBuffer) {
    guard capture != nil else { return }
    var sum = 0.0
    let p = b.int16ChannelData![0], n = Int(b.frameLength)
    for i in 0..<n { let v = Double(p[i]) / 32768; sum += v * v }
    if (sum / Double(max(n, 1))).squareRoot() > 0.012 { lastVoice = Date() }
    preroll.append(b)
    var frames = preroll.reduce(0) { $0 + Int($1.frameLength) }
    while frames > 12800, let f = preroll.first { frames -= Int(f.frameLength); preroll.removeFirst() }
    session?.input.yield(AnalyzerInput(buffer: b))
  }
  // Self-test: play a synthetic voice file through the same path in real time.
  func feed(_ path: String) {
    let f = try! AVAudioFile(forReading: URL(fileURLWithPath: path), commonFormat: .pcmFormatInt16, interleaved: true)
    let cap = AVAudioFrameCount(f.processingFormat.sampleRate / 10)
    func step() {
      let b = AVAudioPCMBuffer(pcmFormat: f.processingFormat, frameCapacity: cap)!
      if f.framePosition < f.length, (try? f.read(into: b, frameCount: cap)) != nil, b.frameLength > 0 { consume(b) }
      else if let z = AVAudioPCMBuffer(pcmFormat: fmt, frameCapacity: 1600) { z.frameLength = 1600; consume(z) }
      if capture != nil { q.asyncAfter(deadline: .now() + 0.1, execute: step) }
    }
    q.async(execute: step)
  }
  func tick() {
    let d = testFile == nil ? wisprHasMic() : true
    let s = Date().timeIntervalSince(lastVoice) < 0.6 && capture != nil
    let changed = d != dictating || s != speaking
    dictating = d; speaking = s
    // Scenes without an overlay do not end captions; OBS quitting does.
    let obs = testFile == nil && !NSRunningApplication.runningApplications(withBundleIdentifier: "com.obsproject.obs-studio").isEmpty
    if !overlays.isEmpty || obs { lastOverlay = Date() }
    // OBS gone for 10 s: captions go back to off until turned on again.
    if mode == .dictation || mode == .always, Date().timeIntervalSince(lastOverlay) > 10 { setMode(.glow) }
    refresh()
    if changed { push() }
  }

  // MARK: HTTP
  func serve(_ c: NWConnection) {
    let id = ObjectIdentifier(c)
    c.stateUpdateHandler = { st in
      switch st { case .failed, .cancelled: self.drop(id); default: break }
    }
    c.start(queue: q); read(c, Data())
  }
  func drop(_ id: ObjectIdentifier) {
    let mic = capture != nil
    clients[id] = nil; overlays.remove(id); refresh()
    if mic != (capture != nil) { push() }
  }
  func read(_ c: NWConnection, _ acc: Data) {
    c.receive(minimumIncompleteLength: 1, maximumLength: 8192) { d, _, done, err in
      var a = acc; if let d { a.append(d) }
      if let end = a.range(of: Data("\r\n\r\n".utf8)) { return self.route(c, String(decoding: a[..<end.lowerBound], as: UTF8.self)) }
      if done || err != nil || a.count > 16384 { c.cancel() } else { self.read(c, a) }
    }
  }
  func reply(_ c: NWConnection, _ code: String, _ type: String, _ body: Data) {
    let h = "HTTP/1.1 \(code)\r\nContent-Type: \(type)\r\nContent-Length: \(body.count)\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nCross-Origin-Resource-Policy: same-origin\r\nConnection: close\r\n\r\n"
    c.send(content: Data(h.utf8) + body, completion: .contentProcessed { _ in c.cancel() })
  }
  func route(_ c: NWConnection, _ req: String) {
    let lines = req.components(separatedBy: "\r\n"), first = lines[0].split(separator: " ")
    // req holds the header block only, so a request body can never pose as a header.
    func header(_ n: String) -> String? {
      lines.dropFirst().first { $0.lowercased().hasPrefix(n + ":") }.map { String($0.dropFirst(n.count + 1)).trimmingCharacters(in: .whitespaces) }
    }
    let host = header("host") ?? ""
    guard first.count >= 2, host == "127.0.0.1:\(listenPort)" else { return reply(c, "403 Forbidden", "text/plain", Data()) }
    let method = first[0], parts = first[1].split(separator: "?", maxSplits: 1), path = String(parts.first ?? "/")
    let dir = Bundle.main.resourceURL ?? URL(fileURLWithPath: ".")
    switch (method, path) {
    case ("GET", "/overlay"), ("GET", "/control"):
      let f = dir.appendingPathComponent(path.dropFirst() + ".html")
      reply(c, "200 OK", "text/html; charset=utf-8", (try? Data(contentsOf: f)) ?? Data("missing".utf8))
    case ("GET", "/events"):
      // Other sites cannot read this: no CORS header is sent, and cross-site requests are refused.
      if let s = header("sec-fetch-site"), s != "same-origin", s != "none" { return reply(c, "403 Forbidden", "text/plain", Data()) }
      if let o = header("origin"), o != "http://127.0.0.1:\(listenPort)" { return reply(c, "403 Forbidden", "text/plain", Data()) }
      let id = ObjectIdentifier(c)
      clients[id] = c
      if parts.count > 1, parts[1].contains("overlay") { overlays.insert(id); lastOverlay = Date() }
      c.send(content: Data("HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-store\r\nCross-Origin-Resource-Policy: same-origin\r\n\r\ndata: \(snapshot())\n\n".utf8), completion: .idempotent)
      refresh()
      watch(c)
    case ("POST", "/mode"):
      // Browsers always send Sec-Fetch-Site; only our own panel (same-origin) may change the mode.
      guard header("sec-fetch-site") == "same-origin" || (header("sec-fetch-site") == nil && header("origin") == nil),
        header("origin").map({ $0 == "http://127.0.0.1:\(listenPort)" }) ?? true,
        header("x-overlay") == "1", parts.count > 1, let m = Mode(rawValue: String(parts[1])) else { return reply(c, "403 Forbidden", "text/plain", Data()) }
      setMode(m); reply(c, "200 OK", "application/json", Data(snapshot().utf8))
    default: reply(c, "404 Not Found", "text/plain", Data())
    }
  }
  func watch(_ c: NWConnection) {
    c.receive(minimumIncompleteLength: 1, maximumLength: 512) { _, _, done, e in if done || e != nil { c.cancel(); self.drop(ObjectIdentifier(c)) } else { self.watch(c) } }
  }
}

let app = App()
let params = NWParameters.tcp
params.allowLocalEndpointReuse = true
params.requiredLocalEndpoint = .hostPort(host: "127.0.0.1", port: NWEndpoint.Port(rawValue: listenPort)!)
let listener = try NWListener(using: params)
listener.newConnectionHandler = { c in app.serve(c) }
listener.stateUpdateHandler = { s in if case .failed(let e) = s { print("listener failed: \(e)"); exit(1) } }
listener.start(queue: q)
let timer = DispatchSource.makeTimerSource(queue: q)
timer.schedule(deadline: .now(), repeating: 0.1)
timer.setEventHandler { app.tick() }
timer.resume()
dispatchMain()
