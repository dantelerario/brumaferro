// Le cinque mappe: tre regni e due terre di guerra. Coordinate in metri, x a est, z a sud.
export const REALMS = {
  dun: { n: 'Dúnmorra', pop: Tx('Celti'), col: 0xa86bd0, css: '#c08be4', dk: '#3a2348', motto: Tx('La brughiera ricorda.'), d: Tx('Clan delle colline e della torba, legati a pietre che parlano e a boschi che marciscono in piedi. Curano con la linfa, uccidono con i corvi.'), arte: Tx('Passo e lampo'), artD: Tx('I canti di marcia sono più veloci di quelli di chiunque altro, e ogni incantatore sa stordire da lontano con il Lampo Verde. Arrivano prima e spezzano il primo mago che trovano.') },
  wea: { n: 'Wealdmere', pop: Tx('Anglosassoni'), col: 0xd8a040, css: '#e6b456', dk: '#4a3414', motto: Tx('Finché brucia un focolare.'), d: Tx('Signori di sale dorate in una terra che brucia da tre inverni. Tengono la linea con muri di quercia e di fede, e parlano con i morti dei tumuli.'), arte: Tx('Braccio lungo'), artD: Tx('I loro sonni arrivano un quarto più lontano. Aspettano fermi, addormentano per primi, e solo allora muovono la fila.') },
  ska: { n: 'Skarnheim', pop: Tx('Vichinghi'), col: 0x62c0d8, css: '#7fd4ea', dk: '#173a46', motto: Tx('Il mare rende ciò che prende.'), d: Tx('Razziatori dei fiordi neri, sotto un cielo che non fa giorno. Hanno stretto patti con il gelo, e il gelo viene a riscuotere.'), arte: Tx('Voce del fiordo'), artD: Tx('I guaritori conoscono il Grido del Fiordo: addormenta all’istante chi si ammassa davanti a loro. Vogliono la mischia addosso, poi la spengono.') },
};
export const RK = ['dun', 'wea', 'ska'];

import { Tx } from './lingua.js';
import { terre } from './terre.js';
import { mondi } from './mondi.js';
import { SOGLIE } from './bilancio.js';
export const ZONES = {
  dun: {
    n: 'Dúnmorra', sub: Tx('Brughiera dei Clan'), portals: [[-206, -128, .9, 'd_dun', Tx('Radici di Arhen')]], realm: 'dun', size: 900, water: 0, lv: [1, 25], music: 0, st: 'dun',
    ter: { seed: 3, f: .0052, a: 17, base: 10.5, m: 34, mb: -.02, edge: 80, lit: .05, dust: .3 },
    lakes: [[245, 30, 62, 7], [60, -140, 26, 2.4], [112, -178, 30, 2.6], [12, -196, 22, 2.2], [-330, 260, 40, 6]],
    flats: [[-200, 95, 64], [-70, 285, 36], [150, 120, 34], [30, 30, 24], [-180, -150, 40, 0, null, .3], [230, -215, 24, 5], [-30, -312, 22]],
    roads: [{ p: [[-70, 285], [-120, 230], [-165, 170], [-200, 95]] }, { p: [[-200, 95], [-120, 60], [-50, 45], [30, 30], [95, 80], [150, 120]] }, { p: [[30, 30], [10, -50], [-30, -120], [-20, -220], [-30, -312]] }, { p: [[-30, -120], [-100, -140], [-180, -150]], w: 3 }, { p: [[-20, -220], [90, -250], [170, -240], [230, -215]], w: 3 }, { p: [[-70, 285], [30, 240], [100, 180], [150, 120]], w: 3 }],
    col: { lay: [12, 17, 14, 13, 17], tint: [0x5c6840, 0x54503a, 0x74736f, 0x6e604e, 0x66505c, 0x7a7450, 0x888888] }, grass: { a: 0x56682f, b: 0x6e6a34, c: 0xb4b060, h: .5, d: 1, w: .03 }, wat: { deep: 0x0a1614, shal: 0x2a3a2c, sky: 0x59607c },
    sky: { top: 0x20233c, mid: 0x5a5a78, cl: 0xb09aa8, cd: 0x3a3a50, cov: .56, sun: [.55, .36, -.6], sc: 0xffc9a0, si: 3.3, fa: 0x6a6b82, fb: 0xd8a48c, fog: [.0046, .055, 0, .012], hs: 0x8c98c4, hg: 0x4e463c, hi: 1.5, rim: 0x8a8cc0, moon: 0xffe0c0, disc: .022, lift: [.012, .01, .03], gain: [1.02, .99, 1.02], exp: 1.75, part: 'spore' },
    trees: [{ k: 'gnarl', o: { bark: 0x4a4038, leaf: [0x33421e, 0x4e5a28, 0x7a6a30], s: 1.25, dens: 3, ls: 2.2 }, n: 520, w: .5 }, { k: 'gnarl', o: { bark: 0x3c3632, leaf: [0x4a2e50, 0x6a3a5c, 0x8a4a5a], s: 1.05, dens: 3, ls: 2.1 }, n: 170, w: .3 }, { k: 'dead', o: { bark: 0x55504a, few: 1, tile: 3, leaf: [0x6a5030, 0x8a6a3a], s: 1.1 }, n: 190 }, { k: 'birch', o: { bark: 0x9a948a, leaf: [0x6a6a2c, 0x9a8430], s: 1.25, ls: 1.8, dens: 3 }, n: 220 }],
    bush: [{ tile: 2, tint: [0x8c8090, 0x7c7482, 0x9c94a0], n: 4200, s: .8 }, { tile: 7, tint: [0x4a5a30, 0x66703a], n: 900, s: .9 }, { tile: 4, tint: [0x5a6a34, 0x747a3c, 0x8a7434], n: 3600, s: .95, pack: 4 }, { tile: 5, tint: [0xa8a894, 0xb8a8b4], n: 1500, s: .62, pack: 5 }, { tile: 9, tint: [0x7c8468, 0x8c8478], n: 800, s: .9, pack: 2 }, { tile: 6, tint: [0x7a7c50, 0x949060], n: 900, s: 1.5, wet: 1, pack: 5 }], rocks: { c: 0x6f6c6a, n: 420 },
  },
  wea: {
    n: 'Wealdmere', sub: Tx('Terre del Focolare'), portals: [[-90, 252, -2.4, 'd_wea', Tx('Cripta Cinerea')]], realm: 'wea', size: 900, water: -2, lv: [1, 25], music: 1, st: 'wea',
    ter: { seed: 11, f: .0042, a: 14, base: 9, m: 24, mb: -.1, edge: 72, lit: .0, dust: .75 },
    lakes: [[-300, 120, 44, 6], [140, -10, 24, 4]],
    flats: [[60, 130, 66], [260, 240, 36], [-240, 40, 34], [-110, 270, 30], [-250, -180, 34, 3, null, .3], [30, -205, 44, -7], [230, -300, 22], [250, -60, 20, 0, null, .2]],
    roads: [{ p: [[260, 240], [200, 210], [130, 170], [60, 130]] }, { p: [[60, 130], [-40, 110], [-140, 70], [-240, 40]] }, { p: [[60, 130], [80, 50], [90, -40], [140, -140], [200, -230], [230, -300]] }, { p: [[90, -40], [170, -60], [250, -60]], w: 3 }, { p: [[-40, 110], [-80, 190], [-110, 270]], w: 3 }, { p: [[-240, 40], [-250, -60], [-250, -180]], w: 3 }, { p: [[90, -40], [60, -120], [30, -205]], w: 3 }],
    col: { lay: [12, 20, 14, 13, 20], tint: [0x6a6644, 0x504a42, 0x7a7470, 0x766a5a, 0x484244, 0x7c6c48, 0x888888] }, grass: { a: 0x7a6a34, b: 0x957438, c: 0xdcb868, h: .56, d: 1, w: .026 }, wat: { deep: 0x14120e, shal: 0x4a3c28, sky: 0x9a7058 },
    sky: { top: 0x2a2c40, mid: 0x6a5c66, cl: 0xe0ac80, cd: 0x443a46, cov: .5, sun: [-.62, .36, .5], sc: 0xffc08a, si: 4.2, fa: 0x7e7074, fb: 0xf0a468, fog: [.0036, .05, 0, .007], hs: 0xa0a0c0, hg: 0x5e4c38, hi: 1.55, rim: 0xc89078, moon: 0xffc080, disc: .03, lift: [.02, .008, .012], gain: [1.05, 1, .95], exp: 1.55, part: 'ember' },
    trees: [{ k: 'gnarl', o: { bark: 0x52402e, leaf: [0x7a4a1c, 0xa8682a, 0xc08a34], s: 1.35, dens: 3, ls: 2.3 }, n: 420, w: .45 }, { k: 'burnt', o: { bark: 0x201c1c, s: 1.35 }, n: 330, w: .2, zone: [220, -80, 170] }, { k: 'birch', o: { bark: 0xa29a8a, leaf: [0xb08a30, 0xd0a040], s: 1.2, ls: 1.8, dens: 3 }, n: 190 }, { k: 'dead', o: { bark: 0x4a3e34, few: 1, tile: 3, leaf: [0x9a6a30, 0xb88040] }, n: 130 }],
    bush: [{ tile: 3, tint: [0xa87838, 0x8a5a2c], n: 900, s: 1 }, { tile: 7, tint: [0x7a6a30, 0x96783a], n: 1200, s: .9 }, { tile: 4, tint: [0x9a7a34, 0xb08a40, 0x7a6a30], n: 2600, s: .9, pack: 4 }, { tile: 5, tint: [0xc0b088, 0xc8a070], n: 1500, s: .62, pack: 5 }, { tile: 9, tint: [0x9a8c6c, 0x8c7c66], n: 700, s: .85, pack: 2 }, { tile: 6, tint: [0x9a8a54, 0xb09c60], n: 600, s: 1.45, wet: 1, pack: 5 }], rocks: { c: 0x8a8076, n: 330 }, fields: 1,
  },
  ska: {
    n: 'Skarnheim', sub: Tx('Fiordi della Lunga Notte'), portals: [[84, -42, -2.2, 'd_ska', Tx('Ventre di Hel')]], realm: 'ska', size: 900, water: 0, lv: [1, 25], music: 2, st: 'ska',
    ter: { seed: 23, f: .0048, a: 18, base: 12, m: 58, mb: .1, edge: 130, lit: .1, snow: 16, sea: [-1, 0, 222, 70] },
    lakes: [[205, 130, 34, 5]],
    flats: [[-150, 90, 66], [40, 290, 36], [190, 60, 34], [-175, -170, 40, 0, 2.2, .3], [60, -60, 34, 2], [260, -200, 26, 6], [20, -312, 22]],
    roads: [{ p: [[40, 290], [-20, 240], [-90, 170], [-150, 90]] }, { p: [[-150, 90], [-60, 60], [20, 30], [110, 50], [190, 60]] }, { p: [[20, 30], [50, -10], [60, -60], [30, -140], [40, -230], [20, -312]] }, { p: [[-150, 90], [-160, -20], [-175, -170]], w: 3 }, { p: [[40, -230], [140, -230], [260, -200]], w: 3 }],
    col: { lay: [12, 17, 14, 13, 15], tint: [0x4a5548, 0x433e3c, 0x5c626c, 0x5a5250, 0xb6c6dc, 0x44504e, 0x888888] }, grass: { a: 0x4c6050, b: 0x5e685c, c: 0xa8bab0, h: .34, d: .8, w: .03 }, wat: { deep: 0x050d14, shal: 0x1c3840, sky: 0x2c4c64, ice: .8 },
    sky: { top: 0x070d1e, mid: 0x1b3048, cl: 0x5c7a94, cd: 0x111a2a, cov: .34, sun: [-.5, .5, -.42], sc: 0xa8ccff, si: 3.6, fa: 0x2e465c, fb: 0x7ca4c4, fog: [.0038, .05, 0, .009], hs: 0x6e98c0, hg: 0x465460, hi: 2.15, snowy: .85, rim: 0x86c0e0, moon: 0xe0ecff, disc: .075, moonOn: 1, stars: 1.3, aur: [.08, .85, .5], lift: [.0, .012, .035], gain: [.95, 1, 1.06], exp: 1.75, part: 'snow' },
    trees: [{ k: 'pine', o: { bark: 0x4a3a30, leaf: [0x22403a, 0x2e5046, 0x3e6054], s: 1.1 }, n: 900, w: .6 }, { k: 'pine', o: { bark: 0x4a3c34, leaf: [0x8aa4b0, 0xa8c0cc, 0x52766e], s: 1 }, n: 420, w: .4, high: 12 }, { k: 'dead', o: { bark: 0x4e4a48, s: 1.1 }, n: 120 }],
    bush: [{ tile: 1, tint: [0x33524a, 0x456a5e], n: 500, s: .8 }, { tile: 3, tint: [0x6a4a3c, 0x8a5a44], n: 420, s: .8 }, { tile: 4, tint: [0x4a6458, 0x5e786a, 0x86989a], n: 1700, s: .75, pack: 3 }, { tile: 6, tint: [0x7e8c88, 0x98a4a0], n: 700, s: 1.2, wet: 1, pack: 4 }], rocks: { c: 0x5e646e, n: 560 },
  },
  gola: {
    n: Tx('Gola dei Corvi'), sub: Tx('Terra di guerra, livelli 1-24'), realm: null, rvr: 1, cap: 24, size: 640, water: -6, lv: [1, 24], music: 3, st: 'liv',
    ter: { seed: 31, f: .0066, a: 15, base: 8, m: 30, mb: .02, edge: 74, lit: .15, dust: .7 }, lakes: [[150, -60, 26, 4], [-140, -70, 30, 4]],
    flats: [[0, 20, 46, 6], [-200, 170, 32], [200, 170, 32], [0, -218, 32]],
    roads: [{ p: [[-200, 170], [-130, 150], [-60, 110], [0, 78]] }, { p: [[200, 170], [130, 150], [60, 110], [0, 78]] }, { p: [[0, -218], [70, -170], [90, -80], [80, 20], [45, 70], [0, 78]] }, { p: [[0, 78], [0, 50]] }, { p: [[0, -218], [-80, -160], [-95, -60], [-85, 30], [-50, 75], [0, 78]], w: 3 }],
    col: { lay: [20, 17, 14, 13, 20], tint: [0x5c5450, 0x504640, 0x6c6668, 0x6a5e54, 0x463e42, 0x685850, 0x888888] }, grass: { a: 0x665440, b: 0x744c3c, c: 0xb8845c, h: .4, d: .75, w: .028 }, wat: { deep: 0x180a0a, shal: 0x4a2a22, sky: 0x8a4a44 },
    sky: { top: 0x20202e, mid: 0x5c4650, cl: 0xc08870, cd: 0x382c38, cov: .56, sun: [.6, .34, .45], sc: 0xffb488, si: 3.9, fa: 0x6c5a66, fb: 0xd88c68, fog: [.0046, .05, 0, .009], hs: 0x9c98b4, hg: 0x5a483e, hi: 1.7, rim: 0xc08080, moon: 0xffb090, disc: .035, lift: [.022, .004, .012], gain: [1.05, .98, .97], exp: 1.95, part: 'ember' },
    trees: [{ k: 'dead', o: { bark: 0x463c38, s: 1.2 }, n: 240 }, { k: 'gnarl', o: { bark: 0x3e322e, leaf: [0x5a2a20, 0x7a3a24, 0x94502c], s: 1.15, dens: 3, ls: 2.1 }, n: 210, w: .4 }], bush: [{ tile: 3, tint: [0x7a4a34, 0x5a3830], n: 800, s: .9 }, { tile: 4, tint: [0x7a5434, 0x8a6a40], n: 1200, s: .85, pack: 3 }], rocks: { c: 0x6e6262, n: 420 },
    bases: { dun: [-200, 170], wea: [200, 170], ska: [0, -218] }, keeps: [{ id: 'corvi', n: Tx('Rocca dei Corvi'), x: 0, z: 20, ry: 0, r: 24, st: 'liv', own: null, val: 3 }],
    links: [['b:dun', 'k:corvi'], ['b:wea', 'k:corvi'], ['b:ska', 'k:corvi']], spots: [[-110, 130], [110, 130], [80, -60], [-90, -60], [0, 110]],
  },
  livide: {
    n: Tx('Terre Livide'), sub: Tx('La grande frontiera'), realm: null, rvr: 1, size: 1280, water: -4, lv: [1, 30], music: 3, st: 'liv',
    ter: { seed: 47, f: .0040, a: 20, base: 12, m: 52, mb: .04, edge: 110, lit: .1, dust: .6 }, lakes: [[-60, 180, 52, 6], [190, -90, 46, 5], [-240, -120, 48, 6], [440, -200, 60, 7], [-470, -100, 50, 6]],
    flats: [[0, 10, 66, 9], [-505, 225, 24], [505, 225, 24], [150, -500, 24], [-330, 90, 44, 6], [-150, 360, 44, 5], [330, 90, 44, 6], [150, 360, 44, 5], [-210, -300, 44, 6], [215, -300, 44, 6], [-470, 370, 36], [470, 370, 36], [0, -480, 36]],
    roads: [{ p: [[-470, 370], [-400, 280], [-345, 190], [-330, 140]] }, { p: [[-470, 370], [-360, 400], [-250, 420], [-150, 412]] }, { p: [[470, 370], [400, 280], [345, 190], [330, 140]] }, { p: [[470, 370], [360, 400], [250, 420], [150, 412]] }, { p: [[0, -480], [-80, -400], [-160, -300], [-200, -240], [-210, -236]] }, { p: [[0, -480], [90, -400], [165, -300], [205, -240], [215, -236]] }, { p: [[-330, 140], [-220, 150], [-110, 100], [0, 88]] }, { p: [[330, 140], [220, 150], [110, 100], [0, 88]] }, { p: [[-150, 412], [0, 420], [150, 412]] }, { p: [[0, 420], [10, 300], [40, 190], [0, 88]] }, { p: [[-210, -236], [-150, -130], [-120, 0], [-70, 80], [0, 88]] }, { p: [[215, -236], [140, -160], [110, -20], [70, 80], [0, 88]] }, { p: [[-210, -236], [0, -210], [215, -236]] }, { p: [[-330, 140], [-420, 20], [-380, -120], [-300, -200], [-210, -236]], w: 3 }, { p: [[330, 140], [430, 20], [360, -120], [300, -200], [215, -236]], w: 3 }],
    col: { lay: [12, 17, 14, 13, 20], tint: [0x54593f, 0x46423a, 0x666a6c, 0x5a5348, 0x3c3e3e, 0x5e5a42, 0x888888] }, grass: { a: 0x5a6640, b: 0x706a48, c: 0xb4b684, h: .44, d: .9, w: .03 }, wat: { deep: 0x0a1212, shal: 0x2e3a34, sky: 0x66706a },
    sky: { top: 0x1c2428, mid: 0x566460, cl: 0xa4aa98, cd: 0x2e3838, cov: .62, sun: [.3, .52, .55], sc: 0xf4ead0, si: 3.7, fa: 0x69736f, fb: 0xc4c2a6, fog: [.0029, .05, 0, .006], hs: 0x98aaae, hg: 0x4c4a3e, hi: 1.55, rim: 0x9ab0a8, moon: 0xf0ffe0, disc: .05, ecl: 1, lift: [.004, .014, .014], gain: [.99, 1.02, .97], exp: 1.7, part: 'ash', storm: 1 },
    trees: [{ k: 'gnarl', o: { bark: 0x42403a, leaf: [0x3a4428, 0x55582c, 0x6a6434], s: 1.25, dens: 3, ls: 2.2 }, n: 620, w: .5 }, { k: 'dead', o: { bark: 0x524e4a, s: 1.2 }, n: 330 }, { k: 'pine', o: { bark: 0x423830, leaf: [0x2c3e34, 0x3c5040] }, n: 420, w: .5 }], bush: [{ tile: 7, tint: [0x4c5632, 0x646438], n: 1300, s: .9 }, { tile: 3, tint: [0x7a6a48, 0x6a5a3a], n: 600, s: .9 }, { tile: 4, tint: [0x5e683c, 0x7a7444], n: 3400, s: .9, pack: 4 }, { tile: 6, tint: [0x7a7c58, 0x8e8c68], n: 800, s: 1.4, wet: 1, pack: 5 }], rocks: { c: 0x686a6a, n: 720 },
    bases: { dun: [-470, 370], wea: [470, 370], ska: [0, -480] }, shrines: { dun: [-505, 225, 2.4], wea: [505, 225, -2.4], ska: [150, -500, -.8] }, portals: [[56, -24, -.9, 'nero', Tx('Discesa a Nerofondo')]],
    keeps: [{ id: 'dreoch', n: 'Caer Dreoch', x: -330, z: 90, ry: 0, r: 24, st: 'dun', own: 'dun', val: 3 }, { id: 'brannagh', n: 'Caer Brannagh', x: -150, z: 360, ry: 0, r: 24, st: 'dun', own: 'dun', val: 3 }, { id: 'ashburg', n: 'Ashburg', x: 330, z: 90, ry: 0, r: 24, st: 'wea', own: 'wea', val: 3 }, { id: 'wyrmstow', n: 'Wyrmstow', x: 150, z: 360, ry: 0, r: 24, st: 'wea', own: 'wea', val: 3 }, { id: 'hrafn', n: 'Hrafnborg', x: -210, z: -300, ry: 0, r: 24, st: 'ska', own: 'ska', val: 3 }, { id: 'jarn', n: 'Jarnborg', x: 215, z: -300, ry: 0, r: 24, st: 'ska', own: 'ska', val: 3 }, { id: 'trono', n: Tx('Trono Muto'), x: 0, z: 10, ry: 0, r: 34, h: 9, big: 1, st: 'liv', own: null, val: 6 }],
    links: [['b:dun', 'k:dreoch'], ['b:dun', 'k:brannagh'], ['b:wea', 'k:ashburg'], ['b:wea', 'k:wyrmstow'], ['b:ska', 'k:hrafn'], ['b:ska', 'k:jarn'], ['k:dreoch', 'k:trono'], ['k:ashburg', 'k:trono'], ['k:brannagh', 'k:wyrmstow'], ['k:brannagh', 'k:trono'], ['k:wyrmstow', 'k:trono'], ['k:hrafn', 'k:trono'], ['k:jarn', 'k:trono'], ['k:hrafn', 'k:jarn'], ['k:dreoch', 'k:hrafn'], ['k:ashburg', 'k:jarn']],
    spots: [[-220, 150], [220, 150], [-120, 0], [110, -20], [0, 300], [0, -210], [-400, -80], [400, -60], [0, 420]],
  },
  // ---- sotterranei ----
  d_dun: { n: Tx('Radici di Arhen'), sub: Tx('Sotterraneo, livelli 20-34'), realm: 'dun', dng: 1, size: 186, lv: [20, 34], music: 4, st: 'liv', ter: { seed: 5 }, flats: [], roads: [],
    sky: { top: 0x120e18, mid: 0x120e18, cl: 0x120e18, cd: 0x050506, cov: .9, sun: [.2, .9, .3], sc: 0xc0a0ff, si: .16, fa: 0x1a1522, fb: 0x30243c, fog: [.017, .02, 0, 0], hs: 0x8a7ca8, hg: 0x4a4440, hi: 3.1, rim: 0x8a6ac0, moon: 0x000000, disc: .001, lift: [.012, .01, .02], gain: [1, 1, 1], exp: 2.1, part: 'spore' } },
  d_wea: { n: Tx('Cripta Cinerea'), sub: Tx('Sotterraneo, livelli 20-34'), realm: 'wea', dng: 1, size: 186, lv: [20, 34], music: 4, st: 'liv', ter: { seed: 5 }, flats: [], roads: [],
    sky: { top: 0x18120c, mid: 0x18120c, cl: 0x18120c, cd: 0x050506, cov: .9, sun: [.2, .9, .3], sc: 0xffd0a0, si: .16, fa: 0x221a14, fb: 0x443020, fog: [.017, .02, 0, 0], hs: 0xb09a80, hg: 0x504434, hi: 3.1, rim: 0xc89a60, moon: 0x000000, disc: .001, lift: [.012, .01, .02], gain: [1, 1, 1], exp: 2.1, part: 'ember' } },
  d_ska: { n: Tx('Ventre di Hel'), sub: Tx('Sotterraneo, livelli 20-34'), realm: 'ska', dng: 1, size: 186, lv: [20, 34], music: 4, st: 'liv', ter: { seed: 5 }, flats: [], roads: [],
    sky: { top: 0x0a1018, mid: 0x0a1018, cl: 0x0a1018, cd: 0x050506, cov: .9, sun: [.2, .9, .3], sc: 0xa0d0ff, si: .16, fa: 0x121c26, fb: 0x1e3646, fog: [.017, .02, 0, 0], hs: 0x7a9ab8, hg: 0x3a4650, hi: 3.1, rim: 0x6ab8e0, moon: 0x000000, disc: .001, lift: [.012, .01, .02], gain: [1, 1, 1], exp: 2.1, part: 'snow' } },
  nero: { n: Tx('Nerofondo'), sub: Tx('Sotterraneo conteso, livelli 34-50'), realm: null, dng: 1, size: 250, lv: [34, 50], music: 4, st: 'liv', ter: { seed: 5 }, flats: [], roads: [], dk: 1,
    sky: { top: 0x0a080e, mid: 0x0a080e, cl: 0x0a080e, cd: 0x050506, cov: .9, sun: [.2, .9, .3], sc: 0xc090ff, si: .16, fa: 0x120e18, fb: 0x281a38, fog: [.017, .02, 0, 0], hs: 0x7a6a98, hg: 0x34303c, hi: 3.1, rim: 0xa060e0, moon: 0x000000, disc: .001, lift: [.012, .01, .02], gain: [1, 1, 1], exp: 2.1, part: 'ash' } },
};
// luoghi con nome, mostrati sulla mappa e all'arrivo
export const PLACES = {
  dun: [['Dún Cathra', -200, 95, 62, 'cap'], ['Fearnmore', -70, 285, 38, 'vil'], ['Lochán Dubh', 150, 120, 36, 'vil'], [Tx('Cerchio di Morga'), 30, 30, 26, 'sit'], [Tx('Palude di Súl'), 62, -168, 62, 'sit'], [Tx('Tumuli di Arhen'), -180, -150, 48, 'sit'], [Tx('Rocca Spezzata'), 230, -215, 34, 'sit'], [Tx('Varco di Frontiera'), -30, -312, 24, 'gat']],
  wea: [['Cyneburg', 60, 130, 64, 'cap'], ['Thornwick', 260, 240, 38, 'vil'], ['Aldermere', -240, 40, 36, 'vil'], [Tx('Abbazia Cinerea'), -110, 270, 34, 'sit'], [Tx('Foresta Arsa'), 250, -60, 60, 'sit'], [Tx('Cava Cieca'), 30, -205, 46, 'sit'], [Tx('Tumulo del Re Cieco'), -250, -180, 42, 'sit'], [Tx('Varco di Frontiera'), 230, -300, 24, 'gat']],
  ska: [['Skarnvik', -150, 90, 64, 'cap'], ['Ulfgard', 40, 290, 38, 'vil'], ['Hvitfoss', 190, 60, 36, 'vil'], [Tx('Cimitero delle Navi'), -185, -170, 46, 'sit'], [Tx('Campo dei Draugr'), 60, -60, 40, 'sit'], [Tx('Fauci del Gelo'), 260, -200, 36, 'sit'], [Tx('Varco di Frontiera'), 20, -312, 24, 'gat']],
};
terre(ZONES, PLACES);
mondi(ZONES, PLACES);
// da che livello l'obelisco porta in una terra nuova
export const apre = z => z.lv[0] - SOGLIE.anticipo;
// da quale terra si entra in un luogo
export const parentOf = (id, rk) => Object.keys(ZONES).find(z => z !== id && (ZONES[z].portals || []).some(p => p[3] === id) && (!ZONES[z].realm || ZONES[z].realm === rk || !rk)) || rk;
