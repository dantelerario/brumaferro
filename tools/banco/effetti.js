// urti, proiettili, scie e lanci visti di lato: window.EF = ora del giorno (12 se manca)
const s = T.sheet(24, 420, 300, 6); G.ui.closeAll(); G.env.day.fix = window.EF ?? 12; const me = G.me, V = me.pos.clone().constructor; T.run(.3); const fw = new V(Math.sin(me.yaw), 0, Math.cos(me.yaw)), sx = new V(fw.z, 0, -fw.x), P = me.pos.clone().addScaledVector(fw, 5); P.y = G.world.h(P.x, P.z) + 1.1; const C = P.clone().addScaledVector(sx, 5.2);
const foto = t => { const u = T.shot(C.x, P.y + .5, C.z, P.x, P.y - .1, P.z, 34); s.add(t, u); };
for (const k of ['fis', 'fuo', 'gel', 'omb', 'nat', 'luc']) for (const q of [.05, .2]) { T.run(1.4); G.fx.impatto(P, k, fw.x, fw.z, 1, 1); T.run(q); foto(k + ' ' + q); }
for (const k of ['fire', 'frost', 'curse', 'bolt', 'arrow', 'raven']) { T.run(1.4); const a = P.clone().addScaledVector(fw, -4), b = P.clone().addScaledVector(fw, 12); G.fx.shot(k, a, v => v.copy(b), 24, null, { big: 0 }); T.run(.22); foto('volo ' + k); }
for (const k of ['fire', 'frost', 'curse', 'bolt', 'heal', 'nova']) { T.run(1.2); for (let i = 0; i < 30; i++) { G.fx.cast(P, { fire: 0xff7a20, frost: 0x80e0ff, curse: 0xb050e0, bolt: 0xffe6a0, heal: 0x90ff9a, nova: 0xffffff }[k], k, i / 30); T.run(1 / 30); } foto('mano ' + k); }
return s.url();
