// colpi e gesti fotogramma per fotogramma: window.COL = [[classe, razza, sesso, clip, durata, guardia]...]
const L = window.COL, n = window.CN || 9, s = T.sheet(L.length * n, 230, 260, n); T.studio(true);
for (const [c, r, x, p, d, w] of L) { const lk = T.look(c, r, x), a = await T.actor(lk); a.rig.ruolo(DD.CLASS[c]?.role || 'folk'); a.rig.war = w ?? 1; for (let i = 0; i < 90; i++) a.update(1 / 60, 0, 0, 5); if (p) a.rig.play(p, d); for (let k = 0; k < n; k++) { T.cam3(a, window.CA ?? .9, 5.2, .95); s.add(`${p || c} ${Math.round(k / (n - 1) * 100)}%`); const m = Math.round(d / (n - 1) * 240); for (let i = 0; i < m; i++) a.update(1 / 240, 0, 0, 5); } a.dispose(); }
T.studio(false); return s.url();
