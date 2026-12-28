// Le lingue del gioco. L'italiano resta scritto nel codice ed è anche la chiave: Tx('Borsa piena'), Tx`Livello ${n}`.
// In italiano Tx restituisce il testo così com'è. In inglese lo cerca in js/en.js, dove i pezzi variabili sono {0}, {1}…; se la voce manca resta l'italiano.
// Una parola con due sensi si distingue con un contesto: Tx('Bloccato', 'scudo') cerca prima 'Bloccato¦scudo'.
// Questo modulo gira anche nei worker, che scolpiscono i modelli e di testi non hanno bisogno: lì resta l'italiano.
export const LINGUE = { it: 'Italiano', en: 'English' };
// la sceglie index.html prima di caricare i moduli
export const LINGUA = Object.hasOwn(LINGUE, globalThis.LINGUA || '') ? globalThis.LINGUA : 'it', inglese = LINGUA === 'en';
export const LOCALE = inglese ? 'en-US' : 'it-IT';
let DIZ = null; // testo italiano → inglese
const IT = new Map(), FORME = new WeakMap(); // inglese → italiano da cui viene; modelli già spezzati
export function carica(o) { DIZ = new Map(Object.entries(o)); }

const salda = (P, v) => { let r = P[0]; for (let i = 1; i < P.length; i++) r += i % 2 ? `${v[P[i]]}` : P[i]; return r; };
const unisci = (s, v) => { let r = s[0]; for (let i = 0; i < v.length; i++) r += `${v[i]}` + s[i + 1]; return r; };
export function Tx(a, ...v) {
  if (typeof a === 'string') { if (!DIZ) return a; const t = (v[0] && DIZ.get(`${a}¦${v[0]}`)) ?? DIZ.get(a) ?? a; if (!IT.has(t)) IT.set(t, a); return t; }
  if (!DIZ) return unisci(a, v);
  let P = FORME.get(a); if (!P) { const k = a.reduce((s, q, i) => `${s}{${i - 1}}${q}`), t = DIZ.get(k) ?? k; FORME.set(a, P = t.split(/\{(\d+)\}/)); } return salda(P, v);
}
// decimali: la virgola in italiano, il punto in inglese
export const dec = s => inglese ? s : s.replace('.', ',');

// ---------- nomi che finiscono nei salvataggi ----------
// I salvataggi restano sempre in italiano, così un personaggio passa da una lingua all'altra senza perdere niente e i file si leggono ovunque.
// Per questo ogni nome composto ricorda l'italiano da cui viene.
export const segna = (en, it) => { if (DIZ && en !== it) IT.set(en, it); return en; };
export const orig = s => IT.get(s) ?? s;
export const Nome = (s, ...v) => segna(unisci(s, v), unisci(s, v.map(q => orig(`${q}`))));
const cap = s => s[0].toUpperCase() + s.slice(1);
export const DI = m => /^[aeiou]/.test(m) ? 'd’' + m : 'di ' + m;
// «Spada lunga di ferro», «Iron longsword»
export const diMateria = (b, m) => inglese ? segna(`${cap(m)} ${b.toLowerCase()}`, `${orig(b)} ${DI(orig(m))}`) : `${b} ${DI(m)}`;
// dall'italiano di un salvataggio alla lingua in uso
export function volgi(s) {
  if (!DIZ || typeof s !== 'string' || !s) return s; const t = DIZ.get(s); if (t) return segna(t, s);
  const m = /^(Zanna|Ala|Occhio|Scaglia|Artiglio) de(?:lla|l) (.+)$/.exec(s); if (m) for (const a of ['la', 'il']) { const n = DIZ.get(`${a} ${m[2]}`), k = DIZ.get(m[1]); if (n && k) return segna(`${k} of ${n}`, s); }
  for (let i = s.indexOf(' '); i > 0; i = s.indexOf(' ', i + 1)) { // «base coda»: la coda è un suffisso, un corredo, una materia o un soprannome
    const a = s.slice(0, i), b = s.slice(i + 1), A = DIZ.get(a), M = b.startsWith('di ') ? b.slice(3) : b.startsWith('d’') ? b.slice(2) : '', m = M && DIZ.get(M), B = DIZ.get(b) ?? DIZ.get(' ' + b)?.trim();
    if (m && /^[a-z]/.test(M)) return segna(`${cap(m)} ${(A ?? a).toLowerCase()}`, s); if (B) return segna(`${A ?? a} ${B}`, s);
  } return s;
}
// applica f a ogni testo del gioco dentro un personaggio; nomi scelti dal giocatore, gilda e macro restano come sono
function testi(S, f) {
  const og = i => { if (i && typeof i.n === 'string') i.n = f(i.n); }, bot = d => { if (!d) return; d.name = f(d.name); for (const s in d.eq || {}) og(d.eq[s]); };
  for (const s in S.gear || {}) og(S.gear[s]); for (const i of [...(S.bag || []), ...(S.vault || [])]) og(i); (S.party || []).forEach(bot); for (const c of S.bg || []) (c.d || []).forEach(bot);
  if (S.mkt) { for (const o of S.mkt.sell || []) og(o.it); for (const l of S.mkt.log || []) { l.n = f(l.n); l.a = f(l.a); } }
  if (S.tits) S.tits = S.tits.map(f); if (S.tit) S.tit = f(S.tit); if (S.news?.n) S.news.n = f(S.news.n); if (S.com?.who) S.com.who = f(S.com.who); if (S.fav) for (const k of ['n', 'p', 'o', 'e']) if (S.fav[k]) S.fav[k] = f(S.fav[k]);
  if (S.rari) S.rari = Object.fromEntries(Object.entries(S.rari).map(([k, v]) => [f(k), v])); return S;
}
export const daSalvato = S => DIZ ? testi(structuredClone(S), volgi) : S, perSalvare = S => DIZ ? testi(structuredClone(S), orig) : S;

// ---------- comandi scritti ----------
// i nomi inglesi valgono sempre, insieme a quelli italiani
const COM = { time: 'ora', discoveries: 'scoperte', follow: 'segui', turn: 'girati', wave: 'saluta', cheer: 'esulta', laugh: 'ridi', point: 'indica', sprint: 'scatto', help: 'aiuto', commands: 'comandi', guide: 'guida', export: 'esporta', who: 'chi', played: 'giocato', weight: 'peso', fame: 'fama', herald: 'araldo', home: 'casa', title: 'titolo', pet: 'famiglio', where: 'posizione', use: 'usa', target: 'bersaglio', attack: 'attacca', followme: 'seguitemi', hold: 'fermi', fallback: 'ripiegate', horse: 'cavallo', group: 'gruppo', battlegroup: 'battaglione' }, ARG = { attack: 'attacca', defend: 'difendi', heel: 'buono' };
export const comando = (c, a) => [COM[c] || c, /^(pet|famiglio)$/.test(c) ? a.map(q => ARG[q] || q) : a];

// ---------- cambiare lingua ----------
// i testi si leggono quando il gioco parte: si ricarica la pagina, e chi era in gioco ci ritorna
export function cambiaLingua(l, G) {
  if (l === LINGUA || !Object.hasOwn(LINGUE, l)) return; try { localStorage.setItem('brumaferro:lingua', l); } catch { return location.replace(`${location.pathname}?lang=${l}`); }
  if (G?.state === 'play') { G.save(); try { sessionStorage.setItem('brumaferro:rientra', G.sv.id); } catch { } } location.reload();
}
// i pulsanti per scegliere
export const lingue = c => Object.entries(LINGUE).map(([k, n]) => `<button class="b ${c} ${k === LINGUA ? 'on' : ''}" lang="${k}" data-lin="${k}" aria-pressed="${k === LINGUA}">${n}</button>`).join('');
// chi rientra dopo il cambio di lingua
export function rientro() { try { const id = sessionStorage.getItem('brumaferro:rientra'); sessionStorage.removeItem('brumaferro:rientra'); return id; } catch { return null; } }
// i testi scritti nella pagina
export function pagina() { if (inglese) for (const e of document.querySelectorAll('[aria-label],[placeholder]')) for (const k of ['aria-label', 'placeholder']) { const v = e.getAttribute(k); if (v) e.setAttribute(k, Tx(v)); } }
