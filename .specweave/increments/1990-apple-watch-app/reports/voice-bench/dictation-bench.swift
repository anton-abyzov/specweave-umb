import Foundation
import Speech
import AVFoundation
// usage: sa <locale> <engine:speech|dictation> <hints:0|1> <file...>
let args = CommandLine.arguments
let locale = Locale(identifier: args[1]); let engine = args[2]; let hints = args[3] == "1"
let files = Array(args.dropFirst(4))
let words = ["SpecWeave","SpecWithCode","Percy","coordinator","increment","worktree","vskill","Claude Code","Codex","Ultracode","MCP","GitHub","pull request","handoff","Field Notes","TestFlight"]
func out(_ d: [String: Any]) { let j = try! JSONSerialization.data(withJSONObject: d); print(String(data: j, encoding: .utf8)!); fflush(stdout) }
func run(_ f: String) async -> (String, String, Double) {
  let t0 = Date()
  do {
    let file = try AVAudioFile(forReading: URL(fileURLWithPath: f))
    var text = ""
    if engine == "dictation" {
      let m = DictationTranscriber(locale: locale, preset: .shortDictation)
      let analyzer = SpeechAnalyzer(modules: [m])
      if hints { let c = AnalysisContext(); c.contextualStrings[.general] = words; try await analyzer.setContext(c) }
      async let collected = m.results.reduce("") { $0 + String($1.text.characters) }
      if let last = try await analyzer.analyzeSequence(from: file) { try await analyzer.finalizeAndFinish(through: last) } else { await analyzer.cancelAndFinishNow() }
      text = try await collected
    } else {
      let m = SpeechTranscriber(locale: locale, preset: .transcription)
      let analyzer = SpeechAnalyzer(modules: [m])
      if hints { let c = AnalysisContext(); c.contextualStrings[.general] = words; try await analyzer.setContext(c) }
      async let collected = m.results.reduce("") { $0 + String($1.text.characters) }
      if let last = try await analyzer.analyzeSequence(from: file) { try await analyzer.finalizeAndFinish(through: last) } else { await analyzer.cancelAndFinishNow() }
      text = try await collected
    }
    return (text, "", Date().timeIntervalSince(t0))
  } catch { return ("", "\(error)", Date().timeIntervalSince(t0)) }
}
do {
  let probe: [any SpeechModule] = engine == "dictation" ? [DictationTranscriber(locale: locale, preset: .shortDictation)] : [SpeechTranscriber(locale: locale, preset: .transcription)]
  let st = await AssetInventory.status(forModules: probe)
  out(["assets": "\(st)"])
  if st != .installed {
    if CommandLine.arguments.contains("--install"), let r = try await AssetInventory.assetInstallationRequest(supporting: probe) { try await r.downloadAndInstall(); out(["assets": "installed now"]) }
    else { out(["fatal": "speech assets for \(locale.identifier) \(engine) are not installed: \(st)"]); exit(6) }
  }
} catch { out(["fatal": "\(error)"]); exit(7) }
for f in files where f != "--install" { let (t, e, s) = await run(f); out(["file": (f as NSString).lastPathComponent, "text": t, "error": e, "seconds": s]) }
