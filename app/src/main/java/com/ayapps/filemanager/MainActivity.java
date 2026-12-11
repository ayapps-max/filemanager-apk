package com.ayapps.filemanager;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;

public class MainActivity extends Activity {
    static final String AUTH = "com.ayapps.filemanager.share";
    static final int REQ_FILE = 1001;

    WebView web;
    AudioManager am;
    ValueCallback<Uri[]> fileCb;

    File curFile;
    OutputStream curOut;
    String curName = "file";
    String curMime = "application/octet-stream";
    final ArrayList<Uri> staged = new ArrayList<Uri>();
    final ArrayList<String> stagedMimes = new ArrayList<String>();

    void say(final String m) {
        runOnUiThread(new Runnable() {
            public void run() {
                Toast.makeText(MainActivity.this, m, Toast.LENGTH_LONG).show();
            }
        });
    }

    void closeCur() {
        if (curOut != null) {
            try {
                curOut.close();
            } catch (Exception e) {
            }
            curOut = null;
        }
    }

    void deleteDir(File d) {
        File[] kids = d.listFiles();
        if (kids != null) {
            for (File k : kids) {
                if (k.isDirectory()) deleteDir(k);
                else k.delete();
            }
        }
        d.delete();
    }

    Uri uriFor(File f) {
        File base = new File(getCacheDir(), "share");
        String rel = f.getAbsolutePath().substring(base.getAbsolutePath().length() + 1);
        Uri.Builder b = new Uri.Builder().scheme("content").authority(AUTH);
        for (String seg : rel.split("/")) b.appendPath(seg);
        return b.build();
    }

    void copy(File f, OutputStream o) throws Exception {
        FileInputStream in = new FileInputStream(f);
        byte[] buf = new byte[65536];
        int n;
        while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
        in.close();
        o.flush();
    }

    void saveToDownloads(File f, String name, String mime) {
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/FileManager");
                Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                OutputStream o = getContentResolver().openOutputStream(u);
                copy(f, o);
                o.close();
                say("Imehifadhiwa: Downloads/FileManager/" + name);
            } else {
                File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                File out = new File(dir, name);
                OutputStream o = new FileOutputStream(out);
                copy(f, o);
                o.close();
                say("Imehifadhiwa: " + out.getAbsolutePath());
            }
        } catch (Exception e) {
            say("Imeshindwa kuhifadhi faili");
        }
    }

    WebView printWeb;

    boolean special(String action, final File f, final String nm, final String mime) {
        if ("useas".equals(action)) {
            final Uri u = uriFor(f);
            runOnUiThread(new Runnable() {
                public void run() {
                    Intent i = new Intent(Intent.ACTION_ATTACH_DATA);
                    i.setDataAndType(u, mime);
                    i.setClipData(ClipData.newRawUri("", u));
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try {
                        startActivity(Intent.createChooser(i, "Use as"));
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Hakuna programu ya Use as", Toast.LENGTH_LONG).show();
                    }
                }
            });
            return true;
        }
        if ("ringtone".equals(action)) {
            setRingtone(f, nm, mime);
            return true;
        }
        if ("print".equals(action)) {
            final Uri u = uriFor(f);
            runOnUiThread(new Runnable() {
                public void run() {
                    try {
                        final boolean[] done = new boolean[] { false };
                        printWeb = new WebView(MainActivity.this);
                        printWeb.getSettings().setAllowContentAccess(true);
                        printWeb.setWebViewClient(new WebViewClient() {
                            @Override
                            public void onPageFinished(WebView v, String url) {
                                if (done[0]) return;
                                done[0] = true;
                                android.print.PrintManager pm = (android.print.PrintManager) getSystemService(Context.PRINT_SERVICE);
                                pm.print(nm, v.createPrintDocumentAdapter(nm), null);
                            }
                        });
                        printWeb.loadUrl(u.toString());
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Imeshindwa kuchapisha", Toast.LENGTH_LONG).show();
                    }
                }
            });
            return true;
        }
        return false;
    }

    void setRingtone(File f, String nm, String mime) {
        try {
            if (Build.VERSION.SDK_INT < 29) {
                say("Ringtone inahitaji Android 10 au zaidi");
                return;
            }
            if (!android.provider.Settings.System.canWrite(this)) {
                say("Washa ruhusa ya Modify system settings, kisha jaribu tena");
                Intent i = new Intent(android.provider.Settings.ACTION_MANAGE_WRITE_SETTINGS, Uri.parse("package:" + getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
                return;
            }
            ContentValues v = new ContentValues();
            v.put(MediaStore.MediaColumns.DISPLAY_NAME, nm);
            v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_RINGTONES);
            v.put(MediaStore.Audio.Media.IS_RINGTONE, 1);
            Uri u = getContentResolver().insert(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, v);
            OutputStream o = getContentResolver().openOutputStream(u);
            copy(f, o);
            o.close();
            android.media.RingtoneManager.setActualDefaultRingtoneUri(this, android.media.RingtoneManager.TYPE_RINGTONE, u);
            say("Imewekwa kama ringtone");
        } catch (Exception e) {
            say("Imeshindwa kuweka ringtone");
        }
    }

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

        @JavascriptInterface
        public void rotate(final boolean land) {
            runOnUiThread(new Runnable() {
                public void run() {
                    setRequestedOrientation(land ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
                }
            });
        }

        @JavascriptInterface
        public void toast(String m) {
            say(m);
        }

        @JavascriptInterface
        public void begin(String name, String mime) {
            closeCur();
            try {
                String n = (name == null || name.length() == 0) ? "file" : name.replace('/', '_').replace(':', '_');
                File dir = new File(getCacheDir(), "share/" + System.nanoTime());
                dir.mkdirs();
                curName = n;
                curMime = (mime == null || mime.length() == 0) ? "application/octet-stream" : mime;
                curFile = new File(dir, n);
                curOut = new FileOutputStream(curFile);
            } catch (Exception e) {
                curOut = null;
                curFile = null;
            }
        }

        @JavascriptInterface
        public void chunk(String b64) {
            try {
                if (curOut != null) curOut.write(Base64.decode(b64, Base64.DEFAULT));
            } catch (Exception e) {
            }
        }

        @JavascriptInterface
        public void end(String action) {
            closeCur();
            final File f = curFile;
            final String mime = curMime;
            final String nm = curName;
            if (f == null || !f.exists()) return;
            if (special(action, f, nm, mime)) return;
            if ("save".equals(action)) {
                saveToDownloads(f, nm, mime);
            } else if ("stage".equals(action)) {
                staged.add(uriFor(f));
                stagedMimes.add(mime);
            } else {
                final Uri u = uriFor(f);
                runOnUiThread(new Runnable() {
                    public void run() {
                        Intent i = new Intent(Intent.ACTION_VIEW);
                        i.setDataAndType(u, mime);
                        i.setClipData(ClipData.newRawUri("", u));
                        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        try {
                            startActivity(Intent.createChooser(i, nm));
                        } catch (Exception e) {
                            Toast.makeText(MainActivity.this, "Hakuna programu ya kufungua faili hili", Toast.LENGTH_LONG).show();
                        }
                    }
                });
            }
        }

        @JavascriptInterface
        public void shareNow() {
            final ArrayList<Uri> us = new ArrayList<Uri>(staged);
            final ArrayList<String> ms = new ArrayList<String>(stagedMimes);
            staged.clear();
            stagedMimes.clear();
            if (us.isEmpty()) return;
            runOnUiThread(new Runnable() {
                public void run() {
                    Intent i;
                    if (us.size() == 1) {
                        i = new Intent(Intent.ACTION_SEND);
                        i.putExtra(Intent.EXTRA_STREAM, us.get(0));
                        i.setType(ms.get(0));
                    } else {
                        i = new Intent(Intent.ACTION_SEND_MULTIPLE);
                        i.putParcelableArrayListExtra(Intent.EXTRA_STREAM, us);
                        i.setType("*/*");
                    }
                    ClipData cd = ClipData.newRawUri("", us.get(0));
                    for (int k = 1; k < us.size(); k++) cd.addItem(new ClipData.Item(us.get(k)));
                    i.setClipData(cd);
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try {
                        startActivity(Intent.createChooser(i, null));
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Imeshindwa kushiriki", Toast.LENGTH_LONG).show();
                    }
                }
            });
        }
    }

    @Override
    protected void onCreate(Bundle s) {
        super.onCreate(s);
        deleteDir(new File(getCacheDir(), "share"));
        am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        web = new WebView(this);
        setContentView(web);
        WebSettings ws = web.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try {
                    startActivityForResult(p.createIntent(), REQ_FILE);
                } catch (Exception e) {
                    fileCb = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "Android");
        web.loadUrl("http://localhost:3000");
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_FILE) {
            if (fileCb != null) {
                fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
                fileCb = null;
            }
            return;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
