// bestie: vicino (0) e lontano (2)
const s=T.sheet(12,640,480,4); T.studio(true); 
for (const k of ['horse','mule','wolf','deer','sheep','boar']) for (const q of [0,2]) { const a=await T.actor({quad:k,tint:0x2a4a7a},q); for(let i=0;i<30;i++) a.update(1/60,0,0,5); a.setLod?.(q); T.cam3(a,1.0,k==='horse'||k==='mule'?5.6:3.6,k==='horse'||k==='mule'?1.1:.6,26); s.add(k+' '+q+' tri '+(a.mesh.geometry.index.count/3)); a.dispose(); }
T.studio(false); return s.url();
