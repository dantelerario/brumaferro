// Guida ai primi passi: una scheda per volta, con una sola cosa da fare. Quando chi gioca la fa, passa da sola alla successiva.
// I passi stanno in PASSI. Lo stato sta nel personaggio, S.guida = { s, f }: s = 0 da chiedere, 1 attiva, 2 chiusa, 3 finita; f = ciò che è già successo e i passi superati (1 fatto, 2 saltato).
// Il passo corrente non si salva: è il primo non ancora superato. Così le cose fatte prima, o in altro ordine, non fermano mai la guida.
import { Tx } from './lingua.js';
import * as D from './data.js';
import { ZONES, REALMS, PLACES, apre } from './zones.js';
import { via } from './via.js';
import { CASE } from './home.js';
import { hostile } from './sim.js';
import { JOB, esc } from './ui.js';
import { SOGLIE, CAVALLO } from './bilancio.js';
import { hyp, angDiff } from './util.js';
const $ = i => document.getElementById(i), COL = '#5fe8cf', obj = v => !!v && typeof v === 'object' && !Array.isArray(v), metri = d => `${Math.round(d)} m`;
const GIRO = ['vendor', 'smith', 'task', 'healer', 'stable'];
// a che cosa serve chi abita qui, in una riga
const CHI = {
  vendor: Tx('Pozioni, gioielli e tinture. Compra anche quello che trovi.'),
  smith: Tx('Ripara, vende armi e armature, presta la bottega per forgiare.'),
  task: Tx('Un incarico per volta, sempre uno nuovo. Paga chi abbatte mostri.'),
  healer: Tx('La morte indebolisce. Lei ti rimette in sesto.'),
  stable: Tx('Ti porta a cavallo negli altri paesi. Si paga.'),
};
// k: codice; v: «v» villaggio, «c» capitale; n: titolo; fatto: superato?; t: testo intero, al massimo 25 parole con titolo e voci; r: la riga che resta a caccia, in viaggio e in lotta
// su: dove va il segnale; meta: dove va quando su non dice niente, e sempre sulla mappa grande; luce: i pulsanti da illuminare; voci: cose da spuntare; fin: la riga dentro una finestra aperta; qui: 1 se il passo vale in ogni terra
const PASSI = [
  { k: 'muovi', v: 'v', qui: 1, n: Tx('Muoviti'), fatto: q => q.f.cam && q.f.vis, t: () => Tx('Cammina con {avanti} {sinistra} {indietro} {destra}. Tieni premuto il mouse e trascina per guardarti attorno.'), r: () => Tx('Cammina e guardati attorno'), voci: q => [[Tx('Cammina'), q.f.cam], [Tx('Guardati attorno'), q.f.vis]] },
  { k: 'parla', v: 'v', n: Tx('La prima missione'), fatto: q => q.presa || q.resa || q.esperto, t: q => Tx`Cerca ${q.nome(q.capo)}, sotto il segnale. Da vicino premi {usa}, leggi e accetta.`, r: q => Tx`${q.nome(q.capo)} ha una missione`, su: q => q.gente(q.capo), luce: q => `#panels [data-ac="${q.mis.id}"]`, fin: (q, id, u) => !u || q.presa ? '' : q.daCapo(u) ? Tx('Leggi che cosa serve, poi accetta.') : Tx`Per cominciare cerca ${q.nome(q.capo)}, sotto il segnale.` },
  { k: 'mappa', v: 'v', qui: 1, n: Tx('Dove andare'), fatto: q => q.f.mis && q.f.map, t: () => Tx('{missioni} apre le missioni, {mappa} la mappa. Lì un cerchio giallo segna dove andare.'), r: q => q.f.mis ? Tx('{mappa}: apri la mappa') : Tx('{missioni}: apri le missioni'), voci: q => [[Tx('Missioni'), q.f.mis], [Tx('Mappa'), q.f.map]], luce: q => `#menu [data-m="${q.f.mis ? 'map' : 'quests'}"]`, fin: (q, id) => id === 'quests' ? q.f.map ? Tx('Ecco che cosa devi fare. Puoi chiudere.') : Tx('Ecco che cosa devi fare. Adesso la mappa: {mappa}.') : id === 'map' ? Tx('La freccia bianca sei tu. I cerchi gialli segnano le missioni.') : '' },
  { k: 'giro', v: 'v', n: Tx('Chi c’è qui'), fatto: q => q.f.poz || q.povero && q.f.v_vendor, su: q => q.gente(q.vicino('vendor')), voci: q => GIRO.map(j => [JOB[j], q.f['v_' + j]]), luce: () => '#panels [data-po]:not(:disabled)',
    t: q => { const m = q.vicino('vendor'), n = q.nome(m); return !m ? Tx('Cerca un mercante: ti serve una pozione.') : q.povero ? Tx`Per una pozione ti mancano le monete. Passa lo stesso da ${n}.` : q.lontano(m) < 5 ? Tx('Premi {usa} e compra una pozione: in lotta ti salva la vita.') : Tx`Compra una pozione da ${n}. Avvicinati agli altri: ti dico a che cosa servono.`; },
    r: q => Tx`Una pozione da ${q.nome(q.vicino('vendor'))}`, fin: (q, id, u) => u?.job !== 'vendor' ? '' : q.f.poz ? Tx('Fatto. La trovi sulla barra.') : q.povero ? Tx('Le monete non bastano: le lasciano i mostri. Torna più tardi.') : Tx('Compra una pozione: basta un clic sul prezzo.') },
  { k: 'lupo', v: 'v', n: Tx('La prima lotta'), fatto: q => q.esperto || q.resa || q.vinto && (q.f.sedia || q.presa?.p >= 3 || q.pronta), t: q => LOTTA[q.fase()][0](q), r: q => LOTTA[q.fase()][1](q), su: q => ['vai', 'scegli'].includes(q.fase()) ? q.preda() : null, voci: q => [[Tx('Scegli'), q.f.scelto], q.G.me.melee || q.G.me.C.bow ? [Tx('Attacca'), q.f.att] : 0, [Tx('Abilità'), q.f.colpo], [Tx('Riposa'), q.f.sedia]].filter(Boolean), luce: q => ({ colpisci: `#hot .sl[data-i="${q.casella()}"]`, ferito: `#hot .sl[data-i="${q.rossa()}"]` })[q.fase()] || '' },
  { k: 'ritorno', v: 'v', n: Tx('La ricompensa'), fatto: q => q.resa || q.esperto && !q.presa, su: q => q.pronta || !q.presa ? q.gente(q.capo) : q.G.me.combat > 0 ? null : q.preda(), luce: q => q.pronta ? `#panels [data-tn="${q.mis.id}"]` : `#panels [data-ac="${q.mis.id}"]`,
    t: q => !q.presa ? Tx`La missione non è più con te. Riprendila da ${q.nome(q.capo)}.` : q.pronta ? Tx`Missione compiuta. Torna da ${q.nome(q.capo)} e riscuoti.` : Tx`Finisci la missione: ${q.mancano()}. Dopo ogni lotta siediti con {siedi} e recupera.`,
    r: q => !q.presa ? Tx`Riprendi la missione da ${q.nome(q.capo)}` : q.pronta ? Tx`Torna da ${q.nome(q.capo)}: ${metri(q.lontano(q.capo))}` : q.stanco() ? Tx('{siedi}: siediti e recupera') : Tx`Continua: ${q.mancano()}`, fin: (q, id, u) => !q.daCapo(u) ? '' : q.resa ? Tx('Fatto: il premio è nella borsa.') : q.pronta ? Tx('Riscuoti: il premio finisce nella borsa.') : '' },
  { k: 'premio', v: 'v', qui: 1, n: Tx('Il premio'), fatto: q => q.f.borsa && (!q.meglio() || q.f.veste), t: q => q.meglio() ? Tx('Premi {borsa}, poi clicca il pezzo con la freccia verde: lo indossi.') : Tx('Premi {borsa}: qui finisce ciò che trovi. Una freccia verde segna i pezzi migliori.'), r: () => Tx('{borsa}: apri la borsa'), luce: q => q.G.ui.open !== 'bag' ? '#menu [data-m="bag"]' : q.G.ui.sm ? '#panels [data-sm]' : '#panels .cell.up[data-eq]', fin: (q, id) => id !== 'bag' ? '' : q.f.premio || !q.meglio() ? Tx('Fatto. Ciò che non usi si vende, si smonta o si regala ai compagni.') : q.G.ui.sm ? Tx('Spegni «Smonta», altrimenti il pezzo va in briciole.') : Tx('Clicca il pezzo con la freccia verde: lo indossi.') },
  { k: 'capitale', v: 'v', n: Tx('La capitale'), fatto: q => q.inCap(), meta: q => ({ x: q.cap[1], z: q.cap[2], n: q.cap[0] }), su: q => { const s = q.vicino('stable'); return q.paga() && s && q.lontano(s) < 60 && !q.G.me.mounted ? q.gente(s) : null; }, luce: q => q.G.ui.open === 'talk' ? `#panels [data-ri="${q.cap[0]}"]` : '',
    t: q => q.paga() ? Tx`${q.cap[0]}: vacci a piedi, oppure paga lo stalliere e ti ci porta il suo cavallo.` : Tx`${q.cap[0]}: segui la strada a piedi. Per lo stalliere mancano le monete.`, r: q => q.G.me.route ? Tx`In viaggio per ${q.G.me.route.n}` : `${q.cap[0]}: ${metri(q.lontano({ x: q.cap[1], z: q.cap[2] }))}`, fin: (q, id, u) => u?.job === 'stable' && !q.inCap() ? Tx`Scegli ${q.cap[0]}, oppure chiudi e vacci da te.` : '' },
  { k: 'rec', v: 'c', n: Tx('Il gruppo'), fatto: q => q.S.party.length > 0, su: q => q.gente(q.cit('recruit')), t: q => Tx`Parla con ${q.nome(q.cit('recruit'))} e completa il gruppo. Sette compagni, gratis.`, r: q => Tx`${q.nome(q.cit('recruit'))}, reclutatore`, luce: () => '#panels [data-fill]:not(:disabled)', fin: (q, id, u) => u?.job !== 'recruit' ? '' : q.S.party.length ? Tx('Fatto. Il tuo gruppo ti segue e combatte con te.') : Tx('Completa il gruppo: non costa niente.') },
  { k: 'armi', v: 'c', n: Tx('Il maestro d’armi'), fatto: q => q.f.j_trainer, su: q => q.gente(q.cit('trainer')), r: q => Tx`${q.nome(q.cit('trainer'))}, maestro d’armi`,
    t: q => { const n = q.nome(q.cit('trainer')); return !q.S.base ? Tx`Parla con ${n}: specializzazioni, duelli e, dal livello ${q.via1}, la Via della tua classe.` : q.S.lv < SOGLIE.classe ? Tx`Parla con ${n}. Al livello ${SOGLIE.classe} sceglierai qui la tua classe.` : Tx`Parla con ${n}: puoi scegliere la tua classe.`; }, fin: (q, id, u) => u?.job === 'trainer' ? q.S.base ? '' : q.S.auto === 0 ? Tx('I punti dei rami si spendono qui.') : Tx('I rami crescono da soli, finché non scegli di farlo a mano.') : '' },
  { k: 'forziere', v: 'c', n: Tx('Il forziere'), fatto: q => q.f.j_vault, su: q => q.gente(q.cit('vault')), t: q => Tx`Parla con ${q.nome(q.cit('vault'))}: quando la borsa è piena, qui c’è posto per quaranta oggetti.`, r: q => Tx`${q.nome(q.cit('vault'))}, custode`, fin: (q, id, u) => u?.job === 'vault' ? Tx('Un clic deposita, un clic riprende.') : '' },
  { k: 'gilda', v: 'c', n: Tx('La gilda'), fatto: q => q.f.j_guild || q.S.guild, su: q => q.gente(q.cit('guild')), t: q => Tx`Parla con ${q.nome(q.cit('guild'))}: qui si fonda una gilda. Con la gilda si rivendicano i castelli.`, r: q => Tx`${q.nome(q.cit('guild'))}, araldo`, fin: (q, id, u) => u?.job === 'guild' ? Tx('Non serve farlo adesso: l’araldo non scappa.') : '' },
  { k: 'obelisco', v: 'c', n: Tx('L’Obelisco di Guerra'), fatto: q => q.f.viaggi, su: q => q.obelisco(), t: () => Tx('Avvicinati e premi {usa}: porta ai campi di battaglia, alla frontiera e alle case.'), r: () => Tx('Obelisco di Guerra'), fin: (q, id) => id === 'travel' ? Tx('Guarda dove porta. Puoi chiudere e tornarci quando vuoi.') : '' },
];
const LOTTA = {
  vai: [() => Tx('Segui il segnale fuori dal villaggio, fino ai lupi. Affrontane uno alla volta.'), q => { const p = q.preda(); return p ? `${p.n}: ${metri(q.lontano(p))}` : Tx('Cerca una preda'); }],
  scegli: [() => Tx('Scegli il lupo più vicino con {nemico}, oppure con un clic.'), () => Tx('{nemico}: scegli il lupo')],
  attacca: [q => q.G.me.melee ? Tx('Avvicinati e premi {auto}: i colpi partono da soli.') : Tx('Premi {auto}: tiri da solo, anche da lontano.'), () => Tx('{auto}: attacca')],
  colpisci: [q => q.G.me.melee ? Tx`Premi {casella${q.casella()}} per usare la tua abilità: fa più male.` : Tx`Resta fermo e premi {casella${q.casella()}}: colpisci da lontano.`, q => Tx`{casella${q.casella()}}: usa l’abilità`],
  ferito: [q => Tx`Sei ferito. Premi {casella${q.rossa()}} e bevi la pozione rossa.`, q => Tx`{casella${q.rossa()}}: bevi la pozione`],
  finisci: [() => Tx('Continua a colpire finché non cade.'), () => Tx('Continua finché non cade')],
  riposa: [() => Tx('Ben fatto. Premi {siedi}: da seduto recuperi in fretta. Fallo dopo ogni lotta.'), () => Tx('{siedi}: siediti e recupera')],
};
// dopo l'ultimo passo, alla prima morte, e lontano dal proprio regno
const FINE = { k: 'fine', qui: 1, n: Tx('Il resto è tuo'), t: () => Tx('Salendo di livello si apre altro: battaglie, sotterranei, castelli, draghi. L’elenco è qui sotto.'), r: () => Tx('Che cosa puoi fare'), tasto: ['cosa', Tx('Che cosa puoi fare')] };
const MORTE = { k: 'morte', qui: 1, n: Tx('Sei caduto'), luce: () => '#rel', t: q => q.G.me.dead ? Tx`Rialzati con il pulsante al centro. Dal livello ${SOGLIE.lapide} lasci una lapide: pregaci e riprendi esperienza. La guaritrice toglie la debolezza.` : Tx`Dal livello ${SOGLIE.lapide} cadendo lasci una lapide: pregaci e riprendi esperienza. La guaritrice toglie la debolezza.`, tasto: q => q.G.me.dead ? null : ['capito', Tx('Ho capito')] };
const ALTROVE = { k: 'altrove', qui: 1, n: Tx('La guida aspetta'), su: q => { const o = q.G.world.Z.dng && q.G.world.objs.find(o => o.kind === 'exit'); return o ? { x: o.x, z: o.z, n: Tx('Uscita') } : null; } };

export class Guida {
  constructor(G) { this.G = G; this.zero(); }
  zero() { this.tk = 0; this.cam = this.vis = 0; this.ap = this.ok = this.fin = this.nota = this.mor = this.ult = this.lp = null; this.stretto = 0; this.larga = 240; }

  // ---------- stato ----------
  get S() { return this.G.sv; }
  get st() { const g = this.G.sv?.guida; return obj(g) && obj(g.f) ? g : null; }
  get f() { return this.st?.f || {}; }
  // all'ingresso in una terra. Chi comincia da zero sceglie se farsi guidare; chi c'era già trova la guida fra i comandi
  entra() { const G = this.G, S = G.sv; this.zero(); if (S.guida !== undefined && !(this.st && [0, 1, 2, 3].includes(S.guida.s))) delete S.guida; if (S.lv === 1 && !S.seen) { S.seen = 1; S.guida = { s: 0, f: {} }; } if (S.guida?.s === 0) this.chiedi(S, 1800); }
  chiedi(S, ms) { setTimeout(() => { const G = this.G; if (G.sv !== S || G.state !== 'play' || S.guida?.s !== 0 || G.ui.open === 'primi') return; if (G.ui.open) return this.chiedi(S, 1000); G.ui.panel('primi'); }, ms); }
  // la finestra iniziale chiusa senza rispondere vale come «Faccio da solo»
  scegli(si) { const g = this.st; if (!g || g.s) return; g.s = si ? 1 : 2; if (!si) this.G.ui.log(Tx('La guida resta fra i comandi, oppure scrivi /guida'), 'glo'); this.G.save(); }
  chiudi() { const g = this.st; if (!g) return; g.s = this.passo() === FINE ? 3 : 2; this.G.ui.log(Tx('Guida chiusa. Per riaprirla scrivi /guida, oppure cercala fra i comandi'), 'glo'); this.G.save(); this.ridisegna(); }
  riapri() { const S = this.G.sv, g = this.st || (S.guida = { s: 1, f: {} }); this.G.ui.closeAll(); this.passa(1); if (this.passo() === FINE) return this.G.ui.cosa(); g.s = 1; this.ap = this.passo().k; this.G.save(); this.ridisegna(); }
  ricomincia() { const S = this.G.sv; S.guida = { s: 1, f: this.f.morte ? { morte: 1 } : {} }; this.zero(); this.G.ui.closeAll(); this.G.save(); this.ridisegna(); }
  // «Salta» toglie ciò che si vede: prima la riga su chi si incontra, poi il passo
  salta() { if (this.nota) { this.nota = null; return this.ridisegna(); } const p = this.passo(), g = this.st; if (!g || !p.v) return; g.f[p.k] = 2; this.G.snd.play('sel'); this.G.save(); this.ridisegna(); }

  // ---------- ciò che i passi chiedono ----------
  get mis() { return D.QUESTS[this.S.realm].find(q => q.lv === 1); }
  get presa() { return this.S.q[this.mis.id]; } get resa() { return this.S.done.includes(this.mis.id); } get pronta() { return !!this.presa && this.presa.p >= this.mis.goal.n; }
  // chi ha già scelto la classe da un pezzo non ha bisogno dei lupi, se non ha quella missione in mano
  get esperto() { return this.S.lv >= SOGLIE.classe && !this.presa; }
  get vinto() { return this.f.preda || this.presa?.p > 0 || this.resa; }
  get cap() { return PLACES[this.S.realm].find(p => p[4] === 'cap'); } inCap() { return this.casa && this.lontano({ x: this.cap[1], z: this.cap[2] }) < this.cap[3]; }
  get casa() { return this.G.world.id === this.S.realm; }
  get via1() { return via(this.S.cls, this.S.realm, this.cap[0])[0].lv; }
  get povero() { return this.S.gold < Math.min(...Object.values(D.potion).map(p => p.cost)); }
  trova(job, luogo) { return this.G.npcs?.find(n => n.role === job && n.place === luogo); }
  get capo() { return this.trova(...this.mis.giver.split('@')); } cit(job) { return this.trova(job, this.cap[0]); }
  daCapo(u) { return !!u && u.spot === this.capo; }
  // il più vicino di quel mestiere, in un paese del proprio regno
  vicino(job) { const S = this.S, L = PLACES[this.G.world.id] || []; let b = null, bd = 1e9; for (const n of this.G.npcs || []) if (n.role === job && !n.trav && (n.realm || this.G.world.Z.realm) === S.realm && L.some(p => p[0] === n.place)) { const d = this.lontano(n); if (d < bd) { bd = d; b = n; } } return b; }
  nome(n) { return n ? this.G.npcName(n) : Tx('chi ti serve'); }
  // oltre 120 metri una persona non è in scena, ma il suo posto si conosce
  gente(n) { if (!n) return null; const u = n.u && !n.u.gone ? n.u : null; return { x: u ? u.pos.x : n.x, z: u ? u.pos.z : n.z, u, n: this.nome(n) }; }
  lontano(n) { const p = this.G.me.pos, u = n?.u && !n.u.gone ? n.u.pos : n; return n ? hyp(u.x, u.z, p.x, p.z) : 1e9; }
  obelisco() { const L = this.G.world.objs.filter(o => o.kind === 'obelisk').sort((a, b) => hyp(a.x, a.z, this.cap[1], this.cap[2]) - hyp(b.x, b.z, this.cap[1], this.cap[2])), o = L[0]; return o ? { x: o.x, z: o.z, n: Tx('Obelisco'), h: 7.4 } : null; }
  paga() { const p = this.cap; return this.S.gold >= this.G.rideCost(p); }
  borgo() { const p = this.G.me.pos; return (PLACES[this.G.world.id] || []).find(q => (q[4] === 'cap' || q[4] === 'vil') && hyp(q[1], q[2], p.x, p.z) < q[3] + 4); }
  // la preda più vicina: una bestia della missione, oppure la sua tana. Non cambia a ogni passo
  preda() { const G = this.G, me = G.me, k = this.mis.goal.kill, n = D.MOBS[k].n; if (this.lp && !this.lp.dead && !this.lp.gone && me.dist(this.lp) < (this.lpD || 0) * 1.4 + 12) return { x: this.lp.pos.x, z: this.lp.pos.z, u: this.lp, n }; const u = G.units.filter(u => u.mk === k && !u.dead && u.vis !== undefined).sort((a, b) => me.dist(a) - me.dist(b))[0]; this.lp = u || null; if (u) { this.lpD = me.dist(u); return { x: u.pos.x, z: u.pos.z, u, n }; } const c = (D.CAMPS[G.world.id] || []).filter(c => c[0] === k).sort((a, b) => hyp(a[3], a[4], me.pos.x, me.pos.z) - hyp(b[3], b[4], me.pos.x, me.pos.z))[0]; return c ? { x: c[3], z: c[4], n } : null; }
  mancano() { const n = this.mis.goal.n - this.presa.p; return n === 1 ? Tx('ne manca uno') : Tx`ne mancano ${n}`; }
  stanco() { const m = this.G.me; return m.combat <= 0 && !m.sit && m.hp < m.mhp * .6; }
  casella() { const me = this.G.me, i = this.S.bar.findIndex(id => me.ab.some(a => a.id === id && a.t === 'e' && !a.st)); return i < 0 ? 0 : i; } rossa() { return this.S.bar.indexOf('pot:hp'); }
  meglio() { const S = this.S; return S.bag.some(i => D.meglio(i, S.gear, S.cls)); }
  // a che punto è la prima lotta
  fase() { const G = this.G, me = G.me, f = this.f, t = me.target, T = t?.mob && !t.dead && hostile(me, t); if (T || me.combat > 0) { if (me.hp < me.mhp * .4 && me.combat > 0 && this.S.pots.hp > 0 && this.rossa() >= 0 && !(G.potT > G.time)) return 'ferito'; if (!T) return 'scegli'; if (!f.att && (me.melee || me.C.bow)) return 'attacca'; return f.colpo ? 'finisci' : 'colpisci'; } if (this.vinto) return 'riposa'; const p = this.preda(); return p?.u && me.dist(p.u) < 26 ? 'scegli' : 'vai'; }

  // ---------- passi ----------
  passo() { const f = this.f, V = PASSI.filter(p => p.v === 'v'), C = PASSI.filter(p => p.v === 'c'); return (this.inCap() ? [...C, ...V] : [...V, ...C]).find(p => !f[p.k]) || FINE; }
  // segna i passi superati, anche quelli più avanti. Muto: senza la spunta a schermo
  passa(muto) { const f = this.f, p = this.passo(); let n = 0; for (const q of PASSI) if (!f[q.k] && (q.qui || this.casa || q.k === 'giro' || q.k === 'rec') && q.fatto(this)) { f[q.k] = 1; n++; if (q === p && !muto) { this.ok = { p: q, t: 1.3 }; this.fin = q; this.G.snd.play('ok'); } } if (n) this.G.save(); return n; }
  // a ogni fotogramma, solo ciò che dura un attimo
  guarda(dt) { const G = this.G, me = G.me, f = this.f, cy = angDiff(this.cy ?? G.cy, G.cy); this.cy = G.cy; if (G.paused || me.dead) return;
    if (!f.muovi) { if ((me.mx || me.mz) && !me.route) { this.cam += Math.hypot(me.vx, me.vz) * dt; if (this.cam > 3) f.cam = 1; } if (G.drag) { this.vis += Math.abs(cy); if (this.vis > .5) f.vis = 1; } }
    if (!f.lupo) { const t = me.target; if (t?.mob && !t.dead && hostile(me, t)) { f.scelto = 1; this.ult = t; if (me.auto && me.combat > 0) f.att = 1; if (me.cast || me.gcd > 0) f.colpo = 1; } if (this.ult?.dead) { if (G.mineIn(this.ult) > 0) f.preda = 1; this.ult = null; } if (me.sit && f.preda) f.sedia = 1; } }
  // chi incontri: la prima volta che gli passi accanto, una riga dice a che cosa serve
  incontri(dt) { const G = this.G, f = this.f; if (this.nota && (this.nota.t -= dt) <= 0) this.nota = null; const i = PASSI.indexOf(this.passo()); if (i < 3 || i > 3 && $('guida').classList.contains('riga') || G.me.combat > 0 || G.me.mounted || G.me.dead || G.ui.open || this.nota || this.ok) return; for (const j of GIRO) { if (f['v_' + j]) continue; const n = this.vicino(j); if (!n || this.lontano(n) > 4.5) continue; f['v_' + j] = 1; if (j !== 'vendor' || f.poz) this.nota = { j, n: this.nome(n), t: 5.5 }; return; } }

  // ---------- agganci: li chiama l'interfaccia ----------
  // una finestra si è aperta o ridisegnata: segna il fatto, scrive la riga della guida, accende i pulsanti
  finestra(id, P) { const g = this.st; if (!g) return; if (this.finK === 'primi' && id !== 'primi') this.scegli(0); const f = g.f, G = this.G, S = G.sv, u = id === 'talk' ? G.talkU : null, tb = G.ui.tb || {}; if (id === 'quests') f.mis = 1; if (id === 'map' && tb.mp !== 'sc') f.map = 1; if (id === 'travel') f.viaggi = 1; if (u && ['trainer', 'vault', 'guild'].includes(u.job)) f['j_' + u.job] = 1; if (id === 'bag') { const k = Object.values(S.gear).map(i => i?.id).join(); if (this.finK !== 'bag') this.veste = k; else if (this.veste !== k) f.veste = 1; if (S.bag.length || this.resa) f.borsa = 1; }
    const nuova = this.finK !== id; this.finK = id; if (g.s !== 1 || G.state !== 'play') return; if (nuova) this.fin = null; const L = [this.fin, this.passo()]; let t = ''; for (const p of L) if (p && (t = p.fin?.(this, id, u) || '')) { this.fin = p; break; } if (!t && id === 'map') { const s = this.dove(1); if (s) t = Tx`Il segnale verde acqua: ${s.n}.`; }
    if (t) P.querySelector('.pb').insertAdjacentHTML('beforebegin', `<p class="gst"><b>${Tx('Guida')}</b> <span>${this.testo(t)}</span></p>`); this.luci(); this.posto(); }
  chiusa(id) { if (id === 'primi') this.scegli(0); this.finK = null; this.fin = null; this.luci(); this.posto(); }
  comprata() { const g = this.st; if (g) { g.f.poz = 1; g.f.v_vendor = 1; } }
  get attiva() { const g = this.st, me = this.G.me; if (!g || !me.C || !this.G.npcs) return null; if ((g.s === 1 || g.s === 3) && this.mor) return MORTE; if (g.s !== 1) return null; const p = this.passo(); return p.qui || this.casa || p.k === 'giro' && this.vicino('vendor') ? p : ALTROVE; }
  update(dt) { const G = this.G, g = this.st, E = $('guida'); if (!g || g.s !== 1 && g.s !== 3) { if (!E.hidden) this.ridisegna(); return; }
    if (G.me.dead && !g.f.morte && !this.mor) this.mor = { t: 14 }; else if (this.mor && !G.me.dead && !G.paused && (this.mor.t -= dt) <= 0) this.capito(); if (g.s === 1) this.guarda(dt); if (this.ok && (this.ok.t -= dt) <= 0) this.ok = null;
    if ((this.tk -= dt) <= 0) { this.tk = .15; if (g.s === 1) { this.passa(); this.incontri(.15); } this.disegna(); this.luci(); this.posto(); this.ing = null; } this.segno(); }
  capito() { const g = this.st; if (g) g.f.morte = 1; this.mor = null; this.G.save(); }
  ridisegna() { this.tk = 0; this.disegna(); this.luci(); this.posto(); this.segno(); }

  // ---------- scheda ----------
  // tasti dentro una frase: "Premi {usa}". Passa sempre da G.tasti.frase
  testo(t) { const T = this.G.tasti; return t.split(/(\{\w+\})/).map(p => { const m = /^\{(\w+)\}$/.exec(p); return !m ? esc(p) : T.di(m[1]) ? `<kbd class="kb">${esc(T.frase(p))}</kbd>` : esc(T.frase(p)); }).join(''); }
  // che cosa mostrare adesso: { n, c, t, v, b, riga }
  scheda() { const p = this.attiva, G = this.G, me = G.me; if (!p) return null; if (this.ok && p !== MORTE) return { p: this.ok.p, n: this.ok.p.n, t: Tx('Fatto.'), ok: 1, riga: this.lon };
    if (p === ALTROVE) return { p, n: p.n, t: Tx`Riprende da dov’era quando torni in ${REALMS[this.S.realm].n}.`, r: Tx`La guida riprende in ${REALMS[this.S.realm].n}`, muta: 1, riga: this.ap !== p.k || this.stretto }; const V = PASSI.filter(q => q.v === p.v), c = p.v ? Tx`${V.indexOf(p) + 1} di ${V.length}` : '', N = p !== MORTE && this.nota;
    const fuori = me.combat > 0 || me.mounted || !p.qui && !this.borgo(); this.lon = p !== MORTE && fuori && this.ap !== p.k; return { p, n: N ? JOB[N.j] : p === MORTE && !me.dead ? Tx('Di nuovo in piedi') : p.n, c, t: N ? `${N.n}. ${CHI[N.j]}` : p.t(this), r: p.r?.(this), v: N ? null : p.voci?.(this), b: typeof p.tasto === 'function' ? p.tasto(this) : p.tasto, muta: p === MORTE, riga: this.lon || p !== MORTE && this.stretto }; }
  disegna() {
    const E = $('guida'), s = this.scheda(), cl = s ? `${s.riga ? 'riga' : ''} ${s.ok ? 'ok' : ''}` : ''; let h = '';
    if (s?.riga) h = `<button class="gr" data-g="apri" aria-label="${Tx('Guida, apri la scheda')}"><i></i><span>${s.ok ? Tx`${esc(s.n)}: fatto` : this.testo(s.r || s.t)}</span></button>`;
    else if (s) h = `<div class="gh"><h3>${esc(s.n)}</h3>${s.c ? `<small>${s.c}</small>` : ''}<button class="gx" data-g="chiudi" data-tip="${Tx('Chiudi la guida')}" aria-label="${Tx('Chiudi la guida')}">×</button></div><p role="status">${this.testo(s.t)}</p>${s.v ? `<div class="gv">${s.v.map(q => `<span class="${q[1] ? 'si' : ''}">${esc(q[0])}</span>`).join('')}</div>` : ''}${s.ok ? '' : s.b ? `<div class="gb"><button class="b s pri" data-g="${s.b[0]}">${s.b[1]}</button></div>` : s.muta ? '' : `<div class="gb"><button class="b s" data-g="salta">${Tx('Salta')}</button></div>`}`;
    if (E._h === h && E._c === cl) return; E._h = h; E._c = cl; E.hidden = !s; E.className = cl; E.innerHTML = h; E.onclick = e => this.clic(e);
  }
  clic(e) { const b = e.target.closest('[data-g]'); if (!b) return; b.blur(); const a = b.dataset.g; if (a === 'apri') { const p = this.attiva; if (p?.k) { this.ap = p.k; this.stretto = 0; } } else if (a === 'chiudi') return this.mor ? (this.capito(), this.ridisegna()) : this.chiudi(); else if (a === 'salta') return this.salta(); else if (a === 'capito') this.capito(); else if (a === 'cosa') { this.st.s = 3; this.G.save(); this.G.ui.cosa(); } this.ridisegna(); }
  // la scheda sta sotto le missioni: se arriva sui pulsanti in basso, o fuori dallo schermo, si riduce a una riga; se una finestra le finisce sopra, sparisce
  posto() { for (let i = 0; i < 3 && this.sposta(); i++); }
  sposta() {
    const E = $('guida'); if (E.hidden) return; const r = E.getBoundingClientRect(), W = $('panels').firstChild?.getBoundingClientRect(), M = $('menu').getBoundingClientRect(), riga = E.classList.contains('riga'), giu = h => r.top + h > innerHeight - 6 || M.width && r.right - this.larga < M.right && r.top + h > M.top - 4;
    E.style.visibility = W && r.left < W.right && r.right > W.left && r.top < W.bottom && r.bottom > W.top ? 'hidden' : ''; if (!riga) { this.alta = r.height; this.larga = r.width; if (giu(r.height) && !this.stretto && this.ap !== this.attiva?.k) { this.stretto = 1; this.disegna(); return 1; } } else if (this.stretto && !giu((this.alta || 0) + 4)) { this.stretto = 0; this.disegna(); return 1; }
    const sp = r.right - M.right - 8, st = riga && M.width && r.bottom > M.top - 4, mw = st && sp >= 150 ? `${Math.floor(sp / (this.G.opt.ui || 1))}px` : ''; if (st && sp < 150 || riga && r.bottom > innerHeight) E.style.visibility = 'hidden'; if (E.style.maxWidth !== mw) E.style.maxWidth = mw;
  }
  // i riquadri sotto cui il segnale non si vedrebbe, e quanto spazio lasciano ai lati
  ingombri() { const L = ['tl', 'tr', 'tc', 'chat', 'bottom'].map(i => $(i).getBoundingClientRect()).filter(q => q.width); return [L, Math.max($('tl').getBoundingClientRect().right, innerWidth - $('tr').getBoundingClientRect().left) + 34]; }
  // illumina i pulsanti che servono adesso
  luci() { const p = this.attiva, s = p && !this.ok && p.luce?.(this) || '', L = s ? [...document.querySelectorAll(s)] : []; for (const e of document.querySelectorAll('.glu')) if (!L.includes(e)) e.classList.remove('glu'); for (const e of L) e.classList.add('glu'); }

  // ---------- segnale ----------
  dove(mappa) { const p = this.attiva; return p && !this.G.me.dead && (mappa && p.meta?.(this) || p.su?.(this) || p.meta?.(this)) || null; }
  // sopra la testa di chi serve; se è fuori vista, una freccia attorno al centro dice da che parte sta
  segno() { const E = $('segno'), G = this.G, me = G.me, s = this.ok || me.route ? null : this.dove(); if (E.hidden !== !s) E.hidden = !s; if (!s) return; const W = innerWidth, H = innerHeight, c = G.cam, u = s.u, d = hyp(s.x, s.z, me.pos.x, me.pos.z), v = this.v3 ||= c.position.clone(); v.set(s.x, u ? u.pos.y + (u.body?.h || 2) + .12 : G.world.h(s.x, s.z) + (s.h || 2.4), s.z).project(c);
    let x = (v.x * .5 + .5) * W, y = (-v.y * .5 + .5) * H - (u && u._ph && u._phT > G.time - .1 ? u._ph : 0) - 4, g = 0; const [L, m] = this.ing ||= this.ingombri(), fuori = v.z > 1 || x < 30 || x > W - 30 || y < 62 || y > H * .82 || L.some(q => x > q.left - 14 && x < q.right + 14 && y > q.top - 6 && y < q.bottom + 46);
    if (fuori) { const dx = s.x - me.pos.x, dz = s.z - me.pos.z, l = Math.hypot(dx, dz) || 1, sn = Math.sin(G.cy), cs = Math.cos(G.cy), dst = (-dx * cs + dz * sn) / l, av = (dx * sn + dz * cs) / l; x = W / 2 + dst * Math.max(120, W / 2 - m); y = H * .46 - av * H * .27; g = Math.atan2(dst, av) + Math.PI; }
    E.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (this.sg !== fuori) { this.sg = fuori; E.classList.toggle('bordo', fuori); } const lt = !fuori ? '' : x > W * .62 ? 'dx' : x < W * .38 ? 'sx' : ''; if (E.dataset.l !== lt) E.dataset.l = lt; E.firstChild.style.transform = fuori ? `rotate(${g.toFixed(2)}rad)` : ''; const t = fuori || d > 26 ? `${s.n}, ${metri(d)}` : ''; if (E.lastChild.textContent !== t) E.lastChild.textContent = t; }
  // sulla minimappa, già centrata e girata: un anello che pulsa, o una punta sul bordo se è lontano
  mini(x, k) { const s = this.dove(); if (!s) return; const p = this.G.me.pos, X = (s.x - p.x) * k, Y = (s.z - p.z) * k, l = Math.hypot(X, Y), t = performance.now() / 1000 % 1.2 / 1.2; x.save(); x.fillStyle = COL; x.strokeStyle = '#04201c'; x.lineWidth = 1.6; if (l < 88) { x.beginPath(); x.arc(X, Y, 4.6, 0, 7); x.fill(); x.stroke(); x.strokeStyle = COL; x.lineWidth = 2.4; x.globalAlpha = 1 - t * .85; x.beginPath(); x.arc(X, Y, 6 + t * 9, 0, 7); x.stroke(); } else { x.rotate(Math.atan2(Y, X)); x.beginPath(); x.moveTo(90, 0); x.lineTo(74, -8.5); x.lineTo(78, 0); x.lineTo(74, 8.5); x.closePath(); x.stroke(); x.fill(); } x.restore(); }
  // sulla mappa grande: anello, freccia e nome
  mappa(x, P, T) { const s = this.dove(1); if (!s) return; const [a, b] = P(s.x, s.z), t = performance.now() / 1000 % 1.2 / 1.2; x.save(); x.strokeStyle = COL; x.lineWidth = 5; x.globalAlpha = 1 - t * .8; x.beginPath(); x.arc(a, b, 12 + t * 20, 0, 7); x.stroke(); x.globalAlpha = 1; x.fillStyle = COL; x.strokeStyle = '#04201c'; x.lineWidth = 5; x.beginPath(); x.moveTo(a, b - 4); x.lineTo(a - 14, b - 26); x.lineTo(a - 5, b - 24); x.lineTo(a - 5, b - 44); x.lineTo(a + 5, b - 44); x.lineTo(a + 5, b - 24); x.lineTo(a + 14, b - 26); x.closePath(); x.stroke(); x.fill(); x.restore(); if (!(PLACES[this.G.world.id] || []).some(p => p[0] === s.n)) T(s.n, a, b - 54, 25, '#a8f6e6'); }

  // ---------- che cosa puoi fare ----------
  // livelli e numeri vengono dalle regole del gioco: [livello, nome, riga]
  elenco() { const S = this.S, rk = S.realm, Z = ZONES, z = p => Z[p + rk], liv = q => q.lv.join('-'), BG = Object.values(Z).filter(q => q.cap).sort((a, b) => a.min - b.min), DN = Object.values(Z).filter(q => q.dng && !q.casa && q.realm === rk).sort((a, b) => a.lv[0] - b.lv[0]), drago = D.MOBS[{ dun: 'd_dra', wea: 'w_dra', ska: 's_dra2' }[rk]].n;
    return [[BG[0].min, Tx('Campi di battaglia'), Tx`${BG.map(q => `${q.n} ${q.min}-${q.cap}`).join(', ')}. Un castello solo, tre regni che lo vogliono.`],
      [1, Tx('Artigianato'), Tx('Nella bottega di ogni fabbro: forgia, pozioni, incisioni, commesse pagate.')],
      [1, Tx('Case e mercato'), Tx`Nella ${z('c_').n}, dall’Obelisco. La prima casa costa ${D.coins(CASE[1].cost)}.`],
      S.base ? [SOGLIE.classe, Tx('La tua classe'), Tx('La scegli dal maestro d’armi della capitale.')] : null,
      [DN[0].lv[0], Tx('Sotterranei'), Tx`Il primo: ${DN[0].n}, livelli ${liv(DN[0])}. Poi altri ${DN.length - 1}, fino al ${DN.at(-1).lv[1]}.`],
      [apre(z('a_')), Tx('Terre nuove'), Tx`${z('a_').n}, livelli ${liv(z('a_'))}. Dal ${apre(z('b_'))} anche ${z('b_').n}, ${liv(z('b_'))}.`],
      [SOGLIE.frontiera, Tx('Frontiere e castelli'), Tx`${z('fr_').keeps.length} castelli per frontiera, ${Z.livide.keeps.length} nelle ${Z.livide.n}. Si prendono con l’ariete.`],
      [this.via1, Tx('Via di classe'), Tx('Cinque prove dal maestro d’armi, con armatura e arma tutte tue.')],
      [D.WARQ.find(q => q.goal.rvr === 'relic').lv, Tx('Reliquie'), Tx('Si rubano ai santuari nemici. Rendono più forte tutto il regno.')],
      [SOGLIE.nero, Z.nero.n, Tx('Sotterraneo conteso: si apre a chi tiene più castelli.')],
      [SOGLIE.drago, Tx('Il drago'), Tx`${drago} dorme in un angolo di ${REALMS[rk].n}. Porta tre compagnie.`],
      [CAVALLO.livello, Tx('Un cavallo tuo'), Tx`Lo vendono gli stallieri, per ${D.coins(CAVALLO.prezzo)}. Il mantello lo scegli tu.`]].filter(Boolean).sort((a, b) => a[0] - b[0]); }
}

// ---------- finestre ----------
export const SchedaGuida = {
  // le due voci in cima ai comandi
  guidaH() { const g = this.G.guida.st; return `<div class="row"><button class="b s" data-gu>${g?.s === 1 ? Tx('Torna alla guida') : Tx('Guida ai primi passi')}</button><button class="b s" data-co>${Tx('Che cosa puoi fare')}</button></div>`; },
  guidaFai(d) { if (d.gu !== undefined) this.G.guida.riapri(); else if (d.co !== undefined) this.cosa(); },
  cosa() { const G = this.G, lv = G.sv.lv, L = G.guida.elenco(), n = Math.ceil(L.length / 2), li = q => `<div class="cq ${lv >= q[0] ? 'si' : ''}"><span>${lv >= q[0] ? Tx('Aperto') : Tx`Livello ${q[0]}`}</span><div><b>${esc(q[1])}</b><small>${esc(q[2])}</small></div></div>`; if (G.state === 'play') G.paused = true; const P = this.win('cosa', Tx('Che cosa puoi fare'), `<div class="two"><div class="lst">${L.slice(0, n).map(li).join('')}</div><div class="lst">${L.slice(n).map(li).join('')}</div></div><div class="row"><button class="b s" data-rg style="flex:0 0 auto">${Tx('Rifai la guida')}</button></div>`, 900); P.onclick = e => { if (e.target.closest('[data-rg]')) G.guida.ricomincia(); }; },
};
