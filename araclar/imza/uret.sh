#!/usr/bin/env bash
# AKINCI Play yükleme anahtarını bir kez üretir. Açık anahtar yalnız çalışma makinesinin geçici klasöründe durur ve silinir; depoya şifreli dosya girer.
set -euo pipefail; umask 077
: "${KEYSTORE_PASS:?}" "${RUNNER_TEMP:?}"; ENC=release.keystore.enc
[ ! -e "$ENC" ] || { echo "::error::Şifreli anahtar zaten var."; exit 1; }
G="$(mktemp -d "$RUNNER_TEMP/anahtar.XXXXXX")"; trap 'rm -rf "$G"' EXIT
keytool -genkeypair -storetype PKCS12 -keystore "$G/k.p12" -alias akinci -keyalg RSA -keysize 4096 -sigalg SHA256withRSA -validity 10000 \
  -storepass:env KEYSTORE_PASS -keypass:env KEYSTORE_PASS -dname "CN=AKINCI" >/dev/null
openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -salt -pass env:KEYSTORE_PASS -in "$G/k.p12" -out "$G/k.enc"
# geri açılamayan bir dosya kaydedilmez
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -pass env:KEYSTORE_PASS -in "$G/k.enc" -out "$G/geri.p12"
cmp -s "$G/k.p12" "$G/geri.p12" || { echo "::error::Şifreli anahtar geri açılamadı."; exit 1; }
cp "$G/k.enc" "$ENC"; chmod 644 "$ENC"
echo "Yükleme sertifikasının parmak izi (gizli değildir):"
keytool -list -v -keystore "$G/k.p12" -storetype PKCS12 -storepass:env KEYSTORE_PASS -alias akinci | grep -E "SHA1:|SHA256:"
