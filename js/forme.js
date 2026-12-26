// Forme nette del corpo e dell'equipaggiamento: mani, piedi, piastre, gonne. Solidi con spigoli veri, non sfumati dalla griglia.
import { Hard, campo } from './sdf.js';
import { V, clamp, lerp, sstep } from './util.js';
import { MANO } from './mano.js';
const { sin, cos, PI, abs, max, min } = Math, two = f => { f(1); f(-1); }, X = (p, s) => [p[0] * s, p[1], p[2]];

// anelli lungo un percorso: [centro, asse u, asse w, raggio u, raggio w, squadratura]
const tubo = (g, R, seg, m, o = {}) => g.sheet(R.map(([c, u, w, a, b, pw = 1]) => Array.from({ length: seg }, (_, i) => { const t = -i / seg * 2 * PI; let x = cos(t), y = sin(t); if (pw !== 1) { x = Math.sign(x) * abs(x) ** pw; y = Math.sign(y) * abs(y) ** pw; } return V.add(c, V.add(V.mul(u, x * a), V.mul(w, y * b))); })), { loop: true, m, ...o });
const chiudi = (g, c, u, w, a, b, seg, m, n, sh = 1) => { const r = Array.from({ length: seg }, (_, i) => { const t = i / seg * 2 * PI; return V.add(c, V.add(V.mul(u, cos(t) * a), V.mul(w, sin(t) * b))); }); for (let i = 0; i < seg; i++) { const k = (i + 1) % seg, f = V.cross(V.sub(r[i], c), V.sub(r[k], c)); V.dot(f, n) > 0 ? g.tri(c, r[i], r[k], m, sh) : g.tri(c, r[k], r[i], m, sh); } };

// ---------- mani ----------
// La mano è una maglia anatomica con tre ossa: falangi, punte e pollice. Chiusa a pugno o attorno all'elsa la chiude lo scheletro (rig.js), così la stessa mano sa stringere, riposare e aprirsi
const DM = (() => { let d = null; const byte = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }; return () => d ||= { p: MANO.p.map(q => Float32Array.from(new Int16Array(byte(q).buffer), v => v / 5000)), w: byte(MANO.w), tri: MANO.tri.map(q => new Uint16Array(byte(q).buffer)) }; })();
export function mani(S, { J, bu, fem, Q, mano, B }) {
  const D = DM(), n0 = MANO.n, P = D.p[fem], k = J.mk, T0 = D.tri[3 - Q], guanto = mano !== 'skin', C = S.mats[mano].c, gonfio = guanto ? .055 : 0, W = i => [D.w[i] / 255, D.w[n0 + i] / 255, D.w[n0 * 2 + i] / 255, D.w[n0 * 3 + i] / 255];
  const mp = new Map(), id = []; const T = Array.from(T0, i => { let q = mp.get(i); if (q == null) { q = id.length; mp.set(i, q); id.push(i); } return q; }), N = id.map(() => [0, 0, 0]), at = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [at(id[T[i]]), at(id[T[i + 1]]), at(id[T[i + 2]])], m = V.cross(V.sub(b, a), V.sub(c, a)); for (let q = 0; q < 3; q++) { const o = N[T[i + q]]; o[0] += m[0]; o[1] += m[1]; o[2] += m[2]; } }
  two(s => { const g = new Hard(S.mats), M = S.mats[mano], H = X(J.hand, s), a = X(J.ad, s), up = V.norm(V.cross([0, 0, s], a)), bn = s > 0 ? B.handL : B.handR, fo = s > 0 ? B.foreL : B.foreR, d0 = s > 0 ? B.ditaL : B.ditaR; g.bw = [];
    id.forEach((i, j) => { const [u, v, w] = at(i), n = V.norm(N[j]), [d1, d2, po, ao] = W(i), e = gonfio * (1 - .45 * (d1 + d2)), q = [(u + n[0] * e) * k, (v + n[1] * e) * k, (w + n[2] * e) * k]; g.pos.push(H[0] + a[0] * q[0] + up[0] * q[1], H[1] + a[1] * q[0] + up[1] * q[1], H[2] + q[2]); g.nor.push(a[0] * n[0] + up[0] * n[1], a[1] * n[0] + up[1] * n[1], n[2]);
      const noc = guanto ? 0 : 1.6 * (d1 * (1 - d1) + d2 * (1 - d2)) * (n[1] > 0 ? 1 : .3) + .35 * d2, l = lerp(.55, 1.05, ao) * lerp(.86, 1.06, n[1] * .5 + .5); g.col.push(clamp(C[0] * l * (1 + noc * .04)) * 255, clamp(C[1] * l * (1 - noc * .16)) * 255, clamp(C[2] * l * (1 - noc * .14)) * 255, 0); g.mat.push(M.l | 0, (M.m || 0) * 255, (M.r ?? .85) * 255, 255 * lerp(.4, 1, ao));
      const f = sstep(.02, -.3, u), h = max(0, 1 - f - d1 - d2 - po); g.bw[j] = [[fo, f], [bn, h], [d0, d1], [d0 + 1, d2], [d0 + 2, po]].filter(x => x[1] > .004); });
    for (let i = 0; i < T.length; i += 3) if (s > 0) g.idx.push(T[i], T[i + 1], T[i + 2]); else g.idx.push(T[i], T[i + 2], T[i + 1]);
    S.mesh(g, bn, { ao: 0 }); });
}

// ---------- piedi: tomaia che si piega sull'avampiede, suola, punta ferrata ----------
export function piedi(S, { J, bu, fem, Q, m, suola, ferro, B }) {
  const k = lerp(1, bu, .45) * (fem ? .94 : 1.12), sg = [6, 8, 14, 16][Q];
  two(s => { const g = new Hard(S.mats), F = X(J.foot, s), fb = s > 0 ? B.footL : B.footR, tb = s > 0 ? B.toeL : B.toeR, pes = p => { const t = sstep(.062, .1, p[2]); return [[fb, 1 - t], [tb, t]]; }, cx = z => F[0] + s * (.004 + .16 * max(0, z) * (1 - max(0, z) * 2.2)), Xa = [s, 0, 0], Ya = [0, 1, 0];
    // z, mezza larghezza, altezza del dorso, squadratura
    const P = [[-.082, .012, .05, 1], [-.076, .03, .085, .9], [-.05, .0375, .118, .85], [-.012, .038, .118, .85], [.03, .039, .094, .82], [.07, .0425, .068, .78], [.1, .043, .056, .78], [.128, .036, .047, .82], [.146, .022, .036, .9], [.152, .006, .026, 1]], y0 = suola ? .016 : .003, L = Q ? P : P.filter((_, i) => i % 2 === 0 || i === 9);
    tubo(g, L.map(([z, w, h, pw]) => [[cx(z), (y0 + h) / 2, z], Xa, Ya, w * k, (h - y0) / 2, pw]), sg, m, { flip: s > 0, sh: (j, i) => 1 - .24 * max(0, sin(i / sg * 2 * PI)) * 1, w: pes });
    if (suola) { const N = Q > 1 ? 11 : 6, riga = (y, o) => { const r = []; for (let i = 0; i < N; i++) r.push([1, i / (N - 1)]); for (let i = N - 1; i >= 0; i--) r.push([-1, i / (N - 1)]); return r.map(([l, t]) => { const z = lerp(-.081, .15, t), w = (t < .06 ? .024 : t < .4 ? lerp(.034, .031, (t - .06) / .34) : t < .8 ? lerp(.031, .0435, sstep(.4, .75, t)) : .0435 * Math.sqrt(max(.02, 1 - ((t - .8) / .21) ** 2))) * k + o; return [cx(z) + l * s * w, y - (t < .32 ? .0 : 0), z]; }); };
      g.sheet([riga(.02, .001), riga(.018, .0055), riga(.004, .0055), riga(.0, .002)], { loop: true, m: suola, flip: s < 0, sh: j => [2, 3.2, 1.6, 1][j], w: pes }); }
    if (ferro) { const V2 = P.filter(p => p[0] > .06); tubo(g, V2.map(([z, w, h, pw]) => [[cx(z), (y0 + h) / 2 + .002, z], Xa, Ya, w * k + .005, (h - y0) / 2 + .004, pw]), sg, ferro, { flip: s > 0, w: pes }); for (let i = 0; i < 3; i++) { const z = .062 - i * .032, h = [.078, .097, .114][i], w = [.044, .042, .041][i]; const arc = (dz, o) => Array.from({ length: 9 }, (_, q) => { const a = PI * q / 8; return [cx(z) + s * cos(a) * (w * k + o), .03 + sin(a) ** .8 * (h - .026 + o), z + dz - sin(a) * .012]; }); g.sheet([arc(-.02, .003), arc(-.004, .007), arc(.018, .005)], { m: ferro, back: .003, flip: s < 0, sh: j => [.8, 1.1, 1][j], w: pes }); } }
    S.mesh(g, fb, { ao: 1 }); });
}

// ---------- la pelle del corpo come riferimento: raggio del busto a un azimut (0 fianco sinistro, PI/2 davanti) e a una quota ----------
export function busto(S) {
  const f = campo(S.parts[0].prims.filter(p => typeof p.bone === 'number' && (p.bone < 3 || p.bone === 5 || p.bone === 9))), T = new Map();
  const r0 = (a, y) => { const k = Math.round(((a % (2 * PI)) + 2 * PI) % (2 * PI) * 40) + '|' + Math.round(y * 100); let r = T.get(k); if (r == null) { const c = cos(a), s = sin(a); r = .3; for (let i = 0; i < 14; i++) { const d = f(c * r, y, s * r - .004); r -= d * .95; if (d < 8e-4) break; } if (r < .05 || r > .29) r = y > 1.2 ? r0(a, y - .025) * .93 : .12; T.set(k, r); } return r; };
  // la stoffa non segue i muscoli: sta tesa da una sporgenza all'altra
  const E = new Map(), teso = (a, y) => { const k = Math.round(((a % (2 * PI)) + 2 * PI) % (2 * PI) * 40) + '|' + Math.round(y * 100); let r = E.get(k); if (r == null) { r = 0; for (let i = -3; i <= 3; i++) r = max(r, r0(a, y + i * .022) - Math.abs(i) * .0022); E.set(k, r); } return r; };
  const tela = (a, y) => { let s = 0, w = 0; for (const [da, dy, k] of [[0, 0, 2], [0, .04, 1.5], [0, -.04, 1.5], [.16, 0, 1.2], [-.16, 0, 1.2], [.1, .03, .7], [-.1, -.03, .7]]) { s += teso(a + da, y + dy) * k; w += k; } return s / w; };
  return { r: r0, liscio: (a, y) => .4 * r0(a, y) + .3 * (r0(a, y + .05) + r0(a, y - .05)), tela };
}
export const punto = (a, r, y) => [cos(a) * r, y, sin(a) * r - .004];
const giroA = (n, a0 = 0, a1 = 2 * PI) => Array.from({ length: n }, (_, i) => a0 + (a1 - a0) * i / (a1 - a0 > 6.28 ? n : n - 1)), PP = (a, r, y, z = -.004) => [cos(a) * r, y, sin(a) * r + z], n4 = (Q, L) => L[Q];

// foglio avvolto al busto fra due quote; off(a, t) sporgenza, y0/y1 numeri o funzioni dell'azimut
export function avvolgi(g, C, y0, y1, o = {}) {
  const { Q = 2, a0 = 0, a1 = 2 * PI, off = () => .008, m = 'cl', righe = 6, sh, w, back = 0, col } = o, tutto = a1 - a0 > 6.28, nc = col || n4(Q, [10, 16, 30, 44]), nr = n4(Q, [2, 3, righe, righe + 2]), A = giroA(nc, a0, a1), Y = (v, a) => typeof v === 'function' ? v(a) : v, P = [];
  for (let j = 0; j <= nr; j++) { const t = j / nr; P.push(A.map(a => { const y = lerp(Y(y0, a), Y(y1, a), t); return PP(a, (o.duro ? C.r : C.liscio)(a, y) + off(a, t), y); })); }
  g.sheet(P, { loop: tutto, m: typeof m === 'function' ? (j, i) => m((j + .5) / nr, A[i]) : m, sh: sh ? (j, i, p) => sh(j / nr, A[i], p) : null, w: w && (p => w(p)), back }); return P;
}
// anello che segue il busto: cintura, bordo di corazza
export function anello(g, C, y, h, t, m, o = {}) { const Q = o.Q ?? 2, A = giroA(n4(Q, [10, 16, 32, 44])), q = o.off || 0, R = (dy, e) => A.map(a => PP(a, C.liscio(a, y) + q + e, y + dy + (o.dy ? o.dy(a) : 0))); const L = Q > 1 ? [[h, -.004], [h, t * .7], [h * .62, t], [-h * .62, t], [-h, t * .7], [-h, -.004]] : [[h, -.004], [h, t], [-h, t], [-h, -.004]]; for (let j = 0; j < L.length - 1; j++) g.sheet([R(...L[j]), R(...L[j + 1])], { loop: true, m, sh: () => (Q > 1 ? [1.1, 1.2, 1, .84, .7] : [1.1, 1, .7])[j], w: o.w }); }
// nastro posato sul busto lungo punti [azimut, quota]
export function nastro(g, C, L, w, m, o = {}) { const n = n4(o.Q ?? 2, [3, 5, 10, 14]), pt = k => { const u = k * (L.length - 1), i = min(L.length - 2, u | 0), a = lerp(L[i][0], L[i + 1][0], u - i), y = lerp(L[i][1], L[i + 1][1], u - i); return PP(a, C.liscio(a, y) + (o.off ?? .012), y); }, P = Array.from({ length: n + 1 }, (_, i) => pt(i / n)), R = [-1, -.8, .8, 1].map(() => []); P.forEach((p, i) => { const T = V.norm(V.sub(P[min(n, i + 1)], P[max(0, i - 1)])), N = V.norm([p[0], 0, p[2]]), S = V.norm(V.cross(T, N)); [[-1, -.007], [-.85, .0], [.85, .0], [1, -.007]].forEach(([u, d], j) => R[j].push(V.add(p, V.add(V.mul(S, u * w), V.mul(N, d))))); }); g.sheet(R, { m, sh: j => [.6, 1.05, 1.05, .6][j], flip: true, w: o.w }); }

// ---------- gonne, vesti, mantelli: superfici con pieghe, orlo e pannelli netti ----------
// o: y0 y1, ra rb raggi [x, z], pw curva, folds pieghe, fa profondità, jag orlo strappato, sz spostamento indietro, arco [da, a], hem [altezza, materiale], pan [[da, a, materiale, bordo, materiale bordo]...]
export const giroGonna = o => (a, t, e = 0) => { const k = o.pw ? t ** o.pw : t, f = o.folds ? 1 + o.fa * t * (sin(a * o.folds + (o.fs || 0) + sin(t * 4 + a) * .5) * .75 + .4 * sin(a * (o.folds * 1.7 | 0) + 2)) : 1, rx = lerp(o.ra[0], o.rb[0], k) * f + e, rz = lerp(o.ra[1], o.rb[1], k) * f + e, c = cos(a), s = sin(a), r = 1 / Math.sqrt((c / rx) ** 2 + (s / rz) ** 2), j = o.jag ? o.jag * (.5 + .5 * sin(a * 11 + 1) * sin(a * 5)) * sstep(.6, 1, t) : 0; return [c * r + (o.cx || 0), lerp(o.y0, o.y1, t) + j, s * r + (o.sz || 0) * t + (o.cz || 0)]; };
export function gonna(g, o) {
  const Q = o.Q ?? 2, [A0, A1] = o.arco || [0, 2 * PI], loop = !o.arco, nc = o.col || n4(Q, [12, 20, 40, 60]), nr = o.righe || n4(Q, [3, 6, 11, 15]), P0 = giroGonna(o), pan = Q ? o.pan || [] : [], tag = new Set(); for (const [a, b, , e] of pan) { tag.add(a); tag.add(b); if (e) { tag.add(a - e); tag.add(b + e); } }
  let A = giroA(nc, A0, A1).filter(a => ![...tag].some(t => abs(t - a) < (A1 - A0) / nc * .55)).concat([...tag]).sort((x, y) => x - y); let T = Array.from({ length: nr + 1 }, (_, i) => i / nr); if (o.hem) { const h = 1 - o.hem[0] / (o.y0 - o.y1); T = T.filter(t => t < h - .5 / nr || t === 1).concat([h]).sort((x, y) => x - y); }
  const mat = (j, i) => { const t = (T[j] + T[j + 1]) / 2, a = i + 1 < A.length ? (A[i] + A[i + 1]) / 2 : (A[i] + A[0] + 2 * PI) / 2; if (o.hem && t > 1 - o.hem[0] / (o.y0 - o.y1)) return o.hem[1]; for (const [x, y, m, e, me] of pan) { if (a > x && a < y) return m; if (e && a > x - e && a < y + e) return me; } return o.m; }, pg = a => o.folds ? sin(a * o.folds + (o.fs || 0)) * .75 + .4 * sin(a * (o.folds * 1.7 | 0) + 2) : 0;
  g.sheet(T.map(t => A.map(a => P0(a, t, o.e || 0))), { loop, m: mat, back: o.back ?? .007, mb: o.mb, sh: (j, i) => lerp(1.07, o.buio ?? .74, T[j]) * (1 + (.08 + .3 * T[j]) * pg(A[i % A.length])), w: o.w });
}
// maniche svasate col risvolto
export function manica(g, E, H, ad, s, r0, r1, m, mo, Q, w) { const u = V.norm(V.cross(ad, [0, 0, 1])), D = V.norm(V.sub(H, E)), z = V.cross(D, u), n = n4(Q, [6, 10, 18, 24]), at = (k, r, sg = 0) => Array.from({ length: n }, (_, i) => { const a = -i / n * 2 * PI, c = V.mix(E, H, k), f = 1 + .06 * k * sin(a * 5); return V.add(c, V.add(V.mul(u, cos(a) * r * f), V.add(V.mul(z, sin(a) * r * f), [0, -sg * max(0, -cos(a) * u[1] - sin(a) * z[1]), 0]))); }), L = [[-.08, r0 * .96, 0], [.2, r0 * 1.02, 0], [.5, lerp(r0, r1, .42), .01], [.78, lerp(r0, r1, .82), .03], [.9, r1, .045], [.985, r1 * 1.03, .05]]; g.sheet(L.map(l => at(...l)), { loop: true, m: j => j === 4 ? mo : m, back: .005, flip: true, w, sh: j => [1, 1, .95, .92, 1, 1.05][j] }); }

// ---------- piastre ----------
// spallaccio a lame: la prima segue la clavicola, le altre il braccio
export function spallaccio(g, A, s, r, Q, { m = ['met', 'met2', 'met', 'met2'], bordo = 'trim', lame = 3, cresta = 0, punte = 0 }, bC, bA) {
  const nu = n4(Q, [5, 8, 14, 20]), nv = n4(Q, [2, 3, 5, 7]), P = (u, v, e) => { const a = lerp(-1.22, 1.22, u), f = v, R = r + e, d = [sin(f) * cos(a) * 1.02, cos(f) * cos(a) ** .8, sin(a) * 1.12]; return d.map((q, i) => q * R).map((q, i) => i === 0 ? q * s : q); }, O = V.add(A, [-.012 * s, -.012, 0]);
  for (let k = lame - 1; k >= 0; k--) { const f0 = [-.5, .72, 1.18, 1.58][k], f1 = [.98, 1.42, 1.86, 2.2][k], e = .017 - k * .005, dy = -k * .012, dx = k * .006 * s, w = [[bC, k ? 0 : .45], [bA, k ? 1 : .55]], pt = (u, v, q) => V.add(O, V.add(P(u, v, e + q), [dx, dy, 0])), us = Array.from({ length: nu + 1 }, (_, i) => i / nu);
    g.sheet(Array.from({ length: nv + 1 }, (_, j) => us.map(u => pt(u, lerp(f0, f1, j / nv), .004 * sin(j / nv * PI)))), { m: m[k], flip: s < 0, back: .004, sh: j => lerp(1.08, .86, j / nv), w: () => w });
    const orlo = [[0, .001], [.012, .007], [.05, .008], [.075, .001]].map(([df, q]) => us.map(u => pt(u, f1 - .03 + df, q))); if (Q) g.sheet(orlo, { m: k ? m[k] === 'met' ? 'met2' : 'met' : bordo, flip: s < 0, sh: j => [.8, 1.25, 1.1, .7][j], w: () => w });
    if (!k && Q) { for (const u of Q > 1 ? [.12, .5, .88] : [.5]) { const p = pt(u, f1 - .16, .005), a = g.pos.length / 3; g.ball(p, .0095, bordo, 7); g.bw ||= []; for (let v = a; v < g.pos.length / 3; v++) g.bw[v] = w; } if (cresta) { const L = [[.12, 0], [.3, .03], [.5, .042], [.7, .03], [.88, 0]].map(([u, h]) => [pt(u, .1, .004), pt(u, .02, .004 + h * cresta)]); g.sheet([L.map(l => l[0]), L.map(l => l[1])], { m: 'met', back: .005, flip: s < 0, w: () => w }); } for (let i = 0; i < punte; i++) { const u = (i + 1) / (punte + 1), p = pt(u, .55, 0), n = V.norm(V.sub(p, O)), a = g.pos.length / 3; g.rod(p, V.add(p, V.add(V.mul(n, .062), [0, .02, 0])), .0125, .001, 'met', 6); for (let v = a; v < g.pos.length / 3; v++) g.bw[v] = w; } } }
}
// guaina rigida attorno a un arto (bracciale, schiniere): anelli squadrati con una costa davanti
export function guaina(g, a, b, r0, r1, m, bordo, Q, o = {}) { const D = V.norm(V.sub(b, a)), F = V.norm(V.sub(o.fronte || [0, 0, 1], V.mul(D, V.dot(o.fronte || [0, 0, 1], D)))), L = V.cross(D, F), n = n4(Q, [6, 8, 14, 20]), pr = o.gonfia ?? .06, at = (k, e) => Array.from({ length: n }, (_, i) => { const t = -i / n * 2 * PI, r = lerp(r0, r1, k) * (1 + pr * sin(k * PI)) + e, c = cos(t), co = o.costa ? o.costa * max(0, c) ** 10 : 0; return V.add(V.mix(a, b, k), V.add(V.mul(F, c * r * (1 + co) + (o.av || 0) * sin(k * PI)), V.mul(L, sin(t) * r))); }), K = Q > 1 ? [0, .2, .45, .7, 1] : [0, .5, 1];
  g.sheet(K.map(k => at(k, 0)), { loop: true, m, flip: true, sh: j => lerp(1.06, .88, j / (K.length - 1)), w: o.w }); if (Q && bordo) for (const [k0, k1] of [[-.01, .075], [.925, 1.01]]) g.sheet([at(k0, -.004), at(k0, .005), at(k1, .005), at(k1, -.004)], { loop: true, m: bordo, flip: true, sh: j => [.9, 1.2, 1, .7][j], w: o.w }); }
// calotta: ginocchiera, gomitiera
export function coppa(g, c, f, r, m, bordo, Q, w) { const D = V.norm(f), U = V.norm(V.cross([0, 1, 0], D)), W = V.cross(D, U), n = n4(Q, [5, 7, 12, 16]), at = (t, e) => Array.from({ length: n }, (_, i) => { const a = -i / n * 2 * PI, q = r + e; return V.add(c, V.add(V.mul(D, cos(t) * q * .82), V.add(V.mul(U, sin(t) * cos(a) * q), V.mul(W, sin(t) * sin(a) * q * 1.12)))); }); g.sheet([.02, .45, .9, 1.25].map(t => at(t, 0)), { loop: true, m, sh: j => [1.25, 1.1, .95, .85][j], w }); if (Q) g.sheet([at(1.16, .0), at(1.2, .006), at(1.42, .006), at(1.5, 0)], { loop: true, m: bordo, sh: j => [.9, 1.2, 1, .7][j], w }); }
