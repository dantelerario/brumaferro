# Brumaferro

Gioco di ruolo 3D dark fantasy regno contro regno (RvR), per un solo giocatore, nel browser. Tre regni, una frontiera, castelli da assediare con un gruppo di bot contro gruppi di bot.

**Gioca:** https://dantelerario.github.io/brumaferro/ · **Play in English:** https://dantelerario.github.io/brumaferro/?lang=en

In italiano e in inglese: si sceglie dalla schermata iniziale o dalle opzioni, alla voce Interfaccia. Un personaggio passa da una lingua all'altra senza cambiare.

*A single-player 3D dark fantasy realm-versus-realm RPG for the browser: three realms, one frontier, and castles to besiege with a group of bots against groups of bots. Pick the language on the title screen.*

Serve un computer con tastiera, mouse e accelerazione grafica attiva. Dopo un aggiornamento ricarica con Ctrl+F5.

## Contenuto

**Mondo.** Tre regni (Dúnmorra, Wealdmere, Skarnheim), ciascuno con tre terre collegate da portali (livelli 1-20, 12-30 e 30-50), una contrada con le case e cinque sotterranei (7-18, 14-24, 20-34, 34-44, 46-50). Tre campi di battaglia per fascia di livello, tre frontiere di regno con tre castelli l'una, le Terre Livide con sette castelli e Nerofondo, il sotterraneo conteso che si apre al regno con più castelli.

**Un mondo che si muove.** Giorno e notte in 48 minuti, con pioggia, temporali, nebbia, neve e bufere diverse per terra. 74 luoghi da scoprire, ognuno con la sua storia. Greggi, cervi, lepri, volpi, cani, corvi, gabbiani, lucciole. Gli abitanti lavorano, si ritrovano al fuoco la sera e la notte vanno a dormire; raccontano, danno notizie della guerra vera, chiedono favori.

**Primi passi.** Al primo ingresso si sceglie se farsi accompagnare. La guida mostra una scheda piccola per volta e passa da sola alla successiva: muoversi, prima missione, mappa, mercanti, prima lotta, borsa, viaggio, poi le cinque persone e cose utili della capitale. Un segnale verde acqua indica dove andare, nel mondo e sulle mappe; i pulsanti che servono si illuminano. Si può saltare un passo, chiuderla e riprenderla con `/guida` o dai comandi, dove resta anche l'elenco «Che cosa puoi fare», con il livello a cui si apre ogni cosa.

**Personaggio.** 15 razze, 40 classi (difensori, assaltatori, ibridi, guaritori, incantatori, evocatori, controllori, arcieri, assassini), 14 abilità per classe, livello massimo 50. Si sceglie la classe subito, oppure si parte da una via di base e si sceglie al livello 5. Ogni classe ha una Via in cinque prove, con armatura e arma proprie. Diciassette posti per l'equipaggiamento, dodici corredi con bonus a tre, cinque e sette pezzi. L'equipaggiamento indossato si vede addosso e la stoffa si può tingere. Otto attributi con punti da distribuire, tre rami di specializzazione per classe, gradi e abilità di regno pagate con la gloria.

**Creature.** Duecento, dai lupi ai troll: goblin, giganti, scheletri, uomini albero, golem, elementali, arpie, serpenti, ragni, scorpioni, vespe, funghi, spettri e draghi.

**Missioni.** 35 per regno, più quelle di classe. Poco più di metà chiede di uccidere; le altre chiedono di raccogliere, scortare qualcuno fino a casa, difendere chi lavora mentre arrivano a ondate, prendere chi scappa, leggere le pietre antiche o decidere che cosa rispondere.

**Combattimento.** I mostri annunciano una mossa pesante con un cerchio rosso: si esce, si interrompe, si para all’ultimo istante o si regge con lo scudo. Stili con posizione, catene e risposte a parata, blocco e schivata; tipi di danno contro sei tipi di armatura; armi a una mano, a due mani, in asta, doppie e da tiro, da cambiare in combattimento; interruzioni, resistenze e immunità ai controlli; fiato per scatto e stili; guardia, famigli, nuoto e scalata delle mura.

**Guerra.** Castelli a due porte, con l'ariete da spingere fino al mastio, balista e catapulta, olio bollente, arcieri sulle mura, signori dei castelli, sei reliquie da rubare e difendere, castelli da rivendicare e potenziare con la gilda.

**Regole di guerra.** Fra soldati un sonno dura a lungo ma il primo danno sveglia, e poi si resta immuni per 45 secondi. Un colpo spezza l’incantesimo finché la sua barra non passa la tacca. In lotta il fiato torna piano: colpi di fianco, catene e risposte costano meno del colpo base. Le compagnie, tue e nemiche, scelgono un bersaglio comune, si svegliano a vicenda e indietreggiano insieme. Ogni regno ha la sua arte: Wealdmere addormenta da più lontano, Skarnheim lo fa all’istante con i guaritori, Dúnmorra stordisce con gli incantatori e marcia più veloce. I valori stanno in `js/bilancio.js`, il confronto con il RvR classico in `docs/CONFRONTO.md`.

**Grandi imprese.** Un drago per regno, da affrontare con un battaglione fino a tre compagnie; i signori dei sotterranei, che si adattano a quanti siete, chiamano rinforzi e lasciano cerchi a terra; 30 capi rari con bottino unico; spettri che escono solo di notte; sette fazioni che ricordano chi combatti; sigilli di Nerofondo da scambiare.

**Case e mercato.** Lotti da comprare, tre grandezze di casa, giardino, trofei alle pareti, conto vendita che lavora anche a gioco chiuso, classifiche dei tre regni.

**Il resto.** Artigianato, commesse, pozioni, veleni, frecce, incanti, incisioni, riparazioni, incarichi del banditore, viaggi a cavallo da un villaggio all'altro, un cavallo proprio da comprare al livello 50 fra otto mantelli, pietre di legame, lapidi, forziere, stemma di gilda, duelli di allenamento.

**Bot.** Fino a sette compagni con formazioni, ruoli e memoria comune del combattimento. Le compagnie nemiche scelgono da sole se razziare, assediare, difendere o rubare una reliquia.

**Suoni.** Ogni arma, armatura e scuola di magia ha la sua voce: un colpo sulla cotta non suona come uno sulla piastra, e chi lancia si sente cantare finché non finisce o viene interrotto.

**Musica.** Quindici brani originali: celtici per Dúnmorra, anglosassoni per Wealdmere, nordici per Skarnheim, più frontiera, assedio, sotterranei, vittoria e caduta. La musica segue luogo e battaglia. Grilli, pioggia, acqua, vocio, campane e chi suona accanto al fuoco cambiano con il posto e con l'ora.

## Comandi

Questi sono i tasti di partenza: si cambiano nelle opzioni, alla voce Tasti. Ogni azione può averne due, anche insieme a Maiusc.

| Tasto | Azione |
| --- | --- |
| W A S D, Spazio | Muoviti, salta |
| C, P | Scatto, corsa automatica |
| Mouse trascinato, rotella | Visuale, distanza |
| Tab, Maiusc + Tab, clic | Prossimo nemico, nemico precedente, seleziona |
| 1 … 0 | Prima barra |
| Virgola, punto | Cambia pagina alle barre |
| Maiusc + 1 … 0 | Seconda barra |
| R, Y, U | Attacco automatico, segui, girati verso il bersaglio |
| F | Parla, usa, raccogli, fai partire una scorta, prega, sali a una macchina, scala un muro |
| Z, X | Il tuo cavallo (si compra dagli stallieri, dal livello 50), siediti |
| V, B, N, J, T | Gruppo: attaccate, seguitemi, fermi, ripiegate; assisti |
| I, O, K, L, M, G | Borsa, personaggio, abilità, missioni, mappa, gruppo |
| Invio | Parla; `/aiuto` e `/comandi` elencano i comandi scritti, `/guida` riapre la guida. Valgono sempre anche i nomi inglesi (`/help`, `/time`, `/follow`…) |
| H, Esc | Tutti i comandi e la guida, opzioni |

## Avvio in locale

Non c'è nessuna compilazione. I moduli JavaScript richiedono un server web:

```sh
python3 -m http.server 8000
```

Poi apri http://localhost:8000. Three.js viene caricato da jsDelivr, quindi serve la rete.

## Struttura

- `index.html`: contiene `V`, la versione dei file. Va cambiata a ogni pubblicazione, così il browser non mescola moduli vecchi e nuovi
- `js/zones.js`, `js/dungeon.js`: mappe e sotterranei
- `js/terre.js`: campi di battaglia, sotterranei bassi, contrade. `js/home.js`: case, interni, mercato
- `js/mondi.js`, `js/siti2.js`, `js/storie.js`: terre, frontiere, sotterranei, luoghi e missioni aggiunti con la 5.0. `js/classi3.js`, `js/bestie2.js`: classi, razze e creature della 5.0. `js/arsenale.js`: armi, armature, materiali e corredi. `js/corpi.js`, `js/mostri.js`: corpi e modelli dei mostri. `js/signori.js`: i signori dei sotterranei
- `js/missioni.js`, `js/incarichi.js`: i dati e la vita delle missioni senza uccisioni (recuperi, scorte, difese, inseguimenti, scelte)
- `js/data.js`, `js/rules.js`: classi, abilità, oggetti, mostri, missioni; attributi, specializzazioni, regole. `js/classi.js`, `js/bestie.js`, `js/merci.js`, `js/via.js`: classi, creature, merci e missioni di classe aggiunte con la 4.0
- `js/char.js`, `js/beast.js`, `js/drago.js`, `js/arms.js`: modelli, scolpiti da `js/sdf.js` e animati da `js/rig.js`
- `js/volto.js`, `js/capelli.js`, `js/forme.js`: volti dipinti nei vertici, capelli e barbe a ciocche, mani, piedi, armature e vesti. `js/testa.js`, `js/mano.js`: la testa e la mano anatomiche su cui lavorano, generate da `tools/volti/`. `js/algebra.js`: matrici e cinematica inversa
- `js/marcia.js`, `js/gesti.js`: cammino, trotto e corsa catturati dal vero; gesti di magia, posture di riposo e piccoli gesti d’attesa
- `js/world.js`, `js/build.js`, `js/terrain.js`, `js/flora.js`: mondo, case e castelli
- `js/day.js`, `js/env.js`, `js/luce.js`: ore, meteo, luce, luce dei sotterranei. `js/places.js`: luoghi da scoprire. `js/life.js`, `js/voices.js`: animali, abitanti, dialoghi
- `js/sim.js`: combattimento. `js/ai.js`: bot. `js/war.js`, `js/siege.js`: guerra, macchine, reliquie
- `js/game.js`, `js/feats.js`, `js/classic.js`, `js/raid.js`, `js/cronaca.js`: partita, salvataggi e sistemi di gioco. `js/ui.js`, `js/panels.js`, `js/panels2.js`: interfaccia
- `js/tasti.js`: azioni, tasti di partenza e riassegnati, loro nomi. `js/custodia.js`: copia e ripresa dei personaggi da un file. `js/misura.js`: fotogrammi al secondo
- `js/guida.js`: la guida ai primi passi (schede, segnale, pulsanti illuminati) e l'elenco «Che cosa puoi fare». I livelli a cui si apre ogni cosa stanno in `SOGLIE`, in `js/bilancio.js`
- `js/lingua.js`: italiano e inglese. I testi restano in italiano nel codice, dentro `Tx`, e `js/en.js` li traduce; i salvataggi restano sempre in italiano, così valgono in tutte e due le lingue
- `js/fx.js`: urti, proiettili, scie e cerchi magici
- `js/audio.js`, `audio/`: effetti, ambiente e colonna sonora
- `tools/controlla.py`: verifica che ogni modulo sia nell'elenco di `index.html` e davvero collegato al gioco. Da lanciare prima di pubblicare
- `tools/lingua.mjs`: verifica che ogni testo abbia la sua traduzione e che nessuna sia di troppo
- `tools/`: script Python che generano le texture in `tex/`
- `tools/banco/`: banco di prova. Apre il gioco senza scheda grafica, lo fotografa e lo misura; si parte da `LEGGIMI.md`
- `tools/movimenti/`: dai file BVH ai cicli di marcia di `js/marcia.js`
- `tools/musica/`: spartiti e sintetizzatore della colonna sonora, effetti (Python e C). `battaglia.py` fa armi, armature e magie
- `tools/volti/`: dal corpo di base di MakeHuman a `js/testa.js` e `js/mano.js`

I personaggi sono salvati nel browser (`localStorage`): cancellando i dati del sito si perdono. Nelle opzioni, alla voce Salvataggi, si esportano in un file; dalla schermata iniziale si riprendono, anche su un altro computer. I salvataggi delle versioni precedenti vengono convertiti da soli.

Nelle opzioni, alla voce Grafica, si accende il contatore dei fotogrammi al secondo e si copia la misura dell’ultimo minuto di gioco.

## Ringraziamenti

Cammino, trotto e corsa vengono dalla banca di movimenti della Carnegie Mellon University: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

Testa e mani partono dal corpo di base di [MakeHuman](https://github.com/makehumancommunity/makehuman), di pubblico dominio (CC0 1.0), rimodellato e dipinto per il gioco.
