#!/bin/bash
# Üretilen Android projesine oyunun ekleri: simgeler ve arka planda susan ana etkinlik. `cap add/sync android` sonrasında depo kökünden çalıştırılır.
set -euo pipefail
[[ "${FK_PRESENCE_TEST_BUILD:-}" == 1 ]] || { echo "Presence overlay is isolated Test only" >&2; exit 2; }
[[ "${FK_PRESENCE_COMPILE_WITHOUT_CONFIG:-}" == 1 || -f "${FK_PRESENCE_PRIVATE_CONFIG:-}" ]] || { echo "Private verified Test config absent" >&2; exit 2; }
A=android/app/src/main; test -d $A/res
find $A/res -name 'splash.png' -delete          # hazır açılış resmi yerine oyunun logosu
cp -rf android-icons/* $A/res/
J=$(find $A/java -name MainActivity.java); test -n "$J"; P=$(sed -n 's/^package \(.*\);/\1/p' "$J"); test -n "$P"
cat > "$J" <<X
package $P;

import android.webkit.WebView;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.util.SparseIntArray;
import com.getcapacitor.BridgeActivity;

/** Oyun arka plana geçince ses, çizim ve sayaçlar durur; geri dönünce sürer. */
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle state) {
        // Native test plugin registered only by explicit generated test build.
        registerPlugin(com.fk.presence.FkPresencePlugin.class);
        super.onCreate(state);
        com.fk.presence.FkPresenceAndroid.install(this,"empires");
    }
    private WebView web() { return getBridge() == null ? null : getBridge().getWebView(); }
    private void bildir(boolean arka) {
        WebView w = web();
        if (w != null) w.evaluateJavascript("window.AkinciYasam&&AkinciYasam(" + arka + ")", null);
    }
    // Yalnız tanınan Android oyun kolu girişleri. TV'nin özel uygulama kısayollarına dokunma.
    private final SparseIntArray axes = new SparseIntArray();
    private static boolean source(int all, int type) { return (all & type) == type; }
    private static String action(int key) {
        switch(key) {
            case KeyEvent.KEYCODE_BUTTON_A: case KeyEvent.KEYCODE_DPAD_CENTER: return "a";
            case KeyEvent.KEYCODE_BUTTON_B: return "b";
            case KeyEvent.KEYCODE_BUTTON_X: return "x";
            case KeyEvent.KEYCODE_BUTTON_Y: return "y";
            case KeyEvent.KEYCODE_BUTTON_L1: return "l1";
            case KeyEvent.KEYCODE_BUTTON_R1: return "r1";
            case KeyEvent.KEYCODE_BUTTON_L2: return "l2";
            case KeyEvent.KEYCODE_BUTTON_R2: return "r2";
            case KeyEvent.KEYCODE_BUTTON_START: return "start";
            case KeyEvent.KEYCODE_BUTTON_SELECT: return "select";
            case KeyEvent.KEYCODE_DPAD_LEFT: return "left";
            case KeyEvent.KEYCODE_DPAD_RIGHT: return "right";
            case KeyEvent.KEYCODE_DPAD_UP: return "up";
            case KeyEvent.KEYCODE_DPAD_DOWN: return "down";
            default: return null;
        }
    }
    private void kol(String ad) { WebView w=web(); if(w!=null) w.evaluateJavascript("window.AkinciKol&&AkinciKol('" + ad + "')",null); }
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        boolean pad = source(e.getSource(), InputDevice.SOURCE_GAMEPAD) || source(e.getSource(), InputDevice.SOURCE_JOYSTICK) || source(e.getSource(), InputDevice.SOURCE_DPAD);
        String ad=action(e.getKeyCode());
        if(pad && ad!=null && web()!=null) {
            if(e.getAction()==KeyEvent.ACTION_DOWN && e.getRepeatCount()==0) kol(ad);
            if(e.getAction()==KeyEvent.ACTION_DOWN || e.getAction()==KeyEvent.ACTION_UP) return true;
        }
        return super.dispatchKeyEvent(e);
    }
    @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
        if(e.getActionMasked()!=MotionEvent.ACTION_MOVE || !source(e.getSource(),InputDevice.SOURCE_JOYSTICK) || web()==null)
            return super.dispatchGenericMotionEvent(e);
        int b=0;
        float x=Math.abs(e.getAxisValue(MotionEvent.AXIS_HAT_X))>.5f?e.getAxisValue(MotionEvent.AXIS_HAT_X):e.getAxisValue(MotionEvent.AXIS_X);
        float y=Math.abs(e.getAxisValue(MotionEvent.AXIS_HAT_Y))>.5f?e.getAxisValue(MotionEvent.AXIS_HAT_Y):e.getAxisValue(MotionEvent.AXIS_Y);
        if(x<-.6f)b|=1; else if(x>.6f)b|=2;
        if(y<-.6f)b|=4; else if(y>.6f)b|=8;
        if(Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE))>.65f)b|=16;
        if(Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS))>.65f)b|=32;
        int id=e.getDeviceId(), fresh=b&~axes.get(id,0);axes.put(id,b);
        String[] ad={"left","right","up","down","l2","r2"};
        for(int i=0;i<ad.length;i++) if((fresh&(1<<i))!=0)kol(ad[i]);
        return true;
    }
    @Override public void onPause() {
        com.fk.presence.FkPresenceAndroid.foreground(false);
        axes.clear();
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
        com.fk.presence.FkPresenceAndroid.foreground(true);
        WebView w = web();
        if (w != null) { w.resumeTimers(); w.onResume(); }
        bildir(false);
    }
    @Override public void onDestroy() {
        com.fk.presence.FkPresenceAndroid.foreground(false);
        WebView w = web();
        if (w != null) w.resumeTimers();
        super.onDestroy();
    }
}
X

# The private SDK hook must run AFTER test-surumu.sh generates the deneme application suffix.
