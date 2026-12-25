// scivolamento dei piedi e altezza delle ginocchia, misurati sul modello in moto rettilineo
const { HumanRig } = await import('./js/rig.js'); const out = [];
const J2 = (M, i, b) => [M[i*16]*b[0]+M[i*16+4]*b[1]+M[i*16+8]*b[2]+M[i*16+12], M[i*16+1]*b[0]+M[i*16+5]*b[1]+M[i*16+9]*b[2]+M[i*16+13], M[i*16+2]*b[0]+M[i*16+6]*b[1]+M[i*16+10]*b[2]+M[i*16+14]];
for (const [lab, vx, vz, st, war] of [['cammino 1.7',0,1.7,'free',0],['trotto 3.5',0,3.5,'shield',0],['corsa 6.4',0,6.4,'shield',0],['corsa in guardia 6.4',0,6.4,'shield',1],['scatto 8.3',0,8.32,'shield',0],['laterale 6.4',6.4,0,'shield',1],['diagonale 6.4',4.5,4.5,'shield',1],['indietro 4.6',0,-4.6,'shield',1]]) {
  const r = new HumanRig('gaelt', 0, st, 1.3); r.war = war; const dt = 1/60; for (let i = 0; i < 180; i++) r.update(dt, vx, vz, 0);
  // suola: punto sotto la caviglia e punta
  const pts = { tallone: [r.bind[15][0], .02, -.06], punta: [r.bind[15][0]+.02, .02, .13] }; let prev = null, sl = [], st0 = 0, n = 0, minY = 9, maxPen = 0, hip = []; const tr = [];
  for (let i = 0; i < 240; i++) { r.update(dt, vx, vz, 0); const M = r.skel.boneMatrices, h = J2(M, 15, pts.tallone), t = J2(M, 15, pts.punta), x = vx*dt*i, z = vz*dt*i; hip.push(J2(M,0,r.bind[0])[1]); const cur = { h: [h[0]+x, h[1], h[2]+z], t: [t[0]+x, t[1], t[2]+z] }; const low = Math.min(h[1], t[1]); minY = Math.min(minY, low); n++;
    if (prev) { for (const k of ['h','t']) if (cur[k][1] < .035 && prev[k][1] < .035) { sl.push(Math.hypot(cur[k][0]-prev[k][0], cur[k][2]-prev[k][2])/dt); } if (low < .035) st0++; } prev = cur; }
  sl.sort((a,b)=>a-b); out.push({ lab, appoggio: +(st0/n).toFixed(2), slideMed: sl.length ? +sl[sl.length>>1].toFixed(2) : null, slide90: sl.length ? +sl[Math.floor(sl.length*.9)].toFixed(2) : null, minSuola: +minY.toFixed(3), hipMin: +Math.min(...hip).toFixed(3), hipMax: +Math.max(...hip).toFixed(3) }); }
return out;
