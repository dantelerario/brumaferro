# Brumaferro a confronto con il RvR classico di Dark Age of Camelot

Prima stesura 27 dicembre 2026, sulla versione 6.4.1. Le misure prima e dopo gli interventi sono in fondo.

## Versione di riferimento: 1.65, 8 ottobre 2003

È l'ultima versione stabile del RvR classico. Comprende il gioco base, Shrouded Isles, le case e le abilità di regno originali (arrivate con la 1.50). Viene prima di Trials of Atlantis, che cambia tutto con artefatti e livelli maestro, e di New Frontiers (1.70, 22 giugno 2004), che rifà frontiere, castelli e abilità di regno. È anche la versione che i server amatoriali classici hanno scelto di ricostruire: per questo le sue regole sono le meglio documentate.

## Affidabilità e fonti

- **A**: confermato da più fonti indipendenti
- **B**: fonte singola
- **C**: stima mia
- **≠**: le fonti si contraddicono, spiegato in nota

| Sigla | Fonte |
| --- | --- |
| PN150, PN152, PN162, PN165, PN1108 | Note di versione ufficiali: [1.50](https://camelotherald.fandom.com/wiki/Patch_Notes:_Version_1.50), [1.52](https://camelotherald.fandom.com/wiki/Patch_Notes:_Version_1.52), [1.62](https://camelotherald.fandom.com/wiki/Patch_Notes:_Version_1.62) (letta solo in estratto), [1.65](https://camelotherald.fandom.com/wiki/Patch_Notes:_Version_1.65), [1.108](https://camelotherald.fandom.com/wiki/Patch_Notes:_Version_1.108) |
| WIKI | Camelot Herald wiki: [reliquie](https://camelotherald.fandom.com/wiki/Relics), [abilità di regno](https://camelotherald.fandom.com/wiki/Realm_Abilities_(List)), [Bard](https://camelotherald.fandom.com/wiki/Bard) |
| HER | [Risposte ufficiali](https://www.darkageofcamelot.com/page/21/?mobile-app=true&page=58&theme=dark%2F1000) sulla coda degli stili |
| DOL | Codice dell'emulatore [Dawn of Light](https://github.com/Dawn-of-Light/DOLSharp): ricostruzione amatoriale, non codice originale |
| ODC | [OfflineDAoC](https://github.com/FelixGagnonB/OfflineDAoC): abilità di regno classiche e analisi di 150 scontri 8 contro 8 fra bot con le regole 1.65, livello 50. Sono bot, non persone |
| CONF | [Calcolatore delle abilità di regno](https://secure.ping.de/~sven/daoc/configurator.html) dell'epoca |
| UTH | Forum Uthgard: [abilità originali](https://www.uthgard.net/forum/viewtopic.php?t=20197), [reliquie](https://www.uthgard.net/forum/viewtopic.php?f=32&t=37103) (lette solo in estratto) |
| SANYA | [Domande e risposte ufficiali](https://wow.allakhazam.com/story.html?story=442) su stordimento e sonno (lette solo in estratto) |
| GUIDE | [Guida Hero](https://camelot.allakhazam.com/Hero_Guide.html), [guida Prima 2002](https://ia803102.us.archive.org/20/items/Dark_Age_of_Camelot_Revised_and_Expanded_Prima_Official_eGuide/Dark_Age_of_Camelot_Revised_and_Expanded_Prima_Official_eGuide.pdf), [guida Prima 2004](https://ia600104.us.archive.org/21/items/Tekken3PrimasOfficialStrategyGuide1998/DarkAgeOfCamelot-NewFrontiersprimaOfficialGameGuide-2004.pdf), [guida Infiltrator](http://smallo.ruhr.de/Inf.html), [guida Warrior](https://blackthorn-daoc.com/wiki/warrior-guide), [guida Skald](https://blackthorn-daoc.com/wiki/skald-guide) |
| VET | Veterani: [MMORPG.com 2010](https://forums.mmorpg.com/discussion/278084/dark-age-of-camelot-what-if-dark-age-of-camelot-2/p7), [MMORPG.com 2012](https://forums.mmorpg.com/discussion/337097/dark-age-of-camelot-the-10-year-interview), [Let's Talk RvR](https://forums.mmorpg.com/discussion/375861/lets-talk-rvr-daoc-veterans-welcome), [Quarter To Three 2004](https://forum.quartertothree.com/t/dark-age-of-camelot-redux/8597) |

Le nostre misure vengono da `tools/banco/ritmo.js`: 120 scontri 8 contro 8 fra bot, livelli 30 e 50, in campo aperto.

## Tabella

Impatto sul divertimento e costo vanno da 1 a 5. Lo stato è quello della 6.4.1, prima degli interventi.

### Controllo e immunità

| Meccanica | Originale | Nostro gioco (file: valore) | Stato | Impatto | Costo |
| --- | --- | --- | --- | --- | --- |
| Sonno | Si rompe con qualsiasi danno (A: SANYA, DOL). Chi non viene svegliato dorme in media 20-26 s, chi viene curato 6 (B: ODC) | `js/data.js`: 10 s singolo, 6-7 ad area. Misurato: 3 s effettivi in media | diverso | 5 | 3 |
| Immunità dopo sonno, stordimento a distanza, blocco | 60 s per tipo, dalla fine dell'effetto (A: DOL, PN162) ≠1 | `js/sim.js`, `ctrl`: durata + 18 s, e solo dalla terza volta; stordimento e sonno in comune | diverso | 5 | 2 |
| Immunità dopo stordimento da stile | 5 volte la durata (B: DOL, che cita il Camelot Herald) | Come sopra | diverso | 4 | 1 |
| Stordimento di scudo | 9 s (A: GUIDE Warrior; SANYA dà 3-10 s per gli stordimenti in genere) | `js/data.js`: 1,8-2 s. Misurato: 25 per scontro, media 1,3 s | diverso | 4 | 1 |
| Sonno ad area | 100% al centro, 50% al bordo (A: PN152, DOL) | Uguale ovunque | assente | 2 | 1 |
| Blocco (root) | Si rompe al primo colpo (B: DOL) | `js/sim.js`: 30% a colpo, 3-5 s | diverso | 3 | 1 |
| Svegliare i compagni | Sei classi con cura del sonno (A: PN152), 3 s di lancio (B: ODC) | I bot usano solo la cura di gruppo: quella singola guarda la salute, mai il sonno (`js/ai.js`, `choose`) | assente nei bot | 5 | 2 |
| Sapere chi è immune | Messaggio di immunità (B: DOL) | Scritta «Immune» solo dopo aver sprecato il colpo | diverso | 4 | 2 |

*Effetto sul giocatore.* Il primo sonno era un'arma da usare una volta sola: chi apre bene decide lo scontro, chi spreca regala un minuto di immunità. Per chi lo subiva, la scelta era se spendere subito la Purga o fidarsi di un compagno. Da noi dura così poco che nessuna delle due scelte esiste.

≠1 SANYA descrive un sistema più vecchio, a durate dimezzate, azzerato dopo 60 s senza colpi. Vale per i primi mesi; l'immunità piena è quella della 1.65.

### Interruzione degli incantesimi

| Meccanica | Originale | Nostro gioco | Stato | Impatto | Costo |
| --- | --- | --- | --- | --- | --- |
| Un colpo di un giocatore | 99% (B: DOL). La regola in sé è confermata dai veterani (A: VET, DOL) | `js/sim.js`, `damage`: 40% da vicino, 15% da lontano. Misurato: 12% dei lanci interrotti | diverso | 5 | 2 |
| Un colpo di un mostro | 65%, ±10% per grado di differenza (B: DOL) | Come sopra | diverso | 2 | 1 |
| Attesa dopo l'interruzione | 2 s; chi resta sotto attacco non può iniziare per 4,5 s (B: DOL) | 0,5 s | diverso | 4 | 1 |
| Fine del lancio | L'ultima fase, fino a 1,5 s, è al sicuro (B: DOL) | Assente | assente | 3 | 1 |
| Lancio istantaneo d'emergenza | Ogni 30 s, costo doppio, non interrompibile (A: WIKI, DOL) | `js/rules.js`, `QC`: ogni 30 s, gratis, solo incantatori | fedele | 3 | 1 |
| Mente ferma | 14 punti, 30 min, 15 s al 100% (A: UTH, ODC) | `js/rules.js`: 6 punti, 4 min, 15 s | diverso per scelta | 2 | 1 |
| Chi si muove smette di lanciare | Sì (A) | Sì (`js/game.js`) | fedele | | |

*Effetto sul giocatore.* Un mago libero era l'arma più forte del campo, un mago con un nemico addosso non faceva nulla. Da qui nascevano la posizione, la scorta ai maghi e il mestiere di chi disturba.

### Stili di combattimento

| Meccanica | Originale | Nostro gioco | Stato | Impatto | Costo |
| --- | --- | --- | --- | --- | --- |
| Apertura di posizione, catena, risposta | Sì (A: GUIDE, HER) | `js/rules.js`: `OP`, `CH`, `RE` in ogni classe da mischia | fedele | | |
| Angoli | Fronte ±45°, fianco 45-150°, spalle ±30° (B: DOL) | `js/sim.js`, `posn`: ±54°, 49-135°, ±65° | diverso per scelta | 2 | 1 |
| Costo in fiato | Proporzionale alla lentezza dell'arma (B: DOL). I colpi senza condizioni sono i più cari, le risposte le più economiche (A: GUIDE 2002, 2004, Hero) | Base 14, posizione 12, catena 14, risposta 10; recupero 10,5 al secondo anche in lotta. Misurato: riserva media 79%, mai sotto il 15% | diverso | 4 | 2 |
| Stile di riserva | Se quello scelto non riesce parte il secondo in coda (A: HER, GUIDE Infiltrator) | Il tasto dà errore e non parte niente | assente | 4 | 1 |
| Scatto | +30%, consuma 5 volte il recupero (B: DOL) | +30%, 6 al secondo | fedele | | |

*Effetto sul giocatore.* Il fiato rendeva ogni colpo una scelta: girare attorno al nemico conveniva, premere sempre lo stesso tasto lasciava a secco proprio quando serviva scappare.

### Asimmetria dei regni e ruoli

| Meccanica | Originale | Nostro gioco | Stato | Impatto | Costo |
| --- | --- | --- | --- | --- | --- |
| Il controllo cambia con il regno | Albion addormenta da più lontano, 1.875 unità contro 1.500 (B: ODC). In Midgard controlla il guaritore, con aiuti istantanei (A: ODC, GUIDE Skald). In Hibernia il bardo, che fa anche velocità e interruzioni (A: WIKI Bard, ODC) | Un controllore per regno, quasi uguale: sonno singolo 9-10 s, ad area 6-7 s, gittata 26-28 m | diverso | 4 | 3 |
| Classi per regno | Equilibrio fra regni e non fra singole classi (A) | 13, 15, 12 classi; vittorie 40%, 32%, 27% su 120 scontri | fedele | | |
| Ruoli rigidi, gruppo da 8 | Sì (A) | Sei ruoli, otto posti (`js/war.js`, `COMP`) | fedele | | |

### Assedi, fortezze, reliquie

| Meccanica | Originale | Nostro gioco | Stato | Impatto | Costo |
| --- | --- | --- | --- | --- | --- |
| Presa del castello | Portone, poi porta interna alla torre del signore (B: PN165) | `js/war.js`: un solo portone. Misurato: portone in 47 s con ariete, castello preso in 87 s senza perdite, livello 40 | diverso | 3 | 4 |
| Rivendicazione | Da un gruppo pieno di 8 (B: PN165) | Dalla gilda, dopo la conquista | diverso per scelta | 1 | 2 |
| Reliquie | +10% di danno ciascuna (A: WIKI, DOL) | `js/siege.js`, `bonus`: +6% per ogni reliquia oltre la propria, −6% se la si perde | diverso per scelta | 2 | 1 |
| Rubare una reliquia | Serve ancora la propria dello stesso tipo (A: WIKI, DOL) | Serve un castello di quel regno | diverso | 2 | 1 |
| Guardie delle reliquie | Legate ai castelli: chi li perde si scopre (A: PN165) | 3 + 3 per castello tenuto | fedele | | |
| Chi porta la reliquia | A passo normale, senza canti di velocità (B: DOL) | ×0,85, niente cavallo né furtività | diverso per scelta | 1 | 1 |

### Ranghi e abilità di regno

| Meccanica | Originale | Nostro gioco | Stato | Impatto | Costo |
| --- | --- | --- | --- | --- | --- |
| Un punto per livello di regno, circa 100 | (A: PN150, ODC) | `js/rules.js`, `raPts`: uguale, più uno ogni 2,5 livelli | fedele | | |
| Punti per salire | 7.125 per 2L0, 513.500 per 5L0 (A: DOL, CONF) | `rlNeed`: 280 e 3.400, con 14 a uccisione | diverso per scelta | 2 | 1 |
| Costi delle passive | 1, 3, 6, 10, 14 (A: CONF, ODC); Determinazione 1, 2, 3, 6, 10 (A: UTH, ODC) | 1, 2, 3, 5, 7 | diverso per scelta | 2 | 1 |
| Purga | 10 punti, 30 min; le immunità restano (A: ODC, PN1108) ≠2 | 5 punti, 2,5 min; dà 6 s di immunità | diverso | 4 | 1 |

≠2 Per la ricarica le fonti danno 30 minuti (server classici) o 15 con cinque secondi di attesa (pagine ufficiali più recenti). La differenza è di versione.

### Ritmo degli scontri e tempo per uccidere

| Misura | Originale (B: ODC) | Nostro gioco, 6.4.1 | Stato |
| --- | --- | --- | --- |
| Durata di uno scontro 8 contro 8 | 110-144 s, avvicinamento compreso | 99 s | fedele |
| Primo caduto | 36 s, con 4 nemici addosso | 22 s | diverso |
| Chi perde il primo uomo perde | 93% | 74% | diverso |
| Secondi di sonno subiti, per scontro | 33-206 | 54 su 18 sonni | diverso |
| Guaritori liberi di curare | 31-75% del tempo | 91% | diverso |
| Colpi sul bersaglio chiamato | 45-79% | 56% | fedele |
| Tempo per uccidere, dalla piena salute | Nessuna fonte. Stima 15-30 s (C) | 18 s | n.d. |

Il ritmo generale è già giusto. Quello che manca è ciò che lo decide: chi dorme, chi viene svegliato, chi riesce a lanciare.

### Bot

| Comportamento | Nel riferimento | Nella 6.4.1 | Stato | Impatto | Costo |
| --- | --- | --- | --- | --- | --- |
| Assist | Un bersaglio comune, facile da raggiungere e fuori posizione | `elect` sceglie per ruolo e salute; il tasto T prende il bersaglio del primo compagno, non quello chiamato | diverso | 4 | 2 |
| Cure | Anche svegliare: è ciò che separa chi vince da chi perde (ODC) | Salute sì, sonno no | diverso | 5 | 2 |
| Controllo | Prima il sonno, poi l'urto; non si colpisce chi dorme | Il controllore sceglie bene, ma la mischia parte subito e i colpi automatici svegliano | diverso | 4 | 2 |
| Disturbo dei maghi | Un compito assegnato a qualcuno | Solo con le abilità che interrompono | assente | 4 | 2 |
| Ritirata | Il gruppo indietreggia insieme, combattendo, poi torna | Solo fuga totale delle compagnie nemiche sotto 0,34-0,54 di rapporto di forze. Gli alleati mai | assente | 5 | 4 |

## Che cosa facciamo già meglio

- **Si gioca subito.** Un veterano racconta serate con due ore su tre passate a cercare lo scontro (VET). Da noi c'è sempre una compagnia in marcia
- **La crescita è umana.** Dal 35 al 50 si parlava di cento ore ripetitive (VET). Da noi si arriva al sesto livello in dieci minuti, e le missioni non sono solo uccisioni
- **Si legge meglio**: barre di lancio dei nemici, stili pronti che brillano, cerchi a terra, mosse pesanti annunciate
- **Nessun personaggio d'appoggio.** I potenziamenti li danno i compagni, non un secondo abbonamento parcheggiato

## Che cosa era invecchiato male e non va copiato

- **Il controllo che toglie il gioco di mano.** È la critica più ricorrente: scontri finiti senza aver dato un colpo (VET). Teniamo il peso del sonno fra le compagnie, ma chi gioca dorme meno, vede quanto manca e ha sempre qualcosa da premere
- **Maghi del tutto inermi** quando arriva la mischia (VET). Teniamo l'interruzione e una fine di lancio al sicuro
- **Ricariche da mezz'ora** e gradi da centinaia di migliaia di punti: tempi da gioco in abbonamento
- **Tempi morti**: raduni, marce, attese

## I cinque interventi

Scelti per rapporto fra impatto e costo. Ordine di lavorazione: ognuno si appoggia al precedente.

### 1. Il sonno decide lo scontro, l'immunità lo limita (impatto 5, costo 3)

- **Per chi gioca**: aprire con un sonno vale davvero. Dopo, quel nemico è immune a lungo, e si vede sul ritratto. Se tocca a te, una barra dice quanto manca e che cosa puoi premere
- **File**: `js/bilancio.js` (nuovo, solo valori), `js/sim.js`, `js/ai.js`, `js/ui.js`, `js/audio.js`, `css/ui.css`
- **Rischi**: frustrazione se si dorme troppo; missioni di gruppo più facili se i mostri restano addormentati
- **Verifica**: secondi di sonno per scontro da 54 a oltre 80; durata effettiva da 3 a oltre 6 s; nessun sonno sul giocatore oltre la metà di quello dei bot

### 2. Un colpo spezza l'incantesimo (impatto 5, costo 2)

- **Per chi gioca**: colpire un mago nel momento giusto conta quanto il danno. Chi lancia deve scegliere il posto e chiedere scorta
- **File**: `js/bilancio.js`, `js/sim.js`, `js/ai.js`, `js/ui.js`
- **Rischi**: maghi e guaritori troppo deboli; crescita in solitaria più dura
- **Verifica**: lanci interrotti dal 12% al 25-40%; contro i mostri nulla cambia (`difficolta.js`)

### 3. Il fiato è una risorsa, lo stile di riserva parte sempre (impatto 4, costo 2)

- **Per chi gioca**: premere sempre lo stesso tasto svuota; girare attorno al nemico e rispondere alle parate dura. Un tasto premuto fuori posizione non va più a vuoto
- **File**: `js/bilancio.js`, `js/rules.js`, `js/data.js`, `js/sim.js`, `js/game.js`, `js/ai.js`, `js/ui.js`
- **Rischi**: mischia troppo debole, primi livelli più lenti
- **Verifica**: riserva media in lotta dal 79% al 45-65%; colpi base dei bot sotto il 30%

### 4. Compagnie che ragionano come un gruppo (impatto 5, costo 4)

- **Per chi gioca**: i compagni ti svegliano, colpiscono chi hai chiamato, indietreggiano insieme quando va male e poi tornano. I nemici fanno lo stesso
- **File**: `js/bilancio.js`, `js/ai.js`, `js/game.js`, `js/ui.js`
- **Rischi**: scontri che non finiscono, compagnie che oscillano fra avanti e indietro
- **Verifica**: colpi sul bersaglio chiamato oltre il 65%; sonni curati oltre il 25%; ritirate con ritorno misurate; meno del 5% di scontri senza esito

### 5. Tre regni, tre modi di fare la guerra (impatto 4, costo 3)

- **Per chi gioca**: scegliere il regno cambia come si apre uno scontro
- **File**: `js/bilancio.js`, `js/data.js`, `js/sim.js`, `js/ai.js`, `js/ui.js`
- **Rischi**: un regno che vince sempre
- **Verifica**: ogni regno fra il 43% e il 57% delle vittorie su almeno 300 scontri

Restano fuori, in ordine: porta interna dei castelli, reliquia propria come condizione per rubarne un'altra, costi crescenti delle abilità di regno.
