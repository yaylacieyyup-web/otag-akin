# Otağ: Akın

Telefonda oynanan Türk strateji oyunu. Oyna: https://yaylacieyyup-web.github.io/otag-akin/

- `docs/`: yayındaki oyun sayfası
- `kaynak/`: oyunun kaynak kodu
- `sunucu/`: Firebase sunucusu, veritabanı kuralları (`islev/index.js` derlenmiş hâlidir)

Kullanılan modeller, resimler ve sesler `docs/KAYNAKLAR.txt` içinde listelidir. Kodun kullanım hakkı saklıdır.

Derleme: `kaynak/akin` içinde `npm i && node build.mjs`, sonra `kaynak/akin/site` içeriği `docs/` üstüne kopyalanır. Sunucu: `node sunucu/derle.mjs`, sonra `sunucu` içinde `firebase deploy`.

## iPhone uygulaması (`uygulama/`)

Mac gerekmez, derlemeyi GitHub Actions yapar. `docs/` içindeki oyunu paketler, Apple ile girişi ekler.

1. Settings > Secrets and variables > Actions: `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`.
2. Actions > Hazırlık: anahtarları denetler, `com.yaylacigames.otagakin` kimliğini oluşturur.
3. App Store Connect'te uygulama oluşturulur.
4. Actions > iOS > Run workflow: imzalı derler, TestFlight'a yükler.
