// Scolpisce i modelli fuori dal filo principale.
import { sculptAny } from './mostri.js';
import { bake } from './sdf.js';
onmessage = e => { const { id, d, lod } = e.data; try { const s = sculptAny(d, lod); const g = bake(s.S, s.rigW, lod); postMessage({ id, g }, Object.values(g).map(a => a.buffer)); } catch (x) { postMessage({ id, err: String(x) }); } };
