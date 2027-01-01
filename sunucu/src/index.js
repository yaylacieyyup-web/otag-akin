// Otağ: Akın sunucusu. Bütün yazmalar burada yapılır; oyuncular veritabanına doğrudan yazamaz.
import { onCall, HttpsError } from 'firebase-functions/v2/https'; import { setGlobalOptions } from 'firebase-functions/v2';
import { initializeApp } from 'firebase-admin/app'; import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore'; import { getAuth } from 'firebase-admin/auth';
import { temizle } from '../../kaynak/akin/src/kayit.js'; import { seviye, erSay, ERLER, yerHesap } from '../../kaynak/akin/src/veri.js';
import { deger, uygun, kur, hisarKur, yagma, botYap, emirTemiz, oynat, kayip } from './cekirdek.js'; import { taze, ver, hazineIs, satinIsle, URUN } from './ekonomi.js'; import { savasKur, yerYap, ilerlet, vurusIsle, gorunus, benim, puan as savasPuan, botAd, SAVAS_OD, ARA_BEKLE, ARA_OMUR } from './boysavas.js'; import { dogrula } from './satin.js'; import { AD1, AD2, MESAJ, BOY_EN, ISTEK_EN, VER_EN, SAAT, obaAd } from './ortak.js';
initializeApp(); setGlobalOptions({ region: 'europe-west3', maxInstances: 5, memory: '512MiB', timeoutSeconds: 30, concurrency: 8 });
const db = getFirestore(), O = (u) => db.doc(`oyuncu/${u}`), P = (u) => db.doc(`oba/${u}`), A = (i) => db.doc(`akin/${i}`), B = (i) => db.doc(`boy/${i}`), W = (i) => db.doc(`savas/${i}`);
const hata = (m, k = 'failed-precondition') => { throw new HttpsError(k, m); }, zar = (n) => Math.floor(Math.random() * n), simdi = () => Date.now();
const kim = (q) => q.auth?.uid || hata('Önce giriş yapılmalı.', 'unauthenticated');
const secim = (a) => (Array.isArray(a) && a.length === 2 && Number.isInteger(a[0]) && Number.isInteger(a[1]) && AD1[a[0]] && AD2[a[1]] ? [a[0], a[1]] : null);
const yeni = () => ({ s: null, t: 0, kupa: 0, kalkan: simdi() + 24 * SAAT, n: 0, gel: [], gun: [], son: [], ad: [zar(AD1.length), zar(AD2.length)], boy: null, temiz: 1, deger: 0, yerT: 0, his: 0, ist: 0, sy: { uz: 0, hv: 0, yo: 0 } }), art = (o, k, n = 1) => { o.sy = { uz: 0, hv: 0, yo: 0, ...o.sy }; o.sy[k] += n; };
const kayit = (o) => (o?.s ? temizle(JSON.parse(o.s)) : null);
// oyuncunun kaydına eklenecek pay: sıra numarası olduğu için iki kez işlenmez
const pay = (o, d) => { o.n++; o.gel = [...o.gel, { n: o.n, ...d }].slice(-60); }, gunluk = (o, g) => { o.gun = [{ t: simdi(), ...g }, ...o.gun].slice(0, 12); };
// ordusundan düşülmüş ama telefona henüz işlenmemiş paylarla birlikte güncel kayıt
const guncel = (o) => { const s = kayit(o); if (!s) return null; for (const g of o.gel) if (g.n > s.gl) { for (const k of ['o', 'y', 'a']) if (g[k]) s[k] = Math.max(0, s[k] + g[k]); for (const k in g.er || {}) s.er[k] = Math.max(0, s.er[k] + g.er[k]); } return s; };
const cevap = (o) => ({ kupa: o.kupa, kalkan: o.kalkan, ad: o.ad, boy: o.boy, gel: o.gel, gun: o.gun, temiz: o.temiz, adT: o.adT || 0, hz: o.hz || null, sy: o.sy || null, bsv: o.bsv || null });
const vitrin = (o, s) => ({ ad: o.ad, kupa: o.kupa, kalkan: o.kalkan, ot: s ? seviye(s, 'otag') : 1, cag: s?.cag || 0, boy: o.boy || '', acik: o.temiz && s ? 1 : 0, gor: simdi(), sn: o.hz?.sn || 'ak' });

// Kaydı eşitle: telefondaki oba daha yeniyse saklar, değilse sunucudakini geri verir
export const esitle = onCall(async (q) => {
  const u = kim(q), g = q.data?.s ? temizle(q.data.s) : null; if (q.data?.s && (!g || JSON.stringify(g).length > 20000)) hata('Oba kaydı bozuk.', 'invalid-argument');
  return db.runTransaction(async (t) => {
    const d = await t.get(O(u)), o = d.exists ? d.data() : yeni(), eski = kayit(o); let geri = null; const ad = secim(q.data?.ad); if (ad && (!o.adT || simdi() - o.adT > 7 * 24 * SAAT)) { o.ad = ad; o.adT = simdi(); }
    if (eski && (!g || q.data?.degis || eski.t > g.t + 2000 || g.gl < eski.gl)) geri = JSON.parse(o.s);
    else if (g) { const dk = Math.max(0, (simdi() - (o.yerT || simdi())) / 6e4), pg = o.gel.filter((x) => x.n <= g.gl && x.n > (eski?.gl || 0)).reduce((s, x) => s + Math.max(0, (x.o || 0) + (x.y || 0) + 3 * (x.a || 0)) + (x.er ? 400 : 0), 0); o.temiz = uygun(g, eski ? o.deger + pg : 0, dk) ? 1 : 0; if (o.temiz) o.deger = deger(g); o.s = JSON.stringify(g); o.yerT = simdi(); }
    if (g || eski) { const s = geri ? eski : g; taze(o, s, simdi(), pay); o.gel = o.gel.filter((x) => x.n > s.gl); t.set(O(u), o); t.set(P(u), vitrin(o, s)); } return { ...cevap(o), geri };
  });
});

// Akın için rakip bul: önce gerçek oyuncu, yoksa bilgisayarın obası. oc verilirse öç alınır.
export const rakip = onCall(async (q) => {
  const u = kim(q), od = await O(u).get(), o = od.data(), s = guncel(o); if (!s) hata('Önce oban kaydedilmeli.'); if (erSay(s) < 8) hata('Akın için en az 8 asker gerekir.'); if (!o.temiz) hata('Oban denetleniyor. Biraz oynayıp yeniden dene.'); if (simdi() - (o.ara || 0) < 1500) hata('Biraz yavaş, yeniden dene.');
  const tohum = 1 + zar(2e9); let v = null, vu = null, oc = null; const uygunMu = async (id) => { const d = (await O(id).get()).data(); return d && guncel(d) ? d : null; };
  if (typeof q.data?.oc === 'string') { oc = o.gun.find((g) => g.id === q.data.oc && g.yon === 'geldi' && !g.oc && simdi() - g.t < 48 * SAAT); if (!oc?.kim) hata('Bu akının öcü artık alınamaz.'); v = await uygunMu(oc.kim); vu = oc.kim; if (!v) hata('Bu oba artık yok.'); }
  else { const alt = Math.max(0, o.kupa - 60 - zar(120)), L = (await db.collection('oba').where('kupa', '>=', alt).orderBy('kupa').limit(20).get()).docs.filter((d) => { const p = d.data(); return d.id !== u && p.acik && p.kalkan < simdi() && p.gor > simdi() - 30 * 24 * SAAT && p.kupa < o.kupa + 250 && Math.abs(p.ot - seviye(s, 'otag')) < 2 && (!o.boy || p.boy !== o.boy) && !o.son.includes(d.id); });
    if (L.length) { vu = L[zar(L.length)].id; v = await uygunMu(vu); if (!v) vu = null; } }
  const bot = v ? null : botYap(s, tohum), vs = v ? guncel(v) : bot.s, ad = v ? v.ad : bot.ad, sp = kur(s, vs, tohum, obaAd(ad), o.hz?.dn), y = yagma(vs, !v), id = db.collection('akin').doc().id;
  await db.batch().set(A(id), { sal: u, sav: vu, salAd: o.ad, savAd: ad, t: simdi(), dur: 'acik', tur: 'akin', oc: oc?.id || null, sp: JSON.stringify(sp), od: y, yok: Timestamp.fromMillis(simdi() + 14 * 24 * SAAT) }).update(O(u), { ara: simdi() }).commit();
  return { id, ad, kupa: v ? v.kupa : Math.max(0, o.kupa - 10 + zar(20)), od: y, sp, bot: !v, tur: 'akin' };
});

// Savaş bitti: emirler sunucuda baştan oynatılır, sonucu yalnız sunucu yazar
export const akinBitir = onCall(async (q) => {
  const u = kim(q), id = String(q.data?.id || ''); if (!/^[A-Za-z0-9]{10,40}$/.test(id)) hata('Akın bulunamadı.', 'invalid-argument'); const L = emirTemiz(q.data?.kayit); if (!L) hata('Akın kaydı bozuk.', 'invalid-argument');
  const ad = (await A(id).get()).data(); if (!ad || ad.sal !== u) hata('Akın bulunamadı.', 'not-found'); if (ad.dur !== 'acik') hata('Bu akın zaten bitti.'); if (simdi() - ad.t > 20 * 6e4) hata('Bu akının süresi geçti.'); const sp = JSON.parse(ad.sp), b = oynat(sp, L); if (!b) hata('Akın kaydı bozuk.', 'invalid-argument');
  if (simdi() - ad.t < b.sure * 900 - 3000) hata('Akın kaydı bozuk.', 'invalid-argument');
  return db.runTransaction(async (t) => {
    const [ak, dO, dV] = await Promise.all([t.get(A(id)), t.get(O(u)), ad.sav ? t.get(O(ad.sav)) : null]); if (ak.data().dur !== 'acik') hata('Bu akın zaten bitti.'); const o = dO.data(), v = dV?.exists ? dV.data() : null, bB = ad.tur === 'hisar' ? await t.get(B(ad.boy)) : null, wD = ad.tur === 'savas' ? await t.get(W(ad.sv.id)) : null;
    const er = kayip(sp, b.sag), son = { yildiz: b.yildiz, yikim: b.yikim, zafer: b.zafer, er, od: {}, kupa: 0, kupaV: 0 };
    if (ad.tur === 'hisar') {
      const y = bB.data(); art(o, 'hv'); pay(o, { er, od: 1 }); if (y?.uid.includes(u)) { const h = y.his; if (h.sv === ad.sv) { h.can = Math.max(0, h.can - b.yikim); const w = h.vur[u] || { y: 0 }; h.vur[u] = { y: Math.round((w.y + b.yikim) * 100) / 100, t: simdi() }; son.can = h.can; son.mx = h.mx;
        if (h.can <= 0.001) { const od = { o: 500 * h.sv, y: 500 * h.sv, a: 160 * h.sv, tp: 1 }; son.dustu = 1; const D = Object.keys(h.vur).filter((x) => y.uid.includes(x)), R = await Promise.all(D.filter((x) => x !== u).map((x) => t.get(O(x)))); pay(o, { ...od, his: h.sv }); for (const r of R) if (r.exists) { const z = r.data(); pay(z, { ...od, his: h.sv }); gunluk(z, { yon: 'hisar', sv: h.sv }); t.set(O(r.id), z); } gunluk(o, { yon: 'hisar', sv: h.sv }); y.his = hisar(h.sv + 1); }
        t.set(B(ad.boy), y); } }
    } else if (ad.tur === 'savas') {
      const w = wD.data(), { t: tr, k, i } = ad.sv; for (const q in ad.od) son.od[q] = Math.round(ad.od[q] * (b.zafer ? 1 : b.yikim * 0.5)); art(o, 'uz'); pay(o, { ...son.od, er }); gunluk(o, { id, yon: 'gitti', sv: 1, ad: ad.savAd, y: b.yildiz, yik: b.yikim, od: son.od, kupa: 0 });
      if (w && w.dur === 'acik' && simdi() <= w.bit && w.L[tr][k]?.u === u) { son.yeni = vurusIsle(w, tr, k, i, b.yildiz, b.yikim, simdi()); son.sayildi = 1; t.set(W(ad.sv.id), w); }
    } else {
      const f = v ? Math.max(-60, Math.min(120, v.kupa - o.kupa)) : 0; son.kupa = b.zafer ? Math.round((v ? 1 : 0.5) * (8 * b.yildiz + 6) * (1 + f / 240)) : -Math.min(o.kupa, 8); for (const k in ad.od) son.od[k] = Math.round(ad.od[k] * (b.zafer ? 1 : b.yikim * 0.5));
      if (v) { const vs = guncel(v); for (const k in son.od) son.od[k] = Math.min(son.od[k], Math.floor(vs?.[k] || 0)); son.kupaV = b.zafer ? -Math.min(v.kupa, son.kupa) : 5; v.kupa += son.kupaV; const eks = {}; for (const k in son.od) eks[k] = -son.od[k]; pay(v, eks); if (b.zafer) v.kalkan = Math.max(v.kalkan, simdi() + 10 * SAAT);
        gunluk(v, { id, yon: 'geldi', kim: u, ad: o.ad, y: b.yildiz, yik: b.yikim, od: son.od, kupa: son.kupaV, ocMu: ad.oc ? 1 : 0 }); t.set(O(ad.sav), v); t.update(P(ad.sav), { kupa: v.kupa, kalkan: v.kalkan }); o.son = [ad.sav, ...o.son.filter((x) => x !== ad.sav)].slice(0, 6); }
      art(o, 'uz'); o.kupa += son.kupa; if (v) o.kalkan = 0; pay(o, { ...son.od, er }); gunluk(o, { id, yon: 'gitti', ad: ad.savAd, y: b.yildiz, yik: b.yikim, od: son.od, kupa: son.kupa }); if (ad.oc) { const g = o.gun.find((x) => x.id === ad.oc); if (g) g.oc = 1; } t.update(P(u), { kupa: o.kupa, kalkan: o.kalkan }); if (o.boy) t.update(B(o.boy), { [`uye.${u}.kupa`]: o.kupa, top: FieldValue.increment(son.kupa) });
    }
    t.set(O(u), o); t.update(A(id), { dur: 'bitti', kayit: JSON.stringify(L), son }); return { ...cevap(o), son };
  });
});

// ---------- boy savaşı
const YOK = () => Timestamp.fromMillis(simdi() + 14 * 24 * SAAT), temizL = (L) => L.map(({ _s, ...x }) => x);
const uyeler = async (t, b) => { const R = await Promise.all(b.uid.map((x) => t.get(O(x)))), L = []; for (const d of R) { const o = d.data(), s = guncel(o); if (s) L.push({ ...yerYap(d.id, o.ad, s, o.kupa), _s: JSON.stringify(s) }); } return L; };
function savasYaz(t, idA, bA, idB, bB, LA, LB, tohum) { // bB yoksa komşu boy
  const bot = bB ? 0 : 1, id = db.collection('savas').doc().id; if (bot) LB = LA.map((x, j) => { const q = botYap(JSON.parse(x._s), tohum + j * 977); return { ...yerYap('', q.ad, q.s, Math.max(0, x.kupa - 20 + zar(40))), _s: JSON.stringify(q.s) }; });
  const w = savasKur({ id: idA, ad: bA.ad, L: LA }, { id: idB, ad: bB ? bB.ad : botAd(tohum), L: LB }, simdi(), bot, tohum); w.uid = [];
  for (const tr of ['A', 'B']) { w.L[tr].forEach((x, k) => { t.set(W(id).collection('ob').doc(tr + k), { s: x._s, yok: YOK() }); if (x.u) { w.uid.push(x.u); t.update(O(x.u), { bsv: { id, bit: w.bit, hk: x.hk } }); } }); w.L[tr] = temizL(w.L[tr]); }
  w.yok = YOK(); t.set(W(id), w); bA.svs = id; bA.ara = 0; t.update(B(idA), { svs: id, ara: 0 }); if (bB) t.update(B(idB), { svs: id, ara: 0 }); return w;
}
async function savasBitir(t, w, no) { // ödüller: yalnız akın yapanlara
  const ids = ['A', 'B'].flatMap((tr) => w.L[tr].filter((x) => x.u).map((x) => [x.u, tr, x])), BL = ['A', 'B'].filter((tr) => w.boy[tr]), [R, Q] = await Promise.all([Promise.all(ids.map((x) => t.get(O(x[0])))), Promise.all(BL.map((tr) => t.get(B(w.boy[tr]))))]);
  const sonu = (tr) => (w.kaz === '-' ? 'ber' : w.kaz === tr ? 'kaz' : 'kay'), rk = (tr) => (tr === 'A' ? 'B' : 'A');
  R.forEach((d, j) => { const [, tr, x] = ids[j], o = d.data(); if (!o) return; if (o.bsv?.id === no) o.bsv = null; const s = guncel(o); if (s && x.vur > 0) { const S = SAVAS_OD[sonu(tr)]; taze(o, s, simdi(), pay); const od = ver(o, s, { altin: S.altin, k: S.k }, pay); o.hz.gc.p += S.puan; gunluk(o, { yon: 'savas', son: sonu(tr), ad: w.ad[rk(tr)], y: savasPuan(w, tr).y, ry: savasPuan(w, rk(tr)).y, od, puan: S.puan, kupa: 0 }); } t.set(d.ref, o); });
  Q.forEach((d, j) => { const b = d.data(), tr = BL[j]; if (!b) return; const k = sonu(tr), sk = { kaz: 0, kay: 0, ber: 0, ...b.skor }; sk[k]++; t.update(d.ref, { svs: '', ara: 0, skor: sk, sonS: { son: k, ad: w.ad[rk(tr)], p: savasPuan(w, tr), rp: savasPuan(w, rk(tr)), t: simdi(), bot: w.bot } }); });
}
const savasBak = (u, ara) => db.runTransaction(async (t) => {
  const o = (await t.get(O(u))).data(); if (!o?.boy) hata('Önce bir boya katıl.'); const id = o.boy, b = (await t.get(B(id))).data(); if (!b?.uid.includes(u)) hata('Önce bir boya katıl.');
  const don = (w) => ({ sv: w && w.dur === 'acik' ? gorunus(w, u, id) : null, ara: b.ara && simdi() - b.ara < ARA_OMUR ? Math.max(0, b.ara + ARA_BEKLE - simdi()) + 1 : 0, skor: b.skor || null, son: b.sonS || null, bas: b.bas === u });
  if (b.svs) { const w = (await t.get(W(b.svs))).data(); if (!w) { t.update(B(id), { svs: '' }); return don(null); } const d = ilerlet(w, simdi()); if (w.dur === 'bitti') { await savasBitir(t, w, b.svs); t.set(W(b.svs), w); return { ...don(null), bitti: 1 }; } if (d) t.set(W(b.svs), w); return don(w); }
  if (ara === 'iptal') { if (b.bas !== u) hata('Bunu yalnız boy beyi yapabilir.'); t.update(B(id), { ara: 0 }); b.ara = 0; return don(null); }
  if (ara === 'ara') { if (b.bas !== u) hata('Savaşı yalnız boy beyi başlatabilir.'); if (b.ara && simdi() - b.ara < ARA_OMUR) return don(null);
    const L = (await t.get(db.collection('boy').where('ara', '>', simdi() - ARA_OMUR).limit(20))).docs.filter((d) => { const q = d.data(); return d.id !== id && !q.svs && Math.min(q.uid.length, b.uid.length) * 2 >= Math.max(q.uid.length, b.uid.length); }).sort((x, y) => Math.abs(x.data().top - b.top) - Math.abs(y.data().top - b.top));
    if (L.length) { const q = L[0].data(), [LA, LB] = await Promise.all([uyeler(t, b), uyeler(t, q)]); if (LA.length && LB.length) return don(savasYaz(t, id, b, L[0].id, q, LA, LB, 1 + zar(1e9))); } b.ara = simdi(); t.update(B(id), { ara: b.ara }); return don(null); }
  if (b.ara && simdi() - b.ara >= ARA_BEKLE) { const LA = await uyeler(t, b); if (!LA.length) hata('Önce oban kaydedilmeli.'); return don(savasYaz(t, id, b, '', null, LA, null, 1 + zar(1e9))); }
  return don(null);
});
const savasSaldir = (u, i) => db.runTransaction(async (t) => {
  const o = (await t.get(O(u))).data(), s = guncel(o); if (!s || !o.boy || !o.bsv) hata('Bu savaşta yerin yok. Savaş başladıktan sonra katılanlar sonraki savaşı bekler.'); if (erSay(s) < 8) hata('Akın için en az 8 asker gerekir.'); if (!o.temiz) hata('Oban denetleniyor. Biraz oynayıp yeniden dene.');
  const w = (await t.get(W(o.bsv.id))).data(), m = w && benim(w, u); if (!m || w.dur !== 'acik' || simdi() > w.bit - 6e4) hata('Savaş bitti.'); const q = w.L[m.t][m.k], r = m.t === 'A' ? 'B' : 'A', h = w.L[r][i]; if (!h) hata('Bir oba seç.', 'invalid-argument'); if (q.hk < 1) hata('Bu savaştaki akınlarını yaptın.');
  const sd = (await t.get(W(o.bsv.id).collection('ob').doc(r + i))).data(), vs = sd && temizle(JSON.parse(sd.s)); if (!vs) hata('Bu oba artık yok.'); const tohum = 1 + zar(2e9), sp = kur(s, vs, tohum, obaAd(h.ad), o.hz?.dn), od = yagma(vs, 1), id = db.collection('akin').doc().id;
  q.hk--; w.yol = simdi() + 20 * 6e4; o.bsv.hk = q.hk; t.set(W(o.bsv.id), w); t.update(O(u), { bsv: o.bsv }); t.set(A(id), { sal: u, sav: null, salAd: o.ad, savAd: h.ad, t: simdi(), dur: 'acik', tur: 'savas', sv: { id: o.bsv.id, t: m.t, k: m.k, i }, oc: null, sp: JSON.stringify(sp), od, yok: YOK() }); return { id, ad: h.ad, od, sp, tur: 'savas', bsv: o.bsv };
});
const hisar = (sv) => ({ sv, can: 2 + sv * 1.5, mx: 2 + sv * 1.5, vur: {} }), kodYap = () => Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPRSTUVYZ23456789'[zar(29)]).join('');
const topla = (b) => { b.top = b.uid.reduce((t, x) => t + (b.uye[x]?.kupa || 0), 0); return b; }, uyeAd = (o) => ({ ad: o.ad, kupa: o.kupa, gor: simdi() });
// Boy işleri: kur, ara, katil, ayril, cikar, mesaj, iste, yolla, hisar, savas, savasAra, savasIptal, saldir
export const boy = onCall(async (q) => {
  const u = kim(q), D = q.data || {}, is = D.is;
  if (is === 'ara') { const L = await db.collection('boy').where('acik', '==', 1).limit(20).get(); return { L: L.docs.map((d) => { const b = d.data(); return { id: d.id, ad: b.ad, n: b.uid.length, sv: b.his.sv }; }) }; }
  if (is === 'hisar') { const o = (await O(u).get()).data(), s = guncel(o); if (!s || !o.boy) hata('Önce bir boya katıl.'); if (erSay(s) < 8) hata('Kuşatma için en az 8 asker gerekir.'); const b = (await B(o.boy).get()).data(); if (!b?.uid.includes(u)) hata('Önce bir boya katıl.'); const w = b.his.vur[u]?.t || 0, kl = w + 4 * SAAT - simdi(); if (kl > 0) hata(`Askerlerin dinleniyor. ${Math.ceil(kl / 6e4)} dakika sonra yeniden vur.`);
    const tohum = 1 + zar(2e9), sp = hisarKur(s, b.his.sv, tohum, o.hz?.dn), id = db.collection('akin').doc().id; await A(id).set({ sal: u, sav: null, salAd: o.ad, savAd: null, t: simdi(), dur: 'acik', tur: 'hisar', boy: o.boy, sv: b.his.sv, oc: null, sp: JSON.stringify(sp), od: {}, yok: Timestamp.fromMillis(simdi() + 14 * 24 * SAAT) }); return { id, sp, od: {}, tur: 'hisar' }; }
  if (is === 'savas' || is === 'savasAra' || is === 'savasIptal') return savasBak(u, is === 'savasAra' ? 'ara' : is === 'savasIptal' ? 'iptal' : ''); if (is === 'saldir') return savasSaldir(u, Number.isInteger(D.i) ? D.i : -1);
  let kodId = null; if (is === 'katil' && D.kod) { const k = await db.collection('boy').where('kod', '==', String(D.kod).toUpperCase().slice(0, 6)).limit(1).get(); if (k.empty) hata('Bu kodda bir boy yok.', 'not-found'); kodId = k.docs[0].id; }
  return db.runTransaction(async (t) => {
    const dO = await t.get(O(u)); if (!dO.exists) hata('Önce oban kaydedilmeli.'); const o = dO.data();
    if (is === 'kur') { if (o.boy) hata('Zaten bir boydasın.'); const ad = secim(D.ad) || hata('Boy adı seç.', 'invalid-argument'), id = db.collection('boy').doc().id, b = { ad, kod: kodYap(), acik: 1, bas: u, uid: [u], uye: { [u]: uyeAd(o) }, ist: {}, mes: [], his: hisar(1), t: simdi() }; o.boy = id; t.set(B(id), topla(b)); t.set(O(u), o); t.update(P(u), { boy: id }); return { boy: id }; }
    if (is === 'katil') { if (o.boy) hata('Önce boyundan ayrıl.'); const id = kodId || String(D.id || ''); if (!/^[A-Za-z0-9]{10,40}$/.test(id)) hata('Boy bulunamadı.', 'invalid-argument'); const b = (await t.get(B(id))).data(); if (!b || !kodId && !b.acik) hata('Boy bulunamadı.', 'not-found'); if (b.uid.length >= BOY_EN) hata('Bu boy dolu.'); b.uid.push(u); b.uye[u] = uyeAd(o); b.acik = b.uid.length < BOY_EN ? 1 : 0; o.boy = id; t.set(B(id), topla(b)); t.set(O(u), o); t.update(P(u), { boy: id }); return { boy: id }; }
    if (!o.boy) hata('Önce bir boya katıl.'); const id = o.boy, b = (await t.get(B(id))).data(); if (!b?.uid.includes(u)) { o.boy = null; t.set(O(u), o); t.update(P(u), { boy: '' }); return { boy: null }; }
    const cik = (x) => { b.uid = b.uid.filter((y) => y !== x); delete b.uye[x]; delete b.ist[x]; b.acik = 1; if (b.bas === x) b.bas = b.uid[0] || ''; };
    if (is === 'ayril') { cik(u); o.boy = null; o.bsv = null; if (b.uid.length) t.set(B(id), topla(b)); else t.delete(B(id)); t.set(O(u), o); t.update(P(u), { boy: '' }); return { boy: null }; }
    if (is === 'cikar') { if (b.bas !== u || D.kim === u || !b.uid.includes(D.kim)) hata('Bunu yalnız boy beyi yapabilir.'); const x = await t.get(O(D.kim)); cik(D.kim); if (x.exists) { t.update(O(D.kim), { boy: null, bsv: null }); t.update(P(D.kim), { boy: '' }); } t.set(B(id), topla(b)); return { boy: id }; }
    b.uye[u] = uyeAd(o);
    if (is === 'mesaj') { if (!Number.isInteger(D.m) || !MESAJ[D.m]) hata('Mesaj seç.', 'invalid-argument'); if (b.mes.filter((m) => m.u === u && simdi() - m.t < 6e4).length > 4) hata('Biraz bekle, sonra yaz.'); b.mes = [...b.mes, { u, m: D.m, t: simdi() }].slice(-30); }
    else if (is === 'iste') { if (simdi() - (o.ist || 0) < 6 * SAAT) hata(`${Math.ceil((o.ist + 6 * SAAT - simdi()) / 6e4)} dakika sonra yeniden isteyebilirsin.`); const s = guncel(o); if (!s || erSay(s) + 1 > yerHesap(s)) hata('Asker yerin dolu.'); o.ist = simdi(); b.ist[u] = { n: Math.min(ISTEK_EN, yerHesap(s) - erSay(s)), al: 0, ver: {}, t: simdi() }; t.set(O(u), o); }
    else if (is === 'yolla') { const w = b.ist[D.kim]; if (!w || D.kim === u) hata('Bu istek kapanmış.'); if (!ERLER.includes(D.tur)) hata('Asker seç.', 'invalid-argument'); const s = guncel(o), n = Math.min(VER_EN - (w.ver[u] || 0), w.n - w.al, s?.er[D.tur] || 0); if (n < 1) hata('Yollayacak asker kalmadı.'); const x = await t.get(O(D.kim)); if (!x.exists) hata('Bu istek kapanmış.'); const v = x.data(); art(o, 'yo', n); pay(o, { er: { [D.tur]: -n }, a: 3 * n }); pay(v, { er: { [D.tur]: n } }); gunluk(v, { yon: 'asker', ad: o.ad, n, tur: D.tur }); w.al += n; w.ver[u] = (w.ver[u] || 0) + n; if (w.al >= w.n) delete b.ist[D.kim]; t.set(O(u), o); t.set(O(D.kim), v); t.set(B(id), topla(b)); return cevap(o); }
    else if (is !== 'bak') hata('Bilinmeyen iş.', 'invalid-argument');
    t.set(B(id), topla(b)); return { boy: id };
  });
});
// Oyuncu hesabını ve bütün verisini siler
export const sil = onCall(async (q) => {
  const u = kim(q), o = (await O(u).get()).data(); if (o?.boy) await db.runTransaction(async (t) => { const d = await t.get(B(o.boy)), b = d.data(); if (!b) return; b.uid = b.uid.filter((x) => x !== u); delete b.uye[u]; delete b.ist[u]; delete b.his.vur[u]; b.mes = b.mes.filter((m) => m.u !== u); if (b.bas === u) b.bas = b.uid[0] || ''; if (b.uid.length) t.set(d.ref, b); else t.delete(d.ref); });
  for (const k of ['sal', 'sav']) { for (;;) { const L = await db.collection('akin').where(k, '==', u).limit(200).get(); if (L.empty) break; const w = db.batch(); L.docs.forEach((d) => w.delete(d.ref)); await w.commit(); } } for (const d of (await db.collection('savas').where('uid', 'array-contains', u).get()).docs) await db.runTransaction(async (t) => { const w = (await t.get(d.ref)).data(); if (!w) return; w.uid = w.uid.filter((x) => x !== u); for (const k of ['A', 'B']) for (const x of w.L[k]) if (x.u === u) x.u = ''; t.set(d.ref, w); }); for (const d of (await db.collection('satis').where('u', '==', u).get()).docs) await d.ref.update({ u: '' }); await db.batch().delete(O(u)).delete(P(u)).commit(); await getAuth().deleteUser(u); return { tamam: 1 };
});
// Hazine: görev, sefer yolu, pazar. Bütün altın hesabı burada tutulur.
export const hazine = onCall(async (q) => {
  const u = kim(q), D = q.data || {}; return db.runTransaction(async (t) => { const o = (await t.get(O(u))).data(), s = guncel(o); if (!s) hata('Önce oban kaydedilmeli.'); const r = hazineIs(o, s, D, simdi(), pay); if (typeof r === 'string') hata(r); t.set(O(u), o); t.update(P(u), { sn: o.hz.sn, kalkan: o.kalkan }); return { ...cevap(o), ...r }; });
});
// App Store satın alması: imza doğrulanır, her işlem bir kez işlenir
export const satin = onCall(async (q) => {
  const u = kim(q), d = await dogrula(q.data?.jws).catch(() => null); if (!d || !Object.hasOwn(URUN, d.productId)) hata('Satın alma doğrulanamadı.', 'invalid-argument'); if (d.revocationDate) hata('Bu satın alma iade edilmiş.');
  const R = db.doc('satis/' + d.transactionId); return db.runTransaction(async (t) => { const [x, y] = await Promise.all([t.get(R), t.get(O(u))]), o = y.data(), s = guncel(o); if (!s) hata('Önce oban kaydedilmeli.'); if (x.exists) return { ...cevap(o), od: {}, eski: 1 };
    const r = satinIsle(o, s, d.productId, simdi(), pay); t.set(R, { u, urun: d.productId, t: simdi(), ort: d.environment, adet: 1 }); t.set(O(u), o); t.update(P(u), { sn: o.hz.sn }); return { ...cevap(o), ...r }; });
});
// Sıralama: ilk elli ve oyuncunun kendi yeri. Liste bir dakika bellekte tutulur.
const bel = {}; const liste = async (k, f) => { if (!bel[k] || simdi() - bel[k].t > 6e4) bel[k] = { t: simdi(), L: await f() }; return bel[k].L; };
export const sirala = onCall(async (q) => {
  const u = kim(q), say = async (c, a, v) => (await db.collection(c).where(a, '>', v).count().get()).data().count + 1;
  if (q.data?.tur === 'boy') { const L = await liste('boy', async () => (await db.collection('boy').orderBy('top', 'desc').limit(50).get()).docs.map((d) => { const b = d.data(); return { id: d.id, ad: b.ad, kupa: b.top, n: b.uid.length, sv: b.his.sv }; })), o = (await O(u).get()).data(), b = o?.boy ? (await B(o.boy).get()).data() : null; return { L, ben: b ? { id: o.boy, ad: b.ad, kupa: b.top || 0, n: b.uid.length, sv: b.his.sv, sira: await say('boy', 'top', b.top || 0) } : null }; }
  const L = await liste('oba', async () => (await db.collection('oba').orderBy('kupa', 'desc').limit(50).get()).docs.map((d) => { const p = d.data(); return { id: d.id, ad: p.ad, kupa: p.kupa, ot: p.ot, sn: p.sn || 'ak' }; })), p = (await P(u).get()).data(); return { L, ben: p ? { id: u, ad: p.ad, kupa: p.kupa, ot: p.ot, sn: p.sn || 'ak', sira: await say('oba', 'kupa', p.kupa) } : null };
});
