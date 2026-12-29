// andature: sei fotogrammi per passo, trotto, galoppo, di lato
const s = T.sheet(24, 560, 460, 6); T.studio(true);
for (const [n, v, wy, k] of [['fermo', 0, 0, 90], ['passo', 1.6, 0, 0], ['trotto', 4, 0, 0], ['galoppo', 11.8, 0, 0]]) { const a = await T.actor({ quad: window.QK || 'horse', tint: 0x2a4a7a }, 0); for (let i = 0; i < 150; i++) a.update(1/60, 0, v, 5, true, wy); const T0 = 1 / (a.rig.fr || 1);
  for (let j = 0; j < 6; j++) { T.cam3(a, Math.PI/2, 8, 1.15, 28); s.add(`${n} ${j}/6 ph ${a.rig.ph.toFixed(2)}`); if (k) for (let i = 0; i < k; i++) a.update(1/60, 0, v, 5, true, wy); else for (let i = 0; i < 20; i++) a.update(T0 / 120, 0, v, 5, true, wy); } a.dispose(); }
T.studio(false); return s.url();
