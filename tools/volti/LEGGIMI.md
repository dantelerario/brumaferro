# Teste e mani

Da qui escono `js/testa.js` e `js/mano.js`: la testa e la mano anatomiche che `js/volto.js` e `js/forme.js` deformano, dipingono e montano sui personaggi.

La forma di partenza è il corpo di base di [MakeHuman](https://github.com/makehumancommunity/makehuman), che è di pubblico dominio (CC0 1.0). Tipi di viso, popoli, proporzioni e colori sono di Brumaferro: le ricette stanno in `tipi.py`.

```sh
git clone --depth 1 https://github.com/makehumancommunity/makehuman
export MAKEHUMAN=$PWD/makehuman/makehuman/data/
pip install numpy scipy numba pillow
python3 testa.py                      # isola la testa e la rende simmetrica
python3 esporta.py ../../js/testa.js  # tipi, popoli, maschere, livelli di dettaglio
python3 mano.py ../../js/mano.js      # la mano, con i pesi di falangi, punte e pollice
```

- `mh.py` legge la forma di base e le sue variazioni, `ras.py` disegna un'anteprima, `prova_t.py` mette in fila i tipi
- `uv.npz` dice dove cade ogni punto sul volto dipinto
- dopo una modifica si guardano i fogli `v4.js` (volti) e `mani.js` del banco di prova
