// Görüntü: arazi, orman, ırmak, yapılar, çit
import * as T from 'three'; import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'; import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'; import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { V, H, IRMAK, WATER, tex, fbm, sm, seed, rr, R, havaEk, rockGeo, uE, wind } from './dunya.js';
import { mats, Kit, BUILD, rug, tug, props } from '../../otag/src/models.js'; import { yapiYukle, yapiKur } from '../../otag/src/yapi.js'; import { makeOrman, TUR as AGAC } from '../../otag/src/agac.js';
import { kisiMal } from '../../otag/src/yuz.js'; import { makeFx } from '../../otag/src/fx.js';
import { YAPI } from './veri.js'; import { citParca } from './savas.js'; import { ARZ, cayZ } from './arazi.js';

export const scene = new T.Scene(); export const cam = new T.PerspectiveCamera(36, 1, 1, 420); export const A = {}, E = { scene, A };
export let ren, M, mob, X = {}, duman, ates, orman, sun; let maske, mc, su;
const MS = 1024, MA = 150; // zemin boyası: 150 m'lik alan

export async function yukle(cv, ilerle) {
  mob = matchMedia('(pointer:coarse)').matches; ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.06;
  scene.background = new T.Color('#aebfbd'); scene.fog = new T.Fog('#aebfbd', 95, 300);
  sun = new T.DirectionalLight('#ffe0b0', 4); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.06;
  const s = sun.shadow.camera; s.left = -62; s.right = 62; s.top = 62; s.bottom = -62; s.near = 10; s.far = 220; sun.position.set(-62, 78, 40); scene.add(sun, sun.target, new T.HemisphereLight('#c4d8ea', '#6b5a3a', 0.45));
  duman = makeFx(scene, 0, 500); ates = makeFx(scene, 1, 260);
  try { window.createImageBitmap = undefined; } catch (e) { /* yazılamıyorsa kalsın */ }
  const GL = new GLTFLoader(), glb = ['alp', 'asker', 'anim', 'kirat', 'koylu', 'koylu2', 'kadin', 'koyun', 'at', 'kopek'];
  const res = [['cim', 'cim.jpg', 1], ['cim2', 'cim2.jpg', 1], ['cimN', 'cim_n.jpg', 0], ['toprak', 'toprak.jpg', 1], ['ayr', 'zemin_ay.webp', 0], ['saman', 'saman.jpg', 1], ['halka', 'halka.jpg', 1], ['dag', 'dag.jpg', 1], ['tasy', 'tasy.jpg', 1], ['tasyN', 'tasy_n.jpg', 0], ['kayaN', 'kaya_n.jpg', 0], ['mag', 'magara.jpg', 1], ['magN', 'magara_n.jpg', 0], ['tuf', 'tuf.jpg', 1], ['tufN', 'tuf_n.jpg', 0], ['ahsap', 'ahsap.jpg', 1], ['ahsapN', 'ahsap_n.jpg', 0], ['kece', 'kece.jpg', 1], ['keceN', 'kece_n.jpg', 0], ['bahsapD', 'bahsapd.webp', 1], ['bahsapDN', 'bahsapd_n.webp', 0],
    ...['btas', 'bsiva', 'bahsap', 'bkir'].flatMap((k) => [[k, k + '.webp', 1], [k + 'N', k + '_n.webp', 0]]), ...['cam', 'mese', 'hus'].map((k) => ['kab_' + k, `kab_${k}.jpg`, 1]), ...['pine', 'oak', 'aspen', 'ash'].map((k) => ['yp_' + k, `yp_${k}.webp`, 1])];
  let n = 0; const top = glb.length + res.length + 3, st = () => ilerle(++n / top);
  await Promise.all([...glb.map(async (f) => { A[f] = await GL.loadAsync(`assets/${f}.glb`); st(); }), ...res.map(async ([k, f, s]) => { X[k] = await tex(f, s); st(); }), new HDRLoader().loadAsync('assets/gok.hdr').then((t) => { t.mapping = T.EquirectangularReflectionMapping; X.hdr = t; st(); })]);
  const pm = new T.PMREMGenerator(ren); scene.environment = pm.fromEquirectangular(X.hdr).texture; scene.environmentIntensity = 0.52; scene.environmentRotation.y = 2.2;
  for (const k of ['alp', 'asker', 'koylu', 'koylu2', 'kadin']) A[k].scene.traverse((o) => { if (o.isMesh) kisiMal(o.material, havaEk); });
  await yapiYukle(X); st(); M = mats(X); E.M = M; E.prop = props(M); uE.value.set(0, 0.5, 0.7, 0.7);
  zeminKur(); irmakKur(); ormanKur(); st();
}

let zem = null, cayM = null, arE = ''; const uKar = { value: 0 }, uTep = { value: V(0, 0, 0) }; export const cagG = { v: 0 };
// savaş alanının geçici tepesi, çayı, koruluğu
export function araziKur(L) {
  const im = JSON.stringify(L); if (im === arE) return; arE = im; ARZ.L = L; const tp = L.find((a) => a.t === 'tepe'); uTep.value.set(tp?.x || 0, tp?.z || 0, tp?.r || 0); const p = zem.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (Math.abs(x) < 82 && z > 24 && z < 62) p.setY(i, H(x, z)); } p.needsUpdate = true; zem.geometry.computeVertexNormals();
  orman.sil('akin'); if (cayM) { scene.remove(cayM); cayM.geometry.dispose(); cayM = null; } seed(57); const A2 = [];
  for (const a of L) {
    if (a.t === 'orman') for (let i = 0; i < 160 && A2.length < 26; i++) { const q = rr(0, 6.283), r = Math.sqrt(R()) * a.r, x = a.x + Math.sin(q) * r, z = a.z + Math.cos(q) * r; if (A2.every((o) => Math.hypot(o.x - x, o.z - z) > 2.7)) A2.push({ x, z, k: i % 5, s: rr(0.34, 0.5), c: rr(0.8, 1.05), d: 'akin' }); }
    if (a.t === 'cay') { const P = [], U = [], I = [], N = []; for (let i = 0; i <= 80; i++) { const x = -74 + i * 1.7, z = cayZ(a, x); for (const s of [-1, 1]) { P.push(x, -0.42, z + s * 3); U.push(x / 9, s * 0.4); N.push(0, 1, 0); } if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); cayM = new T.Mesh(g, su.material); cayM.receiveShadow = true; scene.add(cayM); }
  }
  if (A2.length) for (const _ of orman.ekle(A2, 'akin')); orK = A2;
}
let orK = [];
// hava: ışık, pus, yağmur ve kar
let yg = null, kr = null, hvA = 'acik'; export const pus = { a: 1, b: 1 };
const HV = { acik: ['#aebfbd', '#ffe0b0', 4, 0.52, 1, 1], yagmur: ['#7f8f93', '#c8d4dc', 1.7, 0.6, 0.8, 0.85], sis: ['#b9c1bd', '#f0e2c8', 1.9, 0.72, 0.5, 0.42], kar: ['#c3ced6', '#e8eef6', 2.5, 0.72, 0.75, 0.7] };
export function havaKur(h) {
  hvA = h; const q = HV[h]; scene.background.set(q[0]); scene.fog.color.set(q[0]); sun.color.set(q[1]); sun.intensity = q[2]; scene.environmentIntensity = q[3]; pus.a = q[4]; pus.b = q[5]; uKar.value = h === 'kar' ? 1 : 0; if (ot) ot.visible = cicek.visible = h !== 'kar';
  if (!yg) {
    const n = mob ? 520 : 900, P = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = Math.random() * 90 - 45, y = Math.random() * 45, z = Math.random() * 90 - 45; P.set([x, y, z, x + 0.12, y + 1.5, z], i * 6); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); yg = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#cfe0ea', transparent: true, opacity: 0.38, fog: false }));
    const K = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) K[i] = i % 3 === 1 ? Math.random() * 45 : Math.random() * 90 - 45; const k = new T.BufferGeometry(); k.setAttribute('position', new T.BufferAttribute(K, 3)); kr = new T.Points(k, new T.PointsMaterial({ color: '#fff', size: 0.34, transparent: true, opacity: 0.85, fog: false })); for (const m of [yg, kr]) { m.frustumCulled = false; scene.add(m); }
  }
  yg.visible = h === 'yagmur'; kr.visible = h === 'kar';
}
export function havaTik(dt, K) {
  if (hvA === 'yagmur') { const p = yg.geometry.attributes.position, a = p.array; for (let i = 0; i < a.length; i += 6) { let y = a[i + 1] - dt * 34; if (y < 0) y += 45; a[i + 1] = y; a[i + 4] = y + 1.5; } p.needsUpdate = true; yg.position.set(K.x, 0, K.z + K.d * 0.2); }
  if (hvA === 'kar') { const p = kr.geometry.attributes.position, a = p.array; for (let i = 0; i < a.length; i += 3) { a[i + 1] -= dt * (2.6 + (i % 7) * 0.2); a[i] += Math.sin(a[i + 1] * 0.6 + i) * dt * 0.7; if (a[i + 1] < 0) a[i + 1] += 45; } p.needsUpdate = true; kr.position.set(K.x, 0, K.z + K.d * 0.2); }
}
// ---------- kuşatma araçları
export function aracYap(t) {
  const g = new T.Group(), k = new Kit(M), tek = (x, z, r) => { k.cyl('wood', r, r, 0.2, x, r, z, { n: 14, c: 1, rz: Math.PI / 2 }); k.cyl('dark', r * 0.25, r * 0.25, 0.3, x, r, z, { n: 8, c: 1, rz: Math.PI / 2 }); };
  if (t === 'koc') {
    for (const s of [-1, 1]) { for (const z of [-1.4, 1.4]) tek(s * 1.05, z, 0.45); k.bar('bark', V(s * 0.85, 0.5, -2.1), V(s * 0.85, 0.5, 2.1), 0.12); for (const z of [-1.8, 0, 1.8]) k.bar('bark', V(s * 0.85, 0.5, z), V(0, 2.55, z), 0.08); k.add('felt2', new T.PlaneGeometry(4.2, 2.5, 6, 3), s * 0.62, 1.75, 0, { ry: s * Math.PI / 2, rx: -0.68 }); }
    k.bar('bark', V(0, 2.55, -2.1), V(0, 2.55, 2.1), 0.1); g.add(k.done()); const q = new Kit(M); q.bar('kabuk', V(0, 1.15, -1.9), V(0, 1.15, 2.4), 0.24); q.add('iron', new T.ConeGeometry(0.33, 0.8, 9), 0, 1.15, 2.75, { rx: Math.PI / 2 }); q.cyl('iron', 0.28, 0.28, 0.2, 0, 1.15, 2.2, { c: 1, rx: Math.PI / 2 }); const h = q.done(); g.add(h); g.userData.kol = h;
  } else { k.model('mgov', 0, 0, 0, { uz: 90 }); g.add(k.done()); const q = new Kit(M); q.model('mkol', 0, 0, 0, { uz: 90 }); const h = q.done(); h.position.y = 2.5; h.rotation.x = -0.75; g.add(h); g.userData.kol = h; g.scale.setScalar(0.85); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
export const kayaYap = () => { const m = new T.Mesh(rockGeo(61), M.rock); m.castShadow = true; return m; };
export const ekle = (o) => scene.add(o), cikar = (o) => { scene.remove(o); o.traverse((m) => m.geometry?.dispose()); };

// ---------- arazi: çimen, toprak ve yıpranmış yerler tek örtüde karışır
function zeminKur() {
  const n = 210, g = new T.PlaneGeometry(2, 2, n, n); g.rotateX(-Math.PI / 2); const p = g.attributes.position, f = (t) => Math.sign(t) * Math.abs(t) ** 1.35 * 250;
  for (let i = 0; i < p.count; i++) { const x = f(p.getX(i)), z = f(p.getZ(i)); p.setXYZ(i, x, H(x, z), z); } g.computeVertexNormals();
  const cv = document.createElement('canvas'); cv.width = cv.height = MS; mc = cv.getContext('2d'); maske = new T.CanvasTexture(cv); maske.anisotropy = 4;
  const gd = new Uint8Array(256 * 256 * 4); for (let i = 0; i < gd.length; i++) gd[i] = Math.random() * 256; const gur = new T.DataTexture(gd, 256, 256); gur.wrapS = gur.wrapT = T.RepeatWrapping; gur.magFilter = gur.minFilter = T.LinearFilter; gur.needsUpdate = true;
  for (const k of ['cim', 'cim2', 'cimN', 'toprak', 'ayr']) { X[k].anisotropy = Math.min(8, ren.capabilities.getMaxAnisotropy()); X[k].needsUpdate = true; }
  const m = new T.MeshStandardMaterial({ roughness: 0.96 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { tA: { value: X.cim }, tB: { value: X.cim2 }, tD: { value: X.toprak }, tR: { value: X.dag }, tN: { value: X.cimN }, tM: { value: maske }, tZ: { value: X.ayr }, tG: { value: gur }, uKar: uKar, uTep: uTep });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP;varying vec3 wN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;wN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 wP;varying vec3 wN;uniform float uKar;uniform vec3 uTep;uniform sampler2D tA,tB,tD,tR,tN,tM,tZ;vec3 gN;
uniform sampler2D tG;float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tG,(i+f+.5)/256.).r;}`)
      .replace('#include <map_fragment>', `vec2 q=wP.xz;float n1=nz(q*.045),n2=nz(q*.21+7.),n3=nz(q*1.1),n4=nz(q*.017+3.);
vec3 a=texture2D(tA,q*.16).rgb,b=texture2D(tB,q*.05).rgb,zy=texture2D(tZ,q*.31).rgb;float l1=dot(a,vec3(.3,.6,.1)),l3=dot(b,vec3(.3,.6,.1));
vec3 ye=mix(vec3(.034,.086,.014),vec3(.118,.180,.032),n1*.5+n2*.35+n3*.15);ye=mix(ye,vec3(.215,.200,.062),smoothstep(.52,.86,n4*.6+n2*.25+n3*.15)*.55);
vec3 gr=mix(ye*(.4+l1*3.3),a*vec3(.8,1.,.55),.2)*(.78+l3*1.15)*(1.+(zy.r-.5)*1.1);
vec4 mk=vec4(0.);vec2 mu=q/${MA}.+.5;if(mu.x>0.&&mu.x<1.&&mu.y>0.&&mu.y<1.)mk=texture2D(tM,vec2(mu.x,1.-mu.y));
vec3 d1=texture2D(tD,q*.19).rgb,d2=texture2D(tD,vec2(q.y,-q.x)*.071+.37).rgb;vec3 d=mix(d1,d2,.42)*vec3(.62,.52,.385)*(1.+(zy.g-.5)*1.15)*(.74+.46*n2);
float md=smoothstep(.39,.59,mk.r+((n3-.5)*.42+(n2-.5)*.28+(zy.g-.5)*.5)*step(.02,mk.r));
float gol=mk.g;vec3 col=mix(gr,d,md);col=mix(col,vec3(.035,.028,.022),smoothstep(.25,.8,mk.b+(n3-.5)*.4*step(.02,mk.b))*.85);
float sl=smoothstep(.86,.66,wN.y+(n2-.5)*.14);vec3 rk=texture2D(tR,q*.06+wP.y*.05).rgb*1.5;col=mix(col,rk,sl*.9);
float kiy=smoothstep(.1,-.75,wP.y+(n2-.5)*.4);col=mix(col,d*.72,kiy);col*=1.-gol*.5;
if(uTep.z>0.){float te=length(wP.xz-uTep.xy)/uTep.z+(n3-.5)*.16;float tk=smoothstep(1.,.5,te);col=mix(col,vec3(.30,.235,.11)*(.55+l1*2.2),tk*.5);col*=1.-.42*smoothstep(.32,.5,te)*smoothstep(.98,.7,te)*(.45+n2*.8);}if(uKar>.01){float kr=smoothstep(.2,.62,n2*.45+n1*.3+n3*.15+.22-md*.33)*uKar;col=mix(col,vec3(.50,.55,.61)*(.8+l1*1.1),kr*step(-.2,wP.y));}float uz=length(vViewPosition);vec2 t=(texture2D(tN,q*.16).xy*2.-1.)*smoothstep(150.,40.,uz);gN=normalize(wN+vec3(t.x,0.,-t.y)*(.75-.3*md));diffuseColor.rgb=col;`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);');
  };
  const me = zem = new T.Mesh(g, m); me.receiveShadow = true; me.frustumCulled = false; scene.add(me);
}
const U = (v) => (v / MA + 0.5) * MS;
function leke(x, z, r, a, renk = '255,0,0', sy = 1) { const g = mc.createRadialGradient(0, 0, 0, 0, 0, r / MA * MS); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(0.62, `rgba(${renk},${a * 0.7})`); g.addColorStop(1, `rgba(${renk},0)`); mc.save(); mc.globalCompositeOperation = 'lighter'; mc.translate(U(x), U(z)); mc.scale(1, sy); mc.fillStyle = g; mc.beginPath(); mc.arc(0, 0, r / MA * MS, 0, 7); mc.fill(); mc.restore(); }
function patika(ax, az, bx, bz, w = 1.7) { const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.ceil(L / 0.8)), k = (((ax * 7 + bz * 13) % 5) / 5) * L * 0.09; for (let i = 0; i <= n; i++) { const t = i / n, o = Math.sin(t * Math.PI) * k; leke(ax + (bx - ax) * t + (o * (bz - az)) / (L || 1), az + (bz - az) * t - (o * (bx - ax)) / (L || 1), w * (0.85 + 0.3 * ((i * 37) % 10) / 10), 0.34); } }
function boya(ob, R) {
  mc.globalCompositeOperation = 'source-over'; mc.fillStyle = '#000'; mc.fillRect(0, 0, MS, MS);
  leke(0, 4, 13, 0.42); patika(0, R - 3, 0, 74, 3); patika(0, -R + 2, 3, -74, 2.2); patika(0, 6, 0, R, 2.6);
  for (const b of ob) { const r = YAPI[b.k].r; leke(b.x, b.z, r * 1.35, 0.5); patika(b.x, b.z + r * 0.8, 0, Math.max(3, Math.min(R - 6, b.z + r + 3)), 1.3); }
  for (const o of [...agacL, ...orK]) if (Math.abs(o.x) < 75 && Math.abs(o.z) < 75) leke(o.x + 1.6 * o.s, o.z - 1.2 * o.s, 6.5 * o.s, 0.6, '0,255,0'); maske.needsUpdate = true; otSer(ob);
}
// ot kümeleri ve kır çiçekleri: yolların ve yapıların dışına serpilir
let ot = null, cicek = null;
function otKur() {
  const p = [], c = [], n = [], b = (x, z, a, h, w, e) => { const s = Math.sin(a), k = Math.cos(a); p.push(x - k * w, 0, z + s * w, x + k * w, 0, z - s * w, x + s * e, h, z + k * e); c.push(0.62, 0.66, 0.6, 0.62, 0.66, 0.6, 1.45, 1.35, 1.1); for (let i = 0; i < 3; i++) n.push(s * 0.25, 1, k * 0.25); };
  seed(71); for (let i = 0; i < 11; i++) { const a = rr(0, 6.283), r = rr(0, 0.26); b(Math.sin(a) * r, Math.cos(a) * r, a + rr(-0.6, 0.6), rr(0.14, 0.34), rr(0.022, 0.038), rr(0.06, 0.2)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const om = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); om.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
  ot = new T.InstancedMesh(g, om, mob ? 6500 : 9000);
  const y = new T.CircleGeometry(0.055, 6).rotateX(-Math.PI / 2), L = []; for (let i = 0; i < 5; i++) { const a = rr(0, 6.283), r = rr(0.05, 0.45); L.push(y.clone().translate(Math.sin(a) * r, rr(0.16, 0.3), Math.cos(a) * r)); }
  cicek = new T.InstancedMesh(mergeGeometries(L), new T.MeshLambertMaterial(), 420); for (const m of [ot, cicek]) { m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new T.Color()); scene.add(m); }
}
function otSer(ob) {
  if (!ot) otKur(); seed(83); const D = mc.getImageData(0, 0, MS, MS).data, m = new T.Matrix4(), q = new T.Quaternion(), Y = V(0, 1, 0), C = new T.Color(), RENK = ['#f2ead2', '#e8c24a', '#c9483c', '#8f86c9'];
  const ser = (me, sk, renk) => { let n = 0; for (let i = 0; i < me.instanceMatrix.count * 6 && n < me.instanceMatrix.count; i++) { const a = rr(0, 6.283), r = Math.sqrt(rr(0, 1)) * 64, x = Math.sin(a) * r, z = Math.cos(a) * r, f = fbm(x / 7 + 31, z / 7 + 4, 2); if (f < sk - 0.16 + R() * 0.3) continue; const o = ((U(z) | 0) * MS + (U(x) | 0)) * 4; if (D[o] > 55 || D[o + 2] > 40 || H(x, z) < -0.2 || ob.some((b) => Math.hypot(b.x - x, b.z - z) < YAPI[b.k].r * 0.92)) continue; const s = rr(0.75, 1.35); m.compose(V(x, H(x, z) - 0.02, z), q.setFromAxisAngle(Y, rr(0, 6.283)), V(s, s * rr(0.8, 1.2), s)); me.setMatrixAt(n, m); me.setColorAt(n++, renk(C, f)); } me.count = n; me.instanceMatrix.needsUpdate = me.instanceColor.needsUpdate = true; };
  ser(ot, 0.44, (c, f) => c.setRGB(0.15 + rr(0, 0.09), 0.235 + rr(0, 0.07), 0.045)); ser(cicek, 0.56, (c) => c.set(RENK[(R() * 4) | 0]));
}
function irmakKur() {
  const P = [], N = [], UV = [], I = [], n = 90; for (let i = 0; i <= n; i++) { const z = -240 + (480 * i) / n; for (const s of [-1, 1]) { P.push(IRMAK(z) + s * 15, WATER, z); N.push(0, 1, 0); UV.push(s * 1.4, z / 12); } if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I);
  const t = X.cimN.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; su = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#2b5a5c', roughness: 0.1, normalMap: t, normalScale: new T.Vector2(0.22, 0.22), transparent: true, opacity: 0.86, side: T.DoubleSide, envMapIntensity: 1.5 })); su.receiveShadow = true; scene.add(su);
}
let agacL = [];
function ormanKur() {
  seed(29); const L = [], iz = new Map(), en = mob ? 1500 : 2200, say = AGAC.length;
  const acik = (x, z) => Math.abs(Math.hypot(x, z) - 35) < 6.5 || (Math.abs(z - 37) < 6.5 && x > -80 && x < 75) || (Math.abs(x) < 33 && z > 26 && z < 66) || (Math.abs(x) < 9 && z > 60 && z < 130) || (Math.abs(x - 3) < 7 && z < -26 && z > -110), tur = () => { const q = R(); return q < 0.06 ? 5 + ((R() * (say - 5)) | 0) : -1; };
  for (let d = 0; d < 40000 && L.length < en; d++) {
    const a = rr(0, 6.283), r = 38 + 185 * Math.pow(rr(0, 1), 0.8), x = Math.sin(a) * r, z = Math.cos(a) * r, y = H(x, z), f = fbm(x / 24 + 9, z / 24 + 2, 3);
    if (y < 0 || f < 0.5 - 0.1 * sm(45, 95, r) || acik(x, z) || y > 36) continue;
    const g = r < 80 ? 4 : 5.2, k = Math.floor(x / g) + ',' + Math.floor(z / g); if (iz.has(k)) continue; iz.set(k, 1);
    const c = fbm(x / 60 + 40, z / 60, 2), t = tur(); L.push({ x, z, k: t >= 0 ? t : c > 0.5 ? (R() * 3) | 0 : 3 + ((R() * 2) | 0), s: rr(0.42, 0.62) + 0.35 * sm(50, 110, r), c: rr(0.78, 1.08) });
  }
  // çalı öbekleri: küçük meşeler
  for (let i = 0; i < 95; i++) { const a = rr(0, 6.283), r = rr(43.5, 78), x = Math.sin(a) * r, z = Math.cos(a) * r; if (acik(x, z) && Math.abs(x) < 26 || H(x, z) < 0) continue; const n = 1 + ((R() * 4) | 0); for (let j = 0; j < n; j++) L.push({ x: x + rr(-1.8, 1.8), z: z + rr(-1.8, 1.8), k: 3 + ((R() * 2) | 0), s: rr(0.09, 0.19), c: rr(0.75, 1.1) }); }
  agacL = L; orman = makeOrman(scene, ren, X, L, scene.environment, mob);
  // kaya ve çalı kümeleri
  const G = [0, 1, 2, 3].map((i) => rockGeo(40 + i)); for (let i = 0; i < 4; i++) { const n = 26, me = new T.InstancedMesh(G[i], M.rock, n), m = new T.Matrix4(); let k = 0; for (let j = 0; j < 300 && k < n; j++) { const a = rr(0, 6.283), r = rr(37, 130), x = Math.sin(a) * r, z = Math.cos(a) * r, y = H(x, z), s = rr(0.4, r > 60 ? 2.6 : 1.1); if (y < -0.8 || Math.abs(x) < 9) continue; m.compose(V(x, y - s * 0.18, z), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), rr(0, 6)), V(s, s, s)); me.setMatrixAt(k++, m); } me.count = k; me.castShadow = me.receiveShadow = true; scene.add(me); }
}

// ---------- bir obanın görüntüsü
const molG = []; const kok = (l) => (l < 2 ? 0 : l < 3 ? 1 : 2);
function kapiGeo(kt, yuk, tas) { // kapı: iki direk, kiriş, kanatlar
  for (const s of [-1, 1]) { kt.cyl('dark', 0.24, 0.3, yuk + 1.1, s * 2.05, -0.1, 0, { n: 9 }); if (tas) kt.model('skule', s * 2.6, 0, 0, { sx: 0.8, sz: 0.8, sy: 0.62, uz: 60 }); }
  kt.bar('dark', V(-2.5, yuk + 0.75, 0), V(2.5, yuk + 0.75, 0), 0.15); for (let i = 0; i < 9; i++) kt.box('bark', 0.4, yuk, 0.11, -1.68 + i * 0.42, 0, 0.02 * (i % 2)); for (const y of [0.55, yuk - 0.5]) kt.box('dark', 3.8, 0.16, 0.2, 0, y, 0.05);
}
export function yapiGor(b, i = 0, rum = 0) {
  const k = new Kit(M), l = b.l; seed(31 + i * 7);
  if (rum && ['otag', 'cadir', 'kule'].includes(b.k)) { if (b.k === 'otag') { k.model('donjon', 0, 0, 0, { s: 1.06, uz: 60 }); tug(k, -4.2, 3.4, 4); tug(k, 4.2, 3.4, 4); } else if (b.k === 'cadir') k.model('rev' + (i % 3), 0, 0, 0, { s: 0.82, uz: 60 }); else k.model('skule', 0, 0, 0, { s: 1.12, uz: 60 }); }
  else if (b.k === 'cadir') { BUILD.cadir(k, Math.min(l, 5), i); if (l > 2) tug(k, -1.9, 2.2, 2.6 + l * 0.15); if (l > 3) rug(k, 0, 2.9, 1.3, 1.8); }
  else BUILD[b.k](k, b.k === 'otag' ? Math.min(l + cagG.v, 6) : Math.min(l, b.k === 'agil' ? 3 : 4), i);
  const g = k.done(); if (b.k === 'cadir' && !rum) g.scale.setScalar(0.95 + l * 0.035); g.traverse((o) => { if (o.isLOD && o.levels[1]) o.levels[1].distance = 88; }); return g;
}
export class Oba {
  constructor(ob, cit, rum = 0) {
    this.g = new T.Group(); scene.add(this.g); this.ob = ob; this.rum = rum; this.B = []; this.enk = []; this.dus = [];
    ob.forEach((b, i) => this.ekle(b, i)); this.duvar = citParca(cit); this.cit = cit; this.citKur(); havaKur(hvA); boya(ob, 27);
  }
  ekle(b, i) { const g = yapiGor(b, i, this.rum); g.position.set(b.x, 0, b.z); this.g.add(g); this.B[i] = g; return g; }
  yenile(i) { this.g.remove(this.B[i]); this.ekle(this.ob[i], i); this.B[i].userData.dog = 0; }
  boyaYenile() { boya(this.ob, 27); }
  citSil() { for (const m of this.citM || []) { this.g.remove(m); if (m.isInstancedMesh) { m.dispose(); if (kok(this.cit0 ?? this.cit) < 2) m.geometry.dispose(); } else m.traverse((o) => { if (o.isMesh && !o.parent?.parent?.isLOD) o.geometry.dispose(); }); } this.cit0 = this.cit; this.citM = []; }
  citKur() {
    this.citSil(); const D = this.duvar, k = kok(this.cit), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); this.kapiM = {}; seed(5);
    for (const d of D) if (d.kapi) { const kt = new Kit(M); kapiGeo(kt, k ? (k > 1 ? 3.3 : 2.7) : 1.8, k > 1); const g = kt.done(); g.position.set(d.x, 0, d.z); g.rotation.y = d.aci; this.g.add(g); this.citM.push(g); this.kapiM[d.i] = g; }
    this.par = {}; const n = 10, L = D.filter((d) => !d.kapi);
    if (k < 2) {
      const h = k ? 2.75 : 1.65, gv = new T.CylinderGeometry(0.19, 0.22, 1, 7, 1, true), u = gv.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), u.getY(i) * h * 0.75);
      const uc = new T.ConeGeometry(0.19, 0.16, 7, 1, true).translate(0, 0.58, 0); const kaz = new T.InstancedMesh(gv, M.kabuk, L.length * n), tep = new T.InstancedMesh(uc, M.wood, L.length * n), kus = new T.InstancedMesh(new T.CylinderGeometry(0.075, 0.075, 1, 6).rotateZ(Math.PI / 2), M.bark, L.length * 2);
      L.forEach((d, j) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = h + rr(-0.13, 0.16); m4.compose(V(d.ax + (d.bx - d.ax) * t, y / 2 - 0.1, d.az + (d.bz - d.az) * t), q.setFromEuler(e.set(rr(-0.045, 0.045), i * 2, rr(-0.045, 0.045))), V(1, y, 1)); kaz.setMatrixAt(j * n + i, m4); tep.setMatrixAt(j * n + i, m4); }
        for (let i = 0; i < 2; i++) { m4.compose(V(d.x * 0.991, h * (i ? 0.78 : 0.34), d.z * 0.991), q.setFromEuler(e.set(0, d.aci, 0)), V(4.3, 1, 1)); kus.setMatrixAt(j * 2 + i, m4); } this.par[d.i] = [[kaz, j * n, n], [tep, j * n, n], [kus, j * 2, 2]]; });
      for (const m of [kaz, tep, kus]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); this.citM.push(m); }
    } else {
      const ky = 0.92 + 0.07 * (this.cit - 3); for (const [ad, sec] of [['0', 0], ['1', 1]]) {
        const src = yapiKur((this.rum ? 'rsurd' : 'surd') + ad).levels[mob ? 1 : 0].object.children, Q = L.filter((d, j) => j % 2 === sec);
        for (const s of src) { if (s.renderOrder) continue; const im = new T.InstancedMesh(s.geometry, s.material, Q.length); Q.forEach((d, j) => { m4.compose(V(d.x, 0, d.z), q.setFromEuler(e.set(0, d.aci, 0)), V(0.94, ky, 1)); im.setMatrixAt(j, m4); (this.par[d.i] ??= []).push([im, j, 1]); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; this.g.add(im); this.citM.push(im); }
      }
    }
  }
  toz(x, y, z, n, s = 1, renk = 0.42) { for (let i = 0; i < n; i++) duman.emit(x + (Math.random() - 0.5) * 2 * s, y + Math.random() * s, z + (Math.random() - 0.5) * 2 * s, { vx: (Math.random() - 0.5) * 1.6, vy: 0.5 + Math.random() * 1.2, vz: (Math.random() - 0.5) * 1.6, s: 0.9 * s, g: 1.1 * s, l: 1.2 + Math.random(), r: renk * 1.15, G: renk, b: renk * 0.8, a: 0.42 }); }
  duvarYik(d) {
    this.toz(d.x, 0.6, d.z, 12, 1.5); const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
    if (this.kapiM[d.i]) { this.dus.push({ o: this.kapiM[d.i], t: 0, kapi: 1 }); return; }
    if (kok(this.cit) < 2) this.par[d.i].forEach(([im, a, n], s) => { for (let i = 0; i < n; i++) { const g = s === 0 && i % 2 === 0; if (g) m4.compose(V(d.x + (Math.random() - 0.5) * 3.6, 0.17, d.z + (Math.random() - 0.5) * 2.6), q.setFromEuler(e.set(Math.PI / 2, Math.random() * 6, 0, 'YXZ')), V(0.9, 1.5 + Math.random(), 0.9)); else m4.makeScale(0, 0, 0); im.setMatrixAt(a + i, m4); } im.instanceMatrix.needsUpdate = true; });
    else { for (const [im, a] of this.par[d.i]) { m4.makeScale(0, 0, 0); im.setMatrixAt(a, m4); im.instanceMatrix.needsUpdate = true; } this.moloz(d.x, d.z, 1.9, 9); }
  }
  moloz(x, z, r, n) { const m = new T.Matrix4(); for (let j = 0; j < 2; j++) { const im = new T.InstancedMesh(molG[j] ??= rockGeo(50 + j), M.rock, n); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = Math.random() * r, s = 0.22 + Math.random() * 0.5; m.compose(V(x + Math.sin(a) * q, s * 0.1, z + Math.cos(a) * q), new T.Quaternion().setFromEuler(new T.Euler(Math.random(), Math.random() * 6, 0)), V(s, s, s)); im.setMatrixAt(i, m); } im.castShadow = im.receiveShadow = true; this.g.add(im); } }
  yapiYik(i) {
    const b = this.ob[i], r = YAPI[b.k].r; this.toz(b.x, 0.8, b.z, 26, r * 0.62, 0.36); this.dus.push({ o: this.B[i], t: 0, r }); leke(b.x, b.z, r * 1.05, 0.95, '0,0,255'); maske.needsUpdate = true;
    const k = new Kit(M); for (let j = 0; j < 7; j++) { const a = Math.random() * 6.3, q = Math.random() * r * 0.6, x = Math.sin(a) * q, z = Math.cos(a) * q, c = Math.random() * 3; k.bar('coal' in M && j % 3 === 0 ? 'dark' : 'bark', V(x - Math.cos(c) * 1.3, 0.12, z - Math.sin(c) * 1.3), V(x + Math.cos(c) * 1.3, 0.2 + Math.random() * 0.9, z + Math.sin(c) * 1.3), 0.09); }
    const g = k.done(); g.position.set(b.x, 0, b.z); this.g.add(g); if (this.rum) this.moloz(b.x, b.z, r * 0.7, 10); this.enk.push({ x: b.x, z: b.z, r, t: 0 });
  }
  tik(dt) {
    for (let i = this.dus.length; i--;) { const d = this.dus[i]; d.t += dt; if (d.kapi) { d.o.rotation.order = 'YXZ'; d.o.rotation.x = -Math.min(1.5, d.t * d.t * 4); if (d.t > 0.7) this.dus.splice(i, 1); } else { const k = d.t / 1.1; d.o.scale.y = Math.max(0.02, 1 - k * k); d.o.rotation.z = k * 0.12; d.o.position.y = -k * 0.5; if (k >= 1) { d.o.visible = false; this.dus.splice(i, 1); } } }
    for (const e of this.enk) { e.t += dt; if (e.t < 45 && Math.random() < dt * 7) { const a = Math.random() * 6.3, q = Math.random() * e.r * 0.6, x = e.x + Math.sin(a) * q, z = e.z + Math.cos(a) * q; ates.emit(x, 0.2, z, { vy: 1.4, s: 0.9, g: -0.3, l: 0.7, r: 1, G: 0.5, b: 0.15, a: 0.75 }); if (Math.random() < 0.45) duman.emit(x, 1.4, z, { vy: 2.4, vx: 0.5, s: 1.3, g: 1.5, l: 3.4, r: 0.14, G: 0.13, b: 0.12, a: 0.4 }); } }
    for (const g of this.B) if (g && g.userData.dog !== undefined) { const t = (g.userData.dog += dt * 1.9), s0 = g.userData.s0 ??= g.scale.x; if (t >= 1) { g.scale.setScalar(s0); delete g.userData.dog; } else g.scale.setScalar(s0 * (1 - Math.exp(-6 * t) * Math.cos(9 * t))); }
  }
  sil() { this.citSil(); scene.remove(this.g); this.g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); else if (o.isMesh && !o.parent?.parent?.isLOD) o.geometry.dispose(); }); }
}
// gölge haritası yalnız görünen yeri kaplar: yakınlaştıkça gölge keskinleşir
let gB = 0; const SR = V(-62, 78, 40);
export function golgeAyar(K, enboy) { const r = Math.min(62, Math.max(26, K.d * (enboy < 1 ? 0.62 : 0.95))), b = Math.ceil(r / 6) * 6, s = sun.shadow.camera, t = 4; if (b !== gB) { gB = b; s.left = s.bottom = -b; s.right = s.top = b; s.updateProjectionMatrix(); } const x = b >= 60 ? 0 : Math.round(K.x / t) * t, z = b >= 60 ? 6 : Math.round(K.z / t) * t; sun.target.position.set(x, 0, z); sun.position.set(x + SR.x, SR.y, z + SR.z); }
export function suTik(dt) { wind.value += dt; if (su) su.material.normalMap.offset.y -= dt * 0.05; }

// Otağın yanındaki sancak: k görünüş (z zemin, r damga, kn kenar), p damganın çizimi
let snc = null; const sncT = { v: 0 };
export function sancakDik(k, p, x, z) {
  if (snc) { scene.remove(snc); snc.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } }); snc = null; } if (!k) return;
  const c = document.createElement('canvas'); c.width = 160; c.height = 256; const g = c.getContext('2d'); g.fillStyle = k.z; g.beginPath(); g.moveTo(0, 0); g.lineTo(160, 0); g.lineTo(160, 206); g.lineTo(80, 256); g.lineTo(0, 206); g.fill(); if (k.kn) { g.strokeStyle = k.kn; g.lineWidth = 16; g.stroke(); g.fillStyle = k.kn; g.fillRect(0, 0, 160, 12); }
  g.fillStyle = k.r; g.save(); g.translate(20, 48); g.scale(5, 5); g.fill(new Path2D(p)); g.restore(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const m = new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, alphaTest: 0.5, roughness: 0.9 }); m.onBeforeCompile = (s) => { s.uniforms.zmn = sncT; s.vertexShader = 'uniform float zmn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ast = 0.5 - uv.y * 0.5; transformed.z += sin(zmn * 2.6 + uv.y * 5.0 + uv.x * 2.0) * 0.32 * ast;'); };
  const a = new T.MeshStandardMaterial({ color: 0x4a3423, roughness: 0.85 }), s = new T.MeshStandardMaterial({ color: 0xc9983a, roughness: 0.4, metalness: 0.7 }), kt = new T.Group(), bz = new T.Mesh(new T.PlaneGeometry(2.3, 3.7, 6, 10), m), dr = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 8.4, 8), a), kl = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.7, 6).rotateZ(Math.PI / 2), a), tp = new T.Mesh(new T.SphereGeometry(0.24, 12, 8), s);
  dr.position.y = 4.2; kl.position.set(0, 7.7, 0.12); tp.position.y = 8.5; bz.position.set(0, 5.8, 0.2); kt.add(dr, kl, tp, bz); kt.traverse((o) => { if (o.isMesh) o.castShadow = true; }); kt.position.set(x, 0, z); kt.rotation.x = -0.04; snc = kt; scene.add(kt);
}
export const sancakTik = (t) => { sncT.v = t; };
