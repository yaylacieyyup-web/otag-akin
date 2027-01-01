// Veritabanından bağımsız kurallar: kayıt denetimi, savaş kurulumu, sonuç hesabı
import { YAPI, ASKER, ERLER, ARACLAR, HEP, ADET, DUZEN, KOMUTAN, TORE, kusamF, fiyat, seviye, uretim, ambar, gucler, alpGuc, kendiOba, YENI, hedef, obaAc, erSay, sigar } from '../../kaynak/akin/src/veri.js';
import { Savas, emirUygula } from '../../kaynak/akin/src/savas.js';
import { AD1, AD2 } from './ortak.js'; import { dnUygula, dnTemiz } from './ekonomi.js';
const top = (c) => (c.o || 0) + (c.y || 0) + 3 * (c.a || 0);
export function deger(s) { // obanın toplam emeği
  let d = s.o + s.y + 3 * s.a; for (const b of s.ob) for (let l = 1; l <= b.l; l++) d += top(fiyat(b.k, l)); for (let l = 2; l <= s.cit; l++) d += top(fiyat('cit', l)); for (const t of HEP) d += s.er[t] * top(ASKER[t].c);
  for (const k in s.alp) for (const e of ['kl', 'zr', 'at']) for (let l = 0; l < s.alp[k][e]; l++) d += top(kusamF(l)); return Math.round(d);
}
// Oyunun izin verdiğinden hızlı büyüyen ya da kurala uymayan oba, gerçek oyunculara karşı kullanılmaz
export function uygun(s, on, dk) {
  const ot = seviye(s, 'otag'), n = {}; for (const b of s.ob) { n[b.k] = (n[b.k] || 0) + 1; if (b.k !== 'otag' && b.l > ot || n[b.k] > ADET[b.k][ot - 1]) return false; }
  if (Object.values(s.tore).reduce((t, v) => t + v, 0) > 60) return false; if (!on) return deger(s) < 250000; const u = uretim(s); return deger(s) <= on + 4000 + dk * (u.o + u.y + 3 * u.a) * 1.4 + Math.min(dk, 360) * 1800;
}
const ek = (s, tohum, dn) => ({ carp: gucler(s), kom: s.kom, komG: dnUygula(alpGuc(s), dn), dn: dnTemiz(dn), hv: ['acik', 'acik', 'yagmur', 'sis', 'kar'][tohum % 5], tohum, sure: 210 });
export const savunanEr = (s) => Object.fromEntries(HEP.map((t) => [t, ASKER[t].arac ? 0 : Math.floor(s.er[t] * 0.45)]));
export function kur(sal, sav, tohum, ad, dn) { return { oba: { ...kendiOba(sav, savunanEr(sav)), id: 'uzak', ad, cagi: sav.cag }, ordu: { ...sal.er }, ek: ek(sal, tohum, dn) }; }
export function hisarKur(sal, sv, tohum, dn) { const o = obaAc(hedef(['tuzla', 'akcapinar', 'demirkaya', 'karahisar'][sv % 4])); o.guc = (0.82 + 0.07 * sv) * Math.max(0.5, Math.min(1, erSay(sal) / 72)); o.id = 'uzak'; o.ad = 'Kargı Hisarı'; o.od = {}; const e = ek(sal, tohum, dn); e.hv = o.hv || 'acik'; return { oba: o, ordu: { ...sal.er }, ek: e }; }
export function yagma(s, bot) { const en = ambar(s), g = {}; for (const k of ['o', 'y', 'a']) g[k] = Math.round(Math.min(s[k] * 0.15, en * (k === 'a' ? 0.06 : 0.1))); if (bot) for (const k in g) g[k] = Math.round(en * (k === 'a' ? 0.015 : 0.035)); return g; }
export function botYap(ben, tohum) { // yeterli oyuncu yokken boş yeri dolduran oba
  let r = tohum % 2147483647 || 1; const z = () => ((r = (r * 16807) % 2147483647) / 2147483647), s = YENI(), ot = Math.max(1, Math.min(5, seviye(ben, 'otag') + (z() < 0.25 ? -1 : 0))), sv = () => Math.max(1, ot - (z() < 0.45 ? 1 : 0)); s.ob = [{ k: 'otag', l: ot, x: 0, z: -9 }];
  for (const k of ['kule', 'talim', 'demir', 'tavla', 'cadir', 'odun', 'agil']) for (let i = 0; i < ADET[k][ot - 1]; i++) for (let d = 0; d < 60; d++) { const a = k === 'kule' ? (z() - 0.5) * 2.6 : z() * 6.283, q = k === 'kule' ? 17 + z() * 3 : 9 + z() * 12, x = Math.round(Math.sin(a) * q), y = Math.round(Math.cos(a) * q); if (sigar(s.ob, k, x, y)) { s.ob.push({ k, l: sv(), x, z: y }); break; } }
  s.cit = Math.max(1, Math.min(5, ot)); s.cag = ben.cag; const n = Math.max(8, erSay(ben) * (0.8 + z() * 0.3)); s.er.yaya = Math.round(n * 0.5); s.er.okcu = ot > 1 ? Math.round(n * 0.3) : 0; s.er.atli = ot > 2 ? Math.round(n * 0.2) : 0; return { s, ad: [Math.floor(z() * AD1.length), Math.floor(z() * AD2.length)] };
}
const say = (v, a, b) => (Number.isFinite(v) && v >= a && v <= b);
export function emirTemiz(L) { // oyuncudan gelen emir kaydı: yalnız bilinen emirler, sıralı ve sınırlı
  if (!Array.isArray(L) || L.length > 6000) return null; const C = []; let on = 0;
  for (const q of L) {
    if (!Array.isArray(q) || !Number.isInteger(q[0]) || q[0] < on || q[0] > 12000) return null; on = q[0]; const [a, b, e, f] = q;
    if (b === 'guc' || b === 'cekil' || b === 'bvur') C.push([a, b]); else if (b === 'bey') C.push([a, b, e ? 1 : 0]); else if (b === 'byon') { if (!Number.isInteger(e) || !say(e, 0, 31) || !Number.isInteger(f) || !say(f, 0, 2)) return null; C.push([a, b, e, f]); }
    else if (b === 'duzen') { if (!Number.isInteger(e) || !Object.hasOwn(DUZEN, f)) return null; C.push([a, b, e, f]); }
    else { if (!Number.isInteger(b) || !say(b, 0, 200) || !e || !['dur', 'yer', 'hucum', 'yapi', 'duvar', 'boluk', 'at'].includes(e.tip)) return null; const c = { tip: e.tip }; for (const k of ['x', 'z']) if (e[k] !== undefined) { if (!say(e[k], -70, 70)) return null; c[k] = e[k]; } if (e.i !== undefined) { if (!Number.isInteger(e.i) || !say(e.i, 0, 300)) return null; c.i = e.i; }
      if (['yer', 'at'].includes(e.tip) && (c.x === undefined || c.z === undefined) || ['yapi', 'duvar', 'boluk'].includes(e.tip) && c.i === undefined) return null; C.push([a, b, c]); }
  } return C;
}
export function oynat(sp, L) { // savaşı baştan hesaplar
  const s = new Savas(sp.oba, sp.ordu, sp.ek); let i = 0; for (const q of L) if (q[2]?.tip === 'yapi' && !s.yapi[q[2].i] || q[2]?.tip === 'duvar' && !s.duvar[q[2].i] || q[2]?.tip === 'boluk' && !s.boluk[q[2].i]) return null;
  for (let n = 0; n < 12000 && !s.bitti; n++) { i = emirUygula(s, L, i); if (!s.bitti) s.tik(); s.olay.length = 0; if (!s.basladi && i >= L.length) return null; } return s.bitti;
}
export const kayip = (sp, sag) => { const k = {}; for (const t of [...ERLER, ...ARACLAR]) { const n = (sp.ordu[t] || 0) - (sag[t] || 0); if (n > 0) k[t] = -n; } return k; };
void YAPI; void KOMUTAN; void TORE;
