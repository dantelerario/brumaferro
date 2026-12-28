// node tools/lingua.mjs: ogni testo dentro Tx deve avere la sua voce in js/en.js, e ogni voce deve servire ancora. Controlla anche segnaposto, tag e spazi ai bordi.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), EN = (await import(path.join(R, 'js/en.js'))).default, usate = new Map(), err = [];
// un modello `…${…}…` a partire dall'apice: [parti di testo, posizione dopo la chiusura]
const cotto = s => (0, eval)('`' + s.replace(/\$\{/g, '\\${') + '`');
function modello(s, i) { const P = ['']; for (i++; s[i] !== '`'; i++) { if (i >= s.length) throw 'apice non chiuso'; if (s[i] === '\\') { P[P.length - 1] += s[i] + s[++i]; continue; } if (s[i] === '$' && s[i + 1] === '{') { i = espressione(s, i + 2); P.push(''); continue; } P[P.length - 1] += s[i]; } return [P.map(cotto), i + 1]; }
function espressione(s, i) { for (let g = 0; ; i++) { const c = s[i]; if (c === undefined) throw 'graffa non chiusa'; if (c === '`') { i = modello(s, i)[1] - 1; continue; } if (c === "'" || c === '"') { for (i++; s[i] !== c; i++) if (s[i] === '\\') i++; continue; } if (c === '{') g++; if (c === '}' && !g--) return i; } }
for (const f of fs.readdirSync(R + '/js').filter(f => f.endsWith('.js') && !/^(en|lingua)\.js$/.test(f))) {
  const s = fs.readFileSync(`${R}/js/${f}`, 'utf8'), re = /(?<![\w$.])Tx(\(\s*'|`)/g; let m; while (m = re.exec(s)) { let k, i = m.index + m[0].length; try {
    if (m[1] === '`') k = modello(s, i - 1)[0].reduce((a, q, n) => `${a}{${n - 1}}${q}`); else { let j = i; for (; s[j] !== "'"; j++) if (s[j] === '\\') j++; k = (0, eval)(s.slice(i - 1, j + 1)); const c = /^'\s*,\s*'([^']+)'\)/.exec(s.slice(j)); if (c) { const kc = `${k}¦${c[1]}`; if (!Object.hasOwn(EN, kc)) err.push(`${f}: manca «${kc}»`); usate.set(kc, f); continue; } } } catch (e) { err.push(`${f}@${m.index}: ${e}`); continue; }
    usate.set(k, f); if (!Object.hasOwn(EN, k)) err.push(`${f}: manca «${k.slice(0, 120)}»`); }
  // un testo tradotto non può fare da chiave di una tabella: in inglese non si trova più. Si passa da orig(…), che ritrova l'italiano
  s.split('\n').forEach((r, n) => { if (!/\[orig\(/.test(r)) for (const m of r.matchAll(/[{,]\s*([A-ZÀ-Ú][a-zà-ù]{2,})\s*:/g)) if (Object.hasOwn(EN, m[1]) && EN[m[1]] !== m[1]) err.push(`${f}:${n + 1}: «${m[1]}» è un testo tradotto e fa da chiave`); }); }
// testi che la pagina e lingua.js cercano per conto loro
const html = fs.readFileSync(R + '/index.html', 'utf8'); for (const m of html.matchAll(/(?:aria-label|placeholder)="([^"]+)"/g)) { usate.set(m[1], 'index.html'); if (!Object.hasOwn(EN, m[1])) err.push(`index.html: manca «${m[1]}»`); }
const seg = s => [...s.matchAll(/\{\w+(?:\{\d+\})?\}/g)].map(m => m[0]).sort(), tag = s => (s.match(/<[^>]*>/g) || []).join('');
for (const [k, v] of Object.entries(EN)) { if (!usate.has(k)) err.push(`non serve più «${k.slice(0, 120)}»`); const a = seg(k), b = seg(v); if (b.some(q => !a.includes(q)) || a.some(q => !/\{\d+\}$/.test(q) && !b.includes(q))) err.push(`segnaposto diversi «${k}» → «${v}»`); if (tag(k) !== tag(v)) err.push(`tag diversi «${k}» → «${v}»`); if (/^\s/.test(k) !== /^\s/.test(v) || /\s$/.test(k) !== /\s$/.test(v)) err.push(`spazi ai bordi «${k}»`); if (/["`\\]/.test(v.replace(/<[^>]*>/g, ''))) err.push(`virgolette da evitare «${v}»`); }
console.log(err.join('\n') || `inglese completo: ${Object.keys(EN).length} testi`); process.exit(err.length ? 1 : 0);
