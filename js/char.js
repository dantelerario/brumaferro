// Popoli e abiti: ogni personaggio è scolpito a partire da razza, sesso e classe.
import { Sculpt, Hard, mat } from './sdf.js';
import { V, clamp, sstep, rng, lerp } from './util.js';
import { weaponMesh } from './arms.js';
import { LOOK2 } from './classi.js';

export const B = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4, clavL: 5, armL: 6, foreL: 7, handL: 8, clavR: 9, armR: 10, foreR: 11, handR: 12, thighL: 13, shinL: 14, footL: 15, thighR: 16, shinR: 17, footR: 18, ck1: 19, ck2: 20, ck3: 21 };
export const PARENT = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17, 2, 19, 20];

// proporzioni: scala, spalle, massa, torace, vita, bacino, testa
export const RACES = {
  gaelt: { s: 1, sh: 1, bu: 1, ch: 1, wa: 1, hi: 1, hd: 1.08, skins: [0xe0ae8c, 0xd39a78, 0xc4875f, 0xeec3a6], hairs: [0x8a3a16, 0x5a2c16, 0x2b1b14, 0xb8672a], eye: 0x6fae6a },
  fomor: { s: 1.17, sh: 1.2, bu: 1.28, ch: 1.2, wa: 1.22, hi: 1.12, hd: .98, skins: [0x7f8a6d, 0x8b7f6a, 0x6b7a72, 0x9a8f7a], hairs: [0x2a2a20, 0x3a3426, 0x1c2420], eye: 0xe8c04a, glow: .5 },
  selkar: { s: .98, sh: .92, bu: .88, ch: .92, wa: .88, hi: .96, hd: 1.08, skins: [0x7f97a6, 0x6b8698, 0x94a8ae, 0x5f7480], hairs: [0x16222c, 0x20343c, 0x3c5560], eye: 0x7fe0e0, glow: .35 },
  saxe: { s: 1, sh: 1.03, bu: 1.04, ch: 1.03, wa: 1.03, hi: 1, hd: 1.08, skins: [0xe6b896, 0xd8a47e, 0xb98058, 0xf0cbb0], hairs: [0xc89a4e, 0x7a5228, 0x3c2818, 0x9c7038], eye: 0x5f8fbe },
  wode: { s: .97, sh: 1.14, bu: 1.2, ch: 1.12, wa: 1.18, hi: 1.12, hd: 1.12, skins: [0xa9785a, 0x94684a, 0x7f5c44], hairs: [0x5a6a34, 0x4a5630, 0x6e5a30, 0x3c4a2c], eye: 0xd8a040 },
  niht: { s: 1.05, sh: .94, bu: .84, ch: .92, wa: .84, hi: .92, hd: 1.04, skins: [0xb8b6bd, 0xa7a4b0, 0xc9c4c6], hairs: [0x14121a, 0xd8d4d8, 0x2a2430], eye: 0xff5a4a, glow: .8 },
  nord: { s: 1.04, sh: 1.07, bu: 1.08, ch: 1.06, wa: 1.04, hi: 1, hd: 1.06, skins: [0xecc4a8, 0xdfb090, 0xcf9874, 0xf3d4c0], hairs: [0xd8bc92, 0xb8864a, 0x6a4422, 0xa04a20], eye: 0x7ab4d8 },
  jotun: { s: 1.2, sh: 1.2, bu: 1.26, ch: 1.18, wa: 1.12, hi: 1.08, hd: .96, skins: [0x8fa6b8, 0x7c93a8, 0xa3b2ba, 0x6d8296], hairs: [0xe4e8ea, 0xb8c6d0, 0x3a4854], eye: 0xa8ecff, glow: .7 },
  bimbo: { s: .63, sh: .86, bu: .9, ch: .92, wa: 1, hi: .94, hd: 1.42, skins: [0xe6b896, 0xd39a78, 0xecc4a8, 0xf0cbb0], hairs: [0x8a3a16, 0xc89a4e, 0x5a2c16, 0xd8bc92, 0x3c2818], eye: 0x5f8fbe },
  ulfhed: { s: 1.08, sh: 1.12, bu: 1.1, ch: 1.12, wa: .98, hi: 1, hd: 1.08, skins: [0x6b5d50, 0x4c4742, 0x8b8378, 0x3a3634], hairs: [0x4a4038, 0x2c2a28, 0xa09a90], eye: 0xffb030, glow: .6 },
};
// sesso: 0 maschile, 1 femminile
export function joints(race, sex) {
  const P = RACES[race], f = sex ? 1 : 0, sx = (f ? .182 : .214) * P.sh, hx = .1 * P.hi * (f ? 1.04 : 1), ar = Math.sin(.9), ac = Math.cos(.9);
  const L = { hips: [0, .98, 0], spine: [0, 1.12, 0], chest: [0, 1.3, -.01], neck: [0, 1.53, -.02], head: [0, 1.62, 0], clav: [.045, 1.49, -.01], arm: [sx, 1.465, -.015] };
  const ual = .285, fal = .262; L.fore = V.add(L.arm, [ar * ual, -ac * ual, -.012]); L.hand = V.add(L.fore, [ar * fal, -ac * fal, .03]); L.tip = V.add(L.hand, [ar * .1, -ac * .1, .01]);
  L.thigh = [hx, .94, 0]; L.shin = [hx + .015, .52, .012]; L.foot = [hx + .025, .1, -.025]; L.toe = [hx + .05, .03, .15];
  L.ck1 = [0, 1.46, -.13]; L.ck2 = [0, 1.06, -.17]; L.ck3 = [0, .66, -.21]; L.ad = [ar, -ac, 0]; L.ual = ual; L.fal = fal; L.sx = sx; L.hx = hx; return L;
}
export function bonePositions(race, sex) { const J = joints(race, sex), m = p => [-p[0], p[1], p[2]]; return [J.hips, J.spine, J.chest, J.neck, J.head, J.clav, J.arm, J.fore, J.hand, m(J.clav), m(J.arm), m(J.fore), m(J.hand), J.thigh, J.shin, J.foot, m(J.thigh), m(J.shin), m(J.foot), J.ck1, J.ck2, J.ck3]; }

const LAY = { skin: 0, cloth: 1, leather: 2, mail: 3, metal: 4, fur: 5, wood: 19, bone: 18, smooth: 0 };
// tinte per classe: tessuto, tessuto2, cuoio, metallo, fregio, bagliore
export const LOOK = {
  quercia: { a: 'plate', pal: [0x4b3560, 0x2e2f2a, 0x4a3524, 0x7d7f78, 0xb08a48, 0xb57ae8], hel: 'antler', sho: 'leaf', ck: 'cloak', w: ['mace', 'oval'] },
  falce: { a: 'leather', pal: [0x5b3a6b, 0x3a3428, 0x5a3e28, 0x74776e, 0xa9854a, 0xb57ae8], hel: 'none', sho: 'fur', ck: 'none', w: ['falx'] },
  vate: { a: 'robe', pal: [0x6d7a54, 0x4d3f63, 0x5c452c, 0x9a8a5c, 0xc9ad68, 0xa8e070], hel: 'leafcrown', sho: 'mantle', ck: 'none', w: ['staffwood'] },
  corvi: { a: 'robe', pal: [0x241f30, 0x51366b, 0x2c2430, 0x6e6a74, 0x8c78a8, 0xc06cff], hel: 'crow', sho: 'feather', ck: 'feather', w: ['staffcrow'] },
  palude: { a: 'light', pal: [0x3a4634, 0x2b2734, 0x3c3226, 0x6d726a, 0x7a8a50, 0x9ae060], hel: 'hood', sho: 'none', ck: 'short', w: ['dagger', 'dagger'] },
  arpa: { a: 'coat', pal: [0x6b4a80, 0x33402f, 0x5a4028, 0xa08c58, 0xd2b060, 0xd9a0ff], hel: 'circlet', sho: 'none', ck: 'cloak', w: ['sword', 'harp'] },
  tumulo: { a: 'plate', pal: [0x7c5a22, 0x3b2a22, 0x4e3622, 0x8b877c, 0xd2a040, 0xffc860], hel: 'maskhelm', sho: 'plates', ck: 'cloak', w: ['sword', 'round'] },
  boia: { a: 'mail', pal: [0x6d2f24, 0x2b2522, 0x42301f, 0x76726a, 0xc08e3a, 0xff8a40], hel: 'execut', sho: 'plates', ck: 'none', w: ['greatsword'] },
  reliq: { a: 'robe', pal: [0xd9d4c8, 0x7a5a24, 0x5a4026, 0xb0a070, 0xe0b850, 0xffe8a0], hel: 'coif', sho: 'mantle', ck: 'none', w: ['mace', 'relic'] },
  rogo: { a: 'robe', pal: [0x4a2a22, 0x9c4a1e, 0x3a2a22, 0x7c7468, 0xd88a30, 0xff7a20], hel: 'hood', sho: 'plates', ck: 'none', w: ['stafffire'] },
  bracco: { a: 'light', pal: [0x5c5230, 0x3c3a26, 0x55402a, 0x74706a, 0x9a8040, 0xffd070], hel: 'hoodcap', sho: 'none', ck: 'short', w: [null, 'bow'] },
  wyrd: { a: 'coat', pal: [0x7a6a3c, 0x40304a, 0x453222, 0x98907c, 0xd8b45a, 0xffd980], hel: 'veil', sho: 'mantle', ck: 'none', w: ['stafforb'] },
  hersir: { a: 'plate', pal: [0x2f5a66, 0x2a2c30, 0x46362a, 0x848c92, 0x9db4bc, 0x80e4ff], hel: 'spect', sho: 'fur', ck: 'furcloak', w: ['axe', 'round'] },
  ossa: { a: 'leather', pal: [0x6a3030, 0x2e2c2c, 0x4c3a2c, 0x7a8086, 0xa8a090, 0x80e4ff], hel: 'none', sho: 'fur', ck: 'none', w: ['axe', 'axe'] },
  volva: { a: 'robe', pal: [0x3f6570, 0xb8b2a4, 0x54483a, 0x9aa6aa, 0xb8c8cc, 0x9cf0d8], hel: 'furhood', sho: 'fur', ck: 'none', w: ['staffrune'] },
  gelo: { a: 'robe', pal: [0x24404e, 0x7fa6b4, 0x32363c, 0x98a8b0, 0xa8d4e0, 0x70dcff], hel: 'icecrown', sho: 'ice', ck: 'none', w: ['staffice'] },
  brina: { a: 'light', pal: [0x4a5a62, 0x26292e, 0x3a342e, 0x8a9298, 0x90a8b0, 0xa0f0ff], hel: 'wolfhood', sho: 'none', ck: 'short', w: ['sax', 'sax'] },
  tamburo: { a: 'coat', pal: [0x35505c, 0x5e4430, 0x5a4430, 0x90989c, 0xb4a078, 0x80d0ff], hel: 'none', sho: 'fur', ck: 'furcloak', w: ['mace', 'drum'] },
  // popolani e nemici
  folk: { a: 'folk', pal: [0x6a5a40, 0x4a4034, 0x4e3a28, 0x77736a, 0x8a7a58, 0xffc070], hel: 'none', sho: 'none', ck: 'none', w: [] },
  lord: { a: 'plate', pal: [0x3a3038, 0x1f1c22, 0x3a2c22, 0x5f6066, 0xb89a58, 0xff6a50], hel: 'crownhelm', sho: 'plates', ck: 'furcloak', w: ['greatsword'] },
  guard: { a: 'mail', pal: [0x4a4038, 0x2e2a28, 0x46341f, 0x7c7e7e, 0x9a8a60, 0xffc070], hel: 'spect', sho: 'none', ck: 'cloak', w: ['spear', 'round'] },
  bandit: { a: 'light', pal: [0x4c3c34, 0x2d2826, 0x46352a, 0x6d6a66, 0x7a6248, 0xff5a40], hel: 'hood', sho: 'fur', ck: 'none', w: ['sword'] },
  cultist: { a: 'robe', pal: [0x2c2028, 0x6b2430, 0x2a2024, 0x6a6468, 0x9a4a50, 0xff4a60], hel: 'hood', sho: 'none', ck: 'none', w: ['stafforb'] },
  dead: { a: 'dead', pal: [0x3c3a34, 0x2c2a26, 0x3a3026, 0x5c5a50, 0x6a6250, 0x80ffc0], hel: 'none', sho: 'none', ck: 'none', w: ['sword'] },
  deadlord: { a: 'dead', pal: [0x2c3a40, 0x20262a, 0x322a24, 0x5a6064, 0x8a7a50, 0x70e8ff], hel: 'crownhelm', sho: 'plates', ck: 'ragged', w: ['greatsword'] },
};
const REALMCOL = { dun: 0x7d4a9c, wea: 0xc8902c, ska: 0x4d9fb6 };

// l'equipaggiamento si vede: gt 0 stracci e ferro opaco, 1 prime armature, 2 completa, 3 epica. hd e bk: testa e mantello indossati o no
const mx = (a, b, t) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round(lerp(a >> s & 255, b >> s & 255, t)) << s; return o; };
function geared(L, d) { if (d.gt == null && d.hd == null && d.bk == null) return L; const g = d.gt ?? 2, p = [...L.pal], o = { ...L, pal: p }; if (d.hd === 0) o.hel = 'none'; if (d.bk === 0) o.ck = 'none'; if (g < 2) { const k = g ? .45 : 1; p[0] = mx(p[0], 0x5e5444, .42 * k); p[1] = mx(p[1], 0x403a30, .5 * k); p[2] = mx(p[2], 0x5a4836, .4 * k); p[3] = mx(p[3], 0x4e4238, .62 * k); p[4] = mx(p[4], 0x5a5146, .75 * k); if (!g) { o.sho = 'none'; if (o.a === 'plate') o.a = 'mail'; } if (/cloak/.test(o.ck)) o.ck = 'short'; } if (g > 2) { p[3] = mx(p[3], 0xd4dae0, .4); p[4] = mx(p[4], 0xffc860, .55); } return o; }
Object.assign(LOOK, LOOK2);
export function sculptChar(d) {
  const P = RACES[d.race], L = geared(LOOK[d.cls] || LOOK.folk, d), r = rng((d.seed || 1) + d.race + d.cls), fem = d.sex ? 1 : 0, J = joints(d.race, d.sex), dead = L.a === 'dead';
  const pal = [...L.pal]; if (d.tint != null) pal[0] = d.tint; if (d.realm && L === LOOK.guard) pal[0] = REALMCOL[d.realm] ?? 0x4a4048;
  const skin = dead ? 0x6c7663 : d.skin ?? P.skins[(d.sk ?? r.i(0, 9)) % P.skins.length], hair = dead ? 0x55584c : d.hair ?? P.hairs[(d.hc ?? r.i(0, 9)) % P.hairs.length];
  const wolf = d.race === 'ulfhed' && !dead, bu = P.bu * (fem ? .86 : 1) * (dead ? .78 : 1), armored = L.a === 'plate' || L.a === 'mail', robe = L.a === 'robe' || L.a === 'coat';
  const M = {
    skin: mat(skin, wolf ? LAY.fur : dead ? LAY.leather : LAY.skin, wolf || dead ? .95 : .62, 0, { nz: wolf ? .3 : dead ? .5 : .035, edge: dead ? .5 : .1, flat: 1, soft: dead ? 0 : 1 }), skin2: mat(V.mul(mat(skin).c, .78), LAY.skin, .6, 0, { flat: 1 }), lip: mat(V.mul([mat(skin).c[0] * 1.0, mat(skin).c[1] * .78, mat(skin).c[2] * .78], .9), LAY.skin, .5, 0, { flat: 1, soft: 1, nz: .02 }),
    hair: mat(hair, LAY.fur, .7, 0, { nz: .3, edge: .5, flat: 1 }), cl: mat(pal[0], LAY.cloth, .9), cl2: mat(pal[1], LAY.cloth, .92), lea: mat(pal[2], LAY.leather, .72), lea2: mat(V.mul(mat(pal[2]).c, .62), LAY.leather, .66),
    met: mat(pal[3], LAY.metal, .42, .85, { edge: .7 }), met2: mat(V.mul(mat(pal[3]).c, .62), LAY.metal, .5, .8, { edge: .8 }), mail: mat(V.mul(mat(pal[3]).c, .82), LAY.mail, .5, .7), trim: mat(pal[4], LAY.metal, .36, .8, { edge: .6 }), trimc: mat(pal[4], LAY.cloth, .8),
    glow: mat(pal[5], LAY.smooth, .5, 0, { em: 1, flat: 1, nz: 0 }), fur: mat(d.realm === 'ska' ? 0x8e8a86 : d.realm === 'dun' ? 0x4d4138 : 0x6e5a42, LAY.fur, .95, 0, { nz: .35, edge: .6 }), bone: mat(0xc9bfa2, LAY.bone, .7), feather: mat(0x1b1822, LAY.fur, .55, .15, { edge: .9 }), leaf: mat(0x55703a, LAY.leather, .8, 0, { edge: .7 }), wood: mat(0x5b4028, LAY.wood, .85), ice: mat(0x9adcf0, LAY.smooth, .2, .1, { em: .35, edge: .9 }), dark: mat(0x0c0a0c, LAY.smooth, .95, 0, { flat: 1, nz: 0 }),
    lash: mat(0x2a1a16, LAY.skin, .6, 0, { flat: 1 }), white: mat(dead ? 0x101010 : 0xcfc6bb, 0, .3, 0, { flat: 1 }), iris: mat(dead ? pal[5] : P.eye, 0, .25, 0, { em: dead ? 1 : P.glow || .12 }), pupil: mat(dead ? pal[5] : P.glow > .5 ? P.eye : 0x0a0808, 0, .2, 0, { em: dead ? 1 : P.glow > .5 ? P.glow : 0 }),
  };
  const S = new Sculpt(M), two = f => { f(1); f(-1); }, X = (p, s) => [p[0] * s, p[1], p[2]], b = (n, s) => B[n + (s > 0 ? 'L' : 'R')];
  // materiali di base per zone
  const mTorso = L.a === 'dead' ? 'skin' : L.a === 'mail' || L.a === 'plate' ? 'mail' : L.a === 'light' ? 'lea' : 'cl', mArm = dead ? 'skin' : armored ? 'mail' : L.a === 'leather' && !fem ? 'skin' : L.a === 'light' ? 'cl2' : 'cl', mLeg = dead ? 'cl2' : robe ? 'cl2' : armored ? 'mail' : 'cl2', mFore = dead ? 'skin' : L.a === 'folk' ? 'skin' : 'lea', mHand = armored || L.a === 'light' ? 'lea2' : 'skin', mBoot = 'lea2';
  const th = (armored ? .012 : .004) * (dead ? 0 : 1);
  // ===== corpo =====
  S.part(.0165, .045);
  S.ell([0, .97, -.005], [(robe ? .13 : .152 * P.hi * (fem ? 1.05 : 1)), .115, (robe ? .09 : .115 * lerp(1, bu, .6))], { mat: mLeg, bone: B.hips });
  S.ell([0, 1.12, 0], [(fem ? .116 : .138) * P.wa, .15, .098 * P.wa], { mat: mTorso, bone: B.spine, k: .07 });
  S.ell([0, 1.335, -.012], [(fem ? .148 : .176) * P.ch + th, .185, (fem ? .112 : .128) * P.ch + th], { mat: mTorso, bone: B.chest, k: .07 });
  two(s => {
    if (fem) S.ell([.055 * s * P.ch, 1.35, .066 * P.ch], [.078, .07, .058], { mat: mTorso, bone: B.chest, k: .06 }); else S.ell([.078 * s * P.ch, 1.395, .078 * P.ch], [.088 * P.ch, .062, .045], { mat: mTorso, bone: B.chest, k: .035 });
    S.cone([.03 * s, 1.535, -.03], X(V.add(J.arm, [-.02, .012, 0]), s), .05 * bu, .058 * bu, { mat: mTorso, bone: b('clav', s), k: .05 });
    if (!robe) S.ell([.066 * s, .94, -.075], [.075, .085, .06], { mat: mLeg, bone: B.hips, k: .04 });
    const A = X(J.arm, s), E = X(J.fore, s), H = X(J.hand, s), ax = X(J.ad, s);
    S.ell(A, [.076 * bu, .08 * bu, .074 * bu], { mat: mArm, bone: b('arm', s), k: .05 });
    S.cone(A, E, .06 * bu + th, .044 * bu + th, { mat: mArm, bone: b('arm', s), k: .03 });
    S.ell(V.add(V.mix(A, E, .45), [0, .005, .02]), [.05 * bu, .062 * bu, .045 * bu], { mat: mArm, bone: b('arm', s), k: .04, rot: [0, 0, s * .67] });
    S.cone(E, H, .047 * bu + th, .033 * bu + th * .5, { mat: mFore, bone: b('fore', s), k: .02 });
    S.ell(V.add(V.mix(E, H, .25), [0, 0, .006]), [.05 * bu, .075 * bu, .046 * bu], { mat: mFore, bone: b('fore', s), k: .03, rot: [0, 0, s * .67] });
    // gambe
    const T = X(J.thigh, s), K = X(J.shin, s), F = X(J.foot, s);
    S.cone(T, K, (robe ? .078 : .096) * lerp(1, bu, .8), .058 * lerp(1, bu, .8), { mat: mLeg, bone: b('thigh', s), k: .03 });
    if (!robe) S.ell(V.add(V.mix(T, K, .35), [.012 * s, 0, .018]), [.082 * bu, .17, .078 * bu], { mat: mLeg, bone: b('thigh', s), k: .04 });
    S.ell(V.add(K, [0, .005, .014]), [.056 * bu, .06, .052 * bu], { mat: mLeg, bone: b('shin', s), k: .02 });
    S.cone(K, F, .056 * bu, .042 * bu, { mat: mBoot, bone: b('shin', s), k: .02 });
    S.ell(V.add(V.mix(K, F, .28), [0, 0, -.026]), [.057 * bu, .115, .055 * bu], { mat: mBoot, bone: b('shin', s), k: .03 });
    if (dead) { S.box([F[0] + .01 * s, .045, .035], [.042, .035, .1], .03, { mat: 'skin', bone: b('foot', s) }); }
    else { // stivale
      S.cone(V.add(F, [0, -.035, -.012]), [F[0] + .018 * s, .046, .115], .052, .046, { mat: mBoot, bone: b('foot', s), k: .02, fl: [[1, 0, 0], 1.05] });
      S.box([F[0] + .008 * s, .014, .042], [.054, .016, .128], .014, { mat: 'dark', bone: b('foot', s), k: .004 });
      S.tor([K[0], .43, -.004], .064 * bu, .066 * bu, .011, { h: .028, mat: 'lea', bone: b('shin', s), k: .006 });
      S.tor([F[0], .15, -.018], .054 * bu, .056 * bu, .009, { h: .014, mat: 'lea', bone: b('shin', s), k: .005 });
    }
    if (dead && s > 0) { S.ell([0, 1.13, .1], [.09, .1, .07], { op: 1, k: .05 }); for (let i = 0; i < 5; i++) S.tor([0, 1.235 + i * .046, -.008 + i * .004], (.162 - Math.abs(i - 2) * .006) * P.ch, (.121 - Math.abs(i - 2) * .004) * P.ch, .0125, { rot: [.22, 0, 0], mat: 'bone', bone: B.chest, k: .012 }); S.box([0, 1.33, .122 * P.ch], [.016, .11, .012], .008, { mat: 'bone', bone: B.chest, k: .01, rot: [-.05, 0, 0] }); two(q => S.cone([.02 * q, 1.5, .06], [.15 * q, 1.485, .03], .014, .012, { mat: 'bone', bone: B.chest, k: .012 })); }
  });
  // ===== mani =====
  S.part(.0105, .014).kb = .02; S.cur.kb = .02; S.cur.maxLod = 3; S.cur.lodk = .8;
  two(s => { const H = X(J.hand, s), a = X(J.ad, s), up = V.norm(V.cross([0, 0, s], a)), n = [0, 0, 1], at = (u, v, w) => V.add(H, V.add(V.mul(a, u), V.add(V.mul(up, v), V.mul(n, w)))), open = !L.w[s > 0 ? 1 : 0] && !(s > 0 && /greatsword|falx|staff/.test(L.w[0] || '')), bn = b('hand', s), hs = bu * (fem ? .9 : 1.02);
    S.cone(at(-.05, 0, 0), at(.01, 0, 0), .035 * hs, .034 * hs, { mat: mFore, bone: b('fore', s) });
    S.cone(at(.02, 0, -.018 * hs), at(.06, 0, -.016 * hs), .031 * hs, .033 * hs, { mat: mHand, bone: bn }); S.cone(at(.02, 0, .018 * hs), at(.06, 0, .018 * hs), .03 * hs, .033 * hs, { mat: mHand, bone: bn });
    for (let i = 0; i < 4; i++) { const z = (-.033 + i * .022) * hs, len = [.8, 1, 1.05, .92][i];
      if (open) { S.cone(at(.07, 0, z), at(.105, -.012, z), .0125 * hs, .012 * hs, { mat: mHand, bone: bn, k: .006 }); S.cone(at(.105, -.012, z), at(.105 + .035 * len, -.034, z), .012 * hs, .0095 * hs, { mat: mHand, bone: bn, k: .004 }); }
      else { S.cone(at(.078, .012, z), at(.098, -.02, z), .0145 * hs, .0135 * hs, { mat: mHand, bone: bn, k: .006 }); S.cone(at(.098, -.02, z), at(.066, -.042, z), .0135 * hs, .012 * hs, { mat: mHand, bone: bn, k: .004 }); } }
    S.cone(at(.03, -.008, .04 * hs), at(open ? .085 : .078, open ? -.022 : -.044, open ? .062 : .03), .0155 * hs, .0125 * hs, { mat: mHand, bone: bn, k: .01 });
  });
  // ===== armatura e vesti =====
  S.part(.0145, .006).kb = .03;
  const belt = (y, w, m = 'lea2') => S.tor([0, y, 0], .152 * Math.max(P.wa, P.hi * .96) + .008, .118 * Math.max(P.wa, bu * .95) + .008, .016, { h: w, mat: m, bone: B.hips, k: .004 });
  const buckle = (y, m = 'trim') => S.box([0, y, .128 * Math.max(P.wa, bu * .95) + .014], [.036, .034, .014], .01, { mat: m, bone: B.hips, k: .003 });
  const chest = (g, m, o = {}) => S.ell([0, 1.33, -.008], [(fem ? .158 : .188) * P.ch + g, .2, (fem ? .128 : .146) * P.ch + g], { mat: m, bone: B.chest, cuts: [[0, 1.16, 0, 0, -1, -.15], [0, 1.5, 0, 0, 1, 0]], ...o });
  if (L.a === 'plate' || L.a === 'mail') {
    S.skirt([0, 0, 0], 1.08, .62, [.158 * P.hi, .124 * bu], [.25 * P.hi, .21 * bu], { mat: 'mail', bone: 'SK', folds: 9, fa: .035, jag: .03 });
    if (L.a === 'plate') {
      chest(.012, 'met'); S.box([0, 1.33, .145 * P.ch + .01], [.012, .13, .016], .008, { mat: 'trim', bone: B.chest });
      S.tor([0, 1.17, -.004], (fem ? .142 : .164) * P.wa, .128 * P.wa, .014, { h: .024, mat: 'trim', bone: B.spine });
      for (let i = 0; i < 2; i++) S.tor([0, 1.12 - i * .045, 0], .15 * P.wa + i * .01, .118 * P.wa + i * .01, .017, { h: .028, mat: 'met2', bone: B.spine });
      two(s => { for (let i = 0; i < 3; i++) S.box([(.115 + i * .006) * s * P.hi, .92 - i * .085, .095 * bu + i * .02], [.066, .056, .016], .014, { rot: [-.22, s * .5, 0], mat: i & 1 ? 'met2' : 'met', bone: 'SK', taper: -.12 });
        const K = X(J.shin, s), F = X(J.foot, s); S.cone(V.add(K, [0, -.03, .014]), V.add(F, [0, .04, .012]), .066 * bu, .05 * bu, { mat: 'met', bone: b('shin', s) }); S.ell(V.add(K, [0, .015, .034]), [.056 * bu, .064, .046 * bu], { mat: 'trim', bone: b('shin', s), k: .004 }); });
      S.tor([0, 1.505, -.014], .098 * bu, .09 * bu, .017, { h: .036, mat: 'met2', bone: B.chest, rot: [.14, 0, 0] });
    } else { chest(.006, 'lea', { cuts: [[0, 1.2, 0, 0, -1, 0], [0, 1.44, 0, 0, 1, 0]] }); two(s => S.cone([.1 * s, 1.5, .04], [.09 * s, 1.36, .15 * P.ch], .022, .022, { mat: 'lea2', bone: B.chest })); S.ell([0, 1.33, .15 * P.ch], [.045, .045, .014], { mat: 'trim', bone: B.chest }); }
    // sopravveste
    S.box([0, .84, .148 * bu], [.085, .24, .012], .008, { rot: [-.13, 0, 0], mat: 'cl', bone: 'SK', taper: -.1, disp: 1, da: .006, df: 14 }); S.box([0, .625, .178 * bu], [.092, .016, .015], .008, { rot: [-.13, 0, 0], mat: 'trimc', bone: 'SK' }); S.box([0, .84, -.14 * bu], [.1, .24, .012], .008, { rot: [.13, 0, 0], mat: 'cl', bone: 'SK', taper: -.1 });
    belt(1.05, .03); buckle(1.05);
  } else if (L.a === 'leather') {
    chest(.004, 'lea', { cuts: [[0, 1.42, 0, .5, .85, .1]] }); S.cone([-.15 * P.ch, 1.48, .06], [.12 * P.ch, 1.14, .12 * P.wa], .024, .024, { mat: 'lea2', bone: B.chest, fl: [[0, 0, 1], .6] }); S.cone([-.13 * P.ch, 1.48, -.1], [.12 * P.ch, 1.14, -.1 * P.wa], .024, .024, { mat: 'lea2', bone: B.chest, fl: [[0, 0, 1], .6] });
    S.ell([-.04, 1.35, .15 * P.ch], [.032, .032, .014], { mat: 'trim', bone: B.chest });
    S.skirt([0, 0, 0], 1.06, .66, [.158 * P.hi, .124 * bu], [.225 * P.hi, .19 * bu], { mat: 'cl', bone: 'SK', folds: 8, fa: .06, jag: .08 }); S.skirt([0, 0, 0], 1.05, .85, [.165 * P.hi, .13 * bu], [.21 * P.hi, .175 * bu], { mat: 'lea', bone: 'SK', folds: 14, fa: .03, jag: .05 });
    belt(1.05, .038); buckle(1.05); two(s => S.box([.15 * s * P.hi, .98, .05], [.04, .045, .035], .018, { mat: 'lea', bone: B.hips }));
  } else if (L.a === 'light') {
    S.skirt([0, 0, 0], 1.08, .7, [.15 * P.hi, .118 * bu], [.21 * P.hi, .175 * bu], { mat: 'cl', bone: 'SK', folds: 7, fa: .05, jag: .07 });
    two(s => { S.cone([.14 * s * P.ch, 1.47, .06], [-.1 * s * P.wa, 1.14, .115 * P.wa], .02, .02, { mat: 'lea2', bone: B.chest, fl: [[0, 0, 1], .6] }); S.cone([.14 * s * P.ch, 1.47, -.09], [-.1 * s * P.wa, 1.14, -.1 * P.wa], .02, .02, { mat: 'lea2', bone: B.chest }); S.box([.12 * s, 1.03, .1 * bu], [.032, .04, .026], .014, { mat: 'lea', bone: B.hips }); const T = X(V.mix(J.thigh, J.shin, .38), s); S.tor(T, .098 * bu, .095 * bu, .01, { h: .018, mat: 'lea2', bone: b('thigh', s) }); });
    S.ell([0, 1.31, .128 * P.ch], [.03, .03, .014], { mat: 'trim', bone: B.chest }); belt(1.06, .028); buckle(1.06);
    S.tor([0, 1.52, -.01], .085, .082, .034, { mat: 'cl', bone: B.neck, k: .02, disp: 1, da: .014, df: 12 });
  } else if (robe) {
    const lo = L.a === 'robe' ? .07 : .3;
    S.skirt([0, 0, 0], 1.19, lo, [.138 * Math.max(P.wa, .96), .104 * bu], [.31 * lerp(1, P.hi, .5), .3], { mat: 'cl', bone: 'SK', folds: 10, fa: .07, pw: .8, k: .03, jag: d.cls === 'corvi' ? .12 : 0 });
    S.skirt([0, 0, 0], lo + .055, lo, [.306 * lerp(1, P.hi, .5), .296], [.32 * lerp(1, P.hi, .5), .31], { mat: 'trimc', bone: 'SK', folds: 10, fa: .07 });
    S.box([0, .66, .19], [.075, .42, .014], .01, { rot: [-.17, 0, 0], mat: 'cl2', bone: 'SK', taper: -.16 }); two(s => S.box([.078 * s, .66, .188], [.01, .42, .016], .008, { rot: [-.17, 0, -s * .028], mat: 'trimc', bone: 'SK' }));
    chest(.006, 'cl', { cuts: [[0, 1.12, 0, 0, -1, 0], [0, 1.5, 0, 0, 1, 0]] }); two(s => S.cone([.08 * s, 1.52, .045], [.062 * s, 1.13, .112 * P.wa], .024, .022, { mat: 'trimc', bone: B.chest, fl: [[0, 0, 1], .55] }));
    belt(1.1, .035, 'cl2'); S.tor([0, 1.1, 0], .162 * Math.max(P.wa, .96), .128 * bu, .009, { mat: 'trim', bone: B.hips }); S.ell([0, 1.1, .135 * bu], [.034, .034, .016], { mat: 'trim', bone: B.hips }); S.ell([0, 1.1, .147 * bu], [.016, .016, .012], { mat: 'glow', bone: B.hips });
    two(s => { const E = X(J.fore, s), H = X(J.hand, s), a = X(J.ad, s); S.cone(V.mix(E, H, .1), V.add(H, V.mul(a, -.03)), .054 * bu, .088, { mat: 'cl', bone: b('fore', s), k: .02 }); S.cone(V.add(H, V.mul(a, -.034)), V.add(H, V.mul(a, -.022)), .092, .092, { mat: 'trimc', bone: b('fore', s), fl: [a, .3] }); S.ell(V.add(H, V.mul(a, .058)), [.058, .058, .058], { op: 1, k: .02 }); });
  } else if (L.a === 'folk') {
    S.skirt([0, 0, 0], 1.1, fem ? .12 : .62, [.145 * P.wa, .11 * bu], [fem ? .27 : .21, fem ? .25 : .18], { mat: 'cl', bone: 'SK', folds: 8, fa: .06, k: .025 }); belt(1.07, .022); if (fem || d.apron) S.box([0, .78, .165], [.1, .27, .012], .01, { rot: [-.18, 0, 0], mat: 'trimc', bone: 'SK', taper: -.15 });
    S.tor([0, 1.5, -.015], .08, .075, .02, { mat: 'cl2', bone: B.chest, k: .015 }); two(s => S.tor(X(V.mix(J.arm, J.fore, .92), s), .056 * bu, .056 * bu, .016, { rot: [0, 0, s * .67], mat: 'cl', bone: b('arm', s) }));
  } else if (dead) {
    S.skirt([0, 0, 0], 1.06, .5, [.13, .1], [.2, .17], { mat: 'cl', bone: 'SK', folds: 7, fa: .1, jag: .22 }); S.box([.02, 1.34, .02], [.13, .12, .1], .06, { mat: 'mail', bone: B.chest, cuts: [[0, 1.36, 0, -.6, .7, 0]], disp: 1, da: .02, df: 9 }); belt(1.04, .024);
  }
  // avambracci
  if (!robe && L.a !== 'folk') two(s => { const E = X(J.fore, s), H = X(J.hand, s), m = armored ? 'met' : 'lea2'; if (dead && s < 0) return; S.cone(V.mix(E, H, .22), V.mix(E, H, .82), .056 * bu + th, .045 * bu + th, { mat: m, bone: b('fore', s) }); for (const t of [.2, .84]) S.tor(V.mix(E, H, t), (t < .5 ? .056 : .046) * bu + th, (t < .5 ? .056 : .046) * bu + th, .009, { rot: [0, 0, s * .67], h: .011, mat: armored ? 'trim' : 'lea', bone: b('fore', s) }); });
  // spalle
  const sho = L.sho; two(s => { const A = X(J.arm, s), bn = b('arm', s), q = .098 * bu;
    if (sho === 'plates') { for (let i = 0; i < 3; i++) S.ell(V.add(A, [(.012 + i * .024) * s, .022 - i * .038, 0]), [q * 1.12 - i * .006, q * .86, q * 1.18 - i * .006], { rot: [0, 0, -s * .38], mat: i === 0 ? 'met' : i === 1 ? 'met2' : 'met', bone: bn, cuts: [[A[0] + (.012 + i * .024) * s, A[1] - .006 - i * .042, 0, s * .37, -.93, 0]] }); S.tor(V.add(A, [.016 * s, -.002, 0]), q * 1.12, q * 1.18, .009, { rot: [0, 0, -s * .38], mat: 'trim', bone: bn }); }
    else if (sho === 'leaf') { for (let i = 0; i < 4; i++) S.ell(V.add(A, [(-.03 + i * .034) * s, .062 - i * .036, 0]), [.052, .017, q * (1.25 - i * .07)], { rot: [0, 0, -s * (.35 + i * .3)], mat: i & 1 ? 'met2' : 'met', bone: bn, k: .004 }); two(z => S.cone(V.add(A, [.02 * s, .05, .05 * z]), V.add(A, [.1 * s, .15, .085 * z]), .02, .005, { mat: 'wood', bone: bn, k: .01 })); }
    else if (sho === 'fur') { S.ell(V.add(A, [-.01 * s, .03, -.005]), [.118 * bu, .072, .12 * bu], { mat: 'fur', bone: bn, disp: 2, da: .028, df: 26, rot: [0, 0, -s * .35] }); S.cone([.04 * s, 1.55, -.06], V.add(A, [0, .03, -.02]), .06, .07, { mat: 'fur', bone: b('clav', s), k: .02, disp: 2, da: .024, df: 26 }); }
    else if (sho === 'mantle') { S.ell(V.add(A, [-.02 * s, .012, 0]), [.12 * bu, .08, .118 * bu], { mat: 'cl2', bone: bn, rot: [0, 0, -s * .45], k: .03, cuts: [[A[0], A[1] - .04, 0, s * .4, -.9, 0]] }); S.tor(V.add(A, [.008 * s, -.03, 0]), .122 * bu, .12 * bu, .01, { rot: [0, 0, -s * .42], mat: 'trimc', bone: bn }); }
    else if (sho === 'feather') for (let i = 0; i < 9; i++) { const t = i / 8 - .5; S.cone(V.add(A, [-.02 * s, .04, t * .12]), V.add(A, [(.1 + .03 * Math.cos(t * 4)) * s, .012 - Math.abs(t) * .05 + (i % 2) * .03, t * .3]), .028, .006, { mat: 'feather', bone: bn, k: .008, fl: [[0, 1, 0], .5] }); }
    else if (sho === 'ice') { S.ell(V.add(A, [0, .015, 0]), [.1 * bu, .07, .1 * bu], { mat: 'met2', bone: bn, rot: [0, 0, -s * .38] }); for (let i = 0; i < 4; i++) S.cone(V.add(A, [.01 * s, .04, -.05 + i * .034]), V.add(A, [(.05 + (i % 2) * .05) * s, .14 + (i % 3) * .035, -.08 + i * .05]), .022, .004, { mat: 'ice', bone: bn, k: .003 }); } });
  // finiture epiche: collare, borchie accese, gemma sul petto
  if (d.gt > 2 && !dead) { const Z = (fem ? .136 : .152) * P.ch + (armored ? .012 : .004); S.tor([0, 1.52, -.02], .118 * bu, .108 * bu, .013, { h: .052, mat: 'trim', bone: B.chest, rot: [.16, 0, 0], k: .004 }); S.ell([0, 1.385, Z + .002], [.036, .04, .014], { mat: 'trim', bone: B.chest, k: .003 }); S.ell([0, 1.385, Z + .013], [.02, .024, .012], { mat: 'glow', bone: B.chest, k: .002 }); two(s => { const A = X(J.arm, s), bn = b('arm', s), q = .098 * bu; if (sho !== 'none' && sho !== 'feather') { S.tor(V.add(A, [.03 * s, -.012, 0]), q * 1.2, q * 1.24, .01, { rot: [0, 0, -s * .5], h: .016, mat: 'trim', bone: bn, k: .003 }); for (const z of [-.055, 0, .055]) S.ell(V.add(A, [(.045 - Math.abs(z) * .2) * s, .088 * bu - Math.abs(z) * .25, z * bu]), [.014, .014, .014], { mat: z ? 'trim' : 'glow', bone: bn, k: .002 }); } const E = X(J.fore, s), H = X(J.hand, s); if (!robe) S.ell(V.add(V.mix(E, H, .5), [0, 0, .05 * bu]), [.018, .03, .012], { mat: 'glow', bone: b('fore', s), k: .003 }); }); S.ell([0, 1.05, .146 * Math.max(P.wa, bu * .95) + .016], [.017, .017, .01], { mat: 'glow', bone: B.hips, k: .002 }); }
  if (sho === 'mantle') S.tor([0, 1.52, -.015], .1 * bu, .092 * bu, .034, { mat: 'cl2', bone: B.chest, k: .03 });
  // mantello
  const ck = L.ck; if (ck !== 'none' && !d.nocloak) { const len = ck === 'short' ? .72 : .2, w = ck === 'short' ? .24 : .33, m = ck === 'feather' ? 'feather' : 'cl';
    S.skirt([0, 0, -.045], 1.5, len, [.15 * P.sh, .11 * bu], [w * lerp(1, P.sh, .6), .2], { mat: m, bone: 'CL', wall: .017, folds: 9, fa: ck === 'feather' ? .13 : .09, sz: -.12, cuts: [[0, 0, -.02, 0, .0, 1]], jag: ck === 'ragged' || ck === 'feather' ? .2 : ck === 'short' ? .06 : .02, k: .004 });
    if (ck === 'furcloak') { S.tor([0, 1.51, -.03], .15 * P.sh, .11 * bu, .05, { mat: 'fur', bone: B.chest, k: .02, disp: 2, da: .03, df: 24 }); }
    else if (ck === 'cloak' || ck === 'short') { S.tor([0, 1.505, -.02], .125 * P.sh, .1 * bu, .024, { mat: m, bone: B.chest, k: .02 }); two(s => S.ell([.1 * s, 1.475, .085 * bu], [.024, .024, .014], { mat: 'trim', bone: B.chest })); } }
  // ===== testa =====
  head(S, d, L, P, r, two, wolf, dead, fem);
  // ===== armi =====
  const WP = d.tool ? d.tool.split(',') : L.w; if (WP.length && !d.unarmed) for (let i = 0; i < 2; i++) { const w = WP[i]; if (!w) continue; const s = i ? 1 : -1, H = X(J.hand, s), a = X(J.ad, s), g = weaponMesh(w, M, d.tier || 0, d.realm); // impugnatura lungo +z
    const y = [0, 0, 1], up = V.cross(y, a), o = V.add(H, V.add(V.mul(a, .072), V.mul(V.norm(V.cross([0, 0, s], a)), -.018)));
    g.xf(o, V.mul(a, 1), y, V.cross(a, y)); S.mesh(g, b('hand', s)); }
  const hip = J.hips[1], kn = J.shin[1];
  const rigW = (n, x, y, z) => { if (n === 'CL') { const t = clamp((1.48 - y) / .42), u = clamp((1.06 - y) / .4), v = clamp((.66 - y) / .4); return [[B.chest, 1 - t], [B.ck1, t * (1 - u)], [B.ck2, u * (1 - v)], [B.ck3, v]]; }
    const t = clamp((hip + .04 - y) / .5) * .85, sd = sstep(-.09, .09, x), v = clamp((kn - y) / .5) * .55; return [[B.hips, 1 - t], [B.thighL, t * sd * (1 - v)], [B.shinL, t * sd * v], [B.thighR, t * (1 - sd) * (1 - v)], [B.shinR, t * (1 - sd) * v]]; };
  return { S, rigW };
}

function head(S, d, L, P, r, two, wolf, dead, fem) {
  const hs = P.hd, Y = y => 1.62 + (y - 1.62) * hs, p = (x, y, z) => [x * hs, Y(y), z * hs], q = a => a.map(v => v * hs), h = B.head, race = d.race, hel = L.hel;
  S.part(.0056, .02); S.cur.kb = .03; S.cur.head = 1;
  S.cone([0, 1.49, -.015], p(0, 1.645, -.008), .06 * lerp(1, P.bu, .7) * (fem ? .84 : 1), .053 * lerp(1, P.bu, .6) * (fem ? .86 : 1), { mat: 'skin', bone: B.neck, k: .03 });
  if (wolf) {
    S.ell(p(0, 1.735, -.01), q([.088, .09, .105]), { mat: 'skin', bone: h }); S.cone(p(0, 1.71, .06), p(0, 1.675, .175), .056 * hs, .031 * hs, { mat: 'skin', bone: h, k: .03 }); S.cone(p(0, 1.665, .05), p(0, 1.642, .15), .036 * hs, .02 * hs, { mat: 'skin2', bone: h, k: .008 }); S.ell(p(0, 1.698, .198), q([.017, .013, .013]), { mat: 'dark', bone: h, k: .004 });
    two(s => { S.cone(p(.052 * s, 1.79, -.02), p(.075 * s, 1.885, -.035), .034 * hs, .006 * hs, { mat: 'skin', bone: h, fl: [[0, 0, 1], .55] }); S.ell(p(.066 * s, 1.835, -.012), q([.014, .032, .012]), { op: 1, k: .008 }); S.cone(p(.01 * s, 1.752, .095), p(.058 * s, 1.768, .062), .015 * hs, .014 * hs, { mat: 'skin', bone: h, k: .012 }); S.ell(p(.036 * s, 1.733, .09), q([.017, .011, .016]), { op: 1, k: .01 }); S.cone(p(.014 * s, 1.66, .165), p(.015 * s, 1.638, .167), .006, .002, { mat: 'bone', bone: h, k: 0 });
      for (let i = 0; i < 4; i++) S.cone(p(.07 * s, 1.72 - i * .035, .01 - i * .012), p((.115 - i * .008) * s, 1.655 - i * .04, -.03), .034, .008, { mat: 'hair', bone: i > 2 ? B.neck : h, k: .014 }); });
    for (let i = 0; i < 6; i++) S.cone(p(0, 1.8 - i * .055, -.07 - i * .008), p((i % 2 - .5) * .05, 1.75 - i * .06, -.17), .05, .01, { mat: 'hair', bone: i > 2 ? B.neck : h, k: .02 });
  } else {
    const w = race === 'fomor' || race === 'jotun' ? 1.16 : race === 'niht' ? .93 : 1, jw = (fem ? .76 : 1) * (race === 'wode' ? 1.1 : w);
    S.ell(p(0, 1.742, -.01), q([.083 * w, .093, .1]), { mat: 'skin', bone: h }); S.ell(p(0, 1.695, .03), q([.068 * w, .084, .066]), { mat: 'skin', bone: h, k: .03 });
    two(s => { S.cone(p(.05 * s * jw, 1.665, .012), p(.018 * s * jw, 1.62, .07), .028 * hs, .024 * hs, { mat: 'skin', bone: h, k: .025 }); S.ell(p(.044 * s * w, 1.69, .062), q([fem ? .023 : .025, .016, .016]), { mat: 'skin', bone: h, k: .02 });
      S.cone(p(.012 * s, 1.738 - (fem ? 0 : .004), .09), p(.054 * s * w, 1.745, .066), (fem ? .01 : .0145) * hs, (fem ? .008 : .011) * hs, { mat: 'skin', bone: h, k: .012 });
      S.ell(p(.031 * s, 1.715, .1), q([.0225, .0135, .02]), { op: 1, k: .012 });
      const lid = (dy, ny, m, kk) => S.ell(p(.031 * s, 1.7155, .0745), q([.0225, .0205, .0215]), { mat: m, bone: h, k: kk, cuts: [[...p(0, 1.7155 + dy, .0745), s * .12, ny, ny > 0 ? .1 : -.2]] });
      lid(fem ? .0098 : .0078, -1, 'skin', .002); lid(-.0062, 1, 'skin', .003); if (fem) S.cone(p(.013 * s, 1.7245, .0955), p(.05 * s, 1.7262, .0815), .0028, .0036, { mat: 'lash', bone: h, k: .001 });
      for (let i = 0; i < 3; i++) S.cone(p((.013 + i * .013) * s, 1.7435 + (fem ? .003 : 0) + i * .0035 - (i === 2 ? .002 : 0), .1025 - i * .0065), p((.026 + i * .013) * s, 1.747 + (fem ? .003 : 0) + i * .003 - (i === 2 ? .005 : 0), .0965 - i * .008), (fem ? .0042 : .0062) * hs, (fem ? .0036 : .0052) * hs, { mat: 'hair', bone: h, k: .002 });
      const pt = race === 'niht' ? .06 : race === 'wode' ? .035 : 0; S.ell(p(.084 * s * w, 1.708, -.006), q([.011, .031, .021]), { mat: 'skin', bone: h, k: .008, rot: [0, s * .4, 0] }); if (pt) S.cone(p(.086 * s, 1.725, -.008), p(.108 * s, 1.75 + pt, -.04), .014, .004, { mat: 'skin', bone: h, k: .008 }); });
    S.cone(p(0, 1.732, .09), p(0, 1.686, fem ? .113 : .117), (fem ? .0078 : .0095) * hs, (fem ? .0102 : .0148) * hs, { mat: 'skin', bone: h, k: .012 }); two(s => S.ell(p((fem ? .009 : .0125) * s, 1.681, .102), q([fem ? .0075 : .0095, .007, .0105]), { mat: 'skin', bone: h, k: .006 }));
    S.ell(p(0, 1.648, .076), q([.034, .024, .022]), { mat: 'skin', bone: h, k: .016 });
    two(s => { S.cone(p(.004 * s, 1.6535, .0985), p(.0245 * s, 1.6478, .0925), .0058 * hs, .003 * hs, { mat: 'lip', bone: h, k: .003 }); S.cone(p(0, 1.641, .0975), p(.021 * s, 1.6445, .0925), .0068 * hs, .0034 * hs, { mat: 'lip', bone: h, k: .003 }); });
    S.cone(p(-.025, 1.6472, .102), p(.025, 1.6472, .102), .003, .003, { op: 1, k: .003 });
    S.ell(p(0, 1.613, .078), q([.026 * jw, .02, .02]), { mat: 'skin', bone: h, k: .016 });
    if (race === 'fomor') { S.cone(p(.045, 1.79, .05), p(.09, 1.88, .09), .028, .02, { mat: 'bone', bone: h, k: .012 }); S.cone(p(.09, 1.88, .09), p(.06, 1.97, .06), .02, .004, { mat: 'bone', bone: h, k: .012 }); S.cone(p(-.05, 1.785, .045), p(-.1, 1.84, .085), .024, .011, { mat: 'bone', bone: h, k: .01 }); two(s => S.cone(p(.028 * s, 1.632, .095), p(.036 * s, 1.672, .108), .009, .003, { mat: 'bone', bone: h, k: .003 })); }
    if (race === 'jotun') { S.cone(p(-.03, 1.775, .075), p(.03, 1.775, .075), .017, .017, { mat: 'skin2', bone: h, k: .012 }); two(s => { S.cone(p(.03 * s, 1.79, .06), p(.05 * s, 1.835, .05), .014, .004, { mat: 'ice', bone: h, k: .004 }); S.ell(p(.06 * s, 1.67, .045), q([.016, .03, .02]), { mat: 'skin2', bone: h, k: .006 }); }); }
    if (race === 'selkar') { two(s => { for (let i = 0; i < 3; i++) S.cone(p(.078 * s, 1.72 - i * .02, -.01), p(.125 * s, 1.755 - i * .038, -.06), .009, .003, { mat: 'skin2', bone: h, k: .012, fl: [[0, 1, 0], 1.5] }); }); S.cone(p(0, 1.8, .06), p(0, 1.845, -.05), .01, .012, { mat: 'skin2', bone: h, k: .015 }); }
    if (dead) { two(s => S.ell(p(.045 * s, 1.655, .075), q([.022, .024, .02]), { op: 1, k: .02 })); }
  }
  // occhi
  { const g = new Hard(S.mats), er = (wolf ? .0135 : .0168) * hs; two(s => g.ball(p((wolf ? .036 : .031) * s, wolf ? 1.733 : 1.7155, wolf ? .083 : .0745), er, 'white', 18, [1, 1, 1], e => { const c = e[2]; return c > .94 ? 'pupil' : c > .76 ? 'iris' : 'white'; })); S.mesh(g, h); }
  // capelli e barba
  const covered = ['maskhelm', 'spect', 'antler', 'execut', 'hood', 'hoodcap', 'coif', 'furhood', 'wolfhood', 'crow', 'veil', 'crownhelm'].includes(hel), st = d.hs ?? r.i(0, 3), H = (a, b, r1, r2, o = {}) => S.cone(p(...a), p(...b), r1 * hs, r2 * hs, { mat: 'hair', bone: h, k: .01, ...o });
  if (!wolf && !dead) {
    if (!covered) {
      S.ell(p(0, 1.752, -.02), q([.093, .098, .106]), { mat: 'hair', bone: h, k: .006, cuts: [[...p(0, 1.772, .045), 0, -.72, .7]] });
      if (st === 0 || fem && st === 1) { for (let i = 0; i < 15; i++) { const t = i / 14 * 2 - 1, a = -Math.PI / 2 + t * 2.12, w = 1 + (i % 3) * .05, x = Math.cos(a) * .083, z = Math.sin(a) * .092 - .018, lg = (fem ? 1.43 : 1.52) + (i % 4) * .018 + Math.abs(t) * .02; H([x * .7, 1.785, z * .7], [x * 1.14 * w, 1.69, z * 1.12 * w], .026, .021, { k: .004 }); H([x * 1.14 * w, 1.69, z * 1.12 * w], [x * 1.22 * w, lg + .08, z * 1.14 * w - .015], .021, .017, { k: .004 }); H([x * 1.22 * w, lg + .08, z * 1.14 * w - .015], [x * 1.1 * w, lg, z * 1.05 * w - .02], .017, .004, { bone: fem ? B.neck : h, k: .004 }); }
        for (let i = 0; i < 5; i++) H([(i - 2) * .012, 1.822, .01], [(i - 2) * .036, 1.8, .07 - Math.abs(i - 2) * .008], .02, .008, { k: .005 }); }
      else if (st === 1) { for (let i = 0; i < 7; i++) H([(i - 3) * .02, 1.8 - Math.abs(i - 3) * .008, .065 - Math.abs(i - 3) * .006], [(i - 3) * .012, 1.79, -.1], .017, .017, { k: .003 }); H([0, 1.75, -.12], [0, 1.6, -.15], .026, .02); H([0, 1.6, -.15], [0, 1.44, -.16], .021, .007, { bone: B.neck }); }
      else if (st === 2) { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, w = .8 + (i % 3) * .12; H([Math.cos(a) * .045, 1.812, Math.sin(a) * .05 - .02], [Math.cos(a) * .1 * w, 1.78 + (i % 2) * .025, Math.sin(a) * .115 * w - .02], .022, .006, { k: .004 }); } }
      else two(s => { H([.07 * s, 1.75, -.01], [.092 * s, 1.66, .01], .024, .021); H([.092 * s, 1.66, .01], [.088 * s, 1.54, .04], .02, .018, { bone: B.neck, disp: 3, da: .005, df: 130, dp: 0 }); H([.088 * s, 1.54, .04], [.09 * s, 1.45, .075], .018, .007, { bone: B.neck, disp: 3, da: .004, df: 130, dp: 0 }); });
    }
    const bd = d.bd ?? (race === 'wode' ? 2 : race === 'selkar' || race === 'niht' ? 0 : r.i(0, 2)); if (!fem && bd) { two(s => { H([.052 * s, 1.67, .03], [.026 * s, 1.612, .075], .021, .024, { k: .012 }); H([.004 * s, 1.664, .104], [.034 * s, 1.638, .086], .0095, .007, { k: .004 }); H([.034 * s, 1.638, .086], [.042 * s, 1.59, .078], .0085, .004); });
      const n = bd > 1 ? 5 : 3, ln = bd > 1 ? .13 : .05; for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) - .5 : 0; H([t * .06, 1.612, .078 - Math.abs(t) * .03], [t * .05, 1.6 - ln * (1 - Math.abs(t) * .8), .092 - Math.abs(t) * .02], .021, .005, { k: .003 }); } }
  }
  // copricapi
  const helm = (m = 'met', o = {}) => S.ell(p(0, 1.752, -.006), q([.103, .115, .122]), { mat: m, bone: h, k: .004, cuts: [[...p(0, 1.742, 0), 0, -1, 0]], ...o });
  const rim = (m = 'trim', y = 1.745, w = .013) => S.tor(p(0, y, -.006), .103 * hs, .121 * hs, .009, { h: w, mat: m, bone: h, k: .003 });
  const cheeks = m => two(s => S.box(p(.079 * s, 1.675, .028), q([.011, .07, .046]), .01, { rot: [0, s * .3, s * .06], mat: m, bone: h, k: .003 }));
  const own = () => { S.part(.0066, .02); S.cur.kb = .03; S.cur.head = 1; }, hood = (m, trim, furry) => { own(); S.ell(p(0, 1.735, -.022), q([.117, .135, .132]), { mat: m, bone: h, k: .02, disp: furry ? 2 : 1, da: furry ? .02 : .007, df: furry ? 26 : 12 }); S.cone(p(0, 1.79, -.07), p(0, 1.75, -.17), .07 * hs, .02 * hs, { mat: m, bone: h, k: .03 }); S.cone(p(0, 1.64, -.03), [0, 1.52, -.02], .105, .12, { mat: m, bone: B.neck, k: .03 }); S.ell(p(0, 1.688, .1), q([.074, .098, .1]), { op: 1, k: .012 }); S.tor(p(0, 1.69, .062), .083 * hs, .108 * hs, furry ? .024 : .011, { rot: [1.35, 0, 0], mat: trim, bone: h, k: .006, disp: furry ? 2 : 0, da: .02, df: 28 }); };
  if (hel === 'maskhelm') { helm(); rim(); cheeks('met'); S.cone(p(0, 1.87, .07), p(0, 1.875, -.06), .016, .016, { mat: 'trim', bone: h, k: .004 }); S.cone(p(0, 1.80, .108), p(0, 1.87, .06), .013, .016, { mat: 'trim', bone: h }); S.cone(p(0, 1.875, -.06), p(0, 1.76, -.125), .016, .013, { mat: 'trim', bone: h }); S.ell(p(0, 1.69, .045), q([.074, .09, .07]), { mat: 'met2', bone: h, k: .004 }); two(s => { S.ell(p(.031 * s, 1.716, .108), q([.022, .011, .03]), { mat: 'dark', op: 1, k: .003 }); S.cone(p(.01 * s, 1.738, .115), p(.062 * s, 1.75, .088), .011, .008, { mat: 'trim', bone: h, k: .002 }); S.cone(p(.004 * s, 1.662, .118), p(.034 * s, 1.655, .108), .008, .004, { mat: 'trim', bone: h, k: .002 }); }); S.cone(p(0, 1.735, .115), p(0, 1.68, .13), .01, .014, { mat: 'trim', bone: h, k: .002 }); aven('mail'); }
  function aven(m) { S.skirt(p(0, 0, -.02).map((v, i) => i === 1 ? 0 : v), Y(1.735), 1.5, [.1 * hs, .108 * hs], [.135, .13], { mat: m, bone: B.neck, k: .004, cuts: [[...p(0, 1.6, .035), 0, .35, .94]], folds: 12, fa: .03 }); }
  if (hel === 'spect') { helm(); rim('met2'); S.cone(p(0, 1.86, 0), p(0, 1.9, 0), .018, .006, { mat: 'trim', bone: h }); S.cone(p(0, 1.75, .118), p(0, 1.865, .01), .012, .012, { mat: 'trim', bone: h, k: .002 }); S.cone(p(0, 1.75, -.125), p(0, 1.865, -.01), .012, .012, { mat: 'trim', bone: h, k: .002 }); two(s => { S.tor(p(.034 * s, 1.716, .096), .028 * hs, .022 * hs, .008, { rot: [1.45, s * .0, 0], mat: 'met', bone: h, k: .003 }); }); S.cone(p(0, 1.735, .115), p(0, 1.672, .127), .01, .012, { mat: 'met', bone: h, k: .002 }); aven('mail'); }
  if (hel === 'antler') { helm(); rim(); cheeks('met2'); S.cone(p(0, 1.75, .118), p(0, 1.68, .124), .013, .01, { mat: 'trim', bone: h, k: .002 }); two(s => { const a = [p(.075 * s, 1.81, .02), p(.15 * s, 1.88, .0), p(.2 * s, 1.97, .03), p(.19 * s, 2.06, .07)]; S.cone(a[0], a[1], .02, .017, { mat: 'wood', bone: h, k: .008 }); S.cone(a[1], a[2], .017, .013, { mat: 'wood', bone: h, k: .008 }); S.cone(a[2], a[3], .013, .005, { mat: 'wood', bone: h, k: .008 }); S.cone(a[1], p(.13 * s, 1.97, .07), .013, .005, { mat: 'wood', bone: h, k: .008 }); S.cone(a[2], p(.26 * s, 2.02, .0), .012, .004, { mat: 'wood', bone: h, k: .008 }); }); aven('cl2'); }
  if (hel === 'execut') { S.ell(p(0, 1.725, .002), q([.103, .14, .118]), { mat: 'met2', bone: h, k: .004, cuts: [[...p(0, 1.61, 0), 0, -1, 0]] }); S.box(p(0, 1.7, .11), q([.011, .1, .014]), .006, { mat: 'met', bone: h, k: .002, rot: [-.05, 0, 0] }); two(s => { S.box(p(.036 * s, 1.722, .112), q([.024, .0065, .03]), .004, { op: 1, k: .002 }); for (let i = 0; i < 3; i++) S.ell(p((.03 + i * .014) * s, 1.655 - i * .008, .108 - i * .008), [.005, .005, .02], { op: 1, k: .001 }); }); S.tor(p(0, 1.612, .0), .096 * hs, .105 * hs, .009, { mat: 'met', bone: h }); S.tor(p(0, 1.765, .0), .1 * hs, .115 * hs, .008, { mat: 'trim', bone: h }); }
  if (hel === 'crownhelm') { helm('met2'); rim('trim', 1.75, .018); cheeks('met2'); for (let i = 0; i < 7; i++) { const a = Math.PI / 2 + (i - 3) * .52; S.cone(p(Math.cos(a) * .1, 1.76, Math.sin(a) * .118 - .006), p(Math.cos(a) * .125, 1.86 + (i % 2 ? 0 : .05), Math.sin(a) * .145 - .006), .015, .003, { mat: 'trim', bone: h, k: .003 }); } S.cone(p(0, 1.75, .118), p(0, 1.675, .128), .014, .009, { mat: 'trim', bone: h, k: .002 }); S.ell(p(0, 1.768, .124), q([.013, .016, .01]), { mat: 'glow', bone: h, k: .001 }); aven('mail'); }
  if (hel === 'hood' || hel === 'hoodcap') { hood(hel === 'hoodcap' ? 'cl' : 'cl', 'trimc'); if (d.cls === 'palude' || d.cls === 'bandit' || d.cls === 'cultist') S.ell(p(0, 1.655, .044), q([.074, .056, .072]), { mat: 'cl', bone: h, k: .004 }); if (hel === 'hoodcap') S.cone(p(.1, 1.78, -.02), p(.13, 1.95, -.12), .009, .004, { mat: 'trimc', bone: h, fl: [[1, 0, 0], .4], k: .002 }); if (d.cls === 'rogo') { S.tor(p(0, 1.775, .0), .118 * hs, .132 * hs, .009, { mat: 'trim', bone: h }); S.ell(p(0, 1.79, .125), q([.015, .02, .012]), { mat: 'glow', bone: h, k: .002 }); } }
  if (hel === 'furhood') hood('cl', 'fur', false), S.tor(p(0, 1.69, .055), .09 * hs, .115 * hs, .024, { rot: [1.35, 0, 0], mat: 'fur', bone: h, k: .006, disp: 2, da: .02, df: 28 });
  if (hel === 'coif') { own(); S.ell(p(0, 1.735, -.012), q([.1, .115, .115]), { mat: 'cl', bone: h, k: .015 }); S.cone(p(0, 1.63, -.02), [0, 1.51, -.01], .082, .11, { mat: 'cl', bone: B.neck, k: .03 }); S.ell(p(0, 1.69, .1), q([.062, .08, .085]), { op: 1, k: .01 }); S.tor(p(0, 1.775, -.01), .1 * hs, .114 * hs, .008, { h: .014, mat: 'trim', bone: h }); S.ell(p(0, 1.782, .106), q([.015, .018, .01]), { mat: 'glow', bone: h, k: .001 }); }
  if (hel === 'veil') { S.ell(p(0, 1.74, -.02), q([.104, .115, .12]), { mat: 'cl2', bone: h, k: .015, cuts: [[...p(0, 1.75, .06), 0, -.6, .8]] }); S.skirt([0, 0, -.045], Y(1.77), 1.2, [.1, .1], [.16, .12], { mat: 'cl2', bone: B.neck, folds: 8, fa: .08, cuts: [[0, 0, -.01, 0, 0, 1]], k: .01, sz: -.06 }); S.tor(p(0, 1.768, -.012), .102 * hs, .118 * hs, .007, { h: .012, mat: 'trim', bone: h }); for (let i = 0; i < 5; i++) S.cone(p((i - 2) * .034, 1.765, .11 - Math.abs(i - 2) * .012), p((i - 2) * .034, 1.735 - (i % 2) * .012, .114 - Math.abs(i - 2) * .012), .004, .006, { mat: 'trim', bone: h, k: .001 }); S.box(p(0, 1.718, .098), q([.06, .013, .014]), .01, { mat: 'cl2', bone: h, k: .004 }); }
  if (hel === 'circlet' || hel === 'leafcrown') { S.tor(p(0, 1.775, -.006), .092 * hs, .106 * hs, .0075, { h: hel === 'circlet' ? .011 : .007, mat: hel === 'circlet' ? 'trim' : 'wood', bone: h, rot: [.12, 0, 0] }); if (hel === 'circlet') S.ell(p(0, 1.768, .102), q([.012, .016, .01]), { mat: 'glow', bone: h, k: .001 }); else { for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; S.ell(p(Math.cos(a) * .102, 1.785 + (i % 3) * .013, Math.sin(a) * .116 - .006), q([.021, .03, .009]), { mat: 'leaf', bone: h, k: .002, rot: [.5 * Math.sin(a), Math.PI / 2 - a, (i % 2 - .5)] }); } two(s => { S.cone(p(.06 * s, 1.8, .05), p(.12 * s, 1.92, .03), .012, .008, { mat: 'wood', bone: h, k: .006 }); S.cone(p(.12 * s, 1.92, .03), p(.1 * s, 1.99, .06), .008, .003, { mat: 'wood', bone: h, k: .006 }); S.cone(p(.1 * s, 1.88, .035), p(.16 * s, 1.93, .05), .007, .003, { mat: 'wood', bone: h, k: .006 }); }); } }
  if (hel === 'crow') { S.ell(p(0, 1.76, -.012), q([.108, .108, .125]), { mat: 'feather', bone: h, k: .008, cuts: [[...p(0, 1.745, .03), 0, -.9, .43]], disp: 2, da: .016, df: 24 }); S.cone(p(0, 1.79, .09), p(0, 1.742, .215), .036 * hs, .004, { mat: 'bone', bone: h, k: .012, fl: [[1, 0, 0], .8] }); two(s => S.ell(p(.05 * s, 1.795, .085), q([.013, .013, .013]), { mat: 'glow', bone: h, k: .002 })); for (let i = 0; i < 12; i++) { const t = i / 11 - .5; S.cone(p(t * .1, 1.8, -.07), p(t * .32, 1.8 - Math.abs(t) * .16 + (i % 2) * .04, -.2), .022, .005, { mat: 'feather', bone: h, k: .006 }); } S.cone(p(0, 1.66, -.05), [0, 1.52, -.05], .08, .1, { mat: 'feather', bone: B.neck, k: .02, disp: 2, da: .02, df: 22 }); }
  if (hel === 'icecrown') { rim('met2', 1.775, .012); for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + (i - 4) * .46; S.cone(p(Math.cos(a) * .1, 1.78, Math.sin(a) * .118 - .006), p(Math.cos(a) * .128, 1.86 + (i % 2 ? .02 : .085) - Math.abs(i - 4) * .008, Math.sin(a) * .15 - .006), .015, .002, { mat: 'ice', bone: h, k: .002 }); } }
  if (hel === 'wolfhood') { hood('fur', 'fur', true); S.cone(p(0, 1.83, .05), p(0, 1.785, .16), .05 * hs, .026 * hs, { mat: 'fur', bone: h, k: .02, disp: 2, da: .01, df: 26 }); S.ell(p(0, 1.795, .186), q([.015, .012, .01]), { mat: 'dark', bone: h, k: .002 }); two(s => { S.cone(p(.062 * s, 1.85, -.01), p(.085 * s, 1.925, -.03), .03, .006, { mat: 'fur', bone: h, k: .012, fl: [[0, 0, 1], .5] }); S.ell(p(.034 * s, 1.836, .096), q([.009, .007, .009]), { mat: 'dark', bone: h, k: .001 }); S.cone(p(.02 * s, 1.776, .15), p(.021 * s, 1.752, .153), .007, .002, { mat: 'bone', bone: h, k: 0 }); }); S.ell(p(0, 1.655, .05), q([.064, .042, .056]), { mat: 'cl2', bone: h, k: .004 }); }
}
