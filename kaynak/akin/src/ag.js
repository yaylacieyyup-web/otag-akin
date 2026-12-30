// Ağ bağlantısı: giriş, sunucu çağrıları, okunabilen belgeler
import { initializeApp } from 'firebase/app'; import { getAuth, signInAnonymously, GoogleAuthProvider, linkWithPopup, signInWithCredential, signOut, connectAuthEmulator, onAuthStateChanged } from 'firebase/auth';
import { getFunctions, httpsCallable, connectFunctionsEmulator } from 'firebase/functions'; import { getFirestore, doc, getDoc, getDocs, collection, query, orderBy, limit, connectFirestoreEmulator } from 'firebase/firestore/lite';
const AYAR = { apiKey: 'AIzaSyA8TYmKmVQ8t5AY-dam715QJ2u26cryeJc', authDomain: 'otag-81d4d.firebaseapp.com', projectId: 'otag-81d4d', storageBucket: 'otag-81d4d.firebasestorage.app', messagingSenderId: '132935059798', appId: '1:132935059798:web:1419e4ff2c632d5ae76ef7' };
const SOZ = { 'auth/network-request-failed': 'İnternete ulaşılamadı.', 'auth/popup-closed-by-user': 'Giriş penceresi kapandı.', 'auth/popup-blocked': 'Tarayıcı giriş penceresini engelledi.', 'functions/unavailable': 'Sunucuya ulaşılamadı.', 'functions/internal': 'Sunucuya ulaşılamadı.', 'functions/deadline-exceeded': 'Sunucu geç cevap verdi.' };
export async function bagla() {
  const deneme = location.hostname === 'localhost' && window.__emu, app = initializeApp(deneme ? { apiKey: 'x', projectId: 'demo-otag' } : AYAR), au = getAuth(app), fn = getFunctions(app, 'europe-west3'), db = getFirestore(app);
  if (deneme) { connectAuthEmulator(au, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFunctionsEmulator(fn, '127.0.0.1', 5001); connectFirestoreEmulator(db, '127.0.0.1', 8080); }
  const cevir = (e) => { const h = new Error(SOZ[e.code] || (String(e.code).startsWith('functions/') ? e.message : 'Bağlantı kurulamadı.')); h.kod = e.code; throw h; };
  await new Promise((f) => { const k = onAuthStateChanged(au, () => { k(); f(); }); }); if (!au.currentUser) await signInAnonymously(au).catch(cevir);
  const oku = (y) => getDoc(doc(db, y)).then((d) => (d.exists() ? { id: d.id, ...d.data() } : null)).catch(cevir);
  return {
    get uid() { return au.currentUser?.uid; }, get adsiz() { return au.currentUser?.isAnonymous !== false; },
    c: (ad, d) => httpsCallable(fn, ad)(d || {}).then((r) => r.data).catch(cevir), akin: (i) => oku('akin/' + i), boy: (i) => oku('boy/' + i),
    sirala: () => getDocs(query(collection(db, 'oba'), orderBy('kupa', 'desc'), limit(30))).then((r) => r.docs.map((d) => ({ id: d.id, ...d.data() }))).catch(cevir),
    // Google hesabına bağlar. Hesap daha önce kullanılmışsa o hesaba geçer ve true döndürür.
    async google() { const g = new GoogleAuthProvider(); try { await linkWithPopup(au.currentUser, g); return false; } catch (e) { const c = GoogleAuthProvider.credentialFromError(e); if (e.code === 'auth/credential-already-in-use' && c) { await signInWithCredential(au, c).catch(cevir); return true; } return cevir(e); } },
    async cik() { await signOut(au); await signInAnonymously(au).catch(cevir); },
  };
}
