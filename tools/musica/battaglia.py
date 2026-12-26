# Terzo foglio di effetti: armi, armature, magie. Ogni suono è fatto a strati (attacco, corpo, coda) e pesato a orecchio medio, non a picco.
# python3 battaglia.py → battaglia.wav e battaglia.json; poi: ffmpeg -i battaglia.wav -c:a libmp3lame -b:a 112k ../../audio/battaglia.mp3
import numpy as np, json, wave, subprocess, ctypes, os, tempfile
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; g = np.random.default_rng(11); OUT = {}; LOOP = set(); TAU = 2 * np.pi
SRC = r'''
#include <math.h>
void tvbp(const double*x,const double*f,double q,double*y,int n,double sr){ double ic1=0,ic2=0,k=1/q; for(int i=0;i<n;i++){ double g=tan(M_PI*fmin(f[i],sr*.45)/sr),a1=1/(1+g*(g+k)),a2=g*a1,a3=g*a2,v3=x[i]-ic2,v1=a1*ic1+a2*v3,v2=ic2+a2*ic1+a3*v3; ic1=2*v1-ic1; ic2=2*v2-ic2; y[i]=v1*k; } }
void tvlp(const double*x,const double*f,double q,double*y,int n,double sr){ double ic1=0,ic2=0,k=1/q; for(int i=0;i<n;i++){ double g=tan(M_PI*fmin(f[i],sr*.45)/sr),a1=1/(1+g*(g+k)),a2=g*a1,a3=g*a2,v3=x[i]-ic2,v1=a1*ic1+a2*v3,v2=ic2+a2*ic1+a3*v3; ic1=2*v1-ic1; ic2=2*v2-ic2; y[i]=v2; } }
'''
_d = tempfile.mkdtemp(); open(_d + '/f.c', 'w').write(SRC); subprocess.run(['gcc', '-O3', '-shared', '-fPIC', '-o', _d + '/f.so', _d + '/f.c', '-lm'], check=True); _c = ctypes.CDLL(_d + '/f.so'); _p = np.ctypeslib.ndpointer(np.float64)
for _f in (_c.tvbp, _c.tvlp): _f.argtypes = [_p, _p, ctypes.c_double, _p, ctypes.c_int, ctypes.c_double]; _f.restype = None
def _tv(F, x, f, q): x = np.ascontiguousarray(x, float); f = np.ascontiguousarray(np.broadcast_to(f, x.shape), float).copy(); y = np.zeros_like(x); F(x, f, q, y, len(x), SR); return y
bpv = lambda x, f, q: _tv(_c.tvbp, x, f, q)
lpv = lambda x, f, q=.7: _tv(_c.tvlp, x, f, q)
T = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: g.standard_normal(int(d * SR))
def flt(x, a, b, o=2): return sosfilt(butter(o, [a, min(b, SR * .48)], 'band', fs=SR, output='sos'), x)
def lo(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hi(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def ex(d, tau, a=.0008): t = T(d); return np.clip(t / a, 0, 1) * np.exp(-t / tau)
def gau(d, c, w, w2=None): t = T(d); return np.exp(-((t - c) / np.where(t < c, w, w2 or w)) ** 2)
def sw(f0, f1, d, p=1.): t = T(d) / d; return np.sin(TAU * np.cumsum(f0 * (f1 / f0) ** (t ** p)) / SR)
def ip(d, X, Y): return np.interp(T(d), X, Y)
def modi(d, F, A, Q, b=.0025): # ogni modo è doppio e appena scordato: batte, come il metallo vero
    t = T(d); y = np.zeros(len(t))
    for f, a, q in zip(F, A, Q):
        if f < SR * .45: e = np.exp(-t / q); y += a * e * (np.sin(TAU * f * t + g.random() * 6) + .7 * np.sin(TAU * f * (1 + b * (.4 + g.random())) * t + g.random() * 6))
    return y
def lama(d, f0, n=11, tau=.3, br=1.): # una lama: i modi di una sbarra libera, smorzati tanto più quanto sono acuti
    k = np.arange(1, n + 1); F = f0 * ((2 * k + 1) / 3.) ** 2 * (1 + .012 * g.standard_normal(n)); F2 = F * (1.31 + .05 * g.random()); A = np.exp(-((np.log2(F / 3200.)) / 1.5) ** 2) * (.5 + g.random(n)); Q = tau * (900. / F) ** .45
    return modi(d, F, A * br, Q) + .55 * modi(d, F2, A * br, Q * .7)
def anelli(d, n, env, f=(3200, 9500), tau=.02): # maglia di ferro: decine di anellini che si urtano
    y = np.zeros(int(d * SR) + SR // 4)
    for _ in range(n):
        p = int(env() * SR); f0 = f[0] * (f[1] / f[0]) ** g.random(); q = modi(.09, [f0, f0 * 1.47, f0 * 2.13], [1, .6, .35], [tau, tau * .7, tau * .4]); q[:40] += hi(nz(.002), 3000)[:40] * .6 if len(q) > 40 else 0
        if 0 <= p < d * SR: y[p:p + len(q)] += q * (.25 + g.random() ** 2)
    return y[:int(d * SR)]
def grani(d, n, f0, f1, dur, env): # schegge: scoppi di rumore brevissimi
    y = np.zeros(int(d * SR) + SR // 3)
    for _ in range(n):
        p = int(env() * SR); m = int(dur * (.4 + g.random()) * SR) + 24; a = f0 * (f1 / f0) ** g.random(); q = flt(g.standard_normal(m + 60), a * .75, a * 1.35, 1)[60:] * np.exp(-np.arange(m) / (m * .25))
        if 0 <= p < d * SR: y[p:p + m] += q * (.2 + g.random() ** 2)
    return y[:int(d * SR)]
sat = lambda x, k=1.: np.tanh(x * k) / np.tanh(k)
def bum(d, f0, f1, k, p=.4): return sat(sw(f0 * 1.25, f1 * 1.2, d, p) * 1.5, 1.9) * ex(d, k * .72, .0015) # il colpo basso: saturo prima dell'inviluppo, così parte subito e si sente anche senza subwoofer
nn = lambda x: x / (np.abs(x).max() + 1e-9)
tau = lambda k, o=0.: (lambda: o + g.exponential(k))
_s = np.random.default_rng(3); _n = int(.16 * SR); _t = np.arange(_n) / SR; STANZA = np.zeros(_n); STANZA[0] = 1
for _k in range(26): _j = int((.004 + .13 * _s.random() ** 1.4) * SR); STANZA[_j] += (1 if _s.random() > .5 else -1) * .26 * np.exp(-_j / SR / .05)
def eco(y, k=1.): z = fftconvolve(y, STANZA)[:len(y)]; return y + (z - y) * k
def pesa(y): # volume percepito: rumore efficace su 60 ms dopo una curva che imita l'orecchio
    w = hi(y, 180, 1) + .6 * hi(y, 1600, 1); m = int(.06 * SR); e = np.convolve(w ** 2, np.ones(m) / m, 'same') if len(w) > m else np.full(1, (w ** 2).mean()); return np.sqrt(e.max())
def add(n, y, lev=.2, fade=.012, eq=1.):
    y = hi(np.asarray(y, float), 42); k = int(fade * SR); y[-k:] *= np.linspace(1, 0, k) ** 1.3; y = y / (pesa(y) + 1e-9) * lev; a = np.abs(y); y = np.where(a > .6, np.sign(y) * (.6 + .36 * np.tanh((a - .6) / .36)), y); OUT.setdefault(n, []).append(y)
# ---------- armi ----------
for v in range(4): # fendente leggero: aria tagliata e un filo di metallo
    d = .34; r = .88 + .24 * g.random(); c = .12 + .02 * g.random(); f = (480 + 2100 * gau(d, c, .055, .08)) * r; e = gau(d, c, .04, .062); y = bpv(nz(d), f, 1.7) * e + .5 * bpv(nz(d), f * 2.4, 2.6) * gau(d, c + .006, .028, .045) + .35 * lo(nz(d), 260) * e; y += .05 * lama(d, 1500 * r, 6, .10) * gau(d, c + .01, .02, .09); add('fendente', y, .13)
for v in range(3): # fendente pesante: più lungo, più basso, con un soffio
    d = .52; r = .9 + .2 * g.random(); c = .2; f = (210 + 1050 * gau(d, c, .08, .12)) * r; e = gau(d, c, .066, .10); y = bpv(nz(d), f, 1.4) * e * 1.2 + .4 * bpv(nz(d), f * 2.6, 2.2) * gau(d, c + .01, .045, .07) + .9 * lo(nz(d), 190) * e; add('fendente_p', y, .17)
def tonfo(d, f0=135, f1=48, k=.055): return bum(d, f0 * (.9 + .2 * g.random()), f1, k)
for v in range(4): # sulla carne e sul cuoio: tonfo, schiocco, cuoio che cede
    d = .32; y = tonfo(d) * .8 + lo(nz(d), 750) * ex(d, .024) * 1.9 + flt(nz(d), 700, 2600) * ex(d, .011) * 1.25 + .5 * bpv(nz(d), ip(d, [0, .1, .32], [1500, 600, 400]), 2.) * gau(d, .045, .02, .04) + .35 * grani(d, 16, 900, 3800, .012, tau(.035, .006)); add('carne', eco(sat(y, 1.1)), .26)
for v in range(4): # sulla cotta: tonfo sordo e una manciata di anelli
    d = .42; y = tonfo(d, 125, 50, .05) * .95 + lo(nz(d), 900) * ex(d, .022) * 1.1 + flt(nz(d), 1800, 6000) * ex(d, .007) * .9 + .30 * anelli(d, 46, tau(.045, .002)) + .16 * lama(d, 620 + 160 * g.random(), 8, .06); add('cotta', eco(sat(y, 1.)), .26)
for v in range(4): # sulla piastra: lamiera piena, sorda, con un'ammaccatura
    d = .55; f = 310 + 110 * g.random(); y = tonfo(d, 150, 58, .045) * .8 + modi(d, f * np.array([1, 1.52, 2.08, 2.77, 3.61, 4.9, 6.4, 8.3]), [.8, 1, .8, .9, .6, .5, .35, .2], np.array([.12, .10, .085, .07, .055, .04, .03, .02]) * 1.15, .006) * .42 + flt(nz(d), 1600, 7500) * ex(d, .006) * 1.2 + .10 * anelli(d, 14, tau(.07, .01)); add('piastra', eco(sat(y, 1.2)), .27)
for v in range(3): # colpo critico: sta sopra agli altri, spacca
    d = .75; y = bum(d, 125, 42, .17) + lo(nz(d), 1500) * ex(d, .03) * 1.4 + 1.0 * grani(d, 44, 500, 3600, .02, tau(.05, .004)) + flt(nz(d), 2500, 9000) * ex(d, .012) * .9 + .16 * lama(d, 800, 9, .16); add('critico', eco(sat(y, 1.2)), .30, .05)
for v in range(4): # lama contro lama: attacco secco, sfregamento, coda che canta
    d = 1.25; f = 250 + 130 * g.random(); s = .05 + .05 * g.random(); y = lama(d, f, 13, .42) * .55 + .7 * hi(nz(d), 2600) * ex(d, .0045) + .5 * bpv(nz(d), ip(d, [0, .02, .02 + s * 2, d], [3000, 3600, 6400, 6400]), 3.5) * gau(d, .03, .012, s) * (1 + .6 * np.sin(TAU * 118 * T(d))) + tonfo(d, 210, 90, .018) * .4; add('lama', eco(y, .7), .20, .2)
for v in range(3): # scudo: tavole, umbone e borchie
    d = .6; b = 150 + 40 * g.random(); y = modi(d, b * np.array([1, 1.62, 2.31, 3.24, 4.4, 6.1]), [1, .9, .7, .5, .35, .2], [.085, .07, .05, .04, .028, .018], .01) * .7 + tonfo(d, 120, 52, .06) * .8 + lo(nz(d), 2200) * ex(d, .012) * 1.3 + .22 * modi(d, (980 + 260 * g.random()) * np.array([1, 1.71, 2.63, 3.9]), [1, .8, .6, .4], [.16, .12, .08, .05]) + .3 * grani(d, 12, 700, 2800, .014, tau(.03, .004)); add('scudo', eco(sat(y, 1.1)), .25)
for v in range(2): # l'arco che si tende
    d = .95; e = ip(d, [0, .06, .75, .95], [0, .5, 1, 0]); y = np.zeros(int(d * SR)); p = .02
    while p < .85: i = int(p * SR); q = modi(.05, [480 + 500 * p + 80 * g.random(), 1100 + 900 * p], [1, .5], [.010, .006]); m = min(len(q), len(y) - i); y[i:i + m] += q[:m] * (.4 + .6 * g.random()); p += .012 + .03 * g.random() * (1.1 - p)
    add('tende', (y + .12 * flt(nz(d), 600, 2400)) * e, .06, .05)
for v in range(3): # corda che scatta e asta che parte
    d = .42; b = 118 + 14 * v; t = T(d); y = sum(np.sin(TAU * b * k * (1 + .0006 * k * k) * t) / k ** .8 * np.exp(-t * (14 + 6 * k)) for k in range(1, 12)) * .7 + flt(nz(d), 1400, 7000) * ex(d, .006) * 1.3 + tonfo(d, 190, 85, .02) * .7 + .8 * bpv(nz(d), ip(d, [0, .06, .42], [900, 2600, 1200]), 2.) * gau(d, .055, .03, .09); add('scocca', eco(y, .7), .18)
for v in range(3): # freccia che si pianta e vibra
    d = .45; t = T(d); y = tonfo(d, 170, 70, .035) + modi(d, [240 + 30 * g.random(), 455, 790, 1350], [1, .8, .6, .35], [.05, .035, .025, .015]) * .8 + flt(nz(d), 1500, 7000) * ex(d, .006) * 1.4 + .5 * flt(nz(d), 260, 900) * ex(d, .1) * (.5 + .5 * np.sin(TAU * ip(d, [0, .45], [52, 38]) * t)); add('pianta', eco(sat(y)), .20)
for v in range(4): # il passo di chi porta ferro addosso
    d = .28; y = anelli(d, 13, lambda: .04 + .16 * g.random() ** 1.2, (3800, 9000), .012) + .5 * modi(d, [900 + 500 * g.random(), 1900 + 700 * g.random()], [1, .6], [.02, .012]) * gau(d, .05, .02, .05) + .25 * flt(nz(d), 400, 1500) * gau(d, .07, .04); add('ferraglia', y, .06, .04)
# ---------- magie ----------
def ciclo(d, y, n, lev): # si ripete senza giunta: tutto è costruito periodico su d secondi
    y = y / (pesa(np.tile(y, 2)) + 1e-9) * lev; k = int(.06 * SR); OUT.setdefault(n, []).append(np.concatenate([y[-k:], y, y[:k]])); LOOP.add(n)
def pn(d, a, b, s=1.): # rumore periodico in una fascia, con i fianchi morbidi
    n = int(d * SR); X = np.fft.rfft(g.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); f[0] = 1; H = 1 / (1 + (a / f) ** (4 * s)) / (1 + (f / b) ** (4 * s)); return nn(np.fft.irfft(X * H, n)) * 2.5
def ps(d, f): return np.sin(TAU * round(f * d) / d * T(d) + g.random() * 6)
def pl(d, k, a=0., b=1.): return a + (b - a) * (.5 + .5 * np.sin(TAU * k / d * T(d) + g.random() * 6))
def pg(d, n, fn): # grani distribuiti in cerchio
    N = int(d * SR); y = np.zeros(N)
    for _ in range(n): q = fn(); i = g.integers(N); ix = (i + np.arange(len(q))) % N; y[ix] += q
    return y
def coro(d, note, F, per=1): # voci: impulsi pieni di armoniche passati nelle formanti di una vocale
    N = int(d * SR); X = np.zeros(N // 2 + 1, complex); f = np.fft.rfftfreq(N, 1 / SR)
    for f0 in note:
        for det in (-.004, .0, .0045):
            for k in range(1, int(5200 / f0)):
                q = f0 * (1 + det) * k; A = sum(G / (1 + ((q - c) / w) ** 2) for c, w, G in F) / k ** .55; j = int(round(q * d)); X[j] += A * np.exp(1j * TAU * g.random())
    y = np.fft.irfft(X, N); return nn(y)
AA = [(750, 110, 1), (1200, 130, .6), (2700, 220, .22)]; OO = [(380, 80, 1), (820, 100, .5), (2500, 220, .08)]; UU = [(310, 70, 1), (700, 90, .3), (2300, 200, .05)]
D = 3.0
sc = lambda f, k, q: modi(k, [f, f * 2.76, f * 5.4], [1, .5, .25], [q, q * .6, q * .35], .003)
crep = lambda: flt(g.standard_normal(int(.02 * SR)), 1500, 8000, 1) * np.exp(-np.arange(int(.02 * SR)) / (SR * (.001 + .003 * g.random()))) * (.15 + g.random() ** 3 * 2.2)
ciclo(D, pn(D, 70, 340) * pl(D, 13, .55, 1) * pl(D, 19, .7, 1) * 1.1 + .5 * pn(D, 500, 2400) * pl(D, 17, .35, 1) * pl(D, 7, .5, 1) + .9 * pg(D, 120, crep) + .22 * (ps(D, 110) + .6 * ps(D, 165) + .4 * ps(D, 220.7)) * pl(D, 3, .6, 1), 'canto_fuo', .13)
ciclo(D, .30 * sum(ps(D, f) * pl(D, k, .1, 1) * a for f, k, a in ((784, 2, .8), (1175, 3, 1), (1568, 5, .8), (2349, 4, .6), (3136, 7, .4), (4699, 6, .22), (787, 3, .6), (1571, 4, .5))) + .22 * pn(D, 2600, 9500) * pl(D, 3, .25, 1) + .25 * pn(D, 180, 520) * pl(D, 2, .4, 1) + .6 * pg(D, 34, lambda: sc(2200 + 3600 * g.random(), .25, .05) * (.1 + .4 * g.random())), 'canto_gel', .10)
_b = sum(((2 * ((round(f * D) / D) * T(D) % 1) - 1) for f in (55, 55.34, 58.33, 82.4))); _N = np.tile(_b, 2); _f = np.tile(300 + 520 * pl(D, 2) * pl(D, 5, .5, 1), 2)
ciclo(D, .5 * bpv(_N, _f, 3.)[len(_b):] + .3 * bpv(_N, _f * 2.7, 5.)[len(_b):] + .45 * pn(D, 900, 3200) * (pl(D, 21, 0, 1) * pl(D, 13, 0, 1) * pl(D, 5, .2, 1)) + .35 * coro(D, [110, 116.5], UU) * pl(D, 3, .4, 1) + .5 * pn(D, 40, 110) * pl(D, 4, .5, 1), 'canto_omb', .12)
ciclo(D, .5 * coro(D, [98, 147, 196], OO) * pl(D, 3, .55, 1) + .6 * pg(D, 170, lambda: flt(g.standard_normal(int(.05 * SR)), 1800, 6500, 1) * np.hanning(int(.05 * SR)) * (.1 + g.random() ** 2)) * pl(D, 4, .4, 1) + .5 * pg(D, 26, lambda: modi(.12, [320 + 300 * g.random(), 900 + 400 * g.random()], [1, .5], [.02, .012]) * (.1 + .5 * g.random())) + .3 * pn(D, 90, 260) * pl(D, 6, .5, 1), 'canto_nat', .11)
ciclo(D, .8 * coro(D, [220, 329.6, 440, 554.4], AA) * pl(D, 3, .7, 1) + .16 * sum(ps(D, f) * pl(D, k, 0, 1) for f, k in ((1760, 4), (2217, 5), (2637, 7), (3520, 6))) + .12 * pn(D, 4000, 11000) * pl(D, 5, .3, 1) + .2 * ps(D, 110), 'canto_luc', .10)
ciclo(D, .7 * coro(D, [174.6, 261.6, 392, 466.2], OO) * pl(D, 5, .5, 1) + .25 * sum(ps(D, f) * pl(D, k, 0, 1) for f, k in ((932, 7), (1244, 5), (1865, 9), (2793, 11))) + .18 * pn(D, 1200, 4200) * pl(D, 9, .1, 1) * pl(D, 4, .3, 1), 'canto_spi', .10)
_z = np.zeros(int(D * SR)); 
for _ in range(46): i = g.integers(len(_z)); m = int((.01 + .05 * g.random()) * SR); q = hi(g.standard_normal(m), 1500) * (np.sin(TAU * (90 + 60 * g.random()) * np.arange(m) / SR) > .2) * np.hanning(m) * (.2 + g.random()); ix = (i + np.arange(m)) % len(_z); _z[ix] += q
ciclo(D, .5 * _z + .5 * np.sign(ps(D, 100)) * pn(D, 700, 3800) * .4 * pl(D, 23, .1, 1) + .35 * pn(D, 60, 210) * pl(D, 11, .5, 1) + .15 * (ps(D, 100) + ps(D, 200) + .5 * ps(D, 300)), 'canto_ene', .11)
def soffio(d, a, b, c, q=1.3): e = gau(d, .1, .05, .14); return bpv(nz(d), ip(d, [0, .1, d], [a, b, c]), q) * e
for v in range(2): # la magia che lascia la mano
    r = .94 + .12 * g.random(); d = .8
    add('lancio_fuo', eco(soffio(d, 250, 1500 * r, 320) * 1.4 + lpv(nz(d), ip(d, [0, .08, d], [500, 2600, 200])) * ex(d, .16, .03) * .8 + sw(70, 160 * r, d, .5) * ex(d, .1, .02) * .9 + .6 * grani(d, 40, 1500, 6500, .006, tau(.16, .03))), .20, .1)
    add('lancio_gel', eco(soffio(d, 1200, 5200 * r, 2600, 1.8) + .5 * grani(d, 50, 3500, 11000, .008, tau(.12, .02)) + .30 * sum(sc(f * r, d, .16) for f in (1568, 2093, 3136)) * ex(d, .3, .03) + .5 * soffio(d, 300, 700, 300)), .17, .1)
    add('lancio_omb', eco(bpv(sum(2 * ((f * T(d)) % 1) - 1 for f in (62 * r, 65.5 * r, 93 * r)), ip(d, [0, .12, d], [180, 1500, 240]), 2.4) * gau(d, .11, .05, .22) * 1.2 + soffio(d, 1800, 700, 200, 2.) + bum(d, 140, 50, .14) * .8), .20, .1)
    add('lancio_nat', eco(soffio(d, 400, 1900 * r, 700) + 1.0 * grani(d, 70, 1400, 6000, .02, lambda: .03 + .3 * g.random() ** 1.5) + modi(d, [196 * r, 294 * r, 588 * r], [1, .7, .3], [.16, .12, .06]) * .4), .18, .1)
    add('lancio_luc', eco(soffio(d, 900, 3600 * r, 1500, 1.6) * .9 + .38 * sum(np.sin(TAU * f * T(d) + g.random() * 6) * ex(d, .24, .015) * a for f, a in ((880, 1), (1318, .8), (1760, .7), (2637, .45), (3520, .3))) + .4 * tonfo(d, 180, 90, .05)), .17, .1)
    add('lancio_spi', eco(soffio(d, 600, 2200 * r, 900, 2.6) + .4 * sum(np.sin(TAU * f * T(d) * (1 + .05 * T(d)) + g.random() * 6) * ex(d, .26, .04) for f in (466, 699, 932, 1397))), .17, .1)
    add('lancio_ene', eco(flt(nz(d), 1500, 11000) * ex(d, .01) * 1.5 + hi(nz(d), 1800) * (np.sin(TAU * (120 + 20 * v) * T(d)) > .3) * ex(d, .09) + bum(d, 130, 48, .1)), .20, .1)
for v in range(3): # la magia che arriva
    r = .92 + .16 * g.random()
    d = 1.35; add('urto_fuo', eco(sat(bum(d, 140 * r, 40, .24) + lpv(nz(d), ip(d, [0, .05, .4, d], [9000, 3200, 700, 200])) * ex(d, .19) * 1.7 + flt(nz(d), 1800, 8000) * ex(d, .012) + .9 * grani(d, 95, 1200, 7000, .007, tau(.24, .02)), 1.1)), .29, .25)
    d = 1.3; add('urto_gel', eco(hi(nz(d), 2800) * ex(d, .009) * 1.4 + tonfo(d, 180, 62, .05) * 1.0 + .9 * sum(np.pad(sc(1500 * 2 ** (2.3 * g.random()), .35, .03 + .05 * g.random()), (int(tau(.09)() * SR), int(d * SR)))[:int(d * SR)] * .16 * (.4 + g.random()) for _ in range(34)) + .9 * grani(d, 90, 3000, 11000, .008, tau(.12))), .25, .25)
    d = 1.5; s = sum(2 * ((f * r * T(d)) % 1) - 1 for f in (49, 51.9, 73.4, 98.6)); add('urto_omb', eco(bum(d, 118 * r, 38, .28) * 1.0 + bpv(s, ip(d, [0, .1, .5, d], [250, 1300, 420, 160]), 2.) * ex(d, .34, .01) * .9 + bpv(nz(d), 800 + 420 * np.sin(TAU * 4.3 * T(d)), 7) * ex(d, .4, .03) * .7 + lo(nz(d), 700) * ex(d, .04) * 1.2), .27, .3)
    d = 1.1; add('urto_nat', eco(tonfo(d, 130, 46, .1) * 1.1 + modi(d, 175 * r * np.array([1, 1.9, 2.9, 4.3, 6.2]), [1, .9, .7, .5, .3], [.06, .045, .03, .022, .014]) * .9 + flt(nz(d), 900, 4200) * ex(d, .009) * 1.4 + .9 * grani(d, 26, 500, 2400, .02, tau(.07, .01)) + .8 * grani(d, 80, 1800, 7000, .02, lambda: .06 + .4 * g.random() ** 1.6)), .25, .2)
    d = 1.6; add('urto_luc', eco(.42 * sum(np.sin(TAU * f * r * T(d) + g.random() * 6) * ex(d, q, .003) * a for f, a, q in ((440, .8, .5), (880, 1, .45), (1108.7, .6, .4), (1318.5, .8, .36), (1760, .6, .3), (2637, .45, .22), (4186, .3, .14), (884, .7, .45))) + flt(nz(d), 2500, 11000) * ex(d, .03) * 1.0 + .5 * flt(nz(d), 3500, 12000) * gau(d, .1, .06, .22) * .5 + tonfo(d, 140, 50, .1) * 1.0), .24, .35)
    d = 1.4; add('urto_spi', eco(.40 * sum(np.sin(TAU * (f * r * T(d) + .3 * np.sin(TAU * 5.5 * T(d)))) * ex(d, q, .01) * a for f, a, q in ((349, 1, .4), (523, .9, .4), (698, .8, .34), (932, .6, .3), (1397, .4, .22))) + bpv(nz(d), ip(d, [0, .15, d], [3000, 1100, 500]), 2.5) * ex(d, .16, .004) * 1.2 + tonfo(d, 120, 48, .12) * .9), .24, .3)
    d = 1.2; add('urto_ene', eco(sat(hi(nz(d), 1200) * ex(d, .010) * 2.2 + hi(nz(d), 2200) * np.clip(np.sin(TAU * (64 + 11 * v) * T(d)) * 4, 0, 1) * ex(d, .13) * 1. + .8 * grani(d, 50, 2500, 10000, .006, tau(.13, .02)) + bum(d, 130, 40, .18), 1.2)), .28, .2)
d = 2.0; t = T(d) # la cura: un respiro di voci che si apre
for v in range(2): y = coro(d, [[220, 330, 440, 554.4], [246.9, 370, 493.9, 622.3]][v], AA) * np.interp(t, [0, .28, .8, d], [0, 1, .5, 0]) * .8; y += .3 * sum(np.pad(np.sin(TAU * f * T(1.0)) * ex(1.0, .3, .006), (int(p * SR), int(d * SR)))[:len(t)] for f, p in zip([[880, 1108.7, 1318.5, 1760, 2217], [987.8, 1244.5, 1480, 1975.5, 2489]][v], (.0, .08, .16, .25, .35))) + .2 * flt(nz(d), 5000, 13000) * gau(d, .35, .2, .4); add('cura', eco(y), .16, .5)
for v in range(2): # potenziamento: metallo e voci che salgono
    d = 1.3; y = coro(d, [[146.8, 220, 293.7], [164.8, 246.9, 329.6]][v], OO) * ip(d, [0, .18, .5, d], [0, 1, .6, 0]) + .22 * lama(d, 330, 8, .4) + .8 * tonfo(d, 110, 55, .12) + .35 * bpv(nz(d), ip(d, [0, .3, d], [500, 3200, 4200]), 2.) * gau(d, .22, .14, .2); add('forza', eco(y), .17, .3)
# ---------- interfaccia ----------
for v in range(2): d = .36; add('pagina', flt(nz(d), 1200, 8000) * (gau(d, .06, .03, .05) + .6 * gau(d, .17 + .03 * v, .03, .06)) * (.6 + .4 * np.abs(lo(nz(d), 90) * 9).clip(0, 1.5)) + .25 * tonfo(d, 180, 90, .02), .055, .05)
for v in range(2): d = .55; add('monete', sum(np.pad(modi(.3, (2700 + 1500 * g.random()) * np.array([1, 1.53, 2.27, 3.1]), [1, .8, .5, .3], [.07, .05, .035, .02], .004), (int(p * SR), int(d * SR)))[:int(d * SR)] * (.5 + .5 * g.random()) for p in np.sort(g.random(5)) * .22), .075, .1)
# ---------- foglio ----------
gap = np.zeros(int(.05 * SR)); mk = np.zeros(int(.15 * SR)); mk[int(.05 * SR):int(.05 * SR) + 3] = [.6, .95, .6]; buf = [mk]; pos = len(mk); MAP = {}
for n, L in OUT.items():
    MAP[n] = []
    for y in L: k = int(.06 * SR) if n in LOOP else 0; MAP[n].append([round((pos + k) / SR, 4), round((len(y) - 2 * k) / SR, 4)]); buf += [y, gap]; pos += len(y) + len(gap)
z = np.concatenate(buf); assert not np.isnan(z).any(); w = wave.open('battaglia.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(z, -1, 1) * 32767).astype('<i2').tobytes()); w.close(); json.dump(MAP, open('battaglia.json', 'w'), separators=(',', ':')); print(round(len(z) / SR, 1), 's', len(MAP), 'suoni', sum(map(len, OUT.values())), 'varianti', 'picco', round(np.abs(z).max(), 2))
