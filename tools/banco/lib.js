window.Tx = (await import('./js/lingua.js')).Tx; // per confrontare i testi in tutte e due le lingue
window.T = Object.assign(window.T || {}, {
  // avanza il gioco senza disegnare: simulazione, effetti, luce e interfaccia allo stesso passo del gioco vero
  run(sec, dt = 1 / 60) { const n = Math.round(sec / dt); for (let i = 0; i < n; i++) { G.sim(dt); G.fx.update(dt, G.cam); G.env.update(dt, G.cam, G.me.pos); G.world.tick(dt); G.ui.update(dt); } },
  wait: ms => new Promise(r => setTimeout(r, ms)),
  info() { const i = G.r.info; return { chiamate: i.render.calls, triangoli: i.render.triangles, texture: i.memory.textures, geometrie: i.memory.geometries }; },
  // fotogramma come lo vede il giocatore. lodT = 0 è necessario: senza, i livelli di dettaglio restano quelli del fotogramma prima
  game() { G.lodT = 0; G.frame(1e-4); return G.cv.toDataURL('image/jpeg', .9); },
  // fotogramma da una telecamera libera
  shot(px, py, pz, tx, ty, tz, fov = 40) { const c = G.cam, f0 = c.fov, p0 = c.position.clone(), q0 = c.quaternion.clone(); c.fov = fov; c.updateProjectionMatrix(); c.position.set(px, py, pz); c.lookAt(tx, ty, tz); c.updateMatrixWorld(); G.env.update(0, c, G.me.pos); G.world.T.lod(c.position); G.world.S.lod(c.position, 1); G.world.T.erba?.(c); G.r.info.reset(); G.post.render(G.scene, c); const u = G.cv.toDataURL('image/jpeg', .9); c.fov = f0; c.position.copy(p0); c.quaternion.copy(q0); c.updateProjectionMatrix(); c.updateMatrixWorld(); return u; },
  // personaggio nuovo, livello e corredo a piacere: await T.nuovo('dun', 'quercia', 'gaelt', 0, 40)
  async nuovo(realm, cls, race, sex = 0, lv = 1, gruppo = false) { const D = await import('./js/data.js'); G.state = 'title'; G.opt.q = 2; G.opt.man = 1; await G.create({ name: 'Prova', realm, cls, race, sex }); const S = G.sv; S.lv = lv; if (lv > 1) for (const s in D.SLOTS) if (s !== 'tiro') S.gear[s] = D.makeItem(lv - 1, realm, { slot: s, q: 2, cls }); G.relearn?.(1); G.me.lv = lv; G.me.learn(); G.me.stats(); G.me.hp = G.me.mhp; if (gruppo) G.fill(); G.ui.closeAll(); await T.wait(3000); T.run(1); },
});
