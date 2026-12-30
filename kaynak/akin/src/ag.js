// Ağ bağlantısı: giriş, sunucu çağrıları, okunabilen belgeler
import { initializeApp } from 'firebase/app'; import { getAuth, initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, revokeAccessToken, signInAnonymously, GoogleAuthProvider, OAuthProvider, linkWithCredential, linkWithPopup, signInWithCredential, signOut, connectAuthEmulator, onAuthStateChanged } from 'firebase/auth';
import { getFunctions, httpsCallable, connectFunctionsEmulator } from 'firebase/functions'; import { getFirestore, doc, getDoc, getDocs, collection, query, orderBy, limit, connectFirestoreEmulator } from 'firebase/firestore/lite';
const AYAR = { apiKey: 'AIzaSyA8TYmKmVQ8t5AY-dam715QJ2u26cryeJc', authDomain: 'otag-81d4d.firebaseapp.com', projectId: 'otag-81d4d', storageBucket: 'otag-81d4d.firebasestorage.app', messagingSenderId: '132935059798', appId: '1:132935059798:web:1419e4ff2c632d5ae76ef7' };
const SOZ = { 'auth/network-request-failed': 'İnternete ulaşılamadı.', 'auth/operation-not-allowed': 'Bu giriş yolu henüz açılmadı.', 'auth/email-already-in-use': 'Bu e-posta başka bir obaya bağlı.', 'iptal': 'Giriş penceresi kapandı.', 'auth/popup-closed-by-user': 'Giriş penceresi kapandı.', 'auth/popup-blocked': 'Tarayıcı giriş penceresini engelledi.', 'functions/unavailable': 'Sunucuya ulaşılamadı.', 'functions/internal': 'Sunucuya ulaşılamadı.', 'functions/deadline-exceeded': 'Sunucu geç cevap verdi.' };
const yerli = !!window.Capacitor?.isNativePlatform?.(); // iPhone uygulaması: Apple ile giriş
export async function bagla() {
  const deneme = location.hostname === 'localhost' && window.__emu, app = initializeApp(deneme ? { apiKey: 'x', projectId: 'demo-otag' } : AYAR), au = yerli ? initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }) : getAuth(app), fn = getFunctions(app, 'europe-west3'), db = getFirestore(app);
  if (deneme) { connectAuthEmulator(au, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFunctionsEmulator(fn, '127.0.0.1', 5001); connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  const cevir = (e) => { if (deneme) console.log('ağ', e.code, e.message); const h = new Error(SOZ[e.code] || (String(e.code).startsWith('functions/') ? e.message : 'Bağlantı kurulamadı.')); h.kod = e.code; throw h; };
  await new Promise((f) => { const k = onAuthStateChanged(au, () => { k(); f(); }); }); if (!au.currentUser) await signInAnonymously(au).catch(cevir);
  const oku = (y) => getDoc(doc(db, y)).then((d) => (d.exists() ? { id: d.id, ...d.data() } : null)).catch(cevir);
  return {
    yerli, get uid() { return au.currentUser?.uid; }, get adsiz() { return au.currentUser?.isAnonymous !== false; },
    c: (ad, d) => httpsCallable(fn, ad)(d || {}).then((r) => r.data).catch(cevir), akin: (i) => oku('akin/' + i), boy: (i) => oku('boy/' + i),
    sirala: () => getDocs(query(collection(db, 'oba'), orderBy('kupa', 'desc'), limit(30))).then((r) => r.docs.map((d) => ({ id: d.id, ...d.data() }))).catch(cevir),
    // Google hesabına bağlar. Hesap daha önce kullanılmışsa o hesaba geçer ve true döndürür.
    async google() { const g = new GoogleAuthProvider(); try { await linkWithPopup(au.currentUser, g); return false; } catch (e) { const c = GoogleAuthProvider.credentialFromError(e); if (e.code === 'auth/credential-already-in-use' && c) { await signInWithCredential(au, c).catch(cevir); return true; } return cevir(e); } },
    // Apple hesabına bağlar (yalnız uygulamada). Aynı kural: eski hesaba geçilirse true.
    async apple() { const q = await window.__apple().catch(cevir), c = new OAuthProvider('apple.com').credential({ idToken: q.idToken, rawNonce: q.nonce }); try { await linkWithCredential(au.currentUser, c); return false; } catch (e) { if (e.code !== 'auth/credential-already-in-use' && e.code !== 'auth/email-already-in-use') return cevir(e);
      // Apple jetonu bir kez kullanılır: Firebase yenisini vermediyse giriş yeniden istenir
      let c2 = OAuthProvider.credentialFromError(e); if (!c2) { const y = await window.__apple().catch(cevir); c2 = new OAuthProvider('apple.com').credential({ idToken: y.idToken, rawNonce: y.nonce }); } await signInWithCredential(au, c2).catch(cevir); return true; } },
    // Hesap silinirken Apple'daki izin de geri alınır; kullanıcı vazgeçerse silme durur
    async appleBirak() { if (!yerli || !au.currentUser?.providerData.some((p) => p.providerId === 'apple.com')) return; const q = await window.__apple().catch(cevir); if (q.kod) await revokeAccessToken(au, q.kod).catch(() => 0); },
    async cik() { await signOut(au); await signInAnonymously(au).catch(cevir); },
  };
}
