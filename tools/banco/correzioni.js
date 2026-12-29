// una prova per ogni difetto corretto con la 6.4: vendita, doni, alchimia, Trono Muto, titoli, trofei, comandi, mercato, livello degli oggetti. Risponde { ok, no: [...] }
const D = await import('./js/data.js'), H = await import('./js/home.js'), no = [], si = (n, c) => { if (!c) no.push(n); };
await T.nuovo('ska', 'hersir', 'nord', 0, 45, true); const S = G.sv, me = G.me, ui = G.ui, clic = q => { const b = document.querySelector(q); if (!b) { no.push('manca ' + q); return; } b.click(); };
const pezzo = (slot, q, lv = 45, o = {}) => D.makeItem(lv, 'ska', { slot, q, cls: 'hersir', ...o });

// vendita rapida: elenco, conferma, niente oggetti buoni, riacquisto
S.bag.length = 0; for (const s of ['ring', 'ring2']) S.gear[s] = pezzo('ring', 0, s === 'ring' ? 45 : 5); delete S.gear.wrist2; S.gear.wrist = pezzo('wrist', 2, 50); S.gear.head = pezzo('head', 4, 50);
const buoni = [pezzo('ring', 1, 30), pezzo('wrist', 0, 5), pezzo('head', 3, 20), pezzo('head', 3, 20, { set: 'forgia' }), { ...pezzo('head', 2, 10), uni: 1 }, { ...pezzo('head', 1, 10), en: 'str' }], scarti = [pezzo('head', 0, 5), pezzo('head', 2, 5)];
S.bag.push(...buoni, ...scarti); const oro = S.gold, fabbro = { job: 'smith', name: 'Prova', npc: 1, id: 0, realm: 'ska', spot: {}, anim() { } }; ui.talk(fabbro); clic('[data-sa="1"]'); si('la vendita rapida chiede conferma', S.bag.length === 8 && document.querySelector('[data-sy]')); clic('[data-sy]');
si('la vendita rapida tiene gli oggetti buoni', buoni.every(i => S.bag.includes(i))); si('la vendita rapida vende gli scarti', !scarti.some(i => S.bag.includes(i)) && S.gold === oro + scarti[0].val + scarti[1].val);
clic(`[data-rb="${scarti[1].id}"]`); si('si ricompra allo stesso prezzo', S.bag.includes(scarti[1]) && S.gold === oro + scarti[0].val); S.gold = 1e6; ui.shop = [pezzo('ring', 2, 45)]; const an = ui.shop[0]; ui.talk(fabbro); clic('[data-bu="0"]'); si('un anello comprato va al posto del più debole', S.gear.ring2 === an);

// doni: interi, riprendibili, restituiti al congedo
S.bag.length = 0; const u = me.band.units[1], dono = { ...pezzo('chest', 4, 45, { set: 'forgia' }), pr: 'omb', ch: { k: 'omb', n: 3 }, en: 'str', by: 'Prova' }, copia = JSON.stringify(dono), pow0 = u.pow; S.bag.push(dono); G.give(u, dono);
si('il dono rende più forte il compagno', u.pow > pow0); ui.dona(u); clic('[data-dr="chest"]'); si('il dono ripreso è identico', JSON.stringify(S.bag[0]) === copia && !u.desc.eq.chest && Math.abs(u.pow - pow0) < .01);
G.give(u, dono); S.bag = Array.from({ length: 48 }, () => pezzo('head', 0, 5)); S.vault = Array.from({ length: 40 }, () => pezzo('head', 0, 5)); G.fire(u); si('senza posto il compagno resta', me.band.units.includes(u) && u.desc.eq.chest === dono); S.vault.pop(); G.fire(u); si('con la borsa piena il dono va nel forziere', !me.band.units.includes(u) && S.vault.includes(dono));
const u2 = me.band.units[1]; S.bag = [dono]; G.give(u2, dono); G.fire(u2); si('al congedo il dono torna in borsa', S.bag.includes(dono));
const vecchio = { slot: 'chest', q: 3, lv: 40, n: 'Corazza della Forgia Sommersa', pow: 1, hp: 1, arm: 1, qu: 95, co: 100, val: 9, id: 'x-1' }; D.risana(vecchio); si('i doni impoveriti prima ritrovano il corredo', vecchio.set === 'forgia' && vecchio.mt != null);

// alchimia
S.craft.alch = 300; S.mats = Object.fromEntries(Object.keys(D.MATS).map(k => [k, 99])); G.brew('hp'); T.run(3); si('una pozione non abbassa l’alchimia', S.craft.alch === 300); S.craft.alch = 100; G.brew('hp'); T.run(3); si('una pozione insegna sotto 200', S.craft.alch === 101);

// Trono Muto: dal salvataggio, non dalla memoria
S.war = { ...S.war, trono: 'ska' }; si('il Trono Muto si legge dal salvataggio', G.throne === 'ska'); const x0 = S.xp; G.xp(100); si('il Trono Muto dà esperienza', S.xp - x0 === 110); ui.panel('war', true); si('la guerra spiega il Trono Muto', /Trono Muto dà al suo regno|Mute Throne gives/.test(document.body.textContent)); S.war.trono = 'dun'; si('il Trono Muto cambia padrone', G.throne === 'dun'); S.war.trono = null; ui.closeAll();

// titoli, fama, trofei
const M = G.rariMiei(); si('dieci capi rari per regno', M.length === 10); S.rari = Object.fromEntries(M.map(r => [r.n, 1])); S.drg = { ska: 1 }; S.st.drg = 3; S.done.push(D.QUESTS.ska.find(q => q.goal.kill === 'n_b3').id); S.sgn = { fo_b1: 1, ra_b3: 1 }; const L = G.titles(); si('Nessuno Sfugge si ottiene', L.includes(Tx('Nessuno Sfugge'))); si('Flagello del Nido si ottiene', L.includes(Tx('Flagello del Nido'))); si('tre signori da trofeo', H.signori(S).length === 3);
(ui.tb ||= {}).char = 'fa'; ui.panel('char', true); si('la fama conta dieci capi', /10 (su|of) 10/.test(document.body.textContent)); ui.closeAll(); S.casa = { i: 0, lv: 3, g: [] }; await G.enter('casa3_ska'); await T.wait(800); si('quattordici trofei nella Dimora', G.world.trofei?.length === 14);

// comandi scritti con il tasto X assegnato ad altro
await G.enter('ska'); await T.wait(800); T.run(1); const io = G.me, tt = G.opt.tasti; io.combat = 0; G.opt.tasti = { ...tt, cavallo: ['KeyX', ''], siedi: ['', ''] }; G.tasti.rifai(); if (io.sit) G.stand(io); G.chat('/siedi'); si('/siedi fa sedere', io.sit && !io.mounted); G.chat('/riposa'); si('/riposa fa alzare', !io.sit && !io.mounted); if (tt) G.opt.tasti = tt; else delete G.opt.tasti; G.tasti.rifai();

// mercato: niente guadagno su ciò che si compra
const c = { ...pezzo('head', 1), pag: 400 }; c.val = 100; si('un pezzo comprato non rende al mercato', G.mkPrezzo(c, 4.5) === 400 && G.mkPrezzo({ val: 100 }, 4.5) === 450);

// oggetti troppo avanzati
await T.nuovo('dun', 'quercia', 'gaelt', 0, 5); const A = (lv, q) => { G.sv.gear.chest = D.makeItem(lv, 'dun', { slot: 'chest', q, cls: 'quercia', qu: 95, rng: () => .5 }); G.me.stats(); return G.me.mhp; }, a10 = A(10, 3), a50 = A(50, 3), a7 = A(7, 3); si('una corazza di livello 50 al 5 vale come una di livello 10', Math.abs(a50 - a10) <= a10 * .02 && a7 < a10); si('il suggerimento lo dice', /vale come un pezzo di livello 10|counts as a level 10 piece/.test(G.ui.itemTip(D.makeItem(50, 'dun', { slot: 'chest', cls: 'quercia' }))));
// in sella: ogni popolo siede sul cuoio e tiene le gambe fuori dai fianchi, da fermo e al galoppo. Prima chi cavalcava stava dentro il cavallo, i più piccoli fino al petto
{ const { Actor } = await import('./js/models.js'), { RACES } = await import('./js/char.js'), male = []; for (const race in RACES) if (race !== 'bimbo') for (const sex of [0, 1]) { const a = new Actor({ race, sex, cls: 'vate', st: 'staff', realm: 'dun', seed: 1 }, { seed: 3.3 }); await a.m.need(1, 0); a.ride(true, 0x2a4a7a); await a.horse.m.need(1, 0);
  for (const v of [0, 11.8]) { for (let i = 0; i < 60; i++) a.update(1 / 60, 0, v, 15); for (let i = 0; i < 24; i++) { a.update(1 / 60, 0, v, 15); const H = a.horse.rig.skel.boneMatrices, M = a.rig.skel.boneMatrices, b = a.rig.bind, P = a.mesh.position, s = a.sc, nel = (o, p) => { const q = [0, 1, 2].map(r => (M[o * 16 + r] * p[0] + M[o * 16 + 4 + r] * p[1] + M[o * 16 + 8 + r] * p[2] + M[o * 16 + 12 + r]) * s + P.getComponent(r) - H[28 + r]); return [0, 1, 2].map(c => q[0] * H[16 + c * 4] + q[1] * H[17 + c * 4] + q[2] * H[18 + c * 4]); }; /* punto del corpo visto dalla schiena del cavallo */
      const sede = nel(0, [0, .86, 0])[1], fuori = [13, 16].map(o => { const g = nel(o + 1, b[o + 1]), c = nel(o + 2, b[o + 2]); return Math.min(...[[.5], [1]].map(([k]) => { const p = g.map((x, i) => x + (c[i] - x) * k); return Math.hypot(p[0] / .335, (p[1] - 1.25) / .37); }), Math.hypot(g[0] / .335, (g[1] - 1.25) / .37)); }); if (sede < 1.6 || sede > 1.76 || Math.min(...fuori) < 1) { male.push(`${race} ${sex} ${v}: sede ${sede.toFixed(2)}, gambe ${Math.min(...fuori).toFixed(2)}`); break; } } } a.ride(false); a.update(1 / 60, 0, 0, 15); if (a.mesh.position.length() > 1e-6) male.push(race + ': a terra non torna giù'); a.dispose(); }
  // il cavallo: a ogni andatura gli zoccoli in appoggio stanno a terra e non scivolano, nessuna misura si rompe
  { const h = new Actor({ quad: 'horse', tint: 0x2a4a7a }, { seed: 1 }), R = h.rig; await h.m.need(1, 0); for (const v of [1.6, 4, 11.8]) { for (let i = 0; i < 120; i++) h.update(1 / 60, 0, v, 15); let basso = 9, slitta = 0, n = 0; const prima = []; for (let i = 0; i < 240; i++) { h.update(1 / 240, 0, v, 15); for (let z = 0; z < 4; z++) { const o = 7 + z * 4 + 3, M = R.skel.boneMatrices, F = R.zp[z].F0, y = M[o * 16 + 1] * F[0] + M[o * 16 + 5] * F[1] + M[o * 16 + 9] * F[2] + M[o * 16 + 13], zz = M[o * 16 + 2] * F[0] + M[o * 16 + 6] * F[1] + M[o * 16 + 10] * F[2] + M[o * 16 + 14]; basso = Math.min(basso, y); if (y < .012 && prima[z] != null) { slitta += Math.abs((zz - prima[z]) * 240 + v); n++; } prima[z] = y < .012 ? zz : null; } } if (!(basso > -.03) || !(slitta / n < v * .12)) male.push(`cavallo a ${v}: zoccolo a ${basso.toFixed(3)}, scivola ${(slitta / n).toFixed(2)} m/s`); } h.dispose(); }
  if (male.length) no.push('in sella: ' + male.join('; ')); }
return { ok: !no.length, no };
