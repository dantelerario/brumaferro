// Merci minori: veleni per le lame, frecce, incanti che scattano o si usano a cariche.
const dot = (v, n, s) => ({ k: 'dot', v, n, s }), dmg = (v, s) => ({ k: 'dmg', v, s });
export const POIS = {
  vip: { n: 'Veleno di vipera', d: 'Danno nel tempo', fx: [dot(1.1, 5, 'nat')], cost: 14, sk: 0, mat: { cuo: 2, sto: 1 } },
  tor: { n: 'Melma di torbiera', d: 'Rallenta del 35% per 6 s', fx: [{ k: 'snare', d: 6, v: .35 }], cost: 16, sk: 30, mat: { leg: 2, sto: 2 } },
  cic: { n: 'Cicuta', d: 'Toglie il 12% di potenza e rapidità per 10 s', fx: [{ k: 'deb', st: { pow: -.12, has: -.12 }, d: 10, n: 'Cicuta' }], cost: 20, sk: 90, mat: { sto: 3, gem: 1 } },
  car: { n: 'Febbre delle carceri', d: 'Malattia: cure dimezzate per 12 s', fx: [{ k: 'dis', d: 12 }], cost: 24, sk: 160, mat: { cuo: 3, gem: 1 } },
};
export const FRE = {
  chi: { n: 'Frecce a chiodo', t: 'bot', v: 1.04, d: 'Danno da botta: rompono maglia e piastre', cost: 16, sk: 0, mat: { leg: 3, met: 1 } },
  lar: { n: 'Frecce a lama larga', t: 'tag', v: 1.04, d: 'Danno da taglio: aprono cuoio e stoffa', cost: 16, sk: 0, mat: { leg: 3, met: 1 } },
  ago: { n: 'Aghi di Nero', t: 'pun', v: 1.1, d: 'Danno da punta, un decimo in più', cost: 34, sk: 200, mat: { leg: 3, met: 2, gem: 1 } },
};
export const PROC = {
  bra: { n: 'Morso di Brace', ic: 'flame', c: 0xff8030, fx: [dmg(.55, 'fuo')], d: 'danni da fuoco' },
  gel: { n: 'Fiato di Hel', ic: 'ice', c: 0x80d8ff, fx: [dmg(.4, 'gel'), { k: 'snare', d: 4, v: .3 }], d: 'danni da gelo e rallentamento' },
  omb: { n: 'Dente d’Ombra', ic: 'skull', c: 0xa060ff, fx: [dmg(.4, 'omb'), dot(.5, 4, 'omb')], d: 'danni da ombra, anche nel tempo' },
  lin: { n: 'Linfa Vecchia', ic: 'leaf', c: 0x90ff9a, fx: [{ k: 'heal', v: .7 }], d: 'una cura' },
  scu: { n: 'Pelle del Re', ic: 'shield', c: 0xffd880, fx: [{ k: 'shield', v: 1.1, d: 10 }], d: 'uno scudo' },
  cor: { n: 'Sangue di Corvo', ic: 'raven', c: 0xc080ff, fx: [{ k: 'buff', st: { has: .15, crit: .06 }, d: 10, n: 'Sangue di Corvo' }], d: 'rapidità e critico' },
  sec: { n: 'Bocca Asciutta', ic: 'poison', c: 0xb0d060, fx: [{ k: 'dis', d: 8 }, dmg(.25, 'nat')], d: 'malattia' },
};
