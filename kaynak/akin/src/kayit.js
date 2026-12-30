// Kayıt: hem bu cihazda hem kullanıcının kendi hesabında tutulur
import { YENI, YAPI, ADET, KOMUTAN, OBA, YERLER, ASKER, TORE, TORE_EN, ALP_EN } from './veri.js';
const AD = 'otag-akin-1'; let ref = null, hazir = false, son = 0, bek = 0;
export const durum = { t: 'yalnızca bu cihazda' };
const say = (v, a, b, y) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : y);
export function temizle(j) { // bozuk ya da eksik kaydı onarır
  if (!j || j.v !== 1 || !Array.isArray(j.ob)) return null; const s = YENI(), n = {};
  const ob = j.ob.filter((b) => b && b.k !== 'cit' && Object.hasOwn(YAPI, b.k) && Number.isFinite(b.x) && Number.isFinite(b.z) && (n[b.k] = (n[b.k] || 0) + 1) <= ADET[b.k][4]).map((b) => ({ k: b.k, l: Math.round(say(b.l, 1, 5, 1)), x: b.x, z: b.z }));
  if (!ob.some((b) => b.k === 'otag')) return null; s.ob = ob;
  for (const k of ['o', 'y', 'a']) s[k] = say(j[k], 0, 1e6, 0); s.t = say(j.t, 0, Date.now(), Date.now()); s.cit = Math.round(say(j.cit, 1, 5, 1));
  for (const k in s.er) s.er[k] = Math.round(say(j.er?.[k], 0, ASKER[k].arac ? 2 : 120, 0)); s.kom = Object.hasOwn(KOMUTAN, j.kom) ? j.kom : 'tunga';
  for (const o of OBA) if (j.yil?.[o.id]) s.yil[o.id] = Math.round(say(j.yil[o.id], 1, 3, 1));
  for (const o of YERLER) if (j.yer?.[o.id]) s.yer[o.id] = 1; s.cag = Math.round(say(j.cag, 0, 2, 0));
  for (const k in KOMUTAN) if (j.alp?.[k]) { const q = j.alp[k]; s.alp[k] = { l: Math.round(say(q.l, 1, ALP_EN, 1)), x: Math.round(say(q.x, 0, 1e5, 0)) }; for (const e of ['kl', 'zr', 'at']) s.alp[k][e] = Math.round(say(q[e], 0, 5, 0)); }
  for (const k in TORE) if (j.tore?.[k]) s.tore[k] = Math.round(say(j.tore[k], 0, TORE_EN, 0));
  s.tp = Math.round(say(j.tp, 0, 999, Object.values(s.yil).reduce((t, v) => t + v, 0))); s.bsN = Math.round(say(j.bsN, 0, 999, 0)); s.bsT = Math.max(150, say(j.bsT, 0, 3600, 420));
  s.gl = Math.round(say(j.gl, 0, 1e9, 0));
  for (const k in s.sy) s.sy[k] = Math.round(say(j.sy?.[k], 0, 1e6, 0));
  if (j.toy) { s.toy.h = Math.round(say(j.toy.h, 0, 1e5, 0)); for (const k of ['ok', 'gur', 'at']) if (j.toy[k] !== undefined) s.toy[k] = Math.round(say(j.toy[k], 0, 3, 0)); if (j.toy.b) s.toy.b = 1; }
  s.is = Math.round(say(j.is, 0, 99, 0)); s.akin = Math.round(say(j.akin, 0, 1e6, 0)); s.ses = j.ses ? 1 : 0; s.ilk = j.ilk ? 1 : 0; return s;
}
export function yerel() { try { return temizle(JSON.parse(localStorage.getItem(AD))); } catch (e) { return null; } }
export function yaz(S, hemen) {
  const m = JSON.stringify(S); try { localStorage.setItem(AD, m); } catch (e) { /* cihaz kaydı kapalı olabilir */ }
  if (!ref || !hazir) return; const git = () => { bek = 0; son = Date.now(); ref.set({ s: JSON.stringify(S), t: Date.now() }).catch(() => { durum.t = 'hesabına yazılamadı, bu cihazda duruyor'; }); };
  if (hemen || Date.now() - son > 15000) { clearTimeout(bek); git(); } else if (!bek) bek = setTimeout(git, 15000);
}
export async function hesap() { // hesaptaki kayıt; yoksa null. Okunamadıysa hesaba hiç yazılmaz.
  const c = window.claude; if (!c?.use) return null; const [db, us] = await Promise.all([c.use('db'), c.use('user')]), id = db && us && (await us.id()); if (!id) return null;
  ref = db.doc(`data/users/${id}/akin`);
  const sn = await new Promise((f, h) => { let u, b = 0; u = ref.onSnapshot((q) => { if (q.metadata.fromCache || b) return; b = 1; f(q); setTimeout(() => u && u(), 0); }, h); });
  hazir = true; durum.t = 'hesabında saklanıyor'; if (!sn.exists) return null; try { return temizle(JSON.parse(sn.data().s)); } catch (e) { return null; }
}
