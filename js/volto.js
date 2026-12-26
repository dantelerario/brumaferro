// Volti. La testa nasce da una maglia anatomica (testa.js, da MakeHuman, pubblico dominio), piegata in cinque tipi per sesso e nei tratti di ogni popolo.
// Il colore è dipinto nei vertici come su una miniatura: ombre calde negli incavi, luce sui piani alti, sangue su guance e naso, labbra, palpebre, barba rasata.
import { Hard } from './sdf.js';
import { V, clamp, lerp, sstep, noise3 } from './util.js';
import { B } from './char.js';
import { TESTA } from './testa.js';
const { sin, cos, PI, abs, sqrt, min, max, atan2, exp } = Math;
export const OCCHIO = { x: .03, y: 1.7075, z: .0745, r: TESTA.ro * .01 }; // il centro dell'occhio coincide con l'osso che lo muove (joints in char.js)
const EY = { x: 3, y: 10.75, z: 7.45, r: TESTA.ro };

// ---------- dati ----------
const byte = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }, N0 = TESTA.n;
let DT = null; const dati = () => DT ||= (() => { const m = byte(TESTA.mas), uv = byte(TESTA.uv), M = {}; 'labS labG ciS ciG ombra punta ao mascella palpebra ciglio orecchio bocca'.split(' ').forEach((k, i) => M[k] = Float32Array.from(m.subarray(i * N0, (i + 1) * N0), v => v / 255)); M.u = Float32Array.from({ length: N0 }, (_, i) => uv[i * 2] / 18); M.v = Float32Array.from({ length: N0 }, (_, i) => uv[i * 2 + 1] / 10);
  return { base: TESTA.base.map(b => Float32Array.from(new Int16Array(byte(b).buffer), v => v / 1000)), tri: TESTA.tri.map(b => new Uint16Array(byte(b).buffer)), M, gi: new Uint16Array(byte(TESTA.gi).buffer), gw: byte(TESTA.gw), d: {} }; })();
const delta = k => { const D = dati(); return D.d[k] ||= TESTA.d[k] && (() => { const [m, b] = TESTA.d[k]; return Float32Array.from(new Int8Array(byte(b).buffer), v => v * m / 127); })(); };

// Tipi: sb sopracciglia folte, bi loro inclinazione, sc cicatrice. La forma sta nei dati (t00 è la base)
const TIPI = [[{ sb: 1.1, bi: .6 }, { sb: .95, bi: .9 }, { sb: .95, bi: .35 }, { sb: 1.05, bi: .5, sc: 1 }, { sb: 1.3, bi: .55 }], [{ sb: 1, bi: .3 }, { sb: .95, bi: .85 }, { sb: .9, bi: .1 }, { sb: 1.2, bi: .65, sc: 1 }, { sb: .85, bi: .6 }]];
// quanto pesa la forma di ogni popolo, e quanto cambiano le sopracciglia
const POPOLO = { fomor: [1, .15, 0], jotun: [1, .15, 0], troll: [1, .2, 0], gigante: [1, .1, 0], wode: [1, .15, 0], dverg: [1, .35, 0], nisse: [1, 0, 0], luacra: [1, 0, 0], aelf: [1, -.1, .4], niht: [1, -.1, .5], selkar: [1, -.1, .1], fearn: [1, 0, .2], bimbo: [1, -.35, -.5], nord: [1, 0, 0], suth: [1, 0, 0], arpia: [1, .1, .6] };

const fra = (x, a, b, s = .8) => sstep(a - s, a, x) * (1 - sstep(b, b + s, x));
// un vertice col suo colore, senza passare dal materiale
const vert = (g, p, n, c, m, ao = 1) => { const M = g.mats[m], i = g.pos.length / 3; g.pos.push(p[0], p[1], p[2]); g.nor.push(n[0], n[1], n[2]); g.col.push(clamp(c[0]) * 255, clamp(c[1]) * 255, clamp(c[2]) * 255, (M.em || 0) * 255); g.mat.push(M.l | 0, (M.m || 0) * 255, (M.r ?? .85) * 255, clamp(ao) * 255); return i; };
// tono dipinto: sotto 1 scurisce verso un'ombra calda, sopra 1 schiarisce verso la luce
const tono = (c, k, o = [1, .82, .78]) => k < 1 ? [c[0] * lerp(o[0], 1, k) * k, c[1] * lerp(o[1], 1, k) * k, c[2] * lerp(o[2], 1, k) * k] : [c[0] * k + (k - 1) * .05, c[1] * k + (k - 1) * .042, c[2] * k + (k - 1) * .03];

export function volto(S, d, o) {
  const { P, M, Q, fem, dead, r, coperto, elmo } = o, hs = P.hd, race = d.race; M.dark ||= M.pupil; M.denti ||= M.white; const h = B.head, two = f => { f(1); f(-1); }, Y = y => 1.62 + (y - 1.62) * hs, p = (x, y, z) => [x * hs, Y(y), z * hs], q = a => a.map(v => v * hs), cm = a => [a[0] * .01 * hs, Y(1.6 + a[1] * .01), a[2] * .01 * hs];
  const fc = (d.fc ?? r.i(0, 4)) % 5, X = POPOLO[race] || [0, 0, 0], F = { ...TIPI[fem][fc] }; F.sb += X[1]; F.bi += X[2]; F.fl = 0; F.lp = 1; if (race === 'bimbo') { F.sc = 0; F.sb = .6; F.bi = -.35; }
  const D = dati(), W = D.M, bb = race === 'bimbo', pt = (P.ear ?? (race === 'niht' ? .06 : race === 'wode' ? .035 : 0)) * 100;
  // ---- forma: base del sesso, tipo, popolo ----
  const A = Float32Array.from(D.base[fem]), piu = (k, w) => { const e = delta(k); if (e && w) for (let i = 0; i < A.length; i++) A[i] += e[i] * w; }; if (fc) piu(`t${fem}${fc}`, bb ? .12 : 1); piu('p_' + race, X[0] * (fem && !bb ? .72 : 1));
  if (pt) for (let i = 0; i < N0; i++) { const k = W.punta[i] ** 2; if (k > .01) { A[i * 3 + 1] += k * pt * .75; A[i * 3 + 2] -= k * pt * .95; A[i * 3] += k * pt * .3; } }
  // dietro e ai lati la base del collo resta dentro il vestito, invece di spuntare dalle spalle
  if (!dead) for (let i = 0; i < N0; i++) { const y = A[i * 3 + 1]; if (y > -1.6) continue; const x = A[i * 3], z = A[i * 3 + 2] + 2.2, l = Math.hypot(x, z), m = lerp(fem ? 6 : 7, fem ? 4 : 4.6, sstep(-1.8, -5.6, y)); if (l > m) { const k = lerp(1, m / l, sstep(5.2, 3, z)); A[i * 3] = x * k; A[i * 3 + 2] = z * k - 2.2; } }
  if (dead) for (let i = 0; i < N0; i++) { const u = W.u[i], v = W.v[i], k = exp(-(((u - 5.6) / 1.4) ** 2 + ((v - 15) / 2) ** 2)) * .8 + exp(-(((u - 8) / 1.5) ** 2 + ((v - 6) / 1.8) ** 2)) * .5; A[i * 3] -= k; A[i * 3 + 2] -= k * .3; }
  // ---- maglia del dettaglio chiesto; vicinissimo ogni triangolo si divide in quattro, gonfiato sulla curva delle normali ----
  let T = D.tri[Q > 1 ? 0 : Q ? 1 : 2], Pn = [], Nn = [], at = {}; const kk = Object.keys(W); { const mp = new Int32Array(N0).fill(-1), id = [], T2 = new Uint32Array(T.length); for (let i = 0; i < T.length; i++) { let k = mp[T[i]]; if (k < 0) { k = mp[T[i]] = id.length; id.push(T[i]); } T2[i] = k; } T = T2; Pn = id.map(i => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]]); for (const k of kk) at[k] = id.map(i => W[k][i]); }
  const normali = () => { const n = Pn.map(() => [0, 0, 0]); for (let i = 0; i < T.length; i += 3) { const a = Pn[T[i]], b = Pn[T[i + 1]], c = Pn[T[i + 2]], u = V.sub(b, a), w = V.sub(c, a), m = V.cross(u, w); for (const [j, x, y] of [[T[i], u, w], [T[i + 1], V.sub(c, b), V.sub(a, b)], [T[i + 2], V.sub(a, c), V.sub(b, c)]]) { const g = Math.acos(clamp(V.dot(x, y) / (V.len(x) * V.len(y) || 1), -1, 1)), l = V.len(m) || 1; n[j][0] += m[0] / l * g; n[j][1] += m[1] / l * g; n[j][2] += m[2] / l * g; } } return n.map((v, i) => { if (abs(Pn[i][0]) < 1e-3) v[0] = 0; return V.norm(v); }); };
  Nn = normali();
  if (Q > 2) { const ed = new Map(), n0 = Pn.length, mezzo = (a, b) => { const k = a < b ? a * 65536 + b : b * 65536 + a; let i = ed.get(k); if (i != null) return i; i = Pn.length; ed.set(k, i); const pa = Pn[a], pb = Pn[b], m = V.mix(pa, pb, .5), f = (q, n, x) => V.sub(x, V.mul(n, V.dot(V.sub(x, q), n))), s = V.mix(f(pa, Nn[a], m), f(pb, Nn[b], m), .5), z = V.mix(m, s, .72); if (abs(pa[0]) < 1e-3 && abs(pb[0]) < 1e-3) z[0] = 0; Pn.push(z); for (const c of kk) at[c].push((at[c][a] + at[c][b]) / 2); return i; }, T2 = []; for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [T[i], T[i + 1], T[i + 2]], x = mezzo(a, b), y = mezzo(b, c), z = mezzo(c, a); T2.push(a, x, z, x, b, y, z, y, c, x, y, z); } T = T2; Nn = normali(); }
  const nv = Pn.length;
  // ---- punti sulla pelle in coordinate del volto (u di lato, v dall'alto): servono a barba, sopracciglia, ciocche ----
  const GU = 27, GV = 49, nodo = (i, j) => { const k = (clamp(i, 0, GU - 1) * GV + clamp(j, 0, GV - 1)) * 3, c = [0, 0, 0]; let s = 0; for (let q = 0; q < 3; q++) { const a = D.gi[k + q] * 3, w = D.gw[k + q]; s += w; c[0] += A[a] * w; c[1] += A[a + 1] * w; c[2] += A[a + 2] * w; } return [c[0] / s, c[1] / s, c[2] / s]; }, sulla = (u, v) => { const a = clamp(u, 0, 13) * 2, b = clamp(v, 0, 24) * 2, i = min(GU - 2, a | 0), j = min(GV - 2, b | 0), f = a - i, g = b - j; return V.mix(V.mix(nodo(i, j), nodo(i + 1, j), f), V.mix(nodo(i, j + 1), nodo(i + 1, j + 1), f), g); };
  const semv = v => v <= 17 ? v : v < 20 ? 17 + (v - 17) / 3 : v - 2, sul = (u, v0, off = 0) => { const v = semv(v0), C = sulla(u, v); if (!off) return C; const e = .5, du = V.sub(sulla(u + e, v), sulla(max(0, u - e), v)), dv = V.sub(sulla(u, v + e), sulla(u, v - e)); let n = V.norm(V.cross(dv, du)); if (V.dot(n, [C[0], C[1] - 12, C[2] + 1]) < 0) n = V.mul(n, -1); return V.add(C, V.mul(n, off)); };
  const hairC = M.hair.c, rasato = o.taglio === 4 && !fem, bald = o.taglio === 9 || dead || P.twig || coperto === 'pieno', beard = o.barba, wp = o.segni, base = M.skin.c, seme = (d.seed || 1) % 2 ? 1 : -1;
  // attaccatura dei capelli, in righe del volto
  const ATT = [[0, 3.25], [1.2, 3.05], [3, 2.95], [4.6, 2.75], [5.8, 2.9], [6.6, 3.8], [7.3, 5], [7.9, 6.6], [8.5, 9.4], [8.9, 9.4], [9.15, 7.4], [9.8, 7.4], [10.3, 11], [11, 15], [13, 17.5]], att = u => { for (let i = 1; i < ATT.length; i++) if (u <= ATT[i][0]) { const [a, b] = ATT[i - 1], [c, e] = ATT[i]; return lerp(b, e, sstep(0, 1, (u - a) / (c - a))); } return 17; }, cute = (u, v, x, y, z) => { if (bald) return 0; const e = .2, a = att(u), k = abs(att(u + e) - att(u - e)) / (2 * e); return sstep(.42, -.42, (v - a) / (1 + k * .55) - noise3(x * 1.3, y * 1.3, z * 1.3) * .35); };
  const G = new Hard(M); G.bones = []; G.bw = []; const id = [[], []], vivo = dead ? 0 : d.warm ?? (P.glow ? .3 : 1);
  // curvatura: gli spigoli prendono luce, gli incavi si scuriscono
  const cur = new Float32Array(nv); if (Q > 1) { const s = new Float32Array(nv), cn = new Uint8Array(nv); for (let i = 0; i < T.length; i += 3) for (const [a, b] of [[T[i], T[i + 1]], [T[i + 1], T[i + 2]], [T[i + 2], T[i]]]) { const e = V.sub(Pn[b], Pn[a]), l = max(.03, V.dot(e, e)); s[a] += V.dot(V.sub(Nn[b], Nn[a]), e) / l; cn[a]++; } for (let i = 0; i < nv; i++) cur[i] = clamp(s[i] / (cn[i] || 1) * .55, -1, 1); }
  for (let i = 0; i < nv; i++) {
    const A0 = Pn[i], n = Nn[i], [x, y, z] = A0, a = k => at[k][i], u = a('u'), v = a('v'), or = a('orecchio'), w = or > .3 ? 0 : cute(u, v, x, y, z), collo = sstep(-1.2, -3.5, y); let c, m = 'skin', ao = a('ao');
    const e = bald || or > .3 ? 0 : sstep(.1, 1.6, att(u) - v) * .3, pos = e ? V.add(A0, V.mul(n, e)) : [x, y, z]; const fe = o.masc === 'met2', ms = !o.masc || or > .3 ? 0 : fe ? sstep(6.4, 6.9, v) * sstep(15.6, 15.1, v) * sstep(8.2, 7.8, u) * (1 - exp(-(((x - EY.x) / 1.75) ** 4 + ((y - EY.y + .1) / 1.05) ** 4)) > .55 ? 1 : 0) : sstep(10.7, 11.3, v - sstep(3, 0, u) * .9 + (u > 6 ? (u - 6) * .5 : 0)) * sstep(-1.5, -.5, y) * sstep(10.4, 9.8, u); if (ms > .3) { const l = fe ? .42 : .3; pos[0] += n[0] * l; pos[1] += n[1] * l; pos[2] += (fe ? n[2] : max(n[2], .55)) * l; }
    if (y < -4.2) { const k = sstep(-4.2, -8, y) * .16; pos[0] *= 1 - k; pos[2] = lerp(pos[2], -2, k); }
    if (ms > .5) { m = o.masc; const X = M[m]; c = tono(X.c, lerp(.6, 1.12, sstep(-.6, .8, n[1] * .6 + n[2] * .4)) * (1 + .5 * cur[i]) * lerp(.55, 1, ao) * (fe ? 1 : 1 + .12 * sin(y * 2.6 + x * .8)), [.95, .9, .9]); }
    else if (a('bocca') > .5) { m = 'dark'; c = [.10, .02, .022]; ao = .15; }
    else {
      // luce dall'alto e di fronte, dipinta
      let k = lerp(.78, 1.06, sstep(-.75, .85, n[1] * .72 + n[2] * .34)) * (1 + (cur[i] < 0 ? bb ? .06 : .3 : .07) * cur[i]) * lerp(.52, 1, ao ** .8);
      const mk = fem ? .6 : 1, dip = (cu, cv, wu, wv, q) => { k *= 1 + q * exp(-(((u - cu) / wu) ** 2 + ((v - cv) / wv) ** 2)); };
      dip(6.9, 15, 1.9, 2.4, -.07 * mk); dip(8, 5, 1.2, 2.5, -.07); dip(0, 10.6, .6, 2.4, .1); dip(0, 13, .7, .5, .1); dip(5.6, 11.6, 1.2, .8, .1); dip(3, 5.7, 2, .5, .06 * mk); dip(.4, 21, 1.2, .8, .07); k *= 1 - collo * .1;
      if (dead) { dip(4.3, 9, 2, 1.8, -.5); dip(6, 15, 2, 2.5, -.4); }
      c = tono(base, k * (1 + noise3(x * 1.7, y * 1.7, z * 1.7) * .025));
      // rosso del sangue sotto la pelle, trucco, barba rasata
      const ro = vivo * (.5 * exp(-(((u - 5) / 1.5) ** 2 + ((v - 12.6) / 1.5) ** 2)) + .55 * exp(-(((u - .3) / 1.2) ** 2 + ((v - 13.4) / .9) ** 2)) + .55 * or + .18 * exp(-((u / 1.6) ** 2 + ((v - 21) / 1) ** 2))) * (fem ? .8 : .85); c = [c[0] * (1 + ro * .05), c[1] * (1 - ro * .17), c[2] * (1 - ro * .14)];
      const om = a('ombra'); if (!dead && !bb) c = V.mix(c, fem ? [base[0] * .52, base[1] * .36, base[2] * .4] : V.mul(c, .68), om * (fem ? .62 : .5));
      if (!fem && !dead && !bb && !P.twig && race !== 'selkar' && or < .3) { const e2 = sstep(14.4, 16, v - abs(u - 3) * .1 + (u > 6 ? .6 : 0)) * (1 - sstep(21.8, 23, v)) * sstep(9.3, 8.4, u) * (1 - max(a('labS'), a('labG'))) * (1 - .5 * exp(-(((v - 15.2) / .5) ** 2 + (u / .6) ** 2))); c = V.mix(c, V.mul(V.mix(c, hairC, .7), .62), e2 * (beard ? .5 : .15) * (.92 + .16 * noise3(x * 6, y * 6, z * 6))); }
      // labbra: colore pieno, luce sul labbro di sotto
      { const s = a('labS'), g = a('labG'), l = max(s, g); if (l > 0 && !dead) c = V.mix(c, tono(M.lip.c, (g > s ? 1.12 : .82) * lerp(.62, 1, ao) * (1 + .12 * cur[i])), sstep(0, .75, l) * (bb ? .3 : fem ? .62 : .5)); }
      // bordo delle palpebre: la riga scura che fa vivi gli occhi
      if (!dead) c = V.mix(c, M.lash.c, max(sstep(.25, .8, a('ciS')) * (fem ? .97 : .88), sstep(.45, .95, a('ciG')) * (fem ? .5 : .38)));
      // segni di guerra e cicatrice
      if (wp && or < .3) { const t = o.tinta, e3 = wp === 1 ? fra(v, 8.4 + u * .06, 11.4, .3) * (1 - sstep(8, 8.8, u)) * (.8 + .4 * noise3(u * 9, v * 2, 2)) : wp === 2 ? sstep(.62, .42, abs(u - 4.4 + noise3(0, v * 2, 1) * .15)) * fra(v, 3.6, 16.5, .8) : sstep(.32, .22, abs(((v + u * .5) % 1.5) - .75)) * fra(u, 4.6, 7.6, .4) * fra(v, 11.4, 16, .4); c = V.mix(c, V.mul(t, clamp(k, .6, 1.15)), clamp(e3) * .85); }
      if (w > .01) c = V.mix(c, rasato ? V.mix(V.mul(base, k * .8), tono(hairC, .62), .55) : tono(hairC, .56 + .22 * noise3(x * 5, y * 1.2, z * 1.6)), w); if (w > .5) m = 'hair';
    }
    // pesi: palpebra, sopracciglia, mascella, collo
    const pal = a('palpebra'), br = a('ciglio') * .55, ja = a('mascella'), nk = sstep(1, -5.5, y - max(0, -z) * .35);
    for (const s of [0, 1]) { if (s && abs(x) < 1e-3) { id[1][i] = id[0][i]; continue; } const sx = s ? -1 : 1; let cc = c; if (F.sc && !dead && sx === seme && w < .5 && m === 'skin') { const uu = u - 4.6 - (v - 9) * .1, e4 = sstep(.3, .1, abs(uu)) * fra(v, 5, 13.4, .5); cc = V.mix(c, [c[0] * 1.05 + .03, c[1] * .74, c[2] * .72], e4 * .9); }
      const k = vert(G, cm([pos[0] * sx, pos[1], pos[2]]), [n[0] * sx, n[1], n[2]], cc, m, lerp(.45, 1, ao)); id[s][i] = k; G.bones[k] = h; const L = []; if (pal > .01) L.push([B.lid, pal]); if (br > .01) L.push([s ? B.browR : B.browL, br]); if (ja > .01) L.push([B.jaw, ja]); if (nk > .01) L.push([B.neck, nk]); if (L.length) { const t = min(1, L.reduce((q, l) => q + l[1], 0)); G.bw[k] = [[h, max(0, 1 - t)], ...L]; } }
  }
  for (const s of [0, 1]) for (let i = 0; i < T.length; i += 3) { const I = id[s]; if (s) G.idx.push(I[T[i]], I[T[i + 2]], I[T[i + 1]]); else G.idx.push(I[T[i]], I[T[i + 1]], I[T[i + 2]]); }
  const segna = (b, w) => { for (let i = G.bones.length; i < G.pos.length / 3; i++) { G.bones[i] = b; if (w) G.bw[i] = w; } };
  // ---- mappa dei raggi dal centro del cranio: serve a posare capelli, foglie e corone ----
  const c0 = cm([0, 15.5, -1.2]), NA = 48, NP = 30, mappa = new Float32Array((NA + 1) * (NP + 1)); { const pt2 = []; const step = max(1, nv / 2200 | 0); for (let i = 0; i < nv; i += step) { if (at.orecchio[i] > .02 || at.bocca[i] > .5) continue; const a = cm(Pn[i]), e = V.sub(a, c0), l = V.len(e); pt2.push([atan2(e[0], e[2]), Math.acos(clamp(e[1] / l, -1, 1)), l]); }
    const G2 = new Float32Array(mappa.length); for (const [a, f, l] of pt2) { const x = a / PI * NA, y = f / PI * NP, R = Q > 1 ? 7 : 12; for (let i = max(0, Math.floor(x) - R); i <= min(NA, x + R); i++) for (let j = max(0, Math.floor(y) - 5); j <= min(NP, y + 5); j++) { const sf = max(.12, sin(f)), w = exp(-(((i - x) * sf) ** 2 + (j - y) ** 2) * (Q > 1 ? 1.1 : .5)) + 1e-9; mappa[i * (NP + 1) + j] += l * w; G2[i * (NP + 1) + j] += w; } } for (let i = 0; i < mappa.length; i++) mappa[i] = G2[i] ? mappa[i] / G2[i] : .1 * hs; }
  const cap = (a, ph, off = 0) => { let e = abs(atan2(sin(a), cos(a))) / PI * NA, f = clamp(ph / PI, 0, 1) * NP; const i = min(NA - 1, e | 0), j = min(NP - 1, f | 0), n1 = NP + 1; e -= i; f -= j; const l = lerp(lerp(mappa[i * n1 + j], mappa[(i + 1) * n1 + j], e), lerp(mappa[i * n1 + j + 1], mappa[(i + 1) * n1 + j + 1], e), f) + off * hs, sp = sin(ph); return [c0[0] + sp * sin(a) * l, c0[1] + cos(ph) * l, c0[2] + sp * cos(a) * l]; };
  const H = { p, q, cap, F, sul, cm, c0 };
  // ---- occhi: bulbo, iride con bordo scuro e luce in basso, ombra della palpebra sul bianco, riflesso ----
  const er = EY.r * .01 * hs * .985, seg = [8, 12, 22, 32][Q], ir = bb ? .56 : fem ? .54 : .5;
  two(s => { const c = cm([EY.x * s, EY.y, EY.z]), dir = (a, e, k = 1) => [c[0] + er * k * sin(e) * cos(a), c[1] + er * k * sin(e) * sin(a), c[2] + er * k * cos(e)], ri = Q > 1 ? [[0, 'pupil', 1], [.15, 'pupil', 1], [.17, 'iris', .9], [ir * .55, 'iris', 1.35], [ir * .82, 'iris', 1.1], [ir * .93, 'iris', .5], [ir, 'iris', .22], [ir + .03, 'white', .6], [.6, 'white', 1.02], [.95, 'white', .8], [1.3, 'white', .45]] : [[0, 'pupil', 1], [.16, 'pupil', 1], [.18, 'iris', 1.3], [ir, 'iris', .7], [ir + .02, 'white', .9], [1.3, 'white', .7]];
    const pr = ri.map(([e]) => Array.from({ length: seg }, (_, i) => dir(-i / seg * 2 * PI, e))); G.sheet(pr, { loop: true, m: j => ri[j + 1][1], sh: (j, i) => { const su = sin(-i / seg * 2 * PI), t = ri[j][1], fi = t === 'iris' && Q > 1 ? 1 + .16 * ((i * 7) % 3 - 1) : 1; return ri[j][2] * fi * (t === 'white' ? 1 - .55 * max(0, su) ** 1.2 * min(1, ri[j][0] * 1.2) : t === 'iris' && !dead ? 1 - .5 * su : 1); } });
    if (Q > 1 && !dead) for (const [an, e, l] of [[2.2, ir * .66, .1], [-.9, ir * .6, .045]]) { const k = dir(an, e, 1.006), u = er * l; G.quad([k[0] - u, k[1] - u, k[2]], [k[0] + u, k[1] - u, k[2]], [k[0] + u, k[1] + u, k[2]], [k[0] - u, k[1] + u, k[2]], 'luce'); }
    segna(s > 0 ? B.eyeL : B.eyeR); });
  // ---- ciglia: una lama scura sul bordo della palpebra, più lunga verso l'esterno ----
  if (Q && !dead) { const L = []; for (let i = 0; i < nv; i++) if (at.ciS[i] > .92 && at.orecchio[i] < .3 && Pn[i][1] > EY.y - .75) L.push([Pn[i], at.palpebra[i]]); L.sort((a, b) => a[0][0] - b[0][0]); const n = [0, 5, 10, 16][Q], x0 = L[0][0][0], x1 = L[L.length - 1][0][0], riga = Array.from({ length: n + 1 }, (_, i) => { const x = lerp(x0, x1, i / n), c = [0, -9, 0, 0]; let s = 0; for (const [b, w] of L) { const e = exp(-(((b[0] - x) / .16) ** 2)) * (b[2] > 7 ? 1 : .2) + 1e-6; s += e; c[0] += b[0] * e; c[1] = s === e ? b[1] * e : c[1] + b[1] * e; c[2] += b[2] * e; c[3] += w * e; } return [x, c[1] / s, c[2] / s, c[3] / s]; });
    two(s => { const f = fem ? 1 : .55, R = [0, 1, 2].map(j => riga.map(([x, y, z], i) => { const t = i / n, w = f * (.07 + .2 * t ** 1.4) * min(1, .35 + t * 5) * (t > .97 && !fem ? .5 : 1), al = fem ? max(0, (t - .7) / .3) ** 1.5 * .16 : 0; return cm([(x + al) * s, y + [-.045, w * .55, w][j] + al * .5, z + [.03, .13, .07 + w * .5][j]]); })), a0 = G.pos.length / 3; G.sheet([R[0], R[1], R[2]], { m: 'lash', flip: s > 0, back: .0003 * hs }); segna(h); const tot = G.pos.length / 3; for (let i = a0; i < tot; i++) { const x = abs(G.pos[i * 3]) / (.01 * hs), k = clamp((x - x0) / (x1 - x0)) * n, j = min(n - 1, k | 0), w = lerp(riga[j][3], riga[j + 1][3], k - j); G.bw[i] = [[h, 1 - w], [B.lid, w]]; } }); }
  // ---- denti, che si vedono solo a bocca aperta ----
  if (Q > 1 && !P.twig) { const b = sul(0, 17), n = 8; for (const [y0, y1, dz, bo] of [[-.1, -.62, -1, h], [-1.02, -1.4, -1.35, B.jaw]]) { const L = [y0, y1].map(yy => Array.from({ length: n + 1 }, (_, i) => { const t = i / n * 2 - 1; return cm([t * 1.75, b[1] + yy + .25, b[2] + dz - t * t * 1.1]); })); G.sheet(L, { m: 'denti', flip: true, sh: (j, i) => (i % 2 ? .86 : 1) * (bo === h ? j ? .92 : .45 : j ? .3 : .62) }); segna(bo); } }
  if (elmo === 'pieno') { S.mesh(G, h, { ao: 0 }); return H; }
  // ---- sopracciglia: peli in rilievo sull'arcata, folte all'interno e a punta fuori ----
  if (!dead && !P.twig) two(s => { const n = [3, 5, 10, 16][Q], lun = race === 'aelf' || race === 'niht' ? 1 : 0, th = F.sb * (fem ? .5 : .8), bo = s > 0 ? B.browL : B.browR, prof = Q > 1 ? [[-1, 0, .7], [-.72, .16, .95], [0, .22, 1.12], [.72, .16, .8], [1, 0, .55]] : [[-1, .05, .8], [0, .2, 1], [1, .05, .7]];
    const asse = t => { const u = lerp(1.7, fem ? 6.1 : 5.9, t), v = (fem ? 6.25 : 6.55) - (sin(t * PI * .85) * (fem ? .75 : .45)) * (1 - .3 * F.bi) + .3 * t - F.bi * .3 * (t - .4); return [u, v]; };
    const as = Array.from({ length: n + 1 }, (_, i) => { const [u, v] = asse(i / n); return sul(u, v, .2); }), li = as.map((a, i) => { let c = [0, 0, 0], w = 0; as.forEach((b, j) => { const e = exp(-(((i - j) / n * 7) ** 2)); w += e; c = V.add(c, V.mul(b, e)); }); return V.mul(c, 1 / w); });
    const L = prof.map(([a, e]) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = th * (t < .12 ? lerp(.62, 1, t / .12) : lerp(1, lun ? .3 : .1, ((t - .12) / .88) ** 1.5)) * .5 * (1 + (Q > 1 ? .12 * sin(i * 2.7 + a * 2) : 0)), A1 = li[i], l2 = lun ? sstep(.62, 1, t) : 0, su = V.norm([A1[0] * .25, .35, 1]); return cm([(A1[0] + su[0] * e * th * .7 + l2 * 1.1) * s, A1[1] - a * w + l2 * .9, A1[2] + e * th * .45 * (1 - .6 * t) - max(0, -a) * w * .34 + .08]); }));
    G.sheet(L, { m: 'brow', back: .0012 * hs, flip: s > 0, sh: (j, i) => prof[j][2] * (Q > 1 ? .72 + .42 * ((i * 5 + j * 3) % 4) / 3 : 1) }); segna(bo); });
  S.mesh(G, h, { ao: 0 });
  return H;
}

// Una ciocca sottile: segue i punti dati, larga w e spessa t, con la costa in rilievo, e finisce in punta. n è la direzione "in fuori" (vettore o funzione del punto)
export function ciocca(g, pts, w, t, m, n, seg = 5, sh = [.7, 1, 1.1], bw) {
  const k = pts.length, R = pts.map((c, j) => { const T = V.norm(V.sub(pts[min(k - 1, j + 1)], pts[max(0, j - 1)])); let N = typeof n === 'function' ? n(c, j) : n; const q = V.dot(N, T); N = V.norm(V.sub(N, V.mul(T, q))); const S = V.cross(T, N), wj = Array.isArray(w) ? w[j] : w * (j === k - 1 ? .06 : sin(PI * (.28 + .6 * j / (k - 1)))), tj = (Array.isArray(t) ? t[j] : t) * (j === k - 1 ? .2 : 1); return Array.from({ length: seg }, (_, i) => { const a = -i / seg * 2 * PI + PI / 2; return V.add(c, V.add(V.mul(S, cos(a) * wj), V.mul(N, sin(a) * tj))); }); });
  const s = j => { const u = j / (k - 1) * (sh.length - 1), i = min(sh.length - 2, u | 0); return lerp(sh[i], sh[i + 1], u - i); };
  g.sheet(R, { loop: true, m, sh: (j, i) => s(j) * (i === 0 ? 1.16 : i === 1 || i === seg - 1 ? 1 : .74), w: bw });
}
