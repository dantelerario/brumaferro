// Terre della 4.0: campi di battaglia per fascia di livello, sotterranei bassi, contrade con le case.
import { Tx } from './lingua.js';
export function terre(Z, PL) {
  const G = Z.gola, cl = o => JSON.parse(JSON.stringify(o)); G.sub = Tx('Campo di battaglia, livelli 15-24'); G.min = 15; G.lv = [15, 24];
  // ---- campi di battaglia ----
  const mk = (id, o) => { const q = Z[id] = { ...cl(G), like: 'gola', ...o }; q.links = [['b:dun', 'k:' + q.keeps[0].id], ['b:wea', 'k:' + q.keeps[0].id], ['b:ska', 'k:' + q.keeps[0].id]]; return q; };
  mk('guado', { n: Tx('Guado Rosso'), sub: Tx('Campo di battaglia, livelli 1-14'), min: 1, cap: 14, lv: [1, 14], like: 'dun', size: 600, water: -1.2,
    ter: { seed: 83, f: .0058, a: 13, base: 8, m: 26, mb: .02, edge: 68, lit: .1, dust: .5 }, lakes: [[-46, -70, 26, 3.4], [6, -92, 30, 3.4], [60, -84, 26, 3.4], [-150, 20, 24, 4], [158, 6, 26, 4]],
    flats: [[0, 40, 44, 6], [-190, 176, 30], [190, 176, 30], [0, -206, 30]],
    roads: [{ p: [[-190, 176], [-120, 160], [-60, 126], [0, 98]] }, { p: [[190, 176], [120, 160], [60, 126], [0, 98]] }, { p: [[0, -206], [96, -170], [116, -70], [92, 30], [48, 84], [0, 98]] }, { p: [[0, 98], [0, 70]] }, { p: [[0, -206], [-100, -160], [-106, -60], [-88, 40], [-46, 88], [0, 98]], w: 3 }],
    col: cl(Z.dun.col), grass: cl(Z.dun.grass), wat: { deep: 0x2a0c08, shal: 0x6a2c20, sky: 0x8a5a4a }, sky: { ...cl(Z.dun.sky), sun: [-.5, .42, .5] }, trees: cl(Z.dun.trees).map(t => ({ ...t, n: Math.round(t.n * .4) })), bush: cl(Z.dun.bush).map(t => ({ ...t, n: Math.round(t.n * .4) })), rocks: { c: 0x6f6c6a, n: 300 },
    bases: { dun: [-190, 176], wea: [190, 176], ska: [0, -206] }, keeps: [{ id: 'bastia', n: Tx('Bastia del Guado'), x: 0, z: 40, ry: 0, r: 24, st: 'dun', own: null, val: 3 }], spots: [[-110, 140], [110, 140], [98, -40], [-96, -30], [0, 126]] });
  mk('altura', { n: Tx('Altopiano dei Corni'), sub: Tx('Campo di battaglia, livelli 25-39'), min: 25, cap: 39, lv: [25, 39], like: 'ska', size: 680, water: -8,
    ter: { seed: 59, f: .0060, a: 22, base: 14, m: 44, mb: .04, edge: 84, lit: .2, dust: .55 }, lakes: [[170, -40, 28, 5], [-176, -20, 26, 5]],
    flats: [[0, 10, 48, 8], [-214, 196, 32], [214, 196, 32], [0, -236, 32]],
    roads: [{ p: [[-214, 196], [-150, 150], [-70, 110], [0, 70]] }, { p: [[214, 196], [150, 150], [70, 110], [0, 70]] }, { p: [[0, -236], [84, -180], [104, -80], [84, 20], [44, 62], [0, 70]] }, { p: [[0, 70], [0, 40]] }, { p: [[0, -236], [-90, -170], [-108, -70], [-86, 26], [-46, 66], [0, 70]], w: 3 }],
    col: cl(Z.ska.col), grass: cl(Z.ska.grass), wat: cl(Z.ska.wat), sky: { ...cl(Z.ska.sky), sun: [.5, .4, .5] }, trees: cl(Z.ska.trees).map(t => ({ ...t, n: Math.round(t.n * .45) })), bush: cl(Z.ska.bush).map(t => ({ ...t, n: Math.round(t.n * .45) })), rocks: { c: 0x6a7078, n: 460 },
    bases: { dun: [-214, 196], wea: [214, 196], ska: [0, -236] }, keeps: [{ id: 'corni', n: Tx('Rocca dei Corni'), x: 0, z: 10, ry: 0, r: 24, st: 'ska', own: null, val: 3 }], spots: [[-120, 130], [120, 130], [96, -70], [-98, -60], [0, 100]] });
  // ---- sotterranei bassi ----
  const D = (id, from, n, lk) => { Z[id] = { ...cl(Z[from]), n, sub: Tx('Sotterraneo, livelli 7-18'), size: 146, lv: [7, 18] }; };
  D('l_dun', 'd_dun', Tx('Cunicoli di Fearnmore')); D('l_wea', 'd_wea', Tx('Cantine del Contrabbando')); D('l_ska', 'd_ska', Tx('Grotte delle Foche'));
  const P = { dun: [-150, 318, 2.4, 'l_dun', Tx('Cunicoli di Fearnmore')], wea: [318, 292, -2.5, 'l_wea', Tx('Cantine del Contrabbando')], ska: [112, 324, -2.6, 'l_ska', Tx('Grotte delle Foche')] }; for (const k in P) { Z[k].portals.push(P[k]); Z[k].flats.push([P[k][0], P[k][1], 11, 0, null, 0]); }
  // ---- contrade ----
  const C = (id, k, n) => { const s = Z[k], q = Z[id] = { ...cl(s), like: k, n, sub: Tx('Contrada delle case'), con: 1, portals: [], realm: k, size: 380, lv: [1, 50], lakes: [], water: s.water, ter: { ...cl(s.ter), seed: s.ter.seed + 100, a: 7, m: 18, edge: 70, base: Math.max(8, (s.water || 0) + 7) }, flats: [[0, 0, 112, 0, null, 0]], roads: [{ p: Array.from({ length: 25 }, (_, i) => [Math.sin(i / 24 * Math.PI * 2) * 56, Math.cos(i / 24 * Math.PI * 2) * 56]) }, { p: [[0, 20], [0, 56]], w: 3 }, { p: [[0, -20], [0, -56]], w: 3 }, { p: [[20, 0], [56, 0]], w: 3 }, { p: [[-20, 0], [-56, 0]], w: 3 }], trees: cl(s.trees).map(t => ({ ...t, n: Math.round(t.n * .16) })), bush: cl(s.bush).map(t => ({ ...t, n: Math.round(t.n * .16) })), rocks: { ...cl(s.rocks), n: 90 } }; delete q._sites; delete q.fields; PL[id] = [[n, 0, 0, 100, 'con']]; };
  C('c_dun', 'dun', Tx('Contrada del Biancospino')); C('c_wea', 'wea', Tx('Contrada del Pozzo Vecchio')); C('c_ska', 'ska', Tx('Contrada dei Remi'));
}
// stanze dei sotterranei bassi: [colonna, riga, larghezza, profondità, altezza]
const LOW = [[9, 21, 5, 4, 5.2], [8, 14, 7, 5, 6], [1, 13, 5, 6, 5.6], [17, 13, 6, 6, 5.6], [1, 4, 6, 6, 5.6], [16, 4, 7, 6, 6], [8, 1, 7, 7, 7.5]], LL = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6]];
export function layBassi(LAY) { const m = (id, from, c, th) => LAY[id] = { w: 24, h: 26, r: LOW, l: LL, in: [0], th: { ...LAY[from].th, ...th }, c };
  m('l_dun', 'd_dun', [['l_rat', 7, 9, 1, 6], ['l_min', 9, 11, 2, 5], ['l_rag', 9, 12, 3, 5], ['l_min', 12, 14, 4, 5], ['l_ste', 12, 15, 5, 5], ['l_min', 14, 16, 6, 4], ['l_b1', 18, 18, 6, 1]], { wall: ['rock', 0x5e564a], ceil: ['rock', 0x3e3830], glow: 0x80ffb0 });
  m('l_wea', 'd_wea', [['l_rat', 7, 9, 1, 6], ['l_con', 9, 11, 2, 5], ['l_rag', 9, 12, 3, 5], ['l_con', 12, 14, 4, 5], ['l_ste', 12, 15, 5, 5], ['l_con', 14, 16, 6, 4], ['l_b2', 18, 18, 6, 1]], { wall: ['brick', 0x7a5e4a], glow: 0xffa050 });
  m('l_ska', 'd_ska', [['l_rat', 7, 9, 1, 6], ['l_foc', 9, 11, 2, 5], ['l_rag', 9, 12, 3, 5], ['l_foc', 12, 14, 4, 5], ['l_ste', 12, 15, 5, 5], ['l_foc', 14, 16, 6, 4], ['l_b3', 18, 18, 6, 1]], { wall: ['rock', 0x4e5c68], glow: 0x70e0ff }); }
