// Otağ'ın ortak parçaları (ağaç, yapı, asker) araziyi buradan okur: ortası düz, çevresi tepelik bir yurt yeri
export * from '../../otag/src/world.js?asil';
import { araziY } from './arazi.js';
import { fbm, sm, clamp, seed, R } from '../../otag/src/world.js?asil';
export const IRMAK = (z) => -78 + 9 * Math.sin(z / 24) + 4 * Math.sin(z / 9);
export function H(x, z) {
  const d = Math.hypot(x, z), k = sm(62, 118, d), t = fbm(x / 46 + 3, z / 46 + 8, 4), h = k * (t * 26 - 5 + sm(120, 210, d) * 26 * fbm(x / 90, z / 90, 3));
  const q = Math.abs(x - IRMAK(z)), s = sm(16, 6, q);
  return h * sm(8, 34, q) * 1 - 2.6 * s + araziY(x, z);
}
export const H0 = H, yer = H, riverX = IRMAK, WATER = -0.95;
