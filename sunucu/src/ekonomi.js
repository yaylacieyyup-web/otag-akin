// Altın, görevler, Sefer Yolu, Pazar. Sunucu ve oyun aynı kuralları kullanır; karar her zaman sunucunundur.
import { ambar, seviye, erSay, yerHesap } from '../../kaynak/akin/src/veri.js';
const GUN = 864e5, TR = 3 * 36e5, SEZ0 = Date.UTC(2026, 11, 28) - TR; export const SEZ_GUN = 28, BASAMAK = 30, BAS_PUAN = 150; // günler Türkiye saatiyle değişir, haftalar pazartesi başlar
export const gunNo = (t) => Math.floor((t + TR) / GUN), haftaNo = (t) => Math.floor((t - SEZ0) / (7 * GUN)), sezonNo = (t) => Math.max(0, Math.floor((t - SEZ0) / (SEZ_GUN * GUN)));
export const gunBit = (t) => (gunNo(t) + 1) * GUN - TR, haftaBit = (t) => SEZ0 + (haftaNo(t) + 1) * 7 * GUN, sezonBit = (t) => SEZ0 + (sezonNo(t) + 1) * SEZ_GUN * GUN;
export const SEZON_AD = ['Akdoğan Seferi', 'Ulu Kervan Seferi', 'Yağız At Seferi', 'Demirkazık Seferi', 'Kızıl Ova Seferi', 'Gök Tuğ Seferi'], sezonAd = (n) => SEZON_AD[n % SEZON_AD.length];

// Sancaklar: yalnız görünüştür, güç vermez. z zemin, r damga, s simge, kn kenar
export const SANCAK = {
  ak: { ad: 'Ak Sancak', z: '#e8e0cc', r: '#8e1f26', s: 'ev' }, kizil: { ad: 'Kızıl Sancak', z: '#a3222b', r: '#f3e3b4', s: 'akin', f: 80 }, gok: { ad: 'Gök Sancak', z: '#2f7fa8', r: '#f4f1e6', s: 'yaya', f: 80 },
  yagiz: { ad: 'Yağız Sancak', z: '#26221f', r: '#d9b25a', s: 'atli', f: 120 }, cayir: { ad: 'Çayır Sancağı', z: '#3f6b35', r: '#f0e2a6', s: 'okcu', f: 120 }, bakir: { ad: 'Bakır Sancak', z: '#9a4f24', r: '#fbe9c8', s: 'kalkan', f: 160 },
  mor: { ad: 'Erguvan Sancak', z: '#5d2f6b', r: '#f1d58c', s: 'vur', kn: '#d9ab45', f: 260 }, altin: { ad: 'Altın Tuğ', z: '#7a1420', r: '#f6cf62', s: 'tore', kn: '#f0c14b', f: 400 },
  yolcu: { ad: 'Yolcu Sancağı', z: '#36606b', r: '#e9dcb0', s: 'yer', n: 'Sefer Yolu’nun son basamağı' }, berat: { ad: 'Berat Sancağı', z: '#14323b', r: '#4cc3b8', s: 'atok', kn: '#4cc3b8', n: 'Sefer Beratı’nın ilk basamağı' },
  akinci: { ad: 'Akıncı Sancağı', z: '#2b2f45', r: '#e7e9f0', s: 'atli', kn: '#c9ced9', n: 'Sefer Beratı’nın on beşinci basamağı' }, hakan: { ad: 'Hakan Sancağı', z: '#12263f', r: '#f4c95a', s: 'bey', kn: '#f4c95a', n: 'Sefer Beratı’nın son basamağı' },
  oncu: { ad: 'Öncü Sancağı', z: '#205361', r: '#ffd98a', s: 'hucum', kn: '#ffd98a', n: 'Yola Çıkış Sandığı’ndan çıkar' },
};
// Bey donanımı: savaşta ordunun başındaki beyde görünür. Kılıç daha sert ve daha çok düşmana vurur, zırh gelen darbeyi keser.
// v yüzde, f altın, sv beyin bir savuruşta fazladan vurduğu düşman, n nasıl kazanıldığı
export const YUVA = { kl: { ad: 'Kılıç', d: 'Vuruş', s: 'vur' }, zr: { ad: 'Zırh', d: 'Koruma', s: 'zirh' }, tl: { ad: 'Tulga', d: 'Can', s: 'bey' }, pl: { ad: 'Pelerin', d: 'Alp gücü süresi', s: 'pelerin' } };
const TAKIM_N = 'Akdoğan Takımı ile gelir', dz = (y, L) => Object.fromEntries(L.map(([ad, v, f, sv], i) => [y + i, { y, i, ad, v, ...(sv ? { sv } : {}), ...(f ? { f } : i ? { n: TAKIM_N } : {}) }]));
export const DONANIM = {
  ...dz('kl', [['Er Kılıcı', 0], ['Bozkır Kılıcı', 10, 100], ['Kızıl Kabza', 20, 240, 1], ['Kurt Başlı Kılıç', 32, 480, 1], ['Hakan Kılıcı', 45, 900, 2], ['Akdoğan Kılıcı', 45, 0, 2]]),
  ...dz('zr', [['Deri Zırh', 0], ['Pullu Zırh', 6, 100], ['Demir Zırh', 12, 240], ['Tunç Zırh', 18, 480], ['Hakan Zırhı', 25, 900], ['Akdoğan Zırhı', 25]]),
  ...dz('tl', [['Sade Tulga', 0], ['Tüylü Tulga', 6, 70], ['Kürklü Tulga', 12, 180], ['Kartal Tulga', 18, 380], ['Hakan Tulgası', 25, 720], ['Akdoğan Tulgası', 25]]),
  ...dz('pl', [['Pelerinsiz', 0], ['Keçe Pelerin', 8, 80], ['Al Pelerin', 15, 200], ['Kurt Postu', 22, 420], ['Hakan Pelerini', 30, 800], ['Akdoğan Pelerini', 30]]),
};
export const DN0 = { kl: 0, zr: 0, tl: 0, pl: 0 }, dnTemiz = (d) => Object.fromEntries(Object.keys(DN0).map((y) => [y, DONANIM[y + d?.[y]] ? d[y] : 0]));
// Dört parçası aynı takımdan olana takım gücü
export const TAKIM_GUC = { hakan: { i: 4, ad: 'Hakan Duruşu', d: 'Canı yarının altına inen bey %30 daha az yaralanır.' }, dogan: { i: 5, ad: 'Doğan Pençesi', d: 'Beyin her dördüncü vuruşu iki kat işler.' } };
export const dnGuc = (d) => { const q = dnTemiz(d), X = (y) => DONANIM[y + q[y]], v = (y) => X(y).v / 100; return { dm: 1 + v('kl'), hp: 1 + v('tl'), sure: 1 + v('pl'), kor: v('zr'), sav: X('kl').sv || 0, oz: Object.keys(TAKIM_GUC).find((k) => Object.values(q).every((i) => i === TAKIM_GUC[k].i)) || '' }; };
export const dnUygula = (g, d) => { const q = dnGuc(d); return { ...q, hp: g.hp * q.hp, dm: g.dm * q.dm, sure: g.sure * q.sure }; };
export const LIG = [[0, 'Er'], [80, 'Onbaşı'], [200, 'Yüzbaşı'], [400, 'Binbaşı'], [700, 'Tümenbaşı'], [1100, 'Boy Beyi'], [1600, 'Hakan']], lig = (k) => LIG.filter((x) => k >= x[0]).at(-1)[1], ligSon = (k) => LIG.find((x) => k < x[0]) || null;

// Ödül: altin, k (ambarın şu kadarı odun ve yiyecek), ak (ambarın şu kadarı akçe), tp, er, sn (sancak)
export const odul = (d, s) => { const en = ambar(s), y = (v) => Math.round((en * v) / 10) * 10, r = {}; if (d.altin) r.altin = d.altin; if (d.k) r.o = r.y = y(d.k); if (d.ak) r.a = y(d.ak); if (d.tp) r.tp = d.tp; if (d.er) r.er = d.er; if (d.sn) r.sn = d.sn; return r; };
export const YOL = (n) => (n === BASAMAK ? { sn: 'yolcu' } : n % 5 === 0 ? { altin: 20 } : n % 10 === 4 ? { tp: 1 } : n % 2 ? { k: 0.12 } : { ak: 0.05 });
export const BERAT = (n) => (n === 1 ? { sn: 'berat' } : n === 15 ? { sn: 'akinci' } : n === BASAMAK ? { sn: 'hakan' } : n % 5 === 0 ? { altin: 60 } : n % 6 === 2 ? { tp: 1 } : n % 2 ? { k: 0.3 } : { ak: 0.12 });
export const basamak = (p) => Math.min(BASAMAK, Math.floor(p / BAS_PUAN));

// Sayaçlar: ilk beşi oyunun kaydından, son üçü sunucudan
export const SAY = ['ak', 'as', 'ya', 'bs', 'ta'], sayac = (o, s) => ({ ...Object.fromEntries(SAY.map((k) => [k, s?.sy?.[k] || 0])), uz: o.sy?.uz || 0, hv: o.sy?.hv || 0, yo: o.sy?.yo || 0, gr: gunNo(Date.now()) });
export const GOREV = {
  gir: { ad: 'Obana uğra', k: 'gr', n: 0 }, ak2: { ad: 'Bozkırda 2 akın kazan', k: 'ak', n: 2 }, as10: { ad: '10 asker yetiştir', k: 'as', n: 10 }, uz2: { ad: 'Oyunculara 2 akın yap', k: 'uz', n: 2 }, ya1: { ad: 'Bir yapı kur ya da yükselt', k: 'ya', n: 1, u: (o, s) => seviye(s, 'otag') < 5 },
  bs1: { ad: 'Bir baskını savuştur', k: 'bs', n: 1, u: (o, s) => !!s.yil.cakal }, ta1: { ad: 'Toyda yarış', k: 'ta', n: 1, u: (o, s) => !!s.yil.cakal }, hv1: { ad: 'Boyunla hisara vur', k: 'hv', n: 1, u: (o) => !!o.boy }, yo3: { ad: 'Boydaşına 3 asker yolla', k: 'yo', n: 3, u: (o) => !!o.boy },
};
export const HGOREV = { hak: { ad: 'Bozkırda 10 akın kazan', k: 'ak', n: 10 }, huz: { ad: 'Oyunculara 7 akın yap', k: 'uz', n: 7 }, has: { ad: '60 asker yetiştir', k: 'as', n: 60 } };
export const GPUAN = 50, HPUAN = 200, GTAM = { altin: 5 }; // dördü de bitince
export const GELIS = [{ k: 0.15 }, { ak: 0.08 }, { altin: 10 }, { k: 0.25 }, { ak: 0.15 }, { tp: 1 }, { altin: 30 }]; // yedi günlük geliş armağanı
export const BASARI = {
  otag3: { ad: 'Otağın 3. seviyede', f: (o, s) => seviye(s, 'otag'), n: 3, al: 20 }, otag5: { ad: 'Otağın 5. seviyede', f: (o, s) => seviye(s, 'otag'), n: 5, al: 60 }, beylik: { ad: 'Beylik ol', f: (o, s) => s.cag, n: 1, al: 30 }, devlet: { ad: 'Devlet ol', f: (o, s) => s.cag, n: 2, al: 80 },
  yildiz: { ad: 'Bozkırda 15 yıldız topla', f: (o, s) => Object.values(s.yil).reduce((t, v) => t + v, 0), n: 15, al: 60 }, yerler: { ad: 'Yedi yeri de al', f: (o, s) => Object.keys(s.yer).length, n: 7, al: 40 }, ordu: { ad: '80 kişilik ordu kur', f: (o, s) => erSay(s), n: 80, al: 40 },
  tug: { ad: '400 tuğ topla', f: (o) => o.kupa, n: 400, al: 50 }, akinci: { ad: 'Oyunculara 50 akın yap', f: (o) => o.sy?.uz || 0, n: 50, al: 60 }, boy: { ad: 'Bir boya katıl', f: (o) => (o.boy ? 1 : 0), n: 1, al: 20 },
};
// Altınla alınanlar. en: günde en çok kaç kez
export const ESYA = {
  araba: { ad: 'Erzak arabası', d: 'Odun ve yiyecek', f: 30, od: { k: 0.25 }, en: 3, s: 'o' }, kervan: { ad: 'Ulu kervan', d: 'Bol odun ve yiyecek', f: 80, od: { k: 0.75 }, en: 2, s: 'y' }, kese: { ad: 'Akçe kesesi', d: 'Akçe', f: 60, od: { ak: 0.35 }, en: 2, s: 'a' },
  er: { ad: 'Gönüllü bölük', d: '6 mızraklı ve 6 okçu', f: 50, od: { er: { yaya: 6, okcu: 6 } }, en: 1, s: 'yaya', ot: 2 }, kalkan: { ad: 'Bir günlük koruma', d: 'Oyuncular obana akın edemez. Sen akına çıkarsan kalkar.', f: 60, en: 1, s: 'kalkan' },
};
// Parayla alınanlar: App Store ürünleri. Fiyatı App Store söyler.
const PK = 'com.yaylacigames.otagakin.'; export const URUN = {
  [PK + 'altin100']: { ad: 'Bir avuç altın', altin: 100 }, [PK + 'altin550']: { ad: 'Altın kesesi', altin: 550 }, [PK + 'altin1200']: { ad: 'Altın sandığı', altin: 1200 }, [PK + 'altin2600']: { ad: 'Hazine arabası', altin: 2600 },
  [PK + 'berat']: { ad: 'Sefer Beratı', berat: 1, altin: 0, yedek: 450 }, [PK + 'sandik']: { ad: 'Yola Çıkış Sandığı', sandik: 1, altin: 300, od: { k: 0.6, ak: 0.3, sn: 'oncu' }, yedek: 300 },
  [PK + 'takim']: { ad: 'Akdoğan Takımı', takim: 5, yedek: 700 },
}; export const TAKIM_ID = PK + 'takim', BERAT_ID = PK + 'berat', SANDIK_ID = PK + 'sandik';

// ---------- oyuncunun hazinesi (o: sunucudaki kayıt, s: oba, pay: payı ambara yollayan işlev)
export const hazineYeni = () => ({ altin: 0, sn: 'ak', sny: ['ak'], gc: { s: -1, p: 0, b: 0, al: [], alb: [] }, gv: { g: -1, L: [], b: {}, al: [], t: 0 }, hv: { h: -1, b: {}, al: [] }, gl: { g: -1, n: 0 }, es: { g: -1, n: {} }, bs: [], ilkAl: 0, dn: { ...DN0 }, dny: [] });
export function ver(o, s, d, pay) { const r = odul(d, s), h = o.hz, p = {}; if (r.sn) { if (h.sny.includes(r.sn)) { delete r.sn; r.altin = (r.altin || 0) + 50; } else h.sny.push(r.sn); } h.altin += r.altin || 0; for (const k of ['o', 'y', 'a', 'tp', 'er']) if (r[k]) p[k] = r[k]; if (Object.keys(p).length) pay(o, p); return r; }
const kar = (n) => { let r = (n * 48271) % 2147483647 || 1; return () => (r = (r * 16807) % 2147483647) / 2147483647; };
export function taze(o, s, t, pay) { // gün, hafta ve sezon değiştiyse yenisini açar
  const h = (o.hz = { ...hazineYeni(), ...o.hz }), c = sayac(o, s), g = gunNo(t), hf = haftaNo(t), sz = sezonNo(t);
  if (h.gc.s !== sz) { if (h.gc.s >= 0) for (let n = 1; n <= basamak(h.gc.p); n++) { if (!h.gc.al.includes(n)) ver(o, s, YOL(n), pay); if (h.gc.b && !h.gc.alb.includes(n)) ver(o, s, BERAT(n), pay); } h.gc = { s: sz, p: 0, b: 0, al: [], alb: [] }; } // alınmamış ödüller yanmaz
  if (h.gv.g !== g) { const z = kar(g + 7), L = Object.keys(GOREV).filter((k) => k !== 'gir' && (!GOREV[k].u || GOREV[k].u(o, s))), q = ['gir']; while (q.length < 4) q.push(L.splice(Math.floor(z() * L.length), 1)[0]); h.gv = { g, L: q, b: c, al: [], t: 0 }; }
  if (h.hv.h !== hf) h.hv = { h: hf, b: c, al: [] }; if (h.es.g !== g) h.es = { g, n: {} };
  for (const q of [h.gv.b, h.hv.b]) for (const k in c) if (!(q[k] <= c[k])) q[k] = c[k]; return c; // oba baştan başladıysa sayaç geri gitmiş olabilir
}
export const ilerle = (G, b, c) => (G.n ? Math.min(G.n, Math.max(0, (c[G.k] || 0) - (b[G.k] || 0))) : 0), bitti = (G, b, c) => ilerle(G, b, c) >= G.n;
export const gelisHazir = (h, t) => h.gl.g < gunNo(t), gelisSira = (h, t) => (h.gl.g === gunNo(t) - 1 ? h.gl.n % 7 : 0); // bir gün atlanırsa baştan başlar
// Tek kapı: istenen işi yapar, hata varsa yazı döndürür
export function hazineIs(o, s, D, t, pay) {
  const c = taze(o, s, t, pay), h = o.hz, y = (d) => ({ od: ver(o, s, d, pay) });
  switch (D.is) {
    case 'bak': return {};
    case 'gelis': { if (!gelisHazir(h, t)) return 'Bugünün armağanını aldın.'; const i = gelisSira(h, t); h.gl = { g: gunNo(t), n: i + 1 }; return y(GELIS[i]); }
    case 'gorev': { const i = D.k; if (!h.gv.L.includes(i) || h.gv.al.includes(i)) return 'Bu görev kapandı.'; if (!bitti(GOREV[i], h.gv.b, c)) return 'Görev henüz bitmedi.'; h.gv.al.push(i); h.gc.p += GPUAN; let od = {}; if (h.gv.al.length === 4 && !h.gv.t) { h.gv.t = 1; od = ver(o, s, GTAM, pay); } return { puan: GPUAN, od }; }
    case 'hafta': { const i = D.k; if (!Object.hasOwn(HGOREV, i) || h.hv.al.includes(i)) return 'Bu görev kapandı.'; if (!bitti(HGOREV[i], h.hv.b, c)) return 'Görev henüz bitmedi.'; h.hv.al.push(i); h.gc.p += HPUAN; return { puan: HPUAN, od: {} }; }
    case 'basari': { const B = Object.hasOwn(BASARI, D.k) ? BASARI[D.k] : null; if (!B || h.bs.includes(D.k)) return 'Bu ödül alındı.'; if (B.f(o, s) < B.n) return 'Henüz tamamlanmadı.'; h.bs.push(D.k); return y({ altin: B.al }); }
    case 'yol': { // açılmış ama alınmamış bütün basamaklar
      const T = {}; let n = 0; const top = (r) => { n++; for (const k in r) if (k === 'sn') (T.snL ??= []).push(r.sn); else if (k === 'er') T.er = r.er; else T[k] = (T[k] || 0) + r[k]; };
      for (let i = 1; i <= basamak(h.gc.p); i++) { if (!h.gc.al.includes(i)) { h.gc.al.push(i); top(ver(o, s, YOL(i), pay)); } if (h.gc.b && !h.gc.alb.includes(i)) { h.gc.alb.push(i); top(ver(o, s, BERAT(i), pay)); } } return n ? { od: T } : 'Alınacak ödül yok.'; }
    case 'esya': { const E = Object.hasOwn(ESYA, D.k) ? ESYA[D.k] : null; if (!E) return 'Bu eşya yok.'; if (E.ot && seviye(s, 'otag') < E.ot) return `Bey Otağı ${E.ot}. seviyede açılır.`; if ((h.es.n[D.k] || 0) >= E.en) return 'Bugünlük bu kadar. Yarın yine gel.'; if (h.altin < E.f) return 'Altının yetmiyor.';
      if (D.k === 'kalkan') { if (o.kalkan > t + 12 * 36e5) return 'Oban zaten koruma altında.'; o.kalkan = Math.max(o.kalkan, t) + GUN; } if (E.od?.er && erSay(s) + Object.values(E.od.er).reduce((a, b) => a + b, 0) > yerHesap(s)) return 'Asker yerin dolu. Önce çadır kur.'; h.altin -= E.f; h.es.n[D.k] = (h.es.n[D.k] || 0) + 1; return E.od ? y(E.od) : { od: {} }; }
    case 'sancak': { const K = Object.hasOwn(SANCAK, D.k) ? SANCAK[D.k] : null; if (!K) return 'Bu sancak yok.'; if (!h.sny.includes(D.k)) { if (!K.f) return 'Bu sancak satılmaz, kazanılır.'; if (h.altin < K.f) return 'Altının yetmiyor.'; h.altin -= K.f; h.sny.push(D.k); } h.sn = D.k; return { od: {} }; }
    case 'donan': { const K = Object.hasOwn(DONANIM, D.k) ? DONANIM[D.k] : null; if (!K) return 'Bu donanım yok.'; if (K.i && !h.dny.includes(D.k)) { if (!K.f) return 'Bu parça tek başına satılmaz.'; if (h.altin < K.f) return 'Altının yetmiyor.'; h.altin -= K.f; h.dny.push(D.k); } h.dn = { ...DN0, ...h.dn, [K.y]: K.i }; return { od: {} }; }
    default: return 'Bilinmeyen iş.';
  }
}
export function satinIsle(o, s, urun, t, pay) { // doğrulanmış satın almayı hesaba işler
  taze(o, s, t, pay); const U = URUN[urun], h = o.hz; if (U.berat) { if (h.gc.b) return { od: ver(o, s, { altin: U.yedek }, pay) }; h.gc.b = 1; return { berat: 1, od: {} }; }
  if (U.takim) { const L = Object.keys(DN0).map((y) => y + U.takim); if (L.every((k) => h.dny.includes(k))) return { od: ver(o, s, { altin: U.yedek }, pay) }; for (const k of L) if (!h.dny.includes(k)) h.dny.push(k); h.dn = Object.fromEntries(Object.keys(DN0).map((y) => [y, U.takim])); return { takim: 1, od: {} }; }
  if (U.sandik) { if (h.ilkAl) return { od: ver(o, s, { altin: U.altin + U.yedek }, pay) }; h.ilkAl = 1; return { od: ver(o, s, { altin: U.altin, ...U.od }, pay) }; } return { od: ver(o, s, { altin: U.altin }, pay) };
}
