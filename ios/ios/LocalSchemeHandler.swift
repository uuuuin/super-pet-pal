//
//  LocalSchemeHandler.swift
//  ios
//
//  將打包在 App 內的網頁資源透過 superpet:// 提供給 WKWebView，
//  讓 localStorage 與相對路徑的 css/js 都能正常運作。
//  Xcode 27 的 synchronized group 會把資源扁平化到 bundle 根目錄，因此支援以檔名回溯。
//

import Foundation
import WebKit

final class LocalSchemeHandler: NSObject, WKURLSchemeHandler {
    static let scheme = "superpet"

    nonisolated func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url else {
            fail(urlSchemeTask, url: URL(string: "superpet://local/")!, text: "Invalid request")
            return
        }

        let root = Bundle.main.bundleURL
        var relative = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        if relative.isEmpty { relative = "index.html" }

        var fileURL = root.appendingPathComponent(relative).standardizedFileURL
        if !FileManager.default.fileExists(atPath: fileURL.path) {
            // Xcode 27 synchronized group 會把 css/js 扁平化，改以檔名尋找
            fileURL = root.appendingPathComponent((relative as NSString).lastPathComponent).standardizedFileURL
        }

        guard (fileURL.path == root.path || fileURL.path.hasPrefix(root.path + "/")),
              let data = try? Data(contentsOf: fileURL) else {
            fail(urlSchemeTask, url: url, text: "Not found: \(relative)")
            return
        }

        let response = HTTPURLResponse(
            url: url,
            statusCode: 200,
            httpVersion: "HTTP/1.1",
            headerFields: [
                "Content-Type": Self.mimeType(for: fileURL.pathExtension),
                "Cache-Control": "no-cache"
            ]
        )!
        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }

    nonisolated func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}

    nonisolated private func fail(_ task: WKURLSchemeTask, url: URL, text: String) {
        let response = HTTPURLResponse(
            url: url,
            statusCode: 404,
            httpVersion: "HTTP/1.1",
            headerFields: ["Content-Type": "text/plain; charset=utf-8"]
        )!
        task.didReceive(response)
        task.didReceive(Data(text.utf8))
        task.didFinish()
    }

    nonisolated private static func mimeType(for ext: String) -> String {
        switch ext.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "js": return "application/javascript; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "webp": return "image/webp"
        case "ico": return "image/x-icon"
        default: return "application/octet-stream"
        }
    }
}
