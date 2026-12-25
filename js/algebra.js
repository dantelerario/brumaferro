// Piccola algebra delle ossa: matrici 3x3 a colonne, base da due direzioni, cinematica inversa a due segmenti. Senza three.js, così la usano anche i worker.
import { V } from './util.js';
export const eul = (p, w, r) => { const cx = Math.cos(p), sx = Math.sin(p), cy = Math.cos(w), sy = Math.sin(w), cz = Math.cos(r), sz = Math.sin(r); // Ry*Rx*Rz
  return [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx]; };
export const mm = (a, b) => { const o = new Array(9); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };
export const mv = (a, v) => [a[0] * v[0] + a[3] * v[1] + a[6] * v[2], a[1] * v[0] + a[4] * v[1] + a[7] * v[2], a[2] * v[0] + a[5] * v[1] + a[8] * v[2]];
export const basis = (d, n) => { const D = V.norm(d); let q = V.dot(n, D); const M = V.norm([n[0] - D[0] * q, n[1] - D[1] * q, n[2] - D[2] * q]); const C2 = V.cross(D, M); return [...D, ...M, ...C2]; };
export const T3 = a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]];
// due ossa: restituisce gomito e direzioni; polo = verso cui sporge l'articolazione
export function ik2(A, H, l1, l2, pole) { let d = V.sub(H, A), L = V.len(d); const mx = (l1 + l2) * .998; if (L > mx) { d = V.mul(d, mx / L); L = mx; H = V.add(A, d); } if (L < Math.abs(l1 - l2) + .02) L = Math.abs(l1 - l2) + .02; const u = V.mul(d, 1 / (V.len(d) || 1)); let q = V.dot(pole, u), p = V.norm([pole[0] - u[0] * q, pole[1] - u[1] * q, pole[2] - u[2] * q]); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); const E = V.add(A, V.add(V.mul(u, a), V.mul(p, h))); return { E, H, p }; }
export const put = (M, i, R, p, b) => { const o = i * 16; M[o] = R[0]; M[o + 1] = R[1]; M[o + 2] = R[2]; M[o + 4] = R[3]; M[o + 5] = R[4]; M[o + 6] = R[5]; M[o + 8] = R[6]; M[o + 9] = R[7]; M[o + 10] = R[8]; M[o + 12] = p[0] - (R[0] * b[0] + R[3] * b[1] + R[6] * b[2]); M[o + 13] = p[1] - (R[1] * b[0] + R[4] * b[1] + R[7] * b[2]); M[o + 14] = p[2] - (R[2] * b[0] + R[5] * b[1] + R[8] * b[2]); M[o + 15] = 1; };
