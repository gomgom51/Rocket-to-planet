package fr.fusee.planetes;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import androidx.webkit.WebViewAssetLoader;

import java.util.Locale;
import java.util.Set;

/**
 * Hosts the game (HTML/JavaScript in the app assets) in a full-screen WebView
 * and gives it a voice (French or English) through Android's TextToSpeech engine.
 */
public class MainActivity extends Activity {

    private static final String START_URL = "https://appassets.androidplatform.net/assets/index.html";

    private WebView webView;
    private TextToSpeech tts;
    private ParentLock parentLock;
    private volatile boolean ttsReady = false;
    /** Language asked by the game: "fr", "en" or "ro". */
    private volatile String voiceLang = gameLanguage(Locale.getDefault().getLanguage());
    private volatile String appliedLang = null;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Window window = getWindow();
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        // Serve the assets over https://appassets.androidplatform.net so that
        // ES modules and WebGL textures load like on a normal web site.
        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        webView.setBackgroundColor(0xFF02030A);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // Never leave the game.
                Uri url = request.getUrl();
                return !"appassets.androidplatform.net".equals(url.getHost());
            }
        });
        webView.addJavascriptInterface(new Bridge(), "AndroidBridge");
        parentLock = new ParentLock(this);
        webView.addJavascriptInterface(parentLock, "AndroidLock");
        setContentView(webView);
        hideSystemBars();

        // Android 13+: the back button/gesture comes through this callback.
        // Apps targeting Android 16 no longer receive onBackPressed().
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            OnBackInvokedCallback callback = this::handleBack;
            backCallback = callback;
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, callback);
        }

        initTts();
        webView.loadUrl(START_URL);
    }

    /** Kept as Object so the class still loads on Android versions before 13. */
    private Object backCallback;

    /** French, Romanian, or English for any other language (like the game's "auto"). */
    private static String gameLanguage(String lang) {
        return "fr".equals(lang) || "ro".equals(lang) ? lang : "en";
    }

    private void initTts() {
        tts = new TextToSpeech(this, status -> {
            if (status != TextToSpeech.SUCCESS) return;
            applyVoiceLanguage();
            tts.setSpeechRate(0.9f);
            tts.setPitch(1.08f);
            tts.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_GAME)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build());
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { notifyDone(id); }
                @Override public void onError(String id) { notifyDone(id); }
                @Override public void onStop(String id, boolean interrupted) { notifyDone(id); }
            });
            ttsReady = true;
            // the game may have changed the language while the engine was starting
            if (!voiceLang.equals(appliedLang)) applyVoiceLanguage();
        });
    }

    /**
     * Switch the voice to the game language. For English, the phone's own
     * variant is preferred (en-GB on a British phone), otherwise en-US.
     */
    private synchronized void applyVoiceLanguage() {
        if (tts == null) return;
        String lang = voiceLang;
        Locale sys = Locale.getDefault();
        Locale wanted = "en".equals(lang) ? Locale.US
                : "ro".equals(lang) ? new Locale("ro", "RO") : Locale.FRANCE;
        if (lang.equals(sys.getLanguage()) && !sys.getCountry().isEmpty()) {
            try {
                wanted = new Locale.Builder().setLanguage(lang).setRegion(sys.getCountry()).build();
            } catch (Exception ignored) {
                // keep the default country
            }
        }
        int r = tts.setLanguage(wanted);
        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
            tts.setLanguage("en".equals(lang) ? Locale.ENGLISH
                    : "ro".equals(lang) ? new Locale("ro") : Locale.FRENCH);
        }
        pickBestVoice(lang, wanted.getCountry());
        appliedLang = lang;
    }

    /** Prefer an offline, good quality voice of the right country when several exist. */
    private void pickBestVoice(String lang, String country) {
        try {
            Set<Voice> voices = tts.getVoices();
            if (voices == null) return;
            Voice best = null;
            int bestScore = -1;
            for (Voice v : voices) {
                Locale l = v.getLocale();
                if (l == null || !lang.equals(l.getLanguage())) continue;
                if (v.isNetworkConnectionRequired()) continue;
                if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                int score = v.getQuality() + (country.equals(l.getCountry()) ? 1000 : 0);
                if (score > bestScore) {
                    best = v;
                    bestScore = score;
                }
            }
            if (best != null) tts.setVoice(best);
        } catch (Exception ignored) {
            // keep the default voice
        }
    }

    private void notifyDone(final String id) {
        if (webView == null) return;
        final String safeId = id == null ? "" : id.replaceAll("[^0-9A-Za-z_-]", "");
        webView.post(() -> webView.evaluateJavascript(
                "window.__speechDone && window.__speechDone('" + safeId + "')", null));
    }

    /** Methods callable from JavaScript as window.AndroidBridge.xxx(). */
    private class Bridge {
        @JavascriptInterface
        public void speak(String text, String id) {
            if (!ttsReady || tts == null) {
                notifyDone(id);
                return;
            }
            Bundle params = new Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
            int r = tts.speak(text, TextToSpeech.QUEUE_FLUSH, params, id);
            if (r != TextToSpeech.SUCCESS) notifyDone(id);
        }

        /** Called by the game with "fr", "en" or "ro". */
        @JavascriptInterface
        public void setLanguage(String lang) {
            String l = gameLanguage(lang);
            voiceLang = l;
            if (ttsReady && !l.equals(appliedLang)) {
                if (tts != null) tts.stop();
                applyVoiceLanguage();
            }
        }

        @JavascriptInterface
        public void stop() {
            if (tts != null) tts.stop();
        }

        @JavascriptInterface
        public boolean isReady() {
            return ttsReady;
        }
    }

    @SuppressWarnings("deprecation")
    private void hideSystemBars() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            w.getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_FULLSCREEN);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        // Android 8 to 12 (newer versions use the callback above).
        handleBack();
    }

    private void handleBack() {
        if (webView == null) {
            finish();
            return;
        }
        // Let the game decide: close a panel, go back to the menu, or quit.
        webView.evaluateJavascript("(window.handleBack && window.handleBack()) ? 'yes' : 'no'", value -> {
            // While the game is pinned, the back button never closes it.
            if ((value == null || !value.contains("yes")) && !parentLock.isActive()) {
                finish();
            }
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (tts != null) tts.stop();
        if (webView != null) {
            webView.evaluateJavascript("window.onAppPause && window.onAppPause()", null);
            webView.onPause();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
            webView.evaluateJavascript("window.onAppResume && window.onAppResume()", null);
        }
        hideSystemBars();
    }

    @Override
    protected void onDestroy() {
        if (backCallback != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().unregisterOnBackInvokedCallback((OnBackInvokedCallback) backCallback);
        }
        if (tts != null) {
            tts.stop();
            tts.shutdown();
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
