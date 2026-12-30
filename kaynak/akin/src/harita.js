// Bozkır haritası: kuş bakışı çizilir, bilinmeyen yerler sisle örtülüdür
import { HEDEF, acikMi, alindi } from './veri.js';
const N = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
const G = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (N(i, j) * (1 - u) + N(i + 1, j) * u) * (1 - v) + (N(i, j + 1) * (1 - u) + N(i + 1, j + 1) * u) * v; };
const F = (x, y) => G(x, y) * 0.55 + G(x * 2.1, y * 2.1) * 0.3 + G(x * 4.3, y * 4.3) * 0.15;
export const EV = { hx: 6, hy: 86 };
export const yerH = (o) => ({ hx: 100 - o.hy, hy: 11 + 0.78 * (100 - o.hx) }); // yatay harita
let zemin = null;
function ciz(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), D = im.data;
  const yuk = (u, v) => F(u * 7 + 3, v * 9 + 1) + Math.max(0, 0.34 - Math.abs(u * 0.9 + v * 0.55 - 0.62) * 2.2) * 0.35 + Math.max(0, 0.25 - v) * 0.5;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const u = 1 - j / H, v = 1 - i / W, h = yuk(u, v), g = (yuk(u + 0.006, v + 0.004) - h) * 9, d = F(u * 30, v * 40), n = F(u * 5 + 20, v * 7 + 9); let r = 92 + n * 58, k = 116 + n * 34, b = 48 + n * 22;
    if (h > 0.66) { const t = Math.min(1, (h - 0.66) * 7); r += (150 - r) * t; k += (138 - k) * t; b += (112 - b) * t; if (h > 0.8) { const q = Math.min(1, (h - 0.8) * 9); r += (206 - r) * q; k += (208 - k) * q; b += (206 - b) * q; } }
    const kar = Math.max(0, 1 - Math.hypot((u - 0.12) * 1.1, v - 0.16) * 3.2); r += (218 - r) * kar; k += (224 - k) * kar; b += (226 - b) * kar;
    const s = 1 - g + (d - 0.5) * 0.28, o = (j * W + i) * 4; D[o] = r * s; D[o + 1] = k * s; D[o + 2] = b * s; D[o + 3] = 255;
  }
  x.putImageData(im, 0, 0); x.lineCap = 'round';
  const yol = (P, w, renk, kes) => { x.strokeStyle = renk; x.lineWidth = w; x.setLineDash(kes || []); x.beginPath(); P.map(([a, b]) => { const q = yerH({ hx: a, hy: b }); return [q.hx, q.hy]; }).forEach(([a, b], i, P) => { const X = (a / 100) * W, Y = (b / 100) * H; if (!i) x.moveTo(X, Y); else { const [p, q] = P[i - 1], X0 = (p / 100) * W, Y0 = (q / 100) * H, m = N(a, b) * 0.4 - 0.2; x.quadraticCurveTo((X0 + X) / 2 + (Y - Y0) * m, (Y0 + Y) / 2 - (X - X0) * m, X, Y); } }); x.stroke(); x.setLineDash([]); };
  const irm = [[-2, 52], [16, 50], [32, 53], [55, 50], [66, 58], [92, 57], [102, 61]]; yol(irm, H * 0.032, 'rgba(60,70,40,.5)'); yol(irm, H * 0.02, '#4f8b96');
  x.fillStyle = '#4f8b96'; x.beginPath(); x.ellipse(W * 0.85, H * 0.68, W * 0.03, H * 0.075, 0.3, 0, 7); x.fill();
  for (const o of HEDEF) { const k = o.on ? HEDEF.find((q) => q.id === o.on) : EV; yol([[k.hx, k.hy], [o.hx, o.hy]], H * 0.011, 'rgba(238,222,176,.72)', [H * 0.028, H * 0.024]); }
  for (let i = 0; i < 900; i++) { const u = N(i, 1), v = N(i, 2); if (F(u * 8 + 40, v * 10 + 7) < 0.53 || yuk(u, v) > 0.7 || HEDEF.some((o) => Math.hypot(o.hx / 100 - u, (o.hy / 100 - v) * 1.4) < 0.06)) continue; const X = (1 - v) * W, Y = (1 - u) * H, s = H * (0.013 + N(i, 3) * 0.009); x.fillStyle = 'rgba(20,30,12,.4)'; x.beginPath(); x.ellipse(X + s * 0.6, Y + s * 0.5, s, s * 0.6, 0, 0, 7); x.fill(); x.fillStyle = N(i, 4) > 0.5 ? '#3d5a2c' : '#4b6a33'; x.beginPath(); x.arc(X, Y, s, 0, 7); x.fill(); x.fillStyle = 'rgba(160,190,100,.35)'; x.beginPath(); x.arc(X - s * 0.3, Y - s * 0.35, s * 0.5, 0, 7); x.fill(); }
  return c;
}
export function haritaCiz(cv, S) {
  const W = 1120, H = 500; cv.width = W; cv.height = H; zemin ??= ciz(W, H); const x = cv.getContext('2d'); x.drawImage(zemin, 0, 0);
  const s = document.createElement('canvas'); s.width = W; s.height = H; const g = s.getContext('2d'); g.fillStyle = '#17343c'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out';
  const ac = (o, r, a) => { const p = yerH(o), X = (p.hx / 100) * W, Y = (p.hy / 100) * H, q = g.createRadialGradient(X, Y, r * 0.35, X, Y, r); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); };
  g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 0, W, H); ac(EV, H * 0.5, 1); for (const o of HEDEF) if (alindi(S, o)) ac(o, H * 0.48, 1); else if (acikMi(S, o)) ac(o, H * 0.34, 1); x.drawImage(s, 0, 0);
}
