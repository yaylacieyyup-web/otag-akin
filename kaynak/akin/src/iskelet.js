// Kol ve bacağı hedefe uzatan yardımcılar (ordu hareketleri dokuya işlenirken kullanılır)
import * as T from 'three'; import { V, clamp, sm } from './dunya.js';
const A = V(), B = V(), C = V(), D = V(), P = V(), Q = new T.Quaternion(), W = new T.Quaternion();
const cevir = (b, c, yon, k) => {
  b.updateWorldMatrix(true, true); b.getWorldPosition(A); c.getWorldPosition(B).sub(A).normalize(); Q.setFromUnitVectors(B, yon); b.parent.getWorldQuaternion(W);
  const w = W.clone().invert().multiply(Q).multiply(W); b.quaternion.slerp(w.multiply(b.quaternion.clone()), k);
};
function uzuv(a, b, c, h, yon, k) {
  if (k <= 0) return; const a0 = V(), b0 = V(), c0 = V(); a.updateWorldMatrix(true, true); a.getWorldPosition(a0); b.getWorldPosition(b0); c.getWorldPosition(c0);
  const l1 = a0.distanceTo(b0), l2 = b0.distanceTo(c0); D.copy(h).sub(a0); const d = clamp(D.length(), 0.12, (l1 + l2) * 0.995); D.normalize();
  P.copy(yon).addScaledVector(D, -yon.dot(D)).normalize(); const q = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  C.copy(a0).addScaledVector(D, d); const dir = a0.clone().addScaledVector(D, q * l1).addScaledVector(P, Math.sqrt(1 - q * q) * l1), uc = C.clone();
  cevir(a, b, dir.sub(a0).normalize(), k); b.updateWorldMatrix(true, true); b.getWorldPosition(b0); cevir(b, c, uc.sub(b0).normalize(), k);
}
const otur = (u) => {
  for (const [t, y] of [['l', 1], ['r', -1]]) {
    const [a, b, c, d] = ['thigh_', 'calf_', 'foot_', 'ball_'].map((n) => u.bone(n + t));
    if (!d) return; cevir(a, b, V(y * 0.62, -0.45, 0.62).normalize(), 1); cevir(b, c, V(y * 0.06, -1, -0.22).normalize(), 1); cevir(c, d, V(y * 0.25, -0.12, 1).normalize(), 1);
  }
};
export const ISKELET = { uzuv, otur, sm, SEAT: 0.83 };
