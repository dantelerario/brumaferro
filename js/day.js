// Il tempo: ore del giorno, stagioni di luce, meteo. Ogni terra ha i suoi cieli; qui si mescolano.
import { Tx } from './lingua.js';
import { THREE } from './gfx.js';
import { clamp, lerp, sstep } from './util.js';

// Ore intere del ciclo: un giorno dura 48 minuti veri
export const RATE = 24 / (48 * 60);
// ritocchi al cielo di base di ogni mappa (che è sempre la sua sera). s: ora di inizio della fase piena, e: fine
const NIGHT = { top: 0x0a1022, mid: 0x18233f, cl: 0x4a5878, cd: 0x10141f, sc: 0x9cb8ec, si: 1.55, fa: 0x1f2a42, fb: 0x3c5076, hs: 0x5a74aa, hg: 0x2c323c, hi: 1.5, rim: 0x6a8ac8, moon: 0xdfe8ff, disc: .052, stars: 1.25, lift: [.0, .008, .03], gain: [.95, .99, 1.07], exp: 1.95 };
const PH = {
  dun: { alba: { top: 0x3a4568, mid: 0x8a86a0, cl: 0xe8bcb0, cd: 0x565a74, sc: 0xffd2b0, si: 2.9, fa: 0x7c86a0, fb: 0xf0b89c, hs: 0xa0acd0, hg: 0x50493f, hi: 1.5, fogk: 1.7, gain: [1.02, 1, 1.01] }, giorno: { top: 0x2e62a8, mid: 0x7fb0d8, cl: 0xf6f8f8, cd: 0x8298b0, sc: 0xfff2d4, si: 4.7, fa: 0x86b0cc, fb: 0xd4dcc8, hs: 0xbccfdc, hg: 0x6c734a, hi: 2.15, rim: 0xa0b4c8, moon: 0xfff4dc, lift: [.006, .01, .016], gain: [1, 1.01, .99], exp: 1.62 }, notte: NIGHT },
  wea: { alba: { top: 0x3a4564, mid: 0x9a8a90, cl: 0xf0c4a0, cd: 0x5c5460, sc: 0xffcfa0, si: 3.4, fa: 0x958c90, fb: 0xf6bc8c, hs: 0xaeb0c8, hg: 0x5e5040, hi: 1.5, fogk: 1.6 }, giorno: { top: 0x3468a6, mid: 0x92bcd4, cl: 0xfff6e6, cd: 0x9a9690, sc: 0xfff2d4, si: 4.8, fa: 0x98b6cc, fb: 0xe6dcbc, hs: 0xc6d0d6, hg: 0x84703f, hi: 2.05, rim: 0xb8b49c, moon: 0xfff0d0, lift: [.01, .008, .01], gain: [1.01, 1, 1], exp: 1.46 }, notte: { ...NIGHT, fb: 0x54506a, hg: 0x363230 } },
  // la Lunga Notte: il sole non sorge, a mezzogiorno il cielo schiarisce soltanto
  ska: { alba: null, giorno: { top: 0x203a60, mid: 0x6a7ea0, cl: 0xc0a8b8, cd: 0x38465e, sc: 0xd0d8f4, si: 3.5, fa: 0x5e7896, fb: 0xd0a4a8, hs: 0x90acd4, hg: 0x56606c, hi: 2.3, rim: 0xa8bcd8, stars: .25, aurk: .0, gain: [1.0, .99, 1.04], exp: 1.6 }, notte: { top: 0x040816, mid: 0x13243c, si: 3.2, aurk: 1.5, stars: 1.6, hi: 1.95 } },
  gola: { alba: { top: 0x343a52, mid: 0x7c6a74, cl: 0xd8a890, cd: 0x4c404c, si: 3.2, fogk: 1.6 }, giorno: { top: 0x3e6094, mid: 0x9aa4b4, cl: 0xf0dcc8, cd: 0x84787a, sc: 0xffe6c4, si: 4.7, fa: 0x9c9c9c, fb: 0xe8c49c, hs: 0xb0c0dc, hg: 0x745c48, hi: 2.05, rim: 0xb8a49c, moon: 0xffeacc, exp: 1.6 }, notte: { ...NIGHT, mid: 0x2a2436, fa: 0x2c2838, fb: 0x5c4458, hg: 0x382e30 } },
  // l'eclissi non tramonta: cambia solo quanto morde
  livide: { alba: null, giorno: {}, notte: { top: 0x0a1014, mid: 0x26302f, cl: 0x5a6258, cd: 0x161c1c, sc: 0xc8dcc0, si: 1.9, fa: 0x2c3634, fb: 0x66705c, hs: 0x5e7070, hg: 0x2e2e28, hi: 1.4, rim: 0x7a9a88, stars: .9, exp: 2.35, lift: [0, .012, .014] } },
};
// il meteo di ogni terra: [tipo, peso]
const WX = { dun: [['sereno', 4], ['velato', 3], ['pioggia', 3], ['temporale', 1], ['nebbia', 2]], wea: [['sereno', 5], ['velato', 3], ['pioggia', 2], ['temporale', 1.4], ['nebbia', 1]], ska: [['sereno', 4], ['neve', 4], ['bufera', 1.6], ['velato', 2]], gola: [['sereno', 3], ['velato', 3], ['pioggia', 2], ['temporale', 2], ['nebbia', 1.5]], livide: [['velato', 4], ['temporale', 2.4], ['pioggia', 2], ['nebbia', 2], ['sereno', 2]] };
export const WXN = { sereno: Tx('cielo sereno'), velato: Tx('cielo coperto'), pioggia: Tx('pioggia'), temporale: Tx('temporale'), nebbia: Tx('nebbia'), neve: Tx('neve'), bufera: Tx('bufera') };
// cov: nuvole in più, sun: luce diretta, fog: nebbia, wet: bagnato, rain/snow: fiocchi e gocce, wind: vento, dk: cielo scuro
const WP = { sereno: { cov: -.08, sun: 1.08, fog: .62, sh: .5 }, velato: { cov: .2, sun: .62, fog: 1.15, dk: .12, sh: .25 }, pioggia: { cov: .34, sun: .3, fog: 1.7, wet: 1, rain: .62, wind: .4, dk: .3, sh: .1 }, temporale: { cov: .42, sun: .16, fog: 1.9, wet: 1, rain: 1, wind: 1, dk: .46, storm: 1, sh: 0 }, nebbia: { cov: .14, sun: .5, fog: 2.6, wet: .35, dk: .06, sh: .1 }, neve: { cov: .22, sun: .6, fog: 1.7, snow: .55, wind: .2, dk: .08, sh: .15 }, bufera: { cov: .4, sun: .3, fog: 3.4, snow: 1, wind: 1.3, dk: .2, sh: 0 } };
const W0 = { cov: 0, sun: 1, fog: 1, wet: 0, rain: 0, snow: 0, wind: 0, dk: 0, storm: 0, sh: .4 };
const COLS = ['top', 'mid', 'cl', 'cd', 'sc', 'fa', 'fb', 'hs', 'hg', 'rim', 'moon'], NUM = ['si', 'hi', 'disc', 'stars', 'exp', 'fogk', 'aurk'], VEC = ['lift', 'gain'];

// colori del cielo più vivi, a parità di luce
const vivo = (c, s) => { const l = c.r * .3 + c.g * .59 + c.b * .11; return c.setRGB(Math.max(0, l + (c.r - l) * s), Math.max(0, l + (c.g - l) * s), Math.max(0, l + (c.b - l) * s)); };

export class Day {
  constructor() { this.t = 17; this.wx = 'sereno'; this.w = { ...W0 }; this.left = 200; this.fix = null; this.tmp = new THREE.Color(); this.out = { col: Object.fromEntries(COLS.map(k => [k, new THREE.Color()])), lift: [0, 0, 0], gain: [1, 1, 1], sun: new THREE.Vector3() }; }
  zone(Z, id) { id = Z.like || id; this.id = id; this.S = Z.sky; this.on = !Z.dng && !!PH[id]; const P = PH[id] || {}, base = { fogk: 1, aurk: 1, stars: 0, ...Z.sky }; const mk = o => { const r = {}; const s = { ...base, ...o }; for (const k of COLS) r[k] = vivo(new THREE.Color(s[k]), !this.on || k === 'moon' || k === 'sc' ? 1 : 1.2); for (const k of NUM) r[k] = s[k] ?? 1; if (this.on) { r.exp *= 1.1; r.hi *= 1.12; } for (const k of VEC) r[k] = s[k]; return r; }; this.k = { sera: mk(id === 'dun' || id === 'wea' || id === 'gola' ? { disc: base.disc } : {}), alba: mk(P.alba || {}), giorno: mk(P.giorno || {}), notte: mk(P.notte || {}) }; if (this.on && !WX[id].some(q => q[0] === this.wx)) this.wx = 'sereno'; Object.assign(this.w, W0, WP[this.wx] || {}); if (!this.on) Object.assign(this.w, W0, { cov: 0, sh: 0 }); }
  hour() { return this.fix ?? this.t; }
  night() { const h = this.hour(); return this.id === 'ska' ? .8 + .2 * (1 - this.mix().giorno) : clamp(1 - sstep(5, 6.6, h) + sstep(18.9, 20.6, h)); }
  // pesi delle quattro luci
  mix() { const h = this.hour(), a = this.id === 'ska' || this.id === 'livide', n = clamp(1 - sstep(4.6, 6, h) + sstep(19.2, 20.6, h)), g = sstep(7, a ? 9 : 9.4, h) * (1 - sstep(14.5, 17.4, h)), al = a ? 0 : sstep(4.6, 6, h) * (1 - sstep(7, 9.4, h)); return { notte: n, giorno: g * (1 - n), alba: al * (1 - n), sera: Math.max(0, 1 - n - g - al) }; }
  wxn() { return WXN[this.wx]; }
  name() { const h = this.hour(); return h < 4.8 || h >= 21 ? Tx('Notte') : h < 7 ? Tx('Alba') : h < 11.5 ? Tx('Mattina') : h < 13.5 ? Tx('Mezzogiorno') : h < 17 ? Tx('Pomeriggio') : h < 19.6 ? Tx('Sera') : Tx('Crepuscolo'); }
  // direzione della luce e quanto è alta sull'orizzonte
  body(o) { const B = this.S.sun, el0 = B[1] / Math.hypot(...B), az0 = Math.atan2(B[0], B[2]), h = this.hour(); if (!this.on || this.id === 'livide') { o.set(...B).normalize(); return 1; } let el, az, k; if (this.id === 'ska') { const p = h / 24; az = az0 + Math.sin(p * 6.283) * .9; el = .42 + .16 * Math.cos(p * 6.283); k = 1; } else if (h > 5.2 && h < 20) { const p = (h - 5.2) / 14.8; el = Math.max(.02, Math.sin(p * Math.PI) * .86); const p1 = (17.6 - 5.2) / 14.8, e1 = Math.sin(p1 * Math.PI) * .86; el = lerp(el, el * el0 / e1, sstep(.62, .84, p)); az = az0 + (p1 - p) * 2.5; k = sstep(5.3, 6.4, h) * (1 - sstep(18.9, 19.9, h)); } else { const p = ((h - 20 + 24) % 24) / 9.2; el = .3 + .34 * Math.sin(p * Math.PI); az = az0 + 1.2 - p * 1.9; k = sstep(0, .09, p) * (1 - sstep(.91, 1, p)); } const c = Math.sqrt(1 - el * el); o.set(Math.sin(az) * c, el, Math.cos(az) * c); return k; }
  pick(r = Math.random()) { const L = WX[this.id], s = L.reduce((a, q) => a + q[1], 0); r *= s; for (const q of L) if ((r -= q[1]) <= 0) return q[0]; return 'sereno'; }
  force(k) { if (WP[k]) { this.wx = k; this.left = 420; this.quick = 1; } }
  step(dt) { if (!this.on) return; this.t = (this.t + dt * RATE) % 24; this.left -= dt; if (this.left <= 0 && !this.calm) { const p = this.wx; this.wx = this.pick(); if (this.wx === p) this.wx = this.pick(); this.left = 200 + Math.random() * 280; } const T = { ...W0, ...WP[this.wx] }, k = 1 - Math.exp(-dt / (this.quick ? .6 : 13)); for (const q in T) this.w[q] += (T[q] - this.w[q]) * (q === 'wet' && T[q] < this.w[q] ? k * .35 : k); if (this.quick && (this.quick -= dt * .3) <= 0) this.quick = 0; }
  // miscela finale
  now() { const m = this.on ? this.mix() : { sera: 1, alba: 0, giorno: 0, notte: 0 }, o = this.out, w = this.w; for (const k of COLS) { const c = o.col[k].setRGB(0, 0, 0); for (const p in m) if (m[p] > 0) { const q = this.k[p][k]; c.r += q.r * m[p]; c.g += q.g * m[p]; c.b += q.b * m[p]; } } for (const k of NUM) { o[k] = 0; for (const p in m) o[k] += this.k[p][k] * m[p]; } for (const k of VEC) for (let i = 0; i < 3; i++) { o[k][i] = 0; for (const p in m) o[k][i] += this.k[p][k][i] * m[p]; } o.lit = this.body(o.sun); o.m = m;
    if (w.dk > .001) { const g = this.tmp, D = (c, a) => { const l = c.r * .3 + c.g * .5 + c.b * .2; g.setRGB(l * .82, l * .9, l); c.lerp(g, a); }; for (const k of ['top', 'mid', 'cl', 'cd', 'fa', 'fb', 'hs', 'sc']) D(o.col[k], Math.min(1, w.dk * 1.7)); for (const k of ['top', 'mid', 'cl', 'cd']) o.col[k].multiplyScalar(1 - w.dk * .55); o.col.fa.multiplyScalar(1 - w.dk * .22); o.col.fb.lerp(o.col.fa, Math.min(1, w.dk * 1.6)); }
    o.si *= o.lit * w.sun; o.hi *= 1 + (1 - w.sun) * .12; o.cov = clamp(this.S.cov + w.cov, 0, .98); o.aurk *= 1 - clamp(w.cov * 2.4); o.stars *= 1 - clamp(w.cov * 2); return o; }
}
