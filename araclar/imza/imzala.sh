#!/usr/bin/env bash
# İmzasız AAB'yi yükleme anahtarıyla imzalar ve denetler. Kullanım: imzala.sh girdi.aab cikti.aab
set -euo pipefail; umask 077
: "${KEYSTORE_PASS:?}" "${RUNNER_TEMP:?}"; GIR="${1:?}"; CIK="${2:?}"
dur(){ echo "::error::$1"; exit 1; }
[ -s "$GIR" ] || dur "İmzasız AAB bulunamadı."
unzip -Z1 "$GIR" > "$RUNNER_TEMP/liste.txt"
if grep -Eiq '^META-INF/[^/]+\.(RSA|DSA|EC)$|keystore|\.p12$|\.jks$' "$RUNNER_TEMP/liste.txt"; then dur "AAB zaten imzalı ya da içinde anahtar dosyası var."; fi
G="$(mktemp -d "$RUNNER_TEMP/anahtar.XXXXXX")"; trap 'rm -rf "$G"' EXIT
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -pass env:KEYSTORE_PASS -in release.keystore.enc -out "$G/k.p12" 2>/dev/null || dur "Anahtar açılamadı; KEYSTORE_PASS yanlış olabilir."
parmak(){ grep -m1 "SHA256:" | sed 's/.*SHA256://' | tr -d ' :\r\n' | tr 'A-F' 'a-f'; }
A="$(keytool -list -v -keystore "$G/k.p12" -storetype PKCS12 -storepass:env KEYSTORE_PASS -alias akinci | parmak)"
[ "${#A}" -eq 64 ] || dur "Anahtarda akinci adlı kayıt bulunamadı."
[ "$A" != "ac2bcccf94a5cec290644319445342443ff9a746df96ecad9cba488512cfe214" ] || dur "Bu, deneme anahtarı; Play için kullanılmaz."
jarsigner -keystore "$G/k.p12" -storetype PKCS12 -storepass:env KEYSTORE_PASS -keypass:env KEYSTORE_PASS -sigalg SHA256withRSA -digestalg SHA-256 -signedjar "$CIK" "$GIR" akinci >/dev/null || dur "İmzalama başarısız."
jarsigner -verify "$CIK" | grep -q "jar verified" || dur "İmza doğrulanamadı."
B="$(keytool -printcert -jarfile "$CIK" | parmak)"; [ "$A" = "$B" ] || dur "AAB başka bir sertifikayla imzalanmış görünüyor."
chmod 644 "$CIK"; echo "İmza doğru. Sertifika SHA-256: $B"
