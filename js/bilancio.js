// Valori di bilanciamento, separati dalla logica: qui solo numeri, con il perché. Le regole che li usano stanno in js/sim.js, js/ai.js e js/data.js.
// Dopo ogni modifica: tools/banco/ritmo.js per il ritmo degli scontri, tools/banco/scontri.js per l'equilibrio fra i regni (docs/CONFRONTO.md).

// tempo fra un'abilità e l'altra; quota delle cure fra compagnie di bot, uguale per tutti i regni: i guaritori stanno al sicuro in mezzo ai loro e altrimenti gli scontri non finirebbero
export const GCD = 1.4, CURA = .75;

// taratura per classe, misurata facendo combattere le compagnie fra loro (tools/banco/scontri.js): va rifatta quando cambia il modo in cui i bot si muovono o si scelgono i bersagli. Un uno per cento di potenza sposta le vittorie di due o tre punti
export const TAR = { lame: 1.22, sidhe: 1.18, falce: 1.13, custode: .86, spore: .83, soglia: .9, corvi: 1.02, palude: 1.06, specchio: 1.07, vate: 1.02, arpa: 1.02, quercia: 1.01, tasso: .99, soldo: 1.2, boia: 1.21, argilla: 1.06, rogo: 1.1, frate: 1.03, bracco: 1, focolare: .87, flagello: .88, soffio: .95, cenere: .98, giullare: .98, tumulo: .99, reliq: .99, wyrd: 1.01, salma: 1, vincolo: 1.14, volva: 1.11, gelo: 1.1, brina: 1.04, cantaossa: .95, hersir: 1.02, tamburo: 1.02, lupaio: 1.04, artiglio: 1.03, ossa: 1.04, tuono: 1.02, sejdr: 1.01 };

// ---------- sonno, stordimento, blocco, silenzio ----------
export const CONTROLLO = {
  // fra soldati la durata scritta nell'abilità si moltiplica: un sonno deve pesare quanto un compagno in meno
  durata: { mez: 2, stun: 1.9, root: 1.6, sil: 1 },
  // contro i mostri quasi nulla cambia: si addormenta un poco di più chi si aggiunge alla lotta
  mostri: { mez: 1.4, stun: 1, root: 1.2, sil: 1 },
  // chi gioca perde il controllo per meno tempo dei bot: è la parte del modello che era invecchiata peggio
  giocatore: { mez: .5, stun: .6, root: .65, sil: .7 },
  // ai primi livelli i controlli durano meno: da questa quota al livello 1 fino all'intero al 50
  livello: .6,
  // un sonno ad area dura per intero al centro e questa quota al bordo
  bordo: .5,
  // probabilità che un colpo diretto rompa il blocco dei soldati e dei mostri
  rompe: { soldati: 1, mostri: .3 },
  // secondi di immunità piena allo stesso controllo, da quando finisce: nel modello 60, qui in proporzione alla durata dei nostri scontri
  immune: { mez: 45, stun: 45, root: 35, sil: 25 },
  // stordimenti dati con l'arma: l'immunità è tante volte la durata
  stile: 5,
  // mostri: due volte, la seconda a metà, poi immuni finché passa questo tempo
  finestra: 18,
};

// ---------- interruzione degli incantesimi ----------
export const INTERRUZIONI = {
  // probabilità che un colpo diretto spezzi il lancio di un soldato. Nel modello il 99%, da qualunque distanza
  soldati: 1, famigli: .6,
  // l'ultima parte del lancio è al sicuro: da questa quota in poi solo stordimento, sonno e abilità che interrompono lo fermano
  sicuro: .7,
  // secondi prima di poter ricominciare. Nel modello 2, e chi resta sotto i colpi non può nemmeno iniziare: questa seconda parte non la riprendiamo
  attesa: 1.6,
  // da e contro i mostri resta tutto com'era: con l'arma, da lontano, attesa
  mostri: { arma: .4, lontano: .15, attesa: .5 },
};

// ---------- fiato e stili ----------
export const FIATO = {
  // costo degli stili di chi combatte con il vigore (su 100). Il colpo che riesce sempre è il più caro, la risposta a una parata la più economica: nel modello è lo stesso ordine
  costi: { base: 17, posizione: 11, catena: 10, risposta: 5 },
  // le armi lente costano di più: nel modello il costo cresce con la lentezza dell'arma
  presa: { two: 1.15, dual: .95 },
  // recupero al secondo: in lotta (al livello 5 e al 20: chi comincia ha un solo colpo e non può scegliere), fuori dalla lotta, durante lo scatto. Prima era 10,5 anche in lotta e il fiato non finiva mai
  recupero: { lotta: [10.5, 7.8], livelli: [5, 20], riposo: 10.5, scatto: 2 },
  // sotto questa quota la barra avvisa
  basso: .18,
};

// ---------- come ragionano i bot ----------
export const BOT = {
  // quando un soldato spende la Purga: sonno ancora lungo almeno così (i guaritori e i controllori subito, gli altri solo se nessuno può svegliarli), stordimento lungo almeno così con due nemici addosso e meno di questa salute
  purga: { sonno: 5, stord: 1.6, salute: .65 },
  // sotto questa quota di fiato si risparmia per catene, risposte e colpo finale (bersaglio sotto la seconda quota di salute)
  fiato: { risparmia: .4, finisci: .3 },
  // chi disturba i maghi nemici: quante volte su dieci fa in tempo, ogni quanto si riassegnano i compiti
  disturbo: { prontezza: .75, ogni: 2.5 },
  // secondi fra una fuga e l'altra per chi lancia e ha un nemico addosso: di norma, e se gli hanno appena spezzato un incantesimo
  scarto: { norma: 13, spezzato: 7 },
};
