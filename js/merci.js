// Merci minori: veleni per le lame, frecce, incanti che scattano o si usano a cariche.
import { Tx } from './lingua.js';
const dot = (v, n, s) => ({ k: 'dot', v, n, s }), dmg = (v, s) => ({ k: 'dmg', v, s });
export const POIS = {
  vip: { n: Tx('Veleno di vipera'), d: Tx('Danno nel tempo'), fx: [dot(1.1, 5, 'nat')], cost: 14, sk: 0, mat: { cuo: 2, sto: 1 } },
  tor: { n: Tx('Melma di torbiera'), d: Tx('Rallenta del 35% per 6 s'), fx: [{ k: 'snare', d: 6, v: .35 }], cost: 16, sk: 30, mat: { leg: 2, sto: 2 } },
  cic: { n: Tx('Cicuta'), d: Tx('Toglie il 12% di potenza e rapidità per 10 s'), fx: [{ k: 'deb', st: { pow: -.12, has: -.12 }, d: 10, n: Tx('Cicuta') }], cost: 20, sk: 90, mat: { sto: 3, gem: 1 } },
  car: { n: Tx('Febbre delle carceri'), d: Tx('Malattia: cure dimezzate per 12 s'), fx: [{ k: 'dis', d: 12 }], cost: 24, sk: 160, mat: { cuo: 3, gem: 1 } },
};
export const FRE = {
  chi: { n: Tx('Frecce a chiodo'), t: 'bot', v: 1.04, d: Tx('Danno da botta: rompono maglia e piastre'), cost: 16, sk: 0, mat: { leg: 3, met: 1 } },
  lar: { n: Tx('Frecce a lama larga'), t: 'tag', v: 1.04, d: Tx('Danno da taglio: aprono cuoio e stoffa'), cost: 16, sk: 0, mat: { leg: 3, met: 1 } },
  ago: { n: Tx('Aghi di Nero'), t: 'pun', v: 1.1, d: Tx('Danno da punta, un decimo in più'), cost: 34, sk: 200, mat: { leg: 3, met: 2, gem: 1 } },
};
export const PROC = {
  bra: { n: Tx('Morso di Brace'), ic: 'flame', c: 0xff8030, fx: [dmg(.55, 'fuo')], d: Tx('danni da fuoco') },
  gel: { n: Tx('Fiato di Hel'), ic: 'ice', c: 0x80d8ff, fx: [dmg(.4, 'gel'), { k: 'snare', d: 4, v: .3 }], d: Tx('danni da gelo e rallentamento') },
  omb: { n: Tx('Dente d’Ombra'), ic: 'skull', c: 0xa060ff, fx: [dmg(.4, 'omb'), dot(.5, 4, 'omb')], d: Tx('danni da ombra, anche nel tempo') },
  lin: { n: Tx('Linfa Vecchia'), ic: 'leaf', c: 0x90ff9a, fx: [{ k: 'heal', v: .7 }], d: Tx('una cura') },
  scu: { n: Tx('Pelle del Re'), ic: 'shield', c: 0xffd880, fx: [{ k: 'shield', v: 1.1, d: 10 }], d: Tx('uno scudo') },
  cor: { n: Tx('Sangue di Corvo'), ic: 'raven', c: 0xc080ff, fx: [{ k: 'buff', st: { has: .15, crit: .06 }, d: 10, n: Tx('Sangue di Corvo') }], d: Tx('rapidità e critico') },
  sec: { n: Tx('Bocca Asciutta'), ic: 'poison', c: 0xb0d060, fx: [{ k: 'dis', d: 8 }, dmg(.25, 'nat')], d: Tx('malattia') },
};
