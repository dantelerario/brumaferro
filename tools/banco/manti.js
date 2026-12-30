// tutti i mantelli affiancati: di lato, tre quarti davanti, testa. window.SOLO = ['grigio'] per averne alcuni, window.LL per il dettaglio
const { CAVALLI } = await import('./js/cavallo.js'), Q = window.SOLO || CAVALLI, s = T.sheet(Q.length * 3, 640, 520, 6); T.studio(true); const L = window.LL ?? 3;
for (const m of Q) { const a = await T.actor({ quad: 'horse', tint: 0x2a4a7a, manto: m }, 0); await a.m.need(L, 0); for (let i = 0; i < 40; i++) a.update(1 / 60, 0, 0, 3); a.mesh.geometry = a.m.geo[L]; const p = a.g.position;
  for (const [ang, d, y, z, su, f] of [[1.57, 7, 1.15, 0, .1, 27], [.7, 7, 1.2, 0, .5, 25], [.85, 3.2, 1.82, 1.0, .1, 22]]) { T.shot(p.x + Math.sin(ang) * d, p.y + y + su, p.z + z + Math.cos(ang) * d, p.x, p.y + y, p.z + z, f); s.add(m); } a.dispose(); }
T.studio(false); return s.url();
