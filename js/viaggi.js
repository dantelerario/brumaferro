// Viaggi a cavallo: rotte fisse fra gli stallieri, lungo le strade vere, anche oltre le porte fra una terra e l'altra.
// percorso(): le strade di una terra come un grafo, anche se la terra non è caricata. Rotta: il tracciato liscio da percorrere,
// con la velocità punto per punto. Viaggi entra in Game, Stalla nell'interfaccia.
import { Tx } from './lingua.js';
import { ZONES, PLACES, REALMS, apre } from './zones.js';
import { campiona } from './terrain.js';
import * as D from './data.js';
import { VIAGGIO as V } from './bilancio.js';
import { clamp, damp, hyp, angDiff, sstep } from './util.js';

const FERMATE = ['cap', 'vil', 'gat'], reti = {}, giro = (p, q) => hyp(p[0], p[1], q[0], q[1]);
const lungo = P => P.reduce((s, p, i) => i ? s + giro(P[i - 1], p) : 0, 0);
export const orologio = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

// ---------- le strade come grafo ----------
// un nodo ogni quattro metri; due strade si toccano dove i loro punti quasi coincidono
function rete(z) {
  if (reti[z]) return reti[z]; const N = [], A = [], lega = (a, b) => { const d = giro(N[a], N[b]); A[a].push([b, d]); A[b].push([a, d]); };
  (ZONES[z].roads || []).forEach((R, r) => campiona(R).forEach((p, i) => { N.push([p[0], p[1], r]); A.push([]); if (i) lega(N.length - 2, N.length - 1); }));
  for (let a = 0; a < N.length; a++) for (let b = a + 1; b < N.length; b++) if (N[a][2] !== N[b][2] && giro(N[a], N[b]) < 3) lega(a, b);
  return reti[z] = { N, A };
}
const vicino = (N, x, z) => { let b = 0, bd = 1e9; N.forEach((p, i) => { const d = hyp(p[0], p[1], x, z); if (d < bd) { bd = d; b = i; } }); return b; };
// la strada più corta fra due punti di una terra, come elenco di punti
export function percorso(z, da, a) {
  const { N, A } = rete(z), s = vicino(N, ...da), g = vicino(N, ...a), C = new Float64Array(N.length).fill(1e9), P = new Int32Array(N.length).fill(-1), F = new Uint8Array(N.length); C[s] = 0;
  for (; ;) { let q = -1, m = 1e9; for (let i = 0; i < N.length; i++) if (!F[i] && C[i] < m) { m = C[i]; q = i; } if (q < 0 || q === g) break; F[q] = 1; for (const [b, d] of A[q]) if (m + d < C[b]) { C[b] = m + d; P[b] = q; } }
  if (C[g] > 9e8) return null; const o = []; for (let q = g; q >= 0; q = P[q]) o.push([N[q][0], N[q][1]]); return o.reverse();
}
// le terre da attraversare, dalla prima all'ultima; null se non si arriva a cavallo
export function terre(da, a, rk) { const V = new Map([[da, null]]), Q = [da]; while (Q.length) { const z = Q.shift(); if (z === a) { const o = []; for (let q = z; q; q = V.get(q)) o.push(q); return o.reverse(); } for (const p of ZONES[z].portals || []) if (!ZONES[p[3]].dng && ZONES[p[3]].realm === rk && !V.has(p[3])) { V.set(p[3], z); Q.push(p[3]); } } return null; }
const porta = (da, a) => ZONES[da].portals.find(p => p[3] === a), soglia = (p, d) => [p[0] + Math.sin(p[2]) * d, p[1] + Math.cos(p[2]) * d];
// tutte le fermate di un regno
export const fermate = rk => Object.keys(ZONES).filter(z => ZONES[z].realm === rk && !ZONES[z].dng && !ZONES[z].con).flatMap(z => (PLACES[z] || []).filter(p => FERMATE.includes(p[4])).map(p => ({ n: p[0], z, x: p[1], zz: p[2], k: p[4], id: z + ':' + p[1] + ':' + p[2] })));

// ---------- il tracciato ----------
export class Rotta {
  // punti ogni metro e mezzo, lisciati senza mai toccare muri e case
  constructor(P, nav, o = {}) {
    const passi = P => { const Q = [P[0].slice()], L = 1.5; let r = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = giro(a, b); let t = L - r; for (; t <= d; t += L) Q.push([a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d]); r = d - (t - L); } Q.push(P[P.length - 1].slice()); return Q; };
    // dove c'è qualcosa in mezzo alla strada, un pozzo o un tumulo, ci si gira attorno
    let Q = passi(P); const chiuso = p => ![[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].every(([a, b]) => nav.free(p[0] + a, p[1] + b)); { const O = []; for (let i = 0; i < Q.length; i++) { if (i < 3 || i > Q.length - 4 || !chiuso(Q[i])) { O.push(Q[i]); continue; } let j = i, k = i; while (k < Q.length - 4 && k - j < 5) { k++; if (chiuso(Q[k])) j = k; } const b = Math.min(Q.length - 1, j + 4), g = nav.path(...O[Math.max(0, O.length - 4)], ...Q[b]); if (g.length && O.length > 4) O.length -= 3; O.push(...g); i = b; } Q = passi(O); }
    const n = Q.length, B = [[1, 0], [.7, .7], [0, 1], [-.7, .7], [-1, 0], [-.7, -.7], [0, -1], [.7, -.7]];
    for (let g = 0; g < 26; g++) for (let i = 1; i < n - 1; i++) { let x = (Q[i - 1][0] + Q[i][0] * 2 + Q[i + 1][0]) / 4, z = (Q[i - 1][1] + Q[i][1] * 2 + Q[i + 1][1]) / 4; if (g % 2) for (const [a, b] of B) if (!nav.free(x + a * 1.9, z + b * 1.9)) { x -= a * .16; z -= b * .16; } if (nav.free(x, z) || !nav.free(...Q[i])) { Q[i][0] = x; Q[i][1] = z; } }
    this.Q = Q; this.n = n; const S = this.S = new Float32Array(n), W = this.W = new Float32Array(n).fill(V.galoppo); for (let i = 1; i < n; i++) S[i] = S[i - 1] + giro(Q[i - 1], Q[i]); this.L = S[n - 1];
    // velocità: piano nei borghi, piano nelle curve strette, poi spinta e frenata graduali
    for (let i = 0; i < n; i++) { const a = Q[Math.max(0, i - 3)], b = Q[i], c = Q[Math.min(n - 1, i + 3)], t = Math.abs(angDiff(Math.atan2(b[0] - a[0], b[1] - a[1]), Math.atan2(c[0] - b[0], c[1] - b[1]))), l = Math.max(1, (S[Math.min(n - 1, i + 3)] - S[Math.max(0, i - 3)]) / 2); if (t > .02) W[i] = Math.min(W[i], Math.max(4.5, Math.sqrt(V.curva * l / t))); for (const T of o.borghi || []) if (hyp(T[0], T[1], b[0], b[1]) < T[2]) W[i] = Math.min(W[i], V.borgo); }
    W[0] = o.v0 ?? 1.6; W[n - 1] = o.v1 ?? 1.2; for (let i = 1; i < n; i++) W[i] = Math.min(W[i], Math.sqrt(W[i - 1] ** 2 + 2 * V.spinta * (S[i] - S[i - 1]))); for (let i = n - 2; i >= 0; i--) W[i] = Math.min(W[i], Math.sqrt(W[i + 1] ** 2 + 2 * V.freno * (S[i + 1] - S[i])));
    this.T = new Float32Array(n); for (let i = 1; i < n; i++) this.T[i] = this.T[i - 1] + (S[i] - S[i - 1]) * 2 / (W[i] + W[i - 1]); this.dur = this.T[n - 1];
  }
  i(s) { const S = this.S; let a = 0, b = this.n - 2; while (a < b) { const m = (a + b + 1) >> 1; if (S[m] <= s) a = m; else b = m - 1; } return a; }
  // posizione, direzione, velocità e tempo al metro s
  a(s, o = {}) { const i = this.i(s), l = this.S[i + 1] - this.S[i] || 1, k = clamp((s - this.S[i]) / l), P = this.Q[i], Q = this.Q[i + 1], R = this.Q[Math.min(this.n - 1, i + 2)], O = this.Q[Math.max(0, i - 1)]; o.x = P[0] + (Q[0] - P[0]) * k; o.z = P[1] + (Q[1] - P[1]) * k; const ax = Q[0] - O[0], az = Q[1] - O[1], bx = R[0] - P[0], bz = R[1] - P[1]; o.y = Math.atan2(ax + (bx - ax) * k, az + (bz - az) * k); o.v = this.W[i] + (this.W[i + 1] - this.W[i]) * k; o.t = this.T[i] + (this.T[i + 1] - this.T[i]) * k; return o; }
}

// un cavaliere sul tracciato: d metri dietro al giocatore, davanti se d è negativo, l metri di lato. All'inizio rientra piano da dove si trova
class Posto {
  constructor(d, l) { this.d = d; this.l = l; this.k = 0; this.ox = this.oz = null; }
  muovi(u, dt) { const r = u.G.me.route; if (!r?.R) { u.corsa = null; return; } const R = r.R, s = r.s - this.d, q = R.a(clamp(s, 0, R.L), this.q ||= {}), c = Math.cos(q.y), n = Math.sin(q.y), nav = u.G.nav, largo = this.d < 0 && !r.terre.length ? 1 + 2.2 * sstep(R.L - 14, R.L, s) : 1, l = this.l * largo; /* all'arrivo chi sta davanti si scosta */
    this.k = damp(this.k, nav.free(q.x + c * l, q.z - n * l) ? 1 : .15, 2.5, dt); let x = q.x + c * l * this.k, z = q.z - n * l * this.k; if (this.ox == null) { this.ox = u.pos.x - x; this.oz = u.pos.z - z; }
    const m = Math.hypot(this.ox, this.oz); if (m > .001) { const f = Math.max(0, m - (1.5 + m * .8) * dt) / m; this.ox *= f; this.oz *= f; } x += this.ox; z += this.oz;
    u.vx = (x - u.pos.x) / Math.max(dt, .001); u.vz = (z - u.pos.z) / Math.max(dt, .001); u.pos.x = x; u.pos.z = z; const v = Math.hypot(u.vx, u.vz), y = v > .6 ? Math.atan2(u.vx, u.vz) : q.y; u.yaw += angDiff(u.yaw, y) * (1 - Math.exp(-5 * dt)); }
}

export const Viaggi = {
  // chi è in viaggio non si può attaccare e non attacca
  inViaggio(u) { const r = this.me?.route; return !!r && (u === this.me || !!u.corsa || u.owner && this.inViaggio(u.owner) || u.mounted && u.band === this.me.band); },
  // le destinazioni da un punto della terra in cui si è: distanza, durata, prezzo, livello che serve
  rotte(x = this.me.pos.x, zz = this.me.pos.z) {
    const S = this.sv, id = this.world.id, qui = fermate(S.realm).filter(f => f.z === id).sort((a, b) => hyp(a.x, a.zz, x, zz) - hyp(b.x, b.zz, x, zz))[0];
    return fermate(S.realm).filter(f => f.id !== qui?.id).map(f => { const Z = terre(id, f.z, S.realm); if (!Z) return null; let m = 0, da = [x, zz], ok = 1; const tr = Z.map((z, i) => { const p = i < Z.length - 1 ? porta(z, Z[i + 1]) : null, a = p ? soglia(p, 2) : [f.x, f.zz], P = percorso(z, da, a); if (!P) { ok = 0; return []; } m += lungo(P); if (p) da = soglia(porta(Z[i + 1], z), 7); return P; }); if (!ok) return null; const lv = f.z === S.realm ? 1 : Math.max(1, apre(ZONES[f.z])); return { ...f, terre: Z, P: tr[0], m: Math.round(m), t: m / V.media + 5 * Z.length, c: Math.round(V.fisso + m * V.metro + (Z.length - 1) * V.confine), lv, chiusa: S.lv < lv }; }).filter(Boolean).sort((a, b) => a.terre.length - b.terre.length || a.m - b.m);
  },
  rideCost(p) { return this.rotte().find(r => r.n === p[0])?.c ?? 0; },
  // si parte: p è una destinazione di rotte()
  ride(p) {
    const me = this.me, S = this.sv; if (!p) return; if (p.chiusa) return this.ui.toast(Tx`Troppo pericoloso prima del livello ${p.lv}`); if (S.gold < p.c) return this.ui.toast(Tx('Non hai abbastanza monete')); if (me.combat > 0) return this.ui.toast(Tx('Non mentre combatti'));
    const r = { n: p.n, f: p, terre: p.terre.slice(1), s: 0, t: 0, fatti: 0, tot: p.m }; if (!this.tracciato(r)) return this.ui.toast(Tx('La strada è interrotta')); S.gold -= p.c; this.snd.play('monete'); this.sella(r); this.ui.closeAll(); this.save();
    this.ui.toast(Tx`In viaggio per ${p.n}. ${this.tasti.frase(Tx('Premi {salta} per scendere'))}`);
  },
  // il tracciato nella terra in cui si è: dalla sella alla strada, lungo la strada, e dalla strada allo stalliere o alla porta
  tracciato(r) {
    const me = this.me, W = this.world, id = W.id, nav = this.nav, f = r.f, oltre = r.terre[0], p = oltre && porta(id, oltre), st = !p && this.npcs.find(n => n.role === 'stable' && n.place === f.n); const da = [me.pos.x, me.pos.z]; let a = p ? soglia(p, 2.4) : st ? [st.x + Math.sin(st.ry) * 3.4, st.z + Math.cos(st.ry) * 3.4] : [f.x, f.zz], P = percorso(id, da, p ? [p[0], p[1]] : [f.x, f.zz]); if (!P) return null;
    if (!p && !st) { let i = P.length - 1; while (i > 1 && hyp(...P[i], f.x, f.zz) < 13) i--; P = P.slice(0, i + 1); a = P[i]; }
    // dove lasciare o prendere la strada: il punto che accorcia di più, purché ci passi un cavallo
    const largo = (q, w) => { const d = giro(q, w) || 1, c = (w[1] - q[1]) / d, n = -(w[0] - q[0]) / d; return [0, 1.2, -1.2].every(k => nav.line(q[0] + c * k, q[1] + n * k, w[0] + c * k, w[1] + n * k)); };
    const innesto = (q, L) => { let b = -1, bc = 1e9, s = 0; for (let i = 0; i < L.length; i++) { if (i) s += giro(L[i - 1], L[i]); if (s > 95) break; const d = giro(q, L[i]); if (d < 60 && d * 1.15 - s < bc && largo(q, L[i])) { bc = d * 1.15 - s; b = i; } } if (b >= 0) return [q, ...L.slice(b)]; s = 0; let i = 0; while (i < L.length - 1 && s < 42) { i++; s += giro(L[i - 1], L[i]); } const g = nav.path(...q, ...L[i]); return [q, ...g, ...L.slice(i + 1)]; };
    P = innesto(da, P); if (!p && st) P = innesto(a, P.slice().reverse()).reverse(); else P[P.length - 1] = a;
    r.R = new Rotta(P, nav, { v0: r.fatti ? 7 : 1.6, v1: p ? 8 : 1.2, borghi: (PLACES[id] || []).filter(q => q[4] === 'cap' || q[4] === 'vil').map(q => [q[1], q[2], q[3] * .8]) }); r.s = 0; return r.R;
  },
  // tutti in sella, in colonna per due
  sella(r) { const me = this.me; this.autoR = false; this.stick = null; me.auto = false; me.target = null; if (me.sit) this.stand(me); if (me.cast) this.cb.stopCast(me); this.mount(me, true); if (!me.mounted) return; for (const u of this.compagni()) if (u.sit) this.stand(u); me.route = r; me.corsa = new Posto(0, 0); r.att = 0; this.camV = 0; },
  compagni() { return [...this.me.band.units.filter(u => u !== this.me), ...this.allies()].filter(u => !u.dead && !u.gone); },
  routeTick(dt) {
    const me = this.me, r = me.route, R = r.R; me.mx = me.mz = 0; if (!me.mounted) { me.route = me.corsa = null; return; } if (r.via) return;
    if (!me.body.horse?.mesh && (r.att += dt) < 3) return; // il cavallo non è ancora pronto
    const q = R.a(r.s, r.q ||= {}); r.v = Math.max(1.2, q.v); r.s = Math.min(R.L, r.s + r.v * dt); r.t += dt;
    let i = 0; for (const u of this.compagni()) { const f = i >> 1, d = f ? 5.8 + 3.6 * f : -4.4, l = i++ % 2 ? -1.25 : 1.25; /* una coppia fa strada, gli altri dietro la telecamera */ if (u.corsa || !u.mounted || r.s < d) continue; const p = R.a(Math.min(R.L, r.s - d), this._rq ||= {}), g = hyp(u.pos.x, u.pos.z, p.x, p.z); if (g < 26 && this.nav.line(u.pos.x, u.pos.z, p.x, p.z) || r.t > 7 || g > 45) { u.corsa = new Posto(d, l); if (g > 26) u.corsa.ox = u.corsa.oz = 0; } }
    if (this.drag) this.camV = 2.5; else if ((this.camV = (this.camV || 0) - dt) <= 0) this.cy += angDiff(this.cy, me.yaw) * (1 - Math.exp(-1.3 * dt)); // la visuale torna da sola, dopo un po' che non la si tocca
    if (r.s >= R.L - .3) r.terre.length ? this.varca(r) : this.arrivo(r);
  },
  arrivo(r) { const me = this.me; me.route = null; this.mount(me, false); this.ui.toast(Tx`Arrivi a ${r.n}`); this.save(); },
  // la porta fra due terre: si carica l'altra e si riprende il galoppo
  async varca(r) {
    const me = this.me, id = this.world.id, z = r.terre[0], p = porta(z, id); r.via = 1; r.fatti += r.R.L; this.save(); await this.enter(z, [...soglia(p, 7), 1e3, p[2]]); if (this.world.id !== z || this.me === me || this.me.dead) return;
    const n = { ...r, via: 0, terre: r.terre.slice(1), R: null, q: null, s: 0 }; if (this.tracciato(n)) { this.sella(n); this.save(); }
  },
  inSella() { this.ui.toast(`${Tx('Sei in viaggio')}. ${this.tasti.frase(Tx('Premi {salta} per scendere'))}`, 1); },
  // quanto manca, in secondi, e quanta strada è fatta, da 0 a 1
  resta() { const r = this.me.route, q = r.R.a(r.s, {}); let m = 0; if (r.terre.length) m = Math.max(0, r.tot - r.fatti - r.R.L); return { s: r.R.dur - q.t + m / V.media + 4 * r.terre.length, k: clamp((r.fatti + r.s) / Math.max(1, r.fatti + r.R.L + m)) }; },
};

// ---------- la finestra dello stalliere ----------
export const Stalla = {
  stallaH(u) {
    const G = this.G, S = G.sv, id = G.world.id, L = this.rot = G.rotte(), N = G.world.Z.size, pos = (x, z) => `left:${((x / N / .9 + .5) * 100).toFixed(1)}%;top:${((z / N / .9 + .5) * 100).toFixed(1)}%`, lato = x => x / N / .9 > .3 ? 'dx' : x / N / .9 < -.3 ? 'sx' : '', no = r => r.chiusa || S.gold < r.c;
    const riga = r => `<div class="it ${r.chiusa ? 'lk' : ''}" data-ro="${r.id}"><div><b>${r.n}</b><small>${r.chiusa ? Tx`Dal livello ${r.lv}` : r.k === 'gat' ? Tx`${orologio(r.t)} di galoppo, fino al confine` : Tx`${orologio(r.t)} di galoppo`}</small></div><button class="b s pri" data-ri="${r.n}" ${no(r) ? 'disabled' : ''}>${D.coins(r.c)}</button></div>`;
    const gr = {}; for (const r of L) (gr[r.z] ||= []).push(r); const usc = [...new Set(L.filter(r => r.terre.length > 1).map(r => r.terre[1]))].map(z => [z, porta(id, z)]);
    return `<p class="dim">${Tx('Scegli dove andare. Il cavallo segue la strada da solo, il gruppo viene con te, e per via nessuno vi disturba.')} ${D.coinH(S.gold)}</p><div class="stalla"><div class="rmap"><canvas id="rmap" width="900" height="900"></canvas>${L.filter(r => r.z === id).map(r => `<button class="fer ${r.k} ${lato(r.x)}" style="${pos(r.x, r.zz)}" data-ri="${r.n}" data-ro="${r.id}" ${no(r) ? 'disabled' : ''}><i></i><span>${r.n}</span></button>`).join('')}<span class="fer qui ${lato(u.pos.x)}" style="${pos(u.pos.x, u.pos.z)}"><i></i><span>${Tx('Sei qui')}</span></span>${usc.map(([z, p]) => `<span class="fer usc ${lato(p[0])}" style="${pos(p[0], p[1])}"><i></i><span>${ZONES[z].n}</span></span>`).join('')}</div><div class="lst">${Object.keys(gr).map(z => `<h3>${ZONES[z].n}</h3>${gr[z].map(riga).join('')}`).join('')}</div></div>`;
  },
  // la carta: il disegno della terra, le rotte tratteggiate, quella scelta in oro
  stallaD(sel) {
    const c = document.getElementById('rmap'); if (!c) return; const G = this.G, x = c.getContext('2d'), w = c.width, N = G.world.Z.size, k = w / N / .9, P = p => [p[0] * k + w / 2, p[1] * k + w / 2], m = w / .9; x.clearRect(0, 0, w, w); x.drawImage(this.mapImg(), (w - m) / 2, (w - m) / 2, m, m); x.fillStyle = '#1a120c66'; x.fillRect(0, 0, w, w); x.lineCap = x.lineJoin = 'round';
    const riga = (L, col, l, d) => { x.beginPath(); L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...P(p))); x.setLineDash(d); x.strokeStyle = col; x.lineWidth = l; x.stroke(); x.setLineDash([]); };
    const R = this.rot || []; for (const r of R) riga(r.P, '#0c0806c0', 11, []); for (const r of R) riga(r.P, r.chiusa ? '#b8a88a70' : '#f0dcb0', 5, [3, 13]); const r = R.find(q => q.id === sel); if (r) { riga(r.P, '#1a0e04', 15, []); riga(r.P, '#ffc24a', 8, []); }
  },
  // evidenzia la rotta sotto il puntatore, o quella raggiunta con la tastiera
  stallaV(P) { const f = e => { const id = e.target.closest?.('[data-ro]')?.dataset.ro; if (id === this.roS) return; this.roS = id; this.stallaD(id); for (const q of P.querySelectorAll('[data-ro]')) q.classList.toggle('sel', q.dataset.ro === id); }; this.roS = undefined; P.onpointerover = P.onfocusin = f; this.stallaD(); },
};
