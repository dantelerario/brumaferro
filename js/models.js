// Magazzino dei modelli: scultura in worker, dettagli progressivi, istanze animate.
import { THREE, uber, toGeo } from './gfx.js';
import { HumanRig, QuadRig, SpiderRig, DragonRig, CorpoRig } from './rig.js';
import { quadInfo, spiderInfo } from './beast.js';
import { cavalloInfo, OS } from './cavallo.js';
import { CavalloRig } from './andature.js';
import { RACES, impugna, lunga } from './char.js';
import { PIANI } from './corpi.js';
import { sculptAny } from './mostri.js';
export { sculptAny };
import { bake } from './sdf.js';
import { put, mm, mv } from './algebra.js';
import { clamp } from './util.js';

// dettaglio: 0 vicino, 1 a mezza distanza, 2 lontano, 3 vicinissimo (il giocatore e chi gli sta addosso)
const LODS = [1.32, 2.5, 4.4, 1.19]; let W = [], jobs = new Map(), jid = 1, q = [];
// I worker non leggono la importmap: dopo un aggiornamento si rinfresca la copia dei moduli che usano, così non si mescolano versioni
const MODW = 'worker mostri char volto testa mano capelli forme sdf util arms arsenale beast cavallo drago corpi algebra classi classi3 lingua'.split(' ');
async function rinfresca() { const v = window.V; try { if (localStorage.getItem('brumaferro:v') === v) return; await Promise.all(MODW.map(m => fetch(new URL(`./${m}.js`, import.meta.url), { cache: 'reload' }))); localStorage.setItem('brumaferro:v', v); } catch { } }
export async function initPool() { await rinfresca(); const n = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 1)); try { for (let i = 0; i < n; i++) { const w = new Worker(new URL('./worker.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' }); w.busy = null; w.onmessage = e => { const { id, g, err } = e.data, j = jobs.get(id); jobs.delete(id); w.busy = null; w.ok = 1; if (j) err ? j.no(err) : j.ok(g); pump(); }; w.onerror = () => { const b = w.busy; W = W.filter(x => x !== w); if (b) { q.unshift(b); w.busy = null; } pump(); }; W.push(w); } } catch { W = []; } }
function pump() { q.sort((a, b) => a.pr - b.pr); if (!W.length) { const j = q.shift(); if (j) setTimeout(() => { const d = j.d, s = sculptAny(d, j.lod); j.ok(bake(s.S, s.rigW, j.lod)); pump(); }, 0); return; } for (const w of W) { if (w.busy || !q.length) continue; const j = q.shift(), id = jid++; jobs.set(id, j); w.busy = j; w.postMessage({ id, d: j.d, lod: j.lod }); } }
const job = (d, lod, pr) => new Promise((ok, no) => { q.push({ d, lod, pr, ok, no }); pump(); });

const cache = new Map();
// Materiale dei personaggi. Le tinte sono schiarite e il metallo è meno cupo; un riempimento che segue la luce dell'ora (uFill) li stacca dal fondo;
// il contorno da lontano si allarga e si spegne, così non sfarfalla; sottoterra la luce delle fonti vicine è limitata, così non bruciano di bianco.
// k: nemico da segnalare con un filo di colore, uno dei tre regni oppure 'mob'
const OSTE = { dun: [.62, .26, .95], wea: [1, .6, .14], ska: [.2, .72, .95], mob: [.95, .2, .1] }, PERS = { rim: 0, metal: .62, fragPars: 'uniform vec4 uHost;', frag: '{ diffuseColor.rgb=max(diffuseColor.rgb,vec3(0.)); float _l=dot(diffuseColor.rgb,vec3(.3,.5,.2)); diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.72,smoothstep(.25,.75,_l)),pow(diffuseColor.rgb,vec3(.8))*(1.22-.3*vMat.x),(.3+.7*uRimK)*smoothstep(.62,.18,_l)); }',
  lights: 'if(uLMp.z>0.){ vec3 _d=reflectedLight.directDiffuse; float _m=max(_d.r,max(_d.g,_d.b)), _k=1./(1.+max(_m-.16,0.)*2.6); reflectedLight.directDiffuse=mix(_d,vec3(dot(_d,vec3(.3,.5,.2))),.35*(1.-_k))*_k; reflectedLight.directSpecular*=_k*.6; }',
  out: `float nv=max(dot(V,normal),0.), nr=1.-smoothstep(16.,44.,length(vViewPosition)), ed=pow(1.-nv,mix(1.5,3.,nr)); vec3 kd=diffuseColor.rgb;
 outgoingLight+=uRim*uRimK*ed*mix(.3,1.5,nr)*(.25+.75*up)*(.35+kd)*vMat.z; outgoingLight+=kd*uFill*(.3+.4*up+.3*nv)*(.35+.65*vMat.z); { vec3 _o=outgoingLight-totalEmissiveRadiance; float _m=max(_o.r,max(_o.g,_o.b)), _t=.34; if(_m>_t) _o*=(_t+(_m-_t)/(1.+(_m-_t)*mix(1.8,.9,vMat.x)))/_m; float _y=dot(_o,vec3(.3,.55,.15)); _o=max(vec3(0.),mix(vec3(_y),_o,1.+.12*(1.-vMat.x)*smoothstep(.05,.4,_y))); outgoingLight=_o+totalEmissiveRadiance; } outgoingLight+=uHost.rgb*uHost.a*ed*mix(.55,1.,nr)*(.4+.6*up);` };
// retino ordinato 4 x 4: sfuma senza ordinare le superfici e senza rifare le ombre
const VELO = ` { ivec2 q = ivec2(gl_FragCoord.xy) & 3; int a = q.x ^ q.y; float b = float(((a & 1) << 3) | ((q.y & 1) << 2) | ((a & 2)) | ((q.y & 2) >> 1)) + .5; if (b / 16. > uVelo) discard; }`;
export const charMat = (k = '', v = 0) => (charMat.m ||= {})[v ? k + '#' + v : k] ||= (() => { const c = OSTE[k]; return uber({ ...PERS, ...(v ? { frag: (PERS.frag || '') + VELO, fragPars: (PERS.fragPars || '') + ' uniform float uVelo;' } : 0), uniforms: { uVelo: { value: [1, .72, .46, .28, .15][v] }, uHost: { value: new THREE.Vector4(...(c || [0, 0, 0]), c ? (k === 'mob' ? .36 : .62) : 0) } } }); })();
let ghost = null; export const ghostMat = () => ghost ||= (() => { const m = uber({ rim: 1.6, transparent: true, ghost: 1 }); m.opacity = .34; m.depthWrite = false; return m; })();
export const keyOf = d => JSON.stringify(d, Object.keys(d).sort());
let epoca = 0; // a ogni viaggio si liberano i modelli non usati nelle ultime due terre
export function sfoltisci() { epoca++; for (const [k, m] of cache) if (m.ep < epoca - 1 && !m.req.some((r, l) => r && !m.geo[l])) { for (const g of m.geo) g?.dispose(); cache.delete(k); } return cache.size; }
export function getModel(d, pr = 5) { const k = keyOf(d); let m = cache.get(k); if (!m) { m = { d, geo: [null, null, null, null], use: 0, wait: [], req: [0, 0, 0, 0] }; cache.set(k, m); } m.ep = epoca; m.need = (l, p = pr) => { if (m.geo[l] || m.req[l]) return m.req[l] || Promise.resolve(); return m.req[l] = job(d, LODS[l], p).then(g => { m.geo[l] = toGeo(g); m.geo[l].boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2); }); }; return m; }
export async function preload(list, prog) { let n = 0; await Promise.all(list.map(d => getModel(d).need(1, 1).then(() => prog && prog(++n / list.length)))); }

// distanze di dettaglio per qualità: modello pieno, medio; oltre c'è il leggero. FINE: fino a che distanza il giocatore usa il modello finissimo
const DIST = [[7, 18], [9.5, 26], [13, 34], [18, 48]], FINE = [8, 10, 13, 22]; let DQ = DIST[2], FQ = FINE[2]; export const dettaglio = q => { DQ = DIST[q]; FQ = FINE[q]; };
// le ombre usano il modello leggero: la sagoma a terra è la stessa. Il motore ha già scelto cosa disegnare quando passa alle ombre, quindi lo scambio dura solo quel momento
const CORPI = new Set(); export function ombreLeggere(r) { const sm = r.shadowMap, f = sm.render; sm.render = (l, s, c) => { for (const a of CORPI) { a._g = a.mesh.geometry; a.mesh.geometry = a.m.geo[2] || a.m.geo[1] || a._g; } f.call(sm, l, s, c); for (const a of CORPI) a.mesh.geometry = a._g; }; }
// sella: punto d'appoggio sul cuoio; altezza del sedere sul corpo in piedi; mezza larghezza del cavallo e del piede; piede avanti; quanto è tesa la gamba
const SELLA = { p: [0, 1.672, -.045], sede: .86, fianco: .375, piede: .07, avanti: .1, tesa: .9 };
const EQUI = { horse: 1, mule: .86 }; // grandezza rispetto al disegno
export class Actor { // corpo visibile di un'unità
  constructor(d, o = {}) { this.d = d; this.m = getModel(d); this.sc = (EQUI[d.quad] || (d.quad || d.spider ? 1 : RACES[d.race].s)) * (d.sc || 1); const seed = o.seed || Math.random() * 10; this.rig = d.quad === 'dragon' ? new DragonRig(quadInfo('dragon'), seed) : EQUI[d.quad] ? new CavalloRig(cavalloInfo(), seed) : d.quad ? new QuadRig(quadInfo(d.quad), seed) : typeof d.spider === 'string' ? new CorpoRig(d, seed) : d.spider ? new SpiderRig(spiderInfo(), seed) : new HumanRig(d.race, d.sex, d.st || 'free', seed); this.g = new THREE.Group(); this.lod = -1; this.hq = !!o.hq; this.mesh = null; this.m.need(1); this.m.need(2, 8); this.acc = 0; this.fr = Math.floor(Math.random() * 4); this.h = (d.quad ? this.rig.head[1] + .3 : d.spider ? PIANI[d.spider]?.h || 1.2 : 1.92 + (/antler|leafcrown|icecrown/.test(d.cls) ? .2 : 0)) * this.sc; }
  setLod(l) { if (l === 0 && this.hq && this.fino) l = 3; let g = this.m.geo[l]; if (!g) { this.m.need(l, l === 3 ? 4 : l === 0 ? 3 : 2); g = l === 3 && this.m.geo[0] || this.m.geo[1] || this.m.geo[2] || this.m.geo[0]; } if (!g) return false; if (!this.mesh) { this.mesh = new THREE.SkinnedMesh(g, this.gh ? ghostMat() : charMat(this.foe, this.vl)); this.mesh.bindMode = 'detached'; this.mesh.bind(this.rig.skel, new THREE.Matrix4()); this.mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), Math.max(2.6, (g.boundingSphere?.radius || 0) * 1.3)); this.mesh.frustumCulled = true; CORPI.add(this); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.scale.setScalar(this.sc); this.g.add(this.mesh); } else if (this.mesh.geometry !== g) this.mesh.geometry = g; return true; }
  ghost(v) { if (this.gh === v) return; this.gh = v; if (this.mesh) { this.mesh.material = v ? ghostMat() : charMat(this.foe, this.vl); this.mesh.castShadow = !v; } }
  // velo da 0 (pieno) a 4 (quasi trasparente): per chi si mette fra la telecamera e il giocatore
  velo(n) { if ((this.vl || 0) === n) return; this.vl = n; if (this.mesh && !this.gh) this.mesh.material = charMat(this.foe, n); if (this.horse) this.horse.velo(n); }
  oste(k = '') { if (this.foe === k) return; this.foe = k; if (this.mesh && !this.gh) this.mesh.material = charMat(k, this.vl); }
  ride(on, tint, manto = 'baio') { if (!this.rig.J) return; if (on && this.horse && this.horse.d.manto !== manto) { this.horse.dispose(); this.horse = null; } if (on && !this.horse) { const d = { quad: 'horse', tint, manto }; getModel(d).need(1, 1); /* prima un cavallo per tutti, poi i dettagli */ this.horse = new Actor(d, { hq: this.hq }); this.g.add(this.horse.g); } if (this.horse) this.horse.g.visible = !!on; if (!on) this.rig.ride = 0; this.mnt = on; }
  // di quanto la sella solleva chi cavalca, senza gli scossoni del galoppo
  get rialzo() { return this.mnt ? SELLA.p[1] - SELLA.sede * this.sc : 0; }
  update(dt, vx, vz, dist, vis = true, wy = 0) { if (this._im !== this.d) { this._im = this.d; if (this.rig.dita) { this.rig.tiene = impugna(this.d); this.rig.lunga = lunga(this.d); } } this.fino = dist < FQ * (this.fino ? 1.1 : 1); { const l = this.liv ?? 1, k = [l === 0 ? 1.1 : 1, l < 2 ? 1.08 : 1]; this.setLod(this.liv = dist < DQ[0] * k[0] ? 0 : dist < DQ[1] * k[1] ? 1 : 2); } if (this.mesh) this.mesh.visible = vis; this.fr++; const sk = !vis ? 8 : this.fuori && dist > 6 ? 3 : dist < 30 ? 1 : dist < 60 ? 2 : 3; this.acc += dt; if (this.fr % sk) return; const s = 1 / this.sc, d = Math.min(this.acc, .1); this.acc = 0; if (this.mnt) { this.horse.update(d, vx, vz, dist, vis, wy); if (this.rig.ride = this.horse.mesh ? 1 : 0) { this.rig.ph = this.horse.rig.ph; this.monta(); } } /* finché il cavallo non è scolpito si resta a terra */ this.rig.update(d, vx * s, vz * s, wy); if (this.mesh) { this.mesh.rotation.y = this.rig.spinY || 0; } if (this.mesh) { if (this.rig.ride) this.mesh.position.set(...this.rig.sella.su); else this.mesh.position.set(0, 0, 0); } if (this.rig.ride) this.briglia(); }
  // in sella: il bacino poggia sul cuoio e segue la schiena del cavallo, i piedi scendono fuori dai fianchi. Le misure dipendono dalla statura, così vale per ogni popolo
  monta() { const r = this.rig, M = this.horse.rig.skel.boneMatrices, s = this.sc, [sx, sy, sz] = SELLA.p, pt = (x, y, z) => [M[16] * x + M[20] * y + M[24] * z + M[28], M[17] * x + M[21] * y + M[25] * z + M[29], M[18] * x + M[22] * y + M[26] * z + M[30]], c = pt(sx, sy, sz), su = [c[0], c[1] - SELLA.sede * s, c[2]], qui = p => p.map((v, i) => (v - su[i]) / s);
    const X = SELLA.fianco + SELLA.piede * s, av = SELLA.avanti * s, gi = Math.sqrt(Math.max(.01, (r.legLen * SELLA.tesa * s) ** 2 - (X - r.J.hx * s) ** 2 - av * av)), y = sy + (r.J.thigh[1] - SELLA.sede) * s - gi, z = sz + av; this.staf = [X, y - .1 * s, z + .055 * s];
    r.sella = { su, piedi: [qui(pt(X, y, z)), qui(pt(-X, y, z))], mani: [1, -1].map(q => qui(pt(q * .075, sy + .1 + .12 * s, .27))), rolla: Math.asin(clamp(-M[20], -.5, .5)), becca: Math.asin(clamp(M[22], -.5, .5)) }; }
  // staffe sotto le suole e redini nella mano sinistra
  briglia() { const M = this.horse.rig.skel.boneMatrices, b = this.horse.rig.bind, R = [0, 1, 2, 4, 5, 6, 8, 9, 10].map(i => M[16 + i]), pt = p => { const q = mv(R, p); return [q[0] + M[28], q[1] + M[29], q[2] + M[30]]; }, k = clamp(this.sc, .85, 1.2) * 1.15, [x, y, z] = this.staf; for (const s of [1, -1]) put(M, OS.staffe + (s > 0 ? 0 : 1), mm(R, [0, 0, -k, 0, k, 0, k, 0, 0]), pt([s * x, y + .115 * k, z]), b[OS.staffe + (s > 0 ? 0 : 1)]); const h = this.rig.hand.L, u = this.rig.sella.su; put(M, OS.redini, R, h.map((v, i) => v * this.sc + u[i]), b[OS.redini]); }
  // punto del corpo in coordinate mondo
  at(k, out) { const r = this.rig, p = k === 'head' ? r.head : k === 'L' ? r.hand.L : k === 'chest' ? [0, r.head[1] * .75, 0] : r.hand.R, s = this.sc; out.set(p[0] * s, p[1] * s, p[2] * s); if (this.mesh) out.add(this.mesh.position); const ry = this.g.rotation.y + (r.spinY || 0), c = Math.cos(ry), n = Math.sin(ry), x = out.x; out.x = this.g.position.x + x * c + out.z * n; out.z = this.g.position.z - x * n + out.z * c; out.y += this.g.position.y; return out; }
  tip(k, L, out) { const r = this.rig, p = r.hand[k], d = r.hand[k + 'd'], s = this.sc; out.set((p[0] + d[0] * L) * s, (p[1] + d[1] * L) * s, (p[2] + d[2] * L) * s); if (this.mesh) out.add(this.mesh.position); const ry = this.g.rotation.y + (r.spinY || 0), c = Math.cos(ry), n = Math.sin(ry), x = out.x; out.x = this.g.position.x + x * c + out.z * n; out.z = this.g.position.z - x * n + out.z * c; out.y += this.g.position.y; return out; }
  dispose() { CORPI.delete(this); this.g.removeFromParent(); this.rig.skel.dispose(); this.horse?.dispose(); }
}
