// Sunucu ve oyunun birlikte kullandığı adlar ve sınırlar. Serbest yazı yoktur: her ad ve mesaj listeden seçilir.
export const AD1 = ['Ak', 'Kara', 'Gök', 'Boz', 'Kızıl', 'Demir', 'Altın', 'Ulu', 'Yel', 'Kır', 'Börü', 'Tan', 'Çelik', 'Al', 'Yağız', 'Alaca', 'Koca', 'Sarp', 'Ay', 'Gün'];
export const AD2 = ['kurt', 'doğan', 'tuğ', 'pınar', 'kaya', 'yay', 'at', 'otağ', 'taş', 'dağ', 'ok', 'su', 'er', 'boğa', 'tepe', 'kanat', 'göl', 'çınar', 'yurt', 'han'];
export const MESAJ = ['Selam olsun!', 'Hisara vuralım', 'Asker lazım', 'Yolladım', 'Sağ olasın', 'Tebrikler', 'Akına çıkıyorum', 'Öcümüzü alalım', 'Bugün toy var', 'İyi geceler'];
export const obaAd = (a) => (Array.isArray(a) && AD1[a[0]] && AD2[a[1]] ? AD1[a[0]] + AD2[a[1]] : 'Adsız');
export const BOY_EN = 20, ISTEK_EN = 10, VER_EN = 5, SAAT = 36e5;
