// Tasti: che cosa fa ciascuno, come si chiama sulla tastiera di chi gioca, come si riassegna.
import { esc } from './ui.js';
// [azione, gruppo, nome, tasti di partenza]. "S+" davanti al tasto vuol dire Maiusc
const COMP = ['Seleziona te stesso', ...[1, 2, 3, 4, 5, 6, 7].map(i => `Seleziona il compagno ${i}`)];
export const AZIONI = [
  ['avanti', 'Movimento', 'Avanti', ['KeyW']], ['indietro', 'Movimento', 'Indietro', ['KeyS']], ['sinistra', 'Movimento', 'A sinistra', ['KeyA', 'KeyQ']], ['destra', 'Movimento', 'A destra', ['KeyD', 'KeyE']], ['salta', 'Movimento', 'Salta, scendi da cavallo in viaggio', ['Space']], ['scatto', 'Movimento', 'Scatto', ['KeyC']], ['corsa', 'Movimento', 'Corsa automatica', ['KeyP']], ['cavallo', 'Movimento', 'Cavallo', ['KeyZ']], ['siedi', 'Movimento', 'Siediti e recupera', ['KeyX']],
  ['usa', 'Combattimento', 'Parla, usa, raccogli', ['KeyF']], ['nemico', 'Combattimento', 'Prossimo nemico', ['Tab']], ['nemicoPrec', 'Combattimento', 'Nemico precedente', ['S+Tab']], ['auto', 'Combattimento', 'Attacco automatico', ['KeyR']], ['segui', 'Combattimento', 'Segui il bersaglio', ['KeyY']], ['girati', 'Combattimento', 'Girati verso il bersaglio', ['KeyU']], ['assisti', 'Combattimento', 'Assisti il gruppo', ['KeyT']],
  ['attaccate', 'Gruppo', 'Attaccate il mio bersaglio', ['KeyV']], ['seguitemi', 'Gruppo', 'Seguitemi', ['KeyB']], ['fermi', 'Gruppo', 'Tenete la posizione', ['KeyN']], ['ripiegate', 'Gruppo', 'Ripiegate', ['KeyJ']], ...COMP.map((n, i) => ['comp' + i, 'Gruppo', n, ['F' + (i + 1)]]),
  ['borsa', 'Finestre', 'Borsa', ['KeyI']], ['personaggio', 'Finestre', 'Personaggio', ['KeyO']], ['rami', 'Finestre', 'Specializzazioni', ['KeyK']], ['missioni', 'Finestre', 'Missioni', ['KeyL']], ['mappa', 'Finestre', 'Mappa', ['KeyM']], ['gruppo', 'Finestre', 'Gruppo', ['KeyG']], ['guerra', 'Finestre', 'Stato della guerra', []], ['comandi', 'Finestre', 'Comandi', ['KeyH']], ['parla', 'Finestre', 'Parla e comandi scritti', ['Enter', 'NumpadEnter']],
  ['paginaPrec', 'Barre', 'Pagina precedente', ['Comma']], ['paginaDopo', 'Barre', 'Pagina successiva', ['Period']],
  ...Array.from({ length: 20 }, (_, i) => ['casella' + i, 'Barre', `${i < 10 ? 'Prima' : 'Seconda'} barra, casella ${i % 10 + 1}`, [(i > 9 ? 'S+' : '') + 'Digit' + (i + 1) % 10]]),
];
const AZ = Object.fromEntries(AZIONI.map(a => [a[0], a])), MOTO = new Set(['avanti', 'indietro', 'sinistra', 'destra', 'salta']);
// le frecce muovono sempre, finché non si dà loro un altro compito
const FRECCE = { ArrowUp: 'avanti', ArrowDown: 'indietro', ArrowLeft: 'sinistra', ArrowRight: 'destra' };
const NOMI = { Space: 'Spazio', Tab: 'Tab', Enter: 'Invio', NumpadEnter: 'Invio num.', Backspace: '⌫', Insert: 'Ins', Home: 'Inizio', End: 'Fine', PageUp: 'Pag ↑', PageDown: 'Pag ↓', CapsLock: 'Bloc Maiusc', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Comma: ',', Period: '.', NumpadAdd: 'Num +', NumpadSubtract: 'Num −', NumpadMultiply: 'Num ×', NumpadDivide: 'Num ÷', NumpadDecimal: 'Num ,', IntlBackslash: '<', Pause: 'Pausa', ScrollLock: 'Bloc Scorr' };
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
  frase(t) { return t.replace(/\{(\w+)\}/g, (_, id) => { const c = this.k[id]?.find(Boolean); return c === 'Comma' ? 'Virgola' : c === 'Period' ? 'Punto' : this.nome(c) || `il tasto per «${AZ[id][2]}»`; }); }
  // ---------- cambiare ----------
  scrivi(id, L) { const o = this.G.opt, S = { ...o.tasti }, d = AZ[id][3]; L = [L[0] || '', L[1] || '']; if (L[0] === (d[0] || '') && L[1] === (d[1] || '')) delete S[id]; else S[id] = L; if (Object.keys(S).length) o.tasti = S; else delete o.tasti; this.rifai(); }
  // dà il tasto c all'azione id, nella casella n. Restituisce chi lo ha perso
  assegna(id, n, c) { const chi = this.m.get(c), L = [...this.k[id]]; if (chi === id && L[n] === c) return null; if (chi) this.scrivi(chi, this.k[chi].map(q => q === c ? '' : q)); const N = chi === id ? this.k[id].slice() : L; N[n] = c; this.scrivi(id, N); return chi && chi !== id ? { n: AZ[chi][2], senza: !this.k[chi].some(Boolean) } : null; }
  libera(id, n) { const L = [...this.k[id]]; L[n] = ''; this.scrivi(id, L); }
  partenza() { delete this.G.opt.tasti; this.rifai(); }
}

// ---------- scheda delle opzioni ----------
export const SchedaTasti = {
  tastiH() { const T = this.G.tasti, B = {}, c = this.tkA; for (const [id, g, n] of AZIONI) (B[g] ||= []).push(`<div class="tk"><span>${n}</span>${[0, 1].map(i => { const on = c && c.id === id && c.n === i, k = T.nome(T.k[id][i]); return `<button class="b s ${on ? 'on' : ''} ${k ? '' : 'vt'}" data-tk="${id}" data-ti="${i}" aria-label="${esc(`${n}, ${i ? 'secondo' : 'primo'} tasto: ${k || 'nessuno'}`)}">${on ? 'Premi…' : esc(k) || '·'}</button>`; }).join('')}</div>`); return `<p class="say" id="tkm" aria-live="polite">${esc(this.tkM || 'Clicca una casella e premi il tasto nuovo, anche insieme a Maiusc. Canc la svuota, Esc lascia tutto com’era.')}</p><div class="tkc">${[['Movimento', 'Combattimento', 'Finestre'], ['Gruppo', 'Barre']].map(q => `<div>${q.map(g => `<h3>${g}</h3>${B[g].join('')}`).join('')}</div>`).join('')}</div><div class="row"><button class="b" data-tkr>${this.tkR ? 'Sicuro? Premi ancora' : 'Rimetti i tasti di partenza'}</button></div>`; },
  tastiVia() { if (this.tkF) removeEventListener('keydown', this.tkF, true); this.tkF = this.tkA = null; },
  tastiFai(d, salva) {
    const T = this.G.tasti, fine = m => { this.tastiVia(); this.tkM = m; this.tkR = 0; salva(); if (this.G.state === 'play') this.comandi(); this.panel('menu', true); };
    if (d.tkr !== undefined) { if (!this.tkR) { this.tastiVia(); this.tkR = 1; this.panel('menu', true); return true; } T.partenza(); fine('Tasti di partenza rimessi al loro posto.'); return true; }
    if (!d.tk) return false; this.tastiVia(); this.tkR = 0; const id = d.tk, n = +d.ti; this.tkA = { id, n }; this.tkM = `${azione(id)[2]}: premi il tasto nuovo.`;
    this.tkF = e => { if (!this.tkA || this.open !== 'menu') return this.tastiVia(); e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat || MODIF.test(e.code) || MODIF.test(e.key)) return; const c = e.code;
      if (c === 'Escape') return fine(''); if (c === 'Delete') { T.libera(id, n); return fine(`${azione(id)[2]}: casella svuotata.`); }
      if (VIETATI.test(c) || e.ctrlKey || e.altKey || e.metaKey || !CODICE.test(c)) { this.tkM = 'Quel tasto lo usa il browser. Provane un altro, da solo o insieme a Maiusc.'; const m = document.getElementById('tkm'); if (m) m.textContent = this.tkM; return; }
      if (!e.shiftKey && e.key?.length === 1 && e.key.trim() && !/^(Digit|Numpad)/.test(c)) this.G.opt.tastiN = { ...this.G.opt.tastiN, [c]: e.key };
      const k = (e.shiftKey && !T.moto(id) ? 'S+' : '') + c, p = T.assegna(id, n, k); fine(`${azione(id)[2]}: ${T.nome(k)}.${p ? ` Prima serviva per «${p.n}»${p.senza ? ', che adesso non ha più un tasto' : ''}.` : ''}`); };
    addEventListener('keydown', this.tkF, true); this.panel('menu', true); return true;
  },
};
