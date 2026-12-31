// Valori di bilanciamento, separati dalla logica: qui solo numeri, con il perché. Le regole che li usano stanno in js/sim.js, js/ai.js e js/data.js.
// Dopo ogni modifica: tools/banco/ritmo.js per il ritmo degli scontri, tools/banco/scontri.js per l'equilibrio fra i regni (docs/CONFRONTO.md).

// tempo fra un'abilità e l'altra
export const GCD = 1.4;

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
  sicuro: .75,
  // secondi prima di poter ricominciare. Nel modello 2, e chi resta sotto i colpi non può nemmeno iniziare: questa seconda parte non la riprendiamo
  attesa: 1.6,
  // da e contro i mostri resta tutto com'era: con l'arma, da lontano, attesa
  mostri: { arma: .4, lontano: .15, attesa: .5 },
};

// ---------- tre regni, tre modi di fare la guerra ----------
// Ogni regno ha un vantaggio che nessun altro ha. sonnoGittata: moltiplica la gittata dei sonni a distanza (nel modello 1.875 unità contro 1.500). velocita: moltiplica i canti di marcia.
// arte: un'abilità in più per tutte le classi di quel ruolo: grado del primo ramo che serve, ricarica, costo, lancio, gittata, area, durata scritta (poi vale CONTROLLO). attesa: secondi in cui la compagnia aspetta il primo sonno. forza: ritocco alla potenza di tutto il regno, al livello 30 (e sotto) e al 48 (e sopra), misurato con tools/banco/scontri.js
export const REGNI = {
  dun: { forza: [.982, 1.026], velocita: 1.3, arte: { ruolo: 'caster', grado: 12, ricarica: 22, costo: 18, lancio: 1.2, gittata: 26, durata: 1.8 } },
  wea: { forza: [.989, .982], sonnoGittata: 1.25, attesa: 6 },
  ska: { forza: [1.021, 1.002], arte: { ruolo: 'heal', grado: 14, ricarica: 75, costo: 26, lancio: 0, gittata: 20, area: 7, durata: 4.5 } },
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

// ---------- scontri fra soldati ----------
export const SCONTRO = {
  // quota del danno che passa fra soldati: più è bassa, più c’è tempo per leggere lo scontro
  danno: .7,
  // quota delle cure fra compagnie di bot, uguale per tutti i regni, al livello 30 (e sotto) e al 48 (e sopra): i guaritori stanno al sicuro in mezzo ai loro e altrimenti gli scontri non finirebbero
  cura: [.84, .74],
};

// ---------- primi passi ----------
export const PRIMI = {
  // fino a questo livello i mostri comuni non superano chi gioca di più di tanto (al livello 1, 2, 3), lo notano da più vicino e non chiamano compagni
  livello: 3, sopra: [0, 1, 1], vista: .6, soli: 1,
};

// ---------- da che livello si apre ciò che si apre ----------
// classe: scelta dal maestro d'armi per chi parte da una via di base; lapide: da qui cadere costa esperienza; anticipo: quanti livelli prima l'obelisco porta in una terra nuova
export const SOGLIE = { classe: 5, lapide: 6, frontiera: 15, nero: 30, drago: 45, anticipo: 4 };

// ---------- viaggi a cavallo ----------
// prezzo in rame: fisso, per metro di strada, per ogni confine passato. Velocità in metri al secondo: in aperta campagna, dentro i borghi; curva: quanto si stringe prima di rallentare; spinta e freno; media: per stimare la durata
export const VIAGGIO = { fisso: 4, metro: .04, confine: 8, galoppo: 17.5, borgo: 8.5, curva: 8, spinta: 3.2, freno: 4, media: 15 };

// ---------- il cavallo proprio ----------
// da che livello gli stallieri lo vendono e quanto costa, in rame: due volte e mezzo la Dimora, la spesa più grande del gioco
export const CAVALLO = { livello: 50, prezzo: 100000 };

// ---------- assedi ----------
export const ASSEDIO = {
  // due porte, come nel modello: vita in volte la potenza di un soldato di quel livello; quanto in più per il castello grande e per ogni livello di rivendicazione
  porta: { fuori: 155, dentro: 90, grande: 1.4, livello: .12 },
  // caduto il portone l'ariete si spinge fino alla porta del mastio: metri al secondo con due persone, quanto aggiunge ciascuna in più (fino a sei), quante ne servono
  ariete: { passo: 1.1, uomo: .25, servono: 2 },
  // presidio: quante volte valgono un soldato le guardie e il signore, e la scorta che lo difende dentro il mastio (in un castello, in quello grande)
  guardia: 1.75, signore: [4, 5.2], scorta: [2, 4],
  // castelli presi lontano da chi gioca: secondi perché cadano il portone, la porta del mastio e il signore
  lontano: { portone: 55, mastio: 78, presa: 112 },
  // chi accorre: secondi prima che la notizia dell’assedio arrivi a chi difende; quanto un assedio già aperto attira le altre compagnie di chi attacca
  soccorso: { avviso: 60, richiamo: 3 },
  // una reliquia rubata si posa solo se la propria dello stesso tipo è al suo altare (0 per tornare a prima)
  reliquiaPropria: 1,
  // secondi di pace prima che il presidio rimetta in piedi le porte
  riparo: 45,
};

// ---------- come ragionano i bot ----------
export const BOT = {
  // quando un soldato spende la Purga: sonno ancora lungo almeno così per guaritori e controllori, almeno così per gli altri, e solo se nessuno può svegliarli, stordimento lungo almeno così con due nemici addosso e meno di questa salute
  purga: { sonno: 11, lungo: 20, stord: 1.6, salute: .65 },
  // bersaglio comune: quanto vale ogni ruolo, quanto vale averlo già a portata (per ciascuno dei nostri, fino a tre), quanto pesa ogni metro da chi deve raggiungerlo, quanto rende chi è lontano dai suoi (per metro, con un tetto), quanto pesa ogni metro oltre la portata dei nostri tiratori e maghi, quanti secondi un soldato finisce il suo prima di seguire la chiamata, fin dove la segue, se gli assaltatori vanno insieme (1) ogni quanto possono cambiare e ogni quanto il gruppo ripensa la chiamata, quanto conta la chiamata per chi arriva di nascosto
  bersaglio: { valore: { heal: 24, ctrl: 20, caster: 22, stealth: 12, melee: 8, tank: 0 }, vicino: 2, metro: 1, fuoriPosto: .7, tettoFuori: 10, tiro: 26, oltreTiro: 1.3, finisci: 6, segue: 18, treno: 1, cambio: 9, tiene: 11, furtivo: 12 },
  // svegliare i compagni: secondi per accorgersene, quanto conta ogni ruolo, quanto conta chi gioca
  sveglia: { pronto: 4.4, base: 3.1, ruolo: { heal: 1.4, ctrl: .9, caster: .7, melee: .5, stealth: .4, tank: .2 }, giocatore: 1.2 },
  // il gruppo: secondi di attesa del primo sonno; ritirata combattuta (metri, durata, pausa prima di rifarla, rapporto di forze sotto cui scatta, salute media sotto cui scatta se due dei deboli hanno la mischia addosso); rapporto sopra cui si incalza; raggio oltre cui non si insegue lontano dai propri guaritori
  gruppo: { attesa: 4, passo: 17, durata: 5.5, pausa: 32, sotto: .8, salute: .56, sopra: 1.35, raggio: 26 },
  // fuga delle compagnie nemiche: rapporto di forze sotto cui scatta (cambia da compagnia a compagnia: base più fino a quattro passi), secondi di corsa, pausa prima di poterlo rifare
  fuga: { base: .42, passo: .05, durata: 13, pausa: 45 },
  // chi è ferito e ha un nemico addosso si sgancia dietro i guaritori: salute, secondi, pausa
  sgancio: { salute: .3, durata: 2.4, pausa: 20 },
  // passi: secondi prima che chi combatte in mischia o da lontano si rimetta in moto per un bersaglio uscito di poco dalla portata, e pausa fra un giro e l’altro attorno al nemico (minima, in più a caso)
  passi: { mischia: 3.5, lontano: .9, giro: [6, 5] },
  // quanto attirano gli stili rispetto al colpo che riesce sempre
  stili: { catena: 1.5, risposta: 1.35, posizione: 1.12, base: .4 },
  // sotto questa quota di fiato si risparmia per catene, risposte e colpo finale (bersaglio sotto la seconda quota di salute)
  fiato: { risparmia: .6, finisci: .3 },
  // chi disturba i maghi nemici: quota dei lanci che nota in tempo, ogni quanto si riassegnano i compiti, quanti nemici tiene d’occhio chi tira da lontano, e quanto risparmia le istantanee che tornano entro questi secondi per averle pronte al momento giusto
  disturbo: { prontezza: .85, ogni: 1.5, ciascuno: 2, riserva: 14, tiene: .6 },
  // secondi fra una fuga e l'altra per chi lancia e ha un nemico addosso: di norma, e se gli hanno appena spezzato un incantesimo
  scarto: { norma: 13, spezzato: 10 },
};
