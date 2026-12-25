#!/usr/bin/env python3
"""Da un file BVH (scheletro CMU/MotionBuilder) alle 38 grandezze di posa di js/rig.js.
Uso: bvh2pose.py file.bvh bind.json uscita.json [--ciclo] [--da s] [--a s] [--fps 30]
La mappa delle grandezze e' quella della costante K in js/rig.js."""
import sys, json, re, numpy as np
K = dict(hx=0,hy=1,hz=2,hp=3,hw=4,hr=5,sp=6,sw=7,sr=8,np=9,nw=10,nr=11,R=12,Rd=15,L=18,Ld=21,F=24,Fp=27,G=28,Gp=31,er=32,el=33,th=34,ul=35,ur=36,tw=37)
def rot(ax, a):
    c, s = np.cos(a), np.sin(a); R = np.zeros(a.shape + (3, 3)); i, j, k = {'X': (0, 1, 2), 'Y': (1, 2, 0), 'Z': (2, 0, 1)}[ax]
    R[..., i, i] = 1; R[..., j, j] = c; R[..., j, k] = -s; R[..., k, j] = s; R[..., k, k] = c; return R
def leggi(f):
    T = open(f).read().split('MOTION'); J, st, cur, off = [], [], None, 0
    for r in T[0].split('\n'):
        w = r.split()
        if not w: continue
        if w[0] in ('ROOT', 'JOINT'): cur = dict(n=w[1], p=st[-1] if st else -1, ch=[], o=None); J.append(cur); idx = len(J) - 1
        elif w[0] == 'End': cur = dict(n='fine_' + J[-1]['n'], p=st[-1], ch=[], o=None); J.append(cur); idx = len(J) - 1
        elif w[0] == '{': st.append(idx)
        elif w[0] == '}': st.pop()
        elif w[0] == 'OFFSET': J[-1]['o'] = np.array([float(x) for x in w[1:4]])
        elif w[0] == 'CHANNELS': J[-1]['ch'] = w[2:]; J[-1]['c0'] = off; off += len(w) - 2
    L = T[1].strip().split('\n'); ft = float(L[1].split(':')[1]); D = np.array([[float(x) for x in q.split()] for q in L[2:] if q.strip()]); return J, ft, D
def fk(J, D):
    n = len(D); P, R = {}, {}
    for i, j in enumerate(J):
        o = np.tile(j['o'], (n, 1)); r = np.tile(np.eye(3), (n, 1, 1))
        for k, c in enumerate(j['ch']):
            v = D[:, j['c0'] + k]
            if c.endswith('position'): o[:, 'XYZ'.index(c[0])] += v
            else: r = r @ rot(c[0], np.radians(v))
        if j['p'] < 0: P[i], R[i] = o, r
        else: P[i] = P[j['p']] + np.einsum('nij,nj->ni', R[j['p']], o); R[i] = R[j['p']] @ r
    N = {j['n']: i for i, j in enumerate(J)}; return {k: P[i] for k, i in N.items()}, {k: R[i] for k, i in N.items()}
def eul(R):  # inversa di eul(p,w,r) = Ry*Rx*Rz
    return np.stack([np.arcsin(np.clip(-R[..., 1, 2], -1, 1)), np.arctan2(R[..., 0, 2], R[..., 2, 2]), np.arctan2(R[..., 1, 0], R[..., 1, 1])], -1)
def liscia(x, w):
    w = max(1, int(w) | 1); k = np.hanning(w + 2)[1:-1]; k /= k.sum(); pad = w // 2; y = np.pad(x, [(pad, pad)] + [(0, 0)] * (x.ndim - 1), mode='reflect', reflect_type='odd'); return np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), 0, y)
def converti(f, bind, da=0, a=None, fps=30, ciclo=False):
    J, ft, D = leggi(f); P, R = fk(J, D); b = np.array(bind['bind']); T = {k: v[0] for k, v in R.items()}; RR = {k: v[1:] @ v[0].T for k, v in R.items()}; PT = {k: v[0] for k, v in P.items()}; P = {k: v[1:] for k, v in P.items()}
    leg = sum(np.linalg.norm(PT[a] - PT[c]) for a, c in (('LeftUpLeg', 'LeftLeg'), ('LeftLeg', 'LeftFoot'))); arm = sum(np.linalg.norm(PT[a] - PT[c]) for a, c in (('LeftArm', 'LeftForeArm'), ('LeftForeArm', 'LeftHand')))
    s = (bind['g1'] + bind['g2']) / leg; sa = (bind['l1'] + bind['l2']) / arm; n = len(P['Hips']); w = int(.45 / ft)
    suolo = np.percentile(np.minimum(P['LeftToeBase'][:, 1], P['RightToeBase'][:, 1]), 5); caviglia = PT['LeftFoot'][1] - PT['LeftToeBase'][1]
    lato = P['LeftUpLeg'] - P['RightUpLeg']; yaw = liscia(np.unwrap(np.arctan2(-lato[:, 2], lato[:, 0]))[:, None], w)[:, 0]; Ry = rot('Y', -yaw)
    root = liscia(P['Hips'], w); root[:, 1] = suolo; loc = lambda k: np.einsum('nij,nj->ni', Ry, P[k] - root) * s
    vel = np.einsum('nij,nj->ni', Ry, np.gradient(root, ft, axis=0)) * s
    H = loc('Hips'); hT = (PT['LeftUpLeg'][1] - PT['LeftFoot'][1] + caviglia) * s; cosce = (loc('LeftUpLeg') + loc('RightUpLeg')) / 2; O = np.zeros((n, 38))
    O[:, 0] = cosce[:, 0]; O[:, 1] = cosce[:, 1] - hT; O[:, 2] = cosce[:, 2]
    Rh = Ry @ RR['Hips']; Rc = Ry @ RR['Spine1']; Rt = Ry @ RR['Head']; O[:, 3:6] = eul(Rh); O[:, 6:9] = eul(np.swapaxes(Rh, 1, 2) @ Rc); O[:, 9:12] = eul(np.swapaxes(Rc, 1, 2) @ Rt)
    for lt, seg, q, dq, fo, pi in (('Right', -1, 12, 15, 28, 31), ('Left', 1, 18, 21, 24, 27)):
        h = np.einsum('nji,nj->ni', Rc, loc(lt + 'Hand') - loc(lt + 'Arm')) * sa / s; O[:, q] = h[:, 0] * seg; O[:, q + 1:q + 3] = h[:, 1:]
        d = np.einsum('nji,nj->ni', Rc, loc(lt + 'Hand') - loc(lt + 'ForeArm')); d /= np.linalg.norm(d, axis=1, keepdims=True); O[:, dq] = d[:, 0] * seg; O[:, dq + 1:dq + 3] = d[:, 1:]
        F = loc(lt + 'Foot'); tb = loc(lt + 'ToeBase') - F; t0 = (PT[lt + 'ToeBase'] - PT[lt + 'Foot']); p0 = np.arctan2(-t0[1], np.hypot(t0[0], t0[2])); pit = np.arctan2(-tb[:, 1], np.hypot(tb[:, 0], tb[:, 2])) - p0
        bf = b[15]; O[:, fo] = F[:, 0] * seg - bf[0]; O[:, fo + 1] = F[:, 1] - caviglia * s - np.maximum(0, np.sin(pit)) * .12; O[:, fo + 2] = F[:, 2] - cosce[:, 2] * 0 - bf[2]; O[:, pi] = pit
    i0 = int(da / ft); i1 = n if a is None else min(n, int(a / ft)); O = O[i0:i1]; vel = vel[i0:i1]; info = dict(velocita=float(np.median(np.hypot(vel[:, 0], vel[:, 2]))))
    if ciclo:
        W = np.ones(38); W[15:18] = W[21:24] = .2; best = None
        for L in range(int(.45 / ft), min(int(1.5 / ft), len(O) - 8)):
            for i in range(0, len(O) - L - 4, 3):
                e = np.sum(W * (O[i:i + 4] - O[i + L:i + L + 4]) ** 2) / 1
                if best is None or e < best[0]: best = (e, i, L)
        e, i, L = best; C = O[i:i + L + 1].copy(); t = np.linspace(0, 1, L + 1)[:, None]; C += (C[0] - C[-1]) * (t - .5); O = C[:-1]; info.update(ciclo=L * ft, errore=float(e))
        # fase 0 = appoggio del piede sinistro
        alto = O[:, 25]; z = O[:, 26]; k = int(np.argmax(np.where(alto < alto.min() + .05, z, -9))); O = np.roll(O, -k, 0)
    m = max(2, int(round(len(O) * ft * fps))); ix = np.linspace(0, len(O) - (0 if ciclo else 1), m, endpoint=not ciclo); U = np.vstack([O, O[:1]]) if ciclo else O; Q = np.stack([np.interp(ix, np.arange(len(U)), U[:, c]) for c in range(38)], 1); info.update(durata=len(O) * ft, fps=fps, fotogrammi=m); return Q, info
if __name__ == '__main__':
    A = sys.argv; g = lambda k, d=None: float(A[A.index(k) + 1]) if k in A else d
    Q, info = converti(A[1], json.load(open(A[2])), g('--da', 0), g('--a'), g('--fps', 30), '--ciclo' in A); json.dump(dict(info=info, p=np.round(Q, 4).tolist()), open(A[3], 'w')); print(A[1], info)
