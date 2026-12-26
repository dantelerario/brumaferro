"""Mano: dalla stessa maglia CC0. Assi: u dal polso alle dita, v dorso (+) e palmo (-), w verso il pollice. Tre ossa per mano: falangi, punte, pollice."""
import sys,json,base64,numpy as np,collections,re
src=open('esporta.py').read(); I0=src.index('def riduci('); I1=src.index('P0=Pb[0]; imp='); 
from mh import *; from ras import vedi; from PIL import Image; import heapq, numba as nb; import scipy.sparse as sp
exec(src[src.index('@nb.njit(parallel=True)\ndef ao'):src.index('VM=mix({')])
J=lambda k: V[sorted(set(sum(F0['joint-l-'+k],[])))].mean(0)
def somma2(d): return sum(w*(tg('armslegs/l-hand-'+k)+tg('armslegs/r-hand-'+k)) for k,w in d.items())
VM=mix({'macrodetails/caucasian-male-young':1,'macrodetails/universal-male-young-averagemuscle-averageweight':.6,'macrodetails/universal-male-young-maxmuscle-averageweight':.4}); VF=mix({'macrodetails/caucasian-female-young':1,'macrodetails/universal-female-young-averagemuscle-averageweight':1}); VM=VM+somma2({'fingers-distance-decr':.9}); VF=VF+somma2({'fingers-distance-decr':.9,'fingers-diameter-decr':.25})
out={}
def telaio(V_):
    global V; V=V_; W=J('hand'); M=[J(f'finger-{f}-1') for f in (2,3,4,5)]; a=np.mean(M,0)-W; a/=np.linalg.norm(a); w=M[0]-M[3]; w-=a*(w@a); w/=np.linalg.norm(w); v=np.cross(w,a); R=np.stack([a,v,w]); 
    if (R@(J('finger-3-4')-J('finger-3-1')))[1]>0: v=-v; R=np.stack([a,v,w])
    return W,R
W,R=telaio(VM); Q=(VM-W)@R.T; print('palmo',np.linalg.det(R)); mc=[(J(f'finger-{f}-{k}')-W)@R.T for f in (1,2,3,4,5) for k in (1,2,3,4)]; mc=np.array(mc).reshape(5,4,3); print(mc.round(2)[[0,1,2,4]])
B=F0['body']; c=np.array([Q[f].mean(0) for f in B]); keep=[f for f,q in zip(B,c) if -.42<q[0]<2.2 and abs(q[1])<.75 and abs(q[2])<1.0 and VM[f[0],0]>2.5]
# solo la componente attaccata alla mano
adj=collections.defaultdict(set)
for f in keep:
    for a in f: adj[a]|=set(f)
s=[min((x for f in keep for x in f),key=lambda i:-Q[i,0])]; vis={s[0]}
while s:
    x=s.pop()
    for y in adj[x]-vis: vis.add(y); s.append(y)
keep=[f for f in keep if f[0] in vis]; ids=np.array(sorted(vis)); nw={i:k for k,i in enumerate(ids)}; n=len(ids); T=tris([[nw[i] for i in f] for f in keep]); P=Q[ids]; print('mano',n,len(T))
Wf,Rf=telaio(VF); PF=((VF-Wf)@Rf.T)[ids]; lm=np.linalg.norm(mc[2,0])+np.linalg.norm(mc[2,3]-mc[2,0]); 
sst=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# pesi: ogni vertice al dito più vicino, poi quanto è avanti lungo il dito
def lungo(p,poly):
    best=(1e9,0)
    for k in range(3):
        a,b=poly[k],poly[k+1]; d=b-a; t=np.clip((p-a)@d/(d@d),-1 if k==0 else 0,2 if k==2 else 1); r=np.linalg.norm(p-a-d*np.clip(t,0,1)); 
        if r<best[0]-1e-9: best=(r,k+t)
    return best
d1=np.zeros(n);d2=np.zeros(n);po=np.zeros(n)
for i in range(n):
    D=[lungo(P[i],mc[f]) for f in range(5)]; f=int(np.argmin([d[0] for d in D])); r,t=D[f]
    if f==0: po[i]=sst(-.15,.65,t) if P[i,2]>.1 else 0
    else: x=sst(-.32,.38,t); y=sst(.72,1.28,t); d1[i]=x*(1-y); d2[i]=x*y
tn=[[] for _ in range(n)]
for t in T:
    for a in t: tn[a]+=list(t)
for _ in range(3):
    for q in (d1,d2,po): q[:]=np.array([.5*q[i]+.5*np.mean(q[tn[i]]) for i in range(n)])
N=normals(P,T); fl=(N@np.zeros(3)); A=P[T]; AO=ao(P,N,A[:,0],A[:,1],A[:,2],64)
sp0=np.zeros(n,bool); ns=dict(np=np,heapq=heapq,collections=collections,n=n,sp0=sp0); exec(src[I0:I1],ns); riduci=ns['riduci']
imp=np.zeros(n)+.05; T1=riduci(T,1000,P,imp); T2=riduci(T1,250,P,imp); T3=riduci(T2,84,P,imp); print(len(T),len(T1),len(T2),len(T3))
mcm=mc[1:,0].mean(0); pip=mc[1:,1].mean(0); 
b64=lambda a: base64.b64encode(a.tobytes()).decode(); i16=lambda a: np.round(a*5000).astype(np.int16); u8=lambda a: np.round(np.clip(a,0,1)*255).astype(np.uint8)
o={'n':n,'p':[b64(i16(P)),b64(i16(PF))],'w':b64(np.concatenate([u8(d1),u8(d2),u8(po),u8(AO)])),'tri':[b64(t.astype(np.uint16)) for t in (T,T1,T2,T3)],'noc':mcm.round(4).tolist(),'pip':pip.round(4).tolist(),'pol':mc[0,1].round(4).tolist(),'pod':(mc[0,3]-mc[0,1]).round(4).tolist()}
js="// Mano sinistra: maglia anatomica di MakeHuman (CC0). Generata da tools/volti/mano.py: non modificare a mano.\n// Decimetri: u dal polso alle dita, v dorso e palmo, w verso il pollice. w: pesi di falangi, punte, pollice e ombra d'ambiente. noc, pip, pol: perni; pod: direzione del pollice.\nexport const MANO = "+json.dumps(o,separators=(',',':'))+";\n"
open(sys.argv[1],'w').write(js); print(len(js)//1024,'KB',mcm,pip)
V3=np.stack([P[:,0],P[:,1],P[:,2]],1); col=np.clip(np.stack([.3+.7*d1,.3+.7*d2,.3+.7*po],1),0,1)
def lato(yaw,pitch): return vedi(V3,T,N,col,yaw=yaw,pitch=pitch,c=(.8,-.1,0),s=230,W=520,H=420)[0]
Image.fromarray(np.vstack([np.hstack([lato(0,0),lato(3.14,0)]),np.hstack([lato(0,1.57),lato(0,-1.57)])])).save('/tmp/mano.png')
