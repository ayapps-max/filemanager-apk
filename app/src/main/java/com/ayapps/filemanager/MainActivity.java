package com.ayapps.filemanager;

import android.app.Activity;
import android.content.Context;
import android.media.AudioManager;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    WebView web;
    AudioManager am;

    class Bridge {
        @JavascriptInterface
        public void setVolume(float v) {
            int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
            float c = Math.max(0f, Math.min(1f, v));
            am.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(c * max), 0);
        }
        @JavascriptInterface
        public float getVolume() {
            int max = am.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
            return am.getStreamVolume(AudioManager.STREAM_MUSIC) / (float) max;
        }
        @JavascriptInterface
        public void setBrightness(final float b) {
            runOnUiThread(new Runnable() {
                public void run() {
                    WindowManager.LayoutParams p = getWindow().getAttributes();
                    p.screenBrightness = Math.max(0.01f, Math.min(1f, b));
                    getWindow().setAttributes(p);
                }
            });
        }
    }

    @Override
    protected void onCreate(Bundle s) {
        super.onCreate(s);
        am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        web = new WebView(this);
        setContentView(web);
        WebSettings ws = web.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(), "Android");
        web.loadUrl("http://localhost:3000");
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
