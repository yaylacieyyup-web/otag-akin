var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.js
var index_exports = {};
__export(index_exports, {
  akinBitir: () => akinBitir,
  boy: () => boy,
  esitle: () => esitle,
  hazine: () => hazine,
  rakip: () => rakip,
  satin: () => satin,
  sil: () => sil,
  sirala: () => sirala2
});
module.exports = __toCommonJS(index_exports);
var import_https = require("firebase-functions/v2/https");
var import_v2 = require("firebase-functions/v2");
var import_app = require("firebase-admin/app");
var import_firestore = require("firebase-admin/firestore");
var import_auth = require("firebase-admin/auth");

// ../kaynak/akin/src/mat.js
var M = globalThis.Math;
var PI = M.PI;
var IKI = PI * 2;
var YAR = PI / 2;
var s0 = (x) => {
  const q = x * x;
  return x * (1 + q * (-1 / 6 + q * (1 / 120 + q * (-1 / 5040 + q * (1 / 362880 + q * (-1 / 39916800 + q / 6227020800))))));
};
var sin = (x) => {
  x -= IKI * M.round(x / IKI);
  if (x > YAR) x = PI - x;
  else if (x < -YAR) x = -PI - x;
  return s0(x);
};
var at0 = (x) => {
  let k = 0;
  if (x > 0.41421356237) {
    x = (x - 1) / (x + 1);
    k = PI / 4;
  }
  const q = x * x;
  let t = 0;
  for (let n = 21; n > 0; n -= 2) t = 1 / n - q * t;
  return k + x * t;
};
var atan2 = (y, x) => {
  const a = M.abs(x), b = M.abs(y);
  if (!a && !b) return 0;
  let r = a > b ? at0(b / a) : YAR - at0(a / b);
  if (x < 0) r = PI - r;
  return y < 0 ? -r : r;
};
var Mat = { PI, abs: M.abs, ceil: M.ceil, floor: M.floor, round: M.round, max: M.max, min: M.min, sqrt: M.sqrt, sin, cos: (x) => sin(x + YAR), atan2, hypot: (x, y) => M.sqrt(x * x + y * y) };
var us = (t, n) => {
  let r = 1;
  for (let i = 0; i < n; i++) r *= t;
  return r;
};

// ../kaynak/akin/src/veri.js
var CIT_R = 27;
var YAPI = {
  otag: { ad: "Bey Ota\u011F\u0131", r: 5, hp: 5200, pay: 5, max: 5, c: { o: 260, y: 200, a: 40 }, d: "Oban\u0131n kalbi. B\xFCy\xFCd\xFCk\xE7e \xF6teki yap\u0131lar da b\xFCy\xFCr. Ak\u0131nda d\xFC\u015Ferse oba yenilir." },
  cadir: { ad: "\xC7ad\u0131r", r: 2.9, hp: 1300, pay: 1, max: 5, c: { o: 60, y: 40 }, d: "Askerler burada bar\u0131n\u0131r. Her seviye 6 askerlik yer a\xE7ar." },
  odun: { ad: "Oduncu Yeri", r: 3.4, hp: 1200, pay: 2, max: 5, c: { o: 50, y: 30 }, d: "Ormandan odun ta\u015F\u0131r." },
  agil: { ad: "A\u011F\u0131l", r: 4.9, hp: 1200, pay: 2, max: 5, c: { o: 70, y: 20 }, d: "S\xFCt, et ve peynir verir." },
  talim: { ad: "Er Meydan\u0131", r: 4.2, hp: 1500, pay: 1, max: 5, c: { o: 90, y: 60 }, d: "\u0130kinci seviyede ok\xE7ular a\xE7\u0131l\u0131r. Her seviye obana n\xF6bet\xE7i, m\u0131zrakl\u0131 ve ok\xE7ulara %5 g\xFC\xE7 katar." },
  tavla: { ad: "At Tavlas\u0131", r: 4.8, hp: 1500, pay: 1, max: 5, c: { o: 140, y: 120, a: 20 }, d: "Atl\u0131 asker yeti\u015Ftirmeni sa\u011Flar. Her seviye atl\u0131lara %5 g\xFC\xE7 katar." },
  demir: { ad: "Demirci", r: 3.3, hp: 1400, pay: 1, max: 5, c: { o: 130, y: 60, a: 30 }, d: "Her seviye b\xFCt\xFCn askerlerin vuru\u015Funu ve z\u0131rh\u0131n\u0131 %8 art\u0131r\u0131r." },
  medrese: { ad: "Medrese", r: 5.4, hp: 2200, pay: 1, max: 5, cag: 1, c: { o: 260, y: 160, a: 60 }, d: "Bilgi evi. Kuruldu\u011Funda ve her seviyede bir t\xF6re puan\u0131 kazand\u0131r\u0131r." },
  darphane: { ad: "Darphane", r: 3.7, hp: 1900, pay: 2, max: 5, cag: 2, c: { o: 420, y: 260, a: 90 }, d: "Devletin kendi ak\xE7esini basar." },
  kule: { ad: "Ok\xE7u Kulesi", r: 2, hp: 1900, pay: 1, max: 5, c: { o: 120, y: 30, a: 15 }, d: "Obaya yakla\u015Fan d\xFC\u015Fmana ok atar." },
  cit: { ad: "Oba \xC7iti", r: 2.4, hp: 620, pay: 0, max: 5, c: { o: 110, a: 10 }, d: "Obay\u0131 \xE7evirir. \xDC\xE7\xFCnc\xFC seviyede ta\u015F duvara d\xF6n\xFC\u015F\xFCr." }
};
var ADET = {
  otag: [1, 1, 1, 1, 1],
  cadir: [2, 3, 4, 5, 6],
  odun: [1, 1, 2, 2, 2],
  agil: [1, 1, 2, 2, 2],
  talim: [1, 1, 1, 1, 1],
  medrese: [0, 0, 1, 1, 1],
  darphane: [0, 0, 0, 0, 1],
  tavla: [0, 1, 1, 1, 1],
  demir: [0, 1, 1, 1, 1],
  kule: [1, 2, 3, 4, 4],
  cit: [1, 1, 1, 1, 1]
};
var seviyeHp = (k, l) => YAPI[k].hp * (1 + 0.38 * (l - 1));
var fiyat = (k, l) => {
  const p = us(1.85, l - 1), c = {};
  for (const q in YAPI[k].c) c[q] = Mat.round(YAPI[k].c[q] * p / 5) * 5;
  return c;
};
var ASKER = {
  yaya: { ad: "M\u0131zrakl\u0131", cok: "m\u0131zrakl\u0131", hp: 135, dm: 15, v: 3.1, me: 1.9, sure: 1.5, gor: 9, bina: 1, ust: ["atli", "atok"], c: { y: 10 }, d: "Atl\u0131y\u0131 durdurur, ah\u015Fap \xE7iti ve yap\u0131y\u0131 iyi y\u0131kar." },
  okcu: { ad: "Ok\xE7u", cok: "ok\xE7u", hp: 78, dm: 12, v: 3.1, me: 19, sure: 2.4, gor: 20, bina: 0.3, ust: ["yaya", "kapi"], ok: 1, c: { y: 8, o: 6 }, d: "Uzaktan m\u0131zrakl\u0131y\u0131 eritir. Yan\u0131na atl\u0131 gelirse dayanamaz." },
  atli: { ad: "Atl\u0131", cok: "atl\u0131", hp: 140, dm: 18, v: 7.2, me: 2.4, sure: 1.5, gor: 12, bina: 0.6, ust: ["okcu", "atok"], at: 1, c: { y: 20, a: 4 }, d: "H\u0131zla dalar, ok\xE7uyu da\u011F\u0131t\u0131r. M\u0131zrakl\u0131ya kar\u015F\u0131 zay\u0131ft\u0131r." },
  atok: { ad: "Atl\u0131 Ok\xE7u", cok: "atl\u0131 ok\xE7u", hp: 115, dm: 13, v: 7.4, me: 16, sure: 2.1, gor: 18, bina: 0.25, ust: ["yaya", "kapi"], ok: 1, at: 1, c: { y: 24, o: 6, a: 6 }, d: "At \xFCst\xFCnde ok atar, vurup yer de\u011Fi\u015Ftirir. Surun \xF6n\xFCnde i\u015Fe yaramaz." },
  kapi: { ad: "Kap\u0131kulu", cok: "kap\u0131kulu", hp: 230, dm: 23, v: 3, me: 1.8, sure: 1.35, gor: 9, bina: 1.3, ust: ["yaya", "okcu"], c: { y: 30, a: 14 }, d: "Devletin a\u011F\u0131r z\u0131rhl\u0131 eri. Pahal\u0131d\u0131r, zor d\xFC\u015Fer." },
  koc: { ad: "Ko\xE7ba\u015F\u0131", cok: "ko\xE7ba\u015F\u0131", hp: 1500, dm: 330, v: 1.9, me: 2.6, sure: 2.6, gor: 0, bina: 1, ust: [], arac: 1, c: { o: 140, a: 25 }, d: "Kap\u0131y\u0131 ve suru k\u0131rar, oka dayan\u0131kl\u0131d\u0131r. Yan\u0131nda asker olmazsa yak\u0131l\u0131r." },
  man: { ad: "Manc\u0131n\u0131k", cok: "manc\u0131n\u0131k", hp: 650, dm: 260, v: 1.7, me: 37, sure: 5.2, gor: 0, bina: 1, ust: [], arac: 1, ok: 1, tas: 1, c: { o: 200, a: 45 }, d: "Sur ard\u0131na kaya atar. Ataca\u011F\u0131 yeri parma\u011F\u0131nla se\xE7ersin." }
};
var ERLER = ["yaya", "okcu", "atli", "atok", "kapi"];
var ARACLAR = ["koc", "man"];
var HEP = [...ERLER, ...ARACLAR];
var USTUN = 1.75;
var BOLUK = 14;
var DUZEN = {
  saf: { ad: "Saf", d: "D\xFCz s\u0131ra, dengeli" },
  kalkan: { ad: "Kalkan", d: "Oktan yar\u0131dan az yara, yava\u015F y\xFCr\xFCr" },
  kama: { ad: "Kama", d: "H\u0131zl\u0131 dalar, sert vurur, \xE7ok yara al\u0131r" },
  hilal: { ad: "Hilal", d: "Geni\u015F yay, duran ok\xE7u daha sert atar" }
};
var KOMUTAN = {
  tunga: { ad: "Tunga", t: "yaya", tip: "kTunga", guc: "Kalkan duvar\u0131", ks: "Kalkan", d: "Sekiz saniye askerlerin yar\u0131dan az yara al\u0131r.", bekle: 38, sure: 8 },
  aybars: { ad: "Aybars", t: "atli", tip: "kAybars", guc: "Y\u0131ld\u0131r\u0131m ak\u0131n\u0131", ks: "Ak\u0131n", d: "Sekiz saniye askerlerin \xE7ok h\u0131zl\u0131 ko\u015Far, sert vurur.", bekle: 38, sure: 8 },
  sungur: { ad: "Sungur", t: "okcu", tip: "kSungur", guc: "Ok ya\u011Fmuru", ks: "Ya\u011Fmur", d: "En yak\u0131n d\xFC\u015Fmanlar\u0131n \xFCst\xFCne ok ya\u011Fd\u0131r\u0131r.", bekle: 34, sure: 3, ac: "boztepe" },
  bozan: { ad: "Bozan", t: "yaya", tip: "kBozan", guc: "Sur y\u0131kan", ks: "Y\u0131k\u0131m", d: "Sekiz saniye yap\u0131lara ve sura iki bu\xE7uk kat vurursunuz.", bekle: 40, sure: 8, ac: "akcapinar" },
  kutlu: { ad: "Kutlu", t: "yaya", tip: "kKutlu", guc: "K\u0131m\u0131z molas\u0131", ks: "K\u0131m\u0131z", d: "B\xFCt\xFCn askerlerin yaralar\u0131n\u0131n yar\u0131s\u0131n\u0131 sarar.", bekle: 45, sure: 2, ac: "demirkaya" }
};
var ALP_EN = 10;
var kusamF = (l) => ({ a: 40 * (l + 1) * (l + 1), o: 60 * (l + 1) });
var TORE = {
  mizrak: { ad: "M\u0131zrak t\xF6resi", d: "M\u0131zrakl\u0131 ve kap\u0131kuluna %6 g\xFC\xE7", t: ["yaya", "kapi"], g: 0.06 },
  yay: { ad: "Yay t\xF6resi", d: "Ok\xE7u ve atl\u0131 ok\xE7uya %6 g\xFC\xE7", t: ["okcu", "atok"], g: 0.06 },
  at: { ad: "At t\xF6resi", d: "Atl\u0131 ve atl\u0131 ok\xE7uya %6 g\xFC\xE7", t: ["atli", "atok"], g: 0.06 },
  kusat: { ad: "Ku\u015Fatma t\xF6resi", d: "Ko\xE7ba\u015F\u0131 ve manc\u0131n\u0131\u011Fa %15 g\xFC\xE7", t: ["koc", "man"], g: 0.15 },
  yurt: { ad: "Yurt t\xF6resi", d: "B\xFCt\xFCn \xFCretime %12" },
  sur: { ad: "Sur t\xF6resi", d: "Kulelerine %15, \xE7itine %12 dayan\u0131kl\u0131l\u0131k" }
};
var TORE_EN = 5;
var OBA = [
  {
    id: "cakal",
    ad: "\xC7akal Yata\u011F\u0131",
    yer: "Kuru derenin a\u011Fz\u0131",
    d: "Yol kesenlerin da\u011F\u0131n\u0131k kona\u011F\u0131. \xC7iti al\xE7ak, kulesi yok.",
    guc: 0.75,
    cit: 1,
    hx: 29,
    hy: 72,
    od: { o: 160, y: 150, a: 40 },
    y: [["otag", 1, 0, -9], ["cadir", 1, -10, 2], ["cadir", 1, 10, 1], ["agil", 1, -13, -12], ["odun", 1, 13, -11]],
    as: [["yaya", 7, 0, 5], ["okcu", 4, 5, -2]]
  },
  {
    id: "boztepe",
    ad: "Boztepe Obas\u0131",
    yer: "\xC7\u0131plak tepenin ete\u011Fi",
    d: "Tek kuleli k\xFC\xE7\xFCk bir oba. Ok\xE7ular\u0131 kap\u0131y\u0131 g\xF6zler.",
    guc: 0.95,
    cit: 1,
    hx: 49,
    hy: 60,
    on: "cakal",
    ar: [["tepe", 19, 41, 11]],
    od: { o: 260, y: 240, a: 70 },
    y: [["otag", 2, 0, -11], ["cadir", 2, -11, -3], ["cadir", 1, 11, -3], ["cadir", 1, -14, 7], ["agil", 1, 14, 8], ["odun", 2, -11, -15], ["talim", 1, 12, -14], ["kule", 1, 6, 16]],
    as: [["yaya", 10, -3, 8], ["okcu", 8, 4, 6]]
  },
  {
    id: "akcapinar",
    ad: "Ak\xE7ap\u0131nar",
    yer: "P\u0131narl\u0131 ova",
    d: "At yeti\u015Ftiren zengin bir oba. Atl\u0131lar\u0131 kap\u0131dan \xE7\u0131k\u0131p \xFCst\xFCne gelir.",
    guc: 1.1,
    cit: 2,
    hx: 76,
    hy: 52,
    on: "boztepe",
    ar: [["cay", 0, 36.5]],
    od: { o: 380, y: 520, a: 130 },
    y: [["otag", 3, 0, -10], ["cadir", 2, -10, 0], ["cadir", 2, 10, 0], ["cadir", 2, -17, 5], ["agil", 3, 14, 10], ["agil", 2, -13, -13], ["tavla", 2, 14, -11], ["odun", 1, -9, 15], ["kule", 2, 5, 19], ["kule", 1, -20, -4]],
    as: [["yaya", 12, 0, 7], ["okcu", 9, 5, 4], ["atli", 10, -2, 14, 1]]
  },
  {
    id: "demirkaya",
    ad: "Demirkaya",
    yer: "Maden bo\u011Faz\u0131",
    d: "Demircileri \xFCnl\xFCd\xFCr. Z\u0131rhlar\u0131 kal\u0131n, \xE7iti y\xFCksek k\xFCt\xFCktendir.",
    guc: 1.32,
    cit: 2,
    hx: 38,
    hy: 27,
    on: "akcapinar",
    hv: "yagmur",
    ar: [["orman", -20, 38, 9]],
    od: { o: 700, y: 560, a: 260 },
    y: [["otag", 4, 0, -12], ["cadir", 3, -10, -4], ["cadir", 3, 10, -4], ["cadir", 2, -17, 4], ["cadir", 2, 17, 4], ["demir", 3, -9, 6], ["talim", 3, 8, 6], ["agil", 2, 15, -14], ["odun", 3, -14, -14], ["kule", 3, 5, 19], ["kule", 3, -5, 19], ["kule", 2, 0, -21.5]],
    as: [["yaya", 12, -4, 12], ["yaya", 12, 4, 12], ["okcu", 12, 0, 1], ["atli", 8, 0, 15, 1]]
  },
  {
    id: "karahisar",
    ad: "Karata\u015F Hisar\u0131",
    yer: "Tekfurun s\u0131n\u0131r\u0131",
    d: "Ta\u015F surlu Bizans hisar\u0131. Ok\xE7u dolu bur\xE7lar\u0131 var, son ve en zorlu ak\u0131n bu.",
    guc: 1.2,
    cit: 4,
    rum: 1,
    hx: 74,
    hy: 15,
    on: "demirkaya",
    hv: "sis",
    ar: [["tepe", -20, 41, 11], ["orman", 21, 39, 8]],
    od: { o: 1100, y: 1e3, a: 520 },
    y: [["otag", 5, 0, -9], ["cadir", 4, -11, -2], ["cadir", 4, 11, -2], ["cadir", 4, -9, 8], ["cadir", 3, 9, 8], ["demir", 4, -14, -12], ["talim", 4, 14, -12], ["odun", 3, 18, 6], ["kule", 4, 5.5, 19], ["kule", 4, -5.5, 19], ["kule", 4, 21, -2], ["kule", 4, -21, -2]],
    as: [["yaya", 12, -4, 13], ["yaya", 12, 4, 13], ["yaya", 10, 0, 0], ["okcu", 12, 0, 6], ["okcu", 8, 0, -17], ["atli", 12, 0, 16, 1]]
  }
];
var YERLER = [
  {
    id: "koru",
    ad: "Karaa\u011Fa\xE7 Korusu",
    yer: "Ulu a\u011Fa\xE7lar\u0131n g\xF6lgesi",
    d: "K\xFC\xE7\xFCk bir oduncu kona\u011F\u0131.",
    gel: { o: 14 },
    gd: "Dakikada 14 odun",
    guc: 0.7,
    cit: 1,
    hx: 14,
    hy: 60,
    ar: [["orman", -19, 39, 8]],
    od: { o: 120, y: 40, a: 10 },
    y: [["otag", 1, 0, -6], ["odun", 1, -10, 2], ["odun", 1, 10, 0]],
    as: [["yaya", 6, 0, 5]]
  },
  {
    id: "otlak",
    ad: "Sar\u0131\xE7ay\u0131r",
    yer: "R\xFCzg\xE2rl\u0131 d\xFCzl\xFCk",
    d: "S\xFCr\xFCs\xFC bol bir yaylak.",
    gel: { y: 14 },
    gd: "Dakikada 14 yiyecek",
    guc: 0.85,
    cit: 1,
    hx: 41,
    hy: 89,
    on: "cakal",
    od: { o: 40, y: 200, a: 20 },
    y: [["otag", 1, 0, -10], ["agil", 1, -11, 3], ["agil", 2, 11, 3], ["cadir", 1, 12, -9]],
    as: [["yaya", 7, 0, 6], ["atli", 5, 0, 14, 1]]
  },
  {
    id: "maden",
    ad: "Bak\u0131r Oca\u011F\u0131",
    yer: "K\u0131z\u0131l kayalar",
    d: "Oca\u011F\u0131 bir kule bekler.",
    gel: { a: 5 },
    gd: "Dakikada 5 ak\xE7e",
    guc: 0.95,
    cit: 2,
    hx: 63,
    hy: 79,
    on: "boztepe",
    ar: [["tepe", 20, 41, 11]],
    od: { o: 150, y: 60, a: 120 },
    y: [["otag", 2, 0, -10], ["demir", 1, -9, 2], ["odun", 2, 10, 0], ["kule", 2, 5, 17]],
    as: [["yaya", 12, 0, 6], ["okcu", 6, 3, 0]]
  },
  {
    id: "yilki",
    ad: "Y\u0131lk\u0131 Otla\u011F\u0131",
    yer: "Sisli dere yata\u011F\u0131",
    d: "Yabani atlar\u0131n yurdu. Atl\u0131lar\u0131 \xE7evik olur.",
    gel: {},
    gd: "Atl\u0131lar\u0131na %8 g\xFC\xE7",
    guc: 1,
    cit: 1,
    hx: 24,
    hy: 43,
    on: "boztepe",
    hv: "sis",
    ar: [["cay", 0, 37]],
    od: { o: 80, y: 260, a: 60 },
    y: [["otag", 2, 0, -9], ["tavla", 2, -12, 3], ["tavla", 1, 12, 3], ["cadir", 2, 13, -11]],
    as: [["yaya", 8, 0, 4], ["atli", 12, 0, 14, 1]]
  },
  {
    id: "kervan",
    ad: "Kervan Kona\u011F\u0131",
    yer: "\u0130pek yolu kav\u015Fa\u011F\u0131",
    d: "Yolu tutan paral\u0131 askerler var.",
    gel: { a: 8 },
    gd: "Dakikada 8 ak\xE7e",
    guc: 1.15,
    cit: 2,
    hx: 84,
    hy: 67,
    on: "akcapinar",
    od: { o: 200, y: 200, a: 260 },
    y: [["otag", 3, 0, -10], ["cadir", 2, -11, 1], ["cadir", 2, 11, 1], ["kule", 2, -6, 17], ["kule", 2, 6, 17]],
    as: [["yaya", 12, 0, 8], ["okcu", 10, 0, 2], ["atok", 8, 0, 14, 1]]
  },
  {
    id: "oren",
    ad: "Eski \xD6ren",
    yer: "Y\u0131k\u0131k s\xFCtunlar",
    d: "Bilgelerin eski yurdu. Saklad\u0131klar\u0131 t\xF6re sana kal\u0131r.",
    gel: {},
    gd: "\xDC\xE7 t\xF6re puan\u0131",
    guc: 1.2,
    cit: 2,
    hx: 61,
    hy: 43,
    on: "akcapinar",
    hv: "yagmur",
    ar: [["orman", 20, 39, 9]],
    od: { o: 260, y: 160, a: 120 },
    y: [["otag", 3, 0, -9], ["medrese", 2, -13, 4], ["cadir", 2, 12, 2], ["kule", 3, 5, 18]],
    as: [["yaya", 12, -4, 11], ["okcu", 12, 4, 3]]
  },
  {
    id: "tuzla",
    ad: "Ak Tuzla",
    yer: "Karl\u0131 tuz g\xF6l\xFC k\u0131y\u0131s\u0131",
    d: "K\u0131\u015F\u0131n bile para eden tuzun ba\u015F\u0131.",
    gel: { y: 16, a: 6 },
    gd: "Dakikada 16 yiyecek, 6 ak\xE7e",
    guc: 1.35,
    cit: 3,
    hx: 16,
    hy: 20,
    on: "demirkaya",
    hv: "kar",
    ar: [["tepe", -20, 41, 10]],
    od: { o: 400, y: 500, a: 240 },
    y: [["otag", 4, 0, -10], ["cadir", 3, -11, -1], ["cadir", 3, 11, -1], ["agil", 3, -13, -13], ["kule", 3, 5, 19], ["kule", 3, -5, 19]],
    as: [["yaya", 13, -4, 11], ["yaya", 13, 4, 11], ["okcu", 12, 0, 3]]
  }
];
var HEDEF = [...OBA, ...YERLER];
var hedef = (id) => HEDEF.find((o) => o.id === id);
var obaAc = (o) => ({ ...o, y: o.y.map(([k, l, x, z]) => ({ k, l, x, z })), as: o.as.map(([t, n, x, z, akinci]) => ({ t, n, x, z, akinci: akinci || 0 })), ar: (o.ar || []).map(([t, x, z, r]) => ({ t, x, z, r })) });
var YENI = () => ({
  v: 1,
  t: Date.now(),
  o: 260,
  y: 260,
  a: 60,
  cit: 1,
  er: { yaya: 12, okcu: 0, atli: 0, atok: 0, kapi: 0, koc: 0, man: 0 },
  kom: "tunga",
  alp: {},
  tore: {},
  tp: 0,
  cag: 0,
  yer: {},
  yil: {},
  toy: { h: 0 },
  gl: 0,
  sy: { ak: 0, as: 0, ya: 0, bs: 0, ta: 0 },
  bs: 0,
  bsT: 420,
  bsN: 0,
  is: 0,
  akin: 0,
  ses: 1,
  ilk: 1,
  ob: [{ k: "otag", l: 1, x: 0, z: -9 }, { k: "cadir", l: 1, x: -10, z: 0 }, { k: "odun", l: 1, x: 12, z: -10 }, { k: "agil", l: 1, x: -14, z: -12 }]
});
var yerEn = (s) => 84 + 12 * s.cag;
var erSay = (s) => ERLER.reduce((t, k) => t + s.er[k], 0);
var yerHesap = (s) => Mat.min(yerEn(s), 6 + 12 * s.cag + 6 * s.ob.filter((b) => b.k === "cadir").reduce((t, b) => t + b.l, 0));
var topl = (s, k) => s.ob.filter((b) => b.k === k).reduce((t, b) => t + b.l, 0);
var enb = (s, k) => s.ob.reduce((t, b) => b.k === k ? Mat.max(t, b.l) : t, 0);
var seviye = enb;
var tor = (s, k) => s.tore[k] || 0;
var uretim = (s) => {
  const g = 1 + 0.12 * tor(s, "yurt"), u = { o: 6 + 16 * topl(s, "odun"), y: 6 + 16 * topl(s, "agil"), a: 2 * enb(s, "otag") + 8 * enb(s, "darphane") };
  for (const y of YERLER) if (s.yer[y.id]) for (const k in y.gel) u[k] += y.gel[k];
  for (const k in u) u[k] = Mat.round(u[k] * g);
  return u;
};
var ambar = (s) => Mat.round(800 * us(1.68, enb(s, "otag") - 1) / 50) * 50;
var alpS = (s, k) => s.alp[k] || { l: 1, x: 0, kl: 0, zr: 0, at: 0 };
function gucler(s) {
  const p = alpS(s, s.kom), g = 1 + 0.08 * enb(s, "demir") + 0.015 * (p.l - 1) + 0.03 * p.at, ya = 0.05 * Mat.max(0, enb(s, "talim") - 1), at = 0.05 * Mat.max(0, enb(s, "tavla") - 1) + (s.yer.yilki ? 0.08 : 0);
  const c = { yaya: g + ya, okcu: g + ya, kapi: g + ya, atli: g + at, atok: g + at, koc: g, man: g };
  for (const k in TORE) for (const t of TORE[k].t || []) c[t] += TORE[k].g * tor(s, k);
  return c;
}
var alpGuc = (s) => {
  const p = alpS(s, s.kom);
  return { hp: 1 + 0.12 * (p.l - 1) + 0.2 * p.zr, dm: 1 + 0.12 * (p.l - 1) + 0.25 * p.kl, sure: 1 + 0.04 * (p.l - 1) };
};
var savunma = (s) => ({ kule: 1 + 0.15 * tor(s, "sur") + 0.08 * enb(s, "demir"), cit: 1 + 0.12 * tor(s, "sur") });
function kendiOba(s, ordu) {
  const t = enb(s, "talim"), as = [], sv = savunma(s);
  if (t) as.push({ t: "yaya", n: Mat.min(12, 3 * t), x: 0, z: 6, akinci: 0, nob: 1 });
  if (t > 1) as.push({ t: "okcu", n: Mat.min(12, 2 * t), x: 0, z: 0, akinci: 0, nob: 1 });
  if (ordu) {
    let i = 0;
    const yr = [[-5, 15], [6, 15], [-11, 8], [11, 8], [0, 19], [-15, 15], [15, 15], [0, 11], [-18, 4], [18, 4]];
    for (const k of ERLER) {
      let n = ordu[k];
      const b = Mat.ceil(n / BOLUK);
      for (let j = 0; j < b; j++) {
        const q = Mat.ceil(n / (b - j));
        n -= q;
        const [x, z] = yr[i++ % yr.length];
        as.push({ t: k, n: q, x, z, akinci: 0 });
      }
    }
  }
  return { id: "kendi", ad: "Kendi oban", cit: s.cit, citK: sv.cit, kuleK: sv.kule, guc: gucler(s).yaya, y: s.ob.map((b) => ({ ...b })), as, od: {}, ar: [] };
}
function sigar(ob, k, x, z, i = -1) {
  if (Mat.hypot(x, z) > CIT_R - YAPI[k].r - 1.6) return false;
  if (Mat.abs(x) < 2.4 + YAPI[k].r * 0.6 && Mat.abs(z) > CIT_R - 7) return false;
  return ob.every((b, j) => j === i || Mat.hypot(b.x - x, b.z - z) >= (YAPI[b.k].r + YAPI[k].r) * 0.93);
}

// ../kaynak/akin/src/kayit.js
var say = (v, a, b, y) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : y;
function temizle(j) {
  if (!j || j.v !== 1 || !Array.isArray(j.ob)) return null;
  const s = YENI(), n = {};
  const ob = j.ob.filter((b) => b && b.k !== "cit" && Object.hasOwn(YAPI, b.k) && Number.isFinite(b.x) && Number.isFinite(b.z) && (n[b.k] = (n[b.k] || 0) + 1) <= ADET[b.k][4]).map((b) => ({ k: b.k, l: Math.round(say(b.l, 1, 5, 1)), x: b.x, z: b.z }));
  if (!ob.some((b) => b.k === "otag")) return null;
  s.ob = ob;
  for (const k of ["o", "y", "a"]) s[k] = say(j[k], 0, 1e6, 0);
  s.t = say(j.t, 0, Date.now(), Date.now());
  s.cit = Math.round(say(j.cit, 1, 5, 1));
  for (const k in s.er) s.er[k] = Math.round(say(j.er?.[k], 0, ASKER[k].arac ? 2 : 120, 0));
  s.kom = Object.hasOwn(KOMUTAN, j.kom) ? j.kom : "tunga";
  for (const o of OBA) if (j.yil?.[o.id]) s.yil[o.id] = Math.round(say(j.yil[o.id], 1, 3, 1));
  for (const o of YERLER) if (j.yer?.[o.id]) s.yer[o.id] = 1;
  s.cag = Math.round(say(j.cag, 0, 2, 0));
  for (const k in KOMUTAN) if (j.alp?.[k]) {
    const q = j.alp[k];
    s.alp[k] = { l: Math.round(say(q.l, 1, ALP_EN, 1)), x: Math.round(say(q.x, 0, 1e5, 0)) };
    for (const e of ["kl", "zr", "at"]) s.alp[k][e] = Math.round(say(q[e], 0, 5, 0));
  }
  for (const k in TORE) if (j.tore?.[k]) s.tore[k] = Math.round(say(j.tore[k], 0, TORE_EN, 0));
  s.tp = Math.round(say(j.tp, 0, 999, Object.values(s.yil).reduce((t, v) => t + v, 0)));
  s.bsN = Math.round(say(j.bsN, 0, 999, 0));
  s.bsT = Math.max(150, say(j.bsT, 0, 3600, 420));
  s.gl = Math.round(say(j.gl, 0, 1e9, 0));
  for (const k in s.sy) s.sy[k] = Math.round(say(j.sy?.[k], 0, 1e6, 0));
  if (j.toy) {
    s.toy.h = Math.round(say(j.toy.h, 0, 1e5, 0));
    for (const k of ["ok", "gur", "at"]) if (j.toy[k] !== void 0) s.toy[k] = Math.round(say(j.toy[k], 0, 3, 0));
    if (j.toy.b) s.toy.b = 1;
  }
  s.is = Math.round(say(j.is, 0, 99, 0));
  s.akin = Math.round(say(j.akin, 0, 1e6, 0));
  s.ses = j.ses ? 1 : 0;
  s.ilk = j.ilk ? 1 : 0;
  return s;
}

// ../kaynak/akin/src/arazi.js
var cayZ = (c, x) => c.z + 2.6 * Mat.sin(x / 10) + 1.2 * Mat.sin(x / 4.3 + 1);

// ../kaynak/akin/src/savas.js
var ADIM = 1 / 30;
var KARE = 1.5;
var N = 84;
var YARI = N * KARE / 2;
var hucre = (x, z) => {
  const i = Mat.min(N - 1, Mat.max(0, Mat.floor((x + YARI) / KARE)));
  const j = Mat.min(N - 1, Mat.max(0, Mat.floor((z + YARI) / KARE)));
  return j * N + i;
};
var mx = (c) => c % N * KARE - YARI + KARE / 2;
var mz = (c) => Mat.floor(c / N) * KARE - YARI + KARE / 2;
var uz = (a, b) => Mat.hypot(a.x - b.x, a.z - b.z);
function citParca(l, R = CIT_R, g = 1) {
  const n = Mat.round(2 * Mat.PI * R / 4 / 2) * 2, L = [];
  for (let i = 0; i < n; i++) {
    const a = (i - 0.5) / n * 2 * Mat.PI, b = (i + 0.5) / n * 2 * Mat.PI, o = i / n * 2 * Mat.PI;
    const kapi = i === 0 || i === n / 2;
    const hp = seviyeHp("cit", l) * (kapi ? 1.3 : 1) * g;
    L.push({ i, ax: Mat.sin(a) * R, az: Mat.cos(a) * R, bx: Mat.sin(b) * R, bz: Mat.cos(b) * R, x: Mat.sin(o) * R, z: Mat.cos(o) * R, aci: o, kapi, hp, mx: hp });
  }
  return L;
}
var Savas = class {
  // oba: {y, as, cit, guc, ar, hv} · ordu: {tür: sayı} saldıran · ek: {carp: oyuncunun tür gücü, kom, komG, savun, rakip, arka, tohum, sure}
  // Saldıran hep 0. taraf, savunan 1. taraftır; oy oyuncunun hangi tarafta olduğudur.
  constructor(oba, ordu, ek2 = {}) {
    this.oba = oba;
    this.ek = ek2;
    this.t = 0;
    this.adim = 0;
    this.sure = ek2.sure || 210;
    this.basladi = false;
    this.bitti = null;
    this.r = (ek2.tohum || 1) % 2147483647 || 1;
    this.olay = [];
    this.kayit = [];
    this.ok = [];
    this.oy = ek2.savun ? 1 : 0;
    this.carp = ek2.carp || {};
    this.rakip = ek2.savun ? ek2.rakip || 1 : oba.guc || 1;
    this.kuleG = oba.kuleK || (ek2.savun ? 1 : oba.guc || 1);
    this.hv = ek2.hv || oba.hv || "acik";
    this.ar = oba.ar || [];
    this.cayi = this.ar.find((a) => a.t === "cay");
    this.kom = ek2.kom || null;
    this.gucT = 0;
    this.gucB = 0;
    this.harita = 0;
    this.yapi = oba.y.map((b, i) => {
      const hp = seviyeHp(b.k, b.l);
      return { i, k: b.k, l: b.l, x: b.x, z: b.z, r: YAPI[b.k].r, hp, mx: hp, cd: 0 };
    });
    this.duvar = citParca(oba.cit, CIT_R, oba.citK || 1);
    this.binaK = new Int16Array(N * N);
    this.duvarK = new Int16Array(N * N);
    for (let c = 0; c < N * N; c++) {
      const p = { x: mx(c), z: mz(c) };
      for (const b of this.yapi) if (uz(p, b) < b.r * 0.92) this.binaK[c] = b.i + 1;
      for (const d of this.duvar) {
        const vx = d.bx - d.ax, vz = d.bz - d.az, t = Mat.max(0, Mat.min(1, ((p.x - d.ax) * vx + (p.z - d.az) * vz) / (vx * vx + vz * vz)));
        if (Mat.hypot(p.x - d.ax - vx * t, p.z - d.az - vz * t) < 1.07) this.duvarK[c] = d.i + 1;
      }
    }
    this.er = [];
    this.boluk = [];
    const L = [];
    for (const t of HEP) {
      let n = ordu[t] || 0;
      const k = ASKER[t].arac ? n : Mat.ceil(n / BOLUK);
      for (let i = 0; i < k; i++) {
        const q = Mat.ceil(n / (k - i));
        L.push([t, q]);
        n -= q;
      }
    }
    const sira = { kapi: 44.5, yaya: 48, okcu: 52.5, atli: 48, atok: 53, koc: 41, man: 56 };
    for (const t of HEP) {
      const g = L.filter((q) => q[0] === t);
      g.forEach(([, n], i) => {
        let x = (i - (g.length - 1) / 2) * 11.5;
        if (t === "atli") x = (i % 2 ? -1 : 1) * (18 + 9 * Mat.floor(i / 2));
        if (t === "atok") x = (i % 2 ? 1 : -1) * (20 + 9 * Mat.floor(i / 2));
        const ark = ek2.arka && !ASKER[t].arac && (t === "atli" || i % 2);
        this.bolukKur(0, t, n, x, ark ? -sira[t] : sira[t], ark ? 0 : Mat.PI);
      });
    }
    for (const a of oba.as) this.bolukKur(1, a.t, a.n, a.x, a.z, 0, a.akinci).nob = a.nob;
    const BZ = this.boluk.filter((b) => b.taraf === this.oy && !b.nob && !ASKER[b.t].arac), kb = BZ.find((q) => q.t === KOMUTAN[this.kom]?.t) || BZ[0];
    if (this.kom && kb) {
      const u = kb.L[0], g = ek2.komG || { hp: 1, dm: 1, sure: 1 };
      u.kom = this.kom;
      u.hp = u.mx = u.mx * 6 * g.hp;
      u.dm *= 2 * g.dm;
      this.komEr = u;
      this.komSure = g.sure;
      this.don_ = { kor: g.kor || 0, sav: g.sav || 0, oz: g.oz || "", n: 0 };
    }
    this.n0 = this.er.filter((u) => u.taraf === this.oy && !u.g.nob && !u.K.arac).length;
    if (ek2.savun) {
      this.basladi = true;
      for (const b of this.boluk) if (!b.taraf) b.emir = { tip: "hucum" };
    }
  }
  zar() {
    return (this.r = this.r * 16807 % 2147483647) / 2147483647;
  }
  bolukKur(taraf, t, n, x, z, yon, akinci = 0) {
    const K = ASKER[t], ara = K.at ? 2.5 : 1.45, sr = Mat.max(3, Mat.ceil(Mat.sqrt(n * 2.2)));
    const b = { i: this.boluk.length, taraf, t, x, z, ex: x, ez: z, yon, akinci, dz: "saf", L: [], n0: n, emir: { tip: "dur" }, alan: null, eski: -1, uyan: 0 };
    const guc = taraf === this.oy ? this.carp[t] || 1 : this.rakip;
    for (let i = 0; i < n; i++) {
      const s = Mat.floor(i / sr), m = Mat.min(sr, n - s * sr), ox = (i % sr - (m - 1) / 2) * ara, oz = -s * ara * 1.1;
      const c = Mat.cos(yon), q = Mat.sin(yon), px = x + c * ox + q * oz, pz = z - q * ox + c * oz;
      const u = { i: this.er.length, taraf, t, K, g: b, ox, oz, x: px, z: pz, px, pz, yaw: yon, pyaw: yon, hiz: 0, sp: 0, v: K.v * (0.94 + 0.12 * this.zar()), hp: K.hp * guc, dm: K.dm * guc, cd: this.zar(), ara: this.zar() * 0.4, vz: 0, hd: null, vh: null, yan: 0 };
      if (taraf) {
        const e = this.disari(u.x, u.z);
        u.x = u.px = e[0];
        u.z = u.pz = e[1];
      }
      u.mx = u.hp;
      b.L.push(u);
      this.er.push(u);
    }
    this.boluk.push(b);
    return b;
  }
  // yapının içine denk gelen noktayı kıyıya iter
  disari(x, z) {
    for (const b of this.yapi) {
      if (b.hp <= 0) continue;
      const d = Mat.hypot(x - b.x, z - b.z), r = b.r + 0.45;
      if (d < r) {
        const k = d > 0.01 ? r / d : 1;
        x = d > 0.01 ? b.x + (x - b.x) * k : b.x + r;
        z = b.z + (z - b.z) * k;
      }
    }
    return [x, z];
  }
  // ---- yol: hedeften geriye yayılan uzaklık haritası. Saldıran çiti kırarak geçebilir, savunan kapıyı kullanır.
  yol(h, taraf) {
    const D2 = new Float32Array(N * N).fill(1e9), Y = [], K = [];
    const it = (c, v) => {
      let i = Y.length;
      Y.push(c);
      K.push(v);
      while (i) {
        const p = i - 1 >> 1;
        if (K[p] <= v) break;
        Y[i] = Y[p];
        K[i] = K[p];
        i = p;
      }
      Y[i] = c;
      K[i] = v;
    };
    const cek = () => {
      const c = Y[0], s = Y.pop(), v = K.pop(), n = Y.length;
      if (n) {
        let i = 0;
        for (; ; ) {
          let q = 2 * i + 1;
          if (q >= n) break;
          if (q + 1 < n && K[q + 1] < K[q]) q++;
          if (K[q] >= v) break;
          Y[i] = Y[q];
          K[i] = K[q];
          i = q;
        }
        Y[i] = s;
        K[i] = v;
      }
      return c;
    };
    const bh = h.bina, r = h.r || 1.2;
    for (let c = 0; c < N * N; c++) if (Mat.hypot(mx(c) - h.x, mz(c) - h.z) < r + (bh === void 0 ? 0 : 0.2)) {
      D2[c] = 0;
      it(c, 0);
    }
    if (!Y.length) {
      const c = hucre(h.x, h.z);
      D2[c] = 0;
      it(c, 0);
    }
    const kap = (c) => {
      const b = this.binaK[c];
      return b && this.yapi[b - 1].hp > 0 && b - 1 !== bh;
    };
    const duv = (c) => {
      const d = this.duvarK[c];
      return d && this.duvar[d - 1].hp > 0 ? this.duvar[d - 1] : null;
    };
    while (Y.length) {
      const k0 = K[0], c = cek();
      if (k0 > D2[c] + 1e-3) continue;
      const i = c % N, j = c / N | 0;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
        if (!a && !b) continue;
        const x = i + a, y = j + b;
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const n = y * N + x;
        if (kap(n)) continue;
        if (a && b) {
          const p = j * N + x, q = y * N + i;
          if (kap(p) || kap(q) || duv(p) || duv(q)) continue;
        }
        const w = duv(n);
        let e = a && b ? 1.42 : 1;
        if (w) {
          if (taraf && !w.kapi) continue;
          if (!taraf) e += (w.kapi ? 5 : 7) * (0.3 + 0.7 * w.hp / w.mx);
        }
        const v = D2[c] + e;
        if (v < D2[n]) {
          D2[n] = v;
          it(n, v);
        }
      }
    }
    return D2;
  }
  // haritada yokuş aşağı bir adım: {x,z} yön noktası, {duvar} önüne çıkan çit, null varış
  sonraki(D2, u) {
    let c = hucre(u.x, u.z);
    if (D2[c] <= 0) return null;
    let p = null, ilk = null;
    for (let s = 0; s < 2; s++) {
      const i = c % N, j = c / N | 0;
      let en = D2[c], e = -1;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
        if (!a && !b) continue;
        const x = i + a, y = j + b;
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const n = y * N + x;
        if (D2[n] >= en) continue;
        if (a && b) {
          const k = (m) => {
            const d2 = this.duvarK[m], h = this.binaK[m];
            return d2 && this.duvar[d2 - 1].hp > 0 || h && this.yapi[h - 1].hp > 0;
          };
          if (k(j * N + x) || k(y * N + i)) continue;
        }
        en = D2[n];
        e = n;
      }
      if (e < 0) break;
      const d = this.duvarK[e];
      if (d && this.duvar[d - 1].hp > 0 && !(u.taraf && this.duvar[d - 1].kapi)) {
        if (!s) return { duvar: this.duvar[d - 1] };
        break;
      }
      p = { x: mx(e), z: mz(e) };
      if (!ilk) ilk = p;
      c = e;
    }
    return p ? { x: (p.x + ilk.x) / 2, z: (p.z + ilk.z) / 2 } : void 0;
  }
  // iki nokta arası açık mı (yakın dövüşçü çitin ardındakine saldırmasın)
  acik(a, b) {
    const d = uz(a, b), n = Mat.ceil(d / 0.7);
    for (let i = 1; i < n; i++) {
      const c = hucre(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n), w = this.duvarK[c], h = this.binaK[c];
      if (w && this.duvar[w - 1].hp > 0 || h && this.yapi[h - 1].hp > 0) return false;
    }
    return true;
  }
  // ---- emirler
  emirVer(i, e) {
    const b = this.boluk[i];
    if (!b || b.taraf !== this.oy || this.bitti) return;
    this.kayit.push([this.adim, i, e]);
    b.emir = { ...e };
    b.alan = null;
    b.vardi = 0;
    if (e.tip === "yer") {
      const a = Mat.atan2(e.x - b.x, e.z - b.z);
      b.yon = a;
      b.ex = e.x;
      b.ez = e.z;
    }
    if (e.tip !== "dur") this.basladi = true;
    for (const u of b.L) u.hd = null;
  }
  duzenVer(i, d) {
    const b = this.boluk[i];
    if (!b || b.taraf !== this.oy || this.bitti || ASKER[b.t].arac) return;
    this.kayit.push([this.adim, "duzen", i, d]);
    this.duzenKur(b, d);
  }
  duzenKur(b, d) {
    b.dz = d;
    const L = b.L.filter((u) => u.hp > 0), n = L.length, K = ASKER[b.t], ara = (K.at ? 2.5 : 1.45) * (d === "kalkan" ? 0.8 : 1), sr = d === "kalkan" ? Mat.max(3, Mat.ceil(Mat.sqrt(n * 3))) : Mat.max(3, Mat.ceil(Mat.sqrt(n * 2.2)));
    L.forEach((u, i) => {
      if (d === "kama") {
        let s = 0, k = i;
        while (k > s) {
          k -= s + 1;
          s++;
        }
        u.ox = (k - s / 2) * ara;
        u.oz = -s * ara;
      } else if (d === "hilal") {
        const t = n > 1 ? i / (n - 1) * 2 - 1 : 0, w = n * ara * 0.42;
        u.ox = Mat.sin(t * 1.25) * w;
        u.oz = (1 - Mat.cos(t * 1.25)) * w * 0.9;
      } else {
        const s = Mat.floor(i / sr), m = Mat.min(sr, n - s * sr);
        u.ox = (i % sr - (m - 1) / 2) * ara;
        u.oz = -s * ara * 1.1;
      }
    });
  }
  // Beyin yanına iniş: komutanı oyuncu yürütür, bölüğü peşinden gelir
  beyAl(on) {
    const u = this.komEr;
    if (this.bitti || !u || u.hp <= 0 || !!this.bey === !!on) return false;
    this.kayit.push([this.adim, "bey", on ? 1 : 0]);
    this.bey = on ? { a: 0, v: 0, vur: 0 } : null;
    const b = u.g;
    b.emir = { tip: on ? "izle" : "dur" };
    b.ex = u.x;
    b.ez = u.z;
    b.yon = u.yaw;
    b.alan = null;
    b.hy = null;
    return true;
  }
  beyYon(a, v) {
    if (!this.bey || this.bitti || this.bey.a === a && this.bey.v === v) return;
    this.kayit.push([this.adim, "byon", a, v]);
    this.bey.a = a;
    this.bey.v = v;
    if (v) this.basladi = true;
  }
  beyVur() {
    if (!this.bey || this.bitti) return;
    this.kayit.push([this.adim, "bvur"]);
    this.bey.vur = 0.35;
    this.basladi = true;
  }
  beyAdim(u) {
    const B2 = this.bey, K = u.K, on = (h, r, c) => {
      const x = h.x - u.x, z = h.z - u.z, s = Mat.hypot(x, z);
      return s < r && (s < 1.2 || (x * Mat.sin(u.yaw) + z * Mat.cos(u.yaw)) / s > c);
    };
    B2.vur -= ADIM;
    if (this.ar.length && this.adim % 10 === 0) this.bolge(u);
    if (B2.t > 0 && (B2.t -= ADIM) <= 0) {
      let n = 0, y = null;
      for (const f of this.er) if (f.hp > 0 && f.taraf !== u.taraf && n < 4 + this.don_.sav && on(f, (K.at ? 3.6 : 3) + (f.K.arac ? 1.2 : 0), 0.1)) {
        n++;
        this.hasar({ ...u, K: { ...K, ok: 0 } }, f, "er", 1);
      }
      if (!n && !u.taraf) {
        for (const w of this.duvar) if (w.hp > 0 && on(w, 4, 0.1)) y = [w, "duvar"];
        for (const b of this.yapi) if (b.hp > 0 && on(b, b.r + 2.6, 0.2)) y = [b, "yapi"];
        if (y) this.hasar(u, y[0], y[1], 1.5);
      }
    }
    if (B2.vur > 0 && u.cd <= 0) {
      B2.vur = 0;
      const ok = K.ok;
      let h = null, en = 1e9;
      if (ok) {
        for (const f of this.er) if (f.hp > 0 && f.taraf !== u.taraf && on(f, this.menzil(u) + 4, 0.75)) {
          const s = uz(u, f);
          if (s < en && s > 3.2) {
            en = s;
            h = f;
          }
        }
      }
      u.cd = h ? 1.05 : 0.7;
      if (h) {
        u.vh = h;
        u.vt = "er";
        u.vz = 0.45;
        u.dal = 1.6;
        this.don(u, Mat.atan2(h.x - u.x, h.z - u.z), 30);
      } else B2.t = 0.28;
      this.olay.push({ t: "salla", u, h: h || u, kilic: h ? 0 : 1 });
    }
    if (B2.v) {
      const a = B2.a / 32 * Mat.PI * 2, v = (K.at ? 8.4 : 4.7) * (B2.v / 2) * (this.gucte(u, "aybars") ? 1.4 : 1) * (this.hv === "kar" ? 0.85 : 1) * (u.bl === "cay" ? 0.55 : 1) * (B2.t > 0 ? 0.55 : 1);
      this.don(u, a, K.at ? 5 : 11);
      u.sp += (v - u.sp) * Mat.min(1, ADIM * (K.at ? 3 : 9));
    } else u.sp *= K.at ? 0.9 : 0.7;
    if (u.sp > 0.05) {
      const a = B2.v && !K.at ? B2.a / 32 * Mat.PI * 2 : u.yaw, x = Mat.max(-60, Mat.min(60, u.x + Mat.sin(a) * u.sp * ADIM)), z = Mat.max(-60, Mat.min(60, u.z + Mat.cos(a) * u.sp * ADIM));
      this.koy(u, x, z);
    }
  }
  gucVer() {
    if (!this.kom || this.gucB > 0 || !this.komEr || this.komEr.hp <= 0 || this.bitti) return false;
    this.kayit.push([this.adim, "guc"]);
    this.gucT = KOMUTAN[this.kom].sure * (this.komSure || 1);
    this.gucB = KOMUTAN[this.kom].bekle;
    this.basladi = true;
    this.olay.push({ t: "guc" });
    if (this.kom === "kutlu") {
      for (const u of this.er) if (u.taraf === this.oy && u.hp > 0) u.hp += (u.mx - u.hp) * 0.5;
    }
    if (this.kom === "sungur") {
      let en = 45, h = null;
      for (const b of this.boluk) if (b.taraf !== this.oy && b.n) {
        const d = Mat.hypot(b.x - this.komEr.x, b.z - this.komEr.z);
        if (d < en) {
          en = d;
          h = b;
        }
      }
      this.yagmur = h && { b: h, t: 0 };
    }
    return true;
  }
  cekil() {
    if (!this.bitti) {
      this.kayit.push([this.adim, "cekil"]);
      this.son("cekil");
    }
  }
  hedefYapi(b) {
    let en = 1e9, h = null;
    for (const y of this.yapi) {
      if (y.hp <= 0) continue;
      const d = uz(b, y) * (y.k === "kule" ? 0.75 : 1);
      if (d < en) {
        en = d;
        h = y;
      }
    }
    return h;
  }
  bolukAdim(b) {
    let n = 0, x = 0, z = 0;
    for (const u of b.L) if (u.hp > 0) {
      n++;
      x += u.x;
      z += u.z;
    }
    b.n = n;
    if (!n) return;
    b.x = x / n;
    b.z = z / n;
    const e = b.emir;
    let h = null;
    if (b.taraf === this.oy || !b.taraf) {
      if (e.tip === "hucum" && b.taraf) {
        let q = null, en = 1e9;
        for (const o of this.boluk) if (!o.taraf && o.n) {
          const d = Mat.hypot(o.x - b.x, o.z - b.z);
          if (d < en) {
            en = d;
            q = o;
          }
        }
        if (q) {
          h = { x: q.x, z: q.z, r: 2 };
          if (this.adim - b.at0 > 30 || b.hq !== q) b.alan = null;
        } else h = { x: b.x, z: b.z, r: 1.5 };
        b.hq = q;
      } else if (e.tip === "hucum") {
        if (!e.y || e.y.hp <= 0) {
          e.y = this.hedefYapi(b);
          b.alan = null;
        }
        h = e.y && { x: e.y.x, z: e.y.z, r: e.y.r, bina: e.y.i };
        b.hy = e.y;
      } else if (e.tip === "yapi") {
        const y = this.yapi[e.i];
        if (y.hp <= 0) {
          b.emir = { tip: "hucum" };
          b.alan = null;
          return;
        }
        b.hy = y;
        h = { x: y.x, z: y.z, r: y.r, bina: y.i };
      } else if (e.tip === "izle") {
        b.hy = null;
        b.hq = null;
        h = { x: this.komEr.x, z: this.komEr.z, r: 2.5 };
        if (this.adim - b.at0 > 24) b.alan = null;
        if (this.komEr.hp <= 0) {
          this.bey = null;
          b.emir = { tip: "dur" };
          b.ex = b.x;
          b.ez = b.z;
          b.alan = null;
          return;
        }
      } else if (e.tip === "at") {
        b.hy = null;
        h = { x: e.x, z: e.z, r: 1.5 };
      } else if (e.tip === "duvar") {
        const d = this.duvar[e.i];
        b.hy = null;
        if (d.hp <= 0) {
          b.emir = { tip: "dur" };
          b.ex = d.x * 0.86;
          b.ez = d.z * 0.86;
          b.alan = null;
          return;
        }
        h = { x: d.x * 1.06, z: d.z * 1.06, r: 1.4 };
      } else if (e.tip === "boluk") {
        const q = this.boluk[e.i];
        b.hy = null;
        if (!q.n && e.kos) {
          b.emir = { tip: "dur" };
          b.ex = e.x;
          b.ez = e.z;
          b.alan = null;
          return;
        }
        if (!q.n) {
          b.emir = { tip: "dur" };
          b.ex = b.x;
          b.ez = b.z;
          b.alan = null;
          return;
        }
        h = { x: q.x, z: q.z, r: 2 };
        if (this.adim - b.at0 > 30) b.alan = null;
      } else {
        b.hy = null;
        b.hq = null;
        h = { x: b.ex, z: b.ez, r: 1.5 };
        if (e.tip === "yer" && Mat.hypot(b.x - b.ex, b.z - b.ez) < 3.5) b.vardi = 1;
      }
    } else {
      if (b.akinci && this.basladi && this.t > 5) b.uyan = 1;
      let q = null, en = b.uyan ? 60 : 0;
      if (b.uyan) {
        for (const o of this.boluk) if (!o.taraf && o.n) {
          const d = Mat.hypot(o.x - b.x, o.z - b.z) * (ASKER[b.t].ust.includes(o.t) ? 0.7 : 1);
          if (d < en) {
            en = d;
            q = o;
          }
        }
      }
      if (q) {
        h = { x: q.x, z: q.z, r: 2 };
        if (this.adim - b.at0 > 30 || b.hq !== q) b.alan = null;
        b.hq = q;
      } else {
        h = { x: b.ex, z: b.ez, r: 1.5 };
        if (b.hq) b.alan = null;
        b.hq = null;
      }
    }
    if (h && (!b.alan || b.eski !== this.harita) && !(b.at0 > this.adim - 4)) {
      b.alan = this.yol(h, b.taraf);
      b.eski = this.harita;
      b.at0 = this.adim;
      b.h = h;
    }
  }
  // ---- bir askerin adımı
  don(u, a, k) {
    let d = a - u.yaw;
    d = Mat.atan2(Mat.sin(d), Mat.cos(d));
    u.yaw += d * Mat.min(1, k * ADIM);
    return Mat.abs(d);
  }
  git(u, x, z, v) {
    const dx = x - u.x, dz2 = z - u.z, d = Mat.hypot(dx, dz2);
    if (d < 0.05) return;
    const e = this.don(u, Mat.atan2(dx, dz2), u.K.at ? 5 : 9);
    const h = Mat.min(v, d * 4 + 0.4) * (e > 1.2 ? 0.45 : 1);
    u.sp += (h - u.sp) * Mat.min(1, ADIM * (u.K.at ? 2.6 : 8));
    let nx = u.x + dx / d * u.sp * ADIM, nz = u.z + dz2 / d * u.sp * ADIM;
    this.koy(u, nx, nz);
  }
  koy(u, x, z) {
    const e = this.duvarK[hucre(u.x, u.z)], y = this.duvarK[hucre(x, z)], kapali = (q) => q && this.duvar[q - 1].hp > 0 && !(u.taraf && this.duvar[q - 1].kapi);
    if (kapali(y) && !kapali(e)) {
      if (!kapali(this.duvarK[hucre(x, u.z)])) z = u.z;
      else if (!kapali(this.duvarK[hucre(u.x, z)])) x = u.x;
      else return;
    }
    const s = this.binaK[hucre(x, z)];
    if (s && this.yapi[s - 1].hp > 0) {
      const b = this.yapi[s - 1], d = Mat.hypot(x - b.x, z - b.z) || 0.1, r = b.r + 0.3;
      if (d < r) {
        x = b.x + (x - b.x) / d * r;
        z = b.z + (z - b.z) / d * r;
        const w = this.duvarK[hucre(x, z)];
        if (kapali(w) && !kapali(e)) return;
      }
    }
    u.x = Mat.max(-YARI + 2, Mat.min(YARI - 2, x));
    u.z = Mat.max(-YARI + 2, Mat.min(YARI - 2, z));
  }
  gucte(u, k) {
    return this.gucT > 0 && this.kom === k && u.taraf === this.oy;
  }
  bolge(u) {
    u.bl = null;
    for (const a of this.ar) if (a.t !== "cay" && Mat.hypot(u.x - a.x, u.z - a.z) < a.r * (a.t === "tepe" ? 0.75 : 1)) u.bl = a.t;
    if (this.cayi && Mat.abs(u.z - cayZ(this.cayi, u.x)) < 2.3) u.bl = "cay";
  }
  menzil(u) {
    return u.K.ok ? u.K.me * (this.hv === "sis" && !u.K.tas ? 0.7 : 1) + (u.bl === "tepe" ? 6 : 0) : u.K.me;
  }
  gizli(f, d) {
    return f.bl === "orman" && d > 9;
  }
  yaraK(u, ok) {
    const d = u.g.dz;
    let k = d === "kalkan" ? ok ? 0.45 : 0.78 : d === "kama" ? 1.2 : d === "hilal" ? 1.08 : 1;
    if (this.gucte(u, "tunga")) k *= 0.4;
    if (u === this.komEr) {
      const q = this.don_;
      if (this.bey) k *= 0.55;
      k *= 1 - q.kor;
      if (q.oz === "hakan" && u.hp < u.mx / 2) k *= 0.7;
    }
    if (u.K.arac && ok) k *= 0.3;
    return k;
  }
  vurus(u, h, tur) {
    this.don(u, Mat.atan2(h.x - u.x, h.z - u.z), 10);
    if (u.cd > 0) return;
    const hz = this.gucte(u, "aybars") ? 0.75 : 1;
    u.cd = u.K.sure * hz * (0.88 + 0.24 * this.zar());
    u.vh = h;
    u.vt = tur;
    u.vz = u.K.tas ? 0.5 : u.K.ok ? 0.75 : u.K.arac ? 0.7 : 0.36;
    u.dal = (u.K.at && !u.K.ok && u.sp > 4.5 ? 1.8 : 1) * (u.g.dz === "kama" && !u.K.ok ? 1.3 : u.g.dz === "kalkan" ? 0.85 : u.g.dz === "hilal" ? u.K.ok && u.sp < 0.6 ? 1.25 : 1.1 : 1) * (u.K.ok && u.bl === "tepe" ? 1.15 : 1) * (u.K.ok && !u.K.tas && this.hv === "yagmur" ? 0.65 : 1);
    this.olay.push({ t: "salla", u, h });
  }
  hasar(u, h, tur, dal) {
    let d = u.dm * (0.85 + 0.3 * this.zar()) * dal;
    if (this.gucte(u, "aybars")) d *= 1.45;
    const pen = u.kom && tur === "er" && this.don_.oz === "dogan" && ++this.don_.n % 4 === 0;
    if (pen) d *= 2;
    if (tur === "er") {
      if (h.hp <= 0) return;
      if (u.K.ust.includes(h.t)) d *= USTUN;
      d *= this.yaraK(h, u.K.ok);
      h.hp -= d;
      if (h.taraf && this.t > 0) h.g.sars = this.t;
      if (h.hp <= 0) {
        h.hp = 0;
        this.olay.push({ t: "ol", u: h, k: u, d, pen });
      } else this.olay.push({ t: "yara", u: h, k: u, d, pen });
    } else this.yik(h, d * u.K.bina * (this.gucte(u, "bozan") ? 2.5 : 1) * (tur === "duvar" && this.oba.cit > 2 && !u.K.arac ? 0.5 : 1), tur, u);
  }
  yik(h, d, tur, u) {
    if (h.hp <= 0) return;
    h.hp -= d;
    h.son = this.t;
    this.olay.push({ t: "cat", h, tur, u });
    if (this.oy && tur === "yapi" && u && this.t > (this.kosT || 0)) {
      this.kosT = this.t + 3;
      let q = null, en = 1e9;
      for (const b of this.boluk) if (b.taraf && b.n && b.emir.tip === "dur") {
        const s = Mat.hypot(b.x - u.x, b.z - u.z);
        if (s < en) {
          en = s;
          q = b;
        }
      }
      if (q) {
        q.emir = { tip: "boluk", i: u.g.i, kos: 1, x: q.ex, z: q.ez };
        q.alan = null;
      }
    }
    if (h.hp <= 0) {
      h.hp = 0;
      this.harita++;
      this.olay.push({ t: "yikil", h, tur });
      if (!this.oy) {
        for (const b of this.boluk) if (b.taraf) b.uyan = 1;
      }
      if (tur === "yapi" && h.k === "otag") this.son("zafer");
    }
  }
  dusman(u, r) {
    let en = r, h = null;
    for (const f of this.er) {
      if (f.taraf === u.taraf || f.hp <= 0) continue;
      let d = uz(u, f);
      if (d > r || this.gizli(f, d)) continue;
      d *= (u.K.ust.includes(f.t) ? 0.75 : 1) * (1 + 0.1 * (f.sal || 0));
      if (d < en && (u.K.ok || this.acik(u, f))) {
        en = d;
        h = f;
      }
    }
    return h;
  }
  erAdim(u) {
    const K = u.K, b = u.g, e = b.emir;
    u.cd -= ADIM;
    u.ara -= ADIM;
    if (u.vz > 0 && (u.vz -= ADIM) <= 0 && u.vh) {
      if (K.tas) {
        const x = u.vh.x, z = u.vh.z, s = uz(u, u.vh) / 19 + 0.5;
        this.ok.push({ t: s, u, tas: 1, x, z });
        this.olay.push({ t: "tas", u, x, z, s });
      } else if (K.ok) {
        const d = uz(u, u.vh);
        this.ok.push({ t: d / 26 + 0.1, u, h: u.vh, tur: u.vt });
        this.olay.push({ t: "ok", u, h: u.vh, s: d / 26 + 0.1 });
      } else this.hasar(u, u.vh, u.vt, u.dal);
      u.vh = null;
    }
    if (this.bey && u === this.komEr) {
      this.beyAdim(u);
      return;
    }
    const v = (e.tip === "izle" ? 1.35 : 1) * u.v * (this.gucte(u, "aybars") ? 1.5 : 1) * (b.dz === "kalkan" ? 0.62 : b.dz === "kama" ? 1.12 : 1) * (this.hv === "kar" ? 0.85 : 1) * (u.bl === "cay" ? 0.5 : 1), me = this.menzil(u), once = u.sp || 0;
    u.sp = once;
    const yurume = e.tip === "yer" && !b.vardi;
    if (u.ara <= 0) {
      u.ara = 0.35 + 0.15 * this.zar();
      if (this.ar.length) this.bolge(u);
      let r = K.ok && !K.tas ? me + 1 : K.gor * (this.hv === "sis" ? 0.75 : 1);
      if (yurume) r = K.ok ? K.at ? me : 0 : 2.4;
      else if ((e.tip === "yapi" || e.tip === "duvar") && !K.ok) r = 5.5;
      else if (u.taraf && !K.ok) r += 4;
      if (K.arac) r = 0;
      const y2 = r ? this.dusman(u, r) : null;
      if (y2 !== u.hd) {
        if (u.hd) u.hd.sal--;
        u.hd = y2;
        if (y2) y2.sal = (y2.sal || 0) + 1;
      }
    }
    if (u.hd && u.hd.hp <= 0) u.hd = null;
    const h = u.hd;
    if (h) {
      const d = uz(u, h);
      if (yurume && K.at && K.ok) {
        if (d <= me && u.cd <= 0) {
          u.cd = K.sure;
          u.vh = h;
          u.vt = "er";
          u.vz = 0.4;
          u.dal = 0.9;
          this.olay.push({ t: "salla", u, h });
        }
      } else if (d <= me + (h.K.at ? 0.4 : h.K.arac ? 1.3 : 0)) {
        u.sp *= 0.8;
        this.vurus(u, h, "er");
        return;
      }
      if (!(yurume && K.at && K.ok)) {
        this.git(u, h.x, h.z, K.ok ? v : v * 1.1);
        return;
      }
    }
    if (K.tas) {
      let q = b.hy && b.hy.hp > 0 ? b.hy : e.tip === "duvar" ? this.duvar[e.i] : e.tip === "boluk" ? this.boluk[e.i].L.find((f) => f.hp > 0) : e.tip === "at" ? e : null;
      if (q && (q.hp === void 0 || q.hp > 0) && uz(u, q) <= me) {
        u.sp *= 0.8;
        this.vurus(u, q, "yer");
        return;
      }
    }
    if (e.tip === "izle" && uz(u, this.komEr) < 3.5 + b.n * 0.12) {
      u.sp *= 0.75;
      return;
    }
    if (!b.alan) {
      u.sp *= 0.8;
      return;
    }
    const y = b.hy;
    if (!u.taraf && y && y.hp > 0) {
      const d = uz(u, y) - y.r;
      if (d <= (K.ok ? me - 2 : K.at || K.arac ? 2.1 : 1.5)) {
        u.sp *= 0.8;
        this.vurus(u, y, "yapi");
        return;
      }
    }
    if (!u.taraf && e.tip === "duvar") {
      const w = this.duvar[e.i];
      if (w.hp > 0 && uz(u, w) < (K.ok ? me : K.arac ? 3.4 : 2.9)) {
        u.sp *= 0.8;
        this.vurus(u, w, "duvar");
        return;
      }
    }
    const bekle = !b.h.bina && b.h.bina !== 0 && !b.hq && (e.tip === "dur" || e.tip === "yer");
    if (bekle) {
      const c = Mat.cos(b.yon), s = Mat.sin(b.yon), hx = b.ex + c * u.ox + s * (u.oz + 1.5), hz = b.ez - s * u.ox + c * (u.oz + 1.5), d = Mat.hypot(hx - u.x, hz - u.z);
      if (d < 7 && this.acik(u, { x: hx, z: hz })) {
        if (d > 0.45) this.git(u, hx, hz, v);
        else {
          u.sp *= 0.7;
          this.don(u, b.yon, 4);
        }
        return;
      }
    }
    const p = this.sonraki(b.alan, u);
    if (p && p.duvar) {
      u.sp *= 0.8;
      if (!u.taraf) this.vurus(u, p.duvar, "duvar");
      return;
    }
    if (p) this.git(u, p.x, p.z, v);
    else if (p === void 0) this.git(u, b.h.x, b.h.z, v);
    else u.sp *= 0.8;
  }
  tik() {
    if (this.bitti) {
      this.bitti.gec += ADIM;
    }
    this.adim++;
    for (const u of this.er) {
      u.px = u.x;
      u.pz = u.z;
      u.pyaw = u.yaw;
    }
    if (this.basladi && !this.bitti) {
      this.t += ADIM;
      if (this.gucT > 0) this.gucT -= ADIM;
      if (this.gucB > 0) this.gucB -= ADIM;
    }
    for (const b of this.boluk) this.bolukAdim(b);
    if (this.bitti) return;
    for (const u of this.er) if (u.hp > 0) this.erAdim(u);
    const G = /* @__PURE__ */ new Map();
    for (const u of this.er) if (u.hp > 0) {
      const k = Mat.floor(u.x / 2.4) * 4096 + Mat.floor(u.z / 2.4);
      const a = G.get(k);
      if (a) a.push(u);
      else G.set(k, [u]);
    }
    for (const [k, a] of G) for (const q of [0, 1, 4095, 4096, 4097]) {
      const o = G.get(k + q);
      if (!o) continue;
      for (let i = 0; i < a.length; i++) for (let j = q ? 0 : i + 1; j < o.length; j++) this.it(a[i], o[j]);
    }
    for (let i = this.ok.length; i--; ) {
      const o = this.ok[i];
      if ((o.t -= ADIM) <= 0) {
        this.ok.splice(i, 1);
        if (o.tas) this.dus(o);
        else if (o.kule) {
          if (o.h.hp > 0) {
            o.h.hp -= o.d * this.yaraK(o.h, 1);
            if (o.h.hp <= 0) {
              o.h.hp = 0;
              this.olay.push({ t: "ol", u: o.h, k: o.kule });
            }
          }
        } else this.hasar(o.u, o.h, o.tur, 1);
      }
    }
    for (const y of this.yapi) if (y.k === "kule" && y.hp > 0 && this.basladi) this.kuleAdim(y);
    if (this.yagmur && this.gucT > 0 && (this.yagmur.t -= ADIM) <= 0) {
      const Y = this.yagmur, x = Y.b.x, z = Y.b.z;
      Y.t = 0.5;
      this.olay.push({ t: "yagmur", x, z });
      for (const u of Y.b.L) if (u.hp > 0 && Mat.hypot(u.x - x, u.z - z) < 8) this.hasar({ ...this.komEr, K: ASKER.okcu, dm: 13 * (this.carp.okcu || 1), g: this.komEr.g }, u, "er", 1);
    }
    if (!this.boluk.some((b) => !b.taraf && !ASKER[b.t].arac && b.L.some((u) => u.hp > 0))) this.son("kirildi");
    else if (this.t >= this.sure) this.son("sure");
  }
  kuleAdim(y) {
    if ((y.cd -= ADIM) > 0) return;
    let en = (21 + y.l) * (this.hv === "sis" ? 0.7 : 1), h = null;
    for (const u of this.er) if (!u.taraf && u.hp > 0) {
      const d = uz(u, y);
      if (d < en && !this.gizli(u, d)) {
        en = d;
        h = u;
      }
    }
    if (!h) {
      y.cd = 0.3;
      return;
    }
    y.cd = 1.15;
    const s = en / 26 + 0.15;
    this.ok.push({ t: s, h, kule: y, d: (17 + 5 * y.l) * this.kuleG * (this.hv === "yagmur" ? 0.7 : 1) });
    this.olay.push({ t: "ok", kule: y, h, s });
  }
  dus(o) {
    const u = o.u, d = u.dm * (this.gucte(u, "bozan") ? 2.5 : 1);
    this.olay.push({ t: "carp", x: o.x, z: o.z });
    if (!u.taraf) {
      let y = this.yapi.find((b) => b.hp > 0 && Mat.hypot(b.x - o.x, b.z - o.z) < b.r + 1);
      if (y) this.yik(y, d, "yapi", u);
      for (const w of this.duvar) if (w.hp > 0 && Mat.hypot(w.x - o.x, w.z - o.z) < 3) this.yik(w, d, "duvar", u);
    }
    for (const f of this.er) if (f.hp > 0 && f.taraf !== u.taraf && Mat.hypot(f.x - o.x, f.z - o.z) < 3.4) this.hasar({ ...u, K: { ...u.K, ok: 0 } }, f, "er", 0.32);
  }
  it(a, b) {
    const m = a.K.arac || b.K.arac ? 2 : a.K.at || b.K.at ? 1.5 : 0.95;
    let dx = b.x - a.x, dz2 = b.z - a.z, d = Mat.hypot(dx, dz2);
    if (d >= m) return;
    if (d < 0.01) {
      dx = 0.1;
      dz2 = 0.07;
      d = 0.12;
    }
    const k = (m - d) / d * 0.16, wa = a.K.at && !b.K.at ? 0.35 : 1, wb = b.K.at && !a.K.at ? 0.35 : 1;
    this.koy(a, a.x - dx * k * wa, a.z - dz2 * k * wa);
    this.koy(b, b.x + dx * k * wb, b.z + dz2 * k * wb);
  }
  // yıkılan yapıların payı (0-1)
  yikim() {
    let t = 0, y = 0;
    for (const b of this.yapi) {
      const p = YAPI[b.k].pay;
      t += p;
      if (b.hp <= 0) y += p;
    }
    return t ? y / t : 0;
  }
  sag() {
    const s = {};
    for (const t of HEP) s[t] = 0;
    for (const u of this.er) if (u.taraf === this.oy && !u.g.nob && u.hp > 0) s[u.t]++;
    return s;
  }
  son(neden) {
    if (this.bitti) return;
    const zafer = neden === "zafer", s = this.sag(), kalan = HEP.reduce((t, k) => t + (ASKER[k].arac ? 0 : s[k]), 0), y = this.yikim(), kazan = this.oy ? neden === "kirildi" || neden === "sure" : zafer;
    const yildiz = zafer ? 1 + (y >= 0.6 ? 1 : 0) + (kalan >= this.n0 / 2 ? 1 : 0) : 0, od = {};
    for (const k in this.oba.od || {}) od[k] = Mat.round(this.oba.od[k] * (zafer ? 0.6 + 0.4 * y : y * 0.5));
    this.bitti = { neden, zafer, kazan, yildiz, yikim: y, sag: s, kalan, od, gec: 0, sure: this.t };
    this.olay.push({ t: "son" });
  }
};
function emirUygula(s, kayit2, i) {
  while (i < kayit2.length && kayit2[i][0] <= s.adim) {
    const [, a, e, f] = kayit2[i++];
    if (a === "duzen") s.duzenVer(e, f);
    else if (a === "bey") s.beyAl(e);
    else if (a === "byon") s.beyYon(e, f);
    else if (a === "bvur") s.beyVur();
    else if (a === "guc") s.gucVer();
    else if (a === "cekil") s.cekil();
    else s.emirVer(a, e);
  }
  return i;
}

// src/ortak.js
var AD1 = ["Ak", "Kara", "G\xF6k", "Boz", "K\u0131z\u0131l", "Demir", "Alt\u0131n", "Ulu", "Yel", "K\u0131r", "B\xF6r\xFC", "Tan", "\xC7elik", "Al", "Ya\u011F\u0131z", "Alaca", "Koca", "Sarp", "Ay", "G\xFCn"];
var AD2 = ["kurt", "do\u011Fan", "tu\u011F", "p\u0131nar", "kaya", "yay", "at", "ota\u011F", "ta\u015F", "da\u011F", "ok", "su", "er", "bo\u011Fa", "tepe", "kanat", "g\xF6l", "\xE7\u0131nar", "yurt", "han"];
var MESAJ = ["Selam olsun!", "Hisara vural\u0131m", "Asker laz\u0131m", "Yollad\u0131m", "Sa\u011F olas\u0131n", "Tebrikler", "Ak\u0131na \xE7\u0131k\u0131yorum", "\xD6c\xFCm\xFCz\xFC alal\u0131m", "Bug\xFCn toy var", "\u0130yi geceler"];
var obaAd = (a) => Array.isArray(a) && AD1[a[0]] && AD2[a[1]] ? AD1[a[0]] + AD2[a[1]] : "Ads\u0131z";
var BOY_EN = 20;
var ISTEK_EN = 10;
var VER_EN = 5;
var SAAT = 36e5;

// src/ekonomi.js
var GUN = 864e5;
var TR = 3 * 36e5;
var SEZ0 = Date.UTC(2026, 11, 28) - TR;
var SEZ_GUN = 28;
var BASAMAK = 30;
var BAS_PUAN = 150;
var gunNo = (t) => Math.floor((t + TR) / GUN);
var haftaNo = (t) => Math.floor((t - SEZ0) / (7 * GUN));
var sezonNo = (t) => Math.max(0, Math.floor((t - SEZ0) / (SEZ_GUN * GUN)));
var SANCAK = {
  ak: { ad: "Ak Sancak", z: "#e8e0cc", r: "#8e1f26", s: "ev" },
  kizil: { ad: "K\u0131z\u0131l Sancak", z: "#a3222b", r: "#f3e3b4", s: "akin", f: 80 },
  gok: { ad: "G\xF6k Sancak", z: "#2f7fa8", r: "#f4f1e6", s: "yaya", f: 80 },
  yagiz: { ad: "Ya\u011F\u0131z Sancak", z: "#26221f", r: "#d9b25a", s: "atli", f: 120 },
  cayir: { ad: "\xC7ay\u0131r Sanca\u011F\u0131", z: "#3f6b35", r: "#f0e2a6", s: "okcu", f: 120 },
  bakir: { ad: "Bak\u0131r Sancak", z: "#9a4f24", r: "#fbe9c8", s: "kalkan", f: 160 },
  mor: { ad: "Erguvan Sancak", z: "#5d2f6b", r: "#f1d58c", s: "vur", kn: "#d9ab45", f: 260 },
  altin: { ad: "Alt\u0131n Tu\u011F", z: "#7a1420", r: "#f6cf62", s: "tore", kn: "#f0c14b", f: 400 },
  yolcu: { ad: "Yolcu Sanca\u011F\u0131", z: "#36606b", r: "#e9dcb0", s: "yer", n: "Sefer Yolu\u2019nun son basama\u011F\u0131" },
  berat: { ad: "Berat Sanca\u011F\u0131", z: "#14323b", r: "#4cc3b8", s: "atok", kn: "#4cc3b8", n: "Sefer Berat\u0131\u2019n\u0131n ilk basama\u011F\u0131" },
  akinci: { ad: "Ak\u0131nc\u0131 Sanca\u011F\u0131", z: "#2b2f45", r: "#e7e9f0", s: "atli", kn: "#c9ced9", n: "Sefer Berat\u0131\u2019n\u0131n on be\u015Finci basama\u011F\u0131" },
  hakan: { ad: "Hakan Sanca\u011F\u0131", z: "#12263f", r: "#f4c95a", s: "bey", kn: "#f4c95a", n: "Sefer Berat\u0131\u2019n\u0131n son basama\u011F\u0131" },
  oncu: { ad: "\xD6nc\xFC Sanca\u011F\u0131", z: "#205361", r: "#ffd98a", s: "hucum", kn: "#ffd98a", n: "Yola \xC7\u0131k\u0131\u015F Sand\u0131\u011F\u0131\u2019ndan \xE7\u0131kar" }
};
var TAKIM_N = "Akdo\u011Fan Tak\u0131m\u0131 ile gelir";
var dz = (y, L) => Object.fromEntries(L.map(([ad, v, f, sv], i) => [y + i, { y, i, ad, v, ...sv ? { sv } : {}, ...f ? { f } : i ? { n: TAKIM_N } : {} }]));
var DONANIM = {
  ...dz("kl", [["Er K\u0131l\u0131c\u0131", 0], ["Bozk\u0131r K\u0131l\u0131c\u0131", 10, 100], ["K\u0131z\u0131l Kabza", 20, 240, 1], ["Kurt Ba\u015Fl\u0131 K\u0131l\u0131\xE7", 32, 480, 1], ["Hakan K\u0131l\u0131c\u0131", 45, 900, 2], ["Akdo\u011Fan K\u0131l\u0131c\u0131", 45, 0, 2]]),
  ...dz("zr", [["Deri Z\u0131rh", 0], ["Pullu Z\u0131rh", 6, 100], ["Demir Z\u0131rh", 12, 240], ["Tun\xE7 Z\u0131rh", 18, 480], ["Hakan Z\u0131rh\u0131", 25, 900], ["Akdo\u011Fan Z\u0131rh\u0131", 25]]),
  ...dz("tl", [["Sade Tulga", 0], ["T\xFCyl\xFC Tulga", 6, 70], ["K\xFCrkl\xFC Tulga", 12, 180], ["Kartal Tulga", 18, 380], ["Hakan Tulgas\u0131", 25, 720], ["Akdo\u011Fan Tulgas\u0131", 25]]),
  ...dz("pl", [["Pelerinsiz", 0], ["Ke\xE7e Pelerin", 8, 80], ["Al Pelerin", 15, 200], ["Kurt Postu", 22, 420], ["Hakan Pelerini", 30, 800], ["Akdo\u011Fan Pelerini", 30]])
};
var DN0 = { kl: 0, zr: 0, tl: 0, pl: 0 };
var dnTemiz = (d) => Object.fromEntries(Object.keys(DN0).map((y) => [y, DONANIM[y + d?.[y]] ? d[y] : 0]));
var TAKIM_GUC = { hakan: { i: 4, ad: "Hakan Duru\u015Fu", d: "Can\u0131 yar\u0131n\u0131n alt\u0131na inen bey %30 daha az yaralan\u0131r." }, dogan: { i: 5, ad: "Do\u011Fan Pen\xE7esi", d: "Beyin her d\xF6rd\xFCnc\xFC vuru\u015Fu iki kat i\u015Fler." } };
var dnGuc = (d) => {
  const q = dnTemiz(d), X = (y) => DONANIM[y + q[y]], v = (y) => X(y).v / 100;
  return { dm: 1 + v("kl"), hp: 1 + v("tl"), sure: 1 + v("pl"), kor: v("zr"), sav: X("kl").sv || 0, oz: Object.keys(TAKIM_GUC).find((k) => Object.values(q).every((i) => i === TAKIM_GUC[k].i)) || "" };
};
var dnUygula = (g, d) => {
  const q = dnGuc(d);
  return { ...q, hp: g.hp * q.hp, dm: g.dm * q.dm, sure: g.sure * q.sure };
};
var odul = (d, s) => {
  const en = ambar(s), y = (v) => Math.round(en * v / 10) * 10, r = {};
  if (d.altin) r.altin = d.altin;
  if (d.k) r.o = r.y = y(d.k);
  if (d.ak) r.a = y(d.ak);
  if (d.tp) r.tp = d.tp;
  if (d.er) r.er = d.er;
  if (d.sn) r.sn = d.sn;
  return r;
};
var YOL = (n) => n === BASAMAK ? { sn: "yolcu" } : n % 5 === 0 ? { altin: 20 } : n % 10 === 4 ? { tp: 1 } : n % 2 ? { k: 0.12 } : { ak: 0.05 };
var BERAT = (n) => n === 1 ? { sn: "berat" } : n === 15 ? { sn: "akinci" } : n === BASAMAK ? { sn: "hakan" } : n % 5 === 0 ? { altin: 60 } : n % 6 === 2 ? { tp: 1 } : n % 2 ? { k: 0.3 } : { ak: 0.12 };
var basamak = (p) => Math.min(BASAMAK, Math.floor(p / BAS_PUAN));
var SAY = ["ak", "as", "ya", "bs", "ta"];
var sayac = (o, s) => ({ ...Object.fromEntries(SAY.map((k) => [k, s?.sy?.[k] || 0])), uz: o.sy?.uz || 0, hv: o.sy?.hv || 0, yo: o.sy?.yo || 0, gr: gunNo(Date.now()) });
var GOREV = {
  gir: { ad: "Obana u\u011Fra", k: "gr", n: 0 },
  ak2: { ad: "Bozk\u0131rda 2 ak\u0131n kazan", k: "ak", n: 2 },
  as10: { ad: "10 asker yeti\u015Ftir", k: "as", n: 10 },
  uz2: { ad: "Oyunculara 2 ak\u0131n yap", k: "uz", n: 2 },
  ya1: { ad: "Bir yap\u0131 kur ya da y\xFCkselt", k: "ya", n: 1, u: (o, s) => seviye(s, "otag") < 5 },
  bs1: { ad: "Bir bask\u0131n\u0131 savu\u015Ftur", k: "bs", n: 1, u: (o, s) => !!s.yil.cakal },
  ta1: { ad: "Toyda yar\u0131\u015F", k: "ta", n: 1, u: (o, s) => !!s.yil.cakal },
  hv1: { ad: "Boyunla hisara vur", k: "hv", n: 1, u: (o) => !!o.boy },
  yo3: { ad: "Boyda\u015F\u0131na 3 asker yolla", k: "yo", n: 3, u: (o) => !!o.boy }
};
var HGOREV = { hak: { ad: "Bozk\u0131rda 10 ak\u0131n kazan", k: "ak", n: 10 }, huz: { ad: "Oyunculara 7 ak\u0131n yap", k: "uz", n: 7 }, has: { ad: "60 asker yeti\u015Ftir", k: "as", n: 60 } };
var GPUAN = 50;
var HPUAN = 200;
var GTAM = { altin: 5 };
var GELIS = [{ k: 0.15 }, { ak: 0.08 }, { altin: 10 }, { k: 0.25 }, { ak: 0.15 }, { tp: 1 }, { altin: 30 }];
var BASARI = {
  otag3: { ad: "Ota\u011F\u0131n 3. seviyede", f: (o, s) => seviye(s, "otag"), n: 3, al: 20 },
  otag5: { ad: "Ota\u011F\u0131n 5. seviyede", f: (o, s) => seviye(s, "otag"), n: 5, al: 60 },
  beylik: { ad: "Beylik ol", f: (o, s) => s.cag, n: 1, al: 30 },
  devlet: { ad: "Devlet ol", f: (o, s) => s.cag, n: 2, al: 80 },
  yildiz: { ad: "Bozk\u0131rda 15 y\u0131ld\u0131z topla", f: (o, s) => Object.values(s.yil).reduce((t, v) => t + v, 0), n: 15, al: 60 },
  yerler: { ad: "Yedi yeri de al", f: (o, s) => Object.keys(s.yer).length, n: 7, al: 40 },
  ordu: { ad: "80 ki\u015Filik ordu kur", f: (o, s) => erSay(s), n: 80, al: 40 },
  tug: { ad: "400 tu\u011F topla", f: (o) => o.kupa, n: 400, al: 50 },
  akinci: { ad: "Oyunculara 50 ak\u0131n yap", f: (o) => o.sy?.uz || 0, n: 50, al: 60 },
  boy: { ad: "Bir boya kat\u0131l", f: (o) => o.boy ? 1 : 0, n: 1, al: 20 }
};
var ESYA = {
  araba: { ad: "Erzak arabas\u0131", d: "Odun ve yiyecek", f: 30, od: { k: 0.25 }, en: 3, s: "o" },
  kervan: { ad: "Ulu kervan", d: "Bol odun ve yiyecek", f: 80, od: { k: 0.75 }, en: 2, s: "y" },
  kese: { ad: "Ak\xE7e kesesi", d: "Ak\xE7e", f: 60, od: { ak: 0.35 }, en: 2, s: "a" },
  er: { ad: "G\xF6n\xFCll\xFC b\xF6l\xFCk", d: "6 m\u0131zrakl\u0131 ve 6 ok\xE7u", f: 50, od: { er: { yaya: 6, okcu: 6 } }, en: 1, s: "yaya", ot: 2 },
  kalkan: { ad: "Bir g\xFCnl\xFCk koruma", d: "Oyuncular obana ak\u0131n edemez. Sen ak\u0131na \xE7\u0131karsan kalkar.", f: 60, en: 1, s: "kalkan" }
};
var PK = "com.yaylacigames.otagakin.";
var URUN = {
  [PK + "altin100"]: { ad: "Bir avu\xE7 alt\u0131n", altin: 100 },
  [PK + "altin550"]: { ad: "Alt\u0131n kesesi", altin: 550 },
  [PK + "altin1200"]: { ad: "Alt\u0131n sand\u0131\u011F\u0131", altin: 1200 },
  [PK + "altin2600"]: { ad: "Hazine arabas\u0131", altin: 2600 },
  [PK + "berat"]: { ad: "Sefer Berat\u0131", berat: 1, altin: 0, yedek: 450 },
  [PK + "sandik"]: { ad: "Yola \xC7\u0131k\u0131\u015F Sand\u0131\u011F\u0131", sandik: 1, altin: 300, od: { k: 0.6, ak: 0.3, sn: "oncu" }, yedek: 300 },
  [PK + "takim"]: { ad: "Akdo\u011Fan Tak\u0131m\u0131", takim: 5, yedek: 700 }
};
var TAKIM_ID = PK + "takim";
var BERAT_ID = PK + "berat";
var SANDIK_ID = PK + "sandik";
var hazineYeni = () => ({ altin: 0, sn: "ak", sny: ["ak"], gc: { s: -1, p: 0, b: 0, al: [], alb: [] }, gv: { g: -1, L: [], b: {}, al: [], t: 0 }, hv: { h: -1, b: {}, al: [] }, gl: { g: -1, n: 0 }, es: { g: -1, n: {} }, bs: [], ilkAl: 0, dn: { ...DN0 }, dny: [] });
function ver(o, s, d, pay2) {
  const r = odul(d, s), h = o.hz, p = {};
  if (r.sn) {
    if (h.sny.includes(r.sn)) {
      delete r.sn;
      r.altin = (r.altin || 0) + 50;
    } else h.sny.push(r.sn);
  }
  h.altin += r.altin || 0;
  for (const k of ["o", "y", "a", "tp", "er"]) if (r[k]) p[k] = r[k];
  if (Object.keys(p).length) pay2(o, p);
  return r;
}
var kar = (n) => {
  let r = n * 48271 % 2147483647 || 1;
  return () => (r = r * 16807 % 2147483647) / 2147483647;
};
function taze(o, s, t, pay2) {
  const h = o.hz = { ...hazineYeni(), ...o.hz }, c = sayac(o, s), g = gunNo(t), hf = haftaNo(t), sz = sezonNo(t);
  if (h.gc.s !== sz) {
    if (h.gc.s >= 0) for (let n = 1; n <= basamak(h.gc.p); n++) {
      if (!h.gc.al.includes(n)) ver(o, s, YOL(n), pay2);
      if (h.gc.b && !h.gc.alb.includes(n)) ver(o, s, BERAT(n), pay2);
    }
    h.gc = { s: sz, p: 0, b: 0, al: [], alb: [] };
  }
  if (h.gv.g !== g) {
    const z = kar(g + 7), L = Object.keys(GOREV).filter((k) => k !== "gir" && (!GOREV[k].u || GOREV[k].u(o, s))), q = ["gir"];
    while (q.length < 4) q.push(L.splice(Math.floor(z() * L.length), 1)[0]);
    h.gv = { g, L: q, b: c, al: [], t: 0 };
  }
  if (h.hv.h !== hf) h.hv = { h: hf, b: c, al: [] };
  if (h.es.g !== g) h.es = { g, n: {} };
  for (const q of [h.gv.b, h.hv.b]) for (const k in c) if (!(q[k] <= c[k])) q[k] = c[k];
  return c;
}
var ilerle = (G, b, c) => G.n ? Math.min(G.n, Math.max(0, (c[G.k] || 0) - (b[G.k] || 0))) : 0;
var bitti = (G, b, c) => ilerle(G, b, c) >= G.n;
var gelisHazir = (h, t) => h.gl.g < gunNo(t);
var gelisSira = (h, t) => h.gl.g === gunNo(t) - 1 ? h.gl.n % 7 : 0;
function hazineIs(o, s, D2, t, pay2) {
  const c = taze(o, s, t, pay2), h = o.hz, y = (d) => ({ od: ver(o, s, d, pay2) });
  switch (D2.is) {
    case "bak":
      return {};
    case "gelis": {
      if (!gelisHazir(h, t)) return "Bug\xFCn\xFCn arma\u011Fan\u0131n\u0131 ald\u0131n.";
      const i = gelisSira(h, t);
      h.gl = { g: gunNo(t), n: i + 1 };
      return y(GELIS[i]);
    }
    case "gorev": {
      const i = D2.k;
      if (!h.gv.L.includes(i) || h.gv.al.includes(i)) return "Bu g\xF6rev kapand\u0131.";
      if (!bitti(GOREV[i], h.gv.b, c)) return "G\xF6rev hen\xFCz bitmedi.";
      h.gv.al.push(i);
      h.gc.p += GPUAN;
      let od = {};
      if (h.gv.al.length === 4 && !h.gv.t) {
        h.gv.t = 1;
        od = ver(o, s, GTAM, pay2);
      }
      return { puan: GPUAN, od };
    }
    case "hafta": {
      const i = D2.k;
      if (!Object.hasOwn(HGOREV, i) || h.hv.al.includes(i)) return "Bu g\xF6rev kapand\u0131.";
      if (!bitti(HGOREV[i], h.hv.b, c)) return "G\xF6rev hen\xFCz bitmedi.";
      h.hv.al.push(i);
      h.gc.p += HPUAN;
      return { puan: HPUAN, od: {} };
    }
    case "basari": {
      const B2 = Object.hasOwn(BASARI, D2.k) ? BASARI[D2.k] : null;
      if (!B2 || h.bs.includes(D2.k)) return "Bu \xF6d\xFCl al\u0131nd\u0131.";
      if (B2.f(o, s) < B2.n) return "Hen\xFCz tamamlanmad\u0131.";
      h.bs.push(D2.k);
      return y({ altin: B2.al });
    }
    case "yol": {
      const T = {};
      let n = 0;
      const top2 = (r) => {
        n++;
        for (const k in r) if (k === "sn") (T.snL ??= []).push(r.sn);
        else if (k === "er") T.er = r.er;
        else T[k] = (T[k] || 0) + r[k];
      };
      for (let i = 1; i <= basamak(h.gc.p); i++) {
        if (!h.gc.al.includes(i)) {
          h.gc.al.push(i);
          top2(ver(o, s, YOL(i), pay2));
        }
        if (h.gc.b && !h.gc.alb.includes(i)) {
          h.gc.alb.push(i);
          top2(ver(o, s, BERAT(i), pay2));
        }
      }
      return n ? { od: T } : "Al\u0131nacak \xF6d\xFCl yok.";
    }
    case "esya": {
      const E = Object.hasOwn(ESYA, D2.k) ? ESYA[D2.k] : null;
      if (!E) return "Bu e\u015Fya yok.";
      if (E.ot && seviye(s, "otag") < E.ot) return `Bey Ota\u011F\u0131 ${E.ot}. seviyede a\xE7\u0131l\u0131r.`;
      if ((h.es.n[D2.k] || 0) >= E.en) return "Bug\xFCnl\xFCk bu kadar. Yar\u0131n yine gel.";
      if (h.altin < E.f) return "Alt\u0131n\u0131n yetmiyor.";
      if (D2.k === "kalkan") {
        if (o.kalkan > t + 12 * 36e5) return "Oban zaten koruma alt\u0131nda.";
        o.kalkan = Math.max(o.kalkan, t) + GUN;
      }
      if (E.od?.er && erSay(s) + Object.values(E.od.er).reduce((a, b) => a + b, 0) > yerHesap(s)) return "Asker yerin dolu. \xD6nce \xE7ad\u0131r kur.";
      h.altin -= E.f;
      h.es.n[D2.k] = (h.es.n[D2.k] || 0) + 1;
      return E.od ? y(E.od) : { od: {} };
    }
    case "sancak": {
      const K = Object.hasOwn(SANCAK, D2.k) ? SANCAK[D2.k] : null;
      if (!K) return "Bu sancak yok.";
      if (!h.sny.includes(D2.k)) {
        if (!K.f) return "Bu sancak sat\u0131lmaz, kazan\u0131l\u0131r.";
        if (h.altin < K.f) return "Alt\u0131n\u0131n yetmiyor.";
        h.altin -= K.f;
        h.sny.push(D2.k);
      }
      h.sn = D2.k;
      return { od: {} };
    }
    case "donan": {
      const K = Object.hasOwn(DONANIM, D2.k) ? DONANIM[D2.k] : null;
      if (!K) return "Bu donan\u0131m yok.";
      if (K.i && !h.dny.includes(D2.k)) {
        if (!K.f) return "Bu par\xE7a tek ba\u015F\u0131na sat\u0131lmaz.";
        if (h.altin < K.f) return "Alt\u0131n\u0131n yetmiyor.";
        h.altin -= K.f;
        h.dny.push(D2.k);
      }
      h.dn = { ...DN0, ...h.dn, [K.y]: K.i };
      return { od: {} };
    }
    default:
      return "Bilinmeyen i\u015F.";
  }
}
function satinIsle(o, s, urun, t, pay2) {
  taze(o, s, t, pay2);
  const U = URUN[urun], h = o.hz;
  if (U.berat) {
    if (h.gc.b) return { od: ver(o, s, { altin: U.yedek }, pay2) };
    h.gc.b = 1;
    return { berat: 1, od: {} };
  }
  if (U.takim) {
    const L = Object.keys(DN0).map((y) => y + U.takim);
    if (L.every((k) => h.dny.includes(k))) return { od: ver(o, s, { altin: U.yedek }, pay2) };
    for (const k of L) if (!h.dny.includes(k)) h.dny.push(k);
    h.dn = Object.fromEntries(Object.keys(DN0).map((y) => [y, U.takim]));
    return { takim: 1, od: {} };
  }
  if (U.sandik) {
    if (h.ilkAl) return { od: ver(o, s, { altin: U.altin + U.yedek }, pay2) };
    h.ilkAl = 1;
    return { od: ver(o, s, { altin: U.altin, ...U.od }, pay2) };
  }
  return { od: ver(o, s, { altin: U.altin }, pay2) };
}

// src/cekirdek.js
var top = (c) => (c.o || 0) + (c.y || 0) + 3 * (c.a || 0);
function deger(s) {
  let d = s.o + s.y + 3 * s.a;
  for (const b of s.ob) for (let l = 1; l <= b.l; l++) d += top(fiyat(b.k, l));
  for (let l = 2; l <= s.cit; l++) d += top(fiyat("cit", l));
  for (const t of HEP) d += s.er[t] * top(ASKER[t].c);
  for (const k in s.alp) for (const e of ["kl", "zr", "at"]) for (let l = 0; l < s.alp[k][e]; l++) d += top(kusamF(l));
  return Math.round(d);
}
function uygun(s, on, dk) {
  const ot = seviye(s, "otag"), n = {};
  for (const b of s.ob) {
    n[b.k] = (n[b.k] || 0) + 1;
    if (b.k !== "otag" && b.l > ot || n[b.k] > ADET[b.k][ot - 1]) return false;
  }
  if (Object.values(s.tore).reduce((t, v) => t + v, 0) > 60) return false;
  if (!on) return deger(s) < 25e4;
  const u = uretim(s);
  return deger(s) <= on + 4e3 + dk * (u.o + u.y + 3 * u.a) * 1.4 + Math.min(dk, 360) * 1800;
}
var ek = (s, tohum, dn) => ({ carp: gucler(s), kom: s.kom, komG: dnUygula(alpGuc(s), dn), dn: dnTemiz(dn), hv: ["acik", "acik", "yagmur", "sis", "kar"][tohum % 5], tohum, sure: 210 });
var savunanEr = (s) => Object.fromEntries(HEP.map((t) => [t, ASKER[t].arac ? 0 : Math.floor(s.er[t] * 0.45)]));
function kur(sal, sav, tohum, ad, dn) {
  return { oba: { ...kendiOba(sav, savunanEr(sav)), id: "uzak", ad, cagi: sav.cag }, ordu: { ...sal.er }, ek: ek(sal, tohum, dn) };
}
function hisarKur(sal, sv, tohum, dn) {
  const o = obaAc(hedef(["tuzla", "akcapinar", "demirkaya", "karahisar"][sv % 4]));
  o.guc = (0.82 + 0.07 * sv) * Math.max(0.5, Math.min(1, erSay(sal) / 72));
  o.id = "uzak";
  o.ad = "Karg\u0131 Hisar\u0131";
  o.od = {};
  const e = ek(sal, tohum, dn);
  e.hv = o.hv || "acik";
  return { oba: o, ordu: { ...sal.er }, ek: e };
}
function yagma(s, bot) {
  const en = ambar(s), g = {};
  for (const k of ["o", "y", "a"]) g[k] = Math.round(Math.min(s[k] * 0.15, en * (k === "a" ? 0.06 : 0.1)));
  if (bot) for (const k in g) g[k] = Math.round(en * (k === "a" ? 0.015 : 0.035));
  return g;
}
function botYap(ben, tohum) {
  let r = tohum % 2147483647 || 1;
  const z = () => (r = r * 16807 % 2147483647) / 2147483647, s = YENI(), ot = Math.max(1, Math.min(5, seviye(ben, "otag") + (z() < 0.25 ? -1 : 0))), sv = () => Math.max(1, ot - (z() < 0.45 ? 1 : 0));
  s.ob = [{ k: "otag", l: ot, x: 0, z: -9 }];
  for (const k of ["kule", "talim", "demir", "tavla", "cadir", "odun", "agil"]) for (let i = 0; i < ADET[k][ot - 1]; i++) for (let d = 0; d < 60; d++) {
    const a = k === "kule" ? (z() - 0.5) * 2.6 : z() * 6.283, q = k === "kule" ? 17 + z() * 3 : 9 + z() * 12, x = Math.round(Math.sin(a) * q), y = Math.round(Math.cos(a) * q);
    if (sigar(s.ob, k, x, y)) {
      s.ob.push({ k, l: sv(), x, z: y });
      break;
    }
  }
  s.cit = Math.max(1, Math.min(5, ot));
  s.cag = ben.cag;
  const n = Math.max(8, erSay(ben) * (0.8 + z() * 0.3));
  s.er.yaya = Math.round(n * 0.5);
  s.er.okcu = ot > 1 ? Math.round(n * 0.3) : 0;
  s.er.atli = ot > 2 ? Math.round(n * 0.2) : 0;
  return { s, ad: [Math.floor(z() * AD1.length), Math.floor(z() * AD2.length)] };
}
var say2 = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
function emirTemiz(L) {
  if (!Array.isArray(L) || L.length > 6e3) return null;
  const C = [];
  let on = 0;
  for (const q of L) {
    if (!Array.isArray(q) || !Number.isInteger(q[0]) || q[0] < on || q[0] > 12e3) return null;
    on = q[0];
    const [a, b, e, f] = q;
    if (b === "guc" || b === "cekil" || b === "bvur") C.push([a, b]);
    else if (b === "bey") C.push([a, b, e ? 1 : 0]);
    else if (b === "byon") {
      if (!Number.isInteger(e) || !say2(e, 0, 31) || !Number.isInteger(f) || !say2(f, 0, 2)) return null;
      C.push([a, b, e, f]);
    } else if (b === "duzen") {
      if (!Number.isInteger(e) || !Object.hasOwn(DUZEN, f)) return null;
      C.push([a, b, e, f]);
    } else {
      if (!Number.isInteger(b) || !say2(b, 0, 200) || !e || !["dur", "yer", "hucum", "yapi", "duvar", "boluk", "at"].includes(e.tip)) return null;
      const c = { tip: e.tip };
      for (const k of ["x", "z"]) if (e[k] !== void 0) {
        if (!say2(e[k], -70, 70)) return null;
        c[k] = e[k];
      }
      if (e.i !== void 0) {
        if (!Number.isInteger(e.i) || !say2(e.i, 0, 300)) return null;
        c.i = e.i;
      }
      if (["yer", "at"].includes(e.tip) && (c.x === void 0 || c.z === void 0) || ["yapi", "duvar", "boluk"].includes(e.tip) && c.i === void 0) return null;
      C.push([a, b, c]);
    }
  }
  return C;
}
function oynat(sp, L) {
  const s = new Savas(sp.oba, sp.ordu, sp.ek);
  let i = 0;
  for (const q of L) if (q[2]?.tip === "yapi" && !s.yapi[q[2].i] || q[2]?.tip === "duvar" && !s.duvar[q[2].i] || q[2]?.tip === "boluk" && !s.boluk[q[2].i]) return null;
  for (let n = 0; n < 12e3 && !s.bitti; n++) {
    i = emirUygula(s, L, i);
    if (!s.bitti) s.tik();
    s.olay.length = 0;
    if (!s.basladi && i >= L.length) return null;
  }
  return s.bitti;
}
var kayip = (sp, sag) => {
  const k = {};
  for (const t of [...ERLER, ...ARACLAR]) {
    const n = (sp.ordu[t] || 0) - (sag[t] || 0);
    if (n > 0) k[t] = -n;
  }
  return k;
};

// src/boysavas.js
var SAAT2 = 36e5;
var SAVAS_SURE = 48 * SAAT2;
var HAK = 2;
var ARA_BEKLE = 3 * 6e4;
var ARA_OMUR = 30 * 6e4;
var SAVAS_OD = { kaz: { altin: 40, k: 0.4, puan: 200 }, ber: { altin: 20, k: 0.25, puan: 120 }, kay: { altin: 10, k: 0.15, puan: 80 } };
var yerYap = (u, ad, s, kupa) => ({ u, ad, ot: seviye(s, "otag"), kupa, y: 0, yik: 0, hk: HAK, vur: 0 });
var r2 = (v) => Math.round(v * 100) / 100;
var sirala = (L) => L.sort((a, b) => b.ot - a.ot || b.kupa - a.kupa);
var puan = (w, t) => {
  const L = w.L[t === "A" ? "B" : "A"];
  return { y: L.reduce((s, x) => s + x.y, 0), yik: r2(L.reduce((s, x) => s + x.yik, 0)) };
};
function savasKur(A2, B2, t, bot = 0, tohum = 1) {
  const n = Math.min(A2.L.length, B2.L.length), w = { t0: t, bit: t + SAVAS_SURE, n, bot, boy: { A: A2.id, B: B2.id || "" }, ad: { A: A2.ad, B: B2.ad }, L: { A: sirala(A2.L).slice(0, n), B: sirala(B2.L).slice(0, n) }, botA: [], gun: [], dur: "acik", kaz: "" };
  if (bot) {
    let r = tohum % 2147483647 || 1;
    const z = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let k = 0; k < n; k++) for (let j = 0; j < HAK; j++) {
      if (z() < 0.15) continue;
      const q = z(), y = q < 0.3 ? 0 : q < 0.65 ? 1 : q < 0.9 ? 2 : 3;
      w.botA.push({ t: t + Math.round((2 + z() * 44) * SAAT2), k, i: Math.floor(z() * n), y, yik: r2(y === 3 ? 0.8 + z() * 0.2 : y === 2 ? 0.6 + z() * 0.3 : y ? 0.35 + z() * 0.24 : z() * 0.45) });
    }
    w.botA.sort((a, b) => a.t - b.t);
  }
  return w;
}
var botAd = (tohum) => [tohum * 7 % AD1.length, tohum * 13 % AD2.length];
function vurusIsle(w, t, k, i, y, yik, an) {
  const q = w.L[t === "A" ? "B" : "A"][i], once = q.y;
  if (y > q.y) q.y = y;
  if (yik > q.yik) q.yik = r2(yik);
  w.L[t][k].vur++;
  w.gun = [{ t: an, s: t, k, i, y, yik: r2(yik) }, ...w.gun].slice(0, 40);
  return Math.max(0, y - once);
}
function ilerlet(w, an) {
  if (w.dur !== "acik") return false;
  let d = false;
  while (w.botA.length && w.botA[0].t <= Math.min(an, w.bit)) {
    const a = w.botA.shift();
    w.L.B[a.k].hk--;
    vurusIsle(w, "B", a.k, a.i, a.y, a.yik, a.t);
    d = true;
  }
  const A2 = puan(w, "A"), B2 = puan(w, "B"), bitti2 = an >= w.bit || w.n && ["A", "B"].every((t) => w.L[t].every((x) => x.hk <= 0)) && !w.botA.length && an > w.t0 + 2 * SAAT2 && !(w.yol > an);
  if (bitti2) {
    w.dur = "bitti";
    w.bitT = Math.min(an, w.bit);
    w.kaz = A2.y !== B2.y ? A2.y > B2.y ? "A" : "B" : Math.abs(A2.yik - B2.yik) > 5e-3 ? A2.yik > B2.yik ? "A" : "B" : "-";
    d = true;
  }
  return d;
}
var benim = (w, u) => {
  for (const t of ["A", "B"]) {
    const k = w.L[t].findIndex((x) => x.u && x.u === u);
    if (k >= 0) return { t, k };
  }
  return null;
};
function gorunus(w, u, boy2) {
  const t = boy2 === w.boy.A ? "A" : "B", o = t === "A" ? "B" : "A", b = benim(w, u), f = (L) => L.map(({ u: _, ...x }) => x);
  return { bit: w.bit, t0: w.t0, n: w.n, bot: w.bot, dur: w.dur, kaz: !w.kaz ? "" : w.kaz === "-" ? "ber" : w.kaz === t ? "kaz" : "kay", ad: w.ad[t], rad: w.ad[o], biz: f(w.L[t]), on: f(w.L[o]), p: puan(w, t), rp: puan(w, o), ben: b && b.t === t ? b.k : -1, gun: w.gun.map((g) => ({ ...g, s: g.s === t ? 1 : 0 })) };
}

// src/satin.js
var import_app_store_server_library = require("@apple/app-store-server-library");
var KOK = "MIICQzCCAcmgAwIBAgIILcX8iNLFS5UwCgYIKoZIzj0EAwMwZzEbMBkGA1UEAwwSQXBwbGUgUm9vdCBDQSAtIEczMSYwJAYDVQQLDB1BcHBsZSBDZXJ0aWZpY2F0aW9uIEF1dGhvcml0eTETMBEGA1UECgwKQXBwbGUgSW5jLjELMAkGA1UEBhMCVVMwHhcNMTQwNDMwMTgxOTA2WhcNMzkwNDMwMTgxOTA2WjBnMRswGQYDVQQDDBJBcHBsZSBSb290IENBIC0gRzMxJjAkBgNVBAsMHUFwcGxlIENlcnRpZmljYXRpb24gQXV0aG9yaXR5MRMwEQYDVQQKDApBcHBsZSBJbmMuMQswCQYDVQQGEwJVUzB2MBAGByqGSM49AgEGBSuBBAAiA2IABJjpLz1AcqTtkyJygRMc3RCV8cWjTnHcFBbZDuWmBSp3ZHtfTjjTuxxEtX/1H7YyYl3J6YRbTzBPEVoA/VhYDKX1DyxNB0cTddqXl5dvMVztK517IDvYuVTZXpmkOlEKMaNCMEAwHQYDVR0OBBYEFLuw3qFYM4iapIqZ3r6966/ayySrMA8GA1UdEwEB/wQFMAMBAf8wDgYDVR0PAQH/BAQDAgEGMAoGCCqGSM49BAMDA2gAMGUCMQCD6cHEFl4aXTQY2e3v9GwOAEZLuN+yRhHFD/3meoyhpmvOwgPUnPWTxnS4at+qIxUCMG1mihDK1A3UT82NQz60imOlM27jbdoXt2QfyFMm+YhidDkLF1vLUagM6BgD56KyKA==";
var PAKET = "com.yaylacigames.otagakin";
var UYG = 6854323748;
var kokler = [Buffer.from(KOK, "base64")];
if (process.env.FUNCTIONS_EMULATOR === "true" && process.env.DENEME_KOK) kokler.push(Buffer.from(process.env.DENEME_KOK, "base64"));
var D = [import_app_store_server_library.Environment.PRODUCTION, import_app_store_server_library.Environment.SANDBOX].map((o) => new import_app_store_server_library.SignedDataVerifier(kokler, false, o, PAKET, UYG));
async function dogrula(jws) {
  if (typeof jws !== "string" || jws.length > 2e4) return null;
  for (const d of D) {
    try {
      const t = await d.verifyAndDecodeTransaction(jws);
      return t.transactionId && /^\d{1,30}$/.test(t.transactionId) ? t : null;
    } catch (e) {
    }
  }
  return null;
}

// src/index.js
(0, import_app.initializeApp)();
(0, import_v2.setGlobalOptions)({ region: "europe-west3", maxInstances: 5, memory: "512MiB", timeoutSeconds: 30, concurrency: 8 });
var db = (0, import_firestore.getFirestore)();
var O = (u) => db.doc(`oyuncu/${u}`);
var P = (u) => db.doc(`oba/${u}`);
var A = (i) => db.doc(`akin/${i}`);
var B = (i) => db.doc(`boy/${i}`);
var W = (i) => db.doc(`savas/${i}`);
var hata = (m, k = "failed-precondition") => {
  throw new import_https.HttpsError(k, m);
};
var zar = (n) => Math.floor(Math.random() * n);
var simdi = () => Date.now();
var kim = (q) => q.auth?.uid || hata("\xD6nce giri\u015F yap\u0131lmal\u0131.", "unauthenticated");
var secim = (a) => Array.isArray(a) && a.length === 2 && Number.isInteger(a[0]) && Number.isInteger(a[1]) && AD1[a[0]] && AD2[a[1]] ? [a[0], a[1]] : null;
var yeni = () => ({ s: null, t: 0, kupa: 0, kalkan: simdi() + 24 * SAAT, n: 0, gel: [], gun: [], son: [], ad: [zar(AD1.length), zar(AD2.length)], boy: null, temiz: 1, deger: 0, yerT: 0, his: 0, ist: 0, sy: { uz: 0, hv: 0, yo: 0 } });
var art = (o, k, n = 1) => {
  o.sy = { uz: 0, hv: 0, yo: 0, ...o.sy };
  o.sy[k] += n;
};
var kayit = (o) => o?.s ? temizle(JSON.parse(o.s)) : null;
var pay = (o, d) => {
  o.n++;
  o.gel = [...o.gel, { n: o.n, ...d }].slice(-60);
};
var gunluk = (o, g) => {
  o.gun = [{ t: simdi(), ...g }, ...o.gun].slice(0, 12);
};
var guncel = (o) => {
  const s = kayit(o);
  if (!s) return null;
  for (const g of o.gel) if (g.n > s.gl) {
    for (const k of ["o", "y", "a"]) if (g[k]) s[k] = Math.max(0, s[k] + g[k]);
    for (const k in g.er || {}) s.er[k] = Math.max(0, s.er[k] + g.er[k]);
  }
  return s;
};
var cevap = (o) => ({ kupa: o.kupa, kalkan: o.kalkan, ad: o.ad, boy: o.boy, gel: o.gel, gun: o.gun, temiz: o.temiz, adT: o.adT || 0, hz: o.hz || null, sy: o.sy || null, bsv: o.bsv || null });
var vitrin = (o, s) => ({ ad: o.ad, kupa: o.kupa, kalkan: o.kalkan, ot: s ? seviye(s, "otag") : 1, cag: s?.cag || 0, boy: o.boy || "", acik: o.temiz && s ? 1 : 0, gor: simdi(), sn: o.hz?.sn || "ak" });
var esitle = (0, import_https.onCall)(async (q) => {
  const u = kim(q), g = q.data?.s ? temizle(q.data.s) : null;
  if (q.data?.s && (!g || JSON.stringify(g).length > 2e4)) hata("Oba kayd\u0131 bozuk.", "invalid-argument");
  return db.runTransaction(async (t) => {
    const d = await t.get(O(u)), o = d.exists ? d.data() : yeni(), eski = kayit(o);
    let geri = null;
    const ad = secim(q.data?.ad);
    if (ad && (!o.adT || simdi() - o.adT > 7 * 24 * SAAT)) {
      o.ad = ad;
      o.adT = simdi();
    }
    if (eski && (!g || q.data?.degis || eski.t > g.t + 2e3 || g.gl < eski.gl)) geri = JSON.parse(o.s);
    else if (g) {
      const dk = Math.max(0, (simdi() - (o.yerT || simdi())) / 6e4), pg = o.gel.filter((x) => x.n <= g.gl && x.n > (eski?.gl || 0)).reduce((s, x) => s + Math.max(0, (x.o || 0) + (x.y || 0) + 3 * (x.a || 0)) + (x.er ? 400 : 0), 0);
      o.temiz = uygun(g, eski ? o.deger + pg : 0, dk) ? 1 : 0;
      if (o.temiz) o.deger = deger(g);
      o.s = JSON.stringify(g);
      o.yerT = simdi();
    }
    if (g || eski) {
      const s = geri ? eski : g;
      taze(o, s, simdi(), pay);
      o.gel = o.gel.filter((x) => x.n > s.gl);
      t.set(O(u), o);
      t.set(P(u), vitrin(o, s));
    }
    return { ...cevap(o), geri };
  });
});
var rakip = (0, import_https.onCall)(async (q) => {
  const u = kim(q), od = await O(u).get(), o = od.data(), s = guncel(o);
  if (!s) hata("\xD6nce oban kaydedilmeli.");
  if (erSay(s) < 8) hata("Ak\u0131n i\xE7in en az 8 asker gerekir.");
  if (!o.temiz) hata("Oban denetleniyor. Biraz oynay\u0131p yeniden dene.");
  if (simdi() - (o.ara || 0) < 1500) hata("Biraz yava\u015F, yeniden dene.");
  const tohum = 1 + zar(2e9);
  let v = null, vu = null, oc = null;
  const uygunMu = async (id2) => {
    const d = (await O(id2).get()).data();
    return d && guncel(d) ? d : null;
  };
  if (typeof q.data?.oc === "string") {
    oc = o.gun.find((g) => g.id === q.data.oc && g.yon === "geldi" && !g.oc && simdi() - g.t < 48 * SAAT);
    if (!oc?.kim) hata("Bu ak\u0131n\u0131n \xF6c\xFC art\u0131k al\u0131namaz.");
    v = await uygunMu(oc.kim);
    vu = oc.kim;
    if (!v) hata("Bu oba art\u0131k yok.");
  } else {
    const alt = Math.max(0, o.kupa - 60 - zar(120)), L = (await db.collection("oba").where("kupa", ">=", alt).orderBy("kupa").limit(20).get()).docs.filter((d) => {
      const p = d.data();
      return d.id !== u && p.acik && p.kalkan < simdi() && p.gor > simdi() - 30 * 24 * SAAT && p.kupa < o.kupa + 250 && Math.abs(p.ot - seviye(s, "otag")) < 2 && (!o.boy || p.boy !== o.boy) && !o.son.includes(d.id);
    });
    if (L.length) {
      vu = L[zar(L.length)].id;
      v = await uygunMu(vu);
      if (!v) vu = null;
    }
  }
  const bot = v ? null : botYap(s, tohum), vs = v ? guncel(v) : bot.s, ad = v ? v.ad : bot.ad, sp = kur(s, vs, tohum, obaAd(ad), o.hz?.dn), y = yagma(vs, !v), id = db.collection("akin").doc().id;
  await db.batch().set(A(id), { sal: u, sav: vu, salAd: o.ad, savAd: ad, t: simdi(), dur: "acik", tur: "akin", oc: oc?.id || null, sp: JSON.stringify(sp), od: y, yok: import_firestore.Timestamp.fromMillis(simdi() + 14 * 24 * SAAT) }).update(O(u), { ara: simdi() }).commit();
  return { id, ad, kupa: v ? v.kupa : Math.max(0, o.kupa - 10 + zar(20)), od: y, sp, bot: !v, tur: "akin" };
});
var akinBitir = (0, import_https.onCall)(async (q) => {
  const u = kim(q), id = String(q.data?.id || "");
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) hata("Ak\u0131n bulunamad\u0131.", "invalid-argument");
  const L = emirTemiz(q.data?.kayit);
  if (!L) hata("Ak\u0131n kayd\u0131 bozuk.", "invalid-argument");
  const ad = (await A(id).get()).data();
  if (!ad || ad.sal !== u) hata("Ak\u0131n bulunamad\u0131.", "not-found");
  if (ad.dur !== "acik") hata("Bu ak\u0131n zaten bitti.");
  if (simdi() - ad.t > 20 * 6e4) hata("Bu ak\u0131n\u0131n s\xFCresi ge\xE7ti.");
  const sp = JSON.parse(ad.sp), b = oynat(sp, L);
  if (!b) hata("Ak\u0131n kayd\u0131 bozuk.", "invalid-argument");
  if (simdi() - ad.t < b.sure * 900 - 3e3) hata("Ak\u0131n kayd\u0131 bozuk.", "invalid-argument");
  return db.runTransaction(async (t) => {
    const [ak, dO, dV] = await Promise.all([t.get(A(id)), t.get(O(u)), ad.sav ? t.get(O(ad.sav)) : null]);
    if (ak.data().dur !== "acik") hata("Bu ak\u0131n zaten bitti.");
    const o = dO.data(), v = dV?.exists ? dV.data() : null, bB = ad.tur === "hisar" ? await t.get(B(ad.boy)) : null, wD = ad.tur === "savas" ? await t.get(W(ad.sv.id)) : null;
    const er = kayip(sp, b.sag), son = { yildiz: b.yildiz, yikim: b.yikim, zafer: b.zafer, er, od: {}, kupa: 0, kupaV: 0 };
    if (ad.tur === "hisar") {
      const y = bB.data();
      art(o, "hv");
      pay(o, { er, od: 1 });
      if (y?.uid.includes(u)) {
        const h = y.his;
        if (h.sv === ad.sv) {
          h.can = Math.max(0, h.can - b.yikim);
          const w = h.vur[u] || { y: 0 };
          h.vur[u] = { y: Math.round((w.y + b.yikim) * 100) / 100, t: simdi() };
          son.can = h.can;
          son.mx = h.mx;
          if (h.can <= 1e-3) {
            const od = { o: 500 * h.sv, y: 500 * h.sv, a: 160 * h.sv, tp: 1 };
            son.dustu = 1;
            const D2 = Object.keys(h.vur).filter((x) => y.uid.includes(x)), R = await Promise.all(D2.filter((x) => x !== u).map((x) => t.get(O(x))));
            pay(o, { ...od, his: h.sv });
            for (const r of R) if (r.exists) {
              const z = r.data();
              pay(z, { ...od, his: h.sv });
              gunluk(z, { yon: "hisar", sv: h.sv });
              t.set(O(r.id), z);
            }
            gunluk(o, { yon: "hisar", sv: h.sv });
            y.his = hisar(h.sv + 1);
          }
          t.set(B(ad.boy), y);
        }
      }
    } else if (ad.tur === "savas") {
      const w = wD.data(), { t: tr, k, i } = ad.sv;
      for (const q2 in ad.od) son.od[q2] = Math.round(ad.od[q2] * (b.zafer ? 1 : b.yikim * 0.5));
      art(o, "uz");
      pay(o, { ...son.od, er });
      gunluk(o, { id, yon: "gitti", sv: 1, ad: ad.savAd, y: b.yildiz, yik: b.yikim, od: son.od, kupa: 0 });
      if (w && w.dur === "acik" && simdi() <= w.bit && w.L[tr][k]?.u === u) {
        son.yeni = vurusIsle(w, tr, k, i, b.yildiz, b.yikim, simdi());
        son.sayildi = 1;
        t.set(W(ad.sv.id), w);
      }
    } else {
      const f = v ? Math.max(-60, Math.min(120, v.kupa - o.kupa)) : 0;
      son.kupa = b.zafer ? Math.round((v ? 1 : 0.5) * (8 * b.yildiz + 6) * (1 + f / 240)) : -Math.min(o.kupa, 8);
      for (const k in ad.od) son.od[k] = Math.round(ad.od[k] * (b.zafer ? 1 : b.yikim * 0.5));
      if (v) {
        const vs = guncel(v);
        for (const k in son.od) son.od[k] = Math.min(son.od[k], Math.floor(vs?.[k] || 0));
        son.kupaV = b.zafer ? -Math.min(v.kupa, son.kupa) : 5;
        v.kupa += son.kupaV;
        const eks = {};
        for (const k in son.od) eks[k] = -son.od[k];
        pay(v, eks);
        if (b.zafer) v.kalkan = Math.max(v.kalkan, simdi() + 10 * SAAT);
        gunluk(v, { id, yon: "geldi", kim: u, ad: o.ad, y: b.yildiz, yik: b.yikim, od: son.od, kupa: son.kupaV, ocMu: ad.oc ? 1 : 0 });
        t.set(O(ad.sav), v);
        t.update(P(ad.sav), { kupa: v.kupa, kalkan: v.kalkan });
        o.son = [ad.sav, ...o.son.filter((x) => x !== ad.sav)].slice(0, 6);
      }
      art(o, "uz");
      o.kupa += son.kupa;
      if (v) o.kalkan = 0;
      pay(o, { ...son.od, er });
      gunluk(o, { id, yon: "gitti", ad: ad.savAd, y: b.yildiz, yik: b.yikim, od: son.od, kupa: son.kupa });
      if (ad.oc) {
        const g = o.gun.find((x) => x.id === ad.oc);
        if (g) g.oc = 1;
      }
      t.update(P(u), { kupa: o.kupa, kalkan: o.kalkan });
      if (o.boy) t.update(B(o.boy), { [`uye.${u}.kupa`]: o.kupa, top: import_firestore.FieldValue.increment(son.kupa) });
    }
    t.set(O(u), o);
    t.update(A(id), { dur: "bitti", kayit: JSON.stringify(L), son });
    return { ...cevap(o), son };
  });
});
var YOK = () => import_firestore.Timestamp.fromMillis(simdi() + 14 * 24 * SAAT);
var temizL = (L) => L.map(({ _s, ...x }) => x);
var uyeler = async (t, b) => {
  const R = await Promise.all(b.uid.map((x) => t.get(O(x)))), L = [];
  for (const d of R) {
    const o = d.data(), s = guncel(o);
    if (s) L.push({ ...yerYap(d.id, o.ad, s, o.kupa), _s: JSON.stringify(s) });
  }
  return L;
};
function savasYaz(t, idA, bA, idB, bB, LA, LB, tohum) {
  const bot = bB ? 0 : 1, id = db.collection("savas").doc().id;
  if (bot) LB = LA.map((x, j) => {
    const q = botYap(JSON.parse(x._s), tohum + j * 977);
    return { ...yerYap("", q.ad, q.s, Math.max(0, x.kupa - 20 + zar(40))), _s: JSON.stringify(q.s) };
  });
  const w = savasKur({ id: idA, ad: bA.ad, L: LA }, { id: idB, ad: bB ? bB.ad : botAd(tohum), L: LB }, simdi(), bot, tohum);
  w.uid = [];
  for (const tr of ["A", "B"]) {
    w.L[tr].forEach((x, k) => {
      t.set(W(id).collection("ob").doc(tr + k), { s: x._s, yok: YOK() });
      if (x.u) {
        w.uid.push(x.u);
        t.update(O(x.u), { bsv: { id, bit: w.bit, hk: x.hk } });
      }
    });
    w.L[tr] = temizL(w.L[tr]);
  }
  w.yok = YOK();
  t.set(W(id), w);
  bA.svs = id;
  bA.ara = 0;
  t.update(B(idA), { svs: id, ara: 0 });
  if (bB) t.update(B(idB), { svs: id, ara: 0 });
  return w;
}
async function savasBitir(t, w, no) {
  const ids = ["A", "B"].flatMap((tr) => w.L[tr].filter((x) => x.u).map((x) => [x.u, tr, x])), BL = ["A", "B"].filter((tr) => w.boy[tr]), [R, Q] = await Promise.all([Promise.all(ids.map((x) => t.get(O(x[0])))), Promise.all(BL.map((tr) => t.get(B(w.boy[tr]))))]);
  const sonu = (tr) => w.kaz === "-" ? "ber" : w.kaz === tr ? "kaz" : "kay", rk = (tr) => tr === "A" ? "B" : "A";
  R.forEach((d, j) => {
    const [, tr, x] = ids[j], o = d.data();
    if (!o) return;
    if (o.bsv?.id === no) o.bsv = null;
    const s = guncel(o);
    if (s && x.vur > 0) {
      const S = SAVAS_OD[sonu(tr)];
      taze(o, s, simdi(), pay);
      const od = ver(o, s, { altin: S.altin, k: S.k }, pay);
      o.hz.gc.p += S.puan;
      gunluk(o, { yon: "savas", son: sonu(tr), ad: w.ad[rk(tr)], y: puan(w, tr).y, ry: puan(w, rk(tr)).y, od, puan: S.puan, kupa: 0 });
    }
    t.set(d.ref, o);
  });
  Q.forEach((d, j) => {
    const b = d.data(), tr = BL[j];
    if (!b) return;
    const k = sonu(tr), sk = { kaz: 0, kay: 0, ber: 0, ...b.skor };
    sk[k]++;
    t.update(d.ref, { svs: "", ara: 0, skor: sk, sonS: { son: k, ad: w.ad[rk(tr)], p: puan(w, tr), rp: puan(w, rk(tr)), t: simdi(), bot: w.bot } });
  });
}
var savasBak = (u, ara) => db.runTransaction(async (t) => {
  const o = (await t.get(O(u))).data();
  if (!o?.boy) hata("\xD6nce bir boya kat\u0131l.");
  const id = o.boy, b = (await t.get(B(id))).data();
  if (!b?.uid.includes(u)) hata("\xD6nce bir boya kat\u0131l.");
  const don = (w) => ({ sv: w && w.dur === "acik" ? gorunus(w, u, id) : null, ara: b.ara && simdi() - b.ara < ARA_OMUR ? Math.max(0, b.ara + ARA_BEKLE - simdi()) + 1 : 0, skor: b.skor || null, son: b.sonS || null, bas: b.bas === u });
  if (b.svs) {
    const w = (await t.get(W(b.svs))).data();
    if (!w) {
      t.update(B(id), { svs: "" });
      return don(null);
    }
    const d = ilerlet(w, simdi());
    if (w.dur === "bitti") {
      await savasBitir(t, w, b.svs);
      t.set(W(b.svs), w);
      return { ...don(null), bitti: 1 };
    }
    if (d) t.set(W(b.svs), w);
    return don(w);
  }
  if (ara === "iptal") {
    if (b.bas !== u) hata("Bunu yaln\u0131z boy beyi yapabilir.");
    t.update(B(id), { ara: 0 });
    b.ara = 0;
    return don(null);
  }
  if (ara === "ara") {
    if (b.bas !== u) hata("Sava\u015F\u0131 yaln\u0131z boy beyi ba\u015Flatabilir.");
    if (b.ara && simdi() - b.ara < ARA_OMUR) return don(null);
    const L = (await t.get(db.collection("boy").where("ara", ">", simdi() - ARA_OMUR).limit(20))).docs.filter((d) => {
      const q = d.data();
      return d.id !== id && !q.svs && Math.min(q.uid.length, b.uid.length) * 2 >= Math.max(q.uid.length, b.uid.length);
    }).sort((x, y) => Math.abs(x.data().top - b.top) - Math.abs(y.data().top - b.top));
    if (L.length) {
      const q = L[0].data(), [LA, LB] = await Promise.all([uyeler(t, b), uyeler(t, q)]);
      if (LA.length && LB.length) return don(savasYaz(t, id, b, L[0].id, q, LA, LB, 1 + zar(1e9)));
    }
    b.ara = simdi();
    t.update(B(id), { ara: b.ara });
    return don(null);
  }
  if (b.ara && simdi() - b.ara >= ARA_BEKLE) {
    const LA = await uyeler(t, b);
    if (!LA.length) hata("\xD6nce oban kaydedilmeli.");
    return don(savasYaz(t, id, b, "", null, LA, null, 1 + zar(1e9)));
  }
  return don(null);
});
var savasSaldir = (u, i) => db.runTransaction(async (t) => {
  const o = (await t.get(O(u))).data(), s = guncel(o);
  if (!s || !o.boy || !o.bsv) hata("Bu sava\u015Fta yerin yok. Sava\u015F ba\u015Flad\u0131ktan sonra kat\u0131lanlar sonraki sava\u015F\u0131 bekler.");
  if (erSay(s) < 8) hata("Ak\u0131n i\xE7in en az 8 asker gerekir.");
  if (!o.temiz) hata("Oban denetleniyor. Biraz oynay\u0131p yeniden dene.");
  const w = (await t.get(W(o.bsv.id))).data(), m = w && benim(w, u);
  if (!m || w.dur !== "acik" || simdi() > w.bit - 6e4) hata("Sava\u015F bitti.");
  const q = w.L[m.t][m.k], r = m.t === "A" ? "B" : "A", h = w.L[r][i];
  if (!h) hata("Bir oba se\xE7.", "invalid-argument");
  if (q.hk < 1) hata("Bu sava\u015Ftaki ak\u0131nlar\u0131n\u0131 yapt\u0131n.");
  const sd = (await t.get(W(o.bsv.id).collection("ob").doc(r + i))).data(), vs = sd && temizle(JSON.parse(sd.s));
  if (!vs) hata("Bu oba art\u0131k yok.");
  const tohum = 1 + zar(2e9), sp = kur(s, vs, tohum, obaAd(h.ad), o.hz?.dn), od = yagma(vs, 1), id = db.collection("akin").doc().id;
  q.hk--;
  w.yol = simdi() + 20 * 6e4;
  o.bsv.hk = q.hk;
  t.set(W(o.bsv.id), w);
  t.update(O(u), { bsv: o.bsv });
  t.set(A(id), { sal: u, sav: null, salAd: o.ad, savAd: h.ad, t: simdi(), dur: "acik", tur: "savas", sv: { id: o.bsv.id, t: m.t, k: m.k, i }, oc: null, sp: JSON.stringify(sp), od, yok: YOK() });
  return { id, ad: h.ad, od, sp, tur: "savas", bsv: o.bsv };
});
var hisar = (sv) => ({ sv, can: 2 + sv * 1.5, mx: 2 + sv * 1.5, vur: {} });
var kodYap = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPRSTUVYZ23456789"[zar(29)]).join("");
var topla = (b) => {
  b.top = b.uid.reduce((t, x) => t + (b.uye[x]?.kupa || 0), 0);
  return b;
};
var uyeAd = (o) => ({ ad: o.ad, kupa: o.kupa, gor: simdi() });
var boy = (0, import_https.onCall)(async (q) => {
  const u = kim(q), D2 = q.data || {}, is = D2.is;
  if (is === "ara") {
    const L = await db.collection("boy").where("acik", "==", 1).limit(20).get();
    return { L: L.docs.map((d) => {
      const b = d.data();
      return { id: d.id, ad: b.ad, n: b.uid.length, sv: b.his.sv };
    }) };
  }
  if (is === "hisar") {
    const o = (await O(u).get()).data(), s = guncel(o);
    if (!s || !o.boy) hata("\xD6nce bir boya kat\u0131l.");
    if (erSay(s) < 8) hata("Ku\u015Fatma i\xE7in en az 8 asker gerekir.");
    const b = (await B(o.boy).get()).data();
    if (!b?.uid.includes(u)) hata("\xD6nce bir boya kat\u0131l.");
    const w = b.his.vur[u]?.t || 0, kl = w + 4 * SAAT - simdi();
    if (kl > 0) hata(`Askerlerin dinleniyor. ${Math.ceil(kl / 6e4)} dakika sonra yeniden vur.`);
    const tohum = 1 + zar(2e9), sp = hisarKur(s, b.his.sv, tohum, o.hz?.dn), id = db.collection("akin").doc().id;
    await A(id).set({ sal: u, sav: null, salAd: o.ad, savAd: null, t: simdi(), dur: "acik", tur: "hisar", boy: o.boy, sv: b.his.sv, oc: null, sp: JSON.stringify(sp), od: {}, yok: import_firestore.Timestamp.fromMillis(simdi() + 14 * 24 * SAAT) });
    return { id, sp, od: {}, tur: "hisar" };
  }
  if (is === "savas" || is === "savasAra" || is === "savasIptal") return savasBak(u, is === "savasAra" ? "ara" : is === "savasIptal" ? "iptal" : "");
  if (is === "saldir") return savasSaldir(u, Number.isInteger(D2.i) ? D2.i : -1);
  let kodId = null;
  if (is === "katil" && D2.kod) {
    const k = await db.collection("boy").where("kod", "==", String(D2.kod).toUpperCase().slice(0, 6)).limit(1).get();
    if (k.empty) hata("Bu kodda bir boy yok.", "not-found");
    kodId = k.docs[0].id;
  }
  return db.runTransaction(async (t) => {
    const dO = await t.get(O(u));
    if (!dO.exists) hata("\xD6nce oban kaydedilmeli.");
    const o = dO.data();
    if (is === "kur") {
      if (o.boy) hata("Zaten bir boydas\u0131n.");
      const ad = secim(D2.ad) || hata("Boy ad\u0131 se\xE7.", "invalid-argument"), id2 = db.collection("boy").doc().id, b2 = { ad, kod: kodYap(), acik: 1, bas: u, uid: [u], uye: { [u]: uyeAd(o) }, ist: {}, mes: [], his: hisar(1), t: simdi() };
      o.boy = id2;
      t.set(B(id2), topla(b2));
      t.set(O(u), o);
      t.update(P(u), { boy: id2 });
      return { boy: id2 };
    }
    if (is === "katil") {
      if (o.boy) hata("\xD6nce boyundan ayr\u0131l.");
      const id2 = kodId || String(D2.id || "");
      if (!/^[A-Za-z0-9]{10,40}$/.test(id2)) hata("Boy bulunamad\u0131.", "invalid-argument");
      const b2 = (await t.get(B(id2))).data();
      if (!b2 || !kodId && !b2.acik) hata("Boy bulunamad\u0131.", "not-found");
      if (b2.uid.length >= BOY_EN) hata("Bu boy dolu.");
      b2.uid.push(u);
      b2.uye[u] = uyeAd(o);
      b2.acik = b2.uid.length < BOY_EN ? 1 : 0;
      o.boy = id2;
      t.set(B(id2), topla(b2));
      t.set(O(u), o);
      t.update(P(u), { boy: id2 });
      return { boy: id2 };
    }
    if (!o.boy) hata("\xD6nce bir boya kat\u0131l.");
    const id = o.boy, b = (await t.get(B(id))).data();
    if (!b?.uid.includes(u)) {
      o.boy = null;
      t.set(O(u), o);
      t.update(P(u), { boy: "" });
      return { boy: null };
    }
    const cik = (x) => {
      b.uid = b.uid.filter((y) => y !== x);
      delete b.uye[x];
      delete b.ist[x];
      b.acik = 1;
      if (b.bas === x) b.bas = b.uid[0] || "";
    };
    if (is === "ayril") {
      cik(u);
      o.boy = null;
      o.bsv = null;
      if (b.uid.length) t.set(B(id), topla(b));
      else t.delete(B(id));
      t.set(O(u), o);
      t.update(P(u), { boy: "" });
      return { boy: null };
    }
    if (is === "cikar") {
      if (b.bas !== u || D2.kim === u || !b.uid.includes(D2.kim)) hata("Bunu yaln\u0131z boy beyi yapabilir.");
      const x = await t.get(O(D2.kim));
      cik(D2.kim);
      if (x.exists) {
        t.update(O(D2.kim), { boy: null, bsv: null });
        t.update(P(D2.kim), { boy: "" });
      }
      t.set(B(id), topla(b));
      return { boy: id };
    }
    b.uye[u] = uyeAd(o);
    if (is === "mesaj") {
      if (!Number.isInteger(D2.m) || !MESAJ[D2.m]) hata("Mesaj se\xE7.", "invalid-argument");
      if (b.mes.filter((m) => m.u === u && simdi() - m.t < 6e4).length > 4) hata("Biraz bekle, sonra yaz.");
      b.mes = [...b.mes, { u, m: D2.m, t: simdi() }].slice(-30);
    } else if (is === "iste") {
      if (simdi() - (o.ist || 0) < 6 * SAAT) hata(`${Math.ceil((o.ist + 6 * SAAT - simdi()) / 6e4)} dakika sonra yeniden isteyebilirsin.`);
      const s = guncel(o);
      if (!s || erSay(s) + 1 > yerHesap(s)) hata("Asker yerin dolu.");
      o.ist = simdi();
      b.ist[u] = { n: Math.min(ISTEK_EN, yerHesap(s) - erSay(s)), al: 0, ver: {}, t: simdi() };
      t.set(O(u), o);
    } else if (is === "yolla") {
      const w = b.ist[D2.kim];
      if (!w || D2.kim === u) hata("Bu istek kapanm\u0131\u015F.");
      if (!ERLER.includes(D2.tur)) hata("Asker se\xE7.", "invalid-argument");
      const s = guncel(o), n = Math.min(VER_EN - (w.ver[u] || 0), w.n - w.al, s?.er[D2.tur] || 0);
      if (n < 1) hata("Yollayacak asker kalmad\u0131.");
      const x = await t.get(O(D2.kim));
      if (!x.exists) hata("Bu istek kapanm\u0131\u015F.");
      const v = x.data();
      art(o, "yo", n);
      pay(o, { er: { [D2.tur]: -n }, a: 3 * n });
      pay(v, { er: { [D2.tur]: n } });
      gunluk(v, { yon: "asker", ad: o.ad, n, tur: D2.tur });
      w.al += n;
      w.ver[u] = (w.ver[u] || 0) + n;
      if (w.al >= w.n) delete b.ist[D2.kim];
      t.set(O(u), o);
      t.set(O(D2.kim), v);
      t.set(B(id), topla(b));
      return cevap(o);
    } else if (is !== "bak") hata("Bilinmeyen i\u015F.", "invalid-argument");
    t.set(B(id), topla(b));
    return { boy: id };
  });
});
var sil = (0, import_https.onCall)(async (q) => {
  const u = kim(q), o = (await O(u).get()).data();
  if (o?.boy) await db.runTransaction(async (t) => {
    const d = await t.get(B(o.boy)), b = d.data();
    if (!b) return;
    b.uid = b.uid.filter((x) => x !== u);
    delete b.uye[u];
    delete b.ist[u];
    delete b.his.vur[u];
    b.mes = b.mes.filter((m) => m.u !== u);
    if (b.bas === u) b.bas = b.uid[0] || "";
    if (b.uid.length) t.set(d.ref, b);
    else t.delete(d.ref);
  });
  for (const k of ["sal", "sav"]) {
    for (; ; ) {
      const L = await db.collection("akin").where(k, "==", u).limit(200).get();
      if (L.empty) break;
      const w = db.batch();
      L.docs.forEach((d) => w.delete(d.ref));
      await w.commit();
    }
  }
  for (const d of (await db.collection("savas").where("uid", "array-contains", u).get()).docs) await db.runTransaction(async (t) => {
    const w = (await t.get(d.ref)).data();
    if (!w) return;
    w.uid = w.uid.filter((x) => x !== u);
    for (const k of ["A", "B"]) for (const x of w.L[k]) if (x.u === u) x.u = "";
    t.set(d.ref, w);
  });
  for (const d of (await db.collection("satis").where("u", "==", u).get()).docs) await d.ref.update({ u: "" });
  await db.batch().delete(O(u)).delete(P(u)).commit();
  await (0, import_auth.getAuth)().deleteUser(u);
  return { tamam: 1 };
});
var hazine = (0, import_https.onCall)(async (q) => {
  const u = kim(q), D2 = q.data || {};
  return db.runTransaction(async (t) => {
    const o = (await t.get(O(u))).data(), s = guncel(o);
    if (!s) hata("\xD6nce oban kaydedilmeli.");
    const r = hazineIs(o, s, D2, simdi(), pay);
    if (typeof r === "string") hata(r);
    t.set(O(u), o);
    t.update(P(u), { sn: o.hz.sn, kalkan: o.kalkan });
    return { ...cevap(o), ...r };
  });
});
var satin = (0, import_https.onCall)(async (q) => {
  const u = kim(q), d = await dogrula(q.data?.jws).catch(() => null);
  if (!d || !Object.hasOwn(URUN, d.productId)) hata("Sat\u0131n alma do\u011Frulanamad\u0131.", "invalid-argument");
  if (d.revocationDate) hata("Bu sat\u0131n alma iade edilmi\u015F.");
  const R = db.doc("satis/" + d.transactionId);
  return db.runTransaction(async (t) => {
    const [x, y] = await Promise.all([t.get(R), t.get(O(u))]), o = y.data(), s = guncel(o);
    if (!s) hata("\xD6nce oban kaydedilmeli.");
    if (x.exists) return { ...cevap(o), od: {}, eski: 1 };
    const r = satinIsle(o, s, d.productId, simdi(), pay);
    t.set(R, { u, urun: d.productId, t: simdi(), ort: d.environment, adet: 1 });
    t.set(O(u), o);
    t.update(P(u), { sn: o.hz.sn });
    return { ...cevap(o), ...r };
  });
});
var bel = {};
var liste = async (k, f) => {
  if (!bel[k] || simdi() - bel[k].t > 6e4) bel[k] = { t: simdi(), L: await f() };
  return bel[k].L;
};
var sirala2 = (0, import_https.onCall)(async (q) => {
  const u = kim(q), say3 = async (c, a, v) => (await db.collection(c).where(a, ">", v).count().get()).data().count + 1;
  if (q.data?.tur === "boy") {
    const L2 = await liste("boy", async () => (await db.collection("boy").orderBy("top", "desc").limit(50).get()).docs.map((d) => {
      const b2 = d.data();
      return { id: d.id, ad: b2.ad, kupa: b2.top, n: b2.uid.length, sv: b2.his.sv };
    })), o = (await O(u).get()).data(), b = o?.boy ? (await B(o.boy).get()).data() : null;
    return { L: L2, ben: b ? { id: o.boy, ad: b.ad, kupa: b.top || 0, n: b.uid.length, sv: b.his.sv, sira: await say3("boy", "top", b.top || 0) } : null };
  }
  const L = await liste("oba", async () => (await db.collection("oba").orderBy("kupa", "desc").limit(50).get()).docs.map((d) => {
    const p2 = d.data();
    return { id: d.id, ad: p2.ad, kupa: p2.kupa, ot: p2.ot, sn: p2.sn || "ak" };
  })), p = (await P(u).get()).data();
  return { L, ben: p ? { id: u, ad: p.ad, kupa: p.kupa, ot: p.ot, sn: p.sn || "ak", sira: await say3("oba", "kupa", p.kupa) } : null };
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  akinBitir,
  boy,
  esitle,
  hazine,
  rakip,
  satin,
  sil,
  sirala
});
