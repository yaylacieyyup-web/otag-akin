// Boy savaşının kuralları. Veritabanı bilmez: savaş kaydını (w) alır, değiştirir.
// w: {t0, bit, n, bot, boy: {A, B}, ad: {A, B}, L: {A: [yer], B: [yer]}, botA: [akın], gun: [akın], dur, kaz}
// yer: {u, ad, ot, kupa, y: en iyi yıldız, yik: en iyi yıkım, hk: kalan akın hakkı, vur: yaptığı akın sayısı}
import { AD1, AD2 } from './ortak.js'; import { seviye } from '../../kaynak/akin/src/veri.js';
const SAAT = 36e5; export const SAVAS_SURE = 48 * SAAT, HAK = 2, ARA_BEKLE = 3 * 6e4, ARA_OMUR = 30 * 6e4;
export const SAVAS_OD = { kaz: { altin: 40, k: 0.4, puan: 200 }, ber: { altin: 20, k: 0.25, puan: 120 }, kay: { altin: 10, k: 0.15, puan: 80 } };
export const yerYap = (u, ad, s, kupa) => ({ u, ad, ot: seviye(s, 'otag'), kupa, y: 0, yik: 0, hk: HAK, vur: 0 });
const r2 = (v) => Math.round(v * 100) / 100, sirala = (L) => L.sort((a, b) => b.ot - a.ot || b.kupa - a.kupa);
export const puan = (w, t) => { const L = w.L[t === 'A' ? 'B' : 'A']; return { y: L.reduce((s, x) => s + x.y, 0), yik: r2(L.reduce((s, x) => s + x.yik, 0)) }; };
export function savasKur(A, B, t, bot = 0, tohum = 1) { // A, B: {id, ad, L}
  const n = Math.min(A.L.length, B.L.length), w = { t0: t, bit: t + SAVAS_SURE, n, bot, boy: { A: A.id, B: B.id || '' }, ad: { A: A.ad, B: B.ad }, L: { A: sirala(A.L).slice(0, n), B: sirala(B.L).slice(0, n) }, botA: [], gun: [], dur: 'acik', kaz: '' };
  if (bot) { // komşu boyun akınları önceden belirlenir, zamanı gelince işlenir
    let r = tohum % 2147483647 || 1; const z = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < n; k++) for (let j = 0; j < HAK; j++) { if (z() < 0.15) continue; const q = z(), y = q < 0.3 ? 0 : q < 0.65 ? 1 : q < 0.9 ? 2 : 3; w.botA.push({ t: t + Math.round((2 + z() * 44) * SAAT), k, i: Math.floor(z() * n), y, yik: r2(y === 3 ? 0.8 + z() * 0.2 : y === 2 ? 0.6 + z() * 0.3 : y ? 0.35 + z() * 0.24 : z() * 0.45) }); }
    w.botA.sort((a, b) => a.t - b.t);
  } return w;
}
export const botAd = (tohum) => [(tohum * 7) % AD1.length, (tohum * 13) % AD2.length];
export function vurusIsle(w, t, k, i, y, yik, an) { // t tarafının k. kişisi karşı tarafın i. obasına vurdu
  const q = w.L[t === 'A' ? 'B' : 'A'][i], once = q.y; if (y > q.y) q.y = y; if (yik > q.yik) q.yik = r2(yik); w.L[t][k].vur++; w.gun = [{ t: an, s: t, k, i, y, yik: r2(yik) }, ...w.gun].slice(0, 40); return Math.max(0, y - once);
}
export function ilerlet(w, an) { // zamanı gelen komşu boy akınları; süre dolduysa sonuç
  if (w.dur !== 'acik') return false; let d = false; while (w.botA.length && w.botA[0].t <= Math.min(an, w.bit)) { const a = w.botA.shift(); w.L.B[a.k].hk--; vurusIsle(w, 'B', a.k, a.i, a.y, a.yik, a.t); d = true; }
  const A = puan(w, 'A'), B = puan(w, 'B'), bitti = an >= w.bit || w.n && ['A', 'B'].every((t) => w.L[t].every((x) => x.hk <= 0)) && !w.botA.length && an > w.t0 + 2 * SAAT && !(w.yol > an);
  if (bitti) { w.dur = 'bitti'; w.bitT = Math.min(an, w.bit); w.kaz = A.y !== B.y ? (A.y > B.y ? 'A' : 'B') : Math.abs(A.yik - B.yik) > 0.005 ? (A.yik > B.yik ? 'A' : 'B') : '-'; d = true; } return d;
}
export const benim = (w, u) => { for (const t of ['A', 'B']) { const k = w.L[t].findIndex((x) => x.u && x.u === u); if (k >= 0) return { t, k }; } return null; };
export function gorunus(w, u, boy) { // oyuncuya gösterilen: kimlikler ve komşu boyun gelecek akınları gizli
  const t = boy === w.boy.A ? 'A' : 'B', o = t === 'A' ? 'B' : 'A', b = benim(w, u), f = (L) => L.map(({ u: _, ...x }) => x);
  return { bit: w.bit, t0: w.t0, n: w.n, bot: w.bot, dur: w.dur, kaz: !w.kaz ? '' : w.kaz === '-' ? 'ber' : w.kaz === t ? 'kaz' : 'kay', ad: w.ad[t], rad: w.ad[o], biz: f(w.L[t]), on: f(w.L[o]), p: puan(w, t), rp: puan(w, o), ben: b && b.t === t ? b.k : -1, gun: w.gun.map((g) => ({ ...g, s: g.s === t ? 1 : 0 })) };
}
