// wincap: capture one window as a JPEG, on request, without restarting.
// usage: wincap "<app or title substring>" <width>
// stdin: one output path per line. stdout: "ok <ms> <w>x<h>" or "err <reason>" per line.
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
let needle = args[1].lowercased()
var cached: SCWindow?

func findWindow() async throws -> SCWindow? {
    let content = try await SCShareableContent.excludingDesktopWindows(false, onScreenWindowsOnly: true)
    let hits = content.windows.filter { w in
        guard w.frame.width >= 200, w.frame.height >= 150, w.windowLayer == 0 else { return false }
        let app = (w.owningApplication?.applicationName ?? "").lowercased()
        let title = (w.title ?? "").lowercased()
        return app.contains(needle) || title.contains(needle)
    }
    return hits.max { $0.frame.width * $0.frame.height < $1.frame.width * $1.frame.height }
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
        return "ok \(ms) \(image.width)x\(image.height)"
    } catch {
        cached = nil  // the window may have closed: look again next time
        return "err \(error.localizedDescription)"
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
