#!/usr/bin/env bash
# Sunucuyu ve veritabanı kurallarını Firebase'e yükler. Cloud Shell'de çalıştırılır.
cd "$(dirname "$0")" || exit 1
P=otag-81d4d
FB="firebase"; command -v firebase >/dev/null || FB="npx -y firebase-tools@14"
echo "1/3 Hazırlanıyor"
(cd islev && npm ci --no-audit --no-fund --loglevel=error) || { echo "OLMADI: hazırlık"; exit 1; }
echo "2/3 Veritabanı kuralları yükleniyor"
$FB deploy --only firestore --project $P --force --non-interactive || { echo "OLMADI: kurallar"; exit 1; }
echo "3/3 Sunucu yükleniyor, birkaç dakika sürebilir"
for i in 1 2 3; do
  $FB deploy --only functions --project $P --force --non-interactive && { echo; echo "TAMAM: sunucu yüklendi"; exit 0; }
  [ $i -lt 3 ] && { echo "Olmadı, Google izinleri henüz hazır olmayabilir. 60 saniye sonra yeniden denenecek"; sleep 60; }
done
echo "OLMADI: sunucu"; exit 1
