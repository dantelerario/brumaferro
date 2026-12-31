// Il cavallo proprio: si compra da uno stalliere, dal livello massimo, scegliendo il mantello da un'anteprima che gira.
// Vetrina disegna i cavalli fuori scena, con il motore del gioco e una luce fissa. Scuderia entra in Game, Scelta nell'interfaccia.
import { Tx } from './lingua.js';
import { THREE, U, TONI } from './gfx.js';
import { REALMS } from './zones.js';
import { CAVALLI } from './cavallo.js';
import { Actor, getModel } from './models.js';
import { CAVALLO as C } from './bilancio.js';
import * as D from './data.js';

export const MANTELLI = {
  baio: [Tx('Baio'), Tx('Castano scuro, crini neri, quattro calze bianche. Quello che tutti disegnano da bambini.')],
  sauro: [Tx('Sauro'), Tx('Rosso dalle orecchie alla coda. Al tramonto non lo trovi più.')],
  morello: [Tx('Morello'), Tx('Nero, con una stella in fronte. Di notte resta solo la stella.')],
  grigio: [Tx('Grigio pomellato'), Tx('Ogni anno un po’ più chiaro, come chi lo monta.')],
  palomino: [Tx('Palomino'), Tx('Oro vecchio e crini chiari. Ti vedono da lontano, anche quelli che non dovrebbero.')],
  falbo: [Tx('Falbo'), Tx('Color sabbia, con la riga scura sul dorso. Il mantello dei cavalli antichi.')],
  roano: [Tx('Roano'), Tx('Peli bianchi fra i rossi. Sembra impolverato anche appena lavato.')],
  pezzato: [Tx('Pezzato'), Tx('Bianco e bruno. Nessuna macchia è uguale all’altra, e ne va fiero.')],
};

// ---------- la vetrina ----------
// durante il disegno le uniformi comuni prendono valori fissi, così il mantello si giudica alla stessa luce di giorno, di notte e sotto la pioggia
const LUCE = { uFogP: [0, 0, 0, 0], uShd: 0, uWet: 0, uSnow: 0, uNite: 0, uRain: 0, uHaze: 0, uLMp: [0, 0, 0, 0], uRimK: .8, uFill: [.42, .41, .40], uRim: [.42, .46, .56], uSunCol: [.9, .8, .66], uSun: [.45, .72, .53] };
class Vetrina {
  constructor(r) {
    this.r = r; const s = this.s = new THREE.Scene(); s.environmentIntensity = .42; const sole = this.sole = new THREE.DirectionalLight(0xfff0dc, 3); sole.position.set(4.5, 7.2, 5.3); sole.castShadow = true; const o = sole.shadow; o.mapSize.set(1024, 1024); o.bias = -.0003; o.normalBias = .035; Object.assign(o.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 1, far: 20 }); sole.target.position.set(0, 1.1, 0);
    // lo stesso numero di luci del gioco: così la scheda grafica riusa i programmi già pronti
    s.add(sole, sole.target, new THREE.HemisphereLight(0xc4cbdc, 0x6a543c, 1.15), ...Array.from({ length: 9 }, () => new THREE.PointLight(0xffffff, 0, 14, 1.6))); this.cam = new THREE.PerspectiveCamera(26, 1, .5, 30);
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, uExp: { value: 1.12 } }, vertexShader: 'varying vec2 v; void main(){ v=vec2(uv.x,1.-uv.y); gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 v; uniform sampler2D t; uniform float uExp; ${TONI} void main(){ vec4 q=texture2D(t,v); if(q.a<.004||isnan(q.r+q.g+q.b)){ gl_FragColor=vec4(0.); return; } vec3 c=pow(tm(clamp(q.rgb/q.a,vec3(0.),vec3(400.))),vec3(1./2.35)); c=mix(vec3(lum(c)),c,1.12); c=clamp(mix(c,c*c*(3.-2.*c),.42),0.,1.); gl_FragColor=vec4(c,q.a); }` });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); this.q.frustumCulled = false; this.p = new THREE.Scene(); this.p.add(this.q); this.pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.rt = {}; this.coda = Promise.resolve();
  }
  // un cavallo su una tela, visto dall'angolo a e da d metri. Un disegno per volta
  foto(corpo, tela, a, d = 6.7) { return this.coda = this.coda.then(() => this._foto(corpo, tela, a, d)).catch(e => console.warn('vetrina', e)); }
  async _foto(corpo, tela, a, d) {
    const { r, s, cam } = this, w = tela.width, h = tela.height, k = w + 'x' + h, T = this.rt[k] ||= { a: new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }), b: new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }), d: new Uint8Array(w * h * 4) };
    corpo.g.position.set(0, 0, 0); corpo.g.rotation.y = 0; s.add(corpo.g); s.environment = this.amb?.() || null; cam.aspect = w / h; cam.position.set(Math.sin(a) * d, 1.8, Math.cos(a) * d); cam.lookAt(0, 1.16, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const prima = {}, v = U.uInvV.value.clone(), rt0 = r.getRenderTarget(), col = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(); for (const n in LUCE) { const q = U[n], x = LUCE[n]; if (typeof x === 'number') { prima[n] = q.value; q.value = x; } else { prima[n] = q.value.clone(); q.value.fromArray(x); } } U.uSun.value.normalize(); U.uInvV.value.setFromMatrix4(cam.matrixWorld);
    try { r.setClearColor(0, 0); r.setRenderTarget(T.a); r.clear(); r.render(s, cam); this.m.uniforms.t.value = T.a.texture; r.setRenderTarget(T.b); r.clear(); r.render(this.p, this.pc); }
    finally { for (const n in LUCE) typeof LUCE[n] === 'number' ? U[n].value = prima[n] : U[n].value.copy(prima[n]); U.uInvV.value.copy(v); r.setRenderTarget(rt0); r.setClearColor(col, al); corpo.g.removeFromParent(); }
    await r.readRenderTargetPixelsAsync(T.b, 0, 0, w, h, T.d); const x = tela.getContext('2d'), I = new ImageData(w, h); I.data.set(T.d); // ombra morbida sotto gli zoccoli, poi il cavallo
    const c = this.tmp ||= document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.getContext('2d').putImageData(I, 0, 0); x.clearRect(0, 0, w, h); const P = (X, Y, Z) => { const q = new THREE.Vector3(X, Y, Z).project(cam); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; }, [ox, oy] = P(0, 0, 0), R = h * .5 / Math.tan(cam.fov * Math.PI / 360) / d, sx = R * Math.hypot(1.25 * Math.sin(a), .5 * Math.cos(a)), sy = R * .3;
    x.save(); x.translate(ox, oy); x.scale(sx * 1.15, sy); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, '#000b'); g.addColorStop(.55, '#0007'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); x.drawImage(c, 0, 0);
  }
  // le miniature si fanno una volta sola per ogni colore di gualdrappa
  async mini(manto, tint, w = 232, h = 176) { const k = manto + tint; if (!(this.mn ||= {})[k]) { this.mn[k] = (async () => { const d = { quad: 'horse', tint, manto }; await getModel(d).need(1, 2); const a = new Actor(d, { seed: 2 }), t = document.createElement('canvas'); t.width = w; t.height = h; for (let i = 0; i < 40; i++) a.update(1 / 60, 0, 0, 20); await this.foto(a, t, 1.02, 5.8); a.dispose(); return t; })(); this.mn[k].catch(() => delete this.mn[k]); } return this.mn[k]; }
}

// ---------- regole ----------
export const Scuderia = {
  haCavallo() { return !!this.sv?.manto; },
  // il tasto del cavallo: solo chi ne ha uno può chiamarlo
  cavalca() {
    const me = this.me, S = this.sv; if (me.mounted) return this.mount(me, false); if (this.haCavallo()) return this.mount(me, true);
    this.ui.toast(S.lv < C.livello ? Tx`Non hai un cavallo tuo: lo vendono gli stallieri, dal livello ${C.livello}` : Tx('Non hai un cavallo tuo: lo vendono gli stallieri'));
  },
  compraCavallo(m) {
    const S = this.sv, L = S.cavalli ||= []; if (!CAVALLI.includes(m) || L.includes(m)) return false; if (S.lv < C.livello) { this.ui.toast(Tx`Serve il livello ${C.livello}`); return false; } if (S.gold < C.prezzo) { this.ui.toast(Tx('Non hai abbastanza monete')); return false; }
    S.gold -= C.prezzo; L.push(m); S.manto = m; this.snd.play('monete'); this.after(() => this.snd.play('mount'), 500); this.ui.banner(MANTELLI[m][0], Tx('Adesso è tuo')); this.ui.log(Tx`Hai comprato un cavallo: ${MANTELLI[m][0].toLowerCase()}`, 'loot'); this.ui.toast(this.tasti.frase(Tx('Chiamalo con {cavallo}'))); this.ui.dirty = true; this.ui.comandi(); this.save(); return true;
  },
  // fra quelli che si possiedono si cambia gratis
  usaCavallo(m) { const S = this.sv; if (!S.cavalli?.includes(m)) return false; S.manto = m; this.snd.play('ok'); this.save(); return true; },
};

// ---------- la finestra: chi si sceglie, quanto costa ----------
export const Scelta = {
  scudT(u) { return u.job === 'stable' ? this.tabs([['vi', Tx('Viaggi')], ['ca', Tx('Un cavallo tuo')]], this.stV || 'vi') : ''; },
  scudH() {
    const S = this.G.sv, m = this.cvS = CAVALLI.includes(this.cvS) ? this.cvS : S.manto || CAVALLI[0];
    return `<p class="dim">${Tx('Un cavallo tuo ti raggiunge dove vuoi, all’aperto, e la compagnia monta con te. Scegli con calma: qui non si fanno cambi.')} ${D.coinH(S.gold)}</p><div class="scud"><div class="mostra"><canvas id="cv3" width="960" height="720" role="img" aria-label="${Tx('Anteprima del cavallo')}"></canvas></div><div class="lst"><div class="mant">${CAVALLI.map(k => `<button class="b cv ${k === m ? 'sel' : ''}" data-scv="${k}" aria-pressed="${k === m}"><canvas width="232" height="176"></canvas><span>${MANTELLI[k][0]}</span>${S.manto === k ? `<small>${Tx('In uso')}</small>` : S.cavalli?.includes(k) ? `<small>${Tx('Tuo')}</small>` : ''}</button>`).join('')}</div><div id="cvP">${this.scudP(m)}</div></div></div>`;
  },
  scudP(m) {
    const S = this.G.sv, mio = S.cavalli?.includes(m), lv = S.lv < C.livello, manca = C.prezzo - S.gold;
    return `<h3>${MANTELLI[m][0]}</h3><p class="say">${MANTELLI[m][1]}</p><div class="row">${mio ? `<button class="b pri" data-scu="${m}" ${S.manto === m ? 'disabled' : ''}>${S.manto === m ? Tx('È il tuo cavallo') : Tx('Prendi questo')}</button>` : `<button class="b pri" data-scc="${m}" ${lv || manca > 0 ? 'disabled' : ''}>${Tx`Compra, ${D.coins(C.prezzo)}`}</button>`}</div>${mio ? '' : lv ? `<p class="goal">${Tx`Si vende solo a chi è arrivato al livello ${C.livello}.`}</p>` : manca > 0 ? `<p class="goal">${Tx`Ti mancano ${D.coins(manca)}.`}</p>` : ''}`;
  },
  scudDo(d, re) {
    const G = this.G; if (d.tab && this.open === 'talk') { this.stV = d.tab; re(); return true; } if (d.scv) { this.cvS = d.scv; for (const b of document.querySelectorAll('.mant .cv')) { const q = b.dataset.scv === d.scv; b.classList.toggle('sel', q); b.setAttribute('aria-pressed', q); } document.getElementById('cvP').innerHTML = this.scudP(d.scv); G.snd.play('ok'); return true; }
    if (d.scc) { if (G.compraCavallo(d.scc)) re(); return true; } if (d.scu) { if (G.usaCavallo(d.scu)) re(); return true; } return false;
  },
  // miniature e anteprima: gira piano da sola, si gira anche trascinando
  scudV(P) {
    const t = P.querySelector('#cv3'); if (!t) return; const G = this.G, V = this.vet ||= new Vetrina(G.r), tint = REALMS[G.sv.realm].col, x = t.getContext('2d'); V.amb = () => G.scene.environment; t._cv = 1; if (this.cvI) x.drawImage(this.cvI, 0, 0); // riaperta la finestra si riparte dall'ultima immagine
    for (const b of P.querySelectorAll('.mant .cv')) V.mini(b.dataset.scv, tint).then(c => b.querySelector('canvas').getContext('2d').drawImage(c, 0, 0)).catch(() => { });
    let a = this.cvA ?? .95, giu = 0, xx = 0, corpo = null, chi = '', occ = 0, last = performance.now(), dt = 0; t.onpointerdown = e => { giu = 1; xx = e.clientX; t.setPointerCapture(e.pointerId); }; t.onpointermove = e => { if (giu) { a -= (e.clientX - xx) * .011; xx = e.clientX; } }; t.onpointerup = t.onpointercancel = () => giu = 0;
    const giro = async now => {
      if (!t.isConnected) { corpo?.dispose(); return; } requestAnimationFrame(giro); dt += Math.min(.1, (now - last) / 1000); last = now; if (occ || dt < .03) return; occ = 1; const p = dt; dt = 0; if (!giu) a += p * .28; this.cvA = a;
      try { if (chi !== this.cvS) { chi = this.cvS; const n = new Actor({ quad: 'horse', tint, manto: chi }, { seed: 2, hq: true }), v = corpo; corpo = n; v?.dispose(); await n.m.need(1, 1); for (let i = 0; i < 30; i++) n.update(1 / 60, 0, 0, 4); } corpo.update(p, 0, 0, 4); if (corpo.mesh) { await V.foto(corpo, t, a); if (t.isConnected) this.cvI = t; } } catch (e) { console.warn('vetrina', e); } occ = 0;
    }; requestAnimationFrame(giro);
  },
};
