#!/bin/bash
# "deneme" derlemesini ekler: Play sürümüyle çakışmayan, telefona yanına kurulan ayrı test uygulaması.
# Play (release) derlemesinin kimliği, adı ve simgesi değişmez. `cap add/sync android` sonrasında depo kökünden çalıştırılır.
set -euo pipefail
A=android/app; test -f $A/build.gradle; ! grep -q "deneme {" $A/build.gradle
cat >> $A/build.gradle <<'G'

android {
    buildTypes {
        deneme {
            initWith release
            applicationIdSuffix ".test"
            matchingFallbacks = ["release"]
        }
    }
}
G
mkdir -p $A/src/deneme/res/values
cat > $A/src/deneme/res/values/strings.xml <<'X'
<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">World of Empires Test</string>
    <string name="title_activity_main">World of Empires Test</string>
    <string name="package_name">com.fatihkoc.akinci.test</string>
    <string name="custom_url_scheme">com.fatihkoc.akinci.test</string>
</resources>
X

# Test uygulaması kendini yeniler: "Güncelle" eklentisi ve kurma izni YALNIZ bu derlemeye girer.
# Play (release) derlemesinde ikisi de yoktur; orada buton Play sayfasını açar (Play kendi kendini güncelleyen uygulamaya izin vermez).
J=$A/src/deneme/java/com/fatihkoc/akinci; mkdir -p "$J" $A/src/deneme/assets
cp araclar/Guncelle.java "$J/Guncelle.java"
echo '[{"pkg":"akinci-guncelle","classpath":"com.fatihkoc.akinci.Guncelle"}]' > $A/src/deneme/assets/capacitor.plugins.json
cat > $A/src/deneme/AndroidManifest.xml <<'X'
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />
</manifest>
X
