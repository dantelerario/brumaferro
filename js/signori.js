// I signori dei sotterranei: si misurano su quanti sono venuti a trovarli, chiamano rinforzi e lasciano cerchi a terra da cui scappare.
import { Tx } from './lingua.js';
import { THREE } from './gfx.js';
import * as D from './data.js';
import { clamp, hyp, TAU } from './util.js';
const K = (el, k, adds, mosse, ini, meta, o = {}) => ({ el, k, adds, mosse, ini, meta, ...o });
const LORD = {
  l_b1: K('nat', 1.4, 'l_rat', 'pioggia spazzata', Tx('Questo buco l’ho scavato io. Il tuo lo scavo adesso.'), Tx('Più a fondo!'), { p: .4 }),
  l_b2: K('fis', 1.4, 'l_rat', 'spazzata linea', Tx('Le botti si pagano. Sempre.'), Tx('Topi! Il conto!'), { p: .4 }),
  l_b3: K('gel', 1.4, 'l_rat', 'pioggia urlo', Tx('Avete gli occhi asciutti. Rimedio subito.'), Tx('La marea sale, sentite?'), { p: .4 }),
  d_boss: K('nat', 2, 'd_rad', 'linea pioggia spazzata', Tx('Guardami in faccia. Ah, già.'), Tx('La radice non dimentica.'), { p: .7 }),
  w_boss: K('omb', 2, 'w_cro', 'corona linea spazzata', Tx('Non vedo chi sei. Non mi serve.'), Tx('In piedi, sudditi.'), { p: .7 }),
  s_boss: K('gel', 2, 's_dra', 'spazzata pioggia urlo', Tx('Avete portato il caldo. Che gentili.'), Tx('Draugr, a tavola!'), { p: .7 }),
  d_b2: K('nat', 2, 'd_rad', 'pioggia corona marchio', Tx('Cresce tutto, qui. Anche i vostri nomi.'), Tx('Stringete, radici.'), { p: .7 }),
  w_b2: K('luc', 2, 'w_fra', 'corona marchio urlo', '…', '…!', { p: .7 }),
  s_b2: K('gel', 2, 's_dra', 'pioggia linea corona', Tx('Bianca la neve, bianchi voi, tra poco.'), Tx('L’inverno ha fame.'), { p: .7 }),
  n_b1: K('omb', 2.2, 'n_spe', 'urlo corona marchio', Tx('Sssh.'), Tx('Ancora rumore.')),
  n_b2: K('omb', 2.2, 'n_spe', 'spazzata marchio pioggia', Tx('Siete pochi. Per me sono sempre pochi.'), Tx('Ancora!')),
  n_b3: K('omb', 2.6, 'n_spe', 'corona linea marchio pioggia', Tx('Ero seduto.'), Tx('Mi avete fatto alzare. Peccato.'), { ep: 1 }),
  mu_b1: K('nat', 2.4, 'mu_fol', 'pioggia corona', Tx('Che magri. Venite, c’è il tè.'), Tx('Nipotini, gli ospiti non hanno finito!')),
  tt_b1: K('fis', 2.4, 'tt_gio', 'spazzata pioggia', Tx('La cena parla? La cena non parla.'), Tx('Piccoli, a tavola! Anche senza mani lavate!')),
  sa_b1: K('fis', 2.4, 'sa_cob', 'linea spazzata', Tx('Mio il sale. Mio il pepe. Mie le vostre scarpe.'), Tx('Sindacato! A me!')),
  sp_b1: K('gel', 2.6, 'sp_rif', 'corona marchio pioggia', Tx('Sei tornato. Hai cambiato faccia, ma sei tornato.'), Tx('Guardati bene. Quale dei due sei?'), { riparo: 1 }),
  cr_b1: K('omb', 2.6, 'cr_osa', 'linea spazzata marchio', Tx('Giochiamo. Se vinco, tengo la tua testa. Se perdi, pure.'), Tx('Raddoppio!')),
  fo_b1: K('fuo', 2.6, 'fo_ele', 'pioggia corona linea', Tx('Tu sei storto. Ti raddrizzo.'), Tx('Più aria al fuoco!')),
  si_b1: K('omb', 1.9, 'si_cav', 'linea urlo', Tx('I signori non ricevono.'), Tx('Mostrategli la porta. Quella di sotto.')),
  si_b2: K('nat', 1.9, 'si_alb', 'pioggia corona', Tx('Prima di voi c’ero io. Dopo di voi, anche.'), Tx('La terra si ricorda.')),
  si_b3: K('spi', 2.4, 'si_cav', 'corona marchio pioggia linea', Tx('Benvenuti. Attenti a non cadere verso l’alto.'), Tx('Capovolgeteli!'), { riparo: 1, ep: 1 }),
  co_b1: K('fis', 1.9, 'co_ann', 'spazzata linea', Tx('Tutti ai remi. Anche voi.'), Tx('Uomini in mare! Tutti!')),
  co_b2: K('gel', 1.9, 'co_gra', 'spazzata pioggia', Tx('Clac.'), Tx('Clac clac clac.')),
  co_b3: K('omb', 2.4, 'co_ann', 'marchio corona pioggia urlo', Tx('IL TRONO È OCCUPATO'), Tx('SOTTO C’È ALTRO SOTTO'), { ep: 1 }),
  ra_b1: K('nat', 1.9, 'ra_ver', 'pioggia linea', Tx('Crac.'), Tx('Crac, crac.')),
  ra_b2: K('omb', 1.9, 'ra_ver', 'marchio corona', Tx('Il tuo filo è corto. Lo vedo anche senza occhi.'), Tx('Sorelle, tagliate.')),
  ra_b3: K('nat', 2.4, 'ra_ver', 'spazzata linea pioggia corona', Tx('Manca poco. Un morso, due.'), Tx('Avete svegliato i piccoli.'), { ep: 1 }),
};
export const Signori = {
  lordReset(u) { const R = u.sg; u.sg = null; for (const q of R.adds) if (!q.gone && !q.dead) this.despawn(q); const k = u.hp / u.mhp; u.hpk = 1; u.stats(); u.hp = Math.round(u.mhp * k); u.fxs = u.fxs.filter(f => !f.sg); },
  lordDie(u) { for (const q of u.sg?.adds || []) if (!q.gone && !q.dead) this.after(() => !q.gone && !q.dead && this.cb.kill(this.me, q), 300 + Math.random() * 900); u.sg = null; },
  // true se il signore è occupato in una mossa e deve stare fermo
  lord(u, t) { const T = this.time, C = LORD[u.mk]; if (!C) return false; let R = u.sg;
    if (!R) { const n = this.near(u.pos.x, u.pos.z, 36).filter(q => !q.dead && !q.npc && q.kind !== 'door' && q.realm !== 'mob' && !q.owner).length, k = u.hp / u.mhp; R = u.sg = { t0: T, next: T + 6, ph: 0, adds: [], i: 0 }; u.hpk = C.k * clamp(n / 8, .34, 3); this.cb.add(u, { k: 'buff', n: Tx('Signore del luogo'), d: 9999, src: u, sg: 1, st: { pow: clamp(.35 + n * .1, .4, 2.4) * (C.p || 1) }, ic: 'rage' }); u.stats(); u.hp = Math.round(u.mhp * k); if (u.vis || u.camD < 60) { this.ui.banner(u.name, C.ep ? Tx('Raccogli tutto il battaglione') : Tx('Il signore di questo posto')); this.ui.bubble(u, C.ini); this.snd.sting?.('drago'); } return false; }
    if (R.hold > T) return true; const L = this.near(u.pos.x, u.pos.z, 30).filter(q => !q.dead && !q.npc && q.realm !== 'mob' && q.kind !== 'door' && !q.owner); if (!L.length || u.cc) return false;
    const x = u.hp / u.mhp, ph = x < .22 ? 3 : x < .5 ? 2 : x < .75 ? 1 : 0;
    if (ph > R.ph) { R.ph = ph; if (ph === 2) this.ui.bubble(u, C.meta); if (ph === 3) { this.cb.add(u, { k: 'buff', n: Tx('Furia'), d: 900, src: u, sg: 1, st: { pow: .22, has: .2 }, ic: 'rage' }); if (this.me.dist(u) < 45) this.ui.toast(Tx`${u.name} è allo stremo, e furioso`); } else { this.lordAdds(u, R, C, L, (C.ep ? 4 : 2) + (ph === 2 ? 1 : 0)); if (C.riparo && ph === 2) { R.rip = T + 26; this.cb.add(u, { k: 'buff', n: Tx('Riparo'), d: 26, src: u, sg: 1, st: { dr: .75 }, ic: 'shield' }); if (this.me.dist(u) < 45) this.ui.toast(Tx('Il signore è al riparo finché vivono i suoi: abbatteteli')); } } u.anim('raise', 1); R.hold = T + 1; R.next = Math.max(R.next, T + 3.5); return true; }
    if (R.rip && (T > R.rip || !R.adds.some(q => !q.dead && !q.gone))) { R.rip = 0; u.fxs = u.fxs.filter(f => f.n !== Tx('Riparo')); this.fx.ring(u.pos, 5, 0xffffff, .6); }
    if (T - R.t0 > 360 && !R.mad) { R.mad = 1; this.cb.add(u, { k: 'buff', n: Tx('Pazienza finita'), d: 900, src: u, sg: 1, st: { pow: .6, has: .4 }, ic: 'rage' }); this.ui.toast(Tx`${u.name} ha perso la pazienza`); }
    if (T < R.next || u.cast) return false; const M = C.mosse.split(' '), m = M[R.i++ % M.length], near = L.filter(q => u.dist(q) < 8).length; R.next = T + (C.ep ? 7 : 8.5) - R.ph * .8 + Math.random() * 1.5;
    const pick = () => L[Math.floor(Math.random() * L.length)], F = (a, b, r, o) => this.fall(u, a, b, r, C.el, { n: NOMI[m], k: 1.05, ...o });
    if (m === 'spazzata') { if (!near) { R.next = T + 4; return false; } this.tail(u); R.hold = T + .8; return true; }
    if (m === 'urlo') { this.roar(u); u.anim('raise', 1); R.hold = T + 1; return true; }
    u.anim('raise', 1.1); R.hold = T + 1.1;
    if (m === 'pioggia') { const n = (C.ep ? 5 : 2) + R.ph; for (let i = 0; i < n; i++) this.after(() => { if (u.dead || u.gone) return; const q = pick(); if (!q.dead) F(q.pos.x + (Math.random() - .5) * 2, q.pos.z + (Math.random() - .5) * 2, 3.6); }, i * 320); }
    else if (m === 'corona') { const d = R.i % 2 ? 7.5 : 4, n = d > 5 ? 10 : 6; for (let i = 0; i < n; i++) { const a = i / n * TAU, X = u.pos.x + Math.sin(a) * d, Z = u.pos.z + Math.cos(a) * d; if (this.nav.free(X, Z)) F(X, Z, 2.7); } }
    else if (m === 'linea') { const q = t.dead ? pick() : t, a = Math.atan2(q.pos.x - u.pos.x, q.pos.z - u.pos.z); for (let i = 0; i < 6; i++) { const X = u.pos.x + Math.sin(a) * (3.5 + i * 3.6), Z = u.pos.z + Math.cos(a) * (3.5 + i * 3.6); if (!this.nav.free(X, Z)) break; this.after(() => !u.dead && !u.gone && F(X, Z, 2.6), i * 130); } }
    else if (m === 'marchio') { const q = pick(); if (q === this.me) this.ui.toast(Tx('Sei segnato: allontanati dagli altri')); this.fx.rise(q.pos, D.SCH[C.el][1], 24, 1.2); this.cb.add(q, { k: 'deb', n: Tx('Segnato'), d: 3, src: u, st: { spd: 0 }, ic: 'mark' }); this.after(() => { if (!u.dead && !u.gone && !q.dead && !q.gone) F(q.pos.x, q.pos.z, 5.6, { k: 1.9 }); }, 1500); }
    return true; },
  lordAdds(u, R, C, L, n) { const m = D.MOBS[C.adds]; if (!m) return; R.adds = R.adds.filter(q => !q.gone && !q.dead); n = Math.round(n * clamp(L.length / 8, .5, 2)); for (let i = 0; i < n && R.adds.length < 9; i++) { const a = i / n * TAU + 1, f = this.free(u.pos.x + Math.sin(a) * 8, u.pos.z + Math.cos(a) * 8), q = this.spawn({ name: m.n, mob: { ...m, hp: m.hp * .8 }, mk: C.adds, lv: Math.max(1, u.lv - 2), look: { ...m.b, ...(m.b.cls ? { seed: 1 + i % 2, sex: m.b.sex || 0, st: m.b.st } : {}) }, race: null, spd: m.spd, hx: u.hx, hz: u.hz, elite: 1.2, yaw: a }, f[0], f[1]), t = L[i % L.length]; q.threat.set(t, 1); q.target = t; q.combat = 6; q.add = 1; R.adds.push(q); this.fx.rise(q.pos, D.SCH[C.el][1], 12, .8); } },
};
const NOMI = { pioggia: Tx('Pioggia'), corona: Tx('Corona'), linea: Tx('Solco'), marchio: Tx('Segno') };
