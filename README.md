# Otağ: Akın

Telefonda oynanan Türk strateji oyunu. Oyna: https://yaylacieyyup-web.github.io/otag-akin/

- `docs/`: yayındaki oyun sayfası
- `kaynak/`: oyunun kaynak kodu
- `sunucu/`: Firebase sunucusu, veritabanı kuralları (`islev/index.js` derlenmiş hâlidir)

Kullanılan modeller, resimler ve sesler `docs/KAYNAKLAR.txt` içinde listelidir. Kodun kullanım hakkı saklıdır.

Derleme: `kaynak/akin` içinde `npm i && node build.mjs`, sonra `kaynak/akin/site` içeriği `docs/` üstüne kopyalanır. Sunucu: `node sunucu/derle.mjs`, sonra `sunucu` içinde `firebase deploy`.
