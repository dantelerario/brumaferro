// Scheletri e animazioni procedurali: ogni posa è un insieme di bersagli per mani, piedi e busto,
// risolti con cinematica inversa. Matrici in spazio modello, senza gerarchie di oggetti.
import * as THREE from 'three';
import { bonePositions, joints, PARENT, B, RACES } from './char.js';
import { V, clamp, lerp, sstep, damp } from './util.js';

// indici della posa
const K = { hx: 0, hy: 1, hz: 2, hp: 3, hw: 4, hr: 5, sp: 6, sw: 7, sr: 8, np: 9, nw: 10, nr: 11, R: 12, Rd: 15, L: 18, Ld: 21, F: 24, Fp: 27, G: 28, Gp: 31, er: 32, el: 33, th: 34, ul: 35, ur: 36 }, N = 37;
const VEC = { R: 1, Rd: 1, L: 1, Ld: 1, F: 1, G: 1 };
const UPPER = new Float32Array(N).fill(1); for (const k of [0, 1, 2, 3, 4, 5, 24, 25, 26, 27, 28, 29, 30, 31]) UPPER[k] = 0;
const set = (p, o) => { for (const k in o) { const i = K[k]; if (VEC[k]) { p[i] = o[k][0]; p[i + 1] = o[k][1]; p[i + 2] = o[k][2]; } else p[i] = o[k]; } return p; };
const mk = o => set(new Float32Array(N), o);

// posizioni di guardia: calm = a riposo, war = in combattimento, run = corsa. (fuori, su, avanti) dalla spalla
export const STANCE = {
  free: { calm: { R: [.1, -.5, .05], Rd: [0, 0, 1], L: [.1, -.5, .05], Ld: [0, 0, 1] }, war: { R: [.06, -.2, .32], Rd: [-.3, .4, .8], L: [.06, -.22, .3], Ld: [-.3, .4, .8], sw: -.1 } },
  shield: { calm: { R: [.13, -.5, .06], Rd: [.05, -.35, .9], L: [.13, -.44, .1], Ld: [.0, .35, .94] }, war: { R: [.15, -.24, .22], Rd: [-.25, .75, .45], L: [-.03, -.2, .36], Ld: [.05, 1, .05], sw: -.32, hw: -.2, ul: .1 } },
  dual: { calm: { R: [.14, -.49, .05], Rd: [.15, -.3, .9], L: [.14, -.49, .05], Ld: [.15, -.3, .9] }, war: { R: [.14, -.2, .24], Rd: [-.3, .7, .6], L: [.1, -.24, .34], Ld: [-.35, .55, .7], sw: -.15 } },
  two: { calm: { R: [.02, -.42, .2], Rd: [.45, .85, -.2], th: -.24 }, war: { R: [-.02, -.3, .28], Rd: [.12, .86, .45], th: -.24, sw: -.3, hw: -.2 } },
  staff: { calm: { R: [.16, -.24, .26], Rd: [0, 1, .02], L: [.1, -.5, .05], Ld: [0, 0, 1] }, war: { R: [.18, -.18, .3], Rd: [.05, 1, .12], L: [.08, -.12, .38], Ld: [-.5, .3, .6], sw: -.15 } },
  bow: { calm: { R: [.1, -.5, .05], Rd: [0, 0, 1], L: [.12, -.46, .1], Ld: [.05, .4, .9] }, war: { R: [.0, -.26, .26], Rd: [0, .2, 1], L: [.05, -.2, .42], Ld: [.25, .95, .1], sw: -.45, hw: -.3, nw: .4 } },
  spear: { calm: { R: [.16, -.24, .2], Rd: [0, 1, .03], L: [.13, -.44, .1], Ld: [.0, .35, .94] }, war: { R: [.12, -.18, .12], Rd: [-.08, .12, 1], L: [-.03, -.2, .36], Ld: [.05, 1, .05], sw: -.35, hw: -.2, ul: .1 } },
};
const BASE = mk({ F: [0, 0, 0], G: [0, 0, 0] }); for (const s in STANCE) for (const m in STANCE[s]) STANCE[s][m] = mk({ ...STANCE.free.calm && {}, R: [.1, -.5, .05], Rd: [0, 0, 1], L: [.1, -.5, .05], Ld: [0, 0, 1], ...STANCE[s][m] });

// clip: [tempo, chiavi]; full = coinvolge anche le gambe
const C = (keys, o = {}) => ({ keys, ...o });
export const CLIPS = {
  slash: C([[0, {}], [.3, { sw: -.75, sp: -.05, R: [.3, .22, -.12], Rd: [.35, .75, -.55], ur: .3 }], [.48, { sw: .25, sp: .2, R: [-.12, .02, .5], Rd: [-.25, .25, .95] }], [.6, { sw: .65, sp: .26, R: [-.42, -.22, .34], Rd: [-.95, -.25, .1] }], [1, {}]]),
  slash2: C([[0, {}], [.28, { sw: .6, R: [-.4, .1, .28], Rd: [-.85, .5, -.1] }], [.46, { sw: -.2, sp: .16, R: [.05, 0, .54], Rd: [0, .15, 1] }], [.6, { sw: -.6, sp: .12, R: [.42, -.02, .22], Rd: [.95, .1, -.15] }], [1, {}]]),
  offhand: C([[0, {}], [.28, { sw: .7, L: [.3, .2, -.1], Ld: [.35, .75, -.5], ul: .3 }], [.46, { sw: -.25, sp: .18, L: [-.1, .02, .5], Ld: [-.25, .2, .95] }], [.6, { sw: -.6, sp: .24, L: [-.4, -.22, .34], Ld: [-.95, -.25, .1] }], [1, {}]]),
  stab: C([[0, {}], [.32, { sw: -.7, R: [.14, -.16, -.16], Rd: [-.05, .05, 1] }], [.48, { sw: .4, sp: .22, R: [-.08, -.02, .58], Rd: [-.05, .0, 1] }], [.62, { sw: .35, sp: .2, R: [-.08, -.03, .55], Rd: [-.05, 0, 1] }], [1, {}]]),
  chop: C([[0, {}], [.36, { sp: -.32, sw: -.35, R: [-.02, .34, .02], Rd: [.15, .5, -.85], ur: .4, ul: .4 }], [.52, { sp: .34, sw: .15, R: [-.14, .02, .5], Rd: [-.05, .3, .95] }], [.62, { sp: .5, sw: .2, R: [-.14, -.3, .4], Rd: [-.05, -.45, .9] }], [1, {}]], { two: 1 }),
  sweep: C([[0, {}], [.34, { sw: -1, sp: .05, R: [.22, -.02, .02], Rd: [.9, .3, -.25] }], [.5, { sw: .1, sp: .2, R: [-.05, -.08, .5], Rd: [.15, .05, 1] }], [.64, { sw: .95, sp: .18, R: [-.42, -.08, .3], Rd: [-1, .1, 0] }], [1, {}]], { two: 1 }),
  bash: C([[0, {}], [.3, { sw: .55, L: [.05, -.2, .1], Ld: [.1, 1, 0] }], [.46, { sw: -.6, sp: .25, L: [-.12, -.06, .54], Ld: [0, 1, .15] }], [1, {}]]),
  shoot: C([[0, { sw: -1.15, nw: 1.05, L: [.18, .02, .5], Ld: [.02, 1, -.03] }], [.22, { sw: -1.2, nw: 1.1, L: [.5, .03, .22], Ld: [0, 1, 0], R: [-.3, .02, .28], Rd: [0, 1, 0] }], [.72, { sw: -1.2, nw: 1.1, L: [.52, .03, .18], Ld: [0, 1, 0], R: [.1, .04, .12], Rd: [0, 1, 0], er: .9 }], [.78, { sw: -1.2, nw: 1.1, L: [.52, .04, .18], Ld: [0, 1, .05], R: [.22, .1, -.02], Rd: [0, 1, 0], er: .9 }], [1, {}]]),
  cast: C([[0, {}], [.2, { sp: -.12, R: [.2, .1, .34], Rd: [.15, 1, -.05], L: [.16, .16, .4], Ld: [-.4, .7, .3], np: -.1 }], [.5, { sp: -.16, R: [.22, .16, .32], Rd: [.2, 1, -.12], L: [.1, .24, .42], Ld: [-.5, .7, .2], np: -.14 }], [.8, { sp: -.12, R: [.2, .1, .34], Rd: [.1, 1, 0], L: [.2, .16, .4], Ld: [-.4, .7, .3], np: -.1 }], [1, { sp: -.12, R: [.2, .1, .34], Rd: [.15, 1, -.05], L: [.16, .16, .4], Ld: [-.4, .7, .3], np: -.1 }]], { loop: .2 }),
  release: C([[0, { sp: -.2, R: [.2, .2, .1], Rd: [.2, .95, -.3], L: [.14, .25, .15], Ld: [0, .8, .2] }], [.25, { sp: .24, sw: .1, R: [.12, .04, .5], Rd: [.05, .7, .7], L: [.02, .06, .56], Ld: [0, .8, .2] }], [.5, { sp: .2, R: [.12, .0, .48], Rd: [.05, .75, .6], L: [.02, .04, .55], Ld: [0, .8, .2] }], [1, {}]]),
  raise: C([[0, {}], [.3, { sp: -.22, np: -.25, R: [.16, .48, .1], Rd: [.05, 1, .05], L: [.3, .32, .12], Ld: [0, 1, 0], ur: .4 }], [.7, { sp: -.24, np: -.28, R: [.16, .5, .08], Rd: [.05, 1, .05], L: [.32, .34, .1], Ld: [0, 1, 0], ur: .4 }], [1, {}]]),
  strum: C([[0, {}], [.15, { sr: .08, L: [-.02, -.12, .3], Ld: [.1, 1, .2], R: [-.2, -.16, .34], Rd: [0, .3, 1] }], [.35, { sr: -.08, L: [-.02, -.12, .3], Ld: [.1, 1, .2], R: [-.16, -.3, .32], Rd: [0, .1, 1] }], [.6, { sr: .08, L: [-.02, -.12, .3], Ld: [.1, 1, .2], R: [-.2, -.14, .34], Rd: [0, .3, 1] }], [.8, { sr: -.06, L: [-.02, -.12, .3], Ld: [.1, 1, .2], R: [-.16, -.3, .32], Rd: [0, .1, 1] }], [1, {}]]),
  drum: C([[0, { L: [-.02, -.18, .34], Ld: [.1, 1, .1] }], [.15, { sp: -.08, L: [-.02, -.18, .34], Ld: [.1, 1, .1], R: [.1, .2, .25], Rd: [0, .9, .3] }], [.3, { sp: .14, L: [-.02, -.2, .34], Ld: [.1, 1, .1], R: [-.12, -.05, .46], Rd: [-.7, .1, .4] }], [.5, { sp: -.08, L: [-.02, -.18, .34], Ld: [.1, 1, .1], R: [.1, .22, .25], Rd: [0, .9, .3] }], [.65, { sp: .14, L: [-.02, -.2, .34], Ld: [.1, 1, .1], R: [-.12, -.05, .46], Rd: [-.7, .1, .4] }], [1, {}]]),
  throwx: C([[0, {}], [.32, { sw: -.8, R: [.24, .3, -.16], Rd: [.1, .8, -.6], ur: .3 }], [.48, { sw: .45, sp: .3, R: [-.05, .06, .58], Rd: [0, 0, 1] }], [1, {}]]),
  hit: C([[0, {}], [.25, { sp: -.2, sr: .14, np: -.22, sw: .2 }], [1, {}]]),
  block: C([[0, {}], [.2, { sw: -.5, sp: .1, L: [-.08, .02, .42], Ld: [0, 1, .1] }], [.6, { sw: -.45, sp: .08, L: [-.08, .02, .4], Ld: [0, 1, .1] }], [1, {}]]),
  stun: C([[0, { sp: .3, np: .45, R: [.12, -.46, .12], L: [.12, -.46, .12], sr: .12 }], [.5, { sp: .34, np: .5, R: [.12, -.46, .14], L: [.12, -.46, .1], sr: -.12 }], [1, { sp: .3, np: .45, R: [.12, -.46, .12], L: [.12, -.46, .12], sr: .12 }]], { loop: 1e-3 }),
  talk: C([[0, {}], [.25, { L: [.1, -.24, .34], Ld: [.6, .2, .6], np: .06, nw: .1 }], [.5, { L: [.2, -.2, .3], Ld: [.8, .3, .4], np: -.05 }], [.75, { L: [.08, -.28, .32], Ld: [.5, .1, .7], np: .06, nw: -.08 }], [1, {}]]),
  work: C([[0, {}], [.4, { sp: .1, R: [.12, .3, .1], Rd: [.1, .8, -.5], ur: .2 }], [.55, { sp: .42, R: [-.05, -.24, .44], Rd: [-.1, -.1, 1] }], [.65, { sp: .4, R: [-.05, -.2, .44], Rd: [-.1, .05, 1] }], [1, {}]]),
  death: C([[0, {}], [.18, { sp: -.3, np: -.35, hy: -.06, R: [.35, -.1, .1], L: [.35, -.1, .1] }], [.42, { hy: -.44, hz: -.12, hp: -.1, sp: .35, np: .3, F: [0, 0, .12], G: [0, 0, -.3], Gp: .9, R: [.2, -.4, .12], L: [.2, -.4, .12] }], [.75, { hy: -.84, hz: .1, hp: 1.38, sp: .1, np: -.1, nw: .8, F: [.06, .02, -.72], G: [.08, .02, -.8], Fp: 1.2, Gp: 1.2, R: [.3, .22, .1], Rd: [.9, .4, .1], L: [.28, .3, .1], Ld: [1, .2, .1] }], [1, { hy: -.86, hz: .1, hp: 1.45, sp: .06, np: -.1, nw: .9, F: [.06, .02, -.74], G: [.08, .02, -.82], Fp: 1.25, Gp: 1.25, R: [.3, .22, .06], Rd: [.9, .4, .1], L: [.28, .3, .06], Ld: [1, .2, .1] }]], { full: 1, hold: 1 }),
  sit: C([[0, {}], [1, { hy: -.62, hz: -.1, sp: .18, F: [.1, 0, .32], G: [-.02, 0, .3], R: [.05, -.3, .34], L: [.05, -.3, .34], np: .15 }]], { full: 1, hold: 1 }),
  chant: C([[0, { hy: -.3, sp: .3, np: .3, F: [.02, 0, .2], G: [0, 0, -.32], Gp: .8 }], [.5, { hy: -.3, sp: .34, np: .34, F: [.02, 0, .2], G: [0, 0, -.32], Gp: .8 }], [1, { hy: -.3, sp: .3, np: .3, F: [.02, 0, .2], G: [0, 0, -.32], Gp: .8 }]], { full: 1, loop: 1e-3 }),
};
for (const n in CLIPS) { const c = CLIPS[n]; c.kf = c.keys.map(([t, o]) => { const idx = []; const p = mk(o); for (const k in o) if (VEC[k]) idx.push(K[k], K[k] + 1, K[k] + 2); else idx.push(K[k]); const m = new Uint8Array(N); idx.forEach(i => m[i] = 1); return { t, p, m }; }); }
const _c = new Float32Array(N), _m = new Float32Array(N);
function sample(c, t, base, out) { // campioni assenti = posa di base
  const k = c.kf; let i = 0; while (i < k.length - 2 && t > k[i + 1].t) i++; const a = k[i], b = k[i + 1], f = sstep(0, 1, clamp((t - a.t) / (b.t - a.t))); for (let j = 0; j < N; j++) { const x = a.m[j] ? a.p[j] : base[j], y = b.m[j] ? b.p[j] : base[j]; out[j] = x + (y - x) * f; } return out; }

// --- algebra 3x3 (colonne) ---
const eul = (p, w, r) => { const cx = Math.cos(p), sx = Math.sin(p), cy = Math.cos(w), sy = Math.sin(w), cz = Math.cos(r), sz = Math.sin(r); // Ry*Rx*Rz
  return [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx]; };
const mm = (a, b) => { const o = new Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
const mv = (a, v) => [a[0] * v[0] + a[3] * v[1] + a[6] * v[2], a[1] * v[0] + a[4] * v[1] + a[7] * v[2], a[2] * v[0] + a[5] * v[1] + a[8] * v[2]];
const basis = (d, n) => { const D = V.norm(d); let q = V.dot(n, D); const M = V.norm([n[0] - D[0] * q, n[1] - D[1] * q, n[2] - D[2] * q]); const C2 = V.cross(D, M); return [...D, ...M, ...C2]; };
const T3 = a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
// due ossa: restituisce gomito e direzioni; polo = verso cui sporge l'articolazione
function ik2(A, H, l1, l2, pole) { let d = V.sub(H, A), L = V.len(d); const mx = (l1 + l2) * .998; if (L > mx) { d = V.mul(d, mx / L); L = mx; H = V.add(A, d); } if (L < Math.abs(l1 - l2) + .02) L = Math.abs(l1 - l2) + .02; const u = V.mul(d, 1 / (V.len(d) || 1)); let q = V.dot(pole, u), p = V.norm([pole[0] - u[0] * q, pole[1] - u[1] * q, pole[2] - u[2] * q]); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); const E = V.add(A, V.add(V.mul(u, a), V.mul(p, h))); return { E, H, p }; }

class RawSkeleton extends THREE.Skeleton { constructor(n) { super(Array.from({ length: n }, () => new THREE.Bone())); this.computeBoneTexture(); } update() { this.boneTexture.needsUpdate = true; } }
const put = (M, i, R, p, b) => { const o = i * 16; M[o] = R[0]; M[o + 1] = R[1]; M[o + 2] = R[2]; M[o + 4] = R[3]; M[o + 5] = R[4]; M[o + 6] = R[5]; M[o + 8] = R[6]; M[o + 9] = R[7]; M[o + 10] = R[8]; M[o + 12] = p[0] - (R[0] * b[0] + R[3] * b[1] + R[6] * b[2]); M[o + 13] = p[1] - (R[1] * b[0] + R[4] * b[1] + R[7] * b[2]); M[o + 14] = p[2] - (R[2] * b[0] + R[5] * b[1] + R[8] * b[2]); M[o + 15] = 1; };

export class HumanRig {
  constructor(race, sex, stance = 'free', seed = 0) {
    this.bind = bonePositions(race, sex); this.J = joints(race, sex); this.skel = new RawSkeleton(22); this.stance = stance; this.p = new Float32Array(N); this.cur = new Float32Array(N); this.act = null; this.ph = seed % 1; this.t = seed * 7; this.war = 0; this.sp = 0; this.ck = [0, 0, 0]; this.ckv = [0, 0, 0]; this.lean = 0; this.crouch = 0; this.ride = 0; this.hitT = 9; this.air = 0;
    this.hand = { R: [0, 1, 0], L: [0, 1, 0], Rd: [0, 1, 0], Ld: [0, 1, 0] }; this.head = [0, 1.7, 0]; const J = this.J, s = [1, -1]; this.bA = s.map(q => { const a = [J.ad[0] * q, J.ad[1], 0]; return T3(basis(a, V.cross(a, [0, 0, 1]))); }); this.bH = s.map(q => T3(basis([0, 0, 1], [J.ad[0] * q, J.ad[1], 0]))); this.bL = T3(basis([0, -1, 0], [1, 0, 0]));
    this.l1 = V.len(V.sub(J.fore, J.arm)); this.l2 = V.len(V.sub(J.hand, J.fore)); this.g1 = V.len(V.sub(J.shin, J.thigh)); this.g2 = V.len(V.sub(J.foot, J.shin)); this.legLen = this.g1 + this.g2;
  }
  play(n, dur = .8, o = {}) { const c = CLIPS[n]; if (!c) return; this.act = { c, n, t: 0, dur, w: this.act && this.act.c === c ? this.act.w : 0, ...o }; }
  stop(n) { if (this.act && (!n || this.act.n === n)) this.act.end = 1; }
  // mx,mz: velocità in spazio modello (m/s, già divisa per la scala)
  update(dt, mx = 0, mz = 0, far = 0) {
    this.t += dt; const v = Math.hypot(mx, mz); this.sp = damp(this.sp, v, 12, dt); const sp = this.sp, mv01 = sstep(.15, 1.2, sp), run = sstep(2.6, 5, sp); const f = lerp(.95, 1.62, clamp(sp / 6)) * (sp > 7 ? 1 + (sp - 7) * .05 : 1); if (sp > .1) this.ph = (this.ph + dt * f) % 1; if (v > .05) { this.dx = damp(this.dx || 0, mx / v, 10, dt); this.dz = damp(this.dz ?? 1, mz / v, 10, dt); }
    const st = STANCE[this.stance], p = this.p, W = this.warS = damp(this.warS || 0, this.war, 8, dt), a = st.calm, b = st.war; for (let i = 0; i < N; i++) p[i] = a[i] + (b[i] - a[i]) * W;
    const ph = this.ph * Math.PI * 2, br = Math.sin(this.t * 1.7), two = this.stance === 'two', idle = 1 - mv01;
    // respiro e peso
    p[K.sp] += (.02 + br * .018) * idle + W * .1; p[K.hy] -= .02 + W * .055 + br * .004 * idle; p[K.np] -= W * .06 + p[K.sp] * .6; p[K.nw] -= p[K.sw] * .85 + p[K.hw] * .8; p[K.sr] += Math.sin(this.t * .6) * .02 * idle; p[K.hr] += Math.sin(this.t * .6) * .015 * idle;
    p[K.F] = .015 + W * .05; p[K.G] = .015 + W * .05; p[K.F + 2] = W * .13; p[K.G + 2] = -W * .13; p[K.R + 1] += br * .006; p[K.L + 1] += br * .006;
    // locomozione
    if (mv01 > .001) { const duty = lerp(.6, .34, run), trav = Math.min(sp * duty / f, .98 * this.legLen * 1.12), lift = lerp(.1, .3, run), dx = this.dx || 0, dz = this.dz ?? 1, back = dz < -.3 ? 1 : 0;
      const foot = (q, o, oi) => { q = ((q % 1) + 1) % 1; let u, y, pi; if (q < duty) { const k = q / duty; u = .5 - k; y = 0; pi = k < .15 ? -.25 * (1 - k / .15) : k > .65 ? (k - .65) / .35 * .75 : 0; } else { const k = (q - duty) / (1 - duty), e = k * k * (3 - 2 * k); u = -.5 + e; y = Math.sin(k * Math.PI) ** .8 * lift * (1 + run * .25 * (1 - k)); pi = lerp(.75 + run * .35, -.25, sstep(.1, .95, k)); } if (back) pi *= -.4; const w = mv01; p[o] = lerp(p[o], .0 + u * trav * dx * oi, w); p[o + 1] = lerp(p[o + 1], y, w); p[o + 2] = lerp(p[o + 2], u * trav * dz - run * .04, w); p[o + 3] = lerp(p[o + 3], pi, w); };
      foot(this.ph, K.F, 1); foot(this.ph + .5, K.G, -1);
      const s1 = Math.sin(ph), c1 = Math.cos(ph), c2 = Math.cos(ph * 2 - .6), arm = lerp(.12, .3, run) * mv01 * (1 - W * .4) * dz; p[K.hy] += (c2 * lerp(.018, .045, run) - lerp(.02, .06, run)) * mv01; p[K.hp] += (.05 + run * .1) * dz * mv01; p[K.sp] += (.03 + run * .1) * mv01 * dz; p[K.np] -= run * .12 * mv01; p[K.hw] += c1 * .13 * mv01 * dz; p[K.sw] -= c1 * .26 * mv01 * dz; p[K.nw] += c1 * .13 * mv01 * dz; p[K.hr] += s1 * .045 * mv01; p[K.sr] -= s1 * .05 * mv01;
      const sh = this.stance === 'shield' || this.stance === 'spear' ? .35 : 1, stf = this.stance === 'staff' || this.stance === 'spear' ? .4 : 1; p[K.R + 2] += (c1 * arm + run * .06) * stf; p[K.R + 1] += (Math.max(0, c1) * arm * .5 + run * .14) * stf; p[K.L + 2] += (-c1 * arm + run * .06) * sh; p[K.L + 1] += (Math.max(0, -c1) * arm * .5 + run * .14) * sh; if (this.stance === 'staff' || this.stance === 'spear') { p[K.Rd + 2] += run * .55; } if (two) { p[K.R + 1] -= run * .02; p[K.R + 2] -= c1 * arm * .6; }
      if (Math.abs(dx) > .3) { p[K.hw] += dx * .5 * (dz < -.2 ? -1 : 1) * mv01; p[K.sw] -= dx * .4 * (dz < -.2 ? -1 : 1) * mv01; } }
    this.crS = damp(this.crS || 0, this.crouch, 8, dt); if (this.crS > .01) { p[K.hy] -= .2 * this.crS; p[K.sp] += .42 * this.crS; p[K.np] -= .4 * this.crS; p[K.hz] -= .06 * this.crS; }
    this.airS = damp(this.airS || 0, this.air, 14, dt); if (this.airS > .01) { const q = this.airS; p[K.F + 1] = lerp(p[K.F + 1], .28, q); p[K.F + 2] = lerp(p[K.F + 2], .2, q); p[K.G + 1] = lerp(p[K.G + 1], .16, q); p[K.G + 2] = lerp(p[K.G + 2], -.22, q); p[K.Gp] = lerp(p[K.Gp], .7, q); p[K.R] += .14 * q; p[K.L] += .14 * q; p[K.R + 1] += .14 * q; p[K.L + 1] += .14 * q; }
    if (this.ride) { p[K.hy] = -.02 + Math.sin(ph * 2) * .03 * mv01; p[K.hz] = 0; p[K.hp] = .06; p[K.hw] = p[K.hr] = 0; p[K.F] = .2; p[K.F + 1] = .34; p[K.F + 2] = .14; p[K.G] = .2; p[K.G + 1] = .34; p[K.G + 2] = .14; p[K.Fp] = p[K.Gp] = -.15; p[K.sp] = .06 + mv01 * .16; p[K.sw] = 0; p[K.L] = -.06; p[K.L + 1] = -.32; p[K.L + 2] = .36; p[K.R] = .02; p[K.R + 1] = -.34; p[K.R + 2] = .3; p[K.nw] = 0; }
    // azione sovrapposta
    const A = this.act; if (A) { A.t += dt / A.dur; if (A.t >= 1) { if (A.c.loop && !A.end) A.t = A.c.loop + (A.t - 1) % (1 - A.c.loop); else if (A.c.hold && !A.end) A.t = 1; else A.end = 1; } A.w = damp(A.w, A.end ? 0 : 1, A.end ? 9 : 16, dt); sample(A.c, Math.min(A.t, 1), p, _c); const lw = A.c.full ? 1 : 0; for (let i = 0; i < N; i++) { const w = A.w * (UPPER[i] || lw); p[i] += (_c[i] - p[i]) * w; } if (A.end && A.w < .02) this.act = null; }
    if (this.hitT < .35) { this.hitT += dt; const q = Math.sin(clamp(this.hitT / .35) * Math.PI) * .16; p[K.sp] -= q; p[K.sr] += q * .6 * (this.hitS || 1); p[K.np] -= q * .8; }
    // smorzamento e risoluzione
    const c = this.cur, q = this.init ? 1 - Math.exp(-dt * 26) : 1; this.init = 1; for (let i = 0; i < N; i++) c[i] += (p[i] - c[i]) * q; this.solve(c, dt, sp, far);
  }
  solve(p, dt, sp, far) {
    const M = this.skel.boneMatrices, b = this.bind, J = this.J;
    const Rh = eul(p[K.hp], p[K.hw], p[K.hr]), ph = [b[0][0] + p[0], b[0][1] + p[1], b[0][2] + p[2]]; put(M, 0, Rh, ph, b[0]);
    const Rs = mm(Rh, eul(p[K.sp] * .45, p[K.sw] * .45, p[K.sr] * .5)), ps = V.add(ph, mv(Rh, V.sub(b[1], b[0]))); put(M, 1, Rs, ps, b[1]);
    const Rc = mm(Rs, eul(p[K.sp] * .55, p[K.sw] * .55, p[K.sr] * .5)), pc = V.add(ps, mv(Rs, V.sub(b[2], b[1]))); put(M, 2, Rc, pc, b[2]);
    const Rn = mm(Rc, eul(p[K.np] * .35, p[K.nw] * .35, p[K.nr] * .4)), pn = V.add(pc, mv(Rc, V.sub(b[3], b[2]))); put(M, 3, Rn, pn, b[3]);
    const Rd = mm(Rn, eul(p[K.np] * .65, p[K.nw] * .65, p[K.nr] * .6)), pd = V.add(pn, mv(Rn, V.sub(b[4], b[3]))); put(M, 4, Rd, pd, b[4]); this.head = V.add(pd, mv(Rd, [0, .1, .02]));
    // braccia: destra prima, così la sinistra può afferrare l'arma a due mani
    let wp = null, wd = null;
    for (const s of [-1, 1]) { const i = s > 0 ? 0 : 1, o = s > 0 ? 5 : 9, lift = p[s > 0 ? K.ul : K.ur]; const RC = mm(Rc, eul(0, 0, s * lift)), pC = V.add(pc, mv(Rc, V.sub(b[o], b[2]))); put(M, o, RC, pC, b[o]); const A = V.add(pC, mv(RC, V.sub(b[o + 1], b[o]))), q = s > 0 ? K.L : K.R, dq = s > 0 ? K.Ld : K.Rd;
      let H = V.add(A, mv(Rc, [p[q] * s, p[q + 1], p[q + 2]])), D = mv(Rc, [p[dq] * s, p[dq + 1], p[dq + 2]]); if (s > 0 && p[K.th]) { D = wd; H = V.add(wp, V.mul(wd, p[K.th])); H = V.sub(H, mv(Rc, [-.03, 0, .03])); }
      const out = .55 + (s > 0 ? p[K.el] : p[K.er]), k = ik2(A, H, this.l1, this.l2, mv(Rc, [s * out, -.75 + (s > 0 ? p[K.el] : p[K.er]) * .8, -.6]));
      const dU = V.sub(k.E, A), dF = V.sub(k.H, k.E), n = V.cross(V.norm(dU), V.mul(k.p, -1)); const RU = mm(basis(dU, n), this.bA[i]), RF = mm(basis(dF, n), this.bA[i]); put(M, o + 1, RU, A, b[o + 1]); put(M, o + 2, RF, k.E, b[o + 2]);
      D = V.norm(D); const RH = mm(basis(D, dF), this.bH[i]); put(M, o + 3, RH, k.H, b[o + 3]); const palm = V.add(k.H, mv(RH, [J.ad[0] * s * .072, J.ad[1] * .072, 0])); if (s < 0) { wp = k.H; wd = D; this.hand.R = palm; this.hand.Rd = D; } else { this.hand.L = palm; this.hand.Ld = D; } }
    // gambe
    for (const s of [1, -1]) { const o = s > 0 ? 13 : 16, q = s > 0 ? K.F : K.G, T = V.add(ph, mv(Rh, V.sub(b[o], b[0]))), yaw = s * .12 + p[K.hw] * .5, H = [b[o + 2][0] + p[q] * s, b[o + 2][1] + p[q + 1] + Math.max(0, Math.sin(p[q + 3])) * .12, b[o + 2][2] + p[q + 2]]; const lay = clamp((p[K.hp] - .8) * 3), pole = [Math.sin(yaw + s * .12), lay * -1, Math.cos(yaw) * (1 - lay)]; const k = ik2(T, H, this.g1, this.g2, pole); const dU = V.sub(k.E, T), dF = V.sub(k.H, k.E), n = V.cross(V.norm(dU), V.mul(k.p, -1)); put(M, o, mm(basis(dU, n), this.bL), T, b[o]); put(M, o + 1, mm(basis(dF, n), this.bL), k.E, b[o + 1]); put(M, o + 2, eul(p[q + 3], yaw, 0), k.H, b[o + 2]); }
    // mantello
    const cw = p[K.hw] + p[K.sw], tgt = [.08 + Math.min(sp * .055, .5), .04 + Math.min(sp * .028, .22), .03 + Math.min(sp * .02, .14)]; let ang = 0, pa = V.add(pc, mv(Rc, V.sub(b[19], b[2]))), Rp = null; const fall = p[K.hp] > .7 ? p[K.hp] - .1 : 0; for (let i = 0; i < 3; i++) { const w = tgt[i] + Math.sin(this.t * (2.3 + sp * .9) - i * 1.1) * (.02 + sp * .012) + fall * (i ? .05 : 1); this.ckv[i] += ((w - this.ck[i]) * 60 - this.ckv[i] * 9) * dt; this.ck[i] += this.ckv[i] * dt; ang += clamp(this.ck[i], -.2, 1.9); const R = eul(Math.max(ang, fall ? 0 : p[K.sp] * .1), cw * (1 - i * .25), 0); if (i) pa = V.add(pa, mv(Rp, V.sub(b[19 + i], b[18 + i]))); put(M, 19 + i, R, pa, b[19 + i]); Rp = R; }
  }
}

// ---------- quadrupedi ----------
// ossa: 0 bacino 1 schiena 2 torace 3 collo 4 testa 5 mascella, 6-8 ant.S 9-11 ant.D 12-14 post.S 15-17 post.D, 18-20 coda
export class QuadRig {
  constructor(Q, seed = 0) { this.Q = Q; this.bind = Q.bones; this.skel = new RawSkeleton(21); this.ph = seed % 1; this.t = seed * 5; this.sp = 0; this.act = null; this.war = 0; this.hand = { R: Q.bones[4], L: Q.bones[4], Rd: [0, 1, 0], Ld: [0, 1, 0] }; this.head = [...Q.bones[4]]; this.hitT = 9; this.dead = 0; this.at = 9; this.bl = T3(basis([0, -1, 0], [1, 0, 0])); }
  play(n, dur = .7) { if (n === 'death') { this.dead = .001; return; } if (/slash|stab|chop|sweep|offhand|bash|release|throwx/.test(n)) { this.at = 0; this.ad = dur; } if (n === 'raise' || n === 'cast') this.howl = 1.2; }
  stop() { }
  update(dt, mx = 0, mz = 0) { const Q = this.Q, b = this.bind, M = this.skel.boneMatrices; this.t += dt; const v = Math.hypot(mx, mz); this.sp = damp(this.sp, v, 10, dt); const sp = this.sp, m = sstep(.1, 1, sp), gal = sstep(3.5, 6, sp), f = lerp(1.1, Q.freq || 2.1, clamp(sp / 8)); if (sp > .05) this.ph = (this.ph + dt * f) % 1; const ph = this.ph * 6.2832; if (this.dead) this.dead = Math.min(1, this.dead + dt * 1.6); const de = sstep(0, 1, this.dead), br = Math.sin(this.t * 1.9);
    this.at += dt / (this.ad || .7); const at = this.at < 1 ? Math.sin(sstep(0, 1, this.at) * Math.PI) : 0, wind = this.at < .35 ? this.at / .35 : 0; this.howl = Math.max(0, (this.howl || 0) - dt); if (this.hitT < .35) this.hitT += dt; const ht = this.hitT < .35 ? Math.sin(this.hitT / .35 * Math.PI) : 0;
    const L = Q.leg, hy = b[0][1], bob = Math.sin(ph * (gal > .5 ? 1 : 2)) * .05 * m * L, pit = Math.sin(ph + .8) * .13 * gal * m - at * .12 + wind * .1;
    const R0 = eul(pit, 0, de * 1.45), p0 = [de * -.1, hy + bob + br * .005 - de * (hy - Q.rad * 1.02), at * .22 * L - wind * .1]; put(M, 0, R0, p0, b[0]); const R1 = mm(R0, eul(Math.sin(ph) * .12 * gal * m, Math.sin(ph) * .05 * m * (1 - gal), 0)), p1 = V.add(p0, mv(R0, V.sub(b[1], b[0]))); put(M, 1, R1, p1, b[1]); const R2 = mm(R1, eul(Math.sin(ph + .6) * .12 * gal * m, Math.sin(ph) * -.05 * m, 0)), p2 = V.add(p1, mv(R1, V.sub(b[2], b[1]))); put(M, 2, R2, p2, b[2]);
    const ho = sstep(0, .4, Math.min(this.howl, 1.2 - this.howl + .4)) * (this.howl > 0 ? 1 : 0); const R3 = mm(R2, eul(.05 * br * (1 - m) + (this.war ? .12 : 0) * (1 - at) - at * .35 + wind * .3 - ho * .6 - ht * .2 + de * .3, Math.sin(this.t * .7) * .12 * (1 - m), 0)), p3 = V.add(p2, mv(R2, V.sub(b[3], b[2]))); put(M, 3, R3, p3, b[3]); const R4 = mm(R3, eul((this.war ? -.1 : 0) + at * .25 - wind * .35 - ho * .4, Math.sin(this.t * .9 + 1) * .15 * (1 - m), 0)), p4 = V.add(p3, mv(R3, V.sub(b[4], b[3]))); put(M, 4, R4, p4, b[4]); this.head = V.add(p4, mv(R4, [0, 0, .12])); this.hand.R = this.hand.L = this.head; const R5 = mm(R4, eul(wind * .6 + (this.at < .5 ? .3 : 0) + ho * .4 + de * .3 + (this.war ? .12 : .02), 0, 0)); put(M, 5, R5, V.add(p4, mv(R4, V.sub(b[5], b[4]))), b[5]);
    const off = gal > .5 ? [.0, .12, .5, .62] : [0, .5, .5, 0];
    for (let i = 0; i < 4; i++) { const o = 6 + i * 3, fr = i < 2, RR = fr ? R2 : R0, pp = fr ? p2 : p0, bb = fr ? b[2] : b[0], T = V.add(pp, mv(RR, V.sub(b[o], bb))); const duty = lerp(.62, .38, gal), tr = Math.min(sp * duty / f, L * 1.25); let q = (this.ph + off[i]) % 1, u, y; if (q < duty) { u = .5 - q / duty; y = 0; } else { const k = (q - duty) / (1 - duty); u = -.5 + sstep(0, 1, k); y = Math.sin(k * Math.PI) * L * lerp(.14, .3, gal); } const F0 = b[o + 2]; let H = [F0[0], F0[1] + y * m, F0[2] + u * tr * m * (mz < -.1 ? -1 : 1)]; if (fr && at) H = V.add(H, [0, at * .1 * L * (i ? 1 : .2), at * .25 * L]); if (de) H = V.mix(H, V.add(T, mv(R0, [0, -L * .7, (fr ? .25 : -.2) * L])), de); if (de && H[1] < .05) H[1] = .05;
      const l1 = V.len(V.sub(b[o + 1], b[o])), l2 = V.len(V.sub(b[o + 2], b[o + 1])), k = ik2(T, H, l1, l2, mv(RR, fr ? [0, 0, -1] : [0, 0, 1])), dU = V.sub(k.E, T), dF = V.sub(k.H, k.E), b1 = V.sub(b[o + 1], b[o]), b2 = V.sub(b[o + 2], b[o + 1]), X = mv(RR, [1, 0, 0]); put(M, o, mm(basis(dU, X), T3(basis(b1, [1, 0, 0]))), T, b[o]); put(M, o + 1, mm(basis(dF, X), T3(basis(b2, [1, 0, 0]))), k.E, b[o + 1]); put(M, o + 2, mm(eul(q > duty ? .7 * m : 0, 0, 0), de > .3 ? R0 : [1, 0, 0, 0, 1, 0, 0, 0, 1]), k.H, b[o + 2]); }
    let Rt = R0, pt = V.add(p0, mv(R0, V.sub(b[18], b[0]))); for (let i = 0; i < 3; i++) { Rt = mm(Rt, eul(-(.12 + gal * .25) * m + Math.sin(this.t * 1.3 - i * .6) * .05 + (this.war ? -.1 : 0), Math.sin(this.t * (2 + sp) - i * .8) * (.12 + .1 * m), 0)); if (i) pt = V.add(pt, mv(this._rt, V.sub(b[18 + i], b[17 + i]))); put(M, 18 + i, Rt, pt, b[18 + i]); this._rt = Rt; }
  }
}
// ---------- aracnidi: corpo, addome, 8 zampe da due ossa ----------
export class SpiderRig {
  constructor(Q, seed = 0) { this.Q = Q; this.bind = Q.bones; this.skel = new RawSkeleton(2 + 16); this.t = seed * 3; this.ph = seed % 1; this.sp = 0; this.at = 9; this.dead = 0; this.hitT = 9; this.head = [...Q.bones[0]]; this.hand = { R: this.head, L: this.head, Rd: [0, 0, 1], Ld: [0, 0, 1] }; }
  play(n, dur = .7) { if (n === 'death') this.dead = .001; else if (n !== 'hit') { this.at = 0; this.ad = dur; } } stop() { }
  update(dt, mx = 0, mz = 0) { const b = this.bind, M = this.skel.boneMatrices; this.t += dt; const v = Math.hypot(mx, mz); this.sp = damp(this.sp, v, 10, dt); const m = sstep(.05, .8, this.sp), f = lerp(1.4, 3, clamp(this.sp / 6)); if (this.sp > .05) this.ph = (this.ph + dt * f) % 1; if (this.dead) this.dead = Math.min(1, this.dead + dt * 1.8); const de = sstep(0, 1, this.dead); this.at += dt / (this.ad || .7); const at = this.at < 1 ? Math.sin(sstep(0, 1, this.at) * Math.PI) : 0; if (this.hitT < .35) this.hitT += dt;
    const R = eul(-at * .35 + Math.sin(this.t * 1.5) * .02, 0, de * 3), p = [0, b[0][1] + Math.sin(this.ph * 12.6) * .02 * m + Math.sin(this.t * 1.5) * .008 + at * .1 - de * b[0][1] * .45, at * .25]; put(M, 0, R, p, b[0]); const Ra = mm(R, eul(Math.sin(this.t * 1.2) * .05 + at * .2, Math.sin(this.ph * 6.28) * .06 * m, 0)); put(M, 1, Ra, V.add(p, mv(R, V.sub(b[1], b[0]))), b[1]); this.head = V.add(p, mv(R, [0, .05, .25]));
    for (let i = 0; i < 8; i++) { const o = 2 + i * 2, s = i < 4 ? 1 : -1, k = i % 4, T = V.add(p, mv(R, V.sub(b[o], b[0]))), F0 = this.Q.feet[i], duty = .55; let q = (this.ph + (k % 2 ? .5 : 0) + (s > 0 ? 0 : .5) + k * .07) % 1, u, y; if (q < duty) { u = .5 - q / duty; y = 0; } else { const e = (q - duty) / (1 - duty); u = -.5 + e; y = Math.sin(e * Math.PI) * .16; } let H = [F0[0], F0[1] + y * m, F0[2] + u * Math.min(this.sp * duty / f, .5) * m]; if (at && k === 0) H = V.add(H, [-s * .1, at * .6, at * .45]); if (de) H = V.mix(H, V.add(T, mv(R, [s * .1, -.25, (k - 1.5) * -.06])), de); const l1 = V.len(V.sub(b[o + 1], b[o])), l2 = V.len(V.sub(F0, b[o + 1])), z = ik2(T, H, l1, l2, mv(R, [s * .4, 1, 0])), X = [0, 0, 1]; put(M, o, mm(basis(V.sub(z.E, T), X), T3(basis(V.sub(b[o + 1], b[o]), X))), T, b[o]); put(M, o + 1, mm(basis(V.sub(z.H, z.E), X), T3(basis(V.sub(F0, b[o + 1]), X))), z.E, b[o + 1]); }
  }
}
