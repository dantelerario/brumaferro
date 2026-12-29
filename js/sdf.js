// Scultore: forme morbide fuse in un campo di distanza e trasformate in mesh
// con pesi per le ossa, colore dipinto, occlusione e luce sui bordi già cotti nei vertici.
import { V, clamp, lerp, noise3, sstep, hex } from './util.js';

const ELL = 0, CONE = 1, BOX = 2, TOR = 3, SKIRT = 4, TUBO = 5;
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
  // profilo: sezione ovale lungo una linea che sta nel piano di mezzo (y, z). Punti [x, y, z, mezza larghezza, raggio sopra o davanti, raggio sotto o dietro], uniti da una curva morbida in m tratti
  tubo(P, o = {}) { const n = P.length - 1, m = o.m || n * 4, L = []; for (let i = 0; i <= m; i++) { const t = i / m * n, k = Math.min(n - 1, t | 0), f = t - k, a = P[Math.max(0, k - 1)], b = P[k], c = P[k + 1], d = P[Math.min(n, k + 2)]; L.push(b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f))); }
    const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const q of L) { const r = Math.max(q[4], q[5]); [q[3], r, r].forEach((e, i) => { lo[i] = Math.min(lo[i], q[i] - e); hi[i] = Math.max(hi[i], q[i] + e); }); } return this._p(TUBO, { c: [0, 0, 0], L, e: 2, ...o }, lo, hi); }
  // aggiunge triangoli rigidi già pronti (armi, scudi, occhi)
  mesh(g, bone, o) { this.extra.push({ g, bone, ...o }); return this; }
  // guscio: superficie campionata a raggi da un centro, con maglie più fitte dove serve (le teste). o: c centro, nu x nv raggi, lat [alto, basso], paint(x,y,z,n,rgb)
  shell(o) { this.cur = { k: o.k ?? .02, prims: [], sh: o, cell: .006 }; this.parts.push(this.cur); return this; }
  // fregi, cinture, bordi: le forme sottili escono dalla griglia, che le sfumerebbe, e diventano solidi a spigolo vivo
  netto(quali, Q = 2) { const g = new Hard(this.mats); g.bones = []; for (const part of this.parts) { if (part.sh) continue; part.prims = part.prims.filter(p => { if (p.op || p.disp || p.cuts || p.t === SKIRT || !quali(p, part)) return true; const a = g.pos.length / 3; solido(g, p, Q); for (let i = a; i < g.pos.length / 3; i++) g.bones[i] = p.bone; return false; }); } if (g.pos.length) this.mesh(g, 0, { ao: 1 }); return this; }
}

// distanza da un profilo: il tratto più vicino nel piano di mezzo dà centro, raggi e verso
function tubo(p, x, y, z) { const L = p.L; let bd = 1e9, bi = 0, bt = 0; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], ey = b[1] - a[1], ez = b[2] - a[2]; let t = ((y - a[1]) * ey + (z - a[2]) * ez) / (ey * ey + ez * ez); t = t < 0 ? 0 : t > 1 ? 1 : t; const u = y - a[1] - ey * t, w = z - a[2] - ez * t, q = u * u + w * w; /* il più vicino e basta: togliendo il raggio, dove il tubo si assottiglia vinceva il tratto accanto e la pelle veniva a scaletta */ if (q < bd) { bd = q; bi = i; bt = t; } }
  const a = L[bi], b = L[bi + 1], g = k => a[k] + (b[k] - a[k]) * bt, ey = b[1] - a[1], ez = b[2] - a[2], l = Math.sqrt(ey * ey + ez * ez), ty = ey / l, tz = ez / l, dy = y - g(1), dz = z - g(2), rx = g(3), dn = dy * tz - dz * ty, dt = dy * ty + dz * tz, rn = dn > 0 ? g(4) : g(5), capo = (bi === 0 && bt === 0) || (bi === L.length - 2 && bt === 1), rt = capo ? Math.min(rx, rn) * (p.punta ?? .8) : rn;
  const X = Math.abs(x - g(0)) / rx, N = Math.abs(dn) / rn, T = Math.abs(dt) / rt, e = p.e, s = X ** e + N ** e + T ** e; if (s < 1e-9) return -Math.min(rx, rn); const k0 = s ** (1 / e), h = Math.sqrt((X ** (e - 1) / rx) ** 2 + (N ** (e - 1) / rn) ** 2 + (T ** (e - 1) / rt) ** 2) / k0 ** (e - 1); return (k0 - 1) / h; }
let CELL = .015; // passo della griglia in lavorazione: le stoffe non scendono mai sotto
export function ev(p, x, y, z) {
  let d; const c = p.c; if (p.t === TUBO) return tubo(p, x, y, z);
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

// campo di un gruppo di forme, senza griglia: per i gusci e per appoggiare i dettagli sulla pelle
export function campo(prims) { const L = prims.filter(p => p.op !== 2); return (x, y, z) => { let d = .3; for (const p of L) { const a = Math.max(p.lo[0] - x, x - p.hi[0], p.lo[1] - y, y - p.hi[1], p.lo[2] - z, z - p.hi[2]); if (p.op === 0) { if (a > .035 && a > d + .035) continue; // margine largo: la distanza degli ellissoidi è approssimata per difetto
     d = smin(d, ev(p, x, y, z), p.k); } else if (a < p.k + .035) d = -smin(-d, ev(p, x, y, z), p.k); } return d; }; }
function buildShell(part, S, out, rigW) {
  const o = part.sh, f = campo(part.prims), [cx, cy, cz] = o.c, nu = o.nu, nv = o.nv, [l0, l1] = o.lat, base = out.pos.length / 3, L = part.prims.filter(p => p.op !== 1), sol = L.filter(p => p.op === 0), W = new Float32Array(64), R0 = o.r || .24, fr = o.front ?? .55;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) {
    const s = i / nu * 2 - 1, th = Math.PI * s - fr * Math.sin(Math.PI * s), t = j / nv, ph = lerp(l0, l1, t + .05 * Math.sin(2 * Math.PI * t)), sp = Math.sin(ph), dx = sp * Math.sin(th), dy = Math.cos(ph), dz = sp * Math.cos(th);
    let r = R0; for (let k = 0; k < 26; k++) { const d = f(cx + dx * r, cy + dy * r, cz + dz * r); r -= d * .92; if (d < 2e-4 || r < .02) break; }
    const x = cx + dx * r, y = cy + dy * r, z = cz + dz * r, h = .0016; let gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h); const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    const ao = clamp(f(x + gx * .008, y + gy * .008, z + gz * .008) / .008) * .34 + clamp(f(x + gx * .024, y + gy * .024, z + gz * .024) / .024) * .36 + clamp(f(x + gx * .06, y + gy * .06, z + gz * .06) / .06) * .3;
    let mn = 9, top = sol[0], paint = null; const ds = []; for (const p of L) { const d = ev(p, x, y, z); if (p.op === 2) { if (d < 0) paint = p; continue; } ds.push(d); if (d < mn) { mn = d; top = p; } }
    const M = S.mats[(paint || top).mat], q = lerp(M.soft ? .62 : .42, 1.04, ao) * (1 + noise3(x * 60, y * 60, z * 60) * (M.nz ?? .06)), sh = clamp(1 - q) * .5, c = [M.c[0] * q * (1 - sh * .1), M.c[1] * q * (1 - sh * .22), M.c[2] * q * (1 + sh * .1)], n = [gx, gy, gz], e = o.paint?.(x, y, z, n, c, ao);
    out.pos.push(x, y, z); out.nor.push(gx, gy, gz); out.col.push(clamp(c[0]) * 255, clamp(c[1]) * 255, clamp(c[2]) * 255, (M.em || 0) * 255); out.mat.push(e?.l ?? (M.l | 0), (M.m || 0) * 255, (e?.r ?? M.r ?? .85) * 255, clamp(ao * .8 + .2) * 255);
    if (rigW) { W.fill(0); const kb = part.kb || .03; sol.forEach((p, k) => { const w = Math.exp(-Math.max(0, ds[k] - mn) / kb); if (w > .02) W[p.bone] += w; }); top4(W, out); }
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = (i + 1) % nu, a = base + j * nu + i, b = base + j * nu + k, c = base + (j + 1) * nu + k, d = base + (j + 1) * nu + i; out.idx.push(a, d, c, a, c, b); }
}

const FAR = 0.3, MG = 0.13;
function buildPart(part, S, out, rigW, lod) {
  const cell = part.cell * (part.head ? (lod <= 1.3 ? (lod < 1 ? lod : 1) : lod * 1.35) : Math.min(lod, (part.tetto || 9) / part.cell)), prims = part.prims; CELL = cell;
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
  const h = cell * (part.piano || .8), ds = [], W = new Float32Array(64);
  for (let i = 0; i < vs.length; i += 3) {
    const x = vs[i], y = vs[i + 1], z = vs[i + 2];
    let gx = smp(x + h, y, z) - smp(x - h, y, z), gy = smp(x, y + h, z) - smp(x, y - h, z), gz = smp(x, y, z + h) - smp(x, y, z - h); const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    let ao = 0; for (let s = 1; s <= 4; s++) { const e = .012 + .024 * s * (s * .5 + .5); ao += clamp(smp(x + gx * e, y + gy * e, z + gz * e) / e, 0, 1) * (s < 3 ? .28 : .22); }
    const e2 = part.piano ? cell * 2 : Math.max(cell * 1.6, .014), lap = (smp(x + e2, y, z) + smp(x - e2, y, z) + smp(x, y + e2, z) + smp(x, y - e2, z) + smp(x, y, z + e2) + smp(x, y, z - e2)) / e2; // convessità
    const L = bins.get(key(Math.floor(x / B), Math.floor(y / B), Math.floor(z / B))) || prims; ds.length = 0; let mn = 9, top = null, paint = null;
    for (const p of L) { if (p.op === 1) continue; const d = ev(p, x, y, z); if (p.op === 2) { if (d < .003) paint = p; continue; } ds.push(d, p); if (d < mn) { mn = d; top = p; } }
    // materiali: il più vicino vince, con una fusione stretta
    let r = 0, g = 0, b = 0, w = 0; const bw = cell * .5;
    for (let q = 0; q < ds.length; q += 2) { const e = Math.exp(-(ds[q] - mn) / bw); if (e < .02) continue; const m = S.mats[ds[q + 1].mat].c; r += m[0] * e; g += m[1] * e; b += m[2] * e; w += e; }
    r /= w; g /= w; b /= w; let M = S.mats[(top || prims[0]).mat];
    if (paint) { M = S.mats[paint.mat]; [r, g, b] = M.c; }
    if (part.pelo) [r, g, b] = part.pelo(x, y, z, [gx, gy, gz], [r, g, b], paint || top); // colore dipinto punto per punto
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
  for (const p of S.parts) if (p.prims.length && !(p.maxLod && lod > p.maxLod)) { p._a = out.pos.length / 3; if (p.sh) buildShell(p, S, out, rigW); else buildPart(p, S, out, rigW, lod * (p.lodk && lod > 1 ? p.lodk : 1)); p._end = out.pos.length / 3; }
  const G = S.parts.filter(p => p._r).map(p => p._r), oc = (x, y, z, e) => { let d = e; for (const { lo, hi, smp } of G) if (x > lo[0] && x < hi[0] && y > lo[1] && y < hi[1] && z > lo[2] && z < hi[2]) d = Math.min(d, smp(x, y, z)); return clamp(d / e); }, W = new Float32Array(64);
  for (const { g, bone, ao } of S.extra) { const b = out.pos.length / 3; const n = g.pos.length / 3;
    for (let i = 0; i < n; i++) { const x = g.pos[i * 3], y = g.pos[i * 3 + 1], z = g.pos[i * 3 + 2], u = g.nor[i * 3], v = g.nor[i * 3 + 1], w = g.nor[i * 3 + 2]; out.pos.push(x, y, z); out.nor.push(u, v, w); let k = 1; if (ao) k = .5 * oc(x + u * .012, y + v * .012, z + w * .012, .012) + .5 * oc(x + u * .045, y + v * .045, z + w * .045, .045); const q = .5 + .5 * k; out.col.push(g.col[i * 4] * q, g.col[i * 4 + 1] * q, g.col[i * 4 + 2] * q, g.col[i * 4 + 3]); out.mat.push(g.mat[i * 4], g.mat[i * 4 + 1], g.mat[i * 4 + 2], (.25 + .75 * k) * g.mat[i * 4 + 3]);
      if (rigW) { const bw = g.bw?.[i], bo = g.bones?.[i] ?? bone; if (bw && !Array.isArray(bw[0])) { const k2 = Math.round(clamp(bw[2]) * 255); out.si.push(bw[0], bw[1], 0, 0); out.sw.push(255 - k2, k2, 0, 0); } else if (bw || typeof bo !== 'number') { W.fill(0); for (const [bi, bv] of bw || rigW(bo, x, y, z)) W[bi] += bv; top4(W, out); } else { out.si.push(bo, 0, 0, 0); out.sw.push(255, 0, 0, 0); } } }
    for (const x of g.idx) out.idx.push(x + b); }
  { const n = out.pos.length / 3, hid = new Uint8Array(n), Ps = S.parts.filter(p => p._r || p.sh && p._end), lim = -.008 - .004 * lod; Ps.forEach(p => { for (let v = p._a; v < p._end; v++) { const x = out.pos[v * 3], y = out.pos[v * 3 + 1], z = out.pos[v * 3 + 2]; if (p === S.parts[0] && S.copri?.(x, y, z)) { hid[v] = 1; continue; } for (const q of Ps) { if (q === p || !q._r) continue; const { lo, hi, smp } = q._r; if (x > lo[0] && x < hi[0] && y > lo[1] && y < hi[1] && z > lo[2] && z < hi[2] && smp(x, y, z) < lim) { hid[v] = 1; break; } } } });
    const map = new Int32Array(n).fill(-1), idx = []; let c = 0; for (let i = 0; i < out.idx.length; i += 3) { const a = out.idx[i], b = out.idx[i + 1], d = out.idx[i + 2]; if (hid[a] && hid[b] && hid[d]) continue; for (const v of [a, b, d]) { if (map[v] < 0) map[v] = c++; idx.push(map[v]); } }
    const pk = (A, s) => { const o = new Array(c * s); for (let v = 0; v < n; v++) if (map[v] >= 0) for (let k = 0; k < s; k++) o[map[v] * s + k] = A[v * s + k]; return o; }; out.pos = pk(out.pos, 3); out.nor = pk(out.nor, 3); out.col = pk(out.col, 4); out.mat = pk(out.mat, 4); if (rigW) { out.si = pk(out.si, 4); out.sw = pk(out.sw, 4); } out.idx = idx; for (const p of S.parts) { delete p._r; } }
  const r = { pos: new Float32Array(out.pos), nor: new Int8Array(out.nor.map(x => Math.round(clamp(x, -1, 1) * 127))), col: new Uint8Array(out.col), mat: new Uint8Array(out.mat), idx: out.pos.length / 3 > 65535 ? new Uint32Array(out.idx) : new Uint16Array(out.idx) };
  if (rigW) { r.si = new Uint8Array(out.si); r.sw = new Uint8Array(out.sw); }
  return r;
}
export const mat = (c, l = 0, r = .85, m = 0, x = {}) => ({ c: typeof c === 'number' ? hex(c) : c, l, r, m, ...x });

// --- piccoli solidi a spigolo vivo, per lame, scudi, occhi ---
export class Hard {
  static q = 2; // 3 da vicinissimo, 2 vicino, 1 a mezza distanza, 0 lontano: scala i lati dei solidi
  static sg(n) { return Hard.q > 1 ? n : Math.max(Math.min(n, 4), Math.round(n * (Hard.q ? .6 : .4))); }
  constructor(mats) { this.mats = mats; this.pos = []; this.nor = []; this.col = []; this.mat = []; this.idx = []; }
  tri(a, b, c, m, sh = 1) { const n = V.norm(V.cross(V.sub(b, a), V.sub(c, a))); this._v(a, n, m, sh); this._v(b, n, m, sh); this._v(c, n, m, sh); const i = this.pos.length / 3; this.idx.push(i - 3, i - 2, i - 1); }
  quad(a, b, c, d, m, sh = 1) { this.tri(a, b, c, m, sh); this.tri(a, c, d, m, sh); }
  _v(p, n, m, sh) { const M = this.mats[m]; const s = typeof sh === 'function' ? sh(p) : sh; this.pos.push(...p); this.nor.push(...n); this.col.push(clamp(M.c[0] * s) * 255, clamp(M.c[1] * s) * 255, clamp(M.c[2] * s) * 255, (M.em || 0) * 255); this.mat.push(M.l | 0, (M.m || 0) * 255, (M.r ?? .85) * 255, 255); }
  // anelli di profilo: rings = [[centro, assiX, assiY, raggioX, raggioY]...]
  loft(rings, seg, m, cap = true, sh = 1, smooth = true) { seg = Hard.sg(seg);
    const R = rings.map(([c, u, w, a, b, pw]) => { const o = []; for (let i = 0; i < seg; i++) { const t = i / seg * Math.PI * 2; let s = Math.cos(t), e = Math.sin(t); if (pw) { s = Math.sign(s) * Math.abs(s) ** pw; e = Math.sign(e) * Math.abs(e) ** pw; } o.push(V.add(c, V.add(V.mul(u, s * a), V.mul(w, e * b)))); } return o; });
    if (smooth) { const base = this.pos.length / 3; R.forEach((ring, j) => ring.forEach((p, i) => { const A = ring[(i + 1) % seg], B = ring[(i + seg - 1) % seg], U = (R[j + 1] || ring)[i], D = (R[j - 1] || ring)[i]; let n = V.cross(V.sub(A, B), V.sub(U, D)); if (V.len(n) < 1e-9) n = V.sub(p, rings[j][0]); this._v(p, V.norm(n), m, sh); }));
      for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < seg; i++) { const a = base + j * seg + i, b = base + j * seg + (i + 1) % seg; this.idx.push(a, b, b + seg, a, b + seg, a + seg); } }
    else for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < seg; i++) { const k = (i + 1) % seg; this.quad(R[j][i], R[j][k], R[j + 1][k], R[j + 1][i], m, sh); }
    if (cap) { const a = R[0], b = R[R.length - 1], ca = rings[0][0], cb = rings[rings.length - 1][0]; for (let i = 0; i < seg; i++) { const k = (i + 1) % seg; this.tri(ca, a[k], a[i], m, sh); this.tri(cb, b[i], b[k], m, sh); } }
    return this;
  }
  rod(a, b, r1, r2, m, seg = 8, sh = 1) { const d = V.norm(V.sub(b, a)), u = V.norm(V.cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = V.cross(d, u); return this.loft([[a, u, w, r1, r1], [b, u, w, r2, r2]], seg, m, true, sh); }
  // occhio di creatura: iride che appena riluce, pupilla scura rivolta in avanti e in fuori
  occhio(c, r, sc = [1, 1, 1]) { const M = this.mats; if (!M.eyep) { M.eyep = { ...M.eye, c: M.eye.c.map(v => v * .06), em: 0 }; M.eyeb = { ...M.eye, c: M.eye.c.map(v => v * .42), em: 0 }; M.eye.em = Math.min(M.eye.em || 0, .3); } const f = V.norm([Math.abs(c[0]) < .008 ? 0 : Math.sign(c[0]) * .66, .1, .75]), u = V.norm(V.cross([0, 1, 0], f)), w = V.cross(f, u), n = Hard.sg(12), L = [0, .3, .33, .62, .7, 1.15, 1.7], at = a => Array.from({ length: n }, (_, i) => { const t = -i / n * 2 * Math.PI, d = V.add(V.mul(f, Math.cos(a)), V.add(V.mul(u, Math.sin(a) * Math.cos(t)), V.mul(w, Math.sin(a) * Math.sin(t)))); return V.add(c, [d[0] * r * sc[0], d[1] * r * sc[1], d[2] * r * sc[2]]); }); return this.sheet(L.map(at), { loop: true, m: j => j < 2 ? 'eyep' : j < 4 ? 'eye' : 'eyeb', sh: j => [1, 1, 1.25, .8, 1, 1, .7][j] }); }
  ball(c, r, m, seg = 10, sc = [1, 1, 1], colf) { if (m === 'eye' && !colf) return this.occhio(c, r, sc); seg = Hard.sg(seg); const n = Math.max(Hard.q ? 4 : 3, seg >> 1); const base = this.pos.length / 3;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= seg; i++) { const a = j / n * Math.PI, b = i / seg * Math.PI * 2, d = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; const k = this.col.length; this._v(V.add(c, [d[0] * r * sc[0], d[1] * r * sc[1], d[2] * r * sc[2]]), d, colf ? colf(d) : m, 1); }
    for (let j = 0; j < n; j++) for (let i = 0; i < seg; i++) { const a = base + j * (seg + 1) + i; this.idx.push(a, a + seg + 1, a + seg + 2, a, a + seg + 2, a + 1); } return this; }
  // foglio: griglia di punti P[riga][colonna]. loop chiude le righe; m materiale oppure (r, c) => materiale; sh (r, c, p) => chiaroscuro; w (p, r, c) => [[osso, peso], ...]; back spessore del rovescio
  sheet(P, { loop = false, m = 'cl', sh, w, back = 0, mb, flip = false } = {}) {
    const R = P.length, C = P[0].length, at = (j, i) => P[j][loop ? (i + C) % C : clamp(i, 0, C - 1)], dI = (j, i) => { for (const k of [j, j + 1, j - 1]) if (P[k]) { const e = V.sub(at(k, i + 1), at(k, i - 1)); if (V.len(e) > 1e-5) return e; } return [1, 0, 0]; }, N = P.map((r, j) => r.map((p, i) => { let n = V.cross(dI(j, i), V.sub(at(Math.min(R - 1, j + 1), i), at(Math.max(0, j - 1), i))); n = V.norm(n); return flip ? V.mul(n, -1) : n; }));
    for (const lato of back ? [0, 1] : [0]) { const map = new Map(), inv = flip !== !!lato, id = (j, i, k) => { i = loop ? (i + C) % C : i; const key = k + '|' + j + '|' + i; let v = map.get(key); if (v == null) { v = this.pos.length / 3; map.set(key, v); const n = N[j][i], p = lato ? V.sub(P[j][i], V.mul(n, back)) : P[j][i]; this._v(p, lato ? V.mul(n, -1) : n, k, (sh ? sh(j, i, p) : 1) * (lato ? .55 : 1)); if (w) (this.bw ||= [])[v] = w(P[j][i], j, i); } return v; };
      for (let j = 0; j < R - 1; j++) for (let i = 0; i < (loop ? C : C - 1); i++) { const k = typeof m === 'function' ? m(j, i) : m; if (!k) continue; const kk = lato && mb ? mb : k, a = id(j, i, kk), b = id(j, i + 1, kk), c = id(j + 1, i + 1, kk), d = id(j + 1, i, kk); if (inv) this.idx.push(a, c, b, a, d, c); else this.idx.push(a, b, c, a, c, d); } }
    return this;
  }
  // scatola smussata
  cbox(c, r, b, m, F = v => v, tp = 0) { b = Math.min(b, r[0] * .8, r[1] * .8, r[2] * .8); const q = [1, -1], K = (x, y, z, a) => { const w = 1 - tp * (y > 0 ? 1 : -1), e = r.map((v, i) => i === a ? v : v - b); return V.add(c, F([x * e[0] * w, y * e[1], z * e[2]])); };
    const f4 = (a, b2, c2, d) => { const n = V.cross(V.sub(b2, a), V.sub(c2, a)), o = V.sub(V.mul(V.add(V.add(a, b2), V.add(c2, d)), .25), c); V.dot(n, o) > 0 ? this.quad(a, b2, c2, d, m) : this.quad(d, c2, b2, a, m); }, f3 = (a, b2, c2) => { const n = V.cross(V.sub(b2, a), V.sub(c2, a)), o = V.sub(a, c); V.dot(n, o) > 0 ? this.tri(a, b2, c2, m) : this.tri(c2, b2, a, m); };
    for (const s of q) { f4(K(s, 1, 1, 0), K(s, 1, -1, 0), K(s, -1, -1, 0), K(s, -1, 1, 0)); f4(K(1, s, 1, 1), K(1, s, -1, 1), K(-1, s, -1, 1), K(-1, s, 1, 1)); f4(K(1, 1, s, 2), K(1, -1, s, 2), K(-1, -1, s, 2), K(-1, 1, s, 2)); }
    if (Hard.q) for (const s of q) for (const t of q) { f4(K(s, t, 1, 0), K(s, t, -1, 0), K(s, t, -1, 1), K(s, t, 1, 1)); f4(K(s, 1, t, 0), K(s, -1, t, 0), K(s, -1, t, 2), K(s, 1, t, 2)); f4(K(1, s, t, 1), K(-1, s, t, 1), K(-1, s, t, 2), K(1, s, t, 2)); for (const u of q) f3(K(s, t, u, 0), K(s, t, u, 1), K(s, t, u, 2)); }
    return this; }
  // trasforma tutto: base ortonormale (x,y,z) e origine
  xf(o, x, y, z, s = 1) { for (let i = 0; i < this.pos.length; i += 3) { const p = [this.pos[i] * s, this.pos[i + 1] * s, this.pos[i + 2] * s], n = [this.nor[i], this.nor[i + 1], this.nor[i + 2]]; for (let k = 0; k < 3; k++) { this.pos[i + k] = o[k] + x[k] * p[0] + y[k] * p[1] + z[k] * p[2]; this.nor[i + k] = x[k] * n[0] + y[k] * n[1] + z[k] * n[2]; } } return this; }
}

// una forma dello scultore come solido netto: anelli, scatole, tondini, sfere
function solido(g, p, Q) {
  const F = p.R ? v => { const R = p.R; return [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]]; } : v => v, m = p.mat;
  if (p.t === TOR) { const [rx, rz, w] = p.r, h = Math.max(p.h || w, w * .7), n = Math.max(6, Math.round([12, 18, 30, 40][Q] * clamp(Math.max(rx, rz) / .13, .5, 1.3))), row = (o, y) => Array.from({ length: n }, (_, i) => { const a = -i / n * Math.PI * 2; return V.add(p.c, F([Math.cos(a) * (rx + o), y, Math.sin(a) * (rz + o)])); }), pr = Q > 1 ? [[-w * .7, h], [w * .62, h], [w, h * .62], [w, -h * .62], [w * .62, -h], [-w * .7, -h]] : [[-w * .5, h], [w, h * .7], [w, -h * .7], [-w * .5, -h]]; for (let j = 0; j < pr.length - 1; j++) g.sheet([row(...pr[j]), row(...pr[j + 1])], { loop: true, m, flip: true, sh: Q > 1 ? () => [1.12, 1.22, 1, .86, .72][j] : null }); }
  else if (p.t === BOX) g.cbox(p.c, p.r, Math.min(p.rd, .007), m, F, p.taper || 0);
  else if (p.t === CONE) { const a = p.c, b = p.b, d = V.norm(V.sub(b, a)), fl = p.fl, u = fl ? V.norm(V.sub(fl[0], V.mul(d, V.dot(fl[0], d)))) : V.norm(V.cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), w = V.cross(d, u), k = fl ? fl[1] : 1, e = Math.min(p.r1, p.r2) * .5; g.loft([[V.sub(a, V.mul(d, e)), u, w, p.r1 * .6 * k, p.r1 * .6], [a, u, w, p.r1 * k, p.r1], [b, u, w, p.r2 * k, p.r2], [V.add(b, V.mul(d, e)), u, w, p.r2 * .6 * k, p.r2 * .6]], p.r1 > .012 ? 8 : 6, m); }
  else { const r = p.r, a = g.pos.length / 3; g.ball([0, 0, 0], 1, m, Math.max(...r) > .025 ? 12 : 8); for (let i = a; i < g.pos.length / 3; i++) { const q = [0, 1, 2].map(k => g.pos[i * 3 + k]), v = V.add(p.c, F([q[0] * r[0], q[1] * r[1], q[2] * r[2]])), n = V.norm(F([q[0] / r[0], q[1] / r[1], q[2] / r[2]])); for (let k = 0; k < 3; k++) { g.pos[i * 3 + k] = v[k]; g.nor[i * 3 + k] = n[k]; } } }
}
