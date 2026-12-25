// Armi e oggetti impugnati. Asse Y = impugnatura, X = filo, Z = piatto. Origine nel palmo.
import { Hard } from './sdf.js';
import { mat } from './sdf.js';
import { V } from './util.js';
import { FERRI } from './arsenale.js';
const Xa = [1, 0, 0], Ya = [0, 1, 0], Za = [0, 0, 1];

// lama: elenco [y, mezza larghezza fronte, mezza larghezza retro, spessore]
function blade(g, pr, m, me) {
  for (let i = 0; i < pr.length - 1; i++) { const [y, a, b, t, ox = 0] = pr[i], [y2, a2, b2, t2, ox2 = 0] = pr[i + 1];
    for (const s of [1, -1]) { const sh = p => .9 + p[1] * .18; const A = [ox + a, y, 0], M1 = [ox + a * .55, y, t * s], N1 = [ox - b * .55, y, t * s], Bk = [ox - b, y, 0], A2 = [ox2 + a2, y2, 0], M2 = [ox2 + a2 * .55, y2, t2 * s], N2 = [ox2 - b2 * .55, y2, t2 * s], B2 = [ox2 - b2, y2, 0];
      const q = (p1, p2, p3, p4, mm, k) => s > 0 ? g.quad(p1, p2, p3, p4, mm, k) : g.quad(p4, p3, p2, p1, mm, k);
      q(A, A2, M2, M1, me, 1.25); q(M1, M2, N2, N1, m, sh); q(N1, N2, B2, Bk, me, 1.25); } }
}
const wrap = (g, y0, y1, r, n, m) => { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * (i + .5) / n; g.loft([[[0, y - .008, 0], Xa, Za, r, r], [[0, y, 0], Xa, Za, r * 1.14, r * 1.14], [[0, y + .008, 0], Xa, Za, r, r]], 8, m, false); } };
const ring = (g, y, R, r, m, seg = 8, rz) => g.loft([[[0, y - r, 0], Xa, Za, R * .8, (rz || R) * .8], [[0, y - r * .5, 0], Xa, Za, R, rz || R], [[0, y + r * .5, 0], Xa, Za, R, rz || R], [[0, y + r, 0], Xa, Za, R * .8, (rz || R) * .8]], seg, m);

export { blade, wrap, ring };
export function weaponMesh(k, M, tier = 0, realm) {
  if (k.includes('.')) { const [a, b, s] = k.split('.'); k = a; tier = +b; if (s) M._sk = s; }
  if (!M.edge) { const c = M.met.c; M.edge = mat(V.mul(c, 1.35).map(v => Math.min(1, v)), 4, .25, .9); M.steel = mat(V.mul(c, .95), 4, .38, .88); M.grip = mat(0x2c1f18, 2, .8); M.oak = mat(0x5a3f28, 19, .82); M.gold = mat(M.trim.c, 4, .32, .85); M.face ||= mat(M.cl.c, 6, .8); M.face2 ||= mat(V.mul(M.cl2.c, 1.2), 6, .85); }
  const g = new Hard(M);
  if (tier > 2) M.steel.em = .06;
  if (FERRI[k]) { FERRI[k](g, tier, { dun: 0, wea: 1, ska: 2 }[realm] ?? 1, M); return g; }
  if (k === 'sword' || k === 'sax' || k === 'dagger') {
    const L = k === 'sword' ? .84 : k === 'sax' ? .46 : .36, w = k === 'sword' ? .031 : .027;
    g.rod([0, -.085, 0], [0, .06, 0], .0155, .0165, 'grip', 8); wrap(g, -.07, .05, .0165, 5, 'grip');
    if (k === 'sax') { ring(g, .066, .03, .012, 'gold', 8, .02); blade(g, [[.075, w, w * .9, .007], [L * .62, w * 1.15, w * .9, .006], [L * .82, w * 1.1, w * .4, .005], [L + .05, w * .9, -w * .85, .001]], 'steel', 'edge'); }
    else { g.loft([[[-.085, .062, 0], Ya, Za, .012, .013], [[-.04, .072, 0], Ya, Za, .017, .018], [[.04, .072, 0], Ya, Za, .017, .018], [[.085, .062, 0], Ya, Za, .012, .013]], 6, 'gold');
      blade(g, [[.085, w * 1.05, w * 1.05, .0085], [.085 + L * .45, w, w, .0075], [.085 + L * .85, w * .82, w * .82, .006], [.085 + L, .002, .002, .001]], 'steel', 'edge'); }
    ring(g, -.1, .026, .02, 'gold', 7, .02); if (k === 'dagger') g.ball([0, -.125, 0], .012, 'glow', 6);
  } else if (k === 'greatsword') {
    g.rod([0, -.3, 0], [0, .085, 0], .017, .019, 'grip', 8); wrap(g, -.28, .07, .018, 11, 'grip'); ring(g, -.325, .034, .026, 'gold', 7, .026);
    g.loft([[[-.17, .12, 0], Ya, Za, .012, .012], [[-.08, .098, 0], Ya, Za, .02, .02], [[.08, .098, 0], Ya, Za, .02, .02], [[.17, .12, 0], Ya, Za, .012, .012]], 6, 'gold'); for (const s of [1, -1]) g.ball([.175 * s, .122, 0], .018, 'gold', 6);
    blade(g, [[.115, .03, .03, .013], [.2, .034, .034, .012], [.24, .06, .06, .011], [.27, .044, .044, .011], [1.1, .036, .036, .008], [1.28, .003, .003, .002]], 'steel', 'edge'); g.quad([-.006, .3, .0125], [.006, .3, .0125], [.004, .95, .0105], [-.004, .95, .0105], 'glow'); g.quad([.006, .3, -.0125], [-.006, .3, -.0125], [-.004, .95, -.0105], [.004, .95, -.0105], 'glow');
  } else if (k === 'falx') {
    g.rod([0, -.42, 0], [0, .42, 0], .018, .021, 'oak', 8); wrap(g, -.36, -.1, .019, 7, 'grip'); wrap(g, .02, .16, .0205, 4, 'grip'); ring(g, -.44, .028, .02, 'gold', 7); ring(g, .4, .032, .03, 'gold', 8);
    blade(g, [[.42, .03, .026, .011], [.62, .036, .022, .01], [.82, .038, .024, .009, .02], [.99, .036, .026, .008, .072], [1.11, .032, .028, .006, .15], [1.17, .02, .03, .004, .24], [1.165, .002, .002, .001, .34]], 'steel', 'edge');
  } else if (k === 'axe') {
    g.rod([0, -.16, 0], [0, .5, 0], .0155, .018, 'oak', 8); wrap(g, -.12, .06, .0165, 6, 'grip'); ring(g, -.17, .024, .016, 'gold', 7); ring(g, .5, .025, .016, 'gold', 7); g.loft([[[-.045, .43, 0], Ya, Za, .022, .018], [[0, .43, 0], Ya, Za, .042, .028], [[.05, .43, 0], Ya, Za, .038, .018]], 6, 'steel');
    const P = [[.04, .035, .016], [.09, .055, .012], [.135, .1, .008], [.165, .145, .003]]; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const [x, h, t] = P[i], [x2, h2, t2] = P[i + 1], y = .425, m = i === 2 ? 'edge' : 'steel', a = [x, y + h * .8, t * s], b = [x, y - h, t * s], c = [x2, y - h2 * 1.05, t2 * s], d = [x2, y + h2 * .72, t2 * s]; s > 0 ? g.quad(b, c, d, a, m) : g.quad(a, d, c, b, m); } for (const s of [1, -1]) { const q = [[.075, .46, .0145 * s], [.075, .395, .0145 * s], [.115, .425, .0112 * s]]; s > 0 ? g.tri(q[1], q[2], q[0], 'gold') : g.tri(q[0], q[2], q[1], 'gold'); }
    g.quad([.165, .278, 0], [.18, .35, 0], [.18, .45, 0], [.165, .53, 0], 'edge'); g.quad([.165, .53, 0], [.18, .45, 0], [.18, .35, 0], [.165, .278, 0], 'edge');
  } else if (k === 'mace') {
    g.rod([0, -.14, 0], [0, .42, 0], .0155, .017, 'oak', 8); wrap(g, -.11, .05, .0165, 6, 'grip'); ring(g, -.15, .026, .018, 'gold', 7); ring(g, .33, .028, .015, 'gold', 8); g.ball([0, .45, 0], .047, 'met2', 10, [1, 1, 1.35]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, c = Math.cos(a), s = Math.sin(a), p = (r, y, o) => [c * r - s * o, y, s * r + c * o]; for (const z of [1, -1]) { const A = p(.03, .37, .01 * z), B = p(.088, .43, .004 * z), C = p(.088, .48, .004 * z), D = p(.03, .535, .01 * z); z > 0 ? g.quad(A, D, C, B, 'steel') : g.quad(A, B, C, D, 'steel'); } } g.ball([0, .545, 0], .02, 'gold', 7);
  } else if (k === 'spear') {
    g.rod([0, -.95, 0], [0, 1, 0], .015, .0155, 'oak', 7); wrap(g, -.12, .12, .016, 7, 'grip'); g.rod([0, -.98, 0], [0, -.9, 0], .004, .019, 'met2', 7); ring(g, .98, .024, .03, 'gold', 7); blade(g, [[1, .014, .014, .012], [1.07, .042, .042, .01], [1.16, .032, .032, .008], [1.34, .002, .002, .001]], 'steel', 'edge');
  } else if (k === 'bow') {
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 8 - 1, a = Math.abs(t); pts.push([[.02 - a * a * .19 + (a > .8 ? (a - .8) * .45 : 0), t * .72, 0], Xa, Za, .019 - a * .009, .021 - a * .009]); } g.loft(pts, 7, 'oak'); wrap(g, -.075, .075, .024, 7, 'grip'); for (const s of [1, -1]) { ring(g, .12 * s, .024, .012, 'gold', 7); g.rod([-.115, .69 * s, 0], [-.08, .74 * s, 0], .009, .004, 'bone', 6); }
    g.rod([-.105, -.7, 0], [-.105, .7, 0], .0022, .0022, 'white', 4);
  } else if (k.startsWith('staff')) {
    const t = k.slice(5), kn = t === 'wood' || t === 'crow'; const pts = []; for (let i = 0; i <= 14; i++) { const y = -.85 + i * .125, w = kn ? .02 : 0; pts.push([[Math.sin(i * 1.3) * w, y, Math.cos(i * 1.7) * w], Xa, Za, .016 + (kn ? .004 * Math.sin(i * 2.1) + .002 : 0) + i * .0003, .016 + i * .0003]); } g.loft(pts, 8, 'oak'); wrap(g, -.12, .12, .021, 7, 'grip');
    const top = .92, arm = (a, r, h, m, w = .013) => { const c = Math.cos(a), s = Math.sin(a); g.loft([[[0, top - .06, 0], Xa, Za, w, w], [[c * r, top + h * .35, s * r], Xa, Za, w * .9, w * .9], [[c * r * .95, top + h * .75, s * r * .95], Xa, Za, w * .6, w * .6], [[c * r * .4, top + h, s * r * .4], Xa, Za, .002, .002]], 6, m); };
    if (t === 'wood') { for (let i = 0; i < 4; i++) arm(i * 1.57 + .4, .085, .26, 'oak', .014); g.ball([0, top + .1, 0], .042, 'glow', 10); for (let i = 0; i < 6; i++) { const a = i * 1.1; g.ball([Math.cos(a) * .09, top + .02 + i * .03, Math.sin(a) * .09], .03, 'leaf', 6, [1, .3, .6]); } }
    if (t === 'crow') { g.ball([0, top + .05, .01], .058, 'bone', 9, [.8, .85, 1]); g.loft([[[0, top + .045, .05], Xa, Ya, .03, .025], [[0, top + .03, .13], Xa, Ya, .014, .012], [[0, top + .005, .19], Xa, Ya, .002, .002]], 7, 'bone'); for (const s of [1, -1]) { g.ball([.036 * s, top + .065, .035], .016, 'glow', 7); for (let i = 0; i < 4; i++) g.rod([.03 * s, top - .02 - i * .03, 0], [(.11 - i * .012) * s, top - .12 - i * .04, -.03], .014, .002, 'feather', 5); } }
    if (t === 'fire') { ring(g, top - .02, .04, .02, 'gold', 8); for (let i = 0; i < 5; i++) arm(i * 1.257, .09, .22, 'met2', .012); g.ball([0, top + .09, 0], .05, 'glow', 9, [1, 1.35, 1]); ring(g, top + .04, .092, .008, 'gold', 10); }
    if (t === 'orb') { ring(g, top - .02, .032, .02, 'gold', 8); g.ball([0, top + .08, 0], .056, 'glow', 12); for (let j = 0; j < 2; j++) { const n = 16, q = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283, a2 = (i + 1) / n * 6.283, R = .088, P = z => j ? [Math.cos(z) * R, top + .08 + Math.sin(z) * R, 0] : [0, top + .08 + Math.sin(z) * R, Math.cos(z) * R]; g.rod(P(a), P(a2), .007, .007, 'gold', 5); } } }
    if (t === 'rune') { g.loft([[[0, top - .05, 0], Xa, Za, .02, .02], [[0, top + .04, 0], Xa, Za, .075, .02], [[0, top + .17, 0], Xa, Za, .062, .018], [[0, top + .23, 0], Xa, Za, .02, .012]], 6, 'bone', true, 1, false); for (const s of [1, -1]) { const z = .021 * s, L = (a, b) => g.rod([a[0], a[1] + top, z], [b[0], b[1] + top, z], .0055, .0055, 'glow', 4); L([0, .0], [0, .18]); L([0, .17], [.035, .12]); L([0, .12], [.035, .07]); L([0, .06], [-.032, .1]); } for (const s of [1, -1]) for (let i = 0; i < 3; i++) g.rod([.03 * s, top - .05, 0], [(.05 + i * .02) * s, top - .2 - i * .02, .01], .004, .007, i & 1 ? 'fur' : 'gold', 4); }
    if (t === 'ice') { for (let i = 0; i < 6; i++) { const a = i * 1.05, r = i ? .05 : 0, h = i ? .14 + (i % 3) * .05 : .34; g.loft([[[r * Math.cos(a) * .3, top - .06, r * Math.sin(a) * .3], Xa, Za, .02, .02], [[r * Math.cos(a), top + h * .5, r * Math.sin(a)], Xa, Za, .026, .026], [[r * Math.cos(a) * 1.7, top + h, r * Math.sin(a) * 1.7], Xa, Za, .001, .001]], 5, i ? 'ice' : 'glow', true, 1, false); } ring(g, top - .06, .04, .022, 'met2', 8); }
  } else if (k === 'round' || k === 'oval') {
    // scudo rivolto verso -Z, centrato sull'avambraccio
    const ov = k === 'oval', R = .42, ry = ov ? .56 : R, rx = ov ? .34 : R, n = 28, c = -.1, off = -.07, P = (r, a, z) => [c + Math.cos(a) * r * rx, Math.sin(a) * r * ry, off + z];
    const zc = r => -.075 * (1 - r * r); for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; const rr = [.0, .3, .62, .94]; const sect = ov ? (Math.floor((i + .5) / n * 4) & 1) : (Math.floor((i + 1.75) / n * 8) & 1);
      for (let j = 0; j < 3; j++) { const m = sect ? 'face' : 'face2'; g.quad(P(rr[j], a, zc(rr[j])), P(rr[j], b, zc(rr[j])), P(rr[j + 1], b, zc(rr[j + 1])), P(rr[j + 1], a, zc(rr[j + 1])), m, p => .75 + .35 * Math.min(1, Math.hypot(p[0] - c, p[1]) * 1.6)); g.quad(P(rr[j], b, zc(rr[j]) + .02), P(rr[j], a, zc(rr[j]) + .02), P(rr[j + 1], a, zc(rr[j + 1]) + .02), P(rr[j + 1], b, zc(rr[j + 1]) + .02), 'oak', .6); }
      const o = [[.93, -.022], [.99, -.026], [1.02, -.004], [.99, .022], [.93, .018]]; for (let j = 0; j < 4; j++) g.quad(P(o[j][0], b, o[j][1]), P(o[j][0], a, o[j][1]), P(o[j + 1][0], a, o[j + 1][1]), P(o[j + 1][0], b, o[j + 1][1]), 'met', 1); if (i % 4 === 0) g.ball(P(.97, a, -.026), .011, 'gold', 6); }
    g.ball([c, 0, off - .072], .088, 'met', 12, [1, 1, .72]); g.ball([c, 0, off - .135], .02, 'gold', 7); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.ball([c + Math.cos(a) * .1, Math.sin(a) * .1, off - .072], .009, 'gold', 5); }
    const nS = ov ? 3 : 4; for (let i = 0; i < nS; i++) for (let j = 0; j < 9; j++) { const f = t => { const a = i / nS * 6.283 + t * 2.1, r = .3 + t * .52; return P(r, a, zc(r) - .008); }; g.rod(f(j / 9), f((j + 1) / 9), .013 * (1 - j / 14), .013 * (1 - (j + 1) / 14), 'gold', 5); }
  } else if (k === 'harp') {
    const A = [-.02, -.16, 0], Bb = [.06, .42, 0], C = [.36, .34, 0]; g.loft([[A, Xa, Za, .035, .05], [[.0, .1, 0], Xa, Za, .03, .042], [Bb, Xa, Za, .018, .022]], 7, 'oak'); g.loft([[Bb, Ya, Za, .026, .02], [[.2, .47, 0], Ya, Za, .022, .017], [C, Ya, Za, .024, .02]], 7, 'gold'); g.loft([[A, Xa, Za, .024, .024], [[.25, .05, 0], Xa, Za, .02, .02], [C, Xa, Za, .02, .02]], 7, 'oak'); for (let i = 1; i < 8; i++) { const t = i / 8; g.rod(V.mix(A, C, t * .95), V.mix(Bb, C, t * .9), .0022, .0022, 'glow', 4); } g.ball(C, .03, 'gold', 7);
  } else if (k === 'drum') {
    const c = [-.02, 0, -.13], ax = [0, 0, -1]; g.loft([[[c[0], 0, -.02], Xa, Ya, .2, .2], [[c[0], 0, -.1], Xa, Ya, .23, .23], [[c[0], 0, -.19], Xa, Ya, .2, .2]], 18, 'face2', false); for (const z of [-.03, -.185]) g.loft([[[c[0], 0, z + .012], Xa, Ya, .205, .205], [[c[0], 0, z], Xa, Ya, .214, .214], [[c[0], 0, z - .012], Xa, Ya, .205, .205]], 18, 'gold', false); g.loft([[[c[0], 0, -.19], Xa, Ya, .2, .2], [[c[0], 0, -.196], Xa, Ya, .19, .19]], 18, 'bone'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, b = a + .35; g.rod([c[0] + Math.cos(a) * .215, Math.sin(a) * .215, -.04], [c[0] + Math.cos(b) * .215, Math.sin(b) * .215, -.18], .005, .005, 'grip', 4); } for (let i = 0; i < 3; i++) { const a = i * 2.09 + .5; g.rod([c[0], 0, -.2], [c[0] + Math.cos(a) * .13, Math.sin(a) * .13, -.2], .006, .006, 'glow', 4); }
  } else if (k === 'hoe' || k === 'broom' || k === 'crook') {
    g.rod([0, -.62, 0], [0, .78, 0], .014, .015, 'oak', 7);
    if (k === 'hoe') { ring(g, .76, .024, .03, 'met2', 7); g.quad([.0, .8, .035], [.0, .8, -.035], [.17, .72, -.055], [.17, .72, .055], 'steel', 1); g.quad([.17, .708, .055], [.17, .708, -.055], [.0, .788, -.035], [.0, .788, .035], 'steel', .7); }
    else if (k === 'broom') { ring(g, .74, .028, .03, 'grip', 7); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = .01 + .03 * Math.sqrt(i / 16); g.rod([Math.cos(a) * q * .5, .72, Math.sin(a) * q * .5], [Math.cos(a) * q * 3.2, 1.12, Math.sin(a) * q * 1.6], .008, .003, i % 3 ? 'bone' : 'oak', 4); } }
    else { let p = [0, .78, 0]; for (let i = 1; i < 9; i++) { const a = i / 8 * 4.2, q = [.08 - Math.cos(a) * .08, .78 + Math.sin(a) * .1, 0]; g.rod(p, q, .014, .013, 'oak', 6); p = q; } }
  } else if (k === 'hatchet' || k === 'hammer') {
    g.rod([0, -.1, 0], [0, .42, 0], .014, .016, 'oak', 7);
    if (k === 'hammer') g.loft([[[-.075, .4, 0], Ya, Za, .032, .032], [[.075, .4, 0], Ya, Za, .032, .032]], 8, 'met2'); else { const s = [[-.03, .37, .016], [-.03, .43, .016], [.11, .47, .002], [.11, .32, .002]]; g.quad(s[0], s[3], s[2], s[1], 'steel'); g.quad(...[s[1], s[2], s[3], s[0]].map(p => [p[0], p[1], -p[2]]), 'steel'); }
  } else if (k === 'bucket' || k === 'basket') {
    // manico nel palmo, il resto pende
    const w = k === 'bucket' ? 'oak' : 'bone', R0 = k === 'bucket' ? .1 : .13, R1 = k === 'bucket' ? .125 : .17, y1 = .16, y0 = k === 'bucket' ? .42 : .34; for (let i = 0; i < 8; i++) { const a = i / 8 * 3.1416, b = (i + 1) / 8 * 3.1416, P = t => [.0 + y1 * (1 - Math.sin(t)), 0, Math.cos(t) * R1]; g.rod(P(a), P(b), .007, .007, k === 'bucket' ? 'met2' : 'oak', 5); }
    const L = []; for (const [x, r] of [[y1, R1], [(y1 + y0) / 2, (R0 + R1) / 2 + .01], [y0, R0]]) L.push([[x, 0, 0], Ya, Za, r, r]); g.loft(L, 14, w, false); g.loft([[[y0 - .02, 0, 0], Ya, Za, R0, R0], [[y0, 0, 0], Ya, Za, R0, R0]], 14, w); if (k === 'bucket') for (const x of [y1 + .03, y0 - .05]) g.loft([[[x, 0, 0], Ya, Za, R1 * .97 + .004, R1 * .97 + .004], [[x + .015, 0, 0], Ya, Za, R1 * .95 + .004, R1 * .95 + .004]], 14, 'met2', false); g.loft([[[y1 + .03, 0, 0], Ya, Za, R1 * .9, R1 * .9], [[y1 + .032, 0, 0], Ya, Za, .01, .01]], 14, k === 'bucket' ? 'face' : 'leaf');
  } else if (k === 'mug') {
    g.loft([[[.055, -.05, 0], Xa, Za, .04, .04], [[.055, .06, 0], Xa, Za, .043, .043]], 10, 'oak'); for (const y of [-.03, .04]) ring(g, y, .001, .001, 'met2', 5); g.loft([[[.055, .06, 0], Xa, Za, .046, .046], [[.055, .075, 0], Xa, Za, .03, .03]], 10, 'bone');
  } else if (k === 'fishrod') {
    const q = i => [i * i * .0016, -.1 + i * .24, 0]; for (let i = 0; i < 9; i++) g.rod(q(i), q(i + 1), .012 - i * .001, .011 - i * .001, 'oak', 6); const T = q(9); g.rod(T, [T[0] + .5, T[1] - 2.3, 0], .0022, .0022, 'white', 3); g.ball([T[0] + .5, T[1] - 2.3, 0], .018, 'gold', 6);
  } else if (k === 'lantern') {
    g.rod([0, -.3, 0], [0, 1.0, 0], .015, .016, 'oak', 7); g.rod([0, .96, 0], [.2, 1.02, 0], .011, .009, 'oak', 6); g.rod([.2, 1.02, 0], [.2, .92, 0], .003, .003, 'met2', 4); g.loft([[[.2, .92, 0], Xa, Za, .01, .01], [[.2, .885, 0], Xa, Za, .05, .05]], 8, 'met2'); g.ball([.2, .83, 0], .036, 'glow', 8, [1, 1.3, 1]); for (let i = 0; i < 4; i++) { const a = i * 1.571 + .78, c = Math.cos(a) * .045, s = Math.sin(a) * .045; g.rod([.2 + c, .885, s], [.2 + c, .775, s], .004, .004, 'met2', 4); } g.loft([[[.2, .775, 0], Xa, Za, .05, .05], [[.2, .76, 0], Xa, Za, .04, .04]], 8, 'met2');
  } else if (k === 'relic') {
    g.rod([0, -.05, 0], [0, .1, 0], .013, .013, 'gold', 7); ring(g, .11, .06, .012, 'gold', 8); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.rod([Math.cos(a) * .055, .12, Math.sin(a) * .055], [Math.cos(a) * .055, .28, Math.sin(a) * .055], .006, .006, 'gold', 4); } g.ball([0, .2, 0], .042, 'glow', 9, [1, 1, 1.4]); g.loft([[[0, .28, 0], Xa, Za, .068, .068], [[0, .32, 0], Xa, Za, .05, .05], [[0, .39, 0], Xa, Za, .008, .008]], 8, 'gold'); g.ball([0, .4, 0], .015, 'gold', 6);
  }
  return g;
}
