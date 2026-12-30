// Savaş alanındaki geçici yer biçimleri. Hem hesap hem görüntü buradan okur.
import { Mat as Math } from './mat.js';
export const cayZ = (c, x) => c.z + 2.6 * Math.sin(x / 10) + 1.2 * Math.sin(x / 4.3 + 1);
export const ARZ = { L: [] };
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function araziY(x, z) { let h = 0; for (const a of ARZ.L) { if (a.t === 'tepe') { const d = Math.hypot(x - a.x, z - a.z); if (d < a.r) h += 3.1 * (1 - sm(a.r * 0.32, a.r, d)); } else if (a.t === 'cay' && Math.abs(z - a.z) < 8) h -= 0.95 * (1 - sm(1.3, 3.5, Math.abs(z - cayZ(a, x)))); } return h; }
