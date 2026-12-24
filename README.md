# Brumaferro

Gioco RvR 3D dark fantasy per un solo giocatore, nel browser. Tre regni, una frontiera, castelli da assediare contro gruppi di bot.

**Gioca:** https://dantelerario.github.io/brumaferro/

Serve un computer con tastiera, mouse e accelerazione grafica attiva.

## Contenuto

- Tre regni con la loro mappa: Dúnmorra, Wealdmere, Skarnheim
- Due mappe RvR: Gola dei Corvi (un castello) e Terre Livide (sette castelli)
- 9 razze, 18 classi, 8 abilità per classe, livello massimo 25
- Compagni reclutabili fino a un gruppo da 8

## Comandi

| Tasto | Azione |
| --- | --- |
| W A S D | Muoviti |
| Mouse trascinato | Ruota la visuale |
| Tab | Prossimo nemico |
| 1 … 8 | Abilità |
| 9, 0 | Pozioni |
| F | Parla, usa |
| Z | Cavallo |
| V, B, N, J | Gruppo: attaccate, seguitemi, tenete la posizione, ripiegate |
| H | Tutti i comandi |

## Avvio in locale

Non c'è nessuna compilazione. I moduli JavaScript richiedono un server web:

```sh
python3 -m http.server 8000
```

Poi apri http://localhost:8000. Three.js viene caricato da jsDelivr, quindi serve la rete.

## Struttura

- `js/zones.js`: mappe. `js/data.js`: classi, abilità, oggetti, mostri, missioni
- `js/char.js`, `js/beast.js`, `js/arms.js`: modelli, scolpiti da `js/sdf.js` e animati da `js/rig.js`
- `js/world.js`, `js/build.js`, `js/terrain.js`, `js/flora.js`: mondo, case e castelli
- `js/sim.js`: combattimento. `js/ai.js`: bot. `js/war.js`: guerra tra regni
- `js/game.js`: partita e salvataggi. `js/ui.js`: interfaccia
- `tools/`: script Python che generano le texture in `tex/`

I personaggi sono salvati nel browser (`localStorage`).
