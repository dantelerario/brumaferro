// chi cavalca, popolo per popolo: di lato e di tre quarti. window.SELLA = [[classe, popolo, sesso], ...], window.VEL = andatura
const L = window.SELLA || [['quercia','gaelt',0],['vate','gaelt',1],['quercia','fomor',0],['vate','selkar',1],['vate','nisse',1],['vate','nisse',0],['quercia','luacra',0],['quercia','dverg',0],['quercia','jotun',0],['vate','jotun',1],['quercia','nord',1],['quercia','ulfhed',0]], an = window.ANG || [Math.PI/2, .7];
const s = T.sheet(L.length*an.length, 480, 440, 6); T.studio(true);
for (const [c,r,x] of L) { const a = await T.actor(T.look(c,r,x), window.LOD||0); a.ride(true, 0x2a4a7a); await a.horse.m.need(0,0); for (let i=0;i<90;i++) a.update(1/60,0,window.VEL||0,5); for (const g of an) { T.cam3(a,g,window.DIST||4.6,1.6,30); s.add(c+' '+r+' '+x+' s'+a.sc+' y'+a.mesh.position.y.toFixed(2)); } a.dispose(); }
T.studio(false); return s.url();
