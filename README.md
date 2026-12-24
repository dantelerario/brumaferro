# Brumaferro

Gioco di ruolo 3D dark fantasy regno contro regno (RvR), per un solo giocatore, nel browser. Tre regni, una frontiera, castelli da assediare con un gruppo di bot contro gruppi di bot.

**Gioca:** https://dantelerario.github.io/brumaferro/

Serve un computer con tastiera, mouse e accelerazione grafica attiva. Dopo un aggiornamento ricarica con Ctrl+F5.

## Contenuto

**Mondo.** Tre regni con la loro mappa (Dúnmorra, Wealdmere, Skarnheim), un sotterraneo per regno, due terre di guerra (Gola dei Corvi con un castello, Terre Livide con sette) e Nerofondo, il sotterraneo conteso che si apre al regno con più castelli.

**Un mondo che si muove.** Giorno e notte in 48 minuti, con pioggia, temporali, nebbia, neve e bufere diverse per terra. 34 luoghi da scoprire, ognuno con la sua storia. Greggi, cervi, lepri, volpi, cani, corvi, gabbiani, lucciole. Gli abitanti lavorano, si ritrovano al fuoco la sera e la notte vanno a dormire; raccontano, danno notizie della guerra vera, chiedono favori.

**Personaggio.** 9 razze, 18 classi, 14 abilità per classe, livello massimo 50. L'equipaggiamento indossato si vede addosso e la stoffa si può tingere. Otto attributi con punti da distribuire, tre rami di specializzazione per classe, gradi e abilità di regno pagate con la gloria.

**Combattimento.** Stili con posizione, catene e risposte a parata, blocco e schivata; tipi di danno contro tipi di armatura; interruzioni, resistenze e immunità ai controlli; fiato per scatto e stili; guardia, famigli, nuoto e scalata delle mura.

**Guerra.** Portoni, ariete, balista e catapulta, olio bollente, arcieri sulle mura, signori dei castelli, sei reliquie da rubare e difendere, castelli da rivendicare e potenziare con la gilda.

**Il resto.** Artigianato, pozioni, incisioni, riparazioni, incarichi del banditore, 18 missioni per regno, cavalli a noleggio, pietre di legame, lapidi, forziere, stemma di gilda, duelli di allenamento.

**Bot.** Fino a sette compagni con formazioni, ruoli e memoria comune del combattimento. Le compagnie nemiche scelgono da sole se razziare, assediare, difendere o rubare una reliquia.

**Musica.** Quindici brani originali: celtici per Dúnmorra, anglosassoni per Wealdmere, nordici per Skarnheim, più frontiera, assedio, sotterranei, vittoria e caduta. La musica segue luogo e battaglia. Grilli, pioggia, acqua, vocio, campane e chi suona accanto al fuoco cambiano con il posto e con l'ora.

## Comandi

| Tasto | Azione |
| --- | --- |
| W A S D, Spazio | Muoviti, salta |
| C, P | Scatto, corsa automatica |
| Mouse trascinato, rotella | Visuale, distanza |
| Tab, clic | Prossimo nemico, seleziona |
| 1 … 0 | Prima barra |
| Maiusc + 1 … 0 | Seconda barra |
| R, Y, U | Attacco automatico, segui, girati verso il bersaglio |
| F | Parla, usa, prega, sali a una macchina, scala un muro |
| Z, X | Cavallo, siediti |
| V, B, N, J, T | Gruppo: attaccate, seguitemi, fermi, ripiegate; assisti |
| I, O, K, L, M, G | Borsa, personaggio, abilità, missioni, mappa, gruppo |
| Invio | Parla; `/aiuto` elenca i comandi scritti |
| H, Esc | Tutti i comandi, opzioni |

## Avvio in locale

Non c'è nessuna compilazione. I moduli JavaScript richiedono un server web:

```sh
python3 -m http.server 8000
```

Poi apri http://localhost:8000. Three.js viene caricato da jsDelivr, quindi serve la rete.

## Struttura

- `index.html`: contiene `V`, la versione dei file. Va cambiata a ogni pubblicazione, così il browser non mescola moduli vecchi e nuovi
- `js/zones.js`, `js/dungeon.js`: mappe e sotterranei
- `js/data.js`, `js/rules.js`: classi, abilità, oggetti, mostri, missioni; attributi, specializzazioni, regole
- `js/char.js`, `js/beast.js`, `js/arms.js`: modelli, scolpiti da `js/sdf.js` e animati da `js/rig.js`
- `js/world.js`, `js/build.js`, `js/terrain.js`, `js/flora.js`: mondo, case e castelli
- `js/day.js`, `js/env.js`: ore, meteo, luce. `js/places.js`: luoghi da scoprire. `js/life.js`, `js/voices.js`: animali, abitanti, dialoghi
- `js/sim.js`: combattimento. `js/ai.js`: bot. `js/war.js`, `js/siege.js`: guerra, macchine, reliquie
- `js/game.js`, `js/feats.js`: partita, salvataggi e sistemi di gioco. `js/ui.js`, `js/panels.js`: interfaccia
- `js/audio.js`, `audio/`: effetti, ambiente e colonna sonora
- `tools/`: script Python che generano le texture in `tex/`
- `tools/musica/`: spartiti e sintetizzatore della colonna sonora (Python e C)

I personaggi sono salvati nel browser (`localStorage`). I salvataggi della prima versione vengono convertiti da soli.
