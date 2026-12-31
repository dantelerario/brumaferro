# Banco di prova

Apre il gioco in un browser senza scheda grafica, lo fa avanzare a comando, lo fotografa e lo misura. Serve Node con Playwright, e Python per i movimenti.

```sh
cd tools/banco
./prepara.sh                                 # una volta sola: three.js e i caratteri. Con "movimenti" scarica anche i BVH
./serv.sh accendi gioco ../.. 8100           # apre il gioco; i comandi passano dalla porta 8101
./e.sh avvio                                 # attende il titolo, ferma il ciclo, carica gli aiuti
./e.sh eval "await T.nuovo('dun','quercia','gaelt',0,40,true)"
./misure.sh misure luce piedi transizioni gesti battaglia coperto difficolta
./e.sh shot schermo.jpg                      # la schermata con l'interfaccia
./e.sh errs                                  # errori della pagina
./serv.sh spegni gioco
```

Per i fogli dei personaggi c'è uno studio leggero, senza mondo attorno: `./serv.sh accendi studio ../.. 8400 __studio.html`, poi `./st.sh volti volti.jpg` (oppure `rassegna`, `movimenti`).

| File | Cosa fa |
| --- | --- |
| `luce.js` | luminosità dei personaggi contro lo sfondo, a quattro ore del giorno |
| `piedi.js`, `transizioni.js` | scivolamento dei piedi in marcia, in partenza, in arresto e nei giri |
| `gesti.js` | quante abilità usano ciascun gesto |
| `battaglia.js`, `triangoli.js` | mischia di circa 50 combattenti: come si muovono i bot, quanto costa un fotogramma |
| `coperto.js` | quanto del giocatore resta nascosto dai compagni |
| `difficolta.js` | scontri da soli contro 1, 2 e 3 mostri di pari livello |
| `scontri.js`, `dps.js` | 8 contro 8 fra i regni: `./e.sh eval "SC={liv:[30,48],giri:16}"`, poi `./e.sh evalf scontri.js`, da ripetere: gli esiti si sommano in `ESITI`. Uno scontro costa circa un secondo; sotto i 300 scontri per regno il margine supera i 5 punti. `dps.js`: danno e cure al minuto per ruolo |
| `signore.js` | un gruppo da 8 contro quattro signori dei sotterranei: esito, durata, caduti. Va provato quando si tocca `js/ai.js` |
| `veste.js` | quanta gamba buca la stoffa delle vesti lunghe, in sette andature: fotografa la stessa posa con e senza gambe, dall'alto. Deve restare vicino a zero. Una classe per volta, `window.VESTI=[['vate','gaelt',0]]`: sono 420 immagini |
| `regole.js` | una prova per ogni regola di guerra (controllo, interruzioni, fiato, gruppo, regni, assedi, reliquie) |
| `ritmo.js` | 8 contro 8 fra bot con i numeri usati nel confronto di `docs/CONFRONTO.md`: primo caduto, sonni, lanci interrotti, fuoco comune, fiato. `window.RI = { liv: [30, 50], giri: 10 }` |
| `novizio.js` | i primi minuti di un personaggio nuovo, giocati da solo: `window.DUR = 600`, dopo `T.nuovo(..., 1, false)`. Livello raggiunto, cadute, tempo in lotta e in cammino. Non usa pozioni: muore più di una persona |
| `assedio.js` | un gruppo da 8 con ariete contro il castello nemico più vicino: portone, porta del mastio, signore, mentre il resto della guerra va avanti. `window.AS = { lv: 20, zona: 'gola' }` cambia livello e mappa. Va ripetuto: l'esito dipende da chi accorre |
| `inizio.js` | la prima lotta di ogni classe, contro uno e due lupi: vita persa e secondi |
| `correzioni.js` | una prova per ogni difetto corretto dalla 6.4 in poi: vendita, doni, alchimia, Trono Muto, titoli, trofei, comandi, mercato, livello degli oggetti, posizione in sella, mantelli dei cavalli. Va aggiunta una riga a ogni difetto nuovo |
| `viaggi.js` | viaggi a cavallo: tutte le tratte dei tre regni controllate metro per metro (ostacoli, acqua, scalini, svolte, stalliere e cavallo in ogni borgo), poi viaggi veri con la compagnia, anche fra terre diverse, discesa a metà strada, livello e monete. `window.SOLO_REGNO = 'dun'` per un regno solo, `window.SOLO_STRADE = 1` per le sole tratte |
| `scuderia.js` | il cavallo proprio: senza averlo il tasto non fa montare, si compra solo dal livello massimo e con le monete giuste, il mantello scelto resta fra le terre e nei salvataggi, un file ritoccato non porta mantelli inventati, l'anteprima disegna davvero e non tocca la luce del gioco |
| `guida.js` | la guida ai primi passi giocata da chi fa solo ciò che la scheda dice, nei tre regni, con una classe da mischia, un incantatore e una via di base; poi i casi difficili: cose fatte prima, uscita e rientro, copia da file, morte, missione abbandonata, borsa piena, niente monete, altre terre, scelta della classe, personaggi vecchi, tasti cambiati. Controlla anche che ogni scheda stia in 25 parole e non copra niente. `window.GUI = { intera: 1 }` gioca tutta la caccia, `{ solo: 'giri' }` o `{ solo: 'casi' }` ne fa una parte |
| `guida.sh`, `guida_foto.js` | fotografa ogni scheda e ogni finestra della guida: `./guida.sh cartella`. Per l'altra misura si apre un secondo gioco con `MIS=1024x768 ./serv.sh accendi piccolo ../.. 8110` e poi `CTL=8111 ./guida.sh cartella` |
| `imprese.sh` | gioca da solo le missioni senza uccisioni, dall'offerta alla ricompensa: `./imprese.sh false` da soli, `./imprese.sh true` in gruppo |
| `comandi.mjs` | prova con tastiera, clic e file veri: tasti riassegnati, copia e ripresa dei personaggi, misura dei fotogrammi, inizio della guida, cambio di lingua dal titolo, dalle opzioni e dall'indirizzo, menu del browser che non si apre sul gioco, viaggio dallo stalliere, acquisto di un cavallo. Si lancia da solo: `node comandi.mjs ../.. 8500 [cartella delle immagini]` |
| `lingua.js` | in inglese (`LINGUA=en ./serv.sh accendi inglese ../.. 8200`) apre finestre, schede, dialoghi, messaggi e testi di abilità, oggetti e creature, e segnala ogni parola che non viene dal dizionario. In tutte e due le lingue controlla che un salvataggio resti in italiano e torni uguale. `window.LG = { regni: ['dun'], creazione: 0 }` ne fa una parte; `T.testi` contiene tutto ciò che si è letto |
| `fogli.js`, `scena.js`, `colpi.js`, `vol.sh` | fogli di personaggi, scene di gioco, colpi fotogramma per fotogramma, volti |
| `v4.js`, `mani.js`, `figure.js` | volti da vicino (`window.VOLTI`), mani e prese, figure intere (`window.FIG`): si lanciano nello studio con `./st.sh` |
| `effetti.js` | urti, proiettili e mani che lanciano, visti di lato |
| `sella.js` | chi cavalca, popolo per popolo, da più lati: `./st.sh sella.js sella.jpg`. `window.SELLA = [['vincolo', 'nisse', 1]]`, `window.ANG`, `window.VEL` cambiano personaggi, lati e andatura. La misura è in `correzioni.js`: sedere sul cuoio, gambe fuori dai fianchi |
| `cavallo.js` | il cavallo da vicino: testa, petto, zampe, sella, dietro. `window.QK = 'mule'` per il mulo, `window.LL` da 0 a 3 per il dettaglio |
| `muso.js` | solo la testa del cavallo, da sei lati, col dettaglio più fine: è la parte dove si vede subito se le proporzioni non tornano. `window.QK = 'mule'` per il mulo, `window.LL` per il dettaglio |
| `manti.js` | tutti i mantelli del cavallo, di lato, di tre quarti e la testa. `window.SOLO = ['grigio']` per averne alcuni, `window.LL` per il dettaglio |
| `andature.js` | cavallo fermo, al passo, al trotto e al galoppo, sei fotogrammi ciascuno. Zoccoli a terra e scivolamento si misurano in `correzioni.js` |
| `cavalli.js` | cavallo, mulo e altre bestie ai diversi livelli di dettaglio |
| `pubblica.sh` | versione nuova, controllo dei moduli, commit, prova su una copia pulita, push: `./pubblica.sh 6.1 "messaggio"` |
| `bvh2pose.py` | da un movimento catturato alle 38 grandezze di posa di `js/rig.js` |

**Aggiungere un testo.** Nel codice si scrive in italiano dentro `Tx('…')`, oppure ``Tx`…${x}…` `` se ha pezzi variabili, e la traduzione va in `js/en.js`. `node tools/lingua.mjs` dice che cosa manca, che cosa non serve più e se un testo tradotto fa da chiave di una tabella. Una parola con due sensi prende un contesto: `Tx('Bloccato', 'scudo')`. Un nome composto che finisce nei salvataggi si scrive con ``Nome`…` `` al posto di Tx. Le altre prove girano in tutte e due le lingue: per confrontare un testo si usa `Tx`.

Cinque avvertenze. Un personaggio nuovo di livello 1 trova la finestra della guida dopo un paio di secondi: chi chiude le finestre con `G.ui.closeAll()` risponde «Faccio da solo» e la guida tace. Chi chiama `G.sim` da sé deve chiamare anche `G.fx.update(dt, G.cam)`: frecce e incantesimi colpiscono quando arrivano, e senza non arrivano mai. Fino alla 6.3.3 `scontri.js` lo dimenticava e l'equilibrio era tarato su questo errore. `T.game()` azzera `G.lodT`: senza, i triangoli si contano con i livelli di dettaglio vecchi. Gli effetti vanno avanzati a ogni passo, e lo fa `T.run`: altrimenti si accumulano e le immagini mentono. Un personaggio appena creato appare quando la sua forma è scolpita: prima di fotografarlo dare qualche secondo con `T.wait`.
