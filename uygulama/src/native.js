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
// App Store satın almaları. Alışveriş, sunucu ödülü verdikten sonra kapatılır; yarıda kalan sonraki açılışta tamamlanır.
import { NativePurchases } from '@capgo/native-purchases';
const isl = (t) => ({ id: String(t.transactionId), jws: t.jwsRepresentation, urun: t.productIdentifier }), satHata = (m, k) => Object.assign(new Error(m), { kod: k });
NativePurchases.configure?.({ autoFinishTransactions: false }).catch(() => 0);
window.__satin = {
  async urunler(id) { const r = await NativePurchases.getProducts({ productIdentifiers: id, productType: 'inapp' }); if (!r.products.length) throw satHata('Ürünler okunamadı.', 'yok'); return Object.fromEntries(r.products.map((p) => [p.identifier, p.priceString])); },
  async al(id) {
    let t; try { t = await NativePurchases.purchaseProduct({ productIdentifier: id, productType: 'inapp', quantity: 1, autoAcknowledgePurchases: false }); }
    catch (e) { const m = String(e?.message); throw /cancel/i.test(m) ? satHata('Satın alma iptal edildi.', 'iptal') : /pending/i.test(m) ? satHata('Onay bekleniyor. Onaylanınca aldıkların kendiliğinden gelir.', 'bekliyor') : satHata('App Store satın almayı tamamlayamadı.', 'sorun'); }
    if (!t?.jwsRepresentation) throw satHata('App Store cevabı okunamadı. Uygulamayı yeniden aç, aldıkların kendiliğinden gelir.', 'jws'); return isl(t);
  },
  async bekleyen() { const r = await NativePurchases.getUnfinishedTransactions(); return (r.transactions || []).filter((t) => t.jwsRepresentation).map(isl); },
  bitir: (id) => NativePurchases.finishTransaction({ transactionId: id }),
};
