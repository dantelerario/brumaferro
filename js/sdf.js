// Scultore: forme morbide fuse in un campo di distanza e trasformate in mesh
// con pesi per le ossa, colore dipinto, occlusione e luce sui bordi già cotti nei vertici.
import { V, clamp, lerp, noise3, sstep, hex } from './util.js';

const ELL = 0, CONE = 1, BOX = 2, TOR = 3, SKIRT = 4;
const rotM = (x = 0, y = 0, z = 0) => { // Euler XYZ -> matrice locale->mondo (righe)
  const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
  return [c * e, -c * f, d, a * f + b * d * e, a * e - b * d * f, -b * c, b * f - a * d * e, b * e + a * d * f, a * c];
};

export class Sculpt {
  constructor(mats) { this.parts = []; this.mats = mats; this.cur = null; this.extra = []; }
  part(cell, k = 0.03) { this.cur = { cell, k, prims: [] }; this.parts.push(this.cur); return this; }
  _p(t, o, lo, hi) {
    const p = Object.assign({ t, k: this.cur.k, op: 0, mat: 0, bone: 0, disp: 0, da: 0, df: 1, cuts: null, R: null }, o);
    if (o.rot) p.R = rotM(...o.rot);
    const e = p.k + (p.disp ? Math.abs(p.da) : 0);
    p.lo = [lo[0] - e, lo[1] - e, lo[2] - e]; p.hi = [hi[0] + e, hi[1] + e, hi[2] + e];
    this.cur.prims.push(p); return this;
  }
  ell(c, r, o = {}) { const m = o.rot ? Math.max(...r) : 0, q = o.rot ? [m, m, m] : r; return this._p(ELL, { c, r, ...o }, V.sub(c, q), V.add(c, q)); }
  cone(a, b, r1, r2, o = {}) { const m = Math.max(r1, r2) * Math.max(1, o.fl ? o.fl[1] : 1);
    return this._p(CONE, { c: a, b, r1, r2, ...o }, a.map((v, i) => Math.min(v, b[i]) - m), a.map((v, i) => Math.max(v, b[i]) + m)); }
  box(c, r, rd, o = {}) { const m = o.rot ? Math.hypot(...r) : 0, q = o.rot ? [m, m, m] : r; return this._p(BOX, { c, r, rd, ...o }, V.sub(c, q), V.add(c, q)); }
  tor(c, rx, rz, w, o = {}) { const m = Math.max(rx, rz) + w; const q = o.rot ? [m, m, m] : [rx + w, w, rz + w]; return this._p(TOR, { c, r: [rx, rz, w], h: o.h || w, ...o }, V.sub(c, [q[0], q[1] + (o.h || 0), q[2]]), V.add(c, [q[0], q[1] + (o.h || 0), q[2]])); }
  // gonna / veste: da y0 (alto) a y1 (basso), raggi ellittici, pieghe
  skirt(c, y0, y1, a, b, o = {}) { const mx = Math.max(a[0], b[0]), mz = Math.max(a[1], b[1]); return this._p(SKIRT, { c, y0, y1, ra: a, rb: b, ...o, disp: o.disp || 0 }, [c[0] - mx - 0.05, y1, c[2] - mz - 0.05 - Math.abs(o.sz || 0)], [c[0] + mx + 0.05, y0, c[2] + mz + 0.05 + Math.abs(o.sz || 0)]); }
  // aggiunge triangoli rigidi già pronti (armi, scudi, occhi)
  mesh(g, bone) { this.extra.push({ g, bone }); return this; }
}

let CELL = .015; // passo della griglia in lavorazione: le stoffe non scendono mai sotto
function ev(p, x, y, z) {
  let d; const c = p.c;
  let X = x - c[0], Y = y - c[1], Z = z - c[2];
  if (p.t === CONE) {
    const bx = p.b[0] - c[0], by = p.b[1] - c[1], bz = p.b[2] - c[2], bb = bx * bx + by * by + bz * bz;
    let t = (X * bx + Y * by + Z * bz) / bb; t = t < 0 ? 0 : t > 1 ? 1 : t;
    let qx = X - bx * t, qy = Y - by * t, qz = Z - bz * t;
    if (p.fl) { const f = p.fl[0], s = p.fl[1], dt = qx * f[0] + qy * f[1] + qz * f[2], m = dt / s - dt; qx += f[0] * m; qy += f[1] * m; qz += f[2] * m; d = (Math.sqrt(qx * qx + qy * qy + qz * qz) - (p.r1 + (p.r2 - p.r1) * t)) * (s < 1 ? s : 1); }
    else d = Math.sqrt(qx * qx + qy * qy + qz * qz) - (p.r1 + (p.r2 - p.r1) * t);
  } else {
    if (p.R) { const R = p.R, a = X, b = Y, e = Z; X = R[0] * a + R[3] * b + R[6] * e; Y = R[1] * a + R[4] * b + R[7] * e; Z = R[2] * a + R[5] * b + R[8] * e; }
    if (p.t === ELL) {
      const r = p.r, a = X / r[0], b = Y / r[1], e = Z / r[2], k0 = Math.sqrt(a * a + b * b + e * e);
      const a2 = a / r[0], b2 = b / r[1], e2 = e / r[2], k1 = Math.sqrt(a2 * a2 + b2 * b2 + e2 * e2);
      d = k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1;
      if (p.shell) d = Math.abs(d + p.shell) - p.shell;
    } else if (p.t === BOX) {
      const r = p.r, w = p.rd, tp = p.taper ? 1 - p.taper * (Y / r[1]) : 1;
      const a = Math.abs(X) - r[0] * tp + w, b = Math.abs(Y) - r[1] + w, e = Math.abs(Z) - r[2] * (p.taperz ? tp : 1) + w;
      const a1 = a > 0 ? a : 0, b1 = b > 0 ? b : 0, e1 = e > 0 ? e : 0, m = Math.max(a, b, e);
      d = Math.sqrt(a1 * a1 + b1 * b1 + e1 * e1) + (m < 0 ? m : 0) - w;
    } else if (p.t === TOR) {
      const r = p.r, l = Math.sqrt(X * X / (r[0] * r[0]) + Z * Z / (r[1] * r[1])) || 1e-6, q = Math.sqrt(X * X + Z * Z) * (1 - 1 / l);
      if (p.h > r[2]) { const yy = Math.abs(Y) - p.h + r[2] * .6, qq = Math.abs(q) - r[2] * .4; const a1 = qq > 0 ? qq : 0, b1 = yy > 0 ? yy : 0; d = Math.sqrt(a1 * a1 + b1 * b1) + Math.min(Math.max(qq, yy), 0) - r[2] * .6; }
      else d = Math.sqrt(q * q + Y * Y) - r[2];
    } else { // SKIRT
      let t = (p.y0 - y) / (p.y0 - p.y1); const tc = t < 0 ? 0 : t > 1 ? 1 : t, e = p.pw ? Math.pow(tc, p.pw) : tc;
      const cz = (p.sz || 0) * tc; Z -= cz;
      let rx = p.ra[0] + (p.rb[0] - p.ra[0]) * e, rz = p.ra[1] + (p.rb[1] - p.ra[1]) * e;
      if (p.folds) { const an = Math.atan2(Z, X), f = 1 + p.fa * tc * Math.sin(an * p.folds + Math.sin(y * 5) * .5); rx *= f; rz *= f; }
      const l = Math.sqrt(X * X / (rx * rx) + Z * Z / (rz * rz)) || 1e-6;
      d = Math.sqrt(X * X + Z * Z) * (1 - 1 / l); if (X * X + Z * Z < 1e-6) d = -Math.min(rx, rz);
      if (p.wall) { const w = Math.max(p.wall, CELL * .78); d = Math.abs(d + w) - w; }
      const ym = Math.max(y - p.y0, (p.y1 + (p.jag ? p.jag * (0.5 + 0.5 * Math.sin(Math.atan2(Z, X) * 11)) : 0)) - y);
      d = Math.max(d, ym);
    }
  }
  if (p.disp) { const f = p.df;
    if (p.disp === 1) d += p.da * noise3(x * f, y * f, z * f); // granuloso
    else if (p.disp === 2) d += p.da * (noise3(x * f, y * f * .28, z * f) + .4 * Math.sin(y * 38 + noise3(x * 9, y * 3, z * 9) * 4)); // pelo a ciocche
    else if (p.disp === 3) d += p.da * Math.sin((y + p.dp) * f); // piastre orizzontali
    else if (p.disp === 4) d += p.da * Math.abs(noise3(x * f, y * f, z * f)); // corteccia / roccia
  }
  if (p.cuts) for (const q of p.cuts) { const e = (x - q[0]) * q[3] + (y - q[1]) * q[4] + (z - q[2]) * q[5]; if (e > d) d = e; }
  return d;
}
const smin = (a, b, k) => { if (k < 1e-5) return a < b ? a : b; const h = k - Math.abs(a - b); return h > 0 ? (a < b ? a : b) - h * h * .25 / k : a < b ? a : b; };

const FAR = 0.3, MG = 0.13;
function buildPart(part, S, out, rigW, lod) {
  const cell = part.cell * (part.head ? (lod <= 1.3 ? (lod < 1 ? lod : 1) : lod * 1.35) : lod), prims = part.prims; CELL = cell;
  let lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const p of prims) if (p.op === 0) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p.lo[i]); hi[i] = Math.max(hi[i], p.hi[i]); }
  lo = lo.map(v => v - cell * 2.5); const n = hi.map((v, i) => Math.ceil((v + cell * 2.5 - lo[i]) / cell) + 1), [nx, ny, nz] = n, nxy = nx * ny;
  const F = new Float32Array(nx * ny * nz).fill(FAR);
  for (const p of prims) {
    if (p.op === 2) continue;
    const m = p.op === 0 ? MG : p.k + cell, a = [], b = [];
    for (let i = 0; i < 3; i++) { a[i] = Math.max(0, Math.floor((p.lo[i] - m - lo[i]) / cell)); b[i] = Math.min(n[i] - 1, Math.ceil((p.hi[i] + m - lo[i]) / cell)); }
    for (let k = a[2]; k <= b[2]; k++) { const z = lo[2] + k * cell; for (let j = a[1]; j <= b[1]; j++) { const y = lo[1] + j * cell; let q = nxy * k + nx * j + a[0]; for (let i = a[0]; i <= b[0]; i++, q++) {
      const d = ev(p, lo[0] + i * cell, y, z);
      if (p.op === 0) { if (d < FAR) F[q] = smin(F[q], d, p.k); } else { const e = -smin(-F[q], d, p.k); F[q] = e; }
    } } }
  }
  const smp = (x, y, z) => { let i = (x - lo[0]) / cell, j = (y - lo[1]) / cell, k = (z - lo[2]) / cell; i = clamp(i, 0, nx - 1.001); j = clamp(j, 0, ny - 1.001); k = clamp(k, 0, nz - 1.001);
    const a = i | 0, b = j | 0, c = k | 0, q = a + nx * b + nxy * c; i -= a; j -= b; k -= c;
    const p = F[q] + (F[q + 1] - F[q]) * i, r = F[q + nx] + (F[q + nx + 1] - F[q + nx]) * i, s = F[q + nxy] + (F[q + nxy + 1] - F[q + nxy]) * i, t = F[q + nxy + nx] + (F[q + nxy + nx + 1] - F[q + nxy + nx]) * i;
    const u = p + (r - p) * j, v = s + (t - s) * j; return u + (v - u) * k; };
  // surface nets
  const id = new Int32Array(nx * ny * nz).fill(-1), base = out.pos.length / 3, vs = [];
  const E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) { let q = nxy * k + nx * j; for (let i = 0; i < nx - 1; i++, q++) {
    v[0] = F[q]; v[1] = F[q + 1]; v[2] = F[q + nx]; v[3] = F[q + nx + 1]; v[4] = F[q + nxy]; v[5] = F[q + nxy + 1]; v[6] = F[q + nxy + nx]; v[7] = F[q + nxy + nx + 1];
    let m = 0; for (let e = 0; e < 8; e++) if (v[e] < 0) m |= 1 << e;
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, c = 0;
    for (let e = 0; e < 24; e += 2) { const a = E[e], b = E[e + 1], s = v[a], t = v[b]; if ((s < 0) === (t < 0)) continue; const f = s / (s - t); c++;
      x += (a & 1) + ((b & 1) - (a & 1)) * f; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * f; z += (a >> 2) + ((b >> 2) - (a >> 2)) * f; }
    id[q] = base + vs.length / 3; vs.push(lo[0] + (i + x / c) * cell, lo[1] + (j + y / c) * cell, lo[2] + (k + z / c) * cell);
  } }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = i + nx * j + nxy * k, s = F[q] < 0;
    if (s !== F[q + 1] < 0) quad(id[q - nx - nxy], id[q - nxy], id[q], id[q - nx], s);
    if (s !== F[q + nx] < 0) quad(id[q - 1 - nxy], id[q - 1], id[q], id[q - nxy], s);
    if (s !== F[q + nxy] < 0) quad(id[q - 1 - nx], id[q - nx], id[q], id[q - 1], s); }
  function quad(a, b, c, d, s) { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (s) out.idx.push(a, b, c, a, c, d); else out.idx.push(a, c, b, a, d, c); }
  part._r = { a: base, lo, hi: [lo[0] + (nx - 1) * cell, lo[1] + (ny - 1) * cell, lo[2] + (nz - 1) * cell], smp };
  // attributi per vertice
  const B = 0.12, bins = new Map(), key = (a, b, c) => (a + 50) * 1e6 + (b + 50) * 1e3 + c + 50;
  prims.forEach((p, i) => { if (p.op === 1) return; for (let a = Math.floor((p.lo[0] - .03) / B); a <= Math.floor((p.hi[0] + .03) / B); a++) for (let b = Math.floor((p.lo[1] - .03) / B); b <= Math.floor((p.hi[1] + .03) / B); b++) for (let c = Math.floor((p.lo[2] - .03) / B); c <= Math.floor((p.hi[2] + .03) / B); c++) { const K = key(a, b, c); (bins.get(K) || bins.set(K, []).get(K)).push(p); } });
  const h = cell * .8, ds = [], W = new Float32Array(32);
  for (let i = 0; i < vs.length; i += 3) {
    const x = vs[i], y = vs[i + 1], z = vs[i + 2];
    let gx = smp(x + h, y, z) - smp(x - h, y, z), gy = smp(x, y + h, z) - smp(x, y - h, z), gz = smp(x, y, z + h) - smp(x, y, z - h); const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    let ao = 0; for (let s = 1; s <= 4; s++) { const e = .012 + .024 * s * (s * .5 + .5); ao += clamp(smp(x + gx * e, y + gy * e, z + gz * e) / e, 0, 1) * (s < 3 ? .28 : .22); }
    const e2 = Math.max(cell * 1.6, .014), lap = (smp(x + e2, y, z) + smp(x - e2, y, z) + smp(x, y + e2, z) + smp(x, y - e2, z) + smp(x, y, z + e2) + smp(x, y, z - e2)) / e2; // convessità
    const L = bins.get(key(Math.floor(x / B), Math.floor(y / B), Math.floor(z / B))) || prims; ds.length = 0; let mn = 9, top = null, paint = null;
    for (const p of L) { if (p.op === 1) continue; const d = ev(p, x, y, z); if (p.op === 2) { if (d < .003) paint = p; continue; } ds.push(d, p); if (d < mn) { mn = d; top = p; } }
    // materiali: il più vicino vince, con una fusione stretta
    let r = 0, g = 0, b = 0, w = 0; const bw = cell * .5;
    for (let q = 0; q < ds.length; q += 2) { const e = Math.exp(-(ds[q] - mn) / bw); if (e < .02) continue; const m = S.mats[ds[q + 1].mat].c; r += m[0] * e; g += m[1] * e; b += m[2] * e; w += e; }
    r /= w; g /= w; b /= w; let M = S.mats[(top || prims[0]).mat];
    if (paint) { M = S.mats[paint.mat]; [r, g, b] = M.c; }
    const curv = clamp((lap - 1.2) * .22, -1, 1), nn = noise3(x * 9, y * 9, z * 9) * .5 + noise3(x * 23, y * 23, z * 23) * .3;
    let l = lerp(M.soft ? .56 : .36, 1.06, Math.pow(clamp(ao * 1.05), 1.25)) * (1 + nn * (M.nz ?? .13)) * (1 + (curv > 0 ? curv * (M.edge ?? .42) : curv * (M.soft ? .1 : .3))) * (M.flat ? 1 : lerp(.8, 1.08, sstep(0, 1.8, y)) * lerp(.9, 1.06, gy * .5 + .5));
    const sh = clamp(1 - l) * .5; r = r * l * (1 - sh * .12); g = g * l * (1 - sh * .2); b = b * l * (1 + sh * .18);
    out.pos.push(x, y, z); out.nor.push(gx, gy, gz); out.col.push(clamp(r) * 255, clamp(g) * 255, clamp(b) * 255, (M.em || 0) * 255);
    out.mat.push(M.l | 0, (M.m || 0) * 255, (M.r ?? .85) * 255, clamp(ao) * 255);
    // pesi ossa
    if (rigW) { W.fill(0); const kb = part.kb || .035; for (let q = 0; q < ds.length; q += 2) { const e = Math.exp(-Math.max(0, ds[q] - mn) / kb); if (e < .02) continue; const p = ds[q + 1]; if (typeof p.bone === 'number') W[p.bone] += e; else for (const [bi, bv] of rigW(p.bone, x, y, z)) W[bi] += e * bv; }
      top4(W, out); }
  }
}
function top4(W, out) { const I = [0, 0, 0, 0], Q = [0, 0, 0, 0]; for (let i = 0; i < W.length; i++) { const w = W[i]; if (w <= Q[3]) continue; let j = 3; while (j > 0 && w > Q[j - 1]) { Q[j] = Q[j - 1]; I[j] = I[j - 1]; j--; } Q[j] = w; I[j] = i; } const s = Q[0] + Q[1] + Q[2] + Q[3] || 1; let rest = 255; for (let i = 3; i > 0; i--) { const q = Math.round(Q[i] / s * 255); Q[i] = q; rest -= q; } Q[0] = rest; out.si.push(...I); out.sw.push(...Q); }

// Trasforma la scultura in array pronti per la GPU. lod 1 = dettaglio pieno.
export function bake(S, rigW, lod = 1) {
  const out = { pos: [], nor: [], col: [], mat: [], si: [], sw: [], idx: [] };
  for (const p of S.parts) if (p.prims.length && !(p.maxLod && lod > p.maxLod)) { buildPart(p, S, out, rigW, lod * (p.lodk && lod > 1 ? p.lodk : 1)); p._end = out.pos.length / 3; }
  for (const { g, bone } of S.extra) { const b = out.pos.length / 3; const n = g.pos.length / 3;
    for (const x of g.pos) out.pos.push(x); for (const x of g.nor) out.nor.push(x); for (const x of g.col) out.col.push(x); for (const x of g.mat) out.mat.push(x);
    if (rigW) for (let i = 0; i < n; i++) { const w = g.bw?.[i]; if (w) { const k = Math.round(clamp(w[2]) * 255); out.si.push(w[0], w[1], 0, 0); out.sw.push(255 - k, k, 0, 0); } else { out.si.push(bone, 0, 0, 0); out.sw.push(255, 0, 0, 0); } }
    for (const x of g.idx) out.idx.push(x + b); }
  { const n = out.pos.length / 3, hid = new Uint8Array(n), Ps = S.parts.filter(p => p._r), lim = -.008 - .004 * lod; Ps.forEach((p, i) => { const e = i + 1 < Ps.length ? Ps[i + 1]._r.a : p._end; for (let v = p._r.a; v < e; v++) { const x = out.pos[v * 3], y = out.pos[v * 3 + 1], z = out.pos[v * 3 + 2]; for (const q of Ps) { if (q === p) continue; const { lo, hi, smp } = q._r; if (x > lo[0] && x < hi[0] && y > lo[1] && y < hi[1] && z > lo[2] && z < hi[2] && smp(x, y, z) < lim) { hid[v] = 1; break; } } } });
    const map = new Int32Array(n).fill(-1), idx = []; let c = 0; for (let i = 0; i < out.idx.length; i += 3) { const a = out.idx[i], b = out.idx[i + 1], d = out.idx[i + 2]; if (hid[a] && hid[b] && hid[d]) continue; for (const v of [a, b, d]) { if (map[v] < 0) map[v] = c++; idx.push(map[v]); } }
    const pk = (A, s) => { const o = new Array(c * s); for (let v = 0; v < n; v++) if (map[v] >= 0) for (let k = 0; k < s; k++) o[map[v] * s + k] = A[v * s + k]; return o; }; out.pos = pk(out.pos, 3); out.nor = pk(out.nor, 3); out.col = pk(out.col, 4); out.mat = pk(out.mat, 4); if (rigW) { out.si = pk(out.si, 4); out.sw = pk(out.sw, 4); } out.idx = idx; for (const p of S.parts) { delete p._r; } }
  const r = { pos: new Float32Array(out.pos), nor: new Int8Array(out.nor.map(x => Math.round(clamp(x, -1, 1) * 127))), col: new Uint8Array(out.col), mat: new Uint8Array(out.mat), idx: out.pos.length / 3 > 65535 ? new Uint32Array(out.idx) : new Uint16Array(out.idx) };
  if (rigW) { r.si = new Uint8Array(out.si); r.sw = new Uint8Array(out.sw); }
  return r;
}
export const mat = (c, l = 0, r = .85, m = 0, x = {}) => ({ c: typeof c === 'number' ? hex(c) : c, l, r, m, ...x });

// --- piccoli solidi a spigolo vivo, per lame, scudi, occhi ---
export class Hard {
  constructor(mats) { this.mats = mats; this.pos = []; this.nor = []; this.col = []; this.mat = []; this.idx = []; }
  tri(a, b, c, m, sh = 1) { const n = V.norm(V.cross(V.sub(b, a), V.sub(c, a))); this._v(a, n, m, sh); this._v(b, n, m, sh); this._v(c, n, m, sh); const i = this.pos.length / 3; this.idx.push(i - 3, i - 2, i - 1); }
  quad(a, b, c, d, m, sh = 1) { this.tri(a, b, c, m, sh); this.tri(a, c, d, m, sh); }
  _v(p, n, m, sh) { const M = this.mats[m]; const s = typeof sh === 'function' ? sh(p) : sh; this.pos.push(...p); this.nor.push(...n); this.col.push(clamp(M.c[0] * s) * 255, clamp(M.c[1] * s) * 255, clamp(M.c[2] * s) * 255, (M.em || 0) * 255); this.mat.push(M.l | 0, (M.m || 0) * 255, (M.r ?? .85) * 255, 255); }
  // anelli di profilo: rings = [[centro, assiX, assiY, raggioX, raggioY]...]
  loft(rings, seg, m, cap = true, sh = 1, smooth = true) {
    const R = rings.map(([c, u, w, a, b, pw]) => { const o = []; for (let i = 0; i < seg; i++) { const t = i / seg * Math.PI * 2; let s = Math.cos(t), e = Math.sin(t); if (pw) { s = Math.sign(s) * Math.abs(s) ** pw; e = Math.sign(e) * Math.abs(e) ** pw; } o.push(V.add(c, V.add(V.mul(u, s * a), V.mul(w, e * b)))); } return o; });
    if (smooth) { const base = this.pos.length / 3; R.forEach((ring, j) => ring.forEach((p, i) => { const A = ring[(i + 1) % seg], B = ring[(i + seg - 1) % seg], U = (R[j + 1] || ring)[i], D = (R[j - 1] || ring)[i]; let n = V.cross(V.sub(A, B), V.sub(U, D)); if (V.len(n) < 1e-9) n = V.sub(p, rings[j][0]); this._v(p, V.norm(n), m, sh); }));
      for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < seg; i++) { const a = base + j * seg + i, b = base + j * seg + (i + 1) % seg; this.idx.push(a, b, b + seg, a, b + seg, a + seg); } }
    else for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < seg; i++) { const k = (i + 1) % seg; this.quad(R[j][i], R[j][k], R[j + 1][k], R[j + 1][i], m, sh); }
    if (cap) { const a = R[0], b = R[R.length - 1], ca = rings[0][0], cb = rings[rings.length - 1][0]; for (let i = 0; i < seg; i++) { const k = (i + 1) % seg; this.tri(ca, a[k], a[i], m, sh); this.tri(cb, b[i], b[k], m, sh); } }
    return this;
  }
  rod(a, b, r1, r2, m, seg = 8, sh = 1) { const d = V.norm(V.sub(b, a)), u = V.norm(V.cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = V.cross(d, u); return this.loft([[a, u, w, r1, r1], [b, u, w, r2, r2]], seg, m, true, sh); }
  ball(c, r, m, seg = 10, sc = [1, 1, 1], colf) { const rs = [], n = Math.max(4, seg >> 1); const base = this.pos.length / 3;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= seg; i++) { const a = j / n * Math.PI, b = i / seg * Math.PI * 2, d = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; const k = this.col.length; this._v(V.add(c, [d[0] * r * sc[0], d[1] * r * sc[1], d[2] * r * sc[2]]), d, colf ? colf(d) : m, 1); }
    for (let j = 0; j < n; j++) for (let i = 0; i < seg; i++) { const a = base + j * (seg + 1) + i; this.idx.push(a, a + seg + 1, a + seg + 2, a, a + seg + 2, a + 1); } return this; }
  // trasforma tutto: base ortonormale (x,y,z) e origine
  xf(o, x, y, z, s = 1) { for (let i = 0; i < this.pos.length; i += 3) { const p = [this.pos[i] * s, this.pos[i + 1] * s, this.pos[i + 2] * s], n = [this.nor[i], this.nor[i + 1], this.nor[i + 2]]; for (let k = 0; k < 3; k++) { this.pos[i + k] = o[k] + x[k] * p[0] + y[k] * p[1] + z[k] * p[2]; this.nor[i + k] = x[k] * n[0] + y[k] * n[1] + z[k] * n[2]; } } return this; }
}
