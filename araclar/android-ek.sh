#!/bin/bash
# Üretilen Android projesine oyunun ekleri: simgeler ve arka planda susan ana etkinlik. `cap add/sync android` sonrasında depo kökünden çalıştırılır.
set -euo pipefail
A=android/app/src/main; test -d $A/res
find $A/res -name 'splash.png' -delete          # hazır açılış resmi yerine oyunun logosu
cp -rf android-icons/* $A/res/
J=$(find $A/java -name MainActivity.java); test -n "$J"; P=$(sed -n 's/^package \(.*\);/\1/p' "$J"); test -n "$P"
cat > "$J" <<X
package $P;

import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

/** Oyun arka plana geçince ses, çizim ve sayaçlar durur; geri dönünce sürer. */
public class MainActivity extends BridgeActivity {
    private WebView web() { return getBridge() == null ? null : getBridge().getWebView(); }
    private void bildir(boolean arka) {
        WebView w = web();
        if (w != null) w.evaluateJavascript("window.AkinciYasam&&AkinciYasam(" + arka + ")", null);
    }
    @Override public void onPause() {
        bildir(true);
        super.onPause();
        WebView w = web();
        if (w != null) w.onPause();
    }
    @Override public void onStop() {
        super.onStop();
        WebView w = web();
        if (w != null) w.pauseTimers();
    }
    @Override public void onResume() {
        super.onResume();
        WebView w = web();
        if (w != null) { w.resumeTimers(); w.onResume(); }
        bildir(false);
    }
    @Override public void onDestroy() {
        WebView w = web();
        if (w != null) w.resumeTimers();
        super.onDestroy();
    }
}
X
