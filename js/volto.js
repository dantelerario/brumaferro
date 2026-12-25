// Volti, capelli e barbe. La testa è una maglia disegnata a mano, riga per riga (centimetri, dal mento), arrotondata da curve che non sbordano mai:
// piani netti, arcate e zigomi forti, occhi grandi e incassati. Il chiaroscuro è dipinto nei vertici, come su un modello colorato a pennello.
import { Hard } from './sdf.js';
import { V, clamp, lerp, sstep, noise3 } from './util.js';
import { B } from './char.js';
const { sin, cos, PI, abs, sqrt, min, max, hypot, atan2, exp } = Math, GR = PI / 180;

// ---------- la maglia: righe dalla fronte (3) al sottomento (23), colonne dalla mezzeria (0) all'orecchio (9). Ogni punto è x, y, z ----------
// 3 attaccatura 4 fronte 5 sopra l'arcata 6 arcata 7 sotto l'arcata 8 piega della palpebra 9 bordo di sopra 10 bordo di sotto 11 sotto l'occhio 12 zigomo 13 punta del naso
// 14 sotto la punta 15 base del naso 16 labbro di sopra 17 e 18 linea della bocca 19 labbro di sotto 20 piega 21 mento 22 filo della mandibola 23 sottomento
const UOMO = `
0,18.2,8.8 .8,18.2,8.75 1.7,18.2,8.6 2.6,18.15,8.3 3.5,18.1,7.9 4.4,18,7.2 5.3,17.8,6.2 6.2,17.5,4.6 6.95,17.2,2.4 7.3,17,-.4
0,15.8,9.5 .8,15.8,9.45 1.7,15.8,9.35 2.6,15.8,9.1 3.5,15.8,8.7 4.4,15.7,8.05 5.3,15.6,7 6.2,15.5,5.3 7,15.4,2.8 7.4,15.3,-.4
0,14.1,9.75 .8,14.1,9.8 1.7,14.2,9.85 2.6,14.4,9.75 3.5,14.6,9.4 4.4,14.6,8.75 5.3,14.4,7.6 6.2,14.2,5.8 6.95,14.1,3 7.4,14,-.4
0,12.9,9.95 .8,12.8,10.3 1.6,12.65,10.65 2.5,12.85,10.7 3.5,13.2,10.4 4.5,13.4,9.7 5.4,13.2,8.4 6.15,12.8,6.4 6.85,12.6,3.2 7.35,12.5,-.4
0,11.9,9.5 .65,11.85,9.3 1.3,11.85,8.9 2.15,12,8.65 3.2,12.35,8.85 4.2,12.4,8.6 5.1,12.1,7.7 6,11.8,6.2 6.85,11.6,3.3 7.4,11.5,-.3
0,11.3,9.85 .62,11.25,9.55 1.22,11.2,8.7 1.9,11.1,8.15 2.9,11.7,8.8 3.95,11.75,8.6 4.9,11.35,7.7 5.9,11,6.3 6.9,10.9,3.4 7.45,10.8,-.2
0,10.7,10.25 .62,10.65,9.9 1.2,10.6,8.8 1.8,10.42,8.2 2.8,11.3,8.95 3.85,11.36,8.8 4.8,10.85,7.8 5.85,10.4,6.45 6.95,10.3,3.5 7.5,10.2,-.1
0,10.2,10.6 .62,10.15,10.2 1.2,10.1,8.95 1.8,10.38,8.2 2.8,10.12,8.75 3.85,10.1,8.6 4.8,10.8,7.8 5.85,10,6.6 7,9.9,3.6 7.5,9.8,0
0,9.3,11.15 .68,9.25,10.7 1.3,9.2,9.2 2.05,9.3,8.45 2.95,9.2,8.6 3.95,9.2,8.6 4.95,9.4,8.1 6,9.2,6.85 7.05,9,3.8 7.5,8.9,.1
0,8.3,11.75 .74,8.25,11.3 1.42,8.1,9.7 2.25,8,8.9 3.15,8.2,9 4.15,8.25,8.8 5.2,8.3,8.1 6.25,8.3,6.7 7.1,8,3.7 7.45,7.9,.1
0,7.45,12.35 .85,7.4,11.9 1.65,7.15,10.2 2.3,6.95,9.15 3.2,7,8.95 4.1,7,8.35 5.05,7,7.3 6,7,5.6 6.85,6.9,3.1 7.25,6.8,.1
0,6.72,12.1 .8,6.65,11.5 1.68,6.42,10.3 2.25,6.25,9.3 3.15,6,8.95 4,5.9,8.15 4.9,5.9,6.95 5.8,5.9,5.05 6.6,5.9,2.8 7.1,5.9,.1
0,6.25,10.6 .75,6.3,10.5 1.45,6.15,9.9 2.15,5.8,9.45 3,5.3,8.95 3.85,5,8.05 4.75,5,6.7 5.65,5,4.8 6.5,5.1,2.7 7.05,5.2,.1
0,5.2,10.75 .65,5.35,10.75 1.4,5.15,10.45 2.1,4.85,9.8 2.8,4.5,9.1 3.65,4.3,8.15 4.6,4.3,6.65 5.55,4.4,4.7 6.45,4.6,2.6 7,4.8,.1
0,4.55,10.75 .65,4.6,10.75 1.35,4.55,10.4 2.05,4.45,9.8 2.7,4.35,9.05 3.55,3.9,8.1 4.6,3.85,6.6 5.55,4,4.6 6.45,4.3,2.5 7,4.6,.1
0,4.5,10.5 .65,4.5,10.45 1.35,4.46,10.1 2.05,4.38,9.55 2.7,4.3,9 3.55,3.7,8.1 4.6,3.7,6.6 5.55,3.9,4.6 6.45,4.2,2.5 6.98,4.5,.1
0,3.55,10.65 .65,3.6,10.6 1.35,3.7,10.2 2.05,3.9,9.55 2.7,3.95,8.9 3.55,3.2,8.1 4.6,3.1,6.6 5.55,3.4,4.6 6.4,3.8,2.5 6.95,4.3,0
0,2.8,9.9 .7,2.8,9.9 1.4,2.85,9.65 2.15,2.95,9.25 2.85,2.8,8.8 3.65,2.5,7.95 4.65,2.4,6.5 5.55,2.8,4.6 6.35,3.3,2.4 6.85,3.9,0
0,1.4,10.65 .75,1.4,10.7 1.6,1.45,10.5 2.4,1.55,9.75 3.1,1.6,8.75 3.9,1.6,7.6 4.75,1.75,6.2 5.55,2.2,4.4 6.25,2.8,2.3 6.75,3.5,-.1
0,.05,10.1 .78,.05,10.1 1.58,.1,9.85 2.35,.2,9.1 3,.4,8.1 3.75,.6,7 4.6,.9,5.65 5.35,1.45,4 6,2.1,2.1 6.45,2.9,-.2
0,-.15,8.2 .7,-.15,8.2 1.4,-.1,7.9 2.1,-.05,7.3 2.7,.1,6.6 3.35,.3,5.8 4.1,.55,4.7 4.8,.95,3.4 5.4,1.5,1.7 5.9,2.4,-.5`;
const DONNA = `
0,18.4,8.7 .8,18.4,8.65 1.7,18.4,8.5 2.6,18.3,8.2 3.5,18.2,7.7 4.4,18,7 5.2,17.8,5.9 6,17.5,4.3 6.65,17.2,2.2 6.95,17,-.4
0,16,9.5 .8,16,9.45 1.7,16,9.35 2.6,16,9.05 3.5,15.9,8.6 4.4,15.8,7.9 5.2,15.7,6.75 6,15.6,5 6.7,15.5,2.5 7.05,15.4,-.4
0,14.3,9.7 .8,14.3,9.65 1.7,14.4,9.6 2.6,14.6,9.45 3.5,14.8,9.1 4.4,14.8,8.4 5.25,14.6,7.2 6,14.4,5.4 6.65,14.3,2.7 7.05,14.2,-.4
0,13.1,9.6 .75,13.05,9.55 1.55,13.15,9.55 2.45,13.55,9.6 3.45,13.95,9.35 4.45,14,8.65 5.35,13.7,7.45 6,13.3,5.6 6.6,13,2.9 7.05,12.9,-.4
0,11.9,9.3 .52,11.9,9.1 1.15,12,8.75 2.1,12.45,8.7 3.2,12.95,8.95 4.3,12.95,8.65 5.25,12.55,7.65 5.95,12.1,5.9 6.65,11.8,3.1 7.05,11.7,-.3
0,11.2,9.55 .48,11.15,9.25 1.05,11.1,8.6 1.7,11,8.2 2.8,11.85,8.85 4,12,8.65 5.1,11.65,7.6 5.95,11.3,6.1 6.7,11,3.3 7.1,10.9,-.2
0,10.6,9.9 .48,10.55,9.55 1,10.45,8.7 1.6,10.16,8.2 2.7,11.3,9 3.95,11.5,8.8 5.12,11.05,7.7 5.95,10.6,6.3 6.75,10.3,3.4 7.15,10.2,-.1
0,10.05,10.25 .48,10,9.85 1,9.95,8.75 1.6,10.12,8.2 2.7,9.98,8.75 3.9,10.08,8.65 5.1,11,7.7 5.9,10,6.45 6.8,9.8,3.5 7.15,9.8,0
0,9.2,10.8 .52,9.15,10.35 1.06,9.1,9 1.8,9.1,8.4 2.85,9,8.65 3.95,9.1,8.65 5.05,9.4,8.05 6,9.2,6.75 6.85,9,3.7 7.15,8.9,.1
0,8.35,11.3 .57,8.3,10.8 1.12,8.15,9.35 1.95,8,8.85 2.95,8.1,9 4.05,8.25,8.85 5.15,8.35,8.1 6.1,8.3,6.55 6.75,8,3.6 7.05,7.9,.1
0,7.65,11.9 .62,7.55,11.4 1.2,7.25,9.85 1.95,7,9.05 3,7,8.95 3.95,7,8.4 4.9,7,7.35 5.75,7,5.55 6.4,6.9,3 6.8,6.8,.1
0,7,11.65 .58,6.9,11.05 1.25,6.62,9.85 1.9,6.35,9.15 2.85,6,8.9 3.7,5.9,8.15 4.6,5.9,6.9 5.4,5.9,5 6.1,5.9,2.8 6.6,5.9,.1
0,6.55,10.35 .54,6.55,10.3 1.12,6.42,9.65 1.8,6,9.25 2.6,5.3,8.85 3.4,5,8 4.25,5,6.6 5.05,5,4.7 5.8,5.1,2.6 6.4,5.2,.1
0,5.02,10.42 .6,5.18,10.47 1.25,5,10.18 1.85,4.82,9.62 2.4,4.55,9.1 3.15,4.2,8.1 4,4.2,6.55 4.8,4.3,4.5 5.55,4.5,2.4 6.2,4.7,.1
0,4.55,10.55 .6,4.6,10.55 1.25,4.52,10.2 1.82,4.45,9.65 2.32,4.45,9.05 3.05,3.8,8 3.9,3.7,6.5 4.65,3.8,4.4 5.4,4.1,2.3 6.1,4.4,.1
0,4.46,10.3 .6,4.47,10.25 1.25,4.42,9.9 1.82,4.38,9.4 2.32,4.4,9 3.05,3.65,8 3.85,3.5,6.5 4.6,3.6,4.4 5.35,3.95,2.3 6.05,4.25,.1
0,3.78,10.32 .6,3.8,10.28 1.25,3.9,9.93 1.82,4.08,9.4 2.36,4.05,8.95 3,3.1,7.95 3.75,2.9,6.4 4.5,3.1,4.3 5.25,3.5,2.2 5.95,3.9,0
0,2.55,9.75 .65,2.55,9.75 1.25,2.65,9.45 1.82,2.8,9 2.36,2.7,8.5 2.95,2.3,7.55 3.7,2.2,6 4.45,2.5,4.1 5.15,3,2.1 5.85,3.6,0
0,1.35,10.2 .6,1.35,10.15 1.2,1.4,9.75 1.75,1.5,9 2.3,1.6,8.05 2.95,1.6,6.9 3.65,1.7,5.5 4.35,2.1,3.8 5,2.7,2 5.7,3.3,-.1
0,.3,9.5 .55,.3,9.45 1.1,.35,9.05 1.6,.5,8.3 2.15,.7,7.35 2.8,.9,6.2 3.5,1.15,4.9 4.15,1.6,3.4 4.75,2.2,1.8 5.4,2.9,-.2
0,.1,7.8 .5,.1,7.8 1,.15,7.4 1.45,.2,6.8 1.95,.3,6.1 2.5,.5,5.1 3.15,.75,4 3.75,1.1,2.8 4.35,1.7,1.3 5,2.4,-.5`;
const leggi = t => t.trim().split('\n').map(r => r.split(' ').map(p => p.split(',').map(Number))), GRIGLIE = [leggi(UOMO), leggi(DONNA)], NC = 13, R0 = 3, NR = 26; // colonne 0-13, righe 0-26 (17 e 18 hanno in mezzo l'interno della bocca, vedi sotto)
// quota e profondità della nuca per riga (3-23)
const NUCA = [[17.5, -10.9], [15.5, -11.1], [14, -11], [12.8, -10.7], [11.6, -10.3], [10.8, -9.9], [10.2, -9.6], [9.8, -9.3], [8.8, -8.7], [7.8, -8], [6.8, -7.4], [5.9, -7], [5.1, -6.8], [4.6, -6.7], [4.2, -6.6], [3.9, -6.6], [3.4, -6.5], [2.8, -6.5], [2.1, -6.5], [1.4, -6.5], [.6, -6.4]];

// Tipi di volto. jw mascella, ch mento, zy zigomi, ck guance piene (+) o scavate (-), br arcata, nl lunghezza e nw larghezza del naso, nb gobba, nt punta all'insù,
// lp labbra, mw bocca, op occhi aperti, ti taglio all'insù, sb sopracciglia folte, bi inclinazione delle sopracciglia, fl volto allungato, sc cicatrice
const TIPI = [
  [
    { jw: 1.06, ch: 1.1, zy: 1, ck: -.3, br: 1.1, nl: 1, nw: 1.05, nb: .1, nt: 0, lp: .95, mw: 1.03, op: 1, ti: .1, sb: 1.15, bi: .6, fl: 0 }, // eroe
    { jw: .93, ch: .95, zy: 1.25, ck: -1, br: 1, nl: 1.12, nw: .9, nb: .9, nt: -.2, lp: .85, mw: .97, op: .95, ti: .45, sb: .95, bi: .9, fl: .5 }, // affilato
    { jw: .96, ch: .94, zy: .9, ck: .1, br: .7, nl: .92, nw: .94, nb: 0, nt: .5, lp: 1.1, mw: .95, op: 1.12, ti: .2, sb: .95, bi: .35, fl: 0 }, // giovane
    { jw: 1.02, ch: 1.04, zy: 1.2, ck: -1.2, br: 1.35, nl: 1.08, nw: 1.06, nb: .8, nt: -.5, lp: .85, mw: 1.04, op: .85, ti: 0, sb: 1.1, bi: .5, fl: .3, sc: 1 }, // veterano
    { jw: 1.14, ch: 1.12, zy: 1.05, ck: .45, br: 1.25, nl: .96, nw: 1.25, nb: 0, nt: .1, lp: 1, mw: 1.1, op: .92, ti: 0, sb: 1.35, bi: .55, fl: -.4 }, // massiccio
  ], [
    { jw: 1, ch: 1, zy: 1.05, ck: -.1, br: 1, nl: 1, nw: .9, nb: 0, nt: .1, lp: 1, mw: 1.04, op: 1, ti: .25, sb: 1.1, bi: .2, fl: 0 }, // eroina
    { jw: .95, ch: 1, zy: 1.3, ck: -.7, br: 1.3, nl: 1.06, nw: .92, nb: .5, nt: 0, lp: .9, mw: 1.02, op: .9, ti: .6, sb: 1, bi: .85, fl: .3 }, // severa
    { jw: 1.02, ch: .92, zy: .9, ck: .5, br: .7, nl: .88, nw: 1, nb: 0, nt: .6, lp: 1.1, mw: .96, op: 1.12, ti: .1, sb: .9, bi: .1, fl: -.4 }, // dolce
    { jw: 1.12, ch: 1.12, zy: 1.15, ck: -.3, br: 1.5, nl: 1, nw: 1.05, nb: .2, nt: 0, lp: .95, mw: 1.05, op: .92, ti: .25, sb: 1.25, bi: .65, fl: 0, sc: 1 }, // guerriera
    { jw: .92, ch: 1.02, zy: 1.1, ck: -.35, br: .85, nl: 1.02, nw: .88, nb: 0, nt: .2, lp: 1.2, mw: .95, op: 1.06, ti: .5, sb: .85, bi: .55, fl: .45 }, // altera
  ]];
// quello che ogni popolo aggiunge al tipo: somme sulle misure qui sopra
const POPOLO = { fomor: { jw: .16, ch: .14, br: .9, nw: .45, nl: -.08, ck: -.2, op: -.08, sb: .1, mw: .12 }, jotun: { jw: .12, ch: .12, br: .8, nw: .22, op: -.08, fl: .3, mw: .08 }, troll: { jw: .14, br: .8, nw: .5, nl: .2 }, gigante: { jw: .16, br: .9, nw: .4 }, wode: { jw: .08, br: .4, nw: .25, sb: .15 }, dverg: { jw: .08, ch: .05, br: .35, nw: .42, nl: .12, zy: .15, sb: .35, fl: -.6 }, nisse: { jw: -.05, nw: .5, nl: .3, nt: .4, op: .16, ck: .4 }, luacra: { jw: -.04, nt: .5, op: .14, ck: .4, ti: .2, nl: -.08 },
  aelf: { jw: -.07, zy: .2, nw: -.12, ti: .5, bi: .35, fl: .3, ck: -.3 }, niht: { jw: -.08, zy: .3, nw: -.14, ti: .55, bi: .4, fl: .4, ck: -.6 }, selkar: { jw: -.04, nw: -.05, ti: .35, zy: .15, op: .1, br: -.2 }, fearn: { jw: -.03, zy: .2, ti: .4, ck: -.3 }, bimbo: { jw: -.1, ch: -.12, br: -.6, ck: 1, nl: -.16, nw: -.1, nt: .5, op: .24, ti: 0, bi: -.4, fl: -.9, sb: -.35, zy: -.3 }, nord: { jw: .04, br: .1 }, suth: { nw: .16, lp: .22, mw: .04 }, arpia: { zy: .3, ti: .6, ck: -.9, br: .6, bi: .5 } };
export const OCCHIO = { x: .0325, y: 1.7075, z: .0692, r: .0195 }; // il centro dell'occhio coincide con l'osso che lo muove (joints in char.js)
const EY = { x: 3.25, y: 10.75, z: 6.92, r: 1.95 };

const colle = (x, c, w) => exp(-(((x - c) / w) ** 2)), fra = (x, a, b, s = .8) => sstep(a - s, a, x) * (1 - sstep(b, b + s, x));
// la gabbia completa (14 colonne per 27 righe) per un volto: tabella, tipo, popolo
function gabbia(fem, F) {
  const T = GRIGLIE[fem], P = Array.from({ length: NR + 1 }, () => new Array(NC + 1));
  const riga = v => v < 18 ? v : v < 18.5 ? 17.35 : v < 19.5 ? 17.65 : v - 2; // riga della gabbia -> riga disegnata: 18 e 19 sono l'interno della bocca
  for (let r = 3; r <= 25; r++) { const v = riga(r), t = T[min(v < 17.5 ? v | 0 : Math.ceil(v), 23) - R0], bocca = v !== (v | 0);
    for (let c = 0; c <= 9; c++) { let [x, y, z] = t[c]; const u = c, q = v;
      // volto più lungo o più corto, mascella, mento, zigomi, guance
      y -= F.fl * .45 * sstep(12, 21, q); if (u > 2) x *= 1 + (F.jw - 1) * sstep(12.5, 17, q) * sstep(2, 6, u); x *= 1 + (F.ch - 1) * fra(q, 20, 23) * (1 - sstep(3, 6, u)); z += (F.ch - 1) * 3 * fra(q, 20.5, 22.5) * (1 - sstep(2, 5, u)); y -= (F.ch - 1) * 1.6 * fra(q, 21.2, 23) * (1 - sstep(3, 6, u));
      { const k = (F.zy - 1) * colle(q, 11.8, 1.1) * colle(u, 6.3, 1.6); x += k * 1.5; z += k * 1.4; } { const k = F.ck * colle(q, 15.2, q < 15.2 ? 2.2 : 4) * colle(u, 6, 1.7) * .42, l = hypot(x, z) || 1; x += x / l * k; z += z / l * k; }
      // arcata, naso
      { const k = (F.br - 1) * colle(q, 6, .95) * colle(u, 3, 2.4); z += k * .75; y -= k * .3; } { const n = 1 - sstep(1.9, 3, u); if (n > 0) { x *= 1 + (F.nw - 1) * n * fra(q, 8, 15, 2); y -= (F.nl - 1) * 3 * n * sstep(9, 13, q) * (1 - sstep(15, 15.8, q)); z += (F.nl - 1) * 2.5 * n * fra(q, 12, 14.4, 2); z += F.nb * .34 * colle(q, 9.4, 1.3) * (1 - sstep(.8, 1.6, u)); y += F.nt * .34 * fra(q, 13, 14.3, 1) * (1 - sstep(.9, 2, u)); } }
      // labbra e bocca
      if (u <= 5) { x *= 1 + (F.mw - 1) * fra(q, 15.6, 19.4) * (1 - sstep(3.6, 5, u)); const a = 1 - sstep(2.5, 4, u); y += (F.lp - 1) * .75 * a * colle(q, 16, .4); y -= (F.lp - 1) * .9 * a * colle(q, 19, .4); z += (F.lp - 1) * .8 * a * fra(q, 16.4, 19, .4); }
      // occhi: apertura e taglio
      { const k = fra(u, 3.4, 5.6, .7); y += (F.op - 1) * 1.1 * k * colle(q, 8.7, .75); y -= (F.op - 1) * .5 * k * colle(q, 10, .4); y += F.ti * .42 * (u - 4.2) / 1.8 * fra(q, 7.4, 10.4, .8) * fra(u, 2.4, 6.6, 1); y += (F.bi - .4) * .28 * (u - 3.6) / 2.4 * fra(q, 5, 7, 1) * fra(u, 1, 6, 1.4); }
      if (bocca) { const k = 1 - sstep(3, 3.99, u); y = lerp(y, q < 17.5 ? 4.9 : 4.1, k * .55); z -= 1.8 * k; x *= 1 - .12 * k; }
      if (q >= 8 && q <= 10 && u >= 3 && u <= 6) { // i bordi delle palpebre stanno sul bulbo
        const rr = EY.r * (q === 8 ? 1.12 : q === 9 ? 1.045 : 1.075), dx = x - EY.x, dy = y - EY.y, h = rr * rr - dx * dx - dy * dy, zz = EY.z + sqrt(max(.02, h)); z = q === 8 ? max(z, zz) : zz; }
      if (r === 20 && u < 4) { y += .13; z -= .05; } // il labbro di sotto chiude contro quello di sopra
      P[r][c] = [x, y, z]; }
    // nuca: dall'orecchio alla mezzeria dietro
    const a = P[r][9], [yb, zb] = NUCA[min(v < 17.5 ? v | 0 : Math.ceil(v), 23) - R0]; for (let c = 10; c <= NC; c++) { const k = (c - 9) / 4, f = k * PI / 2; P[r][c] = [a[0] * cos(f) ** (v > 13 ? 1.05 : .82), lerp(a[1], yb, sstep(0, 1, k)), a[2] + (zb - a[2]) * sin(f) ** .92]; } }
  for (let c = 4; c <= NC; c++) { if (c > 4) P[17][c] = V.mix(P[16][c], P[20][c], .25); P[18][c] = V.mix(P[17][c], P[20][c], 1 / 3); P[19][c] = V.mix(P[17][c], P[20][c], 2 / 3); } // fuori dalla bocca le due righe interne sono pelle
  // calotta: dalla riga 3 alla cima
  for (let c = 0; c <= NC; c++) { const a = P[3][c]; for (const [r, b] of [[2, 27], [1, 58], [0, 90]]) P[r][c] = [a[0] * cos(b * GR) ** .86, a[1] + (24.4 - a[1]) * sin(b * GR) ** .92, -1.1 + (a[2] + 1.1) * cos(b * GR) ** .86]; }
  for (let c = 0; c <= NC; c++) { const p = P[25][c], k = .74; P[26][c] = [p[0] * k, p[1] - .4, -1.8 + (p[2] + 1.8) * k * .8]; }
  return P;
}
// pendenze senza sbordi (media armonica) e tratto cubico
const pend = (a, b) => a * b <= 0 ? 0 : 2 * a * b / (a + b), tratto = (p0, p1, m0, m1, t) => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p0 + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * p1 + (t3 - t2) * m1; };
function liscia(L, ts, spec) { // L: punti di controllo; ts: parametri; spec: specchio in x al primo punto
  const n = L.length, D = Array.from({ length: n - 1 }, (_, i) => V.sub(L[i + 1], L[i])), M = L.map((_, i) => [0, 1, 2].map(k => { const a = i ? D[i - 1][k] : spec ? (k ? -D[0][k] : D[0][k]) : D[0][k], b = i < n - 1 ? D[i][k] : spec ? (k ? -D[n - 2][k] : D[n - 2][k]) : D[n - 2][k]; return pend(a, b); }));
  return ts.map(t => { const i = min(n - 2, t | 0), f = t - i; return f === 0 ? L[i] : [0, 1, 2].map(k => tratto(L[i][k], L[i + 1][k], M[i][k], M[i + 1][k], f)); });
}
const passi = (segm) => { const o = []; let a = segm[0]; o.push(a); for (let i = 1; i < segm.length; i += 2) { const n = segm[i], b = segm[i + 1]; for (let k = 1; k <= n; k++) o.push(k === n ? b : a + (b - a) * k / n); a = b; } return o; };
// quante colonne e righe a ogni dettaglio: da passi si arriva sempre ai bordi degli occhi (3-6, 9-10) e della bocca (17-20)
const COL = [[0, 1, 2, 1, 3, 2, 6, 1, 7.5, 1, 9, 2, 13], [0, 9, 9, 3, 13], [0, 18, 9, 5, 13], [0, 14, 3, 15, 6, 12, 9, 8, 13]], RIG = [[0, 2, 3, 2, 7, 1, 9, 1, 10, 3, 16, 1, 17, 1, 20, 1, 21, 2, 24, 1, 26], [0, 3, 3, 14, 17, 1, 20, 6, 26], [0, 7, 3, 28, 17, 3, 20, 8, 24, 2, 26], [0, 9, 3, 56, 17, 6, 20, 18, 24.5, 2, 26]];

// un vertice col suo colore, senza passare dal materiale
const vert = (g, p, n, c, m, ao = 1) => { const M = g.mats[m], i = g.pos.length / 3; g.pos.push(p[0], p[1], p[2]); g.nor.push(n[0], n[1], n[2]); g.col.push(clamp(c[0]) * 255, clamp(c[1]) * 255, clamp(c[2]) * 255, (M.em || 0) * 255); g.mat.push(M.l | 0, (M.m || 0) * 255, (M.r ?? .85) * 255, clamp(ao) * 255); return i; };
// tono dipinto: sotto 1 scurisce verso un'ombra calda, sopra 1 schiarisce verso la luce
const tono = (c, k, o = [1, .8, .76]) => k < 1 ? [c[0] * lerp(o[0], 1, k) * k, c[1] * lerp(o[1], 1, k) * k, c[2] * lerp(o[2], 1, k) * k] : [c[0] * k + (k - 1) * .05, c[1] * k + (k - 1) * .042, c[2] * k + (k - 1) * .03];

export function volto(S, d, o) {
  const { P, M, Q, fem, dead, r, coperto, elmo } = o, hs = P.hd, race = d.race; M.dark ||= M.pupil; M.denti ||= M.white; const h = B.head, two = f => { f(1); f(-1); }, Y = y => 1.62 + (y - 1.62) * hs, p = (x, y, z) => [x * hs, Y(y), z * hs], q = a => a.map(v => v * hs), cm = a => [a[0] * .01 * hs, Y(1.6 + a[1] * .01), a[2] * .01 * hs];
  const F = { ...TIPI[fem][(d.fc ?? r.i(0, 4)) % 5] }, X = POPOLO[race]; if (X) for (const k in X) F[k] = (F[k] || 0) + X[k] * (fem && 'jw ch br nw sb'.includes(k) ? .5 : 1); if (dead) { F.ck = -2; F.op += .12; F.lp = .7; F.br += .3; }
  const bb = race === 'bimbo', C = gabbia(fem, F), us = passi(COL[Q]), vs = passi(RIG[Q]), nu = us.length, nv = vs.length;
  // ---- superficie: prima ogni riga di controllo lungo u, poi ogni colonna lungo v ----
  const R = C.map(L => liscia(L, us, true)), W = us.map((_, i) => liscia(R.map(L => L[i]), vs)), at = (i, j) => W[clamp(i, 0, nu - 1)][clamp(j, 0, nv - 1)], sul = (u, v, off = 0) => { const e = .04, f = (a, b) => liscia(C.map(L => liscia(L, [clamp(a, 0, 13)], true)[0]), [clamp(b, 0, 26)])[0], A = f(u, v); if (!off) return A; const du = V.sub(f(u + e, v), f(u - e, v)), dv = V.sub(f(u, v + e), f(u, v - e)), n = V.norm(V.cross(dv, du)); return V.add(A, V.mul(n, off)); };
  const hairC = M.hair.c, rasato = o.taglio === 4 && !fem, bald = o.taglio === 9 || dead || P.twig || coperto === 'pieno', beard = o.barba, wp = o.segni, base = M.skin.c, seme = (d.seed || 1) % 2 ? 1 : -1;
  // attaccatura dei capelli, in righe della gabbia
  const ATT = [[0, 3.25], [1.2, 3.05], [3, 2.95], [4.6, 2.75], [5.8, 2.9], [6.6, 3.8], [7.3, 5], [7.9, 6.6], [8.5, 9.6], [8.9, 9.7], [9.15, 7.2], [9.8, 7.2], [10.3, 11], [11, 15], [13, 17.5]], att = u => { for (let i = 1; i < ATT.length; i++) if (u <= ATT[i][0]) { const [a, b] = ATT[i - 1], [c, e] = ATT[i]; return lerp(b, e, sstep(0, 1, (u - a) / (c - a))); } return 17; }, cute = (u, v) => { if (bald) return 0; const e = .2, a = att(u), k = abs(att(u + e) - att(u - e)) / (2 * e); return sstep(.24, -.24, (v - a) / (1 + k * .55) - noise3(u * 4, v * 1.6, 4) * .12); };
  const G = new Hard(M); G.bones = []; G.bw = [];
  const id = [[], []], nrm = (i, j) => { const l = at(i - 1, j), a = at(i + 1, j), b = at(i, j - 1), c = at(i, j + 1), du = i ? V.sub(a, l) : [2 * a[0], 0, 0], dv = V.sub(c, b), n = V.cross(dv, i === nu - 1 ? [-l[0], 0, 0] : du); return j === 0 ? [0, 1, 0] : V.norm(n); };
  const N = us.map((_, i) => vs.map((_, j) => nrm(i, j)));
  // agli angoli di occhi e bocca le righe si stringono: le normali si mediano coi vicini, per non lasciare graffi di luce
  for (let k = 0; k < (Q > 1 ? 9 : 1); k++) for (let i = 1; i < nu - 1; i++) for (let j = 1; j < nv - 1; j++) { const u = us[i], v = vs[j], w = max(u > 4.4 && v > 14 && v < 22.6 ? 1 : 0, k < 3 && u > 1.9 && u < 3 && v > 9.6 && v < 13.6 ? 1 : 0, k > 4 ? 0 : u > 5.7 && u < 6.9 && v > 8.4 && v < 10.6 ? 1 : 0, u > 3.9 && u < 5.1 && v > 16.4 && v < 20.6 ? 1 : 0); if (w) N[i][j] = V.norm(V.add(V.add(V.add(N[i - 1][j], N[i + 1][j]), V.add(N[i][j - 1], N[i][j + 1])), N[i][j])); }
  const zitto = (v, u) => v > 17.02 && v < 19.98 && u < 3.96; // interno della bocca
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u = us[i], v0 = vs[j], v = v0 <= 17 ? v0 : v0 < 20 ? 17 + (v0 - 17) / 3 : v0 - 2, A = at(i, j), n = N[i][j], [x, y, z] = A, w = cute(u, v), e = bald ? 0 : sstep(.1, 1.6, att(u) - v) * .34, pos = e ? V.add(A, V.mul(n, e)) : A;
    // convessità: gli spigoli prendono luce, gli incavi si scuriscono
    const l = i ? at(i - 1, j) : [-at(1, j)[0], at(1, j)[1], at(1, j)[2]], a = i < nu - 1 ? at(i + 1, j) : [-at(i - 1, j)[0], at(i - 1, j)[1], at(i - 1, j)[2]], b = at(i, j - 1), c0 = at(i, j + 1), K = (b2, m2) => { const e = V.sub(b2, A), l2 = V.dot(e, e); return l2 < 1e-6 ? 0 : V.dot(V.sub(m2, n), e) / max(l2, .02); }, cur = clamp((K(l, i ? N[i - 1][j] : [-N[1][j][0], N[1][j][1], N[1][j][2]]) + K(a, i < nu - 1 ? N[i + 1][j] : [-N[i - 1][j][0], N[i - 1][j][1], N[i - 1][j][2]]) + K(b, N[i][max(0, j - 1)]) + K(c0, N[i][min(nv - 1, j + 1)])) * .1, -1, .6) * (1 - .9 * exp(-(((u - 6) / .5) ** 2 + ((v - 9.5) / 1.1) ** 2)) - .9 * exp(-(((u - 4.1) / .4) ** 2 + ((v - 17.5) / .9) ** 2))) * (Q > 1 ? 1 : .4);
    let c, m = 'skin';
    if (zitto(v0, u)) { m = 'dark'; c = [.075, .012, .014]; }
    else {
      // luce dall'alto e di fronte, dipinta
      let k = lerp(.74, 1.07, sstep(-.75, .85, n[1] * .75 + n[2] * .32)) * (1 + clamp(cur, -.6, .5) * (cur < 0 ? .42 : .3));
      const mk = fem ? .75 : 1, dip = (cu, cv, wu, wv, q) => { k *= 1 + q * exp(-(((u - cu) / wu) ** 2 + ((v - cv) / wv) ** 2)); };
      dip(4.3, 7.4, 1.9, 1, fem ? -.17 : -.34); dip(2.4, 8.6, .7, 1.5, -.26); dip(4.6, 10.9, 1.8, .5, -.13); dip(.8, 14.9, 1.3, .55, fem ? -.26 : -.42); dip(3.1, 15, .55, 1.8, -.2 * mk); dip(1.3, 20.1, 1.9, .5, -.3); dip(6.7, 15.2, 1.7, 2.2, fem ? -.05 : -.13); dip(8, 5, 1.2, 2.5, -.12); dip(9.4, 12, 1.2, 4, -.25);
      dip(0, 10.6, .6, 2.4, .16); dip(0, 13.2, .7, .5, .16); dip(5.7, 11.5, 1.2, .75, .13); dip(3, 5.6, 2, .5, .1 * mk); dip(.4, 21, 1.2, .8, .12); dip(0, 4.2, 2.6, 1, .06); dip(.7, 15.75, .5, .3, .1);
      if (dead) { dip(4.3, 9, 2, 1.8, -.5); dip(6, 15, 2, 2.5, -.4); }
      c = tono(V.mul(base, 1), k * (1 + noise3(x * 2.2, y * 2.2, z * 2.2) * .03));
      // rosso del sangue sotto la pelle, trucco, barba rasata
      const vivo = dead ? 0 : d.warm ?? (P.glow ? .3 : 1), ro = vivo * (.42 * exp(-(((u - 5.2) / 1.3) ** 2 + ((v - 12.3) / 1.2) ** 2)) + .45 * exp(-(((u - .3) / 1) ** 2 + ((v - 13.4) / .8) ** 2)) + .2 * exp(-(((u - 9.4) / .8) ** 2 + ((v - 10) / 3) ** 2))) * (fem ? .62 : .7); c = [c[0] * (1 + ro * .05), c[1] * (1 - ro * .17), c[2] * (1 - ro * .15)];
      if (fem && !dead && !bb) { const e = fra(u, 3.3, 6.2, .7) * fra(v, 7.9, 8.9, .5) * .5; c = V.mix(c, [base[0] * .58, base[1] * .42, base[2] * .46], e); }
      if (!fem && !dead && !bb && !P.twig && race !== 'selkar') { const e = sstep(14.4, 16, v - abs(u - 3) * .1 + (u > 6 ? .6 : 0)) * (1 - sstep(21.8, 23, v)) * sstep(9.3, 8.4, u) * (1 - .9 * fra(v, 15.9, 19.1, .25) * (1 - sstep(3.6, 4.2, u))) * (1 - .5 * colle(v, 15.2, .5) * colle(u, 0, .6)); c = V.mix(c, V.mul(V.mix(c, hairC, .7), .62), e * (beard ? .7 : .26) * (.92 + .16 * noise3(x * 9, y * 9, z * 9))); }
      // labbra: colore pieno, luce sul labbro di sotto, linea scura fra i due
      if (!dead) { const la = (1 - sstep(3.75, 4.05, u + (v < 16.4 ? .25 : 0))) * sstep(15.72, 16, v) * (1 - sstep(19, 19.3, v)), s = v < 17.3 ? lerp(1, .68, sstep(16.2, 17, v)) : lerp(.62, 1.14, sstep(18, 18.5, v)) * (1 - .25 * sstep(18.8, 19.1, v)); if (la > 0) c = V.mix(c, tono(M.lip.c, s * (1 - .2 * sstep(2.4, 4, u))), la * (fem ? .88 : .45)); }
      { const bo = exp(-(((v - 17.5) / .32) ** 2)) * (1 - sstep(3.9, 4.3, u)); c = V.mul(c, 1 - bo * .5); } if (u < 2.4 && v > 13.9 && v < 15.2) { const na = exp(-(((u - 1.05) / .5) ** 2 + ((v - 14.62) / .32) ** 2)); c = V.mul(c, 1 - na * .72); }
      // bordo delle palpebre: la riga scura che fa vivi gli occhi
      if (!dead && u > 2.9 && u < 6.3) { const e = fra(u, 3, 6, .25), su = sstep(fem ? 8.45 : 8.62, 8.95, v) * (v <= 9.01 ? 1 : 0) * e, gi = (v >= 9.99 ? 1 : 0) * sstep(10.32, 10.02, v) * e; c = V.mix(c, M.lash.c, max(su * (fem ? .97 : .9), gi * (fem ? .55 : .5))); }
      // segni di guerra e cicatrice
      if (wp) { const t = o.tinta, e = wp === 1 ? fra(v, 8.4 + u * .06, 11.4, .3) * (1 - sstep(8, 8.8, u)) * (.8 + .4 * noise3(u * 9, v * 2, 2)) : wp === 2 ? sstep(.62, .42, abs(u - 4.4 + noise3(0, v * 2, 1) * .15)) * fra(v, 3.6, 16.5, .8) : sstep(.32, .22, abs(((v + u * .5) % 1.5) - .75)) * fra(u, 4.6, 7.6, .4) * fra(v, 11.4, 16, .4); c = V.mix(c, V.mul(t, clamp(k, .6, 1.15)), clamp(e) * .85); }
      if (w > .01) c = V.mix(c, rasato ? V.mix(V.mul(base, k * .8), tono(hairC, .62), .55) : tono(hairC, .42), w); if (w > .5) m = 'hair';
    }
    for (const s of [0, 1]) { if (s && (i === 0 || i === nu - 1)) { id[1][i * nv + j] = id[0][i * nv + j]; continue; } const sx = s ? -1 : 1; let cc = c; if (F.sc && !dead && (s ? -1 : 1) === seme && w < .5 && !zitto(v0, u)) { const uu = u - 4.6 - (v - 9) * .1, e = sstep(.3, .1, abs(uu)) * fra(v, 5, 13.4, .5); cc = V.mix(c, [c[0] * 1.05 + .03, c[1] * .74, c[2] * .72], e * .9); }
      const k = vert(G, cm([pos[0] * sx, pos[1], pos[2]]), [n[0] * sx, n[1], n[2]], cc, m, zitto(v0, u) ? .1 : clamp(1 + min(0, cur) * .8, .35, 1) * (u < 4.2 && v > 16.9 && v < 18.1 ? .25 : 1)); id[s][i * nv + j] = k;
      // pesi: palpebra, sopracciglia, mascella
      const pal = v0 < 9.01 ? sstep(7.3, 8.9, v) * max(0, sin(PI * clamp((u - 3) / 3))) ** .45 * (u > 3 && u < 6 ? 1 : 0) * (fem ? .95 : .74) : 0, br = .55 * fra(v, 5, 6.6, .9) * fra(u, 1.6, 5.4, 1.2), ja = v0 > 18.5 ? (1 - sstep(8.2, 10, u)) * (v0 >= 20 ? lerp(1, .5, sstep(3.6, 7, u) * (1 - sstep(20, 23, v0))) : lerp(.9, .5, sstep(3.6, 5.5, u))) * (1 - sstep(24.2, 26, v0) * .7) : v0 > 14 ? sstep(13.5, 18.5, v0) * sstep(3.4, 5.4, u) * .5 * (1 - sstep(8.2, 10, u)) : 0;
      G.bones[k] = h; if (pal > .01) G.bw[k] = [[h, 1 - pal], [B.lid, pal]]; else if (br > .01) G.bw[k] = [[h, 1 - br], [s ? B.browR : B.browL, br]]; else if (ja > .01) G.bw[k] = [[h, 1 - ja], [B.jaw, ja]]; }
  }
  for (const s of [0, 1]) for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const um = (us[i] + us[i + 1]) / 2, vm = (vs[j] + vs[j + 1]) / 2; if (um > 3 && um < 6 && vm > 9 && vm < 10) continue; const I = id[s], a = I[i * nv + j], b = I[(i + 1) * nv + j], c = I[(i + 1) * nv + j + 1], e = I[i * nv + j + 1]; if (s) G.idx.push(a, b, c, a, c, e); else G.idx.push(a, c, b, a, e, c); }
  const segna = (b, w) => { for (let i = G.bones.length; i < G.pos.length / 3; i++) { G.bones[i] = b; if (w) G.bw[i] = w; } };
  // ---- mappa dei raggi dal centro del cranio: serve a posare capelli, foglie e corone ----
  const c0 = cm([0, 15.5, -1.2]), NA = 48, NP = 30, mappa = new Float32Array((NA + 1) * (NP + 1)); { const pt = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = cm(at(i, j)), e = V.sub(a, c0), l = V.len(e); pt.push([atan2(e[0], e[2]), Math.acos(clamp(e[1] / l, -1, 1)), l]); }
    const G2 = new Float32Array(mappa.length); for (const [a, f, l] of pt) { const x = a / PI * NA, y = f / PI * NP; for (let i = max(0, Math.floor(x) - 3); i <= min(NA, x + 4); i++) for (let j = max(0, Math.floor(y) - 2); j <= min(NP, y + 3); j++) { const sf = max(.12, sin(f)), w = exp(-(((i - x) * sf) ** 2 + (j - y) ** 2) * 1.6) + 1e-9; mappa[i * (NP + 1) + j] += l * w; G2[i * (NP + 1) + j] += w; } } for (let i = 0; i < mappa.length; i++) mappa[i] = G2[i] ? mappa[i] / G2[i] : .1 * hs; }
  const cap = (a, ph, off = 0) => { let e = abs(atan2(sin(a), cos(a))) / PI * NA, f = clamp(ph / PI, 0, 1) * NP; const i = min(NA - 1, e | 0), j = min(NP - 1, f | 0), n1 = NP + 1; e -= i; f -= j; const l = lerp(lerp(mappa[i * n1 + j], mappa[(i + 1) * n1 + j], e), lerp(mappa[i * n1 + j + 1], mappa[(i + 1) * n1 + j + 1], e), f) + off * hs, sp = sin(ph); return [c0[0] + sp * sin(a) * l, c0[1] + cos(ph) * l, c0[2] + sp * cos(a) * l]; };
  const H = { p, q, cap, F, C, sul, cm, c0, vert, at, us, vs };
  // ---- orecchie: conca, elice e lobo; a punta per i popoli antichi ----
  if (!coperto || o.orecchie) { const pt = (P.ear ?? (race === 'niht' ? .06 : race === 'wode' ? .035 : 0)) * 100, nn = [8, 12, 20, 28][Q], sz = bb ? .8 : fem ? .88 : 1; two(s => { const O = [(fem ? 7.2 : 7.5), 10, -1.35], anelli = [[1.02, -.6, .6], [1.07, .4, .92], [1, .85, 1.12], [.85, .78, .95], [.76, .45, .62], [.62, .72, 1], [.46, .5, .66], [.22, .22, .42], [0, .16, .36]], riga = (Q > 1 ? anelli : [0, 2, 4, 8].map(i => anelli[i])).map(([ro, off]) => Array.from({ length: nn }, (_, i) => { const a = i / nn * 2 * PI, su = cos(a), di = sin(a), punta = pt ? max(0, cos(a - .62)) ** 4 * pt * ro : 0, lo = su < 0 ? 1 + .1 * su : 1, e = 1 - min(1, ro); off = off * (di < 0 ? 1 + .55 * di * min(1, ro * 2) : 1); return cm([s * (O[0] + (off + .42 * di * min(1, ro * 2) + punta * .22) * sz), O[1] + (su * 3.05 * lo * ro + punta * .62 - e * .75) * sz, O[2] + (-di * (1.75 + .45 * su) * ro - .5 * su * ro - punta * .8 + e * .55) * sz]); }));
      const T = Q > 1 ? anelli : [0, 2, 4, 8].map(i => anelli[i]); G.sheet(riga, { loop: true, m: 'skin', flip: s > 0, sh: j => T[j][2] }); segna(h); }); }
  // ---- occhi: bulbo grande e incassato, iride larga e accesa, ombra della palpebra dipinta sul bianco ----
  const er = EY.r * .01 * hs * (P.eyek || 1), seg = [8, 10, 18, 26][Q], glow = M.iris.em || 0, ir = bb ? .46 : fem ? .425 : .37;
  two(s => { const c = cm([EY.x * s, EY.y, EY.z]), dir = (a, e, k = 1) => [c[0] + er * k * sin(e) * cos(a), c[1] + er * k * sin(e) * sin(a), c[2] + er * k * cos(e)], ri = Q > 1 ? [[0, 'pupil', 1], [.13, 'pupil', 1], [.15, 'iris', 1.25], [ir * .62, 'iris', 1.5], [ir * .88, 'iris', .9], [ir, 'iris', .3], [ir + .025, 'white', .55], [.62, 'white', 1], [.95, 'white', .82], [1.25, 'white', .5]] : [[0, 'pupil', 1], [.14, 'pupil', 1], [.16, 'iris', 1.35], [ir, 'iris', .8], [ir + .02, 'white', .9], [1.25, 'white', .7]];
    const pr = ri.map(([e]) => Array.from({ length: seg }, (_, i) => dir(-i / seg * 2 * PI, e))); G.sheet(pr, { loop: true, m: j => ri[j + 1][1], sh: (j, i) => { const su = sin(-i / seg * 2 * PI), t = ri[j][1]; return ri[j][2] * (t === 'white' ? 1 - .5 * max(0, su) ** 1.2 * min(1, ri[j][0]) : t === 'iris' && !dead ? 1 - .45 * su : 1); } });
    if (Q > 1 && !dead) { const k = dir(2.25, ir * .62, 1.005), u = er * .085; G.quad([k[0] - u, k[1] - u, k[2]], [k[0] + u, k[1] - u, k[2]], [k[0] + u, k[1] + u, k[2]], [k[0] - u, k[1] + u, k[2]], 'luce'); }
    segna(s > 0 ? B.eyeL : B.eyeR);
    // ciglia: una riga scura piena sul bordo della palpebra; nelle donne si allarga e finisce in un'ala oltre l'angolo
    if (Q && !dead) { const n = [0, 4, 8, 14][Q], f = fem ? 1 : 0, L = [0, 1, 2].map(j => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = sul(lerp(3.08, 6, t), 9, 0), al = f * max(0, (t - .72) / .28) ** 1.5, w = (f ? .1 + .16 * t : .1) * min(1, .4 + t * 5) * (f ? 1 - .92 * sstep(.8, 1, t) : t < .85 ? 1 : lerp(1, .3, (t - .85) / .15)); return cm([(a[0] + al * .32) * s, a[1] + al * .16 + [-.03, w, w * .5][j], a[2] + [.05, .02, .17][j] + (j ? 0 : 0) - al * .1]); })); G.sheet([L[0], L[2], L[1]], { m: 'lash', flip: s > 0, back: .0003 * hs }); const pw = fem ? .95 : .74; for (let i = G.bones.length; i < G.pos.length / 3; i++) { const x = (abs(G.pos[i * 3]) / (.01 * hs) - EY.x) / 1.7, k = max(0, 1 - x * x) ** .45 * pw; G.bones[i] = h; G.bw[i] = [[h, 1 - k], [B.lid, k]]; } } });
  // ---- denti, che si vedono solo a bocca aperta ----
  if (Q > 1 && !P.twig) { const n = 8, L = [[4.85, 9.6], [4.35, 9.62]].map(([y, z]) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1; return cm([t * 1.7, y - F.fl * .2, z + (F.lp - 1) * .5 - t * t * .9]); })); G.sheet(L, { m: 'denti', flip: true, sh: (j, i) => (i % 2 ? .9 : 1) * (j ? 1 : .7) }); segna(h); }
  if (elmo === 'pieno') { S.mesh(G, h, { ao: 0 }); return H; }
  // ---- sopracciglia: una massa piena posata sull'arcata, folta all'interno e a punta fuori ----
  if (!dead && !P.twig) two(s => { const n = [3, 5, 9, 14][Q], lun = race === 'aelf' || race === 'niht' ? 1 : 0, th = F.sb * (fem ? .5 : .82), bo = s > 0 ? B.browL : B.browR, prof = Q > 1 ? [[-1, 0, .7], [-.72, .16, .95], [0, .22, 1.12], [.72, .16, .8], [1, 0, .55]] : [[-1, .05, .8], [0, .2, 1], [1, .05, .7]];
    const asse = t => { const u = lerp(1.75, fem ? 6.25 : 6.05, t), v = (fem ? 5.95 : 6.12) - (sin(t * PI * .85) * (fem ? .62 : .38)) * (1 - .3 * F.bi) + .25 * t - F.bi * .18 * (t - .4); return [u, v]; };
    const L = prof.map(([a, e]) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, [u, v] = asse(t), w = th * (t < .12 ? lerp(.62, 1, t / .12) : lerp(1, lun ? .3 : .1, ((t - .12) / .88) ** 1.5)) * .5 * (1 + (Q > 1 ? .1 * sin(i * 2.7 + a * 2) : 0)), A = sul(u, v, .05 + e * th * (1 - .6 * t)), l2 = lun ? sstep(.62, 1, t) : 0; return cm([(A[0] + l2 * 1.1) * s, A[1] - a * w + l2 * .9, A[2] + .12 * l2]); }));
    G.sheet(L, { m: 'brow', back: .0012 * hs, flip: s > 0, sh: (j, i) => prof[j][2] * (Q > 1 ? .86 + .28 * ((i * 5 + j * 3) % 4) / 3 : 1) }); segna(bo); });
  S.mesh(G, h, { ao: 0 });
  return H;
}

// Una ciocca sottile: segue i punti dati, larga w e spessa t, con la costa in rilievo, e finisce in punta. n è la direzione "in fuori" (vettore o funzione del punto)
export function ciocca(g, pts, w, t, m, n, seg = 5, sh = [.7, 1, 1.1], bw) {
  const k = pts.length, R = pts.map((c, j) => { const T = V.norm(V.sub(pts[min(k - 1, j + 1)], pts[max(0, j - 1)])); let N = typeof n === 'function' ? n(c, j) : n; const q = V.dot(N, T); N = V.norm(V.sub(N, V.mul(T, q))); const S = V.cross(T, N), wj = Array.isArray(w) ? w[j] : w * (j === k - 1 ? .06 : sin(PI * (.28 + .6 * j / (k - 1)))), tj = (Array.isArray(t) ? t[j] : t) * (j === k - 1 ? .2 : 1); return Array.from({ length: seg }, (_, i) => { const a = -i / seg * 2 * PI + PI / 2; return V.add(c, V.add(V.mul(S, cos(a) * wj), V.mul(N, sin(a) * tj))); }); });
  const s = j => { const u = j / (k - 1) * (sh.length - 1), i = min(sh.length - 2, u | 0); return lerp(sh[i], sh[i + 1], u - i); };
  g.sheet(R, { loop: true, m, sh: (j, i) => s(j) * (i === 0 ? 1.16 : i === 1 || i === seg - 1 ? 1 : .74), w: bw });
}
