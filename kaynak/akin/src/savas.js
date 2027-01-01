// Savaşın hesabı. Ekrana, zamana ya da rastgeleliğe bağlı değildir: aynı oba, aynı ordu, aynı tohum
// ve aynı emirler her zaman aynı sonucu verir. Bu yüzden ileride sunucuda da aynen çalıştırılabilir.
import { YAPI, ASKER, USTUN, BOLUK, KOMUTAN, CIT_R, HEP, seviyeHp } from './veri.js';
import { cayZ } from './arazi.js'; import { Mat as Math } from './mat.js';

export const ADIM = 1 / 30;
const KARE = 1.5, N = 84, YARI = (N * KARE) / 2;
const hucre = (x, z) => {
  const i = Math.min(N - 1, Math.max(0, Math.floor((x + YARI) / KARE)));
  const j = Math.min(N - 1, Math.max(0, Math.floor((z + YARI) / KARE)));
  return j * N + i;
};
const mx = (c) => (c % N) * KARE - YARI + KARE / 2, mz = (c) => Math.floor(c / N) * KARE - YARI + KARE / 2;
const uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

// Çit parçaları: halka biçiminde, önde (+z) ve arkada (-z) birer kapı
export function citParca(l, R = CIT_R, g = 1) {
  const n = Math.round((2 * Math.PI * R) / 4 / 2) * 2, L = [];
  for (let i = 0; i < n; i++) {
    const a = ((i - 0.5) / n) * 2 * Math.PI, b = ((i + 0.5) / n) * 2 * Math.PI, o = (i / n) * 2 * Math.PI;
    const kapi = i === 0 || i === n / 2;
    const hp = seviyeHp('cit', l) * (kapi ? 1.3 : 1) * g;
    L.push({ i, ax: Math.sin(a) * R, az: Math.cos(a) * R, bx: Math.sin(b) * R, bz: Math.cos(b) * R, x: Math.sin(o) * R, z: Math.cos(o) * R, aci: o, kapi, hp, mx: hp });
  }
  return L;
}

export class Savas {
  // oba: {y, as, cit, guc, ar, hv} · ordu: {tür: sayı} saldıran · ek: {carp: oyuncunun tür gücü, kom, komG, savun, rakip, arka, tohum, sure}
  // Saldıran hep 0. taraf, savunan 1. taraftır; oy oyuncunun hangi tarafta olduğudur.
  constructor(oba, ordu, ek = {}) {
    this.oba = oba; this.ek = ek; this.t = 0; this.adim = 0; this.sure = ek.sure || 210; this.basladi = false; this.bitti = null;
    this.r = (ek.tohum || 1) % 2147483647 || 1; this.olay = []; this.kayit = []; this.ok = [];
    this.oy = ek.savun ? 1 : 0; this.carp = ek.carp || {}; this.rakip = ek.savun ? ek.rakip || 1 : oba.guc || 1; this.kuleG = oba.kuleK || (ek.savun ? 1 : oba.guc || 1); this.hv = ek.hv || oba.hv || 'acik'; this.ar = oba.ar || []; this.cayi = this.ar.find((a) => a.t === 'cay'); this.kom = ek.kom || null; this.gucT = 0; this.gucB = 0; this.harita = 0;
    this.yapi = oba.y.map((b, i) => { const hp = seviyeHp(b.k, b.l); return { i, k: b.k, l: b.l, x: b.x, z: b.z, r: YAPI[b.k].r, hp, mx: hp, cd: 0 }; });
    this.duvar = citParca(oba.cit, CIT_R, oba.citK || 1);
    this.binaK = new Int16Array(N * N); this.duvarK = new Int16Array(N * N);
    for (let c = 0; c < N * N; c++) {
      const p = { x: mx(c), z: mz(c) };
      for (const b of this.yapi) if (uz(p, b) < b.r * 0.92) this.binaK[c] = b.i + 1;
      for (const d of this.duvar) {
        const vx = d.bx - d.ax, vz = d.bz - d.az, t = Math.max(0, Math.min(1, ((p.x - d.ax) * vx + (p.z - d.az) * vz) / (vx * vx + vz * vz)));
        if (Math.hypot(p.x - d.ax - vx * t, p.z - d.az - vz * t) < 1.07) this.duvarK[c] = d.i + 1;
      }
    }
    this.er = []; this.boluk = [];
    const L = [];
    for (const t of HEP) {
      let n = ordu[t] || 0; const k = ASKER[t].arac ? n : Math.ceil(n / BOLUK);
      for (let i = 0; i < k; i++) { const q = Math.ceil(n / (k - i)); L.push([t, q]); n -= q; }
    }
    const sira = { kapi: 44.5, yaya: 48, okcu: 52.5, atli: 48, atok: 53, koc: 41, man: 56 };
    for (const t of HEP) {
      const g = L.filter((q) => q[0] === t);
      g.forEach(([, n], i) => {
        let x = (i - (g.length - 1) / 2) * 11.5;
        if (t === 'atli') x = (i % 2 ? -1 : 1) * (18 + 9 * Math.floor(i / 2)); if (t === 'atok') x = (i % 2 ? 1 : -1) * (20 + 9 * Math.floor(i / 2));
        const ark = ek.arka && !ASKER[t].arac && (t === 'atli' || i % 2); this.bolukKur(0, t, n, x, ark ? -sira[t] : sira[t], ark ? 0 : Math.PI);
      });
    }
    for (const a of oba.as) this.bolukKur(1, a.t, a.n, a.x, a.z, 0, a.akinci).nob = a.nob;
    const BZ = this.boluk.filter((b) => b.taraf === this.oy && !b.nob && !ASKER[b.t].arac), kb = BZ.find((q) => q.t === KOMUTAN[this.kom]?.t) || BZ[0];
    if (this.kom && kb) { const u = kb.L[0], g = ek.komG || { hp: 1, dm: 1, sure: 1 }; u.kom = this.kom; u.hp = u.mx = u.mx * 6 * g.hp; u.dm *= 2 * g.dm; this.komEr = u; this.komSure = g.sure; this.don_ = { kor: g.kor || 0, sav: g.sav || 0, oz: g.oz || '', n: 0 }; }
    this.n0 = this.er.filter((u) => u.taraf === this.oy && !u.g.nob && !u.K.arac).length;
    if (ek.savun) { this.basladi = true; for (const b of this.boluk) if (!b.taraf) b.emir = { tip: 'hucum' }; }
  }
  zar() { return (this.r = (this.r * 16807) % 2147483647) / 2147483647; }

  bolukKur(taraf, t, n, x, z, yon, akinci = 0) {
    const K = ASKER[t], ara = K.at ? 2.5 : 1.45, sr = Math.max(3, Math.ceil(Math.sqrt(n * 2.2)));
    const b = { i: this.boluk.length, taraf, t, x, z, ex: x, ez: z, yon, akinci, dz: 'saf', L: [], n0: n, emir: { tip: 'dur' }, alan: null, eski: -1, uyan: 0 };
    const guc = taraf === this.oy ? this.carp[t] || 1 : this.rakip;
    for (let i = 0; i < n; i++) {
      const s = Math.floor(i / sr), m = Math.min(sr, n - s * sr), ox = ((i % sr) - (m - 1) / 2) * ara, oz = -s * ara * 1.1;
      const c = Math.cos(yon), q = Math.sin(yon), px = x + c * ox + q * oz, pz = z - q * ox + c * oz;
      const u = { i: this.er.length, taraf, t, K, g: b, ox, oz, x: px, z: pz, px, pz, yaw: yon, pyaw: yon, hiz: 0, sp: 0, v: K.v * (0.94 + 0.12 * this.zar()), hp: K.hp * guc, dm: K.dm * guc, cd: this.zar(), ara: this.zar() * 0.4, vz: 0, hd: null, vh: null, yan: 0 };
      if (taraf) { const e = this.disari(u.x, u.z); u.x = u.px = e[0]; u.z = u.pz = e[1]; }
      u.mx = u.hp; b.L.push(u); this.er.push(u);
    }
    this.boluk.push(b); return b;
  }
  // yapının içine denk gelen noktayı kıyıya iter
  disari(x, z) {
    for (const b of this.yapi) { if (b.hp <= 0) continue; const d = Math.hypot(x - b.x, z - b.z), r = b.r + 0.45; if (d < r) { const k = d > 0.01 ? r / d : 1; x = d > 0.01 ? b.x + (x - b.x) * k : b.x + r; z = b.z + (z - b.z) * k; } }
    return [x, z];
  }

  // ---- yol: hedeften geriye yayılan uzaklık haritası. Saldıran çiti kırarak geçebilir, savunan kapıyı kullanır.
  yol(h, taraf) {
    const D = new Float32Array(N * N).fill(1e9), Y = [], K = [];
    const it = (c, v) => { let i = Y.length; Y.push(c); K.push(v); while (i) { const p = (i - 1) >> 1; if (K[p] <= v) break; Y[i] = Y[p]; K[i] = K[p]; i = p; } Y[i] = c; K[i] = v; };
    const cek = () => {
      const c = Y[0], s = Y.pop(), v = K.pop(), n = Y.length;
      if (n) { let i = 0; for (;;) { let q = 2 * i + 1; if (q >= n) break; if (q + 1 < n && K[q + 1] < K[q]) q++; if (K[q] >= v) break; Y[i] = Y[q]; K[i] = K[q]; i = q; } Y[i] = s; K[i] = v; }
      return c;
    };
    const bh = h.bina, r = h.r || 1.2;
    for (let c = 0; c < N * N; c++) if (Math.hypot(mx(c) - h.x, mz(c) - h.z) < r + (bh === undefined ? 0 : 0.2)) { D[c] = 0; it(c, 0); }
    if (!Y.length) { const c = hucre(h.x, h.z); D[c] = 0; it(c, 0); }
    const kap = (c) => { const b = this.binaK[c]; return b && this.yapi[b - 1].hp > 0 && b - 1 !== bh; };
    const duv = (c) => { const d = this.duvarK[c]; return d && this.duvar[d - 1].hp > 0 ? this.duvar[d - 1] : null; };
    while (Y.length) {
      const k0 = K[0], c = cek(); if (k0 > D[c] + 0.001) continue;
      const i = c % N, j = (c / N) | 0;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
        if (!a && !b) continue; const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const n = y * N + x; if (kap(n)) continue;
        if (a && b) { const p = j * N + x, q = y * N + i; if (kap(p) || kap(q) || duv(p) || duv(q)) continue; }
        const w = duv(n); let e = a && b ? 1.42 : 1;
        if (w) { if (taraf && !w.kapi) continue; if (!taraf) e += (w.kapi ? 5 : 7) * (0.3 + 0.7 * w.hp / w.mx); }
        const v = D[c] + e; if (v < D[n]) { D[n] = v; it(n, v); }
      }
    }
    return D;
  }
  // haritada yokuş aşağı bir adım: {x,z} yön noktası, {duvar} önüne çıkan çit, null varış
  sonraki(D, u) {
    let c = hucre(u.x, u.z); if (D[c] <= 0) return null;
    let p = null, ilk = null;
    for (let s = 0; s < 2; s++) {
      const i = c % N, j = (c / N) | 0; let en = D[c], e = -1;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
        if (!a && !b) continue; const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const n = y * N + x; if (D[n] >= en) continue;
        if (a && b) { const k = (m) => { const d = this.duvarK[m], h = this.binaK[m]; return (d && this.duvar[d - 1].hp > 0) || (h && this.yapi[h - 1].hp > 0); }; if (k(j * N + x) || k(y * N + i)) continue; }
        en = D[n]; e = n;
      }
      if (e < 0) break;
      const d = this.duvarK[e];
      if (d && this.duvar[d - 1].hp > 0 && !(u.taraf && this.duvar[d - 1].kapi)) { if (!s) return { duvar: this.duvar[d - 1] }; break; }
      p = { x: mx(e), z: mz(e) }; if (!ilk) ilk = p; c = e;
    }
    return p ? { x: (p.x + ilk.x) / 2, z: (p.z + ilk.z) / 2 } : undefined;
  }
  // iki nokta arası açık mı (yakın dövüşçü çitin ardındakine saldırmasın)
  acik(a, b) {
    const d = uz(a, b), n = Math.ceil(d / 0.7);
    for (let i = 1; i < n; i++) {
      const c = hucre(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n), w = this.duvarK[c], h = this.binaK[c];
      if ((w && this.duvar[w - 1].hp > 0) || (h && this.yapi[h - 1].hp > 0)) return false;
    }
    return true;
  }

  // ---- emirler
  emirVer(i, e) {
    const b = this.boluk[i]; if (!b || b.taraf !== this.oy || this.bitti) return;
    this.kayit.push([this.adim, i, e]); b.emir = { ...e }; b.alan = null; b.vardi = 0;
    if (e.tip === 'yer') { const a = Math.atan2(e.x - b.x, e.z - b.z); b.yon = a; b.ex = e.x; b.ez = e.z; }
    if (e.tip !== 'dur') this.basladi = true;
    for (const u of b.L) u.hd = null;
  }
  duzenVer(i, d) { const b = this.boluk[i]; if (!b || b.taraf !== this.oy || this.bitti || ASKER[b.t].arac) return; this.kayit.push([this.adim, 'duzen', i, d]); this.duzenKur(b, d); }
  duzenKur(b, d) { // sağ kalanları yeni biçime dizer
    b.dz = d; const L = b.L.filter((u) => u.hp > 0), n = L.length, K = ASKER[b.t], ara = (K.at ? 2.5 : 1.45) * (d === 'kalkan' ? 0.8 : 1), sr = d === 'kalkan' ? Math.max(3, Math.ceil(Math.sqrt(n * 3))) : Math.max(3, Math.ceil(Math.sqrt(n * 2.2)));
    L.forEach((u, i) => {
      if (d === 'kama') { let s = 0, k = i; while (k > s) { k -= s + 1; s++; } u.ox = (k - s / 2) * ara; u.oz = -s * ara; }
      else if (d === 'hilal') { const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, w = n * ara * 0.42; u.ox = Math.sin(t * 1.25) * w; u.oz = (1 - Math.cos(t * 1.25)) * w * 0.9; }
      else { const s = Math.floor(i / sr), m = Math.min(sr, n - s * sr); u.ox = ((i % sr) - (m - 1) / 2) * ara; u.oz = -s * ara * 1.1; }
    });
  }
  // Beyin yanına iniş: komutanı oyuncu yürütür, bölüğü peşinden gelir
  beyAl(on) { const u = this.komEr; if (this.bitti || !u || u.hp <= 0 || !!this.bey === !!on) return false; this.kayit.push([this.adim, 'bey', on ? 1 : 0]); this.bey = on ? { a: 0, v: 0, vur: 0 } : null; const b = u.g; b.emir = { tip: on ? 'izle' : 'dur' }; b.ex = u.x; b.ez = u.z; b.yon = u.yaw; b.alan = null; b.hy = null; return true; }
  beyYon(a, v) { if (!this.bey || this.bitti || (this.bey.a === a && this.bey.v === v)) return; this.kayit.push([this.adim, 'byon', a, v]); this.bey.a = a; this.bey.v = v; if (v) this.basladi = true; }
  beyVur() { if (!this.bey || this.bitti) return; this.kayit.push([this.adim, 'bvur']); this.bey.vur = 0.35; this.basladi = true; }
  beyAdim(u) {
    const B = this.bey, K = u.K, on = (h, r, c) => { const x = h.x - u.x, z = h.z - u.z, s = Math.hypot(x, z); return s < r && (s < 1.2 || (x * Math.sin(u.yaw) + z * Math.cos(u.yaw)) / s > c); }; B.vur -= ADIM; if (this.ar.length && this.adim % 10 === 0) this.bolge(u);
    if (B.t > 0 && (B.t -= ADIM) <= 0) { // kılıç indi
      let n = 0, y = null; for (const f of this.er) if (f.hp > 0 && f.taraf !== u.taraf && n < 4 + this.don_.sav && on(f, (K.at ? 3.6 : 3) + (f.K.arac ? 1.2 : 0), 0.1)) { n++; this.hasar({ ...u, K: { ...K, ok: 0 } }, f, 'er', 1); }
      if (!n && !u.taraf) { for (const w of this.duvar) if (w.hp > 0 && on(w, 4, 0.1)) y = [w, 'duvar']; for (const b of this.yapi) if (b.hp > 0 && on(b, b.r + 2.6, 0.2)) y = [b, 'yapi']; if (y) this.hasar(u, y[0], y[1], 1.5); }
    }
    if (B.vur > 0 && u.cd <= 0) {
      B.vur = 0; const ok = K.ok; let h = null, en = 1e9; if (ok) for (const f of this.er) if (f.hp > 0 && f.taraf !== u.taraf && on(f, this.menzil(u) + 4, 0.75)) { const s = uz(u, f); if (s < en && s > 3.2) { en = s; h = f; } }
      u.cd = h ? 1.05 : 0.7; if (h) { u.vh = h; u.vt = 'er'; u.vz = 0.45; u.dal = 1.6; this.don(u, Math.atan2(h.x - u.x, h.z - u.z), 30); } else B.t = 0.28; this.olay.push({ t: 'salla', u, h: h || u, kilic: h ? 0 : 1 });
    }
    if (B.v) { const a = (B.a / 32) * Math.PI * 2, v = (K.at ? 8.4 : 4.7) * (B.v / 2) * (this.gucte(u, 'aybars') ? 1.4 : 1) * (this.hv === 'kar' ? 0.85 : 1) * (u.bl === 'cay' ? 0.55 : 1) * (B.t > 0 ? 0.55 : 1); this.don(u, a, K.at ? 5 : 11); u.sp += (v - u.sp) * Math.min(1, ADIM * (K.at ? 3 : 9)); } else u.sp *= K.at ? 0.9 : 0.7;
    if (u.sp > 0.05) { const a = B.v && !K.at ? (B.a / 32) * Math.PI * 2 : u.yaw, x = Math.max(-60, Math.min(60, u.x + Math.sin(a) * u.sp * ADIM)), z = Math.max(-60, Math.min(60, u.z + Math.cos(a) * u.sp * ADIM)); this.koy(u, x, z); }
  }
  gucVer() { // komutanın gücü
    if (!this.kom || this.gucB > 0 || !this.komEr || this.komEr.hp <= 0 || this.bitti) return false;
    this.kayit.push([this.adim, 'guc']); this.gucT = KOMUTAN[this.kom].sure * (this.komSure || 1); this.gucB = KOMUTAN[this.kom].bekle; this.basladi = true; this.olay.push({ t: 'guc' });
    if (this.kom === 'kutlu') for (const u of this.er) if (u.taraf === this.oy && u.hp > 0) u.hp += (u.mx - u.hp) * 0.5;
    if (this.kom === 'sungur') { let en = 45, h = null; for (const b of this.boluk) if (b.taraf !== this.oy && b.n) { const d = Math.hypot(b.x - this.komEr.x, b.z - this.komEr.z); if (d < en) { en = d; h = b; } } this.yagmur = h && { b: h, t: 0 }; } return true;
  }
  cekil() { if (!this.bitti) { this.kayit.push([this.adim, 'cekil']); this.son('cekil'); } }

  hedefYapi(b) { // hücumda sıradaki yapı: yakın olan, kuleler biraz öncelikli
    let en = 1e9, h = null;
    for (const y of this.yapi) { if (y.hp <= 0) continue; const d = uz(b, y) * (y.k === 'kule' ? 0.75 : 1); if (d < en) { en = d; h = y; } }
    return h;
  }
  bolukAdim(b) {
    let n = 0, x = 0, z = 0; for (const u of b.L) if (u.hp > 0) { n++; x += u.x; z += u.z; }
    b.n = n; if (!n) return; b.x = x / n; b.z = z / n;
    const e = b.emir; let h = null;
    if (b.taraf === this.oy || !b.taraf) {
      if (e.tip === 'hucum' && b.taraf) { let q = null, en = 1e9; for (const o of this.boluk) if (!o.taraf && o.n) { const d = Math.hypot(o.x - b.x, o.z - b.z); if (d < en) { en = d; q = o; } } if (q) { h = { x: q.x, z: q.z, r: 2 }; if (this.adim - b.at0 > 30 || b.hq !== q) b.alan = null; } else h = { x: b.x, z: b.z, r: 1.5 }; b.hq = q; }
      else if (e.tip === 'hucum') { if (!e.y || e.y.hp <= 0) { e.y = this.hedefYapi(b); b.alan = null; } h = e.y && { x: e.y.x, z: e.y.z, r: e.y.r, bina: e.y.i }; b.hy = e.y; }
      else if (e.tip === 'yapi') { const y = this.yapi[e.i]; if (y.hp <= 0) { b.emir = { tip: 'hucum' }; b.alan = null; return; } b.hy = y; h = { x: y.x, z: y.z, r: y.r, bina: y.i }; }
      else if (e.tip === 'izle') { b.hy = null; b.hq = null; h = { x: this.komEr.x, z: this.komEr.z, r: 2.5 }; if (this.adim - b.at0 > 24) b.alan = null; if (this.komEr.hp <= 0) { this.bey = null; b.emir = { tip: 'dur' }; b.ex = b.x; b.ez = b.z; b.alan = null; return; } }
      else if (e.tip === 'at') { b.hy = null; h = { x: e.x, z: e.z, r: 1.5 }; }
      else if (e.tip === 'duvar') { const d = this.duvar[e.i]; b.hy = null; if (d.hp <= 0) { b.emir = { tip: 'dur' }; b.ex = d.x * 0.86; b.ez = d.z * 0.86; b.alan = null; return; } h = { x: d.x * 1.06, z: d.z * 1.06, r: 1.4 }; }
      else if (e.tip === 'boluk') { const q = this.boluk[e.i]; b.hy = null; if (!q.n && e.kos) { b.emir = { tip: 'dur' }; b.ex = e.x; b.ez = e.z; b.alan = null; return; } if (!q.n) { b.emir = { tip: 'dur' }; b.ex = b.x; b.ez = b.z; b.alan = null; return; } h = { x: q.x, z: q.z, r: 2 }; if (this.adim - b.at0 > 30) b.alan = null; }
      else { b.hy = null; b.hq = null; h = { x: b.ex, z: b.ez, r: 1.5 }; if (e.tip === 'yer' && Math.hypot(b.x - b.ex, b.z - b.ez) < 3.5) b.vardi = 1; }
    } else {
      // savunan: yaklaşanı karşılar; çit yarılınca ya da akıncıysa üstüne gider
      if (b.akinci && this.basladi && this.t > 5) b.uyan = 1;
      let q = null, en = b.uyan ? 60 : 0;
      if (b.uyan) for (const o of this.boluk) if (!o.taraf && o.n) { const d = Math.hypot(o.x - b.x, o.z - b.z) * (ASKER[b.t].ust.includes(o.t) ? 0.7 : 1); if (d < en) { en = d; q = o; } }
      if (q) { h = { x: q.x, z: q.z, r: 2 }; if (this.adim - b.at0 > 30 || b.hq !== q) b.alan = null; b.hq = q; } else { h = { x: b.ex, z: b.ez, r: 1.5 }; if (b.hq) b.alan = null; b.hq = null; }
    }
    if (h && (!b.alan || b.eski !== this.harita) && !(b.at0 > this.adim - 4)) { b.alan = this.yol(h, b.taraf); b.eski = this.harita; b.at0 = this.adim; b.h = h; }
  }

  // ---- bir askerin adımı
  don(u, a, k) { let d = a - u.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); u.yaw += d * Math.min(1, k * ADIM); return Math.abs(d); }
  git(u, x, z, v) {
    const dx = x - u.x, dz = z - u.z, d = Math.hypot(dx, dz); if (d < 0.05) return;
    const e = this.don(u, Math.atan2(dx, dz), u.K.at ? 5 : 9);
    const h = Math.min(v, d * 4 + 0.4) * (e > 1.2 ? 0.45 : 1); u.sp += (h - u.sp) * Math.min(1, ADIM * (u.K.at ? 2.6 : 8));
    let nx = u.x + (dx / d) * u.sp * ADIM, nz = u.z + (dz / d) * u.sp * ADIM;
    this.koy(u, nx, nz);
  }
  koy(u, x, z) { // çitin içinden geçirme, yapının içine sokma
    const e = this.duvarK[hucre(u.x, u.z)], y = this.duvarK[hucre(x, z)], kapali = (q) => q && this.duvar[q - 1].hp > 0 && !(u.taraf && this.duvar[q - 1].kapi);
    if (kapali(y) && !kapali(e)) { if (!kapali(this.duvarK[hucre(x, u.z)])) z = u.z; else if (!kapali(this.duvarK[hucre(u.x, z)])) x = u.x; else return; }
    const s = this.binaK[hucre(x, z)]; if (s && this.yapi[s - 1].hp > 0) { const b = this.yapi[s - 1], d = Math.hypot(x - b.x, z - b.z) || 0.1, r = b.r + 0.3; if (d < r) { x = b.x + ((x - b.x) / d) * r; z = b.z + ((z - b.z) / d) * r; const w = this.duvarK[hucre(x, z)]; if (kapali(w) && !kapali(e)) return; } }
    u.x = Math.max(-YARI + 2, Math.min(YARI - 2, x)); u.z = Math.max(-YARI + 2, Math.min(YARI - 2, z));
  }
  gucte(u, k) { return this.gucT > 0 && this.kom === k && u.taraf === this.oy; }
  bolge(u) { // üstünde durduğu arazi
    u.bl = null; for (const a of this.ar) if (a.t !== 'cay' && Math.hypot(u.x - a.x, u.z - a.z) < a.r * (a.t === 'tepe' ? 0.75 : 1)) u.bl = a.t; if (this.cayi && Math.abs(u.z - cayZ(this.cayi, u.x)) < 2.3) u.bl = 'cay';
  }
  menzil(u) { return u.K.ok ? u.K.me * (this.hv === 'sis' && !u.K.tas ? 0.7 : 1) + (u.bl === 'tepe' ? 6 : 0) : u.K.me; }
  gizli(f, d) { return f.bl === 'orman' && d > 9; }
  yaraK(u, ok) { const d = u.g.dz; let k = d === 'kalkan' ? (ok ? 0.45 : 0.78) : d === 'kama' ? 1.2 : d === 'hilal' ? 1.08 : 1; if (this.gucte(u, 'tunga')) k *= 0.4; if (u === this.komEr) { const q = this.don_; if (this.bey) k *= 0.55; k *= 1 - q.kor; if (q.oz === 'hakan' && u.hp < u.mx / 2) k *= 0.7; } if (u.K.arac && ok) k *= 0.3; return k; }
  vurus(u, h, tur) { // tur: 'er' | 'yapi' | 'duvar' | 'yer'
    this.don(u, Math.atan2(h.x - u.x, h.z - u.z), 10);
    if (u.cd > 0) return; const hz = this.gucte(u, 'aybars') ? 0.75 : 1;
    u.cd = u.K.sure * hz * (0.88 + 0.24 * this.zar()); u.vh = h; u.vt = tur; u.vz = u.K.tas ? 0.5 : u.K.ok ? 0.75 : u.K.arac ? 0.7 : 0.36; u.dal = (u.K.at && !u.K.ok && u.sp > 4.5 ? 1.8 : 1) * (u.g.dz === 'kama' && !u.K.ok ? 1.3 : u.g.dz === 'kalkan' ? 0.85 : u.g.dz === 'hilal' ? (u.K.ok && u.sp < 0.6 ? 1.25 : 1.1) : 1) * (u.K.ok && u.bl === 'tepe' ? 1.15 : 1) * (u.K.ok && !u.K.tas && this.hv === 'yagmur' ? 0.65 : 1); this.olay.push({ t: 'salla', u, h });
  }
  hasar(u, h, tur, dal) {
    let d = u.dm * (0.85 + 0.3 * this.zar()) * dal;
    if (this.gucte(u, 'aybars')) d *= 1.45; const pen = u.kom && tur === 'er' && this.don_.oz === 'dogan' && ++this.don_.n % 4 === 0; if (pen) d *= 2;
    if (tur === 'er') {
      if (h.hp <= 0) return; if (u.K.ust.includes(h.t)) d *= USTUN; d *= this.yaraK(h, u.K.ok);
      h.hp -= d; if (h.taraf && this.t > 0) h.g.sars = this.t;
      if (h.hp <= 0) { h.hp = 0; this.olay.push({ t: 'ol', u: h, k: u, d, pen }); } else this.olay.push({ t: 'yara', u: h, k: u, d, pen });
    } else this.yik(h, d * u.K.bina * (this.gucte(u, 'bozan') ? 2.5 : 1) * (tur === 'duvar' && this.oba.cit > 2 && !u.K.arac ? 0.5 : 1), tur, u);
  }
  yik(h, d, tur, u) {
    if (h.hp <= 0) return; h.hp -= d; h.son = this.t; this.olay.push({ t: 'cat', h, tur, u });
    if (this.oy && tur === 'yapi' && u && this.t > (this.kosT || 0)) { // emir bekleyen en yakın bölük kendi obasını korumaya koşar
      this.kosT = this.t + 3; let q = null, en = 1e9; for (const b of this.boluk) if (b.taraf && b.n && b.emir.tip === 'dur') { const s = Math.hypot(b.x - u.x, b.z - u.z); if (s < en) { en = s; q = b; } }
      if (q) { q.emir = { tip: 'boluk', i: u.g.i, kos: 1, x: q.ex, z: q.ez }; q.alan = null; }
    }
    if (h.hp <= 0) { h.hp = 0; this.harita++; this.olay.push({ t: 'yikil', h, tur }); if (!this.oy) for (const b of this.boluk) if (b.taraf) b.uyan = 1; if (tur === 'yapi' && h.k === 'otag') this.son('zafer'); }
  }
  dusman(u, r) { // görüş içindeki en uygun düşman
    let en = r, h = null;
    for (const f of this.er) {
      if (f.taraf === u.taraf || f.hp <= 0) continue; let d = uz(u, f); if (d > r || this.gizli(f, d)) continue;
      d *= (u.K.ust.includes(f.t) ? 0.75 : 1) * (1 + 0.1 * (f.sal || 0)); if (d < en && (u.K.ok || this.acik(u, f))) { en = d; h = f; }
    }
    return h;
  }
  erAdim(u) {
    const K = u.K, b = u.g, e = b.emir; u.cd -= ADIM; u.ara -= ADIM;
    if (u.vz > 0 && (u.vz -= ADIM) <= 0 && u.vh) {
      if (K.tas) { const x = u.vh.x, z = u.vh.z, s = uz(u, u.vh) / 19 + 0.5; this.ok.push({ t: s, u, tas: 1, x, z }); this.olay.push({ t: 'tas', u, x, z, s }); }
      else if (K.ok) { const d = uz(u, u.vh); this.ok.push({ t: d / 26 + 0.1, u, h: u.vh, tur: u.vt }); this.olay.push({ t: 'ok', u, h: u.vh, s: d / 26 + 0.1 }); } else this.hasar(u, u.vh, u.vt, u.dal);
      u.vh = null;
    }
    if (this.bey && u === this.komEr) { this.beyAdim(u); return; }
    const v = (e.tip === 'izle' ? 1.35 : 1) * u.v * (this.gucte(u, 'aybars') ? 1.5 : 1) * (b.dz === 'kalkan' ? 0.62 : b.dz === 'kama' ? 1.12 : 1) * (this.hv === 'kar' ? 0.85 : 1) * (u.bl === 'cay' ? 0.5 : 1), me = this.menzil(u), once = u.sp || 0; u.sp = once;
    const yurume = e.tip === 'yer' && !b.vardi;
    if (u.ara <= 0) {
      u.ara = 0.35 + 0.15 * this.zar(); if (this.ar.length) this.bolge(u); let r = K.ok && !K.tas ? me + 1 : K.gor * (this.hv === 'sis' ? 0.75 : 1);
      if (yurume) r = K.ok ? (K.at ? me : 0) : 2.4; else if ((e.tip === 'yapi' || e.tip === 'duvar') && !K.ok) r = 5.5; else if (u.taraf && !K.ok) r += 4; if (K.arac) r = 0;
      const y = r ? this.dusman(u, r) : null; if (y !== u.hd) { if (u.hd) u.hd.sal--; u.hd = y; if (y) y.sal = (y.sal || 0) + 1; }
    }
    if (u.hd && u.hd.hp <= 0) u.hd = null;
    const h = u.hd;
    if (h) {
      const d = uz(u, h); if (yurume && K.at && K.ok) { if (d <= me && u.cd <= 0) { u.cd = K.sure; u.vh = h; u.vt = 'er'; u.vz = 0.4; u.dal = 0.9; this.olay.push({ t: 'salla', u, h }); } } else if (d <= me + (h.K.at ? 0.4 : h.K.arac ? 1.3 : 0)) { u.sp *= 0.8; this.vurus(u, h, 'er'); return; }
      if (!(yurume && K.at && K.ok)) { this.git(u, h.x, h.z, K.ok ? v : v * 1.1); return; }
    }
    if (K.tas) { // mancınık: menzile girince durur, atar
      let q = b.hy && b.hy.hp > 0 ? b.hy : e.tip === 'duvar' ? this.duvar[e.i] : e.tip === 'boluk' ? this.boluk[e.i].L.find((f) => f.hp > 0) : e.tip === 'at' ? e : null; if (q && (q.hp === undefined || q.hp > 0) && uz(u, q) <= me) { u.sp *= 0.8; this.vurus(u, q, 'yer'); return; }
    }
    if (e.tip === 'izle' && uz(u, this.komEr) < 3.5 + b.n * 0.12) { u.sp *= 0.75; return; }
    if (!b.alan) { u.sp *= 0.8; return; }
    const y = b.hy; // yapıya yetişti mi
    if (!u.taraf && y && y.hp > 0) { const d = uz(u, y) - y.r; if (d <= (K.ok ? me - 2 : K.at || K.arac ? 2.1 : 1.5)) { u.sp *= 0.8; this.vurus(u, y, 'yapi'); return; } }
    if (!u.taraf && e.tip === 'duvar') { const w = this.duvar[e.i]; if (w.hp > 0 && uz(u, w) < (K.ok ? me : K.arac ? 3.4 : 2.9)) { u.sp *= 0.8; this.vurus(u, w, 'duvar'); return; } }
    // yerinde bekleyen düzenini alır
    const bekle = !b.h.bina && b.h.bina !== 0 && !b.hq && (e.tip === 'dur' || e.tip === 'yer');
    if (bekle) {
      const c = Math.cos(b.yon), s = Math.sin(b.yon), hx = b.ex + c * u.ox + s * (u.oz + 1.5), hz = b.ez - s * u.ox + c * (u.oz + 1.5), d = Math.hypot(hx - u.x, hz - u.z);
      if (d < 7 && this.acik(u, { x: hx, z: hz })) { if (d > 0.45) this.git(u, hx, hz, v); else { u.sp *= 0.7; this.don(u, b.yon, 4); } return; }
    }
    const p = this.sonraki(b.alan, u);
    if (p && p.duvar) { u.sp *= 0.8; if (!u.taraf) this.vurus(u, p.duvar, 'duvar'); return; }
    if (p) this.git(u, p.x, p.z, v); else if (p === undefined) this.git(u, b.h.x, b.h.z, v); else u.sp *= 0.8;
  }

  tik() {
    if (this.bitti) { this.bitti.gec += ADIM; }
    this.adim++; for (const u of this.er) { u.px = u.x; u.pz = u.z; u.pyaw = u.yaw; }
    if (this.basladi && !this.bitti) { this.t += ADIM; if (this.gucT > 0) this.gucT -= ADIM; if (this.gucB > 0) this.gucB -= ADIM; }
    for (const b of this.boluk) this.bolukAdim(b);
    if (this.bitti) return;
    for (const u of this.er) if (u.hp > 0) this.erAdim(u);
    // itişme
    const G = new Map(); for (const u of this.er) if (u.hp > 0) { const k = Math.floor(u.x / 2.4) * 4096 + Math.floor(u.z / 2.4); const a = G.get(k); if (a) a.push(u); else G.set(k, [u]); }
    for (const [k, a] of G) for (const q of [0, 1, 4095, 4096, 4097]) { const o = G.get(k + q); if (!o) continue; for (let i = 0; i < a.length; i++) for (let j = q ? 0 : i + 1; j < o.length; j++) this.it(a[i], o[j]); }
    for (let i = this.ok.length; i--;) { const o = this.ok[i]; if ((o.t -= ADIM) <= 0) { this.ok.splice(i, 1); if (o.tas) this.dus(o); else if (o.kule) { if (o.h.hp > 0) { o.h.hp -= o.d * this.yaraK(o.h, 1); if (o.h.hp <= 0) { o.h.hp = 0; this.olay.push({ t: 'ol', u: o.h, k: o.kule }); } } } else this.hasar(o.u, o.h, o.tur, 1); } }
    for (const y of this.yapi) if (y.k === 'kule' && y.hp > 0 && this.basladi) this.kuleAdim(y);
    if (this.yagmur && this.gucT > 0 && (this.yagmur.t -= ADIM) <= 0) { const Y = this.yagmur, x = Y.b.x, z = Y.b.z; Y.t = 0.5; this.olay.push({ t: 'yagmur', x, z }); for (const u of Y.b.L) if (u.hp > 0 && Math.hypot(u.x - x, u.z - z) < 8) this.hasar({ ...this.komEr, K: ASKER.okcu, dm: 13 * (this.carp.okcu || 1), g: this.komEr.g }, u, 'er', 1); }
    if (!this.boluk.some((b) => !b.taraf && !ASKER[b.t].arac && b.L.some((u) => u.hp > 0))) this.son('kirildi'); else if (this.t >= this.sure) this.son('sure');
  }
  kuleAdim(y) {
    if ((y.cd -= ADIM) > 0) return; let en = (21 + y.l) * (this.hv === 'sis' ? 0.7 : 1), h = null;
    for (const u of this.er) if (!u.taraf && u.hp > 0) { const d = uz(u, y); if (d < en && !this.gizli(u, d)) { en = d; h = u; } }
    if (!h) { y.cd = 0.3; return; }
    y.cd = 1.15; const s = en / 26 + 0.15; this.ok.push({ t: s, h, kule: y, d: (17 + 5 * y.l) * this.kuleG * (this.hv === 'yagmur' ? 0.7 : 1) }); this.olay.push({ t: 'ok', kule: y, h, s });
  }
  dus(o) { // kaya yere iner: çevresindeki her şeye vurur
    const u = o.u, d = u.dm * (this.gucte(u, 'bozan') ? 2.5 : 1); this.olay.push({ t: 'carp', x: o.x, z: o.z });
    if (!u.taraf) { let y = this.yapi.find((b) => b.hp > 0 && Math.hypot(b.x - o.x, b.z - o.z) < b.r + 1); if (y) this.yik(y, d, 'yapi', u); for (const w of this.duvar) if (w.hp > 0 && Math.hypot(w.x - o.x, w.z - o.z) < 3) this.yik(w, d, 'duvar', u); }
    for (const f of this.er) if (f.hp > 0 && f.taraf !== u.taraf && Math.hypot(f.x - o.x, f.z - o.z) < 3.4) this.hasar({ ...u, K: { ...u.K, ok: 0 } }, f, 'er', 0.32);
  }
  it(a, b) {
    const m = a.K.arac || b.K.arac ? 2 : a.K.at || b.K.at ? 1.5 : 0.95; let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= m) return;
    if (d < 0.01) { dx = 0.1; dz = 0.07; d = 0.12; } const k = ((m - d) / d) * 0.16, wa = a.K.at && !b.K.at ? 0.35 : 1, wb = b.K.at && !a.K.at ? 0.35 : 1;
    this.koy(a, a.x - dx * k * wa, a.z - dz * k * wa); this.koy(b, b.x + dx * k * wb, b.z + dz * k * wb);
  }

  // yıkılan yapıların payı (0-1)
  yikim() { let t = 0, y = 0; for (const b of this.yapi) { const p = YAPI[b.k].pay; t += p; if (b.hp <= 0) y += p; } return t ? y / t : 0; }
  sag() { const s = {}; for (const t of HEP) s[t] = 0; for (const u of this.er) if (u.taraf === this.oy && !u.g.nob && u.hp > 0) s[u.t]++; return s; }
  son(neden) {
    if (this.bitti) return; const zafer = neden === 'zafer', s = this.sag(), kalan = HEP.reduce((t, k) => t + (ASKER[k].arac ? 0 : s[k]), 0), y = this.yikim(), kazan = this.oy ? neden === 'kirildi' || neden === 'sure' : zafer;
    const yildiz = zafer ? 1 + (y >= 0.6 ? 1 : 0) + (kalan >= this.n0 / 2 ? 1 : 0) : 0, od = {};
    for (const k in this.oba.od || {}) od[k] = Math.round(this.oba.od[k] * (zafer ? 0.6 + 0.4 * y : y * 0.5));
    this.bitti = { neden, zafer, kazan, yildiz, yikim: y, sag: s, kalan, od, gec: 0, sure: this.t }; this.olay.push({ t: 'son' });
  }
}
// Kayıttaki emirleri baştan oynatır: sunucu, oyuncunun bildirdiği sonucu bununla doğrulayabilir
// kayıttaki emirlerden o adıma gelenleri uygular, sıradaki emrin yerini döndürür
export function emirUygula(s, kayit, i) {
  while (i < kayit.length && kayit[i][0] <= s.adim) { const [, a, e, f] = kayit[i++]; if (a === 'duzen') s.duzenVer(e, f); else if (a === 'bey') s.beyAl(e); else if (a === 'byon') s.beyYon(e, f); else if (a === 'bvur') s.beyVur(); else if (a === 'guc') s.gucVer(); else if (a === 'cekil') s.cekil(); else s.emirVer(a, e); }
  return i;
}
export function tekrarOynat(oba, ordu, ek, kayit) {
  const s = new Savas(oba, ordu, ek); let i = 0;
  for (let n = 0; n < 12000 && !s.bitti; n++) { i = emirUygula(s, kayit, i); if (!s.bitti) s.tik(); s.olay.length = 0; }
  return s.bitti;
}
