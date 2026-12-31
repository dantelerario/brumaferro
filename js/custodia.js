// Custodia: i personaggi si salvano nel browser; qui si copiano in un file e da un file si riprendono.
import { Tx, LOCALE } from './lingua.js';
import * as D from './data.js';
import { ZONES, REALMS, RK } from './zones.js';
import { esc } from './ui.js';
import { CODICE, azione } from './tasti.js';
import { CAVALLI } from './cavallo.js';
const FORMATO = 1, ora = ms => ms ? new Date(ms).toLocaleString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : Tx('data sconosciuta'), oggi = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
const chiE = c => Tx`${c.base ? D.BASI[c.base].n : D.CLASS[c.cls].n}, livello ${c.lv}`;

// ---------- lettura prudente ----------
// un file può arrivare da chiunque: via i segni che la pagina leggerebbe come codice, via le chiavi pericolose, misure ragionevoli
const TOGLI = /[<>"`]/g, NO = new Set(['__proto__', 'constructor', 'prototype']);
export function pulisci(v, g = 0) {
  if (g > 14) return null; if (typeof v === 'string') return v.replace(TOGLI, '').slice(0, 600); if (typeof v === 'number') return isFinite(v) ? v : 0; if (typeof v === 'boolean' || v == null) return v ?? null;
  if (Array.isArray(v)) return v.slice(0, 4000).map(q => pulisci(q, g + 1)); if (typeof v !== 'object') return null;
  const o = {}; for (const k of Object.keys(v).slice(0, 4000)) { const n = k.replace(TOGLI, '').slice(0, 120); if (!NO.has(n)) o[n] = pulisci(v[k], g + 1); } return o;
}
const obj = v => v && typeof v === 'object' && !Array.isArray(v), num = (v, a, b) => typeof v === 'number' && v >= a && v <= b, has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const pezzo = i => obj(i) && has(D.SLOTS, i.slot) && Number.isInteger(i.q) && !!D.RAR[i.q] && num(i.lv, 0, 99) && typeof i.n === 'string' && (i.wt == null || has(D.WK, i.wt));
const VIE = { gear: obj, party: Array.isArray, bag: Array.isArray, vault: Array.isArray, done: Array.isArray, q: obj, pots: obj, war: obj };
// un personaggio integro, oppure null
export function integro(S, G) {
  if (!obj(S) || typeof S.id !== 'string' || !/^[\w-]{1,40}$/.test(S.id) || typeof S.name !== 'string' || !S.name.trim()) return null;
  if (!RK.includes(S.realm) || !has(D.CLASS, S.cls) || D.CLASS[S.cls].r !== S.realm || !has(D.RACE, S.race) || S.base && !has(D.BASI, S.base) || !Number.isInteger(S.lv) || !num(S.lv, 1, D.MAXLV)) return null;
  S.name = S.name.trim().slice(0, 18); S.sex = S.sex ? 1 : 0; if (!S.base) delete S.base; for (const k of ['xp', 'gold', 'glo', 'bp']) S[k] = num(S[k], 0, 1e12) ? S[k] : 0;
  for (const k in VIE) if (!VIE[k](S[k])) { if (k === 'gear') return null; S[k] = VIE[k] === obj ? {} : []; }
  for (const s in S.gear) if (S.gear[s] && (!has(D.SLOTS, s) || !pezzo(S.gear[s]))) delete S.gear[s]; S.bag = S.bag.filter(pezzo).slice(0, D.BAG); S.vault = S.vault.filter(pezzo);
  S.party = S.party.filter(d => obj(d) && typeof d.name === 'string' && has(D.CLASS, d.cls) && has(D.RACE, d.race)).slice(0, 7); for (const d of S.party) if (d.eq) for (const s in d.eq) if (!pezzo(d.eq[s])) delete d.eq[s];
  if (!has(ZONES, S.zone)) { S.zone = S.realm; S.pos = null; } if (!Array.isArray(S.pos) || S.pos.length < 2 || !S.pos.every(v => num(v, -5000, 5000))) S.pos = null; if (!num(S.ts, 1, 1e14)) S.ts = Date.now();
  if (S.cavalli !== undefined) S.cavalli = Array.isArray(S.cavalli) ? CAVALLI.filter(k => S.cavalli.includes(k)) : []; if (S.manto !== undefined && !S.cavalli?.includes(S.manto)) { if (S.cavalli?.length) S.manto = S.cavalli[0]; else delete S.manto; }
  try { G.fix(structuredClone(S)); } catch { return null; } return S;
}
const NUMOPT = { bots: [16, 72], vol: [0, 1], mus: [0, 1], amb: [0, 1], sens: [.3, 2], ui: [.8, 1.3], diff: [0, 2], names: [0, 1], flo: [0, 1], ora: [0, 3], meteo: [0, 1], asp: [0, 1], elmo: [0, 1], mbt: [0, 1], riserva: [0, 2] };
// opzioni e tasti; la qualità grafica resta quella di questo computer
export function opzioni(o) {
  if (!obj(o)) return null; const r = {}; for (const k in NUMOPT) if (num(o[k], ...NUMOPT[k])) r[k] = o[k];
  if (obj(o.tasti)) { const t = {}; for (const id in o.tasti) if (azione(id) && Array.isArray(o.tasti[id])) t[id] = [0, 1].map(i => typeof o.tasti[id][i] === 'string' && CODICE.test(o.tasti[id][i]) ? o.tasti[id][i] : ''); if (Object.keys(t).length) r.tasti = t; }
  if (obj(o.tastiN)) { const t = {}; for (const c in o.tastiN) if (CODICE.test(c) && typeof o.tastiN[c] === 'string' && o.tastiN[c].length === 1) t[c] = o.tastiN[c]; r.tastiN = t; } return r;
}
// dal testo del file ai personaggi leggibili
export function leggi(testo, G) {
  let d; try { d = JSON.parse(testo); } catch { return { err: Tx('Il file è rovinato, oppure non è una copia di Brumaferro.') }; }
  if (!obj(d) || d.gioco !== 'brumaferro' || !Array.isArray(d.personaggi)) return { err: Tx('Questo file non è una copia di Brumaferro.') };
  if (!(d.formato <= FORMATO)) return { err: Tx('La copia viene da una versione più nuova del gioco. Ricarica la pagina con Ctrl+F5 e riprova.') };
  const L = [], visti = new Set(); let rotti = 0; for (const p of d.personaggi.slice(0, 200)) { const S = integro(pulisci(p), G); if (!S || visti.has(S.id)) { rotti++; continue; } visti.add(S.id); L.push(S); }
  if (!L.length) return { err: Tx('Nel file non c’è nessun personaggio leggibile.') }; return { L, rotti, opt: opzioni(d.opzioni) };
}

export const Custodia = {
  // ---------- esporta ----------
  copiaDi(id) { const G = this.G; if (G.state === 'play') G.save(); const st = G.store(), L = Object.values(st.chars || {}).filter(c => !id || c.id === id); return L.length ? { L, testo: JSON.stringify({ gioco: 'brumaferro', formato: FORMATO, versione: window.V, data: new Date().toISOString(), personaggi: L, opzioni: G.opt }) } : null; },
  esporta(id) { const c = this.copiaDi(id); if (!c) return; const n = c.L.length === 1 ? c.L[0].name.normalize('NFD').replace(/[^\w-]+/g, '') || 'personaggio' : 'personaggi', a = document.createElement('a'), u = URL.createObjectURL(new Blob([c.testo], { type: 'application/json' })); a.href = u; a.download = `brumaferro-${n}-${oggi()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); const st = this.G.store(); st.copia = Date.now(); this.G.put(st); this.cuM = Tx`Copia pronta: ${a.download}. La trovi tra i file scaricati.`; if (this.G.state === 'play') this.toast(Tx('Copia salvata tra i file scaricati')); if (this.open === 'menu') this.panel('menu', true); return a.download; },
  // ---------- importa ----------
  importa() { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async () => { const f = i.files[0]; if (!f) return; if (f.size > 2e7) return this.importaNo(Tx('Il file è troppo grande per essere una copia di Brumaferro.')); this.importaTesto(await f.text()); }; i.click(); },
  importaNo(m) { const P = this.win('importa', Tx('Importa personaggi'), `<p class="say">${esc(m)}</p><div class="row"><button class="b pri" data-al>${Tx('Scegli un altro file')}</button></div>`, 560); P.querySelector('[data-al]').onclick = () => this.importa(); },
  importaTesto(t) {
    const G = this.G; if (G.state !== 'title') return; const r = leggi(t, G); if (r.err) return this.importaNo(r.err); const qui = G.store().chars || {}, nuovo = !Object.keys(qui).length;
    r.L.forEach(S => { const c = qui[S.id]; S._f = !c ? 'si' : c.ts === S.ts ? 'no' : S.ts > c.ts ? 'cambia' : 'no'; }); r.op = nuovo && r.opt ? 1 : 0; this.imp = r; this.importaVedi();
  },
  importaVedi() {
    const G = this.G, r = this.imp, qui = G.store().chars || {}, n = r.L.filter(S => S._f !== 'no').length;
    const P = this.win('importa', Tx('Importa personaggi'), `<div class="lst">${r.L.map((S, i) => { const c = qui[S.id], b = (k, t) => `<button class="b s ${S._f === k ? 'on' : ''}" data-i="${i}" data-f="${k}">${t}</button>`; return `<div class="ln" style="--rc:${REALMS[S.realm].css}"><div><b>${esc(S.name)}</b>, ${chiE(S)}<br><span class="dim">${Tx`Nel file: ${ora(S.ts)}${c ? c.ts === S.ts ? Tx('. È già qui, identico') : `<br>${Tx`Qui: ${esc(c.name)}, livello ${c.lv}, ${ora(c.ts)}`}` : ''}`}</span></div><div class="row">${c ? b('no', Tx('Tieni quello di qui')) + (c.ts === S.ts ? '' : b('cambia', Tx('Metti quello del file'))) + b('copia', Tx('Tieni tutti e due')) : b('si', Tx('Importa')) + b('no', Tx('Lascia nel file'))}</div></div>`; }).join('')}</div>${r.rotti ? `<p class="say">${r.rotti === 1 ? Tx('Un personaggio del file non è leggibile e resta fuori.') : Tx`${r.rotti} personaggi del file non sono leggibili e restano fuori.`}</p>` : ''}${r.opt ? `<div class="row" style="align-items:center"><span style="flex:1">${Tx('Riprendi anche opzioni e tasti (non la qualità grafica)')}</span><button class="b s ${r.op ? '' : 'on'}" data-o="0">No</button><button class="b s ${r.op ? 'on' : ''}" data-o="1">${Tx('Sì')}</button></div>` : ''}<div class="row"><button class="b pri" data-ok ${n || r.op ? '' : 'disabled'}>${n ? n === 1 ? Tx('Importa un personaggio') : Tx`Importa ${n} personaggi` : r.op ? Tx('Riprendi le opzioni') : Tx('Niente da importare')}</button></div>`, 720);
    P.onclick = e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.f) { r.L[+d.i]._f = d.f; this.importaVedi(); } else if (d.o) { r.op = +d.o; this.importaVedi(); } else if (d.ok !== undefined) this.importaFai(); };
  },
  importaFai() {
    const G = this.G, r = this.imp; if (!r || G.state !== 'title') return; const prima = JSON.stringify(G.store()), st = G.store(); st.chars = { ...(st.chars || {}) }; let n = 0;
    for (const S0 of r.L) { const { _f, ...S } = S0; if (_f === 'no') continue; if (_f === 'copia') { do S.id = 'c' + Date.now().toString(36) + (n++).toString(36) + Math.floor(Math.random() * 1296).toString(36); while (st.chars[S.id]); S.name = S.name.slice(0, 15) + ' II'; } else n++; st.chars[S.id] = S; st.gone = (st.gone || []).filter(q => q !== S.id); }
    const m = r.L.filter(S => S._f !== 'no').length; if (r.op && r.opt) { Object.assign(G.opt, r.opt); if (!r.opt.tasti) delete G.opt.tasti; st.opt = G.opt; }
    if (!G.put(st)) { G.put(JSON.parse(prima)); return this.importaNo(Tx('Il browser non ha spazio per salvare. Non è cambiato nulla: i personaggi di prima sono ancora qui.')); }
    if (r.op) { G.tasti.rifai(); this.scale(); G.snd.vol(); } this.imp = null; this.closeAll(); this.tiM = m ? m === 1 ? Tx('Un personaggio importato.') : Tx`${m} personaggi importati.` : Tx('Opzioni riprese.'); this.title();
  },
  // ---------- scheda delle opzioni ----------
  custodiaH() {
    const G = this.G, st = G.store(), L = Object.values(st.chars || {}).sort((a, b) => (b.ts || 0) - (a.ts || 0)), gio = G.state === 'play', gg = st.copia ? Math.floor((Date.now() - st.copia) / 864e5) : -1;
    return `<p class="say">${Tx('I personaggi stanno solo in questo browser: se cancelli i dati dei siti, spariscono. Una copia in un file li mette al sicuro e li porta su un altro computer.')}</p><p class="dim" aria-live="polite">${esc(this.cuM || (gg < 0 ? Tx('Non hai ancora fatto una copia.') : gg < 1 ? Tx('Ultima copia: oggi.') : gg < 2 ? Tx('Ultima copia: ieri.') : Tx`Ultima copia: ${gg} giorni fa.`))}</p><div class="lst">${L.map(c => `<div class="kp"><i style="--c:${REALMS[c.realm].css}"></i><span>${esc(c.name)}<small>${chiE(c)}, ${ora(c.ts)}</small></span><button class="b s" data-es="${esc(c.id)}">${Tx('Esporta')}</button></div>`).join('') || `<p>${Tx('Nessun personaggio, per ora.')}</p>`}</div><div class="row">${L.length > 1 ? `<button class="b pri" data-es="">${Tx`Esporta tutti e ${L.length}`}</button>` : ''}${gio ? '' : `<button class="b" data-im>${Tx('Importa da un file')}</button>`}</div>${gio ? `<p class="dim">${Tx('Per importare salva ed esci: il pulsante è nella schermata iniziale.')}</p>` : ''}`;
  },
};
