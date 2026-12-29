// da vicino: testa di lato e di tre quarti, petto, zoccoli, sella, dietro
const a = await T.actor({ quad: window.QK || 'horse', tint: window.TINTA || 0x2a4a7a, ...(window.CO || {}) }, 0), s = T.sheet(8, 720, 600, 4); T.studio(true); await a.m.need(3, 0); a.hq = true; for (let i = 0; i < 40; i++) a.update(1/60, 0, 0, 3); a.setLod(window.LL ?? 0); a.mesh.geometry = a.m.geo[window.LL ?? 3];
const p = a.g.position, V = (ang, d, tx, ty, tz, su, f, l) => { T.shot(p.x + tx + Math.sin(ang) * d, p.y + ty + su, p.z + tz + Math.cos(ang) * d, p.x + tx, p.y + ty, p.z + tz, f); s.add(l); };
V(1.57, 3, 0, 1.85, 1.1, 0, 26, 'testa lato'); V(.7, 3, 0, 1.85, 1.1, .1, 26, 'testa tre quarti'); V(0, 3, 0, 1.6, 1.0, 0, 32, 'testa davanti'); V(.5, 3.2, 0, 1.2, .6, 0, 30, 'petto');
V(1.2, 2.6, .1, .35, 0, .1, 40, 'zampe'); V(1.3, 3, 0, 1.5, 0, .5, 28, 'sella'); V(2.7, 3.4, 0, 1.2, -.5, .2, 32, 'dietro'); V(1.57, 3.2, 0, 1.6, .5, .2, 30, 'collo'); a.dispose(); T.studio(false); return s.url();
