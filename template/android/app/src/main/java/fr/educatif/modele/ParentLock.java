package fr.educatif.modele;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.Context;
import android.content.Intent;
import android.provider.Settings;
import android.webkit.JavascriptInterface;

/**
 * Parent lock, callable from JavaScript as window.AndroidLock.xxx().
 *
 * It uses Android's screen pinning ("App pinning"): once the game is pinned,
 * the child cannot open another app, the home screen or the notifications.
 * When the parent turned on "Ask for PIN before unpinning" in the phone's
 * settings, leaving the pinned game needs the phone's own PIN. The game puts
 * its own parent code in front of its settings and of its "unpin" button.
 */
public class ParentLock {

    private final Activity activity;

    public ParentLock(Activity activity) {
        this.activity = activity;
    }

    /** "none", "pinned" (screen pinning) or "locked" (kiosk mode set by a device admin). */
    public String currentState() {
        try {
            ActivityManager am = (ActivityManager) activity.getSystemService(Context.ACTIVITY_SERVICE);
            int s = am.getLockTaskModeState();
            if (s == ActivityManager.LOCK_TASK_MODE_PINNED) return "pinned";
            if (s == ActivityManager.LOCK_TASK_MODE_LOCKED) return "locked";
        } catch (Exception ignored) {
            // unknown: say not pinned
        }
        return "none";
    }

    public boolean isActive() {
        return !"none".equals(currentState());
    }

    /** Pins the game. Android asks the person holding the phone to confirm. */
    @JavascriptInterface
    public void start() {
        activity.runOnUiThread(() -> {
            if (isActive()) return;
            try {
                activity.startLockTask();
            } catch (Exception ignored) {
                // pinning refused by the phone
            }
        });
    }

    /** Unpins the game (the web page asks for the parent code first). */
    @JavascriptInterface
    public void stop() {
        activity.runOnUiThread(() -> {
            try {
                activity.stopLockTask();
            } catch (Exception ignored) {
                // was not pinned by the game
            }
        });
    }

    @JavascriptInterface
    public String state() {
        return currentState();
    }

    /** Opens the phone's security settings, where "App pinning" lives. */
    @JavascriptInterface
    public void openPhoneSettings() {
        activity.runOnUiThread(() -> {
            if (isActive()) return; // other screens cannot open while pinned
            try {
                activity.startActivity(new Intent(Settings.ACTION_SECURITY_SETTINGS));
            } catch (Exception e) {
                try {
                    activity.startActivity(new Intent(Settings.ACTION_SETTINGS));
                } catch (Exception ignored) {
                    // no settings app
                }
            }
        });
    }
}
