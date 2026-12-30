// Her cihazda ve sunucuda son hanesine kadar aynı sonucu veren matematik.
// sin, cos, atan2, hypot tarayıcıdan tarayıcıya değişebilir; burada yalnız + - * / ve karekök kullanılır.
const M = globalThis.Math, PI = M.PI, IKI = PI * 2, YAR = PI / 2;
const s0 = (x) => { const q = x * x; return x * (1 + q * (-1 / 6 + q * (1 / 120 + q * (-1 / 5040 + q * (1 / 362880 + q * (-1 / 39916800 + q / 6227020800)))))); };
const sin = (x) => { x -= IKI * M.round(x / IKI); if (x > YAR) x = PI - x; else if (x < -YAR) x = -PI - x; return s0(x); };
const at0 = (x) => { let k = 0; if (x > 0.41421356237) { x = (x - 1) / (x + 1); k = PI / 4; } const q = x * x; let t = 0; for (let n = 21; n > 0; n -= 2) t = 1 / n - q * t; return k + x * t; };
const atan2 = (y, x) => { const a = M.abs(x), b = M.abs(y); if (!a && !b) return 0; let r = a > b ? at0(b / a) : YAR - at0(a / b); if (x < 0) r = PI - r; return y < 0 ? -r : r; };
export const Mat = { PI, abs: M.abs, ceil: M.ceil, floor: M.floor, round: M.round, max: M.max, min: M.min, sqrt: M.sqrt, sin, cos: (x) => sin(x + YAR), atan2, hypot: (x, y) => M.sqrt(x * x + y * y) };
export const us = (t, n) => { let r = 1; for (let i = 0; i < n; i++) r *= t; return r; }; // tam sayı kuvvet
