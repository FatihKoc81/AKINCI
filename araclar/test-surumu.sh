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
cp -rf android-icons-test/mipmap-* $A/src/deneme/res/
