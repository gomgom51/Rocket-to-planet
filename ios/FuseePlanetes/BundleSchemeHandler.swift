import Foundation
import UniformTypeIdentifiers
import WebKit

/// Serves the files of the app's `web` folder for app://localhost/… URLs,
/// with byte ranges (the music is played by <audio> elements, which ask for
/// parts of the file).
final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    private let root: URL = Bundle.main.resourceURL!.appendingPathComponent("web", isDirectory: true).standardizedFileURL

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        var path = url.path
        if path.isEmpty || path == "/" { path = "/index.html" }
        let file = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL

        guard file.path.hasPrefix(root.path + "/"),
              let data = try? Data(contentsOf: file, options: .mappedIfSafe) else {
            let response = HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!
            task.didReceive(response)
            task.didFinish()
            return
        }

        var status = 200
        var body = data
        var headers = [
            "Content-Type": Self.mimeType(for: file),
            "Accept-Ranges": "bytes",
            "Cache-Control": "no-cache",
        ]
        if let range = task.request.value(forHTTPHeaderField: "Range"),
           let bounds = Self.parseRange(range, length: data.count) {
            status = 206
            body = data.subdata(in: bounds.start..<(bounds.end + 1))
            headers["Content-Range"] = "bytes \(bounds.start)-\(bounds.end)/\(data.count)"
        }
        headers["Content-Length"] = String(body.count)

        let response = HTTPURLResponse(url: url, statusCode: status, httpVersion: "HTTP/1.1", headerFields: headers)!
        task.didReceive(response)
        task.didReceive(body)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        // Every answer is sent at once in start(), there is nothing to stop.
    }

    /// "bytes=START-END", "bytes=START-" or "bytes=-SUFFIX" → inclusive bounds.
    private static func parseRange(_ header: String, length: Int) -> (start: Int, end: Int)? {
        guard length > 0, header.hasPrefix("bytes=") else { return nil }
        let spec = header.dropFirst(6).split(separator: ",").first ?? ""
        let parts = spec.split(separator: "-", maxSplits: 1, omittingEmptySubsequences: false)
        guard parts.count == 2 else { return nil }
        let a = Int(parts[0].trimmingCharacters(in: .whitespaces))
        let b = Int(parts[1].trimmingCharacters(in: .whitespaces))
        let start: Int
        var end: Int
        switch (a, b) {
        case let (s?, e?): start = s; end = e
        case let (s?, nil): start = s; end = length - 1
        case let (nil, n?): start = max(0, length - n); end = length - 1
        default: return nil
        }
        end = min(end, length - 1)
        guard start >= 0, start <= end else { return nil }
        return (start: start, end: end)
    }

    private static func mimeType(for file: URL) -> String {
        switch file.pathExtension.lowercased() {
        case "html": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json"
        case "webmanifest": return "application/manifest+json"
        case "woff2": return "font/woff2"
        case "mp3": return "audio/mpeg"
        default:
            return UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        }
    }
}
