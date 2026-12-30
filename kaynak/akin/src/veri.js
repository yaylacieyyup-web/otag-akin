// Oyunun bütün sayıları burada. Ekran ve savaş hesabı aynı tabloyu okur.
import { Mat as Math, us } from './mat.js';
export const CIT_R = 27; // çitin yarıçapı (m)

// r: kapladığı yer · hp: birinci seviye dayanıklılığı · pay: yağmadaki ağırlığı
export const YAPI = {
  otag: { ad: 'Bey Otağı', r: 5, hp: 5200, pay: 5, max: 5, c: { o: 260, y: 200, a: 40 }, d: 'Obanın kalbi. Büyüdükçe öteki yapılar da büyür. Akında düşerse oba yenilir.' },
  cadir: { ad: 'Çadır', r: 2.9, hp: 1300, pay: 1, max: 5, c: { o: 60, y: 40 }, d: 'Askerler burada barınır. Her seviye 6 askerlik yer açar.' },
  odun: { ad: 'Oduncu Yeri', r: 3.4, hp: 1200, pay: 2, max: 5, c: { o: 50, y: 30 }, d: 'Ormandan odun taşır.' },
  agil: { ad: 'Ağıl', r: 4.9, hp: 1200, pay: 2, max: 5, c: { o: 70, y: 20 }, d: 'Süt, et ve peynir verir.' },
  talim: { ad: 'Er Meydanı', r: 4.2, hp: 1500, pay: 1, max: 5, c: { o: 90, y: 60 }, d: 'İkinci seviyede okçular açılır. Her seviye obana nöbetçi, mızraklı ve okçulara %5 güç katar.' },
  tavla: { ad: 'At Tavlası', r: 4.8, hp: 1500, pay: 1, max: 5, c: { o: 140, y: 120, a: 20 }, d: 'Atlı asker yetiştirmeni sağlar. Her seviye atlılara %5 güç katar.' },
  demir: { ad: 'Demirci', r: 3.3, hp: 1400, pay: 1, max: 5, c: { o: 130, y: 60, a: 30 }, d: 'Her seviye bütün askerlerin vuruşunu ve zırhını %8 artırır.' },
  medrese: { ad: 'Medrese', r: 5.4, hp: 2200, pay: 1, max: 5, cag: 1, c: { o: 260, y: 160, a: 60 }, d: 'Bilgi evi. Kurulduğunda ve her seviyede bir töre puanı kazandırır.' },
  darphane: { ad: 'Darphane', r: 3.7, hp: 1900, pay: 2, max: 5, cag: 2, c: { o: 420, y: 260, a: 90 }, d: 'Devletin kendi akçesini basar.' },
  kule: { ad: 'Okçu Kulesi', r: 2, hp: 1900, pay: 1, max: 5, c: { o: 120, y: 30, a: 15 }, d: 'Obaya yaklaşan düşmana ok atar.' },
  cit: { ad: 'Oba Çiti', r: 2.4, hp: 620, pay: 0, max: 5, c: { o: 110, a: 10 }, d: 'Obayı çevirir. Üçüncü seviyede taş duvara dönüşür.' },
};
// Otağ seviyesine göre kaç tane kurulabilir
export const ADET = {
  otag: [1, 1, 1, 1, 1], cadir: [2, 3, 4, 5, 6], odun: [1, 1, 2, 2, 2], agil: [1, 1, 2, 2, 2], talim: [1, 1, 1, 1, 1],
  medrese: [0, 0, 1, 1, 1], darphane: [0, 0, 0, 0, 1], tavla: [0, 1, 1, 1, 1], demir: [0, 1, 1, 1, 1], kule: [1, 2, 3, 4, 4], cit: [1, 1, 1, 1, 1],
};
export const seviyeHp = (k, l) => YAPI[k].hp * (1 + 0.38 * (l - 1));
export const fiyat = (k, l) => { // l: ulaşılacak seviye
  const p = us(1.85, l - 1), c = {};
  for (const q in YAPI[k].c) c[q] = Math.round((YAPI[k].c[q] * p) / 5) * 5;
  return c;
};

// me: vuruş uzaklığı · sure: iki vuruş arası · gor: düşmanı fark ettiği uzaklık · bina: yapıya hasar çarpanı
export const ASKER = {
  yaya: { ad: 'Mızraklı', cok: 'mızraklı', hp: 135, dm: 15, v: 3.1, me: 1.9, sure: 1.5, gor: 9, bina: 1, ust: ['atli', 'atok'], c: { y: 10 }, d: 'Atlıyı durdurur, ahşap çiti ve yapıyı iyi yıkar.' },
  okcu: { ad: 'Okçu', cok: 'okçu', hp: 78, dm: 12, v: 3.1, me: 19, sure: 2.4, gor: 20, bina: 0.3, ust: ['yaya', 'kapi'], ok: 1, c: { y: 8, o: 6 }, d: 'Uzaktan mızraklıyı eritir. Yanına atlı gelirse dayanamaz.' },
  atli: { ad: 'Atlı', cok: 'atlı', hp: 140, dm: 18, v: 7.2, me: 2.4, sure: 1.5, gor: 12, bina: 0.6, ust: ['okcu', 'atok'], at: 1, c: { y: 20, a: 4 }, d: 'Hızla dalar, okçuyu dağıtır. Mızraklıya karşı zayıftır.' },
  atok: { ad: 'Atlı Okçu', cok: 'atlı okçu', hp: 115, dm: 13, v: 7.4, me: 16, sure: 2.1, gor: 18, bina: 0.25, ust: ['yaya', 'kapi'], ok: 1, at: 1, c: { y: 24, o: 6, a: 6 }, d: 'At üstünde ok atar, vurup yer değiştirir. Surun önünde işe yaramaz.' },
  kapi: { ad: 'Kapıkulu', cok: 'kapıkulu', hp: 230, dm: 23, v: 3, me: 1.8, sure: 1.35, gor: 9, bina: 1.3, ust: ['yaya', 'okcu'], c: { y: 30, a: 14 }, d: 'Devletin ağır zırhlı eri. Pahalıdır, zor düşer.' },
  koc: { ad: 'Koçbaşı', cok: 'koçbaşı', hp: 1500, dm: 330, v: 1.9, me: 2.6, sure: 2.6, gor: 0, bina: 1, ust: [], arac: 1, c: { o: 140, a: 25 }, d: 'Kapıyı ve suru kırar, oka dayanıklıdır. Yanında asker olmazsa yakılır.' },
  man: { ad: 'Mancınık', cok: 'mancınık', hp: 650, dm: 260, v: 1.7, me: 37, sure: 5.2, gor: 0, bina: 1, ust: [], arac: 1, ok: 1, tas: 1, c: { o: 200, a: 45 }, d: 'Sur ardına kaya atar. Atacağı yeri parmağınla seçersin.' },
};
export const ERLER = ['yaya', 'okcu', 'atli', 'atok', 'kapi'], ARACLAR = ['koc', 'man'], HEP = [...ERLER, ...ARACLAR];
export const ARAC_EN = 2; // her araçtan en çok
export const USTUN = 1.75;
export const BOLUK = 14; // bir bölükteki en çok asker

// Bölük düzenleri
export const DUZEN = {
  saf: { ad: 'Saf', d: 'Düz sıra, dengeli' },
  kalkan: { ad: 'Kalkan', d: 'Oktan yarıdan az yara, yavaş yürür' },
  kama: { ad: 'Kama', d: 'Hızlı dalar, sert vurur, çok yara alır' },
  hilal: { ad: 'Hilal', d: 'Geniş yay, duran okçu daha sert atar' },
};
export const HAVA = { acik: { ad: 'Açık hava', d: '' }, yagmur: { ad: 'Yağmur', d: 'Yaylar zayıflar' }, sis: { ad: 'Sis', d: 'Kimse uzağı göremez' }, kar: { ad: 'Kar', d: 'Herkes yavaşlar' } };
export const ARAZI = { tepe: { ad: 'Tepe', d: 'üstündeki okçu uzağa atar' }, orman: { ad: 'Koruluk', d: 'içindeki asker uzaktan görünmez' }, cay: { ad: 'Çay', d: 'suda herkes yavaşlar' } };

export const KOMUTAN = {
  tunga: { ad: 'Tunga', t: 'yaya', tip: 'kTunga', guc: 'Kalkan duvarı', ks: 'Kalkan', d: 'Sekiz saniye askerlerin yarıdan az yara alır.', bekle: 38, sure: 8 },
  aybars: { ad: 'Aybars', t: 'atli', tip: 'kAybars', guc: 'Yıldırım akını', ks: 'Akın', d: 'Sekiz saniye askerlerin çok hızlı koşar, sert vurur.', bekle: 38, sure: 8 },
  sungur: { ad: 'Sungur', t: 'okcu', tip: 'kSungur', guc: 'Ok yağmuru', ks: 'Yağmur', d: 'En yakın düşmanların üstüne ok yağdırır.', bekle: 34, sure: 3, ac: 'boztepe' },
  bozan: { ad: 'Bozan', t: 'yaya', tip: 'kBozan', guc: 'Sur yıkan', ks: 'Yıkım', d: 'Sekiz saniye yapılara ve sura iki buçuk kat vurursunuz.', bekle: 40, sure: 8, ac: 'akcapinar' },
  kutlu: { ad: 'Kutlu', t: 'yaya', tip: 'kKutlu', guc: 'Kımız molası', ks: 'Kımız', d: 'Bütün askerlerin yaralarının yarısını sarar.', bekle: 45, sure: 2, ac: 'demirkaya' },
};
export const ALP_EN = 10;
export const alpXp = (l) => 60 * l; // sonraki seviye için
export const alpVar = (s, k) => !KOMUTAN[k].ac || !!s.yil[KOMUTAN[k].ac];
export const KUSAM = { kl: { ad: 'Kılıç', d: 'Alpın vuruşu' }, zr: { ad: 'Zırh', d: 'Alpın canı' }, at: { ad: 'Tuğ', d: 'Bütün ordunun gücü' } };
export const kusamF = (l) => ({ a: 40 * (l + 1) * (l + 1), o: 60 * (l + 1) });

// Töre ağacı: her dalda beş basamak
export const TORE = {
  mizrak: { ad: 'Mızrak töresi', d: 'Mızraklı ve kapıkuluna %6 güç', t: ['yaya', 'kapi'], g: 0.06 },
  yay: { ad: 'Yay töresi', d: 'Okçu ve atlı okçuya %6 güç', t: ['okcu', 'atok'], g: 0.06 },
  at: { ad: 'At töresi', d: 'Atlı ve atlı okçuya %6 güç', t: ['atli', 'atok'], g: 0.06 },
  kusat: { ad: 'Kuşatma töresi', d: 'Koçbaşı ve mancınığa %15 güç', t: ['koc', 'man'], g: 0.15 },
  yurt: { ad: 'Yurt töresi', d: 'Bütün üretime %12' },
  sur: { ad: 'Sur töresi', d: 'Kulelerine %15, çitine %12 dayanıklılık' },
};
export const TORE_EN = 5;

export const CAG = [
  { ad: 'Oba' },
  { ad: 'Beylik', d: 'Medrese ve atlı okçu açılır, 12 askerlik yer eklenir.', c: { o: 1200, y: 1000, a: 250 }, ot: 3, yil: 'akcapinar' },
  { ad: 'Devlet', d: 'Darphane ve kapıkulu açılır, 12 askerlik yer daha eklenir.', c: { o: 3500, y: 3000, a: 900 }, ot: 5, yil: 'karahisar' },
];

// Hazır obalar. Senin obanla aynı biçimdedir: y yapılar, as nöbetçiler. İleride gerçek oyuncunun obası da buraya gelir.
export const OBA = [
  { id: 'cakal', ad: 'Çakal Yatağı', yer: 'Kuru derenin ağzı', d: 'Yol kesenlerin dağınık konağı. Çiti alçak, kulesi yok.', guc: 0.75, cit: 1, hx: 29, hy: 72, od: { o: 160, y: 150, a: 40 },
    y: [['otag', 1, 0, -9], ['cadir', 1, -10, 2], ['cadir', 1, 10, 1], ['agil', 1, -13, -12], ['odun', 1, 13, -11]],
    as: [['yaya', 7, 0, 5], ['okcu', 4, 5, -2]] },
  { id: 'boztepe', ad: 'Boztepe Obası', yer: 'Çıplak tepenin eteği', d: 'Tek kuleli küçük bir oba. Okçuları kapıyı gözler.', guc: 0.95, cit: 1, hx: 49, hy: 60, on: 'cakal', ar: [['tepe', 19, 41, 11]], od: { o: 260, y: 240, a: 70 },
    y: [['otag', 2, 0, -11], ['cadir', 2, -11, -3], ['cadir', 1, 11, -3], ['cadir', 1, -14, 7], ['agil', 1, 14, 8], ['odun', 2, -11, -15], ['talim', 1, 12, -14], ['kule', 1, 6, 16]],
    as: [['yaya', 10, -3, 8], ['okcu', 8, 4, 6]] },
  { id: 'akcapinar', ad: 'Akçapınar', yer: 'Pınarlı ova', d: 'At yetiştiren zengin bir oba. Atlıları kapıdan çıkıp üstüne gelir.', guc: 1.1, cit: 2, hx: 76, hy: 52, on: 'boztepe', ar: [['cay', 0, 36.5]], od: { o: 380, y: 520, a: 130 },
    y: [['otag', 3, 0, -10], ['cadir', 2, -10, 0], ['cadir', 2, 10, 0], ['cadir', 2, -17, 5], ['agil', 3, 14, 10], ['agil', 2, -13, -13], ['tavla', 2, 14, -11], ['odun', 1, -9, 15], ['kule', 2, 5, 19], ['kule', 1, -20, -4]],
    as: [['yaya', 12, 0, 7], ['okcu', 9, 5, 4], ['atli', 10, -2, 14, 1]] },
  { id: 'demirkaya', ad: 'Demirkaya', yer: 'Maden boğazı', d: 'Demircileri ünlüdür. Zırhları kalın, çiti yüksek kütüktendir.', guc: 1.32, cit: 2, hx: 38, hy: 27, on: 'akcapinar', hv: 'yagmur', ar: [['orman', -20, 38, 9]], od: { o: 700, y: 560, a: 260 },
    y: [['otag', 4, 0, -12], ['cadir', 3, -10, -4], ['cadir', 3, 10, -4], ['cadir', 2, -17, 4], ['cadir', 2, 17, 4], ['demir', 3, -9, 6], ['talim', 3, 8, 6], ['agil', 2, 15, -14], ['odun', 3, -14, -14], ['kule', 3, 5, 19], ['kule', 3, -5, 19], ['kule', 2, 0, -21.5]],
    as: [['yaya', 12, -4, 12], ['yaya', 12, 4, 12], ['okcu', 12, 0, 1], ['atli', 8, 0, 15, 1]] },
  { id: 'karahisar', ad: 'Karataş Hisarı', yer: 'Tekfurun sınırı', d: 'Taş surlu Bizans hisarı. Okçu dolu burçları var, son ve en zorlu akın bu.', guc: 1.2, cit: 4, rum: 1, hx: 74, hy: 15, on: 'demirkaya', hv: 'sis', ar: [['tepe', -20, 41, 11], ['orman', 21, 39, 8]], od: { o: 1100, y: 1000, a: 520 },
    y: [['otag', 5, 0, -9], ['cadir', 4, -11, -2], ['cadir', 4, 11, -2], ['cadir', 4, -9, 8], ['cadir', 3, 9, 8], ['demir', 4, -14, -12], ['talim', 4, 14, -12], ['odun', 3, 18, 6], ['kule', 4, 5.5, 19], ['kule', 4, -5.5, 19], ['kule', 4, 21, -2], ['kule', 4, -21, -2]],
    as: [['yaya', 12, -4, 13], ['yaya', 12, 4, 13], ['yaya', 10, 0, 0], ['okcu', 12, 0, 6], ['okcu', 8, 0, -17], ['atli', 12, 0, 16, 1]] },
];
// Bozkırdaki yerler: küçük bir nöbetle korunur, alınınca sürekli gelir verir
export const YERLER = [
  { id: 'koru', ad: 'Karaağaç Korusu', yer: 'Ulu ağaçların gölgesi', d: 'Küçük bir oduncu konağı.', gel: { o: 14 }, gd: 'Dakikada 14 odun', guc: 0.7, cit: 1, hx: 14, hy: 60, ar: [['orman', -19, 39, 8]], od: { o: 120, y: 40, a: 10 },
    y: [['otag', 1, 0, -6], ['odun', 1, -10, 2], ['odun', 1, 10, 0]], as: [['yaya', 6, 0, 5]] },
  { id: 'otlak', ad: 'Sarıçayır', yer: 'Rüzgârlı düzlük', d: 'Sürüsü bol bir yaylak.', gel: { y: 14 }, gd: 'Dakikada 14 yiyecek', guc: 0.85, cit: 1, hx: 41, hy: 89, on: 'cakal', od: { o: 40, y: 200, a: 20 },
    y: [['otag', 1, 0, -10], ['agil', 1, -11, 3], ['agil', 2, 11, 3], ['cadir', 1, 12, -9]], as: [['yaya', 7, 0, 6], ['atli', 5, 0, 14, 1]] },
  { id: 'maden', ad: 'Bakır Ocağı', yer: 'Kızıl kayalar', d: 'Ocağı bir kule bekler.', gel: { a: 5 }, gd: 'Dakikada 5 akçe', guc: 0.95, cit: 2, hx: 63, hy: 79, on: 'boztepe', ar: [['tepe', 20, 41, 11]], od: { o: 150, y: 60, a: 120 },
    y: [['otag', 2, 0, -10], ['demir', 1, -9, 2], ['odun', 2, 10, 0], ['kule', 2, 5, 17]], as: [['yaya', 12, 0, 6], ['okcu', 6, 3, 0]] },
  { id: 'yilki', ad: 'Yılkı Otlağı', yer: 'Sisli dere yatağı', d: 'Yabani atların yurdu. Atlıları çevik olur.', gel: {}, gd: 'Atlılarına %8 güç', guc: 1, cit: 1, hx: 24, hy: 43, on: 'boztepe', hv: 'sis', ar: [['cay', 0, 37]], od: { o: 80, y: 260, a: 60 },
    y: [['otag', 2, 0, -9], ['tavla', 2, -12, 3], ['tavla', 1, 12, 3], ['cadir', 2, 13, -11]], as: [['yaya', 8, 0, 4], ['atli', 12, 0, 14, 1]] },
  { id: 'kervan', ad: 'Kervan Konağı', yer: 'İpek yolu kavşağı', d: 'Yolu tutan paralı askerler var.', gel: { a: 8 }, gd: 'Dakikada 8 akçe', guc: 1.15, cit: 2, hx: 84, hy: 67, on: 'akcapinar', od: { o: 200, y: 200, a: 260 },
    y: [['otag', 3, 0, -10], ['cadir', 2, -11, 1], ['cadir', 2, 11, 1], ['kule', 2, -6, 17], ['kule', 2, 6, 17]], as: [['yaya', 12, 0, 8], ['okcu', 10, 0, 2], ['atok', 8, 0, 14, 1]] },
  { id: 'oren', ad: 'Eski Ören', yer: 'Yıkık sütunlar', d: 'Bilgelerin eski yurdu. Sakladıkları töre sana kalır.', gel: {}, gd: 'Üç töre puanı', guc: 1.2, cit: 2, hx: 61, hy: 43, on: 'akcapinar', hv: 'yagmur', ar: [['orman', 20, 39, 9]], od: { o: 260, y: 160, a: 120 },
    y: [['otag', 3, 0, -9], ['medrese', 2, -13, 4], ['cadir', 2, 12, 2], ['kule', 3, 5, 18]], as: [['yaya', 12, -4, 11], ['okcu', 12, 4, 3]] },
  { id: 'tuzla', ad: 'Ak Tuzla', yer: 'Karlı tuz gölü kıyısı', d: 'Kışın bile para eden tuzun başı.', gel: { y: 16, a: 6 }, gd: 'Dakikada 16 yiyecek, 6 akçe', guc: 1.35, cit: 3, hx: 16, hy: 20, on: 'demirkaya', hv: 'kar', ar: [['tepe', -20, 41, 10]], od: { o: 400, y: 500, a: 240 },
    y: [['otag', 4, 0, -10], ['cadir', 3, -11, -1], ['cadir', 3, 11, -1], ['agil', 3, -13, -13], ['kule', 3, 5, 19], ['kule', 3, -5, 19]], as: [['yaya', 13, -4, 11], ['yaya', 13, 4, 11], ['okcu', 12, 0, 3]] },
];
export const HEDEF = [...OBA, ...YERLER], hedef = (id) => HEDEF.find((o) => o.id === id);
export const acikMi = (s, o) => !o.on || !!s.yil[o.on] || !!s.yer[o.on];
export const alindi = (s, o) => !!s.yil[o.id] || !!s.yer[o.id];
export const obaAc = (o) => ({ ...o, y: o.y.map(([k, l, x, z]) => ({ k, l, x, z })), as: o.as.map(([t, n, x, z, akinci]) => ({ t, n, x, z, akinci: akinci || 0 })), ar: (o.ar || []).map(([t, x, z, r]) => ({ t, x, z, r })) });

export const YENI = () => ({
  v: 1, t: Date.now(), o: 260, y: 260, a: 60, cit: 1, er: { yaya: 12, okcu: 0, atli: 0, atok: 0, kapi: 0, koc: 0, man: 0 }, kom: 'tunga', alp: {}, tore: {}, tp: 0, cag: 0, yer: {}, yil: {}, toy: { h: 0 }, gl: 0, sy: { ak: 0, as: 0, ya: 0, bs: 0, ta: 0 }, bs: 0, bsT: 420, bsN: 0, is: 0, akin: 0, ses: 1, ilk: 1,
  ob: [{ k: 'otag', l: 1, x: 0, z: -9 }, { k: 'cadir', l: 1, x: -10, z: 0 }, { k: 'odun', l: 1, x: 12, z: -10 }, { k: 'agil', l: 1, x: -14, z: -12 }],
});
export const yerEn = (s) => 84 + 12 * s.cag;
export const erSay = (s) => ERLER.reduce((t, k) => t + s.er[k], 0);
export const yerHesap = (s) => Math.min(yerEn(s), 6 + 12 * s.cag + 6 * s.ob.filter((b) => b.k === 'cadir').reduce((t, b) => t + b.l, 0));
// Sıradaki işler: oyuncuyu yönlendirir, bitince armağan verir
export const ISLER = [
  { y: 'Er Meydanı kur', d: 'Aşağıdan Yapılar düğmesine bas.', f: (s) => s.ob.some((b) => b.k === 'talim'), o: { o: 60, y: 80 } },
  { y: 'Askerini 18’e çıkar', d: 'Ordu düğmesinden mızraklı ekle. Yer yetmezse çadır kur.', f: (s) => erSay(s) >= 18 || s.yil.cakal, o: { o: 60, y: 60 } },
  { y: 'Çakal Yatağı’na akın et', d: 'Harita düğmesine bas, Çakal Yatağı’nı seç.', f: (s) => s.yil.cakal, o: { o: 100, a: 40 } },
  { y: 'Karaağaç Korusu’nu al', d: 'Haritadaki küçük yerler alınınca sürekli gelir verir.', f: (s) => s.yer.koru, o: { y: 100, a: 30 } },
  { y: 'Bir töre seç', d: 'Her yıldız bir töre puanı getirir. Töre düğmesine bas.', f: (s) => Object.keys(s.tore).length > 0, o: { o: 80, y: 80 } },
  { y: 'Otağını ikinci seviyeye çıkar', d: 'Otağa dokun, Yükselt’e bas.', f: (s) => enb(s, 'otag') > 1, o: { y: 120 } },
  { y: 'Okçu yetiştir', d: 'Er Meydanı ikinci seviyeye çıkınca okçular açılır.', f: (s) => s.er.okcu > 0, o: { o: 120 } },
  { y: 'Boztepe Obası’nı düşür', d: 'Okçularını tepeye çıkar, uzağa atarlar.', f: (s) => s.yil.boztepe, o: { a: 80 } },
  { y: 'Koçbaşı yap', d: 'Demirci kur, sonra Ordu ekranında Araçlar’a bas.', f: (s) => s.er.koc > 0, o: { o: 160 } },
  { y: 'Tavla kur, atlı yetiştir', d: 'Atlılar okçulara karşı güçlüdür.', f: (s) => s.er.atli > 0, o: { y: 200 } },
  { y: 'Akçapınar’ı düşür', d: 'Atlıları çayda yavaşlarken mızraklıyla karşıla.', f: (s) => s.yil.akcapinar, o: { a: 120 } },
  { y: 'Beylik ol', d: 'Bey Otağı’na dokun, Beylik ilan et.', f: (s) => s.cag > 0, o: { a: 150 } },
  { y: 'Demirkaya’yı düşür', d: 'Yağmurda yay zayıflar, mancınık ve atlı götür.', f: (s) => s.yil.demirkaya, o: { a: 200 } },
  { y: 'Karataş Hisarı’nı düşür', d: 'Taş sura koçbaşı ve mancınıkla git.', f: (s) => s.yil.karahisar, o: { a: 400 } },
  { y: 'Devlet ol', d: 'Otağın beşinci seviyeye çıkınca devleti ilan et.', f: (s) => s.cag > 1, o: { o: 1000, y: 1000, a: 500 } },
];
// Dakikada üretilen, ambarın aldığı, ordunun gücü, obayı bekleyen nöbetçiler
const topl = (s, k) => s.ob.filter((b) => b.k === k).reduce((t, b) => t + b.l, 0), enb = (s, k) => s.ob.reduce((t, b) => (b.k === k ? Math.max(t, b.l) : t), 0);
export const seviye = enb;
const tor = (s, k) => s.tore[k] || 0;
export const uretim = (s) => {
  const g = 1 + 0.12 * tor(s, 'yurt'), u = { o: 6 + 16 * topl(s, 'odun'), y: 6 + 16 * topl(s, 'agil'), a: 2 * enb(s, 'otag') + 8 * enb(s, 'darphane') };
  for (const y of YERLER) if (s.yer[y.id]) for (const k in y.gel) u[k] += y.gel[k];
  for (const k in u) u[k] = Math.round(u[k] * g); return u;
};
export const ambar = (s) => Math.round(800 * us(1.68, enb(s, 'otag') - 1) / 50) * 50;
export const alpS = (s, k) => s.alp[k] || { l: 1, x: 0, kl: 0, zr: 0, at: 0 };
// Oyuncunun ordusunun tür tür gücü
export function gucler(s) {
  const p = alpS(s, s.kom), g = 1 + 0.08 * enb(s, 'demir') + 0.015 * (p.l - 1) + 0.03 * p.at, ya = 0.05 * Math.max(0, enb(s, 'talim') - 1), at = 0.05 * Math.max(0, enb(s, 'tavla') - 1) + (s.yer.yilki ? 0.08 : 0);
  const c = { yaya: g + ya, okcu: g + ya, kapi: g + ya, atli: g + at, atok: g + at, koc: g, man: g }; for (const k in TORE) for (const t of TORE[k].t || []) c[t] += TORE[k].g * tor(s, k); return c;
}
export const alpGuc = (s) => { const p = alpS(s, s.kom); return { hp: 1 + 0.12 * (p.l - 1) + 0.2 * p.zr, dm: 1 + 0.12 * (p.l - 1) + 0.25 * p.kl, sure: 1 + 0.04 * (p.l - 1) }; };
export const savunma = (s) => ({ kule: 1 + 0.15 * tor(s, 'sur') + 0.08 * enb(s, 'demir'), cit: 1 + 0.12 * tor(s, 'sur') });
export function kendiOba(s, ordu) { // ordu verilirse obayı kendi askerlerin savunur
  const t = enb(s, 'talim'), as = [], sv = savunma(s); if (t) as.push({ t: 'yaya', n: Math.min(12, 3 * t), x: 0, z: 6, akinci: 0, nob: 1 }); if (t > 1) as.push({ t: 'okcu', n: Math.min(12, 2 * t), x: 0, z: 0, akinci: 0, nob: 1 });
  if (ordu) { let i = 0; const yr = [[-5, 15], [6, 15], [-11, 8], [11, 8], [0, 19], [-15, 15], [15, 15], [0, 11], [-18, 4], [18, 4]]; for (const k of ERLER) { let n = ordu[k]; const b = Math.ceil(n / BOLUK); for (let j = 0; j < b; j++) { const q = Math.ceil(n / (b - j)); n -= q; const [x, z] = yr[i++ % yr.length]; as.push({ t: k, n: q, x, z, akinci: 0 }); } } }
  return { id: 'kendi', ad: 'Kendi oban', cit: s.cit, citK: sv.cit, kuleK: sv.kule, guc: gucler(s).yaya, y: s.ob.map((b) => ({ ...b })), as, od: {}, ar: [] };
}
// Obana gelen baskın: gücün kadar kalabalık, her seferinde biraz daha çetin
export function baskinci(s, zar) {
  const n = Math.max(10, Math.round(erSay(s) * 0.62 + 2.2 * topl(s, 'kule') + 2 * enb(s, 'talim'))), ot = enb(s, 'otag'), rum = s.yil.demirkaya && zar() < 0.45 ? 1 : 0, er = {}; er.yaya = Math.round(n * 0.5); er.okcu = ot > 1 ? Math.round(n * 0.25) : 0; er.atli = s.bsN > 1 ? Math.round(n * 0.25) : 0;
  if (s.bsN > 2 && ot > 2) er.koc = s.cit > 2 ? 2 : 1; if (s.bsN > 4 && ot > 3) er.man = 1; const e = gucler(s);
  return { er, rum, arka: s.bsN > 1 && zar() < 0.5 ? 1 : 0, guc: 0.84 + 0.05 * Math.max(0, ot - 2) + 0.28 * ((e.yaya + e.okcu + e.atli) / 3 - 1) + Math.min(0.2, 0.02 * s.bsN), ad: rum ? 'Tekfurun akıncıları' : ['Kara Tuğlular', 'Kuzgun Oymağı', 'Yaban Sürüsü', 'Demir Pençeler'][s.bsN % 4], od: { o: 60 + 45 * ot * ot, y: 60 + 45 * ot * ot, a: 20 + 18 * ot * ot } };
}
// Yapı buraya sığar mı (i: taşınan yapının sırası)
export function sigar(ob, k, x, z, i = -1) {
  if (Math.hypot(x, z) > CIT_R - YAPI[k].r - 1.6) return false;
  if (Math.abs(x) < 2.4 + YAPI[k].r * 0.6 && Math.abs(z) > CIT_R - 7) return false; // kapı önü açık kalsın
  return ob.every((b, j) => j === i || Math.hypot(b.x - x, b.z - z) >= (YAPI[b.k].r + YAPI[k].r) * 0.93);
}
