// Tasti: che cosa fa ciascuno, come si chiama sulla tastiera di chi gioca, come si riassegna.
import { Tx } from './lingua.js';
import { esc } from './ui.js';
// [azione, gruppo, nome, tasti di partenza]. "S+" davanti al tasto vuol dire Maiusc
const COMP = [Tx('Seleziona te stesso'), ...[1, 2, 3, 4, 5, 6, 7].map(i => Tx`Seleziona il compagno ${i}`)];
export const AZIONI = [
  ['avanti', Tx('Movimento'), Tx('Avanti'), ['KeyW']], ['indietro', Tx('Movimento'), Tx('Indietro', 'moto'), ['KeyS']], ['sinistra', Tx('Movimento'), Tx('A sinistra'), ['KeyA', 'KeyQ']], ['destra', Tx('Movimento'), Tx('A destra'), ['KeyD', 'KeyE']], ['salta', Tx('Movimento'), Tx('Salta, scendi da cavallo in viaggio'), ['Space']], ['scatto', Tx('Movimento'), Tx('Scatto'), ['KeyC']], ['corsa', Tx('Movimento'), Tx('Corsa automatica'), ['KeyP']], ['cavallo', Tx('Movimento'), Tx('Cavallo'), ['KeyZ']], ['siedi', Tx('Movimento'), Tx('Siediti e recupera'), ['KeyX']],
  ['usa', Tx('Combattimento'), Tx('Parla, usa, raccogli'), ['KeyF']], ['nemico', Tx('Combattimento'), Tx('Prossimo nemico'), ['Tab']], ['nemicoPrec', Tx('Combattimento'), Tx('Nemico precedente'), ['S+Tab']], ['auto', Tx('Combattimento'), Tx('Attacco automatico'), ['KeyR']], ['segui', Tx('Combattimento'), Tx('Segui il bersaglio'), ['KeyY']], ['girati', Tx('Combattimento'), Tx('Girati verso il bersaglio'), ['KeyU']], ['assisti', Tx('Combattimento'), Tx('Assisti il gruppo'), ['KeyT']],
  ['attaccate', Tx('Gruppo'), Tx('Attaccate il mio bersaglio'), ['KeyV']], ['seguitemi', Tx('Gruppo'), Tx('Seguitemi'), ['KeyB']], ['fermi', Tx('Gruppo'), Tx('Tenete la posizione'), ['KeyN']], ['ripiegate', Tx('Gruppo'), Tx('Ripiegate'), ['KeyJ']], ...COMP.map((n, i) => ['comp' + i, Tx('Gruppo'), n, ['F' + (i + 1)]]),
  ['borsa', Tx('Finestre'), Tx('Borsa'), ['KeyI']], ['personaggio', Tx('Finestre'), Tx('Personaggio'), ['KeyO']], ['rami', Tx('Finestre'), Tx('Specializzazioni'), ['KeyK']], ['missioni', Tx('Finestre'), Tx('Missioni'), ['KeyL']], ['mappa', Tx('Finestre'), Tx('Mappa'), ['KeyM']], ['gruppo', Tx('Finestre'), Tx('Gruppo'), ['KeyG']], ['guerra', Tx('Finestre'), Tx('Stato della guerra'), []], ['comandi', Tx('Finestre'), Tx('Comandi'), ['KeyH']], ['parla', Tx('Finestre'), Tx('Parla e comandi scritti'), ['Enter', 'NumpadEnter']],
  ['paginaPrec', Tx('Barre'), Tx('Pagina precedente'), ['Comma']], ['paginaDopo', Tx('Barre'), Tx('Pagina successiva'), ['Period']],
  ...Array.from({ length: 20 }, (_, i) => ['casella' + i, Tx('Barre'), Tx`${i < 10 ? Tx('Prima') : Tx('Seconda')} barra, casella ${i % 10 + 1}`, [(i > 9 ? 'S+' : '') + 'Digit' + (i + 1) % 10]]),
];
const AZ = Object.fromEntries(AZIONI.map(a => [a[0], a])), MOTO = new Set(['avanti', 'indietro', 'sinistra', 'destra', 'salta']);
// le frecce muovono sempre, finché non si dà loro un altro compito
const FRECCE = { ArrowUp: 'avanti', ArrowDown: 'indietro', ArrowLeft: 'sinistra', ArrowRight: 'destra' };
const NOMI = { Space: Tx('Spazio'), Tab: 'Tab', Enter: Tx('Invio'), NumpadEnter: Tx('Invio num.'), Backspace: '⌫', Insert: Tx('Ins'), Home: Tx('Inizio'), End: Tx('Fine'), PageUp: Tx('Pag ↑'), PageDown: Tx('Pag ↓'), CapsLock: Tx('Bloc Maiusc'), ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Comma: ',', Period: '.', NumpadAdd: 'Num +', NumpadSubtract: 'Num −', NumpadMultiply: 'Num ×', NumpadDivide: 'Num ÷', NumpadDecimal: Tx('Num ,'), IntlBackslash: '<', Pause: Tx('Pausa'), ScrollLock: Tx('Bloc Scorr') };
const VIETATI = /^(Escape|Delete|F11|F12|PrintScreen|ContextMenu|Unidentified|Fn|BrowserBack|BrowserForward|)$/, MODIF = /^(Shift|Control|Alt|Meta|OS)(Left|Right)?$/, PREV = /^(Tab|Space|F[1-8]|Arrow(Up|Down))$|^(Digit|Key)/;
export const CODICE = /^(S\+)?[A-Za-z0-9]{1,24}$/;
export const azione = id => AZ[id];

export class Tasti {
  constructor(G) { this.G = G; this.lay = {}; this.rifai(); navigator.keyboard?.getLayoutMap?.().then(m => { for (const [c, k] of m) this.lay[c] = k; if (G.state === 'play') G.ui.comandi(); }).catch(() => { }); }
  // chi vince un tasto conteso: prima le scelte del giocatore, poi quelle di partenza
  rifai() { const S = this.G.opt.tasti || {}; this.m = new Map(); this.k = {}; for (const mie of [1, 0]) for (const [id, , , def] of AZIONI) { if (!!S[id] !== !!mie) continue; this.k[id] = (S[id] || def).map(c => { if (!c || this.m.has(c)) return ''; this.m.set(c, id); return c; }); } }
  trova(c, shift) { return shift && this.m.get('S+' + c) || this.m.get(c) || FRECCE[c]; }
  moto(id) { return MOTO.has(id); }
  // tasto di movimento tenuto premuto
  giu(id) { const K = this.G.keys; for (const c of this.k[id]) if (c && K[c]) return true; for (const f in FRECCE) if (FRECCE[f] === id && K[f] && !this.m.has(f)) return true; return false; }
  blocca(e, id) { return (id || PREV.test(e.code)) && !e.ctrlKey && !e.metaKey; }
  // ---------- nomi ----------
  nome(c) { if (!c) return ''; if (c.startsWith('S+')) return '⇧' + this.nome(c.slice(2)); if (/^Digit/.test(c)) return c[5]; if (/^Numpad\d/.test(c)) return 'Num ' + c[6]; const l = this.lay[c] || this.G.opt.tastiN?.[c]; if (l && l.trim()) return l.toUpperCase(); return NOMI[c] || c.replace(/^Key/, ''); }
  // il primo tasto di un'azione, già pronto per l'HTML
  di(id) { return esc(this.nome(this.k[id].find(Boolean))); }
  // dentro una frase: "Premi {attaccate} per…"
  frase(t) { return t.replace(/\{(\w+)\}/g, (_, id) => { const c = this.k[id]?.find(Boolean); return c === 'Comma' ? Tx('Virgola') : c === 'Period' ? Tx('Punto') : this.nome(c) || Tx`il tasto per «${AZ[id][2]}»`; }); }
  // ---------- cambiare ----------
  scrivi(id, L) { const o = this.G.opt, S = { ...o.tasti }, d = AZ[id][3]; L = [L[0] || '', L[1] || '']; if (L[0] === (d[0] || '') && L[1] === (d[1] || '')) delete S[id]; else S[id] = L; if (Object.keys(S).length) o.tasti = S; else delete o.tasti; this.rifai(); }
  // dà il tasto c all'azione id, nella casella n. Restituisce chi lo ha perso
  assegna(id, n, c) { const chi = this.m.get(c), L = [...this.k[id]]; if (chi === id && L[n] === c) return null; if (chi) this.scrivi(chi, this.k[chi].map(q => q === c ? '' : q)); const N = chi === id ? this.k[id].slice() : L; N[n] = c; this.scrivi(id, N); return chi && chi !== id ? { n: AZ[chi][2], senza: !this.k[chi].some(Boolean) } : null; }
  libera(id, n) { const L = [...this.k[id]]; L[n] = ''; this.scrivi(id, L); }
  partenza() { delete this.G.opt.tasti; this.rifai(); }
}

// ---------- scheda delle opzioni ----------
export const SchedaTasti = {
  tastiH() { const T = this.G.tasti, B = {}, c = this.tkA; for (const [id, g, n] of AZIONI) (B[g] ||= []).push(`<div class="tk"><span>${n}</span>${[0, 1].map(i => { const on = c && c.id === id && c.n === i, k = T.nome(T.k[id][i]); return `<button class="b s ${on ? 'on' : ''} ${k ? '' : 'vt'}" data-tk="${id}" data-ti="${i}" aria-label="${esc(Tx`${n}, ${i ? Tx('secondo') : Tx('primo')} tasto: ${k || Tx('nessuno')}`)}">${on ? Tx('Premi…') : esc(k) || '·'}</button>`; }).join('')}</div>`); return `<p class="say" id="tkm" aria-live="polite">${esc(this.tkM || Tx('Clicca una casella e premi il tasto nuovo, anche insieme a Maiusc. Canc la svuota, Esc lascia tutto com’era.'))}</p><div class="tkc">${[[Tx('Movimento'), Tx('Combattimento'), Tx('Finestre')], [Tx('Gruppo'), Tx('Barre')]].map(q => `<div>${q.map(g => `<h3>${g}</h3>${B[g].join('')}`).join('')}</div>`).join('')}</div><div class="row"><button class="b" data-tkr>${this.tkR ? Tx('Sicuro? Premi ancora') : Tx('Rimetti i tasti di partenza')}</button></div>`; },
  tastiVia() { if (this.tkF) removeEventListener('keydown', this.tkF, true); this.tkF = this.tkA = null; },
  tastiFai(d, salva) {
    const T = this.G.tasti, fine = m => { this.tastiVia(); this.tkM = m; this.tkR = 0; salva(); if (this.G.state === 'play') this.comandi(); this.panel('menu', true); };
    if (d.tkr !== undefined) { if (!this.tkR) { this.tastiVia(); this.tkR = 1; this.panel('menu', true); return true; } T.partenza(); fine(Tx('Tasti di partenza rimessi al loro posto.')); return true; }
    if (!d.tk) return false; this.tastiVia(); this.tkR = 0; const id = d.tk, n = +d.ti; this.tkA = { id, n }; this.tkM = Tx`${azione(id)[2]}: premi il tasto nuovo.`;
    this.tkF = e => { if (!this.tkA || this.open !== 'menu') return this.tastiVia(); e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat || MODIF.test(e.code) || MODIF.test(e.key)) return; const c = e.code;
      if (c === 'Escape') return fine(''); if (c === 'Delete') { T.libera(id, n); return fine(Tx`${azione(id)[2]}: casella svuotata.`); }
      if (VIETATI.test(c) || e.ctrlKey || e.altKey || e.metaKey || !CODICE.test(c)) { this.tkM = Tx('Quel tasto lo usa il browser. Provane un altro, da solo o insieme a Maiusc.'); const m = document.getElementById('tkm'); if (m) m.textContent = this.tkM; return; }
      if (!e.shiftKey && e.key?.length === 1 && e.key.trim() && !/^(Digit|Numpad)/.test(c)) this.G.opt.tastiN = { ...this.G.opt.tastiN, [c]: e.key };
      const k = (e.shiftKey && !T.moto(id) ? 'S+' : '') + c, p = T.assegna(id, n, k); fine(`${azione(id)[2]}: ${T.nome(k)}.${p ? Tx` Prima serviva per «${p.n}»${p.senza ? Tx(', che adesso non ha più un tasto') : ''}.` : ''}`); };
    addEventListener('keydown', this.tkF, true); this.panel('menu', true); return true;
  },
};
