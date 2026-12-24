// Scolpisce i modelli fuori dal filo principale.
import { sculptChar } from './char.js';
import { sculptQuad, sculptSpider } from './beast.js';
import { bake } from './sdf.js';
onmessage = e => { const { id, d, lod } = e.data; try { const s = d.quad ? sculptQuad(d.quad, d) : d.spider ? sculptSpider(d) : sculptChar(d); const g = bake(s.S, s.rigW, lod); postMessage({ id, g }, Object.values(g).map(a => a.buffer)); } catch (x) { postMessage({ id, err: String(x) }); } };
