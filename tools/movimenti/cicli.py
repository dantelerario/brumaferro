#!/usr/bin/env python3
"""Cicli di marcia dai movimenti catturati (raccolta CMU) al modulo js/marcia.js.
Uso: cicli.py CARTELLA_BVH bind.json uscita.js. bind.json si ottiene dal gioco (vedi tools/banco).
Per ogni ciclo: 38 grandezze di posa per fotogramma in interi a 16 bit (1/8192), velocita' naturale, durata, appoggi dei piedi.
I piedi sono salvati come posizione della caviglia a pianta piatta: il perno su tallone e avampiede lo rimette js/rig.js."""
import sys, os, json, base64, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bvh2pose as B
CIC = dict(cammina=('02_01', 28), trotta=('16_35', 24), corre=('16_45', 24))
HB, ZB, HH, ZH = .07, .105, .08, .055  # avampiede e tallone rispetto alla caviglia: gli stessi numeri di PERNO in js/rig.js
def perno(p):
    y = np.where(p > 0, -HB + HB * np.cos(p) + ZB * np.sin(p), -HH + HH * np.cos(p) - ZH * np.sin(p)); z = np.where(p > 0, ZB + HB * np.sin(p) - ZB * np.cos(p), -ZH + HH * np.sin(p) + ZH * np.cos(p)); return y, z
def liscio(x, w):
    k = np.hanning(w + 2)[1:-1]; k /= k.sum(); n = len(x); return np.stack([np.convolve(np.concatenate([x[:, c]] * 3), k, 'same')[n:2 * n] for c in range(x.shape[1])], 1)
def main(d, bind, out):
    bind = json.load(open(bind)); R = {}
    for nome, (f, n) in CIC.items():
        Q, info = B.converti(f'{d}/{f}.bvh', bind, fps=240, ciclo=True); T = info['durata']; m = len(Q); Q = liscio(Q, 13)
        # via la deriva laterale e la rotazione media del bacino: la direzione la decide il gioco
        for c in (0, 4, 5, 7, 8, 10, 11): Q[:, c] -= Q[:, c].mean()
        for o in (24, 28):
            y, z = perno(Q[:, o + 3]); Q[:, o + 1] -= y - np.maximum(0, np.sin(Q[:, o + 3])) * .12; Q[:, o + 2] -= z; Q[:, o + 1] -= np.percentile(Q[:, o + 1], 8); Q[:, o + 1] = np.maximum(0, Q[:, o + 1])
        dt = T / m; ap = []; vv = []
        for o in (24, 28):
            vz = (np.roll(Q[:, o + 2], -3) - np.roll(Q[:, o + 2], 3)) / (6 * dt); k = Q[:, o + 1] < .028; v0 = -np.median(vz[k]); vv.append(v0)
            on = k & (vz < -.45 * v0); s = [i for i in range(m) if on[i] and not on[i - 1]]; best = max(s, key=lambda i: next(j for j in range(1, m + 1) if not on[(i + j) % m] or j == m)); L = next(j for j in range(1, m + 1) if not on[(best + j) % m] or j == m); ap.append((best / m, L / m))
        v = float(np.mean(vv)); sh = ap[0][0]; Q = np.roll(Q, -int(round(sh * m)), 0); ap = [((a - sh) % 1, l) for a, l in ap]
        ix = np.arange(n) * m / n; G = np.stack([np.interp(ix, np.arange(m + 1), np.append(Q[:, c], Q[0, c])) for c in range(38)], 1); I = np.clip(np.round(G * 8192), -32768, 32767).astype('<i2')
        R[nome] = dict(v=round(v, 3), T=round(T, 4), n=n, ap=[[round(a, 3), round(l, 3)] for a, l in ap], d=base64.b64encode(I.tobytes()).decode()); print(nome, f, 'v %.2f T %.3f appoggi %s hy %.3f..%.3f passo %.2f' % (v, T, R[nome]['ap'], Q[:, 1].min(), Q[:, 1].max(), v * T))
    with open(out, 'w') as h:
        h.write("// Cicli di marcia presi da movimenti veri. Generato da tools/movimenti/cicli.py: non modificare a mano.\n// Dati: mocap.cs.cmu.edu, raccolta creata con fondi NSF EIA-0196217.\nexport const CICLI = {\n" + ''.join(f"  {k}: {{ v: {r['v']}, T: {r['T']}, n: {r['n']}, ap: {json.dumps(r['ap'])}, d: '{r['d']}' }},\n" for k, r in R.items()) + "};\n")
main(*sys.argv[1:4])
