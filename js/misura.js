// Misura dei fotogrammi: quanti al secondo, quanto pesano i momenti peggiori, chi fa aspettare.
// Conta solo il gioco vero: niente caricamenti, pause o scheda del browser nascosta.
import { Tx, LOCALE } from './lingua.js';
const N = 7200, QUAL = [Tx('Bassa'), Tx('Media'), Tx('Alta'), Tx('Massima')], it = (v, d = 0) => v.toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d });
export class Misura {
  constructor(G) { this.G = G; this.dt = new Float32Array(N); this.ms = new Float32Array(N); this.zero(); }
  zero() { this.i = this.n = 0; this.last = null; this.tri = this.call = 0; this.mostra = 0; }
  // t: istante del fotogramma; calc: millisecondi di calcolo appena spesi
  giro(t, calc) {
    const G = this.G; if (G.state !== 'play' || G.paused || document.hidden) { this.last = null; return; }
    const k = [G.world.id, G.opt.q, G.post.w, G.post.h].join(); if (k !== this.k) { this.zero(); this.k = k; this.salta = 30; }
    const d = this.last == null ? 0 : t - this.last; this.last = t; if (!(d > 0) || d > 1000) return; if (this.salta > 0) { this.salta--; return; }
    this.dt[this.i] = d; this.ms[this.i] = calc; this.i = (this.i + 1) % N; this.n = Math.min(N, this.n + 1); const r = G.r.info.render; this.tri = Math.max(this.tri, r.triangles); this.call = Math.max(this.call, r.calls);
    if (G.opt.fps && t > this.mostra) { this.mostra = t + 500; this.scrivi(); }
  }
  // riassunto degli ultimi s secondi
  conto(s = 60) { const D = []; let T = 0, M = 0; for (let j = 0; j < this.n && T < s * 1000; j++) { const q = (this.i - 1 - j + N) % N; D.push(this.dt[q]); T += this.dt[q]; M += this.ms[q]; } if (!D.length) return null; D.sort((a, b) => b - a); const p = Math.max(1, Math.ceil(D.length / 100)); let w = 0; for (let j = 0; j < p; j++) w += D[j]; return { sec: T / 1000, media: D.length * 1000 / T, peggio: 1000 * p / w, passo: T / D.length, calc: M / D.length }; }
  scrivi() { const e = document.getElementById('fps'); if (!e) return; const a = this.conto(1), b = this.G.opt.fps > 1 && this.conto(30), G = this.G, r = G.r.info.render; if (!a) return; e.innerHTML = `${Tx`<b>${it(a.media)}</b> al secondo${b ? `<br>${Tx`momenti peggiori ${it(b.peggio)}<br>calcolo ${it(a.calc, 1)} ms su ${it(a.passo, 1)}<br>${it(r.triangles / 1e6, 2)} M triangoli, ${it(r.calls)} chiamate<br>${QUAL[G.opt.q]}, ${G.post.w} × ${G.post.h}${G.post.w < G.cv.width ? Tx` su ${G.cv.width} × ${G.cv.height}` : ''}`}` : ''}`}`; }
  accendi() { const e = document.getElementById('fps'); if (!e) return; e.hidden = !this.G.opt.fps; e.textContent = ''; this.mostra = 0; }
  // la scheda grafica come la dichiara il browser
  scheda() { if (this.gpu != null) return this.gpu; let s = ''; try { const g = this.G.r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); s = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''); } catch { } const m = /^ANGLE \((.*)\)$/.exec(s); if (m) s = m[1].split(', ')[1] || m[1]; return this.gpu = s.replace(/\s*\(0x[0-9a-f]+\)/gi, '').replace(/ (Direct3D|OpenGL|Vulkan|vs_).*$/, '').trim().slice(0, 80); }
  lenta() { return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(this.scheda()); }
  // una riga da copiare e incollare
  testo() { const c = this.conto(60), G = this.G; if (!c || c.sec < 5) return ''; return [`Brumaferro ${window.V}`, G.world.Z.n, Tx`${it(c.media)} fotogrammi al secondo, ${it(c.peggio)} nei momenti peggiori, su ${it(c.sec)} secondi di gioco`, Tx`calcolo ${it(c.calc, 1)} ms su ${it(c.passo, 1)}`, Tx`fino a ${it(this.tri / 1e6, 2)} M triangoli e ${it(this.call)} chiamate`, Tx`qualità ${QUAL[G.opt.q].toLowerCase()}${G.opt.man ? '' : Tx(' automatica')}, scena ${G.post.w} × ${G.post.h}, schermo ${G.cv.width} × ${G.cv.height}, ${G.opt.bots} combattenti`, this.scheda() || Tx('scheda non dichiarata')].join(' | '); }
}
export const SchedaMisura = {
  misuraH(bt) { const m = this.G.mis, t = this.G.state === 'play' ? m.testo() : ''; return `<span>${Tx('Fotogrammi al secondo')}</span>${bt('fps', ['No', Tx('Numero'), Tx('Dettagli')])}<span>${Tx('Misura dell’ultimo minuto')}</span><div class="lst"><p class="dim" id="mist">${(t || (this.G.state === 'play' ? Tx('Gioca qualche secondo e torna qui: comparirà la misura.') : Tx('Entra in gioco per misurare.'))).replace(/</g, '&lt;')}</p>${t ? `<div class="row"><button class="b s" data-mis>${Tx('Copia la misura')}</button></div>` : ''}</div><span>${Tx('Scheda grafica')}</span><p class="dim">${(m.scheda() || Tx('Il browser non la dichiara')).replace(/</g, '&lt;')}${m.lenta() ? `<br><b class="in" style="color:#ff9a80">${Tx('Il browser sta disegnando senza scheda grafica.</b> Attiva l’accelerazione hardware nelle sue impostazioni e riavvialo.')}` : ''}</p>`; },
  async misuraCopia(b) { const t = this.G.mis.testo(); try { await navigator.clipboard.writeText(t); b.textContent = Tx('Copiata'); } catch { const r = document.createRange(); r.selectNodeContents(document.getElementById('mist')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = Tx('Selezionata: premi Ctrl+C'); } },
};
