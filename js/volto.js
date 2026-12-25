// Volti, capelli e barbe. La pelle è un guscio campionato a raggi; occhi, palpebre, ciglia, sopracciglia, labbra e ciocche sono solidi a spigolo vivo.
import { Hard, campo } from './sdf.js';
import { V, clamp, lerp, sstep, noise3 } from './util.js';
import { B } from './char.js';
const { sin, cos, PI, abs, sqrt, min, max } = Math;

// Tipi di volto. jw mascella, ch mento, zy zigomi, ck guance piene (+) o scavate (-), br arcata, nl lunghezza e nw larghezza del naso, nb gobba, nt punta all'insù,
// lp labbra, mw bocca, op occhi aperti, ti taglio all'insù, sb sopracciglia folte, by quota e bi inclinazione delle sopracciglia, fl volto allungato, sc cicatrice
const TIPI = [
  [ // uomini
    { jw: 1.12, ch: 1.14, zy: 1, ck: 0, br: 1.25, nl: 1, nw: 1.18, nb: .2, nt: 0, lp: .9, mw: 1.06, op: .86, ti: 0, sb: 1.25, by: -.002, bi: .5, fl: 0 }, // squadrato
    { jw: .9, ch: .95, zy: 1.14, ck: -.6, br: 1, nl: 1.12, nw: .9, nb: 1, nt: -.2, lp: .74, mw: 1, op: .84, ti: .12, sb: .9, by: .001, bi: .75, fl: .5 }, // affilato
    { jw: .94, ch: .92, zy: .95, ck: .35, br: .75, nl: .92, nw: .95, nb: 0, nt: .35, lp: 1.12, mw: .96, op: 1.02, ti: .05, sb: .95, by: .003, bi: .15, fl: 0 }, // giovane
    { jw: 1.03, ch: 1.02, zy: 1.1, ck: -.9, br: 1.15, nl: 1.08, nw: 1.05, nb: .6, nt: -.3, lp: .8, mw: 1.04, op: .78, ti: -.1, sb: 1.1, by: -.001, bi: .35, fl: .3, sc: 1 }, // segnato
    { jw: 1.16, ch: 1, zy: 1.04, ck: .8, br: 1.05, nl: .96, nw: 1.3, nb: 0, nt: .1, lp: 1, mw: 1.1, op: .84, ti: -.05, sb: 1.35, by: 0, bi: .25, fl: -.4 }, // largo
  ], [ // donne
    { jw: .92, ch: .9, zy: 1.05, ck: .1, br: .55, nl: .94, nw: .86, nb: 0, nt: .25, lp: 1.1, mw: .96, op: 1.06, ti: .16, sb: .8, by: .002, bi: .3, fl: 0 }, // fine
    { jw: .9, ch: .96, zy: 1.2, ck: -.6, br: .7, nl: 1.06, nw: .82, nb: .5, nt: 0, lp: .95, mw: .98, op: .94, ti: .26, sb: .85, by: .003, bi: .65, fl: .35 }, // severa
    { jw: .98, ch: .84, zy: .98, ck: .85, br: .5, nl: .86, nw: .95, nb: 0, nt: .5, lp: 1.24, mw: .94, op: 1.14, ti: .06, sb: .8, by: .004, bi: .05, fl: -.45 }, // tonda
    { jw: 1.12, ch: 1.05, zy: 1.12, ck: -.2, br: .85, nl: 1, nw: .96, nb: .25, nt: 0, lp: 1.02, mw: 1.04, op: .92, ti: .1, sb: 1.05, by: 0, bi: .5, fl: .1, sc: 1 }, // guerriera
    { jw: .86, ch: 1.04, zy: 1.02, ck: -.25, br: .5, nl: 1.04, nw: .84, nb: 0, nt: .1, lp: 1.34, mw: .9, op: 1.08, ti: .2, sb: .7, by: .005, bi: .2, fl: .55 }, // allungata
  ]];
export const OCCHIO = { x: .0318, y: 1.7155, z: .0745, r: .0143 }; // il centro dell'occhio coincide con l'osso che lo muove (joints in char.js)

export function volto(S, d, o) {
  const { P, M, Q, fem, dead, r, coperto, elmo } = o, hs = P.hd, Y = y => 1.62 + (y - 1.62) * hs, p = (x, y, z) => [x * hs, Y(y), z * hs], q = a => a.map(v => v * hs), h = B.head, race = d.race, two = f => { f(1); f(-1); };
  const F = TIPI[fem][(d.fc ?? r.i(0, 4)) % 5], g = fem ? 0 : 1, rw = race === 'fomor' || race === 'jotun' || race === 'troll' || race === 'gigante' ? 1.12 : race === 'dverg' ? 1.1 : race === 'niht' || race === 'aelf' ? .94 : 1, jw = F.jw * rw * (fem ? .84 : 1), fl = F.fl * .005, bb = race === 'bimbo' ? 1 : 0, E = OCCHIO;
  // ---- pelle ----
  S.shell({ c: p(0, 1.712, .004), nu: [18, 30, 60, 92][Q], nv: [13, 22, 46, 72][Q], lat: [.02, 2.66], k: .02, paint });
  const C = S.cur.prims, add = (t, ...a) => { const o2 = a.pop(); S[t](...a, { mat: 'skin', bone: h, ...o2 }); };
  add('ell', p(0, 1.764, -.013), q([.0755 * lerp(1, rw, .5), .079, .0965]), {}); // cranio
  add('ell', p(0, 1.783, .026), q([.058, .046, .062]), { k: .04 }); // fronte
  add('ell', p(0, 1.7 - fl * .4, .02), q([.0605 * lerp(1, rw, .6), .084 + fl, .068]), { k: .035 });
  two(s => {
    add('cone', p(.0475 * s * jw, 1.673, .002), p(.021 * s * jw, 1.6245 - fl, .066), (.0185 + .0025 * g) * hs, (.0155 + .0015 * g) * hs, { k: .034 }); // mandibola
    add('ell', p(.0425 * s * lerp(1, F.zy, .5) * lerp(1, rw, .6), 1.6965, .057), q([.0215, .0125 * F.zy, .0185]), { k: .034 }); // zigomo
    add('ell', p(.0335 * s, 1.667, .0535), q([.0215, .03, .0225]), { k: .034 }); // guancia
    if (F.ck > 0) add('ell', p(.037 * s, 1.663, .064), q([.021, .021, .02 * F.ck + .004]), { k: .022 }); else S.ell(p(.057 * s * jw, 1.6585, .067), q([.012, .022, .005 * -F.ck + .002]), { op: 1, k: .03 }); // guance
    add('cone', p(.012 * s, 1.7395, .0895 + .002 * F.br), p(.05 * s, 1.743, .0665), (.0085 + .0036 * F.br) * hs, (.0065 + .0028 * F.br) * hs, { k: .014 }); // arcata
    S.ell(p(E.x * s * .98, 1.7165, .1025), q([.0225, .0135, .0215]), { op: 1, k: .02 }); // orbita
    S.ell(p(.087 * s, 1.74, .042), q([.013, .028, .03]), { op: 1, k: .035 }); // tempia
  });
  { const nl = (F.nl - 1) * .02, by = 1.7335, ty = 1.6895 - nl, tz = .1165 + (F.nl - 1) * .025 + (P.nose ? .006 : 0), nw = F.nw * (P.nose ? 1.35 : 1) * (fem ? .88 : 1); // naso
    add('cone', p(0, by, .0885), p(0, ty + .005, tz - .006), (.0062 + .001 * g) * nw * hs, .0092 * nw * hs, { k: .0125 }); if (F.nb) add('ell', p(0, 1.7175, .0985 + .003 * F.nb), q([.0072 * nw, .011, .0085]), { k: .01 });
    add('ell', p(0, ty + F.nt * .002, tz - .0045), q([.0108 * nw, .0095, .0105]), { k: .008 }); two(s => { add('ell', p(.0112 * s * nw, ty - .0025, tz - .0145), q([.0078 * nw, .0072, .0098]), { k: .006 }); S.ell(p(.0062 * s * nw, ty - .0105, tz - .0105), q([.0042 * nw, .0045, .0062]), { op: 1, k: .0025 }); });
    if (F.nb < .15 && !g) S.ell(p(0, 1.72, .114), q([.009, .02, .01]), { op: 1, k: .012 }); }
  add('ell', p(0, 1.6525 - fl * .6, .0765), q([.0315 * F.mw, .0265, .0225]), { k: .018 }); // muso
  add('ell', p(0, 1.6165 - fl, .0785 + .002 * F.ch), q([(.0215 + .004 * g) * F.ch, .0165 * F.ch, .0175 * F.ch]), { k: .016 }); // mento
  S.ell(p(0, 1.6335 - fl * .8, .1025), q([.021, .0058, .0085]), { op: 1, k: .009 }); // piega sotto il labbro
  if (dead) two(s => { S.ell(p(.05 * s, 1.66, .066), q([.02, .026, .02]), { op: 1, k: .02 }); S.ell(p(E.x * s, 1.7165, .098), q([.0225, .0165, .022]), { op: 1, k: .01 }); });
  if (race === 'jotun') { add('cone', p(-.034, 1.7655, .0765), p(.034, 1.7655, .0765), .015 * hs, .015 * hs, { mat: 'skin2', k: .014 }); }
  // ---- appoggio: la quota della pelle davanti a un punto, e lungo una direzione dal cranio ----
  const f = campo(C), fz = (x, y) => { let z = .17 * hs; for (let i = 0; i < 40; i++) { const e = f(x, y, z); if (e < 2e-4) return z; z -= e * .8; if (z < .02) break; } return .045 * hs; }, su = (x, y, off = 0) => { const a = x * hs, b = Y(y); return [a, b, fz(a, b) + off * hs]; };
  const lato = (a, y, off = 0) => { const n = [sin(a), 0, cos(a)], b = Y(y); let t = .17 * hs, ok = 0; for (let i = 0; i < 30 && t > .02; i++) { const e = f(n[0] * t, b, n[2] * t); if (e < 6e-4) { ok = 1; break; } t -= e * .85; } return ok && [n[0] * (t + off * hs), b, n[2] * (t + off * hs)]; };
  const c0 = p(0, 1.755, -.012), cap = (a, ph, off) => { const n = [sin(ph) * sin(a), cos(ph), sin(ph) * cos(a)]; let t = .2 * hs; for (let i = 0; i < 24; i++) { const e = f(c0[0] + n[0] * t, c0[1] + n[1] * t, c0[2] + n[2] * t); if (e < 3e-4) break; t -= e * .9; } return V.add(c0, V.mul(n, t + off * hs)); };
  // ---- colore: labbra e guance appena rosate, ombre negli occhi, barba rasata, attaccatura dei capelli, segni di guerra ----
  const hairC = M.hair.c, bald = o.taglio === 9 || dead || P.twig || coperto === 'pieno', beard = o.barba, wp = o.segni, ear = 1.71;
  function paint(x, y, z, n, c, ao) {
    const X = x / hs, y0 = 1.62 + (y - 1.62) / hs, Z = z / hs, ax = abs(X); if (y0 < 1.585) return; const mixC = (t, k) => { for (let i = 0; i < 3; i++) c[i] = lerp(c[i], t[i], k); };
    const warm = d.warm ?? (P.glow ? .35 : 1), ro = warm * (.5 * Math.exp(-(((ax - .04) / .017) ** 2 + ((y0 - 1.69) / .017) ** 2)) + .55 * Math.exp(-((X / .013) ** 2 + ((y0 - 1.689) / .011) ** 2)) * (Z > .09 ? 1 : 0)) * (Z > .03 ? 1 : 0); c[0] *= 1 + ro * .1; c[1] *= 1 - ro * .16; c[2] *= 1 - ro * .13;
    const eo = Math.exp(-(((ax - E.x) / .021) ** 2 + ((y0 - 1.7165) / .013) ** 2)) * (Z > .04 ? 1 : 0); c[0] *= 1 - eo * (dead ? .6 : .2); c[1] *= 1 - eo * (dead ? .6 : .3); c[2] *= 1 - eo * (dead ? .55 : .24);
    if (!fem && !dead && !bb && !P.twig && race !== 'selkar') { const w = sstep(1.68, 1.655, y0) * sstep(-.005, .03, Z) * (1 - sstep(.0, .012, -n[1] - .75)), li = Math.exp(-((X / .02) ** 2 + ((y0 - 1.645) / .007) ** 2)); mixC(V.mul(V.mix(c, hairC, .75), .8), clamp(w * (1 - li)) * (beard ? .6 : .26) * (.8 + .4 * noise3(X * 400, y0 * 400, Z * 400))); }
    if (!bald) { const a = Math.atan2(ax, Z + .012), lin = 1.788 + (fem ? .001 : .003) - .004 * Math.exp(-((ax / .012) ** 2)) + .005 * Math.exp(-(((a - .55) / .16) ** 2)) - sstep(.68, 1.12, a) * .046 - sstep(1.12, 1.42, a) * .044 + sstep(1.55, 1.75, a) * .016 - sstep(1.9, 2.4, a) * .064, w = sstep(-.004, .004, y0 - lin + noise3(X * 260, y0 * 90, Z * 260) * .004); if (w > .02) { mixC(V.mul(hairC, .5 + .4 * ao), w * (o.taglio === 4 && !fem ? .66 : .95)); return w > .5 ? { l: 5, r: .8 } : null; } }
    if (wp && Z > .02) { const k = wp === 1 ? sstep(.0125, .008, abs(y0 - 1.7175 - noise3(X * 70, 0, 3) * .006 - ax * .06)) * (.75 + .5 * noise3(X * 300, y0 * 60, 2)) : wp === 2 ? sstep(.0065, .0045, abs(ax - E.x + noise3(0, y0 * 70, 1) * .003)) * sstep(1.655, 1.665, y0) * sstep(1.785, 1.77, y0) : sstep(.004, .0028, abs(((y0 - 1.7) + ax * .5) % .013 - .0065)) * sstep(.028, .034, ax) * sstep(1.655, 1.663, y0) * sstep(1.7, 1.695, y0); mixC(o.tinta, k * .82); }
    if (F.sc && !dead) { const u = (X * (d.seed % 2 ? 1 : -1) - .034) - (y0 - 1.71) * .22, k = sstep(.0022, .0008, abs(u)) * sstep(1.668, 1.676, y0) * sstep(1.757, 1.75, y0); mixC([c[0] * 1.12, c[1] * .82, c[2] * .82], k * .8); }
  }
  // ---- collo, orecchie ----
  const G = new Hard(M); G.bones = []; const segna = b => { for (let i = G.bones.length; i < G.pos.length / 3; i++) G.bones[i] = b; };
  if (!coperto || o.orecchie) { const pt = P.ear ?? (race === 'niht' ? .06 : race === 'wode' ? .035 : 0), nn = [6, 8, 14, 18][Q]; two(s => { const O = p(.0735 * s * lerp(1, rw, .5), 1.7045, -.012), sz = hs * (bb ? .8 : .84), R = [[.05, .0055], [.42, .0045], [.7, .0085], [.88, .0115], [1, .0105], [1.02, .004], [.8, -.014]]; const row = ([ro, off]) => Array.from({ length: nn }, (_, i) => { const a = i / nn * 2 * PI, up = cos(a), bk = sin(a), st = pt ? max(0, cos(a - .55)) ** 5 * pt : 0; return V.add(O, [s * (off + .004 * bk + st * .35) * sz, (up * (.029 + (up < 0 ? -.004 : 0)) * ro + st * .75 * ro) * sz, (-bk * (.016 + .0035 * up) * ro - .004 - .008 * up * ro + (ro < .5 ? .004 : 0) - st * .55 * ro) * sz]); }); G.sheet((Q > 1 ? R : [R[0], R[3], R[4], R[6]]).map(row), { loop: true, m: 'skin', flip: s < 0, sh: (j, i) => [.4, .46, .78, 1.05, 1, .8, .6][Q > 1 ? j : [0, 3, 4, 6][j]] }); segna(h); }); }
  // ---- occhi ----
  const er = E.r * (1 + (fem ? .06 : 0) + bb * .2) * hs * (P.eyek || 1), op = F.op * (dead ? 1.2 : 1), seg = [6, 8, 16, 22][Q], glow = M.iris.em || 0;
  two(s => { const c = p(E.x * s, E.y, E.z), dir = (a, e) => [c[0] + er * sin(e) * cos(a), c[1] + er * sin(e) * sin(a), c[2] + er * cos(e)], ri = Q > 1 ? [[0, 'pupil', .8], [.155, 'pupil', 1], [.165, 'iris', 1.55], [.29, 'iris', 1.15], [.395, 'iris', .62], [.43, 'white', .5], [.5, 'white', .92], [.85, 'white', 1], [1.35, 'white', .72]] : [[0, 'pupil', 1], [.17, 'pupil', 1], [.18, 'iris', 1.2], [.42, 'iris', .8], [.44, 'white', .9], [1.2, 'white', .9]];
    const pr = ri.map(([e]) => Array.from({ length: seg }, (_, i) => dir(-i / seg * 2 * PI, e))); G.sheet(pr, { loop: true, m: j => ri[j + 1][1], sh: (j, i) => ri[j][2] * (ri[j][1] === 'iris' && !dead ? .86 + .28 * ((i * 7) % 5) / 4 : 1) * (ri[j][1] === 'white' ? 1 - .22 * max(0, sin(-i / seg * 2 * PI)) : 1) });
    if (Q > 1 && !dead && !glow) { const k = dir(2.2, .24), u = er * .075, z = er * .035; G.quad([k[0] - u, k[1] - u, k[2] + z], [k[0] + u, k[1] - u, k[2] + z], [k[0] + u, k[1] + u, k[2] + z], [k[0] - u, k[1] + u, k[2] + z], 'luce'); }
    segna(s > 0 ? B.eyeL : B.eyeR);
    // palpebre: due spicchi di sfera attorno al bulbo. La superiore copre la parte alta dell'iride e scende con il battito
    const nl = [4, 6, 12, 16][Q], A = 1.28, up = u => .4 * op * (1 - u * u) ** .8 * (1 - .12 * u) + F.ti * .16 * u * .6, dn = u => -.47 * op * (1 - u * u) ** .9 + F.ti * .16 * u * .6, pt = (u, e, rr) => { const a = u * A * s, k = cos(e); return [c[0] + rr * k * sin(a), c[1] + rr * sin(e), c[2] + rr * k * cos(a) * .985]; }, us = Array.from({ length: nl + 1 }, (_, i) => i / nl * 2 - 1);
    const sup = [[1.005, 0], [1.1, -.02], [1.115, .05], [1.1, .3], [1.05, .75], [.9, 1.15]], inf = [[1.0, 0], [1.075, .02], [1.085, -.07], [1.05, -.35], [.92, -.8]], L1 = Q > 1 ? sup : [sup[0], sup[1], sup[3], sup[5]], L2 = Q > 1 ? inf : [inf[0], inf[1], inf[4]], li = fem ? .24 : .4;
    G.sheet(L1.map(([rr, e]) => us.map(u => pt(u, up(u) + e, er * rr))), { m: 'lid', flip: s > 0, sh: j => (Q > 1 ? [li, li * 1.15, .8, .96, .9, .78] : [li, li, .9, .8])[j] }); segna(B.lid);
    G.sheet(L2.map(([rr, e]) => us.map(u => pt(u, dn(u) + e, er * rr))), { m: 'lid', flip: s < 0, sh: j => (Q > 1 ? [.55, .8, .98, .96, .9] : [.6, .9, .9])[j] }); segna(h);
    if (Q > 1 && !dead) { const W = fem ? .4 : .22; G.sheet([us.map(u => pt(u, up(u) - .005, er * 1.09)), us.map(u => { const k = max(0, 1 - u * u) ** .5 * (1 + (fem ? .9 : .2) * max(0, u)); return pt(u * (1 + .05 * W), up(u) + .02 + (fem ? .12 : .02) * k, er * (1.09 + W * .62 * k)); })], { m: 'lash', back: .0004 * hs, flip: s > 0 }); segna(B.lid); } });
  if (elmo === 'pieno') { S.mesh(G, h, { ao: 0 }); return { p, q, su, cap, lato, F }; }
  // ---- sopracciglia: ciuffi in fila sull'arcata ----
  if (!dead && !P.twig) two(s => { const n = [2, 4, fem ? 11 : 10, 15][Q], th = F.sb * (fem ? .72 : 1), bo = s > 0 ? B.browL : B.browR; for (let i = 0; i < n; i++) { const t = i / (n - 1 || 1), x = lerp(.0115, .046, t), y = 1.7375 + F.by + (fem ? .0035 : 0) + sin(t * PI * .82) * .0052 + t * F.bi * .0025 - (1 - t) * F.bi * .0022, len = (.0118 + (n < 6 ? .012 : 0)) * (1 - .25 * t), a = lerp(.95, -.28, sstep(0, .5, t)), w = lerp(.0038, .0021, t) * th; const A = su(x * s, y - w * .5 * sin(a), .0004), Z = su((x + cos(a) * len) * s, y + sin(a) * len * .75, .0013), mI = V.add(V.mix(A, Z, .5), [0, 0, .0016 * th * hs]); ciocca(G, [A, mI, Z], [w * hs, w * 1.05 * hs, .0006 * hs], .0017 * th * hs, 'brow', [0, 0, 1], Q > 1 ? 5 : 3, [.8, 1 + .15 * ((i * 3) % 4) / 3, 1.05]); } segna(bo); });
  // ---- labbra ----
  if (!dead) { const nu = [4, 6, 14, 18][Q], W = .0245 * F.mw * (fem ? .94 : 1), y0 = 1.6452 - fl * .7, us = Array.from({ length: nu + 1 }, (_, i) => i / nu * 2 - 1), lp = F.lp * (fem ? 1.12 : .8), arc = u => .0016 * (1 - u * u) - .0012 * abs(u) ** 3 * (fem ? .2 : 1), a1 = u => (1 - abs(u) ** 2.2), cup = u => .0058 * lp * a1(u) * (1 - .22 * Math.exp(-((u / .13) ** 2)) + .1 * Math.exp(-(((abs(u) - .25) / .16) ** 2))), low = u => .0072 * lp * a1(u) ** .8;
    const riga = (dy, off) => us.map(u => su(u * W, y0 - arc(u) + dy(u), off * a1(u) ** .6)); const bar = beard ? .82 : 1;
    G.sheet([riga(cup, .0003), riga(u => cup(u) * .72, .0021), riga(u => cup(u) * .36, .0032), riga(u => .0004, .0018), riga(u => -.0004, -.0012)], { m: 'lip', flip: true, sh: (j, i) => [1.06, .92, .82, .56, .3][j] * bar }); // superiore
    G.sheet([riga(u => .0002, -.0012), riga(u => -.0009, .0022), riga(u => -low(u) * .45, .0044), riga(u => -low(u) * .8, .0032), riga(u => -low(u), .0002)], { m: 'lip', flip: true, sh: (j, i) => [.3, .72, 1.08, 1, .92][j] * bar }); segna(h); }
  S.mesh(G, h, { ao: 0 });
  return { p, q, su, cap, lato, F };
}

// Una ciocca: segue i punti dati, larga w e spessa t, con la costa in rilievo, e finisce in punta. n è la direzione "in fuori" (vettore o funzione del punto)
export function ciocca(g, pts, w, t, m, n, seg = 5, sh = [.7, 1, 1.1], bw) {
  const k = pts.length, R = pts.map((c, j) => { const T = V.norm(V.sub(pts[min(k - 1, j + 1)], pts[max(0, j - 1)])); let N = typeof n === 'function' ? n(c, j) : n; const q = V.dot(N, T); N = V.norm(V.sub(N, V.mul(T, q))); const S = V.cross(T, N), wj = Array.isArray(w) ? w[j] : w * (j === k - 1 ? .06 : sin(PI * (.28 + .6 * j / (k - 1)))), tj = (Array.isArray(t) ? t[j] : t) * (j === k - 1 ? .2 : 1); return Array.from({ length: seg }, (_, i) => { const a = -i / seg * 2 * PI + PI / 2; return V.add(c, V.add(V.mul(S, cos(a) * wj), V.mul(N, sin(a) * tj))); }); });
  const s = j => { const u = j / (k - 1) * (sh.length - 1), i = min(sh.length - 2, u | 0); return lerp(sh[i], sh[i + 1], u - i); };
  g.sheet(R, { loop: true, m, sh: (j, i) => s(j) * (i === 0 ? 1.16 : i === 1 || i === seg - 1 ? 1 : .74), w: bw });
}

// ---------- capelli ----------
// tagli: 0 lunghi, 1 legati, 2 corti e mossi, 3 trecce, 4 rasati (uomo) o crocchia (donna), 5 cresta (uomo) o caschetto (donna)
export function capelli(S, d, o, H) {
  const { P, M, Q, fem, r } = o, hs = P.hd, g = new Hard(M), st = o.taglio, bd = o.barba, { p, cap, su, lato, F } = H, c0 = p(0, 1.755, -.012), fuori = c => V.norm([c[0] - c0[0], max(c[1] - c0[1], -.02), c[2] - c0[2]]), rn = r, seg = Q > 2 ? 7 : Q > 1 ? 6 : 4, fit = [.34, .55, 1, 1.35][Q], N = n => max(3, Math.round(n * fit)), W = w => w * hs / fit ** .6, YY = y => 1.62 + (y - 1.62) * min(hs, 1.12);
  const pesi = c => { const t = sstep(1.6, 1.46, c[1]); return t < .01 ? [[B.head, 1]] : c[2] < -.02 ? [[B.head, (1 - t) * .6 + .1], [B.coda, .3 + .5 * t], [B.chest, t * .2]] : [[B.head, 1 - t * .7], [B.chest, t * .7]]; }, tono = () => { const k = .82 + rn() * .36; return [.55 * k, .95 * k, 1.12 * k, 1.04 * k]; }, dir = (a, f) => [sin(f) * sin(a), cos(f), sin(f) * cos(a)];
  // arco sul cranio da una direzione a un'altra (azimut e distanza dalla cima), poi eventuale caduta fino alla quota y1
  const arco = (a0, f0, a1, f1, w, t, off, o2 = {}) => { const A = dir(a0, f0), Z = dir(a1, f1), an = Math.acos(clamp(V.dot(A, Z), -1, 1)), n = Q > 1 ? (o2.y1 ? 5 : 6) : 3, pts = []; for (let i = 0; i <= n; i++) { const k = i / n, D = an < .02 ? A : V.add(V.mul(A, sin((1 - k) * an) / sin(an)), V.mul(Z, sin(k * an) / sin(an))), q = V.norm(D); pts.push(cap(Math.atan2(q[0], q[2]), Math.acos(clamp(q[1], -1, 1)), off * sin(PI * min(1, .18 + .7 * k)) ** .7 + (o2.su || 0) * k * k)); }
    if (o2.y1) { const e = pts[pts.length - 1], m = Q > 1 ? 4 : 2, y = YY(o2.y1), ou = V.norm([e[0], 0, e[2] + .01]); for (let i = 1; i <= m; i++) { const k = i / m; pts.push([e[0] + ou[0] * .012 * sin(k * PI) * hs - e[0] * (o2.st ?? .14) * k + (o2.dx || 0) * k, lerp(e[1], y, k), e[2] + ou[2] * .008 * sin(k * PI) * hs + (o2.dz || 0) * k]); } }
    ciocca(g, pts, pts.map((_, j) => { const u = j / (pts.length - 1); return u > .999 ? W(w) * .06 : W(w) * (.45 + .6 * sin(PI * min(1, u * .82 + .1))); }), pts.map((_, j) => t * hs * (j ? 1 : .5)), 'hair', fuori, seg, tono(), pesi); };
  const giro = (n, a0, a1, f) => { for (let i = 0; i < n; i++) f(lerp(a0, a1, n > 1 ? i / (n - 1) : .5) + (rn() - .5) * .06, i, n > 1 ? i / (n - 1) : .5); }, due = f => { f(1); f(-1); };
  // scriminatura: ciocche che partono dalla riga al centro e scendono ai lati, dalla fronte alla nuca
  const riga = (n, y1, o2 = {}) => due(s => giro(N(n), 0, 1, (k0, i, k) => { const f = lerp(1.13, -.75, k), a0 = f >= 0 ? -s * .05 : PI + s * .05, a1 = s * lerp(1.02, 2.75, k ** .85), y = y1 && (k > .06 || o2.fr) ? y1 + rn() * .03 + (k < .12 ? .03 : 0) : 0; arco(a0, abs(f) + .03, a1, lerp(1.5, 1.42, k), .0165, .0062, .0095 - .002 * k, { y1: y, su: y ? 0 : .003, st: o2.st }); }));
  const indietro = (n, fa, fz) => { giro(N(n), -2.5, 2.5, a => { const aa = abs(a), f0 = aa < .75 ? 1.12 : lerp(1.12, 1.62, sstep(.75, 1.35, aa)) + sstep(1.8, 2.5, aa) * .28; arco(a, f0, a + (PI * Math.sign(a) - a) * .93, fa + (fz || 0) * (1 - aa / 2.5), .0138, .0058, .0085, {}); }); };
  if (!o.coperto && !P.twig && st !== 9) {
    if (st === 0) { const y = fem ? 1.42 : 1.52; giro(N(13), 1.35, 2 * PI - 1.35, a => arco(a, .7, a, 1.5, .02, .0075, .004, { y1: y + .025 + rn() * .02 })); riga(12, y); }
    else if (st === 1 || st === 4 && fem) { const f0 = st === 1 ? .95 : .72; indietro(24, f0, -.12); const T0 = cap(PI, f0 - .06, .01);
      if (st === 1) { g.loft([[V.add(T0, [0, .004, .004]), [1, 0, 0], [0, 1, .3], .013 * hs, .012 * hs], [V.add(T0, [0, 0, -.012]), [1, 0, 0], [0, 1, .3], .0135 * hs, .0125 * hs]], 8, 'trim'); const n = N(10), B0 = V.add(T0, [0, 0, -.012]), l0 = fem ? .29 : .21; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, x = cos(a), z = sin(a), l = l0 * (.88 + rn() * .16); ciocca(g, [0, .1, .32, .6, .85, 1].map(k => V.add(B0, [x * (.007 + .012 * sin(k * PI) ** .8) * hs, (.016 * sin(k * PI) + z * (.007 + .006 * sin(k * PI)) - l * k * k * (1.5 - .5 * k)) * hs, (-.034 * sin(k * 1.9) + z * .008 * sin(k * PI)) * hs])), W(.0118), .0062 * hs, 'hair', V.norm([x, z * .5, z - .5]), seg, tono(), c => { const t = clamp((B0[1] - c[1]) / .1); return [[B.head, 1 - t * .9], [B.coda, t * .9]]; }); } }
      else { const n = N(10), C = V.add(T0, [0, .002, -.022 * hs]); g.ball(C, .027 * hs, 'hair', 9); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; ciocca(g, [0, .3, .65, 1].map(k => { const b = a + k * 1.5, u = .35 + k * 1.35; return V.add(C, V.mul([cos(b) * sin(u), sin(b) * sin(u) * .9 + .0, -cos(u)], .034 * hs)); }), W(.0125), .007 * hs, 'hair', c => V.norm(V.sub(c, C)), seg, tono()); } g.rod(V.add(C, [-.058 * hs, .022 * hs, 0]), V.add(C, [.056 * hs, -.012 * hs, 0]), .0026, .002, 'trim', 6); g.ball(V.add(C, [-.06 * hs, .023 * hs, 0]), .006, 'trim', 7); } }
    else if (st === 2) { giro(N(12), 1.2, 2 * PI - 1.2, a => arco(a, .75, a + .1, 1.66 + .12 * abs(sin(a)), .0165, .006, .006, { su: .004 + rn() * .005 })); due(s => giro(N(9), 0, 1, (k0, i, k) => { const f = lerp(.95, -1, k); arco(f >= 0 ? .1 : PI, abs(f) * .75, s * lerp(.55, 2.7, k), lerp(1.16, 1.4, sin(k * PI) ** .5), .0165, .0068, .0125, { su: .004 + rn() * .008 }); })); giro(N(8), -.62, .7, a => arco(-.35, .38, a + .12, 1.1 + rn() * .1, .0142, .0062, .014, { su: .002 + rn() * .007 })); }
    else if (st === 3) { riga(12, 0); const m = Q > 1 ? 21 : Q ? 11 : 5; due(s => { const A = cap(s * 1.45, 1.52, .008), y1 = YY(fem ? 1.4 : 1.46), T = k => [A[0] - s * .004 * k + s * .008 * sin(k * 3), lerp(A[1], y1, k), A[2] + .062 * sstep(0, 1, k) * (fem ? 1.1 : 1) + .004]; for (let i = 0; i < m; i++) { const k = i / (m - 1), c = T(k), z = i % 2 ? 1 : -1, rr = lerp(.0125, .0082, k) * hs, st2 = (A[1] - y1) / m; ciocca(g, [V.add(c, [-z * rr * .55, st2 * 1.3, -rr * .1]), V.add(c, [z * rr * .3, st2 * .3, rr * .45]), V.add(c, [z * rr * .45, -st2 * 1.2, -rr * .1])], [rr * .35, st2 * 1.25 + rr * .1, rr * .3], rr * .75, 'hair', [s * .35, 0, 1], seg, [.62, 1.12, .7], pesi); } const e = T(1), a0 = g.pos.length / 3; g.loft([[V.add(e, [0, .006, 0]), [1, 0, 0], [0, 0, 1], .0085 * hs, .0085 * hs], [V.add(e, [0, -.006, 0]), [1, 0, 0], [0, 0, 1], .0085 * hs, .0085 * hs]], 8, 'trim'); g.bw ||= []; for (let v = a0; v < g.pos.length / 3; v++) g.bw[v] = pesi(e); for (let i = 0; i < 3; i++) ciocca(g, [e, V.add(e, [(i - 1) * .004, -.024 * hs, .003]), V.add(e, [(i - 1) * .006, -.05 * hs, .002])], [.004 * hs, .0062 * hs, .0006], .005 * hs, 'hair', [s * .4, 0, 1], seg, [.8, 1, 1.1], pesi); }); }
    else if (st === 5 && !fem) { const n = N(17); for (let i = 0; i < n; i++) { const t = i / (n - 1), f = lerp(-1.1, 1.75, t), a = f < 0 ? 0 : PI, h = .045 + .026 * sin(t * PI) ** .8, b = cap(a, abs(f), -.004), n0 = V.norm(V.sub(b, c0)), bk = [0, .1, -.32 - .3 * t], z = ((i % 3) - 1) * .004; ciocca(g, [b, V.add(b, V.mul(V.norm(V.add(n0, V.mul(bk, .3))), h * .5 * hs)), V.add(b, V.mul(V.norm(V.add(n0, bk)), h * hs))].map((c, j) => V.add(c, [z * (j ? 1 : .5), 0, 0])), [W(.0125), W(.0115), .0008], .0068 * hs, 'hair', [1, 0, 0], seg, [.5, .95, 1.25]); } }
    else if (st === 5) { giro(N(13), 1.3, 2 * PI - 1.3, a => arco(a, .7, a, 1.5, .02, .0075, .005, { y1: 1.6, st: -.06 })); riga(12, 1.592, { fr: 1, st: -.08 }); giro(N(7), -.52, .52, a => arco(a * .7, .45, a * 1.15, 1.2, .0135, .0055, .0115, { su: .001 })); }
  }
  // chi porta un cappello lascia uscire i capelli lunghi sulla nuca
  if (o.coperto === 'elmo' && !P.twig && (st === 0 || st === 3 || fem && st === 5)) giro(N(10), 1.35, 2 * PI - 1.35, a => arco(a, 1.3, a, 1.55, .018, .0065, .003, { y1: (fem ? 1.45 : 1.52) + rn() * .03 }));
  // ---------- barba: file di ciocche piantate lungo la mandibola, da un orecchio all'altro ----------
  if (bd) { const ln = [0, .018, .07, .165][bd];
    for (const [q0, off, kl, n] of [[0, .001, 1, 15], [1, .003, .9, 14], [2, .0045, .75, 11]]) { if (q0 > [0, 1, 2, 2][Q]) continue; giro(N(n), -1, 1, (t0, i, k) => { const t = k * 2 - 1, a = abs(t), az = t * lerp(1.38, .95, q0 / 2), y = lerp(1.609, 1.676, a ** 2.2) + q0 * .0115 * (1 - a * .3), R = lato(az, y, 0); if (!R) return; const l = (ln * (1 - a ** 1.5 * .74) * kl * (.88 + rn() * .24) + .017) * hs, ou = V.norm([sin(az), 0, cos(az)]), cen = -R[0] * (bd > 1 ? .55 : .15), G = k2 => [R[0] + ou[0] * (off + .006 * sin(min(1, k2 * 1.6) * PI * .5)) * hs + cen * k2, R[1] + .005 * hs - l * k2, R[2] + ou[2] * (off + .0075 * sin(min(1, k2 * 1.6) * PI * .5)) * hs - (bd > 2 ? .018 : .002) * k2 * hs]; ciocca(g, [0, .2, .5, .78, 1].map(G), [W(.0088 * (1 - .55 * a)), W(.0115), W(.0118), W(.0085), .0007], [.0034 * hs, .0055 * hs, .0062 * hs, .005 * hs, .0008], 'hair', ou, seg, tono()); }); }
    due(s => giro(N(5), 0, 1, (k0, i, k) => { const x = lerp(.0015, .018, k), A = su(x * s, 1.6625 - k * .002, .0005), B2 = su((x + .009) * s, 1.6545 - k * .004, .0045), C = su((x + .017 + .003 * bd) * s, 1.643 - k * .008 - .005 * bd, bd > 1 ? .0045 : .0025); ciocca(g, [A, B2, C], [W(.0048), W(.0064), .0006], [.002 * hs, .0042 * hs, .0008], 'hair', [s * .3, .1, 1], seg, tono()); })); // baffi
    if (bd > 2 && d.seed % 2) { const c = lato(0, 1.612, .009) || su(0, 1.612), y = YY(1.555); g.loft([[[0, y + .008, c[2] - .003], [1, 0, 0], [0, 0, 1], .0165 * hs, .0135 * hs], [[0, y - .008, c[2] - .005], [1, 0, 0], [0, 0, 1], .0155 * hs, .013 * hs]], 10, 'trim'); } }
  if (g.pos.length) S.mesh(g, B.head, { ao: 1 });
}
