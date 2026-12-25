// Mappa di luce dei sotterranei: ogni fuoco e ogni bagliore lascia la sua macchia su pavimenti e muri, senza attraversarli.
import { THREE, U } from './gfx.js';
const N = 512; let tex = null, blank = null;
export function lightMap(W) {
  if (!W.plan) { U.uLMp.value.set(0, 0, 0, 0); blank ||= (() => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; })(); U.uLM.value = blank; return; }
  const P = W.plan, S = W.Z.size, F = new Float32Array(N * N * 3), k = N / S, T = P.x(1) - P.x(0), at = (x, z) => P.at(Math.floor(x / T + P.w / 2), Math.floor(z / T + P.h / 2)), c = new THREE.Color();
  for (const l of W.lights) {
    const [lx, , lz] = l.p, R = l.r * 1.9 + 1, i0 = Math.max(0, Math.floor((lx - R + S / 2) * k)), i1 = Math.min(N - 1, Math.ceil((lx + R + S / 2) * k)), j0 = Math.max(0, Math.floor((lz - R + S / 2) * k)), j1 = Math.min(N - 1, Math.ceil((lz + R + S / 2) * k)); c.set(l.c);
    let ox = lx, oz = lz; if (!at(ox, oz)) for (let a = 0; a < 8; a++) { const x = lx + Math.sin(a * .785) * 1.4, z = lz + Math.cos(a * .785) * 1.4; if (at(x, z)) { ox = x; oz = z; break; } } // torce a filo del muro
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + .5) / k - S / 2, z = (j + .5) / k - S / 2, dx = x - lx, dz = z - lz, d2 = dx * dx + dz * dz; if (d2 >= R * R) continue;
      let v = 1 - d2 / (R * R); v = v * v / (1 + d2 * .07) * l.i;
      const n = Math.ceil(Math.hypot(x - ox, z - oz) / 1.3); let o = 1; for (let s = 1; s < n; s++) if (!at(ox + (x - ox) * s / n, oz + (z - oz) * s / n)) { o = 0; break; } if (!o) continue;
      const q = (j * N + i) * 3; F[q] += c.r * v; F[q + 1] += c.g * v; F[q + 2] += c.b * v;
    }
  }
  const D = new Uint8Array(N * N * 4), B = new Float32Array(F.length); // sfuma i bordi e le ombre
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) for (let q = 0; q < 3; q++) { const a = (j * N + i) * 3 + q, L = N * 3; B[a] = (F[a] * 4 + (F[a - 3] + F[a + 3] + F[a - L] + F[a + L]) * 2 + F[a - L - 3] + F[a - L + 3] + F[a + L - 3] + F[a + L + 3]) / 16; }
  for (let a = 0; a < N * N; a++) { for (let q = 0; q < 3; q++) D[a * 4 + q] = Math.min(255, Math.sqrt(B[a * 3 + q] / 4) * 255); D[a * 4 + 3] = 255; }
  tex?.dispose(); tex = new THREE.DataTexture(D, N, N); tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true; U.uLM.value = tex; W.lmI = W.Z.casa ? .9 : 4; U.uLMp.value.set(1 / S, 1.4 / S, W.lmI, 0);
}
