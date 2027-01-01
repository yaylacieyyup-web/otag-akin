import * as T from 'three';
import { yukle, scene, cam, ren, sun, orman, duman, ates, mob, E, Oba, yapiGor, suTik, golgeAyar, araziKur, havaKur, havaTik, aracYap, kayaYap, sancakDik, sancakTik, ekle, cikar, pus, cagG } from './sahne.js';
import { V, yer } from './dunya.js'; import { Ordu, Er, orduHazir, beyTur } from './ordu.js'; import { ISKELET } from './iskelet.js'; import { Unit } from '../../otag/src/unit.js'; import { ses, kulak } from '../../otag/src/ses.js';
import { YAPI, ADET, ASKER, ERLER, ARACLAR, ARAC_EN, HEP, KOMUTAN, KUSAM, kusamF, ALP_EN, alpXp, alpVar, alpS, TORE, TORE_EN, CAG, DUZEN, HAVA, ARAZI, HEDEF, hedef, acikMi, alindi, OBA, ISLER, CIT_R, YENI, yerEn, erSay, yerHesap, fiyat, obaAc, seviye, uretim, ambar, gucler, alpGuc, kendiOba, baskinci, sigar } from './veri.js';
import { haritaCiz, EV, yerH } from './harita.js'; import { cokKur } from './cok.js'; import { menuKur } from './menu.js'; import { SANCAK, dnUygula } from '../../../sunucu/src/ekonomi.js'; import { TOY, toyKur, hafta, haftaGun } from './toy.js';
import { Savas, ADIM, emirUygula } from './savas.js'; import { S as SIM, svg } from './simge.js'; import { yerel, yaz, hesap, durum } from './kayit.js';

const $ = (i) => document.getElementById(i), kis = (v, a, b) => Math.min(b, Math.max(a, v)), top = () => erSay(S);
let S = yerel(), ilkKez = !S; if (!S) S = YENI();
let oba = null, ordu = null, mod = 'oba', sv = null, hk = [], tas = null, W = 1, H = 1;
const K = { x: 0, z: 4, d: 80, hx: 0, hz: 4, hd: 80 }, U = $('ust').getContext('2d'), YOL = Object.fromEntries(HEP.map((k) => [k, new Path2D(SIM[k])]));
const kaynak = { o: 'odun', y: 'yiyecek', a: 'akçe' };

// ---------- küçük yardımcılar
let tT = 0; const soz = (m) => { $('tst').textContent = m; $('tst').classList.add('a'); clearTimeout(tT); tT = setTimeout(() => $('tst').classList.remove('a'), 2600); };
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
const dug = (y, f, c = '', kapa = false) => { const b = el('button', c, y); b.disabled = kapa; b.onclick = f; return b; };
const fiy = (c, bak = 1) => `<span class="fiy">${Object.keys(c).filter((k) => c[k]).map((k) => `<span class="${bak && S[k] < c[k] ? 'yok' : ''}" title="${kaynak[k]}">${svg(k)}${c[k]}</span>`).join('')}</span>`;
const yeter = (c) => Object.keys(c).every((k) => S[k] >= c[k]);
function ode(c) { if (!yeter(c)) { const k = Object.keys(c).find((q) => S[q] < c[q]); soz(`${Math.ceil(c[k] - S[k])} ${kaynak[k]} eksik`); ses.cal('tick', 0.5); return false; } for (const k in c) S[k] -= c[k]; return true; }
const ekleK = (c) => { for (const k in c) S[k] += c[k]; };
function pencere(bas, ic, gen) { const d = $('d'); if (gen !== 'don') vitrin(null); d.classList.toggle('don', gen === 'don'); ic = ic.filter(Boolean); const sk = ic[0]?.classList.contains('sek') ? ic.shift() : null, hr = ic[0]?.id === 'har'; $('dS').replaceChildren(...(sk ? [sk] : [])); d.classList.toggle('gen', gen === 1); d.classList.toggle('hrt', hr); d.classList.toggle('dar', !gen && !sk && ic.filter((e) => e.classList.contains('kart')).length < 2 && bas !== 'Sefer Beratı'); $('dB').textContent = bas; $('ic').replaceChildren(...ic); if (!d.open) d.showModal(); $('ic').scrollTop = 0; }
const kapat = () => $('d').open && $('d').close();
$('dK').onclick = kapat; $('d').addEventListener('click', (e) => { if (e.target === $('d') && !dkam) kapat(); }); $('d').addEventListener('close', () => { vitrin(null); if (sonuc) obayaDon(); });
let sonuc = null;

// ---------- üst köşe: kaynaklar ve sıradaki iş
let kayM = '', isM = '', tpM = -1, tyM = -1;
function yazi() {
  const m = ['o', 'y', 'a'].map((k) => Math.floor(S[k])).join(); if (m !== kayM) { kayM = m; $('kay').innerHTML = ['o', 'y', 'a'].map((k) => `<span class="${k}" title="${kaynak[k]}">${svg(k)}<b>${Math.floor(S[k])}</b></span>`).join(''); }
  const ty = toyYeni() ? 1 : 0; if (tyM !== ty) { tyM = ty; $('bAkin').querySelector('em')?.remove(); if (ty) $('bAkin').append(el('em', '', '!')); }
  if (tpM !== S.tp) { tpM = S.tp; $('bTore').querySelector('em')?.remove(); if (S.tp) $('bTore').append(el('em', '', S.tp)); }
  const i = ISLER[S.is], b = i && !!i.f(S), q = i ? S.is + (b ? '+' : '') : '-'; if (q !== isM) { isM = q; const e = $('is'); e.hidden = !i || mod !== 'oba'; e.classList.toggle('bit', b); if (i) e.innerHTML = b ? `<b>${i.y}: bitti</b><span>Armağanını al ${fiy(i.o, 0)}</span>` : `<b>${i.y}</b><span>${i.d}</span>`; }
}
$('is').onclick = () => { const i = ISLER[S.is]; if (i && i.f(S)) { ekleK(i.o); S.is++; ses.cal('good', 0.5); kaydet(1); yazi(); } };
let bekleyen = null; // hesaptan geç gelen kayıt: akın bitince geçilir, o âna dek üstüne yazılmaz
function kaydet(h) { if (bekleyen) return; S.t = Date.now(); yaz(S, h); if (h) cok.kirli(); }
function uret(sn) { const u = uretim(S), en = ambar(S); for (const k in u) if (S[k] < en) S[k] = Math.min(en, S[k] + (u[k] * sn) / 60); }

// ---------- oba ekranı
const uIcon = { bYapi: ['yapi', 'Yapılar'], bOrdu: ['yaya', 'Ordu'], bTore: ['tore', 'Töre'], bBoy: ['boy', 'Boy'], bAkin: ['akin', 'Harita'], bGorev: ['gorev', 'Görevler'], bYol: ['yol', 'Sefer'], bPazar: ['pazar', 'Pazar'], bSira: ['sira', 'Sıralama'] };
for (const i in uIcon) $(i).innerHTML = svg(uIcon[i][0]) + (uIcon[i][1] ? `<span>${uIcon[i][1]}</span>` : '');
$('bYapi').onclick = yapiListe; $('bOrdu').onclick = orduEkran; $('bAkin').onclick = haritaEkran; $('bTore').onclick = toreEkran;
const say = (k) => S.ob.filter((b) => b.k === k).length;
function yapiListe() {
  const ot = seviye(S, 'otag'), L = [];
  for (const k of ['cadir', 'talim', 'odun', 'agil', 'kule', 'tavla', 'demir', 'medrese', 'darphane']) {
    const n = say(k), en = ADET[k][ot - 1], c = fiyat(k, 1), cg = (YAPI[k].cag || 0) > S.cag, dol = n >= en || cg, son = ADET[k][4], ac = ADET[k].findIndex((q) => q > n) + 1, q = el('div', 'kart');
    q.append(el('div', 'sol', `<h3>${YAPI[k].ad}</h3><span class="dim">${n} / ${son}</span>`), el('p', 'dim', YAPI[k].d));
    const s = el('div', 'sol'); s.append(el('div', '', dol ? `<span class="dim">${n >= son ? 'Hepsi kuruldu' : cg ? `${CAG[YAPI[k].cag].ad} olunca açılır` : `Otağ ${ac}. seviyede açılır`}</span>` : fiy(c))); if (!dol) s.append(dug('Kur', () => yerlestir(k), 'ana', !yeter(c))); q.append(s); L.push(q);
  }
  pencere('Yapılar', L);
}
function etki(k, l) {
  return { otag: `Ambar ${Math.round(800 * 1.68 ** (l - 1) / 50) * 50}`, cadir: `${6 * l} asker yeri`, odun: `Dakikada ${16 * l} odun`, agil: `Dakikada ${16 * l} yiyecek`, talim: `${3 * l} nöbetçi${l > 1 ? `, ${2 * l} okçu` : ''}`, medrese: `${l} töre puanı verdi`, darphane: `Dakikada ${8 * l} akçe`, tavla: `Atlılara %${5 * (l - 1)} güç`, demir: `Bütün askerlere %${8 * l} güç`, kule: `Ok gücü ${17 + 5 * l}`, cit: `Dayanıklılık ${Math.round(620 * (1 + 0.38 * (l - 1)))}` }[k];
}
function yapiEkran(i) { // i: yapı sırası, 'cit' ise çit
  const cit = i === 'cit', b = cit ? { k: 'cit', l: S.cit } : S.ob[i], Y = YAPI[b.k], ot = seviye(S, 'otag'), son = b.l >= Y.max, kil = !son && b.k !== 'otag' && b.l >= ot, c = fiyat(b.k, b.l + 1), q = el('div', 'kart');
  q.append(el('p', '', Y.d), el('p', '', `<b>${etki(b.k, b.l)}</b>${son ? '' : ` <span class="dim">→ yükselince: ${etki(b.k, b.l + 1)}</span>`}`));
  const s = el('div', 'sol'); s.append(el('div', '', son ? '<span class="dim">En üst seviyede</span>' : kil ? '<span class="dim">Önce Bey Otağı’nı yükselt</span>' : fiy(c)));
  if (!son && !kil) s.append(dug('Yükselt', () => { if (!ode(c)) return; b.l++; S.sy.ya++; if (b.k === 'medrese') S.tp++; if (cit) { S.cit = b.l; oba.citSil(); oba.cit = S.cit; oba.duvar = oba.duvar.map((d) => d); oba.citKur(); } else { oba.yenile(i); oba.toz(b.x, 0.6, b.z, 14, Y.r * 0.5, 0.5); } ses.cal('cekic', 0.7); ses.cal('good', 0.4); kaydet(1); soz(`${Y.ad} ${b.l}. seviyede`); yazi(); kapat(); }, 'ana', !yeter(c)));
  q.append(s); pencere(`${Y.ad} · ${b.l}`, [q, b.k === 'otag' ? cagKart() : null, cit ? null : dug('Yerini değiştir', () => yerlestir(b.k, i))]); ses.cal('tick', 0.5);
}
function cagKart() {
  const n = CAG[S.cag + 1], q = el('div', 'kart'); if (!n) { q.append(el('h3', '', 'Devlet'), el('p', 'dim', 'Obandan bir devlet doğdu. Artık bozkırın en büyüğü sensin.')); return q; }
  const sart = [[`Bey Otağı ${n.ot}. seviyede`, seviye(S, 'otag') >= n.ot], [`${hedef(n.yil).ad} düştü`, !!S.yil[n.yil]]], tm = sart.every((x) => x[1]);
  q.append(el('h3', '', `${CAG[S.cag].ad} → ${n.ad}`), el('p', 'dim', n.d), el('div', 'ust', sart.map(([y, v]) => `<div>${v ? '✓' : '–'} ${y}</div>`).join(''))); const s = el('div', 'sol'); s.append(el('div', '', fiy(n.c)), dug(`${n.ad} ilan et`, () => { if (!tm || !ode(n.c)) return; S.cag++; S.tp += 2; ses.cal('boru', 1); ses.cal('win', 0.6); kapat(); obaKur(); kaydet(1); soz(`Obandan bir ${n.ad.toLocaleLowerCase('tr')} doğdu!`); }, 'ana', !tm || !yeter(n.c))); q.append(s); return q;
}
function yerlestir(k, i = -1) {
  kapat(); let x = Math.round(K.x), z = Math.round(K.z); const b = S.ob[i];
  if (b) { x = b.x; z = b.z; } else { let en = 1e9; for (let a = -24; a <= 24; a++) for (let c = -24; c <= 24; c++) if (sigar(S.ob, k, a, c)) { const d = Math.hypot(a - K.x, c - K.z); if (d < en) { en = d; x = a; z = c; } } }
  const g = b ? oba.B[i] : yapiGor({ k, l: 1 }, S.ob.length); if (!b) scene.add(g); g.position.set(x, 0.05, z); tas = { k, i, x, z, x0: x, z0: z, g };
  $('tasT').textContent = `${YAPI[k].ad}: parmağınla sürükle`; $('tas').hidden = false; $('alt').hidden = true; tasBak(); K.hx = x; K.hz = z + 4;
}
const tasBak = () => { tas.ok = sigar(S.ob, tas.k, tas.x, tas.z, tas.i); $('tasO').disabled = !tas.ok; };
function tasBit() { tas = null; $('tas').hidden = true; $('alt').hidden = false; }
$('tasV').onclick = () => { if (tas.i < 0) scene.remove(tas.g); else tas.g.position.set(tas.x0, 0, tas.z0); tasBit(); };
$('tasO').onclick = () => {
  const { k, i, x, z, g } = tas; if (!tas.ok) return;
  if (i < 0) { if (!ode(fiyat(k, 1))) return; scene.remove(g); S.ob.push({ k, l: 1, x, z }); S.sy.ya++; if (k === 'medrese') S.tp++; const j = S.ob.length - 1; oba.ekle(S.ob[j], j).userData.dog = 0; ses.cal('cekic', 0.7); } else { S.ob[i].x = x; S.ob[i].z = z; if (k === 'otag') sancakKoy(); g.position.y = 0; ses.cal('balta', 0.5); }
  oba.toz(x, 0.5, z, 14, YAPI[k].r * 0.5, 0.5); oba.boyaYenile(); tasBit(); kaydet(1); halkKur(); yazi();
};
let sekme = 'er';
function orduEkran(tut) {
  const y0 = tut === 1 ? $('ic').scrollTop : 0, L = [], n = top(), en = yerHesap(S), tl = seviye(S, 'talim'), tv = seviye(S, 'tavla'), dl = seviye(S, 'demir'), sk = el('div', 'sek');
  for (const [k, a] of [['er', 'Askerler'], ['alp', 'Alplar'], ['arac', 'Araçlar']]) { const b = dug(a, () => { sekme = k; orduEkran(); }, sekme === k ? 'sec' : ''); b.setAttribute('aria-pressed', sekme === k); sk.append(b); } L.push(sk);
  const kart = (t, kil, adet, sinir) => {
    const A = ASKER[t], q = el('div', 'kart'); q.append(el('div', 'sol', `<h3>${svg(t)} ${A.ad}</h3><span class="say">${S.er[t]}${A.arac ? ` / ${ARAC_EN}` : ''}</span>`), el('p', 'dim', A.d)); const s = el('div', 'sol'); s.append(el('div', '', kil ? `<span class="dim">${kil}</span>` : fiy(A.c)));
    if (!kil) for (const m of adet) { const c = {}; for (const k in A.c) c[k] = A.c[k] * m; s.append(dug(A.arac ? 'Yap' : '+' + m, () => { if (!ode(c)) return; S.er[t] += m; if (!A.arac) S.sy.as += m; ses.cal(A.at ? 'kisne' : A.arac ? 'cekic' : 'kalkan', 0.5); kaydet(); yazi(); diz(); orduEkran(1); }, 'ana', sinir + m > (A.arac ? ARAC_EN : en) || !yeter(c))); }
    q.append(s); L.push(q);
  };
  if (sekme === 'er') {
    L.push(el('div', 'sol', `<span class="dim">Asker yeri</span><span class="say">${n} / ${en}</span>`)); if (n >= en) L.push(el('p', 'dim', en >= yerEn(S) ? (S.cag < 2 ? `Daha büyük ordu için ${CAG[S.cag + 1].ad.toLocaleLowerCase('tr')} ol.` : 'Ordun en büyük hâlinde.') : 'Yer doldu. Çadır kur ya da yükselt.'));
    const K = { yaya: !tl && 'Er Meydanı kurunca açılır', okcu: tl < 2 && 'Er Meydanı 2. seviyede açılır', atli: !tv && 'At Tavlası kurunca açılır', atok: S.cag < 1 ? 'Beylik olunca açılır' : tv < 2 && 'At Tavlası 2. seviyede açılır', kapi: S.cag < 2 ? 'Devlet olunca açılır' : tl < 4 && 'Er Meydanı 4. seviyede açılır' }; for (const t of ERLER) kart(t, K[t], [1, 6], n);
  } else if (sekme === 'arac') { L.push(el('p', 'dim', 'Araçlar asker yeri tutmaz, akında yanında gider. Yıkılırsa yeniden yaparsın.')); kart('koc', !dl && 'Demirci kurunca açılır', [1], S.er.koc); kart('man', dl < 2 && 'Demirci 2. seviyede açılır', [1], S.er.man); }
  else for (const k in KOMUTAN) {
    const Q = KOMUTAN[k], p = alpS(S, k), var_ = alpVar(S, k), q = el('div', 'kart'), secili = S.kom === k; q.append(el('div', 'sol', `<h3>${Q.ad}</h3><span class="dim">${var_ ? `${p.l}. seviye` : ''}</span>`), el('p', '', `<b>${Q.guc}</b> <span class="dim">${Q.d}</span>`));
    if (!var_) { q.append(el('p', 'dim', `${hedef(Q.ac).ad} düşünce sana katılır.`)); L.push(q); continue; }
    if (p.l < ALP_EN) q.append(el('div', 'cub', `<b style="width:${(p.x / alpXp(p.l)) * 100}%"></b>`));
    if (secili) for (const e in KUSAM) { const l = p[e], c = kusamF(l), s = el('div', 'sol'); s.append(el('div', '', `<b>${KUSAM[e].ad} ${l}/5</b> <span class="dim">${KUSAM[e].d}</span><br>${l < 5 ? fiy(c) : ''}`)); if (l < 5) s.append(dug('Yükselt', () => { if (!ode(c)) return; const m = { ...alpS(S, k) }; m[e]++; S.alp[k] = m; ses.cal('cekic', 0.6); kaydet(); yazi(); orduEkran(1); }, 'ana', !yeter(c))); q.append(s); }
    q.append(secili ? el('p', '', '<b>★ Orduna önderlik ediyor</b>') : dug('Önder yap', () => { S.kom = k; ses.cal('kilic', 0.4); kaydet(); diz(); orduEkran(1); })); L.push(q);
  }
  pencere('Ordu', L); $('ic').scrollTop = y0;
}
function toreEkran(tut) {
  const y = tut === 1 ? $('ic').scrollTop : 0, L = [el('div', 'sol', `<span class="dim">Yıldız, yeni yer ve medrese töre puanı getirir.</span><span class="say">${S.tp}</span>`)];
  for (const k in TORE) { const T = TORE[k], l = S.tore[k] || 0, q = el('div', 'kart'), s = el('div', 'sol'); s.append(el('div', '', `<h3>${T.ad}</h3><span class="dim">${T.d}</span>`)); if (l < TORE_EN) s.append(dug('Öğren', () => { if (S.tp < 1) return; S.tp--; S.tore[k] = l + 1; ses.cal('good', 0.5); kaydet(1); yazi(); toreEkran(1); }, 'ana', S.tp < 1)); q.append(s, el('div', 'bas5', Array.from({ length: TORE_EN }, (_, i) => `<i class="${i < l ? 'd' : ''}"></i>`).join(''))); L.push(q); }
  pencere('Töre', L); $('ic').scrollTop = y;
}
const yildiz = (n) => `<span class="yld" role="img" aria-label="${n} yıldız">${'★'.repeat(n)}<s>${'★'.repeat(3 - n)}</s></span>`;
function haritaEkran() {
  const h = el('div'), c = el('canvas'); h.id = 'har'; c.setAttribute('aria-hidden', 'true'); h.append(c); haritaCiz(c, S);
  const nok = (o, ic, ad, f, cl, alt = '', kap = false) => { const b = dug(`<i>${svg(ic)}</i><span>${ad}</span>${alt}`, f, cl, kap); const p = yerH(o); b.style.left = p.hx + '%'; b.style.top = p.hy + '%'; h.append(b); };
  nok(EV, 'ev', 'Oban', evKart, 'biz');
  for (const o of HEDEF) { const ac = acikMi(S, o), al = alindi(S, o), oba_ = OBA.includes(o); if (!ac) { nok(o, 'kilit', '?', null, 'kap', '', true); continue; } nok(o, al && !oba_ ? 'tamam' : oba_ ? 'akin' : 'yer', o.ad, () => hedefKart(o), oba_ ? '' : al ? 'biz' : 'yer', oba_ ? yildiz(S.yil[o.id] || 0) : ''); }
  pencere('Bozkır', [cok.sekme('bozkir'), h, toyAc() ? dug(toyYeni() ? 'Toy kuruldu, yarışmaya git' : 'Toya git', toyEkran, toyYeni() ? 'ana' : '') : null], 1);
}
// ---------- gerçek oyuncular
const cok = cokKur({ get S() { return S; }, sSet(q) { if (sv || toy) { bekleyen = q; return; } S = q; kapat(); if (tas) $('tasV').click(); obaKur(); yazi(); }, sNew: YENI, kaydet, yazi, pencere, kapat, el, dug, fiy, yildiz, soz, ses, svg, savasBas, haritaEkran, top, diz, bos: () => mod === 'oba' && !tas, sonucSil() { sonuc = null; }, sonucVar() { sonuc = { uzak: 1 }; }, obayaDon: () => obayaDon(), ayarEkran: () => ayarEkran(), rozet: () => menu?.rozet(), sira: () => menu.sira() });
let menu = null, sncK = 'ak'; const sancakKoy = () => { const o = S.ob.find((b) => b.k === 'otag'); sancakDik(mod === 'oba' ? SANCAK[sncK] : null, SIM[SANCAK[sncK].s], o.x + 5.6, o.z + 3.4); };
menu = menuKur({ get S() { return S; }, el, dug, svg, pencere, kapat, soz, ses, cok, yildiz, kaydet, yazi, diz, ayarEkran: () => ayarEkran(), bos: () => mod === 'oba' && !tas, vitrin, sancak(k) { if (!SANCAK[k] || k === sncK) return; sncK = k; if (oba && mod === 'oba') sancakKoy(); } });
// ---------- haftalık toy
let toy = null; const toyAc = () => !!S.yil.cakal, toyYeni = () => { const h = hafta(); if (S.toy.h !== h) S.toy = { h }; return toyAc() && Object.keys(TOY).some((k) => S.toy[k] === undefined); };
function toyEkran() {
  toyYeni(); const L = [el('p', 'dim', `Her hafta yeni bir toy kurulur. Bu toy ${haftaGun()} gün daha sürer. Aldığın her yeni yıldız akçe kazandırır, dokuz yıldız iki töre puanı getirir. İstediğin kadar deneyebilirsin.`)];
  for (const k in TOY) { const q = el('div', 'kart'); q.append(el('div', 'sol', `<h3>${TOY[k].ad}</h3>${yildiz(S.toy[k] || 0)}`), el('p', 'dim', TOY[k].d), dug(S.toy[k] === undefined ? 'Yarış' : 'Yeniden dene', () => { kapat(); toyBas(k); }, 'ana')); L.push(q); } L.push(harDon()); pencere('Toy', L);
}
function toyBas(k) {
  mod = 'toy'; sancakDik(null); halkSil(); aracSil(); $('alt').hidden = $('is').hidden = $('kay').hidden = $('bas').hidden = true; $('toy').hidden = $('toyC').hidden = false; P.clear(); bas = null; ordu.bk0 = null;
  toy = toyKur(k, { ordu, cam, el: $('toy'), ses, soz, bitir: (t, y, m) => { const od = 40 * seviye(S, 'otag'), e = S.toy[t] || 0, f = Math.max(0, y - e), L = [el('div', 'kart')]; S.toy[t] = Math.max(e, y); S.sy.ta++; ekleK({ a: f * od }); let ek_ = ''; if (!S.toy.b && Object.keys(TOY).every((q) => S.toy[q] === 3)) { S.toy.b = 1; S.tp += 2; ek_ = 'Toyun şampiyonu oldun, iki töre puanı kazandın!'; } kaydet(1);
    L[0].append(el('div', 'sol', `<span>${m}</span>${yildiz(y)}`)); if (f) L[0].append(el('p', '', `Armağan: ${fiy({ a: f * od }, 0)}`)); if (ek_) L[0].append(el('p', '', `<b>${ek_}</b>`)); L.push(dug('Yeniden dene', () => { tekrarT = t; kapat(); }), dug('Obaya dön', kapat, 'ana')); sonuc = { toy: 1 }; pencere(TOY[t].ad, L); } });
  soz(TOY[k].d.split('.')[0] + '.');
}
let tekrarT = ''; const toySil = () => { if (!toy) return; toy.sil(); toy = null; $('toy').hidden = $('toyC').hidden = true; cam.fov = W < H ? 46 : 36; cam.updateProjectionMatrix(); };
$('toyC').onclick = () => { toySil(); obaKur(); };
const harDon = () => dug('Haritaya dön', haritaEkran);
function evKart() { const u = uretim(S), q = el('div', 'kart'), n = top(); q.append(el('p', '', `Dakikada ${u.o} odun, ${u.y} yiyecek, ${u.a} akçe üretiyorsun. Ambarın her birinden ${ambar(S)} alır.`)); const k = el('div', 'kart'); k.append(el('h3', '', 'Savunmanı dene'), el('p', 'dim', 'Kendi ordunla kendi obana saldır. Asker kaybın olmaz, ganimet de yoktur.'), dug('Kendi obana saldır', () => { kapat(); savasBas(kendiOba(S), {}, { deneme: 1 }); }, '', !n)); pencere(CAG[S.cag].ad, [q, k, harDon()]); }
function hedefKart(o) {
  const od = ganimet(o), al = alindi(S, o), n = top(), oba_ = OBA.includes(o), q = el('div', 'kart oba'), k = el('div'), hv = HAVA[o.hv || 'acik'], ar = (o.ar || []).map((a) => ARAZI[a[0]]);
  k.append(el('div', 'sol', `<span class="dim">${o.yer}</span>${oba_ ? yildiz(S.yil[o.id] || 0) : ''}`), el('p', '', o.d)); if (o.gd) k.append(el('p', '', `<b>Alınca:</b> ${o.gd}`)); if (o.hv || ar.length) k.append(el('p', 'dim', [o.hv ? `${hv.ad}: ${hv.d.toLocaleLowerCase('tr')}.` : '', ...ar.map((a) => `${a.ad}: ${a.d}.`)].join(' ')));
  const alp = Object.values(KOMUTAN).find((x) => x.ac === o.id); if (alp && !al) k.append(el('p', '', `<b>${alp.ad}</b> bu akından sonra sana katılır.`));
  q.append(el('img')); q.firstChild.src = `assets/oba_${o.id}.jpg`; q.firstChild.alt = ''; q.append(k); if (al && !oba_) k.append(el('p', '', '✓ Burası artık senin.')); else k.append(el('div', '', fiy(od, 0)), dug(n ? 'Akına çık' : 'Askerin yok', () => { kapat(); savasBas(obaAc(o), od); }, 'ana', !n)); pencere(o.ad, [q, harDon()]);
}
const ganimet = (o) => { const k = S.yil[o.id] ? 0.6 : 1, r = {}; for (const q in o.od) r[q] = Math.round(o.od[q] * k); return r; };
let silOnay = 0;
function ayarEkran() {
  const q = el('div', 'kart'); q.append(el('p', '', cok.b ? 'Oban sunucuda saklanıyor.' : `Oban ${durum.t}.`), cok.ayar());
  pencere('Ayarlar', [dug(S.ses ? 'Sesi kapat' : 'Sesi aç', () => { S.ses = S.ses ? 0 : 1; sesAyar(); kaydet(); ayarEkran(); }), ...(S.ses ? [dug(S.mk ? 'Müziği aç' : 'Müziği kapat', () => { S.mk = S.mk ? 0 : 1; sesAyar(); kaydet(); ayarEkran(); })] : []), q, dug(silOnay ? 'Eminim, obamı sil ve baştan başla' : 'Baştan başla', () => { if (!silOnay) { silOnay = 1; ayarEkran(); return; } silOnay = 0; const { gl, sy } = S; S = YENI(); S.gl = gl; S.sy = sy; kapat(); obaKur(); kaydet(1); }, silOnay ? 'teh' : '')]); 
}
$('d').addEventListener('close', () => { silOnay = 0; });
const sesAyar = () => ses.duzey(S.ses && !S.mk ? 0.42 : 0, S.ses ? 0.5 : 0);

// ---------- obada yaşayanlar ve kapıda bekleyen ordu
const TIP = [{ yaya: 'tMiz', okcu: 'tOk', atli: 'tAt', atok: 'tAto', kapi: 'tKapi' }, { yaya: 'rMiz', okcu: 'rOk', atli: 'rAt', atok: 'rAto', kapi: 'rKap' }, { yaya: 'bPiy', okcu: 'bOk', atli: 'bAt', atok: 'bAto', kapi: 'bKil' }];
let arac = []; // kuşatma araçlarının görüntüsü
const aracSil = () => { for (const a of arac) cikar(a.g); arac = []; };
function diz() {
  if (mod !== 'oba') return; ordu.L = []; ordu.kac = []; ordu.ok = []; aracSil(); let z = 34;
  for (const t of ERLER) { let n = S.er[t]; const at = ASKER[t].at, ara = at ? 2.5 : 1.5, sr = at ? 8 : 12; while (n > 0) { const m = Math.min(sr, n); for (let i = 0; i < m; i++) { const u = new Er(ordu, TIP[0][t], (i - (m - 1) / 2) * ara, z, 0); u.g = null; ordu.L.push(u); } n -= m; z += at ? 3 : 1.7; } if (S.er[t]) z += 1; }
  beyZ = z + 1.2; if (top()) { const u = new Er(ordu, beyTur(KOMUTAN[S.kom].tip, cok.dn()), 0, z + 1.2, 0); u.g = null; ordu.L.push(u); }
  let i = 0; for (const t of ARACLAR) for (let j = 0; j < S.er[t]; j++) { const g = aracYap(t); g.position.set(13 + (i % 2) * 5, 0, 36 + (i >> 1) * 6); ekle(g); arac.push({ g }); i++; }
}
function halkSil() { for (const h of hk) { h.u.o.traverse((m) => m.skeleton?.dispose()); h.u.kill(); } hk = []; }
function bosYer(x, z, r) { for (let i = 0; i < 30; i++) { const a = Math.random() * 6.283, q = Math.random() * r, p = { x: x + Math.sin(a) * q, z: z + Math.cos(a) * q }; if (Math.hypot(p.x, p.z) < CIT_R - 2 && S.ob.every((b) => Math.hypot(b.x - p.x, b.z - p.z) > YAPI[b.k].r + 0.6)) return p; } return null; }
function halkKur() {
  halkSil(); const L = ['koylu', 'kadin', 'koylu2', 'kadin', 'koylu', 'kopek'].slice(0, mob ? 5 : 6), ag = S.ob.find((b) => b.k === 'agil');
  for (const k of L) { const p = bosYer(0, 4, 18); if (p) hk.push({ u: new Unit(E, k, p.x, p.z, k === 'kopek' ? { an: 1 } : {}), an: k === 'kopek', ev: null, b: Math.random() * 4, v: k === 'kopek' ? 1.8 : 1.25 }); }
  if (ag) for (let i = 0; i < 4; i++) { const p = bosYer(ag.x, ag.z, 9); if (p) hk.push({ u: new Unit(E, 'koyun', p.x, p.z, { an: 1 }), an: 1, ev: ag, b: Math.random() * 6, v: 0.6 }); }
}
function halkTik(dt) {
  for (const h of hk) {
    const p = h.u.o.position; if (h.h) { const dx = h.h.x - p.x, dz = h.h.z - p.z, d = Math.hypot(dx, dz); h.s += dt; let ox = dx / d, oz = dz / d;
      for (const b of S.ob) { const bx = p.x - b.x, bz = p.z - b.z, q = Math.hypot(bx, bz) || 0.1, r = YAPI[b.k].r + 0.5; if (q < r + 0.8) { const s = ox * bz - oz * bx > 0 ? 1 : -1, w = kis((r + 0.8 - q) / 0.8, 0, 1); ox += (bx / q) * w * 1.1 + (bz / q) * s * w; oz += (bz / q) * w * 1.1 - (bx / q) * s * w; } }
      const n = Math.hypot(ox, oz) || 1; if (d < 0.4 || h.s > 25) { h.h = null; h.b = 2 + Math.random() * 7; h.u.play('idle'); } else { p.x += (ox / n) * h.v * dt; p.z += (oz / n) * h.v * dt; h.u.face(p.x + ox, p.z + oz, dt, 6); } }
    else if ((h.b -= dt) <= 0) { h.h = h.ev ? bosYer(h.ev.x, h.ev.z, 9) : bosYer(0, 2, 22); h.s = 0; if (h.h) h.u.play('walk'); else h.b = 2; }
    h.u.tick(dt);
  }
}
function obaKur() {
  if (bekleyen) { S = bekleyen; bekleyen = null; ilkKez = false; donus(); soz('Oban hesabından geri geldi'); }
  mod = 'oba'; sv = null; sonuc = null; oba?.sil(); kayalar.forEach((k) => cikar(k.m)); kayalar = []; araziKur([]); havaKur('acik'); cagG.v = S.cag; oba = new Oba(S.ob, S.cit); sancakKoy(); halkKur(); diz(); $('alt').hidden = $('kay').hidden = false; $('sav').hidden = $('dz').hidden = true; isM = ''; yazi(); K.x = K.hx = 0; K.z = K.hz = 6; K.hd = obaUz(); K.d = K.hd * 1.12;
}
const obaUz = () => (W < H ? kis(62 / (2 * Math.tan((cam.fov * Math.PI) / 360) * (W / H)), 66, 94) : 74);

// ---------- akın
let sec = new Set(), birik = 0, secM = '', ip = 0;
function savasBas(o, od, { deneme = 0, bask = null, uzak = null } = {}) {
  mod = 'akin'; sonuc = null; sancakDik(null); halkSil(); aracSil(); oba.sil(); $('bas').hidden = true; const hv = uzak ? uzak.sp.ek.hv : bask ? (Math.random() < 0.5 ? 'acik' : ['yagmur', 'sis'][(Math.random() * 2) | 0]) : o.hv || 'acik'; araziKur(o.ar || []); havaKur(hv); cagG.v = uzak ? o.cagi || 0 : bask || deneme ? S.cag : 0;
  o.od = od; oba = new Oba(o.y, o.cit, o.rum); sec.clear(); birik = 0; secM = '';
  sv = uzak ? new Savas(o, uzak.sp.ordu, uzak.sp.ek) : new Savas(o, bask ? bask.er : { ...S.er }, { carp: gucler(S), kom: S.kom, komG: dnUygula(alpGuc(S), cok.dn()), dn: cok.dn(), hv, savun: bask ? 1 : 0, rakip: bask?.guc, arka: bask?.arka, sure: bask ? 180 : 210, tohum: (Math.random() * 2e9) | 0 }); sv.dn = uzak ? uzak.sp.ek.dn : cok.dn(); sv.deneme = deneme; sv.bask = bask; sv.uzak = uzak; sv.izle = uzak?.kayit || null; izI = 0;
  ordu.L = []; ordu.kac = []; ordu.ok = []; ucan.length = 0; kes = kesT = 0;
  for (const u of sv.er) {
    if (u.K.arac) { const g = aracYap(u.t); g.position.set(u.x, yer(u.x, u.z), u.z); g.rotation.y = u.yaw; ekle(g); u.e = { arac: 1, t: u.t, g, o: { position: g.position }, kol: g.userData.kol, at: 9, yap() { this.at = 0; } }; arac.push(u.e); continue; }
    const bz = u.taraf === sv.oy, e = new Er(ordu, u.kom ? beyTur(KOMUTAN[u.kom].tip, sv.dn) : TIP[bz ? 0 : (bask ? bask.rum : o.rum) ? 2 : 1][u.t], u.x, u.z, u.yaw); e.g = null; e.hp = 1; u.e = e; ordu.L.push(e);
  }
  $('alt').hidden = $('is').hidden = $('kay').hidden = true; $('sav').hidden = false; $('bol').hidden = !!sv.izle; $('cekil').textContent = sv.izle ? 'İzlemeyi bitir' : bask ? 'Haraç ver' : 'Vazgeç'; ip = bask ? 2 : 0; kartlar();
  if (sv.izle) ipYaz(uzak.yazi); else if (bask) { ipYaz(`${bask.ad} geliyor! Bölüklerini sürükleyip karşılarına koy.${bask.arka ? ' Arkadan da gelen var!' : ''}`); setTimeout(() => sv?.bask === bask && ipYaz(''), 9000); } else ipYaz(S.akin < 2 ? 'Bir bölüğe bas, parmağını hedefe sürükle ve bırak.' : hv !== 'acik' ? `${HAVA[hv].ad}: ${HAVA[hv].d.toLocaleLowerCase('tr')}.` : S.er.man ? 'Mancınığı sürükle, kayanın düşeceği yere bırak.' : '');
  K.x = K.hx = 0; if (bask) { K.z = 60; K.hz = W < H ? 34 : 30; } else { K.z = 14; K.hz = W < H ? 37 : 46; } K.d = 130; K.hd = W < H ? 92 : 70; ses.cal('boru', 0.7);
}
let izI = 0; const ipYaz = (m) => { $('ip').textContent = m || ''; $('ip').hidden = !m; };
const bizim = () => sv.boluk.filter((b) => b.taraf === sv.oy && !b.nob), canli = (b) => b.L.reduce((t, u) => t + (u.hp > 0), 0);
function kartlar() { // bölük düğmeleri
  const g = el('div'), a = el('div'); $('bol').replaceChildren(g, a);
  for (const b of bizim()) { const q = dug(`${svg(b.t)}<span></span><i><b></b></i>`, () => { if (!canli(b)) return; if (sec.has(b.i)) sec.delete(b.i); else sec.add(b.i); ses.cal('tick', 0.5); }, ''); q.dataset.b = b.i; g.append(q); }
  if (bizim().length > 1) a.append(dug(`${svg('hepsi')}<span>Hepsi</span>`, () => { const L = bizim().filter(canli); if (L.every((b) => sec.has(b.i))) sec.clear(); else L.forEach((b) => sec.add(b.i)); ses.cal('tick', 0.5); }));
  a.append(dug(`${svg('duzen')}<span>Düzen</span>`, () => { const z = $('dz'); z.hidden = !z.hidden; if (!z.hidden) duzenYaz(); ses.cal('tick', 0.5); }));
  if (sv.komEr) a.append(dug(`${svg('bey')}<span>Bey ol</span>`, () => inis(1)));
  a.append(dug(`${svg('hucum')}<span>Hücum</span>`, () => { const L = sec.size ? [...sec] : bizim().map((b) => b.i); L.forEach((i) => sv.emirVer(i, { tip: 'hucum' })); ses.cal('nara', 0.6); }, 'huc'));
  const q = dug(`<u></u>${svg('guc')}<span>${KOMUTAN[sv.kom].ks}</span>`, () => { if (!sv.gucVer()) soz(sv.komEr?.hp > 0 ? 'Güç henüz dolmadı' : `${KOMUTAN[sv.kom || S.kom].ad} yaralandı`); }, 'guc'); q.id = 'guc'; q.children[2].textContent = KOMUTAN[sv.kom].ks; q.setAttribute('aria-label', KOMUTAN[sv.kom || S.kom].guc); a.append(q);
}
function duzenYaz() {
  const L = bizim().filter((b) => canli(b) && !ASKER[b.t].arac && (!sec.size || sec.has(b.i))), z = $('dz'); z.replaceChildren();
  for (const k in DUZEN) { const s = L.length && L.every((b) => b.dz === k); z.append(dug(`${svg(k)}${DUZEN[k].ad}<span>${DUZEN[k].d}</span>`, () => { L.forEach((b) => sv.duzenVer(b.i, k)); ses.cal('kalkan', 0.7); soz(`${sec.size ? 'Seçili bölükler' : 'Bütün ordu'}: ${DUZEN[k].ad}`); z.hidden = true; }, s ? 'sec' : '')); }
}
function kartYaz() {
  const m = [...sec].join() + bizim().map((b) => b.dz[1] + b.dz[2]).join('') + '|' + bizim().map((b) => canli(b)).join() + '|' + Math.ceil(sv.gucB * 2) + '|' + Math.floor(sv.t) + '|' + Math.round(sv.yikim() * 100) + '|' + (sv.oy ? sv.boluk.reduce((t, b) => t + (b.taraf ? 0 : canli(b)), 0) : ''); if (m === secM) return; secM = m;
  for (const q of $('bol').querySelectorAll('[data-b]')) { const b = sv.boluk[q.dataset.b], n = canli(b); if (!n) sec.delete(b.i); q.classList.toggle('sec', sec.has(b.i)); q.classList.toggle('olu', !n); q.setAttribute('aria-pressed', sec.has(b.i)); q.setAttribute('aria-label', ASKER[b.t].arac ? ASKER[b.t].ad : `${ASKER[b.t].ad} bölüğü, ${n} asker, ${DUZEN[b.dz].ad} düzeni`); q.children[1].textContent = n; q.querySelector('i b').style.width = (b.L.reduce((t, u) => t + u.hp, 0) / b.L.reduce((t, u) => t + u.mx, 0)) * 100 + '%'; }
  $('guc').querySelector('u').style.transform = `scaleY(${sv.komEr?.hp > 0 ? Math.max(0, sv.gucB) / KOMUTAN[sv.kom || S.kom].bekle : 1})`;
  const k = Math.max(0, Math.ceil(sv.sure - sv.t)); $('sur').innerHTML = `<b>${(k / 60) | 0}:${String(k % 60).padStart(2, '0')}</b><br>${sv.oy ? `Düşman ${sv.boluk.reduce((t, b) => t + (b.taraf ? 0 : canli(b)), 0)}` : `Yıkım %${Math.round(sv.yikim() * 100)}`}`;
  if (sv.basladi && ip < 1 && !sv.izle) { ip = 1; $('cekil').textContent = 'Geri çekil'; if (S.akin < 2 && !S.yil.boztepe) { ipYaz('Çiti yar, sonra otağı düşür. Çite, yapıya ya da düşmana basarak emir ver.'); setTimeout(() => { if (ip === 1) ipYaz(''); }, 9000); } else ipYaz(''); }
}
$('cekil').onclick = () => { if (!sv || sonuc) return; if (!sv.basladi || sv.izle) { obaKur(); return; } sv.cekil(); };
const SVN = { zafer: 'Zafer', cekil: 'Geri çekildin', kirildi: 'Ordun dağıldı', sure: 'Gün battı' };
function alpTecrube(x) { const p = { ...alpS(S, S.kom) }; let yk = 0; if (p.l < ALP_EN) { p.x += x; while (p.l < ALP_EN && p.x >= alpXp(p.l)) { p.x -= alpXp(p.l); p.l++; yk = 1; } if (p.l >= ALP_EN) p.x = 0; } S.alp[S.kom] = p; return yk ? `${KOMUTAN[S.kom].ad} ${p.l}. seviyeye çıktı!` : `${KOMUTAN[S.kom].ad} tecrübe kazandı.`; }
function savasSonu() {
  if (ins) inis(0); if (sv.uzak) { sonuc = sv.bitti; cok.sonu(sv); return; }
  const b = sv.bitti, d = sv.deneme, bk = sv.bask, id = sv.oba.id, once = { ...S.er }, kay = {}, yeni = []; let kt = 0, od = b.od; for (const t of HEP) { kay[t] = Math.max(0, once[t] - b.sag[t]); kt += kay[t]; }
  if (!d) {
    if (bk) for (const t of ARACLAR) { b.sag[t] = once[t]; kt -= kay[t]; kay[t] = 0; } S.er = { ...S.er, ...b.sag }; const sira = HEDEF.findIndex((o) => o.id === id);
    if (bk) { if (b.kazan) { od = bk.od; ekleK(od); S.bsN++; S.sy.bs++; if (S.bsN % 2 === 0) { S.tp++; yeni.push('Bir töre puanı kazandın.'); } } else { od = {}; for (const k of ['o', 'y', 'a']) { od[k] = -Math.round(S[k] * 0.12); S[k] += od[k]; } } S.bsT = 480 + Math.random() * 420; yeni.push(alpTecrube(b.kazan ? 60 : 15)); }
    else {
      ekleK(b.od); S.akin++; const o = hedef(id); if (b.zafer) { S.sy.ak++; if (OBA.includes(o)) { const y0 = S.yil[id] || 0, f = Math.max(0, b.yildiz - y0); if (f) { S.tp += f; yeni.push(`${f} töre puanı kazandın.`); } if (!y0) { const alp = Object.values(KOMUTAN).find((x) => x.ac === id); if (alp) yeni.push(`${alp.ad} sana katıldı! Ordu ekranında Alplar’a bak.`); } S.yil[id] = Math.max(y0, b.yildiz); } else if (!S.yer[id]) { S.yer[id] = 1; const p = id === 'oren' ? 3 : 1; S.tp += p; yeni.push(`${o.ad} artık senin. ${id === 'oren' ? '' : o.gd + '. '}${p} töre puanı kazandın.`); } }
      yeni.push(alpTecrube(b.zafer ? 40 + 14 * Math.max(0, OBA.findIndex((x) => x.id === id)) + 4 * sira : 12));
    }
    kaydet(1);
  }
  const q = el('div', 'kart'), L = [q], yld = !bk && (d || OBA.some((o) => o.id === id)); q.append(el('div', 'sol', `<span>${bk ? bk.ad : sv.oba.ad}</span>${yld ? yildiz(b.yildiz) : ''}`)); if (!bk) q.append(el('p', '', `Yıkım %${Math.round(b.yikim * 100)}`));
  if (b.zafer && yld) q.append(el('div', 'ust dim', `<div>✓ Otağ düştü</div><div>${b.yikim >= 0.6 ? '✓' : '–'} Yıkım %60’ı geçti</div><div>${b.kalan >= sv.n0 / 2 ? '✓' : '–'} Ordunun en az yarısı sağ</div>`));
  if (Object.values(od).some((v) => v)) q.append(el('p', '', bk && !b.kazan ? `Götürdükleri: ${fiy(Object.fromEntries(Object.entries(od).map(([k, v]) => [k, -v])), 0)}` : `Ganimet: ${fiy(od, 0)}`));
  q.append(el('p', '', kt ? `${d ? 'Deneme kaybı' : 'Kayıp'}: ${HEP.filter((t) => kay[t]).map((t) => `${kay[t]} ${ASKER[t].cok}`).join(', ')}` : 'Hiç kaybın yok.')); for (const y of yeni) q.append(el('p', '', `<b>${y}</b>`));
  if (!b.kazan && !d) q.append(el('p', 'dim', bk ? 'Yapıların onarıldı. Çiti yükselt, kule ekle, sonra yine karşıla.' : b.neden === 'kirildi' ? 'Bütün bölükleri çitin aynı yerine yığ, okçuları mızraklıların arkasında tut.' : 'Kuleleri önce yık, sonra otağa yönel.'));
  sonuc = b; L.push(dug('Obaya dön', kapat, 'ana')); pencere(bk ? (b.kazan ? 'Obanı korudun' : b.neden === 'cekil' ? 'Haraç verdin' : 'Otağın düştü') : d ? (b.zafer ? 'Oban düştü' : 'Oban dayandı') : SVN[b.neden], L); ses.cal((b.kazan ? 1 : 0) ^ (d ? 1 : 0) ? 'win' : 'lose', 0.6);
}
// ---------- obaya gelen baskın: yalnız oynarken, önceden haber vererek gelir
let bsk = null, bsS = 0;
function baskinTik(dt) {
  if (bsk) { bsS -= dt; $('bas').textContent = `Gözcü: ${bsk.ad} geliyor · ${Math.max(0, Math.ceil(bsS))} sn`; if (bsS <= 0 && !$('d').open && !tas) baskinKart(); return; }
  if (!S.yil.cakal || S.akin < 2 || top() < 8) return; if ((S.bsT -= dt) > 0) return; bsk = baskinci(S, Math.random); bsS = 90; $('bas').hidden = false; ses.cal('boru', 0.8);
}
$('bas').onclick = () => bsk && baskinKart();
function baskinKart() {
  const b = bsk, n = ERLER.reduce((t, k) => t + (b.er[k] || 0), 0), har = {}; for (const k of ['o', 'y', 'a']) har[k] = Math.round(S[k] * 0.12); const q = el('div', 'kart');
  q.append(el('p', '', `${n} atlı ve yaya${b.er.koc ? ', yanlarında koçbaşı' : ''}${b.er.man ? ' ve mancınık' : ''} ile yaklaşıyorlar.`), el('p', 'dim', 'Ordunu obanın içine alıp savunursun. Kuleler ve nöbetçiler yanında savaşır. Yıkılan yapılar sonra kendiliğinden onarılır.'), el('p', '', `Kazanırsan: ${fiy(b.od, 0)}`), dug('Savunmaya geç', () => { bsk = null; kapat(); savasBas(kendiOba(S, S.er), {}, { bask: b }); }, 'ana', top() < 1), dug(`Haraç ver ${fiy(har, 0)}`, () => { bsk = null; for (const k in har) S[k] -= har[k]; S.bsT = 480 + Math.random() * 420; $('bas').hidden = true; kapat(); kaydet(1); yazi(); })); pencere(b.ad, [q]);
}
function obayaDon() { const t = tekrarT; tekrarT = ''; toySil(); sonuc = null; if (t) { toyBas(t); return; } obaKur(); kaydet(1); $('bas').hidden = !bsk; }

// savaş hesabından gelen olaylar: ses, toz, hareket
const HAR = { yaya: 'sap', okcu: 'cek', atli: 'ra', atok: 'rc', kapi: 'atk' }; let kayalar = [];
function olaylar() {
  for (const o of sv.olay) {
    if ((o.t === 'yara' || o.t === 'ol') && (o.u.kom || o.k?.kom)) darbe(o);
    if (o.t === 'salla') { const e = o.u.e; const h = o.u.kom && KOMUTAN[o.u.kom].t === 'yaya' ? 'atk' : HAR[o.u.t]; e.yap(h === 'atk' ? h + ((Math.random() * 3) | 0) : h, o.u.t === 'okcu' ? 1.25 : 1); }
    else if (o.t === 'tas') { const m = kayaYap(); m.scale.setScalar(0.62); ekle(m); kayalar.push({ m, a: V(o.u.x, 4.6, o.u.z), b: V(o.x, 0.4, o.z), t: 0, s: o.s }); ses.cal('savur', 1, 0.6, o.u); }
    else if (o.t === 'carp') { oba.toz(o.x, 0.4, o.z, 16, 1.7, 0.42); ses.cal('hit', 1, 0.5, o); ses.cal('balta', 0.8, 0.5, o); sars = Math.max(sars, 0.35); }
    else if (o.t === 'yagmur') { ordu.yagmur(9, o.x, o.z, 26, 6, 0, 34, Math.PI); ses.cal('ok', 0.9, 0.8); }
    else if (o.t === 'ok') { const a = o.kule ? V(o.kule.x, 5.4, o.kule.z) : V(o.u.x, yer(o.u.x, o.u.z) + (o.u.K.at ? 2.1 : 1.5), o.u.z), h = o.h, b = V(h.x + (Math.random() - 0.5) * 0.6, yer(h.x, h.z) + (h.r ? 1.6 : 1.1), h.z + (Math.random() - 0.5) * 0.6); ordu.ok.push({ a, e: b, t: 0, T: o.s, h: a.distanceTo(b) * 0.09 + 0.2 }); ses.cal('ok', 0.4, 0.9 + Math.random() * 0.2, a, 0.09); }
    else if (o.t === 'ol') { const e = o.u.e, k = o.k; if (e.arac) { e.oldu = 0; oba.toz(o.u.x, 0.8, o.u.z, 18, 1.5, 0.34); ses.cal('balta', 1, 0.6, o.u); continue; } const d = Math.hypot(e.x - k.x, e.z - k.z) || 1; ordu.yarala(e, 9, null, [((e.x - k.x) / d) * 1.8, ((e.z - k.z) / d) * 1.8]); ses.cal('hit', 0.5, 1, e, 0.1); }
    else if (o.t === 'yara') { if (Math.random() < 0.5) ses.cal(Math.random() < 0.6 ? 'kilic' : 'kalkan', 0.55, 0.9 + Math.random() * 0.2, o.u, 0.08); }
    else if (o.t === 'cat') { if (Math.random() < 0.4) ses.cal('balta', 0.5, 0.85 + Math.random() * 0.2, o.h, 0.12); if (Math.random() < 0.3) oba.toz(o.u.x + (o.h.x - o.u.x) * 0.3, 0.9, o.u.z + (o.h.z - o.u.z) * 0.3, 1, 0.5); }
    else if (o.t === 'yikil') { if (o.tur === 'duvar') { oba.duvarYik(o.h); ses.cal('balta', 1, 0.6, o.h); } else { oba.yapiYik(o.h.i); ses.cal('hit', 1, 0.5, o.h); ses.cal('balta', 1, 0.5, o.h); } sars = Math.max(sars, o.tur === 'duvar' ? 0.25 : 0.6); }
    else if (o.t === 'guc') { ses.cal('boru', 0.8); ses.cal('nara', 0.7); soz(KOMUTAN[sv.kom || S.kom].guc + '!'); }
  } sv.olay.length = 0;
}
let sars = 0, elT = 0;
function savasTik(dt) {
  birik += Math.min(dt, 0.1); while (birik >= ADIM) { birik -= ADIM; if (sv.izle && !sv.bitti) izI = emirUygula(sv, sv.izle, izI); sv.tik(); olaylar(); }
  const a = birik / ADIM; elT -= dt; if (ins) insTik(dt);
  if (sv.basladi && !sv.bitti && !bas && elT < 0) { let x = 0, z = 0, n = 0; for (const b of bizim()) if (b.n) { x += b.x * b.n; z += b.z * b.n; n += b.n; } if (n) { K.hx += (kis(x / n, -14, 14) - K.hx) * dt * 0.8; K.hz += (kis(z / n + (W < H ? -3 : 3), -14, 40) - K.hz) * dt * 0.8; } }
  for (const u of sv.er) if (u.hp > 0) { const e = u.e, p = e.o.position; p.x = u.px + (u.x - u.px) * a; p.z = u.pz + (u.z - u.pz) * a; p.y = yer(p.x, p.z); let d = u.yaw - u.pyaw; d = Math.atan2(Math.sin(d), Math.cos(d)); e.yaw = u.pyaw + d * a; if (e.arac) { e.g.rotation.y = e.yaw; continue; } e.cenk = !!u.hd; if (sv.bitti && !e.g) e.g = { emir: (sv.bitti.kazan ? u.taraf === sv.oy : u.taraf !== sv.oy) ? 'nara' : 'dur' }; if (e.bn && e.hz > 4 && Math.random() < dt * 1.6) oba.toz(p.x, 0.1, p.z, 1, 0.4); }
  for (const e of arac) { e.at += dt; if (e.oldu !== undefined) { e.oldu += dt; e.g.rotation.z = Math.min(0.5, e.oldu * 0.9); e.g.position.y -= dt * 0.12 * (e.oldu < 6); } else if (e.t === 'koc') e.kol.position.z = e.at < 0.7 ? -1.1 * Math.sin((e.at / 0.7) * Math.PI * 0.9) + (e.at > 0.6 ? 0.8 : 0) : Math.max(0, 0.6 - (e.at - 0.7)); else e.kol.rotation.x = e.at < 0.5 ? -0.75 + 2.1 * (e.at / 0.5) ** 2 : Math.max(-0.75, 1.35 - (e.at - 0.5) * 0.8); }
  for (let i = kayalar.length; i--;) { const k = kayalar[i]; k.t += dt / k.s; if (k.t >= 1) { cikar(k.m); kayalar.splice(i, 1); continue; } k.m.position.lerpVectors(k.a, k.b, k.t); k.m.position.y += 44 * k.t * (1 - k.t) * Math.min(1, k.s / 2); k.m.rotation.x += dt * 5; }
  if (sv.bitti && sv.bitti.gec > 2.4 && !sonuc) savasSonu();
}

// ---------- beyin yanına iniş: komutanın arkasından oynanır
let ins = null; const bEl = () => sv?.komEr;
function inis(ac) {
  if (ac) { if (ins || !sv || sv.bitti || !sv.beyAl(1)) return; const u = bEl(); ins = { cy: u.yaw, cp: 0.3, t: 0, j: null, b: null, p0: cam.position.clone(), f0: cam.fov, el: 0 }; sec.clear(); P.clear(); bas = null; ipYaz(''); $('dz').hidden = true; ses.cal('kilic', 0.6); soz('Solda yürü, sağda Vur’a bas'); }
  else { if (!ins) return; sv?.beyAl(0); K.x = K.hx = kis(bEl()?.x || 0, -30, 30); K.z = K.hz = kis((bEl()?.z || 20) - 3, -30, 45); K.d = 30; K.hd = W < H ? 84 : 64; ins = null; ordu.bk0 = null; for (const e of arac) e.g.visible = true; cam.fov = W < H ? 46 : 36; cam.updateProjectionMatrix(); elT = 3; }
  $('ins').hidden = !ins; $('bol').hidden = !!ins;
}
$('inCik').innerHTML = `${svg('cik')}<span>Yukarı</span>`; $('inHuc').innerHTML = `${svg('hucum')}<span>Hücum</span>`; $('inGuc').innerHTML = `${svg('guc')}<span>Güç</span>`; $('inVur').innerHTML = `${svg('vur')}<span>Vur</span>`;
$('inCik').onclick = () => inis(0); $('inHuc').onclick = () => { sv.boluk.forEach((b) => { if (b.taraf === sv.oy && canli(b) && b !== bEl().g) sv.emirVer(b.i, { tip: 'hucum' }); }); ses.cal('nara', 0.9); soz('Bütün ordu hücumda!'); };
$('inGuc').onclick = () => $('guc').click(); let vurB = 0; $('inVur').onpointerdown = (e) => { e.preventDefault(); vurB = 1; ses.basla(); sv?.beyVur(); }; for (const q of ['pointerup', 'pointercancel', 'pointerleave']) $('inVur').addEventListener(q, () => { vurB = 0; });
function insTik(dt) {
  const u = bEl(); if (!sv || sv.bitti || !u || u.hp <= 0) { if (u && u.hp <= 0 && !sv.bitti) soz(`${KOMUTAN[sv.kom || S.kom].ad} yaralandı, savaşı yukarıdan sürdür`); inis(0); return; }
  if (vurB) sv.beyVur(); let v = 0; ins.el -= dt; if (ins.j) { const x = ins.j.x - ins.j.x0, y = ins.j.y - ins.j.y0, m = Math.hypot(x, y); if (m > 10) { const a = Math.atan2(-x, -y) + ins.cy; v = m > 34 ? 2 : 1; sv.beyYon((Math.round((a / 6.28318) * 32) + 64) % 32, v); if (ins.el < 0 && y < m * 0.6) { let d = a - ins.cy; d = Math.atan2(Math.sin(d), Math.cos(d)); ins.cy += d * Math.min(1, dt * 1.3); } } } if (!v) sv.beyYon(sv.bey?.a || 0, 0);
  $('inC').firstChild.style.width = `${(u.hp / u.mx) * 100}%`; $('inGuc').style.opacity = sv.gucB > 0 ? 0.45 : 1;
}
const cV = V(), cB = V();
function insKam(dt) {
  ins.t = Math.min(1, ins.t + dt * 1.3); const p = bEl().e.o.position, at = bEl().K.at, hy = p.y + (at ? 2.5 : 1.75), L0 = at ? 8.4 : 6.2, s = Math.sin(ins.cy), c = Math.cos(ins.cy), ch = Math.cos(ins.cp); let L = L0;
  for (let q = 1.6; q <= L0; q += 0.3) { const x = p.x - s * q * ch, z = p.z - c * q * ch; if (sv.yapi.some((b) => b.hp > 0 && Math.hypot(b.x - x, b.z - z) < b.r * (b.k === 'kule' ? 1 : 0.92)) || sv.duvar.some((w) => w.hp > 0 && Math.hypot(w.x - x, w.z - z) < 2.1 && Math.abs(Math.hypot(x, z) - CIT_R) < 0.9)) { L = q - 0.3; break; } }
  ins.L = Math.min(L, (ins.L || L0) + dt * 5); ordu.bk0 = { u: bEl().e, L: ins.L, p }; for (const e of arac) e.g.visible = Math.hypot(e.g.position.x - cam.position.x, e.g.position.z - cam.position.z) > 5; sars = Math.max(0, sars - dt * 1.6); const e = ins.t * ins.t * (3 - 2 * ins.t); cV.set(p.x - s * ins.L * ch - c * 0.55, hy + Math.sin(ins.cp) * ins.L + (L0 - ins.L) * 0.25, p.z - c * ins.L * ch + s * 0.55); cV.y = Math.max(cV.y, yer(cV.x, cV.z) + 0.5) + (Math.random() - 0.5) * sars * 0.25;
  cam.position.lerpVectors(ins.p0, cV, e); cB.set(p.x + s * 5 * e, hy + 0.1, p.z + c * 5 * e); cam.lookAt(cB); const f = ins.f0 + ((W < H ? 62 : 46) - ins.f0) * e; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); K.x = K.hx = p.x; K.z = K.hz = p.z; K.d = 130 * (1 - e) + 30 * e; scene.fog.near = 45 * pus.a; scene.fog.far = 230 * pus.b; kulak.x = p.x; kulak.z = p.z;
}
// ---------- dokunuş
const ray = new T.Raycaster(), yz = new T.Plane(V(0, 1, 0), 0), P = new Map(); let bas = null;
const yere = (px, py) => { ray.setFromCamera(new T.Vector2((px / W) * 2 - 1, 1 - (py / H) * 2), cam); return ray.ray.intersectPlane(yz, V()); };
const ek = (x, y, z) => { const v = V(x, y, z).project(cam); return { x: (v.x * 0.5 + 0.5) * W, y: (0.5 - v.y * 0.5) * H, ok: v.z < 1 }; };
function bolukBul(px, py, taraf, en = 30) { let h = null; for (const u of sv.er) if (u.hp > 0 && u.taraf === taraf && !(taraf === sv.oy && u.g.nob)) { const q = ek(u.x, u.K.at ? 1.4 : 0.9, u.z), d = Math.hypot(q.x - px, q.y - py); if (d < en) { en = d; h = u.g; } } return h; }
function hedefBul(px, py) { // parmağın altındaki hedef
  const g = yere(px, py); if (!g) return null; const e = bolukBul(px, py, 1 - sv.oy, 22); if (e) return { tip: 'boluk', i: e.i, x: e.x, z: e.z };
  if (sv.oy) return { tip: 'yer', x: kis(g.x, -56, 56), z: kis(g.z, -56, 56) };
  let en = 0.3, b = null; for (const y of sv.yapi) if (y.hp > 0) { const d = Math.hypot(y.x - g.x, y.z - g.z) / y.r; const q = Math.min(d, Math.hypot(y.x - g.x, y.z - g.z - (g.z < y.z ? -1 : 0) * 2) / y.r); if (q < 1.05 && (!b || q < en)) { en = q; b = y; } }
  if (b) return { tip: 'yapi', i: b.i, x: b.x, z: b.z, r: b.r };
  let ed = 2.7, w = null; for (const d of sv.duvar) if (d.hp > 0) { const q = Math.hypot(d.x - g.x, d.z - g.z); if (q < ed) { ed = q; w = d; } } if (w) return { tip: 'duvar', i: w.i, x: w.x, z: w.z };
  return { tip: 'yer', x: kis(g.x, -58, 58), z: kis(g.z, -58, 58) };
}
let iz = []; // emir işaretleri
function emir(L, h) {
  if (!h || !L.length || sv.bitti) return; const B = L.map((i) => sv.boluk[i]).filter(canli); if (!B.length) return;
  let mx = 0, mz = 0; for (const b of B) { mx += b.x / B.length; mz += b.z / B.length; } const a = Math.atan2(h.x - mx, h.z - mz), c = Math.cos(a), s = Math.sin(a); B.sort((p, q) => p.x * c - p.z * s - (q.x * c - q.z * s));
  B.forEach((b, j) => { const e = { tip: h.tip }; if (h.tip === 'yer') { const o = (j - (B.length - 1) / 2) * 7.5; e.x = Math.round((h.x + c * o) * 10) / 10; e.z = Math.round((h.z - s * o) * 10) / 10; } else e.i = h.i; if (b.t === 'man' && h.tip === 'yer' && (sv.oy ? 1 : 0) !== (Math.hypot(h.x, h.z) < 30 ? 1 : 0)) { e.tip = 'at'; e.x = h.x; e.z = h.z; } sv.emirVer(b.i, e); }); $('dz').hidden = true;
  iz.push({ x: h.x, z: h.z, t: 0, k: h.tip }); ses.cal(h.tip === 'yer' ? 'tick' : 'nara', h.tip === 'yer' ? 0.6 : 0.35); if (!sv.basladi) sv.basladi = true;
}
const vw = $('view');
vw.addEventListener('pointerdown', (e) => {
  try { vw.setPointerCapture(e.pointerId); } catch (x) { /* eski tarayıcı */ } ses.basla(); P.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (sv?.izle) { bas = { t: 'kay', x: e.clientX, y: e.clientY, g: null, oyn: 1 }; if (P.size === 1) return; }
  if (toy) { bas = { t: 'toy' }; if (P.size === 1) toy.bas(); return; }
  if (ins) { if (e.clientX < W * 0.5 && !ins.j) ins.j = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; else if (!ins.b) ins.b = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
  if (P.size === 2) { const [a, b] = [...P.values()]; bas = { t: 'iki', d: Math.hypot(a.x - b.x, a.y - b.y), kd: K.hd, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; return; } if (P.size > 2) return;
  const g = yere(e.clientX, e.clientY); bas = { t: 'kay', x: e.clientX, y: e.clientY, g, oyn: 0 };
  if (tas && g && Math.hypot(g.x - tas.x, g.z - tas.z) < YAPI[tas.k].r + 3) { bas.t = 'tas'; bas.ox = tas.x - g.x; bas.oz = tas.z - g.z; }
  else if (sv && !sv.bitti) { const b = bolukBul(e.clientX, e.clientY, sv.oy); if (b) { bas.t = 'boluk'; bas.b = b; } }
});
vw.addEventListener('pointermove', (e) => {
  if (ins) { if (ins.j?.id === e.pointerId) { ins.j.x = e.clientX; ins.j.y = e.clientY; } else if (ins.b?.id === e.pointerId) { ins.cy -= (e.clientX - ins.b.x) * 0.0062; ins.cp = kis(ins.cp + (e.clientY - ins.b.y) * 0.004, 0.08, 0.9); ins.b.x = e.clientX; ins.b.y = e.clientY; ins.el = 2.5; } return; }
  const p = P.get(e.pointerId); if (!p || !bas) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (toy) { toy.sur(dx, dy); return; }
  if (bas.t === 'iki') { if (P.size < 2) return; const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; K.hd = kis((bas.kd * bas.d) / Math.max(20, d), 26, 130); kaydir(mx - bas.mx, my - bas.my); bas.mx = mx; bas.my = my; return; }
  if (!bas.oyn && Math.hypot(e.clientX - bas.x, e.clientY - bas.y) < 9) return; bas.oyn = 1; bas.px = e.clientX; bas.py = e.clientY;
  if (bas.t === 'kay') kaydir(dx, dy); else if (bas.t === 'tas') { const g = yere(e.clientX, e.clientY); if (g) { tas.x = Math.round(g.x + bas.ox); tas.z = Math.round(g.z + bas.oz); const q = Math.hypot(tas.x, tas.z); if (q > 26) { tas.x = Math.round((tas.x / q) * 26); tas.z = Math.round((tas.z / q) * 26); } tas.g.position.set(tas.x, 0.05, tas.z); tasBak(); } }
});
function kaydir(dx, dy) { elT = 6; const k = (2 * Math.tan((cam.fov * Math.PI) / 360) * K.d) / H; K.hx = K.x = kis(K.x - dx * k, -48, 48); K.hz = K.z = kis(K.z - (dy * k) / Math.sin(EG), -48, 58); }
function birak(e, iptal) {
  if (toy) { P.delete(e.pointerId); if (!P.size) { toy.kal(); bas = null; } return; }
  if (ins) { P.delete(e.pointerId); if (ins.j?.id === e.pointerId) ins.j = null; if (ins.b?.id === e.pointerId) ins.b = null; return; }
  if (!P.delete(e.pointerId) || !bas) return; const b = bas; if (b.t === 'iki') { bas = P.size ? { t: 'bos' } : null; return; } if (P.size) return; bas = null; if (iptal) return;
  if (b.t === 'boluk' && sv) { if (b.oyn) emir(sec.has(b.b.i) ? [...sec] : [b.b.i], hedefBul(e.clientX, e.clientY)); else { const tek = sec.size === 1 && sec.has(b.b.i); sec.clear(); if (!tek) sec.add(b.b.i); ses.cal('tick', 0.5); } return; }
  if (b.oyn || b.t === 'tas') return;
  if (sv) { if (sv.bitti) return; if (sec.size) emir([...sec], hedefBul(e.clientX, e.clientY)); else soz('Önce bir bölük seç'); return; }
  if (tas) { if (b.g) { tas.x = Math.round(b.g.x); tas.z = Math.round(b.g.z); tas.g.position.set(tas.x, 0.05, tas.z); tasBak(); } return; }
  if (mod !== 'oba' || !b.g) return; let en = 1.15, j = -1; S.ob.forEach((y, i) => { const d = Math.min(Math.hypot(y.x - b.g.x, y.z - b.g.z), Math.hypot(y.x - b.g.x, y.z - 2.2 - b.g.z)) / YAPI[y.k].r; if (d < en) { en = d; j = i; } });
  if (j >= 0) yapiEkran(j); else if (Math.abs(Math.hypot(b.g.x, b.g.z) - CIT_R) < 2.2) yapiEkran('cit'); else if (Math.abs(b.g.x) < 11 && b.g.z > 31 && b.g.z < 60 && top()) orduEkran();
}
vw.addEventListener('pointerup', (e) => birak(e)); vw.addEventListener('pointercancel', (e) => birak(e, 1));
vw.addEventListener('wheel', (e) => { e.preventDefault(); K.hd = kis(K.hd * Math.exp(e.deltaY * 0.001), 26, 130); }, { passive: false });
for (const g of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(g, (e) => e.preventDefault());

// ---------- üst çizim: can çubukları, bölük işaretleri, emir oku
const cub = (x, y, w, o, c) => { U.fillStyle = 'rgba(8,24,29,.8)'; U.fillRect(x - w / 2 - 1, y - 1, w + 2, 6); U.fillStyle = c; U.fillRect(x - w / 2, y, w * kis(o, 0, 1), 4); };
function halka(x, z, r, renk, w = 2.5, dol) { U.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * 6.2832, p = ek(x + Math.sin(a) * r, 0.1, z + Math.cos(a) * r); if (i) U.lineTo(p.x, p.y); else U.moveTo(p.x, p.y); } if (dol) { U.fillStyle = dol; U.fill(); } U.strokeStyle = renk; U.lineWidth = w; U.stroke(); }
let rz = [];
const gizliMi = (b) => sv.ar.some((a) => a.t === 'orman' && Math.hypot(a.x - b.x, a.z - b.z) < a.r) && !sv.boluk.some((o) => o.taraf === sv.oy && o.n && Math.hypot(o.x - b.x, o.z - b.z) < 14);
function araziAd() { // tepe ve koruluğun adı: savaş başlamadan ve parmak sürüklerken
  if (sv.basladi && !bas?.oyn) return; for (const a of sv.ar) { if (a.t === 'cay') continue; halka(a.x, a.z, a.r * 0.8, 'rgba(255,244,214,.55)', 2); const p = ek(a.x, yer(a.x, a.z) + (a.t === 'orman' ? 5 : 1), a.z); if (!p.ok) continue; U.font = '700 14px Sn,sans-serif'; U.textAlign = 'center'; U.lineWidth = 4; U.strokeStyle = 'rgba(8,24,29,.8)'; U.strokeText(ARAZI[a.t].ad, p.x, p.y); U.fillStyle = '#fff4d6'; U.fillText(ARAZI[a.t].ad, p.x, p.y); }
}
function rozet(b) {
  const n = canli(b); if (!n || (b.taraf !== sv.oy && gizliMi(b))) return; const q = ek(b.x, yer(b.x, b.z) + (ASKER[b.t].at ? 4.6 : 3.7), b.z); if (!q.ok) return; const s = sec.has(b.i), w = 46, h = 22; for (let i = 0; i < 8; i++) { const c = rz.find((r) => Math.abs(r.x - q.x) < w && Math.abs(r.y - q.y) < h); if (!c) break; q.y = c.y - h - 1; } rz.push(q);
  U.fillStyle = b.taraf !== sv.oy ? 'rgba(140,28,34,.92)' : b.nob ? 'rgba(52,72,60,.92)' : s ? '#e6b84f' : 'rgba(15,60,70,.92)'; U.beginPath(); U.roundRect(q.x - w / 2, q.y - h / 2, w, h, 7); U.fill(); const c = s ? '#231703' : '#f3f1ea'; U.fillStyle = c; U.save(); U.translate(q.x - w / 2 + 4, q.y - 8); U.scale(0.67, 0.67); U.fill(YOL[b.t], 'evenodd'); U.restore(); U.font = '700 14px Sn,sans-serif'; U.textAlign = 'center'; U.textBaseline = 'middle'; U.fillText(n, q.x + 9, q.y + 1);
}
// Beyin vurduğu ve zırhının kestiği, düşmanın üstünde sayı olarak uçar
const ucan = []; let kes = 0, kesT = 0;
function darbe(o) {
  const q = sv.don_; if (ucan.length > 22) ucan.shift();
  if (o.k?.kom) ucan.push({ x: o.u.x + (Math.random() - 0.5) * 0.8, z: o.u.z, y: o.u.K.at ? 2.9 : 2.1, t: 0, m: Math.max(1, Math.round(o.d)), b: o.pen ? 1 : 0 }); if (o.pen) ses.cal('good', 0.35, 1.3, o.u);
  if (o.u.kom && q?.kor && o.d) { kes += (o.d / (1 - q.kor)) * q.kor; if (sv.t > kesT && kes >= 1) { kesT = sv.t + 1.4; ucan.push({ x: o.u.x, z: o.u.z, y: o.u.K.at ? 4 : 3.2, t: 0, m: `Zırh ${Math.round(kes)} kesti`, k: 1 }); kes = 0; } }
}
function ucanCiz(dt) {
  U.textAlign = 'center'; U.textBaseline = 'middle'; U.lineWidth = 3.5; U.strokeStyle = 'rgba(8,24,29,.85)';
  for (let i = ucan.length; i--;) { const q = ucan[i]; q.t += dt; if (q.t > 0.95) { ucan.splice(i, 1); continue; } const p = ek(q.x, yer(q.x, q.z) + q.y + q.t * 1.3, q.z); if (!p.ok) continue; U.globalAlpha = Math.min(1, (0.95 - q.t) * 3); U.font = `700 ${q.b ? 27 : q.k ? 15 : 19}px Sn,sans-serif`; U.strokeText(q.m, p.x, p.y); U.fillStyle = q.b ? '#ffd66e' : q.k ? '#bfe3ea' : '#fff'; U.fillText(q.m, p.x, p.y); } U.globalAlpha = 1;
}
function ustCiz(dt) {
  const r = $('ust').width / W; U.setTransform(r, 0, 0, r, 0, 0); U.clearRect(0, 0, W, H);
  if (toy) { toy.ciz(U, ek); return; }
  if (tas) halka(tas.x, tas.z, YAPI[tas.k].r, tas.ok ? '#4cc3b8' : '#ff6b5e', 3, tas.ok ? 'rgba(76,195,184,.22)' : 'rgba(255,107,94,.28)'); if (!sv) return; ucanCiz(dt);
  if (ins) { if (ins.j) { const x = ins.j.x - ins.j.x0, y = ins.j.y - ins.j.y0, m = Math.hypot(x, y) || 1, r = Math.min(m, 46); U.lineWidth = 3; U.strokeStyle = 'rgba(255,255,255,.4)'; U.beginPath(); U.arc(ins.j.x0, ins.j.y0, 52, 0, 7); U.stroke(); U.fillStyle = 'rgba(255,255,255,.55)'; U.beginPath(); U.arc(ins.j.x0 + (x / m) * r, ins.j.y0 + (y / m) * r, 22, 0, 7); U.fill(); } for (const y of sv.yapi) if (y.hp > 0 && y.hp < y.mx && sv.t - (y.son ?? -9) < 3) { const p = ek(y.x, y.k === 'otag' ? 7 : 4.6, y.z); if (p.ok) cub(p.x, p.y, 60, y.hp / y.mx, '#ff6b5e'); } for (const u of sv.er) if (u.taraf !== sv.oy && u.hp > 0 && u.hp < u.mx && Math.hypot(u.x - bEl().x, u.z - bEl().z) < 16) { const p = ek(u.x, yer(u.x, u.z) + (u.K.at ? 3 : 2.15), u.z); if (p.ok) cub(p.x, p.y, 30, u.hp / u.mx, '#ff6b5e'); } return; }
  for (const b of bizim()) if (canli(b)) { if (sec.has(b.i)) halka(b.x, b.z, Math.max(3.2, Math.sqrt(canli(b)) * (ASKER[b.t].at ? 1.7 : 1.1)), '#e6b84f'); if (sv.gucT > 0 && sv.komEr) halka(b.x, b.z, 4.6, 'rgba(255,214,110,.8)', 2); }
  if (bas?.t === 'boluk' && bas.oyn) { const L = sec.has(bas.b.i) ? [...sec] : [bas.b.i], h = hedefBul(bas.px, bas.py); if (h) { const s = ek(h.x, 0.1, h.z), kr = h.tip === 'yer' ? '#e6b84f' : '#ff6b5e'; for (const i of L) { const b = sv.boluk[i]; if (!canli(b)) continue; const p = ek(b.x, 0.3, b.z), a = Math.atan2(s.y - p.y, s.x - p.x); U.strokeStyle = kr; U.lineWidth = 4; U.lineCap = 'round'; U.setLineDash([10, 8]); U.beginPath(); U.moveTo(p.x, p.y); U.lineTo(s.x - Math.cos(a) * 12, s.y - Math.sin(a) * 12); U.stroke(); U.setLineDash([]); U.fillStyle = kr; U.beginPath(); U.moveTo(s.x, s.y); U.lineTo(s.x - Math.cos(a - 0.5) * 17, s.y - Math.sin(a - 0.5) * 17); U.lineTo(s.x - Math.cos(a + 0.5) * 17, s.y - Math.sin(a + 0.5) * 17); U.fill(); } halka(h.x, h.z, h.r || 2.2, kr, 2.5); } }
  for (let i = iz.length; i--;) { const q = iz[i]; q.t += dt; if (q.t > 0.8) { iz.splice(i, 1); continue; } U.globalAlpha = 1 - q.t / 0.8; halka(q.x, q.z, 1 + q.t * 2.6, q.k === 'yer' ? '#e6b84f' : '#ff6b5e', 3); U.globalAlpha = 1; }
  for (const y of sv.yapi) if (y.hp > 0 && y.hp < y.mx) { const p = ek(y.x, y.k === 'otag' ? 7 : 4.6, y.z); if (p.ok) cub(p.x, p.y, y.k === 'otag' ? 60 : 38, y.hp / y.mx, '#ff6b5e'); }
  for (const d of sv.duvar) if (d.hp > 0 && d.hp < d.mx && sv.t - (d.son ?? -9) < 4) { const p = ek(d.x, 3, d.z); if (p.ok) cub(p.x, p.y, 28, d.hp / d.mx, '#e6b84f'); }
  if (sv.ar.length) araziAd(); rz = []; for (const b of [...sv.boluk].sort((a, c) => c.z - a.z)) rozet(b);
  const k = sv.komEr; if (k?.hp > 0) { const p = ek(k.x, k.K.at ? 3.5 : 2.7, k.z); U.font = '700 17px Sn,sans-serif'; U.textAlign = 'center'; U.lineWidth = 3; U.strokeStyle = 'rgba(8,24,29,.85)'; U.strokeText('★', p.x, p.y); U.fillStyle = '#ffd66e'; U.fillText('★', p.x, p.y); }
}

// ---------- kare
const EG = 0.93, FR = new T.Frustum(), PM = new T.Matrix4(); let son = 0, kn = 0, pr = 1, fT = 0, fN = 0, urT = 0, kyT = 0;
function boyut() { W = innerWidth; H = innerHeight; pr = pr || 1; ren.setPixelRatio(pr); ren.setSize(W, H, false); const u = $('ust'), r = Math.min(3, devicePixelRatio || 1); u.width = W * r; u.height = H * r; u.style.width = W + 'px'; u.style.height = H + 'px'; cam.aspect = W / H; if (ins) ins.f0 = 46; cam.fov = W < H ? 46 : 36; cam.updateProjectionMatrix(); duman.m.uniforms.h.value = ates.m.uniforms.h.value = (H * pr) / (2 * Math.tan((cam.fov * Math.PI) / 360)); }
// donanım ekranı: kamera beyin önünde durur, bey yavaşça döner, parmakla çevrilir
let dkam = null, beyZ = 35.2, vitE = null, vitT = 0, vitX = null;
function vitrin(d) {
  if (!d) { if (!dkam) return; dkam = null; vitE = null; document.body.classList.remove('vit'); cam.fov = W < H ? 46 : 36; cam.updateProjectionMatrix(); K.x = K.hx = 0; K.z = K.hz = 6; K.hd = obaUz(); diz(); return; }
  if (mod !== 'oba') return; const t = beyTur(KOMUTAN[S.kom].tip, d), y = vitE ? vitE.yaw : 0.35, at = KOMUTAN[S.kom].tip === 'kAybars'; ordu.L = ordu.L.filter((u) => u !== vitE && !/^k[A-Z]/.test(u.t)); vitE = new Er(ordu, t, 0, beyZ, y); vitE.g = null; vitE.s = vitE.K.b; ordu.L.push(vitE); if (!dkam) vitT = 0;
  const m = at ? 8.6 : 6.1, x = (at ? 1.5 : 1.1) * (W / H) / 2.1; dkam = { p: [x, at ? 2 : 1.6, beyZ + m], b: [x, at ? 1.62 : 1.28, beyZ], f: 28 }; document.body.classList.add('vit');
}
const vitTik = (dt) => { if (vitE && !vitX && (vitT += dt) > 2.5) vitE.yaw += dt * 0.45; };
$('d').addEventListener('pointerdown', (e) => { if (dkam && e.target === $('d')) { vitX = e.clientX; vitT = -2; } }); $('d').addEventListener('pointermove', (e) => { if (vitX === null || !vitE) return; vitE.yaw += (e.clientX - vitX) * 0.012; vitX = e.clientX; }); for (const q of ['pointerup', 'pointercancel']) $('d').addEventListener(q, () => { vitX = null; });
function kamera(dt) {
  if (dkam) { vitTik(dt); cam.fov = dkam.f; cam.updateProjectionMatrix(); cam.position.set(...dkam.p); cam.lookAt(...dkam.b); cam.updateMatrixWorld(); K.x = K.hx = dkam.b[0]; K.z = K.hz = dkam.b[2]; scene.fog.near = 45; scene.fog.far = 230; return; }
  if (ins) { insKam(dt); return; } if (toy) { toy.tik(dt); if (toy) { K.x = K.hx = toy.K.x; K.z = K.hz = toy.K.z; K.d = toy.K.d; } cam.updateMatrixWorld(); scene.fog.near = 45; scene.fog.far = 230; kulak.x = K.x; kulak.z = K.z; return; }
  const k = 1 - Math.exp(-dt * 7), y = 1 - Math.exp(-dt * 3); K.d += (K.hd - K.d) * k; K.x += (K.hx - K.x) * y; K.z += (K.hz - K.z) * y; sars = Math.max(0, sars - dt * 1.6); const s = sars * sars * 0.7, a = EG - 0.16 * kis((60 - K.d) / 34, 0, 1);
  cam.position.set(K.x + (Math.random() - 0.5) * s, Math.sin(a) * K.d + (Math.random() - 0.5) * s, K.z + Math.cos(a) * K.d); cam.lookAt(K.x, 0, K.z); cam.updateMatrixWorld(); scene.fog.near = (K.d * 1.25 + 30) * pus.a; scene.fog.far = (K.d * 1.6 + 230) * pus.b; kulak.x = K.x; kulak.z = K.z + K.d * 0.12;
}
function kare(ms) {
  requestAnimationFrame(kare); const t = ms / 1000, ham = t - son; let dt = Math.min(0.1, ham); son = t; if (!(dt > 0)) return; kn++;
  if (sv) savasTik(dt); else { if (!toy) { halkTik(dt); baskinTik(dt); } if ((urT += dt) > 1) { uret(urT); urT = 0; yazi(); } if ((kyT += dt) > 20) { kyT = 0; kaydet(); } }
  ordu.can1(dt); oba.tik(dt); suTik(dt); havaTik(dt, K); duman.tick(dt); ates.tick(dt); kamera(dt); if (sv) kartYaz();
  PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(PM); orman.upd(cam, FR); golgeAyar(K, W / H); ordu.ciz(cam, FR, 0);
  ren.shadowMap.needsUpdate = !mob || kn < 4 || kn % 2 === 0; ren.render(scene, cam); ustCiz(dt);
  if (!sv && !toy) sancakTik(performance.now() / 1000); ses.dongu('oba', sv && !sv.bitti ? 0 : 0.95, 2); ses.dongu('savas', sv && !sv.bitti ? 0.9 : 0, 2);
  // yavaş cihazda çözünürlüğü biraz düşür
  if (ham < 0.12 && t > ayB) { fT += ham; if (++fN >= 100) { const f = fT / fN; fT = fN = 0; if (!window.__sabit) ayarla(f); } }
}
// Çözünürlük ayarı: yalnız gerçekten yavaşsa iner, inmek işe yaramazsa geri çıkar, rahatlayınca yeniden yükselir
let ayB = 0, ayO = null, ayTav = 9, ayIyi = 0, ayBit = 0;
const EN = () => Math.min(devicePixelRatio || 1, mob ? 3 : 2), AZ = () => Math.min(devicePixelRatio || 1, 1.6);
function ayarla(f) {
  if (ayO) { const o = ayO; ayO = null; if (f > o.f * 0.93) { ayBit++; prKoy(o.pr); return; } ayTav = o.pr; }
  if (f > 1 / 26 && pr > AZ() + 0.01 && ayBit < 2) { ayIyi = 0; ayO = { f, pr }; prKoy(Math.max(AZ(), pr * 0.85)); }
  else if (f < 1 / 50 && pr < EN() - 0.01) { if (++ayIyi >= 4 && pr * 1.12 < ayTav * 0.99) { ayIyi = 0; prKoy(Math.min(EN(), pr * 1.12)); } } else ayIyi = 0;
}
function prKoy(v) { pr = v; ayB = performance.now() / 1000 + 1; boyut(); }
document.addEventListener('visibilitychange', () => { ses.uyu(document.hidden); if (document.hidden && !sv) kaydet(1); if (!document.hidden) { if (!sv) donus(); } });
addEventListener('pagehide', () => { if (!sv) kaydet(1); }); addEventListener('resize', () => ren && boyut());
function donus() { const sn = Math.max(0, (Date.now() - S.t) / 1000), o = Math.floor(S.o), y = Math.floor(S.y); uret(sn); if (sn > 300 && !ilkKez) soz(`Sen yokken ${Math.floor(S.o) - o} odun, ${Math.floor(S.y) - y} yiyecek birikti`); S.t = Date.now(); }

// Kapak resmi göründükten sonra en az bu kadar ekranda kalır (ms)
const KAPAK = 3800; const kapakT = Promise.race([$('yuk').querySelector('img').decode().catch(() => 0), new Promise((f) => setTimeout(f, 20000))]).then(() => performance.now());
async function kapak() {
  const k = Math.max(500, KAPAK - (performance.now() - await kapakT)), b = $('yukB'); b.style.transition = `transform ${k}ms linear`; b.style.transform = 'scaleX(1)'; await new Promise((f) => setTimeout(f, k));
}
// Müzik: uygulamada açılışla, tarayıcıda ilk dokunuşla başlar
for (const e of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(e, () => ses.basla(), { capture: true, passive: true });
async function basla() {
  if (window.__satin) ses.basla();
  const t0 = ilkKez ? 0 : S.t; let bz = null; const hs = hesap().catch(() => { durum.t = 'hesabına ulaşılamadı, bu cihazda duruyor'; return null; }).then((q) => (bz = q));
  await yukle($('view'), (o) => { $('yukB').style.transform = `scaleX(${(o * 0.6).toFixed(3)})`; }); ren.shadowMap.autoUpdate = false; pr = Math.min(EN(), 2.6); ayB = performance.now() / 1000 + 6; boyut();
  orduHazir(E, ISKELET); ordu = new Ordu(E, { can: 1, hasar: [1, 1], vur() {} }); ordu.isabet = (s) => { s.yok = 1; };
  await Promise.race([hs, new Promise((f) => setTimeout(f, 6000))]); const al = (q) => q && q.t > t0 + 2000 && ((S = q), (ilkKez = false), true);
  al(bz); donus(); sesAyar(); obaKur(); if (bz === null) hs.then((q) => { if (q && q.t > t0 + 2000) { bekleyen = q; if (!sv) { kapat(); if (tas) $('tasV').click(); obaKur(); kaydet(1); } } else kaydet(1); });
  son = performance.now() / 1000; requestAnimationFrame(kare); await kapak(); $('yuk').style.opacity = 0; $('yuk').style.pointerEvents = 'none'; setTimeout(() => $('yuk').remove(), 650);
}
window.__a = { P: () => orduHazir(), Er, beyTur, vitrin, don(p, b, f) { dkam = { p, b, f }; }, get S() { return S; }, set S(v) { S = v; }, get sv() { return sv; }, get oba() { return oba; }, get ordu() { return ordu; }, get mod() { return mod; }, K, sec, ek, inis, toyBas, toyEkran, get toy() { return toy; }, get bitT() { return sonuc; }, get ins() { return ins; }, baskinKart, haritaEkran, orduEkran, toreEkran, hedefKart, HEDEF, baskin(b) { bsk = b || baskinci(S, Math.random); baskinKart(); }, kare, ren: () => ren, scene, cam, obaKur, savasBas, yazi, OBA, obaAc, kaydet, Oba, diz, halkSil, set pr(v) { pr = v; boyut(); }, get pr() { return pr; }, setOba(o) { oba.sil(); oba = o; } };
window.__cok = cok; window.__menu = menu; basla().then(async () => { const bag = cok.basla(); await menu.giris(bag); await bag; await menu.acilis(); }).catch((e) => { console.error(e); $('yukT').textContent = 'Oba yüklenemedi. İnternetini denetleyip sayfayı yenile.'; });
