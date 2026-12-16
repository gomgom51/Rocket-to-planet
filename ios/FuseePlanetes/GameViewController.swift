import AVFoundation
import UIKit
import WebKit

/// Shows the game (the `web` folder copied into the app) in a full-screen
/// WKWebView. The voice uses the Web Speech API, which WKWebView provides on
/// iOS with the phone's own voices, so no native bridge is needed.
final class GameViewController: UIViewController, WKNavigationDelegate {
    /// The game is served from app://localhost/ so that ES modules, fetch()
    /// and WebGL textures load like on a normal web site (file:// URLs do not
    /// allow that), and so that its saved progress (localStorage) keeps the
    /// same origin from one version to the next.
    static let scheme = "app"
    private static let startURL = URL(string: "app://localhost/index.html")!

    private var webView: WKWebView!

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(BundleSchemeHandler(), forURLScheme: Self.scheme)
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = .default()

        webView = WKWebView(frame: .zero, configuration: config)
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 2 / 255, green: 3 / 255, blue: 10 / 255, alpha: 1)
        webView.scrollView.backgroundColor = webView.backgroundColor
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.allowsLinkPreview = false
        webView.allowsBackForwardNavigationGestures = false
        #if DEBUG
        if #available(iOS 16.4, *) { webView.isInspectable = true }
        #endif
        view = webView
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        let nc = NotificationCenter.default
        nc.addObserver(self, selector: #selector(appWillResignActive),
                       name: UIApplication.willResignActiveNotification, object: nil)
        nc.addObserver(self, selector: #selector(appDidBecomeActive),
                       name: UIApplication.didBecomeActiveNotification, object: nil)
        webView.load(URLRequest(url: Self.startURL))
    }

    @objc private func appWillResignActive() {
        webView.evaluateJavaScript("window.speechSynthesis && speechSynthesis.cancel(); window.onAppPause && window.onAppPause()")
    }

    @objc private func appDidBecomeActive() {
        try? AVAudioSession.sharedInstance().setActive(true)
        webView.evaluateJavaScript("window.onAppResume && window.onAppResume()")
    }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .portrait }

    // Never leave the game: no page outside the app is ever opened.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(navigationAction.request.url?.scheme == Self.scheme ? .allow : .cancel)
    }

    // If iOS stops the web page in the background (low memory), start again.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.load(URLRequest(url: Self.startURL))
    }
}
