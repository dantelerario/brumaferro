// Come si muove il cavallo: passo, trotto e galoppo con zoccoli che toccano davvero terra, schiena che si raccoglie e si distende, collo, criniera, coda e orecchie. Stessa interfaccia di QuadRig.
import { RawSkeleton } from './rig.js';
import { V, TAU, clamp, lerp, sstep, damp } from './util.js';
import { put, eul, mm, mv, basis, T3, ik2 } from './algebra.js';
import { OS } from './cavallo.js';
const { sin, cos, PI } = Math, mod = x => x - Math.floor(x);
// quando tocca terra ogni zampa (davanti sinistra, davanti destra, dietro sinistra, dietro destra), in frazioni di passo
const PASSO = [.25, .75, 0, .5], TROTTO = [.5, 1, 0, .5], GALOPPO = [.36, .5, 0, .13];

export class CavalloRig {
  constructor(Q, seed = 0) { this.Q = Q; this.bind = Q.bones; this.skel = new RawSkeleton(Q.bones.length); this.ph = seed % 1; this.t = seed * 5; this.sp = 0; this.wy = 0; this.act = null; this.war = 0; this.off = [...PASSO]; const h = Q.bones[OS.testa]; this.hand = { R: h, L: h, Rd: [0, 1, 0], Ld: [0, 1, 0] }; this.head = [...h]; this.hitT = 9; this.dead = 0; this.vy = 0; this.su = 0;
    const b = this.bind; this.zp = [0, 1, 2, 3].map(i => { const o = OS.zampe + i * 4, z = Q.zoccoli[i < 2 ? 0 : 1]; return { o, dv: i < 2, s: i % 2 ? -1 : 1, off: V.sub(b[o + 1], b[o]), l1: V.len(V.sub(b[o + 2], b[o + 1])), l2: V.len(V.sub(b[o + 3], b[o + 2])), B1: T3(basis(V.sub(b[o + 2], b[o + 1]), [1, 0, 0])), B2: T3(basis(V.sub(b[o + 3], b[o + 2]), [1, 0, 0])), F0: [b[o + 3][0], 0, z], punta: [0, 0, .10], nod: V.sub(b[o + 3], [b[o + 3][0], 0, z]) }; }); }
  play(n) { if (n.startsWith('death')) this.dead = .001; }
  stop() { }
  update(dt, mx = 0, mz = 0, wy = 0) {
    const Q = this.Q, b = this.bind, M = this.skel.boneMatrices, v = Math.hypot(mx, mz); this.t += dt; const t = this.t; this.sp = damp(this.sp, v, 8, dt); this.wy = damp(this.wy, wy, 7, dt); const sp = this.sp, w = this.wy;
    const m = sstep(.1, 1, sp), tr = sstep(2.2, 3.4, sp), ga = sstep(5.2, 7, sp), tt = tr * (1 - ga), pa = m * (1 - tr), gira = sstep(.4, 1.6, Math.abs(w)) * (1 - m), q = 1 - m;
    const duty = lerp(lerp(.62, .44, tr), .24, ga), MAX = lerp(.80, 1.0, tr), f = Math.max(lerp(lerp(.85, 1.45, tr), 2.05, ga), sp * duty / MAX); if (sp > .05 || gira > .05) this.ph = (this.ph + dt * (sp > .05 ? f : 1.1)) % 1; this.fr = f; const ph = this.ph * TAU, corsa = Math.min(sp * duty / f, MAX);
    for (let i = 0; i < 4; i++) this.off[i] = damp(this.off[i], lerp(lerp(PASSO[i], TROTTO[i], tr), GALOPPO[i], ga), 7, dt);
    if (this.dead) this.dead = Math.min(1, this.dead + dt * 1.6); const de = sstep(0, 1, this.dead), vivo = 1 - de; if (this.hitT < .42) this.hitT += dt; const ht = this.hitT < .42 ? sin(clamp(this.hitT / .42) ** .6 * PI) * (this.hitK || 1) * vivo : 0, hs = sin(this.hitD || 0) >= 0 ? 1 : -1;
    const gz = z => this.suolo ? clamp(this.suolo(0, z), -.9, .9) : 0, gF = this.gF = damp(this.gF || 0, gz(.52), 12, dt), gH = this.gH = damp(this.gH || 0, gz(-.62), 12, dt), pend = -Math.atan2(gF - gH, 1.14) * vivo, gm = (gF + gH) * .5;
    const br = sin(t * 1.5), pasc = this.graze || 0, on = (T, d, k) => { const x = (t + k) % T; return x < d ? sin(x / d * PI) ** 2 : 0; }; // un gesto ogni T secondi, lungo d
    // al galoppo: dietro spinge e la fronte sale, poi il peso cade davanti; fra una falcata e l'altra il corpo si raccoglie in volo
    const bg = cos(ph - TAU * .86), bob = ga * .058 * bg - ga * .035 + tt * .032 * cos(ph * 2 - 1.2) - tt * .012 + pa * .010 * cos(ph * 2 - .6) - pa * .012 + br * .004 * q, pit = pend + ga * .085 * sin(ph - TAU * .27) + pa * .012 * sin(ph * 2) - ht * .08, racc = ga * cos(ph - TAU * .95), rol = clamp(-w * sp * .013, -.2, .2) * vivo + pa * .018 * sin(ph) + q * .012 * sin(t * .37) + de * 1.45, ann = pa * .03 * sin(ph);
    const R1 = eul(pit, 0, rol), p1 = [de * -.1 - hs * ht * .06, b[1][1] + gm + bob - lerp(.006 * m, .022, ga) - de * (b[1][1] - Q.rad * 1.02), b[1][2]]; put(M, 1, R1, p1, b[1]); const figlio = (i, da, Rp, pp, R) => { const p = V.add(pp, mv(Rp, V.sub(b[i], b[da]))); put(M, i, R, p, b[i]); return p; };
    const R0 = mm(R1, eul(-.13 * racc, ann - w * .03, 0)), p0 = figlio(0, 1, R1, p1, R0), R2 = mm(R1, eul(.05 * racc, -ann + w * .04, 0)), p2 = figlio(2, 1, R1, p1, R2);
    // collo: tiene la testa quasi ferma mentre il corpo beccheggia; al galoppo si allunga in avanti
    const scr = on(13, 1.1, 3) * q * (1 - pasc) * vivo, sguardo = (sin(t * .31) + .6 * sin(t * .73 + 2)) * .13 * q * (1 - pasc), cen = pa * .045 * sin(ph * 2 + .4) + ga * .085 * sin(ph - TAU * .42) + tt * .012 * sin(ph * 2);
    const R3 = mm(R2, eul(-pit * .55 - pend * .1 + cen + ga * .20 + tt * .02 + pasc * .98 + br * .012 * q - ht * .2 + de * .35, sguardo * .5 + w * .09 - hs * ht * .2, -rol * .4 * vivo)), p3 = figlio(3, 2, R2, p2, R3), R4 = mm(R3, eul(-pit * .25 + cen * .5 + ga * .10 + pasc * .62 - scr * .1, sguardo * .5 + w * .09, 0)), p4 = figlio(4, 3, R3, p3, R4);
    const R5 = mm(R4, eul(-cen * 1.2 - ga * .34 - tt * .05 - pasc * (.42 + .07 * sin(t * 4.6)) - ht * .15 + scr * .12, sguardo * .7 + scr * .32 * sin(t * 21) - hs * ht * .3, scr * .3 * sin(t * 21 + .8))), p5 = figlio(5, 4, R4, p4, R5); this.head = V.add(p5, mv(R5, [0, .02, .15])); this.hand.R = this.hand.L = this.head;
    figlio(6, 5, R5, p5, mm(R5, eul(.02 + ga * .05 + pasc * .10 * (1 + sin(t * 7)) + on(17, .5, 9) * .18 + de * .25, 0, 0)));
    // zampe
    const dir = v > .1 ? [mx / v, mz / v] : [0, 1]; for (let i = 0; i < 4; i++) { const Z = this.zp[i], o = Z.o, dv = Z.dv, RR = dv ? R2 : R0, pp = dv ? p2 : p0; let c = mod(this.ph - this.off[i]), u, y = 0, a = 0, su = 0; const A = lerp(lerp(.10, .20, tr), dv ? .34 : .27, ga);
      if (c < duty) { const k = c / duty; u = .5 - k; a = sstep(.68, 1, k) * lerp(.32, .55, ga); } else { const k = (c - duty) / (1 - duty); u = -.5 + sstep(-.04, 1, k) ** .9 * 1.0; su = sin(PI * k ** .82); y = A * su; const pic = dv ? lerp(.75, 1.25, ga) : lerp(.65, 1.0, ga); a = lerp(lerp(.32, .55, ga), pic, sstep(0, .3, k)) * sstep(1, .45, k) - .16 * sstep(.6, .85, k) * sstep(1, .93, k); }
      const att = Math.max(m, gira * .6), rip = !dv && q > .5 ? sstep(.55, .8, sin(t * .21 + (i === 2 ? 0 : PI))) * q * (1 - gira) : 0; let H = V.add(Z.F0, [dir[0] * u * corsa * m - hs * ht * .03, y * att, dir[1] * u * corsa * m]); a = a * att + rip * .5; if (rip) H = V.add(H, [0, .012 * rip, .07 * rip]); if (gira) { const g = u * .22 * gira * Math.sign(w); H = V.add(H, [(dv ? 1 : -1) * g, 0, 0]); }
      if (this.suolo && !de) { const e = this.gz ||= [0, 0, 0, 0]; e[i] = damp(e[i], clamp(this.suolo(H[0], H[2]), -.9, .9), 20, dt); H[1] += e[i]; } const P0 = V.add(pp, mv(RR, V.sub(b[o], b[dv ? 2 : 0])));
      if (de) H = V.mix(H, V.add(P0, mv(R1, [0, -.8, (dv ? .25 : -.2)])), de); if (de && H[1] < .05) H[1] = .05;
      const Rp = de > .3 ? mm(R1, eul(.5, 0, 0)) : eul(a + pend * .8, 0, 0), F = V.add(V.add(H, Z.punta), mv(Rp, V.sub(Z.nod, Z.punta))), s = (H[2] - Z.F0[2]), av = clamp(s, -.55, .6), Ra = mm(RR, eul(dv ? -av * .62 - su * .24 * att : -av * .50 - su * .34 * att, 0, 0)), E = V.add(P0, mv(Ra, Z.off)); put(M, o, Ra, P0, b[o]);
      const k = ik2(E, F, Z.l1, Z.l2, mv(RR, dv ? [0, .15, 1] : [0, .15, -1])), X = mv(RR, [1, 0, 0]); put(M, o + 1, mm(basis(V.sub(k.E, E), X), Z.B1), E, b[o + 1]); put(M, o + 2, mm(basis(V.sub(k.H, k.E), X), Z.B2), k.E, b[o + 2]); put(M, o + 3, Rp, k.H, b[o + 3]); }
    // coda: al passo dondola, al galoppo si alza e scorre dietro; ogni tanto scaccia le mosche
    const mo = on(7, .9, 1) * q, alza = m * .16 + ga * .30 + tt * .1; let Rt = R0, pt = V.add(p0, mv(R0, V.sub(b[23], b[0]))); for (let i = 0; i < 4; i++) { const Rn = mm(Rt, eul(alza * [1.0, .8, .45, .25][i] + ga * .12 * sin(ph - i * 1.0) + tt * .05 * sin(ph * 2 - i) + .02 * sin(t * 1.1 - i * .7), (.05 + .05 * m) * sin(t * 1.3 + ph * .0 - i * .8) + mo * .42 * sin(t * 9 - i * .9) - w * .07, 0)); if (i) pt = V.add(pt, mv(Rt, V.sub(b[23 + i], b[22 + i]))); put(M, 23 + i, Rn, pt, b[23 + i]); Rt = Rn; }
    // staffe e redini: senza cavaliere stanno al loro posto
    M.copyWithin(27 * 16, 16, 32); M.copyWithin(28 * 16, 16, 32); M.copyWithin(29 * 16, 48, 64);
    // criniera, ciuffo e orecchie seguono in ritardo
    const vento = sin(t * 1.7) * .03, onda = k => ga * .16 * sin(ph - k) + tt * .07 * sin(ph * 2 - k) + pa * .03 * sin(ph * 2 - k), str = Math.min(sp * .028, .32); figlio(30, 3, R3, p3, mm(R3, eul(str * .8 + onda(1.6) + vento - pasc * .7, 0, 0))); figlio(31, 4, R4, p4, mm(R4, eul(str + onda(2.1) + vento * 1.3 - pasc * .9 + scr * .2 * sin(t * 21 - 1), 0, 0))); figlio(32, 5, R5, p5, mm(R5, eul(-str * .5 - .06 * (1 + sin(ph - 2)) * ga + vento, scr * .2 * sin(t * 21 - 1), 0)));
    for (const s of [1, -1]) { const i = s > 0 ? 33 : 34; figlio(i, 5, R5, p5, mm(R5, eul(-.10 - ga * .42 + on(5.3, .35, s > 0 ? 0 : 2.1) * .35 * q, s * (.12 + .5 * on(8.7, 1.6, s > 0 ? 1 : 4) * q), 0))); }
  }
}
