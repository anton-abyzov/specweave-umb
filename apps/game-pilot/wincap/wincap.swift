// wincap: capture one window as a JPEG, on request, without restarting.
// usage: wincap "<app or title substring>" <width>
// stdin: one output path per line. stdout: "ok <ms> <w>x<h> <app> | <title>" or "err <reason>" per line.
import AppKit
import Foundation
import ScreenCaptureKit
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

setvbuf(stdout, nil, _IOLBF, 0)
_ = NSApplication.shared  // a command-line tool must connect to the window server before capturing
let args = CommandLine.arguments
guard args.count >= 3, let width = Int(args[2]), width >= 64 else {
    FileHandle.standardError.write("usage: wincap <app or title substring> <width>\n".data(using: .utf8)!)
    exit(2)
}
let needle = args[1].trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
guard !needle.isEmpty else {
    FileHandle.standardError.write("wincap: the window name is empty\n".data(using: .utf8)!)
    exit(2)
}
var cached: SCWindow?
var matched = ""
var boundApp: String?   // after the first match, only this app's windows are ever captured

func oneLine(_ s: String) -> String {
    s.replacingOccurrences(of: "\r", with: " ").replacingOccurrences(of: "\n", with: " ")
}

// An app named exactly like the request wins over an app that contains it, which wins over a
// window title: a browser tab or a terminal whose title mentions the game app is never picked first.
func findWindow() async throws -> SCWindow? {
    let content = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: true)
    let windows = content.windows.filter {
        $0.frame.width >= 200 && $0.frame.height >= 150 && $0.windowLayer == 0
            && (boundApp == nil || $0.owningApplication?.applicationName == boundApp)
    }
    func app(_ w: SCWindow) -> String { (w.owningApplication?.applicationName ?? "").lowercased() }
    func title(_ w: SCWindow) -> String { (w.title ?? "").lowercased() }
    let tiers: [(SCWindow) -> Bool] = [
        { app($0) == needle }, { app($0).contains(needle) }, { title($0) == needle }, { title($0).contains(needle) },
    ]
    for tier in tiers {
        let hits = windows.filter(tier)
        if let w = hits.max(by: { $0.frame.width * $0.frame.height < $1.frame.width * $1.frame.height }) {
            if boundApp == nil { boundApp = w.owningApplication?.applicationName }
            matched = oneLine("\(w.owningApplication?.applicationName ?? "?") | \(w.title ?? "")")
            return w
        }
    }
    return nil
}

func capture(to path: String) async -> String {
    let t0 = DispatchTime.now().uptimeNanoseconds
    do {
        if cached == nil { cached = try await findWindow() }
        guard let w = cached else { return "err no window matches" }
        let cfg = SCStreamConfiguration()
        let h = max(2, Int((Double(width) * Double(w.frame.height) / Double(w.frame.width)).rounded()) / 2 * 2)
        cfg.width = width
        cfg.height = h
        cfg.showsCursor = false
        let image = try await SCScreenshotManager.captureImage(
            contentFilter: SCContentFilter(desktopIndependentWindow: w), configuration: cfg)
        let url = URL(fileURLWithPath: path)
        guard let dest = CGImageDestinationCreateWithURL(url as CFURL, UTType.jpeg.identifier as CFString, 1, nil) else {
            return "err cannot write \(path)"
        }
        CGImageDestinationAddImage(dest, image, [kCGImageDestinationLossyCompressionQuality: 0.6] as CFDictionary)
        guard CGImageDestinationFinalize(dest) else { return "err cannot write \(path)" }
        let ms = (DispatchTime.now().uptimeNanoseconds - t0) / 1_000_000
        return "ok \(ms) \(image.width)x\(image.height) \(matched)"
    } catch {
        cached = nil  // the window may have closed: look again next time
        return "err \(oneLine(error.localizedDescription))"
    }
}

Task {
    while let line = readLine() {
        let path = line.trimmingCharacters(in: .whitespacesAndNewlines)
        if path.isEmpty { continue }
        print(await capture(to: path))
    }
    exit(0)
}
dispatchMain()
