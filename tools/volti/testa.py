#!/usr/bin/env python3
"""Dalla maglia anatomica di MakeHuman (CC0) alla testa di Brumaferro: mezza testa speculare, tipi di volto, popoli, maschere per la pittura, pesi, quattro dettagli.
Uso: testa.py CARTELLA_DATA_DI_MAKEHUMAN gabbia.json uscita.js"""
import sys, json, base64, heapq, numpy as np, collections
from mh import V0, F0, tg, mix, tris, normals
from ras import ras, vedi
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
import scipy.sparse as sp, scipy.sparse.linalg as sla
import numba as nb
S=9.2; SX=1.06; EYE=np.array([.29375,8.22065,1.30385]); OCC=np.array([3.0,10.75,7.45]); ZG=1.17 # occhio nel gioco (cm) e quanto si ingrandisce
UM={'macrodetails/caucasian-male-young':1,'macrodetails/universal-male-young-averagemuscle-averageweight':1}
B=F0['body']; VM=mix(UM); top=VM[:,1].max()
H=[f for f in B if min(VM[i,1] for i in f)>6.2 and max(abs(VM[i,0]) for i in f)<1.15]
# ---- cosa si vede: l'incavo dell'occhio e il fondo della bocca restano fuori ----
Te=tris(F0['helper-l-eye']+F0['helper-r-eye']); T=tris(H); TA=np.vstack([T,Te]).astype(np.int64)
def raw(yaw,pitch,s=900,W=1900,Hh=2600):
    cy,sy=np.cos(yaw),np.sin(yaw); R=np.array([[cy,0,-sy],[0,1,0],[sy,0,cy]]); cp,s2=np.cos(pitch),np.sin(pitch); R=np.array([[1,0,0],[0,cp,-s2],[0,s2,cp]])@R
    Q=(VM-np.array([0,top-1.4,.5]))@R.T; P=np.stack([W/2+Q[:,0]*s,Hh/2-Q[:,1]*s,-Q[:,2]],1); return ras(P,np.zeros((len(VM),1)),TA,W,Hh,False)[2]
vis=np.zeros(len(T),bool)
for yaw in (0,.5,1,1.57,2.3,3.14,-.5,-1):
    for pitch in ((0,.5,-.5,-1) if abs(yaw)<=1 else (0,.4)):
        I=raw(yaw,pitch); u,c=np.unique(I[I>=0],return_counts=True); u=u[c>2]; vis[u[u<len(T)]]=True
fv=np.zeros(len(H),bool); np.logical_or.at(fv,np.repeat(np.arange(len(H)),[len(f)-2 for f in H]),vis)
C=np.array([VM[f].mean(0) for f in H]); aE=np.linalg.norm(C*np.where(C[:,:1]<0,-1,1)**np.array([1,0,0])-EYE,axis=1)<.33; aE=np.linalg.norm(np.c_[abs(C[:,0]),C[:,1:]]-EYE,axis=1)<.33
visv=set(sum([H[i] for i in range(len(H)) if fv[i]],[]))
bocca=(~fv)&(~aE)&(abs(C[:,0])<.3)&(C[:,1]<7.62)&(C[:,1]>7.2)&(C[:,2]>1.05)
ring=(~fv)&aE&np.array([any(i in visv for i in f) for f in H]) # il primo giro dentro la palpebra
orl=(~fv)&(~aE)&(~bocca)&np.array([any(i in visv for i in f) for f in H])
keep=fv|bocca|ring|orl
half=[H[i] for i in range(len(H)) if keep[i] and C[i,0]>-1e-6]; isB=[bocca[i] for i in range(len(H)) if keep[i] and C[i,0]>-1e-6]
ids=sorted(set(sum(half,[]))); nw={i:k for k,i in enumerate(ids)}; n=len(ids); ids=np.array(ids); FQ=[[nw[i] for i in f] for f in half]; TH=tris(FQ); Vh=VM[ids]
print('mezza testa:',n,'vertici',len(TH),'triangoli')
sp0=np.abs(Vh[:,0])<1e-4
E=set()
for f in FQ:
    for a,b in zip(f,f[1:]+f[:1]): E.add((min(a,b),max(a,b)))
adj=[[] for _ in range(n)]
for a,b in E: adj[a].append(b); adj[b].append(a)
vh=np.zeros(n,bool)
for f,k in zip(FQ,[fv[i] for i in range(len(H)) if keep[i] and C[i,0]>-1e-6]):
    if k: vh[f]=True
ring_v=np.zeros(n,bool)
for f,k in zip(FQ,[ring[i] for i in range(len(H)) if keep[i] and C[i,0]>-1e-6]):
    if k: ring_v[f]=True
dE=np.linalg.norm(Vh-EYE,axis=1); bordo=np.where(ring_v&vh&(dE<.33))[0]
def geo(src,sel=None):
    d=np.full(n,1e9); q=[(0.,int(s)) for s in src]; d[list(src)]=0; heapq.heapify(q)
    while q:
        x,i=heapq.heappop(q)
        if x>d[i]: continue
        for j in adj[i]:
            y=x+np.linalg.norm(Vh[i]-Vh[j])
            if y<d[j] and (sel is None or sel[j]): d[j]=y; heapq.heappush(q,(y,j))
    return d
ci,ce=nw[7796],nw[7782]; line=lambda x: Vh[ci,1]+(Vh[ce,1]-Vh[ci,1])*(x-Vh[ci,0])/(Vh[ce,0]-Vh[ci,0])
su=np.array([i for i in bordo if Vh[i,1]>=line(Vh[i,0])]); gi=np.array([i for i in bordo if Vh[i,1]<line(Vh[i,0])]); dSu=geo(su); dGi=geo(gi)
# ---- labbra: fasce lungo i giri della maglia, dalla mezzeria all'angolo ----
quad=collections.defaultdict(list)
for q,f in enumerate(FQ):
    for i in f: quad[i].append(q)
def giro(a,b): # segue lo stesso filo: al vertice b continua dalla parte opposta
    L=[a,b]
    while len(L)<60:
        p,c=L[-2],L[-1]; vic=[j for j in adj[c] if j!=p and not any(p in FQ[q] and j in FQ[q] for q in quad[c])]
        if len(vic)!=1 or vic[0] in L: break
        L.append(vic[0])
    return L
lab=[]
for m in (362,455,466,467,509,468,474,523,520,540,493,494,513,495,496,492,5337,491):
    if m not in nw: continue
    a=nw[m]; r=[j for j in adj[a] if not sp0[j]]
    for b in r:
        L=giro(a,b); lab.append((m,L)); print(m,len(L),'fine',Vh[L[-1]].round(3), int(ids[L[-1]]))
np.savez('testa0.npz',ids=ids,TH=TH,Vh=Vh,vh=vh,dSu=dSu,dGi=dGi,su=su,gi=gi,isB=np.array(isB)); 
import pickle; pickle.dump((FQ,adj,sp0,lab,ids,nw,isB),open('testa0.pkl','wb'))
