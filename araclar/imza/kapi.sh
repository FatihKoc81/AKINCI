#!/usr/bin/env bash
# İmza iş akışlarının giriş denetimi. Kullanım: kapi.sh uret|imzala
# Parola yoksa, depo özel değilse ya da anahtarın durumu işe uymuyorsa hiçbir şey yapmadan durur. Parola hiçbir satırda yazdırılmaz.
set -euo pipefail
IS="${1:?uret ya da imzala}"; ENC=release.keystore.enc
dur(){ echo "::error::$1"; exit 1; }
[ "${GITHUB_REF:-}" = "refs/heads/main" ] || dur "Yalnız main dalında çalışır."
[ -n "${KEYSTORE_PASS:-}" ] || dur "KEYSTORE_PASS gizli değeri boş. Önce depo ayarlarından eklenmeli."
[ "${#KEYSTORE_PASS}" -ge 12 ] || dur "KEYSTORE_PASS en az 12 karakter olmalı."
# deponun o anki durumu sorulur; yanıt alınamazsa da durulur
OZEL="$(gh api "repos/$GITHUB_REPOSITORY" -q .private 2>/dev/null || true)"
[ "$OZEL" = "true" ] || dur "Depo özel (private) değil ya da durumu okunamadı."
case "$IS" in
  uret) [ ! -e "$ENC" ] || dur "Şifreli anahtar zaten var; yenisi üretilmez."
        [ "$(git rev-parse --is-shallow-repository)" = "false" ] || dur "Depo geçmişi eksik indirildi."
        [ -z "$(git log --all --format=%h -- "$ENC")" ] || dur "Depo geçmişinde bir şifreli anahtar var; yenisi üretilmez." ;;
  imzala) [ -s "$ENC" ] || dur "$ENC yok. Önce anahtar üretilmeli." ;;
  *) dur "Bilinmeyen iş: $IS" ;;
esac
echo "Denetim geçti: $IS"
