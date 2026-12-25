// I signori dei sotterranei: si misurano su quanti sono venuti a trovarli, chiamano rinforzi e lasciano cerchi a terra da cui scappare.
import { THREE } from './gfx.js';
import * as D from './data.js';
import { clamp, hyp, TAU } from './util.js';
const K = (el, k, adds, mosse, ini, meta, o = {}) => ({ el, k, adds, mosse, ini, meta, ...o });
const LORD = {
  l_b1: K('nat', 1.4, 'l_rat', 'pioggia spazzata', 'Questo buco l’ho scavato io. Il tuo lo scavo adesso.', 'Più a fondo!', { p: .4 }),
  l_b2: K('fis', 1.4, 'l_rat', 'spazzata linea', 'Le botti si pagano. Sempre.', 'Topi! Il conto!', { p: .4 }),
  l_b3: K('gel', 1.4, 'l_rat', 'pioggia urlo', 'Avete gli occhi asciutti. Rimedio subito.', 'La marea sale, sentite?', { p: .4 }),
  d_boss: K('nat', 2, 'd_rad', 'linea pioggia spazzata', 'Guardami in faccia. Ah, già.', 'La radice non dimentica.', { p: .7 }),
  w_boss: K('omb', 2, 'w_cro', 'corona linea spazzata', 'Non vedo chi sei. Non mi serve.', 'In piedi, sudditi.', { p: .7 }),
  s_boss: K('gel', 2, 's_dra', 'spazzata pioggia urlo', 'Avete portato il caldo. Che gentili.', 'Draugr, a tavola!', { p: .7 }),
  d_b2: K('nat', 2, 'd_rad', 'pioggia corona marchio', 'Cresce tutto, qui. Anche i vostri nomi.', 'Stringete, radici.', { p: .7 }),
  w_b2: K('luc', 2, 'w_fra', 'corona marchio urlo', '…', '…!', { p: .7 }),
  s_b2: K('gel', 2, 's_dra', 'pioggia linea corona', 'Bianca la neve, bianchi voi, tra poco.', 'L’inverno ha fame.', { p: .7 }),
  n_b1: K('omb', 2.2, 'n_spe', 'urlo corona marchio', 'Sssh.', 'Ancora rumore.'),
  n_b2: K('omb', 2.2, 'n_spe', 'spazzata marchio pioggia', 'Siete pochi. Per me sono sempre pochi.', 'Ancora!'),
  n_b3: K('omb', 2.6, 'n_spe', 'corona linea marchio pioggia', 'Ero seduto.', 'Mi avete fatto alzare. Peccato.', { ep: 1 }),
  mu_b1: K('nat', 2.4, 'mu_fol', 'pioggia corona', 'Che magri. Venite, c’è il tè.', 'Nipotini, gli ospiti non hanno finito!'),
  tt_b1: K('fis', 2.4, 'tt_gio', 'spazzata pioggia', 'La cena parla? La cena non parla.', 'Piccoli, a tavola! Anche senza mani lavate!'),
  sa_b1: K('fis', 2.4, 'sa_cob', 'linea spazzata', 'Mio il sale. Mio il pepe. Mie le vostre scarpe.', 'Sindacato! A me!'),
  sp_b1: K('gel', 2.6, 'sp_rif', 'corona marchio pioggia', 'Sei tornato. Hai cambiato faccia, ma sei tornato.', 'Guardati bene. Quale dei due sei?', { riparo: 1 }),
  cr_b1: K('omb', 2.6, 'cr_osa', 'linea spazzata marchio', 'Giochiamo. Se vinco, tengo la tua testa. Se perdi, pure.', 'Raddoppio!'),
  fo_b1: K('fuo', 2.6, 'fo_ele', 'pioggia corona linea', 'Tu sei storto. Ti raddrizzo.', 'Più aria al fuoco!'),
  si_b1: K('omb', 1.9, 'si_cav', 'linea urlo', 'I signori non ricevono.', 'Mostrategli la porta. Quella di sotto.'),
  si_b2: K('nat', 1.9, 'si_alb', 'pioggia corona', 'Prima di voi c’ero io. Dopo di voi, anche.', 'La terra si ricorda.'),
  si_b3: K('spi', 2.4, 'si_cav', 'corona marchio pioggia linea', 'Benvenuti. Attenti a non cadere verso l’alto.', 'Capovolgeteli!', { riparo: 1, ep: 1 }),
  co_b1: K('fis', 1.9, 'co_ann', 'spazzata linea', 'Tutti ai remi. Anche voi.', 'Uomini in mare! Tutti!'),
  co_b2: K('gel', 1.9, 'co_gra', 'spazzata pioggia', 'Clac.', 'Clac clac clac.'),
  co_b3: K('omb', 2.4, 'co_ann', 'marchio corona pioggia urlo', 'IL TRONO È OCCUPATO', 'SOTTO C’È ALTRO SOTTO', { ep: 1 }),
  ra_b1: K('nat', 1.9, 'ra_ver', 'pioggia linea', 'Crac.', 'Crac, crac.'),
  ra_b2: K('omb', 1.9, 'ra_ver', 'marchio corona', 'Il tuo filo è corto. Lo vedo anche senza occhi.', 'Sorelle, tagliate.'),
  ra_b3: K('nat', 2.4, 'ra_ver', 'spazzata linea pioggia corona', 'Manca poco. Un morso, due.', 'Avete svegliato i piccoli.', { ep: 1 }),
};
export const Signori = {
  lordReset(u) { const R = u.sg; u.sg = null; for (const q of R.adds) if (!q.gone && !q.dead) this.despawn(q); const k = u.hp / u.mhp; u.hpk = 1; u.stats(); u.hp = Math.round(u.mhp * k); u.fxs = u.fxs.filter(f => !f.sg); },
  lordDie(u) { for (const q of u.sg?.adds || []) if (!q.gone && !q.dead) this.after(() => !q.gone && !q.dead && this.cb.kill(this.me, q), 300 + Math.random() * 900); u.sg = null; },
  // true se il signore è occupato in una mossa e deve stare fermo
  lord(u, t) { const T = this.time, C = LORD[u.mk]; if (!C) return false; let R = u.sg;
    if (!R) { const n = this.near(u.pos.x, u.pos.z, 36).filter(q => !q.dead && !q.npc && q.kind !== 'door' && q.realm !== 'mob' && !q.owner).length, k = u.hp / u.mhp; R = u.sg = { t0: T, next: T + 6, ph: 0, adds: [], i: 0 }; u.hpk = C.k * clamp(n / 8, .34, 3); this.cb.add(u, { k: 'buff', n: 'Signore del luogo', d: 9999, src: u, sg: 1, st: { pow: clamp(.35 + n * .1, .4, 2.4) * (C.p || 1) }, ic: 'rage' }); u.stats(); u.hp = Math.round(u.mhp * k); if (u.vis || u.camD < 60) { this.ui.banner(u.name, C.ep ? 'Raccogli tutto il battaglione' : 'Il signore di questo posto'); this.ui.bubble(u, C.ini); this.snd.sting?.('drago'); } return false; }
    if (R.hold > T) return true; const L = this.near(u.pos.x, u.pos.z, 30).filter(q => !q.dead && !q.npc && q.realm !== 'mob' && q.kind !== 'door' && !q.owner); if (!L.length || u.cc) return false;
    const x = u.hp / u.mhp, ph = x < .22 ? 3 : x < .5 ? 2 : x < .75 ? 1 : 0;
    if (ph > R.ph) { R.ph = ph; if (ph === 2) this.ui.bubble(u, C.meta); if (ph === 3) { this.cb.add(u, { k: 'buff', n: 'Furia', d: 900, src: u, sg: 1, st: { pow: .22, has: .2 }, ic: 'rage' }); if (this.me.dist(u) < 45) this.ui.toast(`${u.name} è allo stremo, e furioso`); } else { this.lordAdds(u, R, C, L, (C.ep ? 4 : 2) + (ph === 2 ? 1 : 0)); if (C.riparo && ph === 2) { R.rip = T + 26; this.cb.add(u, { k: 'buff', n: 'Riparo', d: 26, src: u, sg: 1, st: { dr: .75 }, ic: 'shield' }); if (this.me.dist(u) < 45) this.ui.toast('Il signore è al riparo finché vivono i suoi: abbatteteli'); } } u.anim('raise', 1); R.hold = T + 1; R.next = Math.max(R.next, T + 3.5); return true; }
    if (R.rip && (T > R.rip || !R.adds.some(q => !q.dead && !q.gone))) { R.rip = 0; u.fxs = u.fxs.filter(f => f.n !== 'Riparo'); this.fx.ring(u.pos, 5, 0xffffff, .6); }
    if (T - R.t0 > 360 && !R.mad) { R.mad = 1; this.cb.add(u, { k: 'buff', n: 'Pazienza finita', d: 900, src: u, sg: 1, st: { pow: .6, has: .4 }, ic: 'rage' }); this.ui.toast(`${u.name} ha perso la pazienza`); }
    if (T < R.next || u.cast) return false; const M = C.mosse.split(' '), m = M[R.i++ % M.length], near = L.filter(q => u.dist(q) < 8).length; R.next = T + (C.ep ? 7 : 8.5) - R.ph * .8 + Math.random() * 1.5;
    const pick = () => L[Math.floor(Math.random() * L.length)], F = (a, b, r, o) => this.fall(u, a, b, r, C.el, { n: NOMI[m], k: 1.05, ...o });
    if (m === 'spazzata') { if (!near) { R.next = T + 4; return false; } this.tail(u); R.hold = T + .8; return true; }
    if (m === 'urlo') { this.roar(u); u.anim('raise', 1); R.hold = T + 1; return true; }
    u.anim('raise', 1.1); R.hold = T + 1.1;
    if (m === 'pioggia') { const n = (C.ep ? 5 : 2) + R.ph; for (let i = 0; i < n; i++) this.after(() => { if (u.dead || u.gone) return; const q = pick(); if (!q.dead) F(q.pos.x + (Math.random() - .5) * 2, q.pos.z + (Math.random() - .5) * 2, 3.6); }, i * 320); }
    else if (m === 'corona') { const d = R.i % 2 ? 7.5 : 4, n = d > 5 ? 10 : 6; for (let i = 0; i < n; i++) { const a = i / n * TAU, X = u.pos.x + Math.sin(a) * d, Z = u.pos.z + Math.cos(a) * d; if (this.nav.free(X, Z)) F(X, Z, 2.7); } }
    else if (m === 'linea') { const q = t.dead ? pick() : t, a = Math.atan2(q.pos.x - u.pos.x, q.pos.z - u.pos.z); for (let i = 0; i < 6; i++) { const X = u.pos.x + Math.sin(a) * (3.5 + i * 3.6), Z = u.pos.z + Math.cos(a) * (3.5 + i * 3.6); if (!this.nav.free(X, Z)) break; this.after(() => !u.dead && !u.gone && F(X, Z, 2.6), i * 130); } }
    else if (m === 'marchio') { const q = pick(); if (q === this.me) this.ui.toast('Sei segnato: allontanati dagli altri'); this.fx.rise(q.pos, D.SCH[C.el][1], 24, 1.2); this.cb.add(q, { k: 'deb', n: 'Segnato', d: 3, src: u, st: { spd: 0 }, ic: 'mark' }); this.after(() => { if (!u.dead && !u.gone && !q.dead && !q.gone) F(q.pos.x, q.pos.z, 5.6, { k: 1.9 }); }, 1500); }
    return true; },
  lordAdds(u, R, C, L, n) { const m = D.MOBS[C.adds]; if (!m) return; R.adds = R.adds.filter(q => !q.gone && !q.dead); n = Math.round(n * clamp(L.length / 8, .5, 2)); for (let i = 0; i < n && R.adds.length < 9; i++) { const a = i / n * TAU + 1, f = this.free(u.pos.x + Math.sin(a) * 8, u.pos.z + Math.cos(a) * 8), q = this.spawn({ name: m.n, mob: { ...m, hp: m.hp * .8 }, mk: C.adds, lv: Math.max(1, u.lv - 2), look: { ...m.b, ...(m.b.cls ? { seed: 1 + i % 2, sex: m.b.sex || 0, st: m.b.st } : {}) }, race: null, spd: m.spd, hx: u.hx, hz: u.hz, elite: 1.2, yaw: a }, f[0], f[1]), t = L[i % L.length]; q.threat.set(t, 1); q.target = t; q.combat = 6; q.add = 1; R.adds.push(q); this.fx.rise(q.pos, D.SCH[C.el][1], 12, .8); } },
};
const NOMI = { pioggia: 'Pioggia', corona: 'Corona', linea: 'Solco', marchio: 'Segno' };
