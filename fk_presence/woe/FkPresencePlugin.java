package com.fk.presence;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** No JS-supplied identity, arbitrary path, endpoint or payload accepted. */
@CapacitorPlugin(name="FkPresence")
public final class FkPresencePlugin extends Plugin {
    @PluginMethod public void available(PluginCall call) {
        JSObject result=new JSObject();
        result.put("available", FkPresenceAndroid.available());
        call.resolve(result);
    }
    @PluginMethod public void showConsent(PluginCall call) {
        if(!FkPresenceAndroid.available() || getActivity()==null){call.reject("Test ölçümü yapılandırılmadı");return;}
        getActivity().runOnUiThread(() -> {
            if(getActivity()==null || getActivity().isFinishing() || getActivity().isDestroyed()){call.reject("Ekran kapalı");return;}
            FkPresenceAndroid.showConsent(getActivity()); call.resolve();
        });
    }
}
