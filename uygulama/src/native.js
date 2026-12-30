// Uygulama köprüsü: Apple ile giriş ve sessiz düğmesi açıkken de çalan ses. Oyundan önce yüklenir.
import { SocialLogin } from '@capgo/capacitor-social-login';
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
let hazir = null;
// Ham nonce Firebase'e, SHA-256 özeti Apple'a gider
window.__apple = async () => {
  hazir = hazir || SocialLogin.initialize({ apple: {} }); await hazir;
  const nonce = hex(crypto.getRandomValues(new Uint8Array(24))); let r;
  try { r = await SocialLogin.login({ provider: 'apple', options: { scopes: ['email'], nonce: hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce))) } }); }
  catch (e) { const h = new Error('iptal'); h.code = /cancel|1001/i.test(String(e?.message) + e?.code) ? 'iptal' : 'apple'; throw h; }
  const q = r?.result || {}; if (!q.idToken) throw Object.assign(new Error('apple'), { code: 'apple' });
  return { idToken: q.idToken, nonce, kod: q.accessToken?.token || q.authorizationCode || '' };
};
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* eski iOS */ }
