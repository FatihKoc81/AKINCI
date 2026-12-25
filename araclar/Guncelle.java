package com.fatihkoc.akinci;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Pattern;

/** Test uygulamasının kendini yenilemesi: APK iner, denetlenir, kurmayı Android'in kendi ekranı yapar. */
@CapacitorPlugin(name = "Guncelle")
public class Guncelle extends Plugin {
    // yalnız oyunun kendi deposundaki, commit'e sabitlenmiş APK indirilir
    private static final Pattern ADRES = Pattern.compile("https://cdn\\.jsdelivr\\.net/gh/FatihKoc81/AKINCI@[0-9a-f]{40}/AKINCI\\.apk");
    private static final long EN_COK = 120L * 1024 * 1024;
    private volatile long indi, boyut;
    private volatile boolean suruyor, vazgec, izinBekliyor;
    private static final String TEST = "com.fatihkoc.akinci.test";
    private boolean testUygulamasi() { return TEST.equals(getContext().getPackageName()); }

    private File dosya() {
        File d = new File(getContext().getCacheDir(), "guncelle");
        d.mkdirs();
        return new File(d, "AKINCI.apk");
    }

    @SuppressWarnings("deprecation")
    private long kod(PackageInfo p) { return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode; }

    @PluginMethod
    public void bilgi(PluginCall call) {
        try {
            PackageInfo p = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            JSObject o = new JSObject();
            o.put("kod", kod(p));
            o.put("ad", p.versionName);
            o.put("paket", p.packageName);
            call.resolve(o);
        } catch (Exception e) { call.reject("bilgi", "BILGI"); }
    }

    @PluginMethod
    public void durum(PluginCall call) {
        JSObject o = new JSObject();
        o.put("indi", indi);
        o.put("boyut", boyut);
        call.resolve(o);
    }

    @PluginMethod
    public void vazgec(PluginCall call) { vazgec = true; call.resolve(); }

    /** İndirir ve denetler; hazır olunca kurma ekranını açar. */
    @PluginMethod
    public void kur(final PluginCall call) {
        if (!testUygulamasi()) { call.reject("kanal", "KANAL"); return; }
        final String url = call.getString("url", ""), ozet = call.getString("sha256", "");
        if (url == null || !ADRES.matcher(url).matches() || ozet == null || !ozet.matches("[0-9a-f]{64}")) { call.reject("adres", "ADRES"); return; }
        synchronized (this) { if (suruyor) { call.reject("suruyor", "SURUYOR"); return; } suruyor = true; }
        vazgec = false; izinBekliyor = false; indi = 0; boyut = 0;
        new Thread(() -> {
            String hata = null, sonuc = null;
            try {
                hata = indir(url, ozet);
                if (vazgec) hata = "VAZGEC";
                if (hata == null) hata = denetle();
                if (vazgec) hata = "VAZGEC";
                if (hata == null) sonuc = kurmaEkrani();
            } catch (Exception e) { hata = "INDIRME"; }
            suruyor = false;
            if (hata == null && sonuc != null) {
                JSObject o = new JSObject(); o.put("durum", sonuc); call.resolve(o);
            } else { dosya().delete(); String h = hata == null ? "KURMA" : hata; call.reject(h, h); }
        }).start();
    }

    /** İnen dosya duruyorsa kurma ekranını yeniden açar. */
    @PluginMethod
    public void ac(PluginCall call) {
        if (!testUygulamasi()) { call.reject("kanal", "KANAL"); return; }
        String h = suruyor ? "SURUYOR" : !dosya().exists() ? "YOK" : denetle();
        if (h != null) { call.reject(h, h); return; }
        String sonuc = kurmaEkrani();
        if (sonuc == null) { call.reject("KURMA", "KURMA"); return; }
        JSObject o = new JSObject(); o.put("durum", sonuc); call.resolve(o);
    }

    private String indir(String url, String ozet) throws Exception {
        HttpURLConnection b = (HttpURLConnection) new URL(url).openConnection();
        b.setInstanceFollowRedirects(false); // Commit'e sabitlenmiş tek güvenli CDN adresi; başka sunucuya yönlenmez.
        b.setConnectTimeout(15000);
        b.setReadTimeout(30000);
        try {
            if (vazgec) return "VAZGEC";
            if (b.getResponseCode() != 200) return "INDIRME";
            boyut = Math.max(0, Build.VERSION.SDK_INT >= 24 ? b.getContentLengthLong() : b.getContentLength());
            if (boyut > EN_COK) return "BOZUK";
            if (dosya().getParentFile().getUsableSpace() < Math.max(boyut, 40L * 1024 * 1024) * 2) return "YER";
            MessageDigest m = MessageDigest.getInstance("SHA-256");
            File tam = dosya(), gecici = new File(tam.getParentFile(), "AKINCI.apk.part");
            if (tam.exists() && !tam.delete()) return "YER";
            if (gecici.exists() && !gecici.delete()) return "YER";
            try (InputStream g = b.getInputStream(); FileOutputStream c = new FileOutputStream(gecici)) {
                byte[] t = new byte[65536];
                for (int n; (n = g.read(t)) > 0; ) {
                    if (vazgec) return "VAZGEC";
                    c.write(t, 0, n);
                    m.update(t, 0, n);
                    if ((indi += n) > EN_COK) return "BOZUK";
                }
            }
            StringBuilder s = new StringBuilder();
            for (byte x : m.digest()) s.append(String.format("%02x", x));
            if (vazgec) return "VAZGEC";
            if (boyut > 0 && indi != boyut || !s.toString().equals(ozet)) return "BOZUK";
            return gecici.renameTo(tam) ? null : "YER";
        } finally {
            b.disconnect();
            new File(dosya().getParentFile(), "AKINCI.apk.part").delete();
        }
    }

    @SuppressWarnings("deprecation")
    private Set<Signature> imza(PackageInfo p) {
        Signature[] s = Build.VERSION.SDK_INT >= 28 ? (p.signingInfo == null ? null : p.signingInfo.getApkContentsSigners()) : p.signatures;
        return s == null ? new HashSet<>() : new HashSet<>(Arrays.asList(s));
    }

    /** Aynı uygulama, aynı imza ve daha yeni sürüm değilse kurulmaz. */
    @SuppressWarnings("deprecation")
    private String denetle() {
        try {
            PackageManager y = getContext().getPackageManager();
            int f = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
            PackageInfo ben = y.getPackageInfo(getContext().getPackageName(), f), yeni = y.getPackageArchiveInfo(dosya().getPath(), f);
            if (yeni == null || !ben.packageName.equals(yeni.packageName)) return "BOZUK";
            Set<Signature> i = imza(yeni);
            if (i.isEmpty() || !i.equals(imza(ben))) return "IMZA";
            return kod(yeni) > kod(ben) ? null : "ESKI";
        } catch (Exception e) { return "BOZUK"; }
    }

    private String kurmaEkrani() {
        if (!testUygulamasi()) return null;
        try {
            if (Build.VERSION.SDK_INT >= 26 && !getContext().getPackageManager().canRequestPackageInstalls()) {
                izinBekliyor = true;
                Intent ayar = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + TEST));
                ayar.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(ayar);
                return "izin";
            }
            izinBekliyor = false;
            Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", dosya());
            Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(u, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            return "kurulum";
        } catch (Exception e) { izinBekliyor = false; return null; }
    }

    // Kullanıcı Android'in izin ekranından geri dönerse, yalnız izni kendi açtıysa
    // imzası tekrar doğrulanan dosyanın Android kurulum onayını aç.
    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (!izinBekliyor || !testUygulamasi()) return;
        izinBekliyor = false;
        if (Build.VERSION.SDK_INT >= 26 && getContext().getPackageManager().canRequestPackageInstalls()
                && !suruyor && !vazgec && denetle() == null) kurmaEkrani();
    }
}
