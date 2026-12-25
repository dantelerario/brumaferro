// prova di fumo: tre personaggi, tre terre, un sotterraneo, combattimento; segnala errori e numeri impossibili
const out = {}; const t0 = performance.now();
for (const [rk, c, r, x, z] of [['dun', 'quercia', 'gaelt', 0, 'd_dun'], ['wea', 'rogo', 'saxe', 1, 'livide'], ['ska', 'brina', 'ulfhed', 0, 'd_ska']]) {
  await T.nuovo(rk, c, r, x, 40, true); T.run(4); await G.enter(z); await T.wait(1500); G.ui.closeAll(); const me = G.me;
  for (let i = 0; i < 8; i++) { G.cycle(); const t = me.target; if (t && t.kind !== 'door') { G.tele([t.pos.x - 6, t.pos.z, t.pos.y + 1, 1.57]); me.target = t; me.auto = true; G.order('attack'); } for (let k = 0; k < 6; k++) { G.slot(k); T.run(.6); } }
  T.game(); out[z] = { unita: G.units.length, vita: Math.round(me.hp), nan: G.units.filter(u => !isFinite(u.pos.x + u.pos.y + u.pos.z) || u.body?.rig?.cur && [...u.body.rig.cur].some(v => !isFinite(v))).length, uccisi: G.sv.kills || 0 }; }
out.secondi = Math.round((performance.now() - t0) / 1000); return out;
