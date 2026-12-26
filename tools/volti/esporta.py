import pickle,json,base64,heapq,sys,numpy as np,numba as nb
from mh import *; from prova_t import somma; from tipi import *; from ras import vedi
from scipy.spatial import cKDTree; import scipy.sparse as sp, scipy.sparse.linalg as sla; from PIL import Image
FQ,adj,sp0,lab,ids,nw,isB=pickle.load(open('testa0.pkl','rb')); Z=np.load('testa0.npz'); Vh=Z['Vh']; vh=Z['vh']; su,gi=Z['su'],Z['gi']; n=len(ids); TH=tris(FQ)
tB=np.repeat(np.array(isB),[len(f)-2 for f in FQ])
OCC=np.array([3.0,10.75,7.45]); ZG=1.17; eF=sorted(set(sum(F0['helper-l-eye'],[])))
sst=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def occhio(V): s=V[eF]; return (s.min(0)+s.max(0))/2
Vb=[V0+somma(b) for b in BASE]; KX=[OCC[0]/occhio(V)[0] for V in Vb]; SC=[]
for V in Vb: # mento a quota zero
    e=occhio(V); c=V[ids][sp0&vh]; c=c[(c[:,2]>e[2]-.05)&(c[:,1]<e[1]-.9)]; SC.append(10.75/(e[1]-c[:,1].min()))
SC=[9.7,10.2]; print('scale',SC,KX)
def Tr(V,f):
    e=occhio(V); P=V[ids]; k=SC[f]; o=np.stack([P[:,0]*KX[f],(P[:,1]-e[1])*k+OCC[1],(P[:,2]-e[2])*k+OCC[2]],1); o[:,0]+=(OCC[0]-e[0]*KX[f])*np.clip(o[:,0]/OCC[0],0,1)
    o[:,1]+=.085*np.maximum(0,o[:,1]-13)*sst(13,16,o[:,1]); q=o-OCC; r=np.hypot(q[:,0],q[:,1]); g=1+(ZG-1)*np.exp(-(r/2.4)**2)*sst(-3,-.5,q[:,2]); o=OCC+q*g[:,None]; o[sp0,0]=0; return o
Pb=[Tr(Vb[f],f) for f in (0,1)]; RO=np.median(np.linalg.norm(Pb[0][np.r_[su,gi]]-OCC,axis=1)); print('raggio occhio',RO, 'cima',Pb[0][:,1].max(),Pb[1][:,1].max(),'larghezza',Pb[0][:,0].max())
D=[('t%d%d'%(f,k),f,Tr(Vb[f]+somma(TIPI[f][k]),f)-Pb[f]) for f in (0,1) for k in range(1,5)]+[('p_'+p,0,Tr(Vb[0]+somma(POPOLI[p]),0)-Pb[0]) for p in POPOLI]
# ---- (u,v) lisciati ----
_u=np.load('uv.npz'); uvd=dict(zip(_u['k'].tolist(),_u['v'])); UV=np.zeros((n,2)); kn=np.zeros(n,bool)
for i,k in nw.items():
    if i in uvd: UV[k]=uvd[i]; kn[k]=True
t=cKDTree(Vh[kn]); UV[~kn]=UV[kn][t.query(Vh[~kn])[1]]
fis=np.zeros(n,bool); fis[su]=fis[gi]=True
for _,L in lab: fis[L]=True
W=np.zeros((n,n),np.float32)
for i in range(n): W[i,adj[i]]=1/len(adj[i])
W=sp.csr_matrix(W)
for _ in range(14):
    q=W@UV; q[sp0,0]=UV[sp0,0]; UV=np.where(fis[:,None],UV,.4*UV+.6*q)
UV[sp0&(UV[:,0]<6),0]=0; UV[sp0&(UV[:,0]>6),0]=13
# ---- maschere ----
lip=np.zeros((n,2)); O=[362,455,466,467,509,468,474,523,520]
for r,m in enumerate(O):
    L=next(L for mm,L in lab if mm==m); v=.3 if r==0 else 1
    for j,i in enumerate(L): lip[i,0 if j<10 else 1]=max(lip[i,0 if j<10 else 1],v)
for t in TH[tB]:
    for i in t:
        if not lip[i].any(): lip[i]=0
dSu,dGi=Z['dSu'],Z['dGi']; E3=np.array([.29375,8.22065,1.30385]); vE=np.linalg.norm(Vh-E3,axis=1)<.5
lashS=np.where(vE,np.exp(-(dSu/.012)**2),0); lashG=np.where(vE,np.exp(-(dGi/.010)**2),0); lin=8.189+(8.195-8.189)*(Vh[:,0]-.204)/(.23)
omb=np.where(vE&(Vh[:,1]>lin-.01),np.exp(-(dSu/.075)**2),0)
or_=((abs(Vh[:,0])>.70)&(Vh[:,1]>7.7)&(Vh[:,1]<8.55)&(Vh[:,2]<.66)&(Vh[:,2]>.28)&(np.hypot((Vh[:,1]-8.02)/.33,(Vh[:,2]-.46)/.17)<1.15)).astype(float); ore=or_*(sst(.705,.80,Vh[:,0])*.5+.5)*sst(7.95,8.3,Vh[:,1])
# ---- ombra d'ambiente ----
@nb.njit(parallel=True)
def ao(P,N,A,B_,C,R):
    o=np.zeros(len(P))
    for i in nb.prange(len(P)):
        n=N[i]; a=np.array([0.,1.,0.]) if abs(n[1])<.9 else np.array([1.,0.,0.]); u=np.cross(a,n); u/=np.sqrt((u*u).sum()); v=np.cross(n,u); s=0.; p=P[i]+n*.006
        for r in range(R):
            z=np.sqrt(1-(r+.5)/R); q=np.sqrt(1-z*z); f=r*2.399963; d=u*(np.cos(f)*q)+v*(np.sin(f)*q)+n*z; m=1e9
            for t in range(len(A)):
                e1=B_[t]-A[t]; e2=C[t]-A[t]; hx=d[1]*e2[2]-d[2]*e2[1];hy=d[2]*e2[0]-d[0]*e2[2];hz=d[0]*e2[1]-d[1]*e2[0]; a_=e1[0]*hx+e1[1]*hy+e1[2]*hz
                if abs(a_)<1e-12: continue
                sx=p[0]-A[t,0];sy=p[1]-A[t,1];sz=p[2]-A[t,2]; uu=(sx*hx+sy*hy+sz*hz)/a_
                if uu<0 or uu>1: continue
                qx=sy*e1[2]-sz*e1[1];qy=sz*e1[0]-sx*e1[2];qz=sx*e1[1]-sy*e1[0]; vv=(d[0]*qx+d[1]*qy+d[2]*qz)/a_
                if vv<0 or uu+vv>1: continue
                w=(e2[0]*qx+e2[1]*qy+e2[2]*qz)/a_
                if 1e-4<w<m: m=w
            s+=1. if m>.9 else (m/.9)**.6
        o[i]=s/R
    return o
VM=mix({'macrodetails/caucasian-male-young':1,'macrodetails/universal-male-young-averagemuscle-averageweight':1}); mir=lambda P:P*np.array([-1,1,1]); TE=tris(F0['helper-l-eye']+F0['helper-r-eye'])
FT=np.vstack([TH[~tB],TH[~tB][:,::-1]+n]); FP=np.vstack([Vh,mir(Vh)]); NN=normals(FP,np.vstack([TH,TH[:,::-1]+n]))[:n]
AA=np.vstack([FP[FT].reshape(-1,3),VM[TE].reshape(-1,3)]).reshape(-1,3,3); AO=ao(Vh,NN,AA[:,0],AA[:,1],AA[:,2],72); AO=np.clip(.6*AO+.4*(W@AO),0,1); print('ao',np.percentile(AO,[5,50,95]).round(2))
# ---- pesi: si risolve una superficie liscia fra i punti fermi ----
def liscio(uno,zero):
    x=np.zeros(n); f=uno|zero; x[uno]=1; L=sp.identity(n)-W; fr=~f; A=L[fr][:,fr]; b=-(L[fr][:,f]@x[f]); x[fr]=sla.spsolve(A.tocsc(),b); return np.clip(x,0,1)
y,z,x=Vh[:,1],Vh[:,2],Vh[:,0]; labS=np.zeros(n,bool); labG=np.zeros(n,bool)
for m,L in lab[:9]:
    labS[L[:9]]=True; labG[L[11:]]=True
boc=np.zeros(n,bool); boc[TH[tB].ravel()]=True; boc&=~vh
uno=labG|((y<7.33)&(y>7.02)&(z>1.2)&vh)|((y<7.30)&(y>7.08)&(z>.75)&(x>.3)&vh)|(boc&(y<7.49)); zero=labS|((y>7.62)&(z>.9))|(y>8)|(y<6.92)|(or_>0)|((z<.45)&(y>7.45))|(z<.25)|(boc&(y>7.52)); uno&=~zero
jaw=liscio(uno,zero)
rl=np.zeros(n,bool); rl[su]=True; inn=(~vh)&(np.linalg.norm(Vh-E3,axis=1)<.4); rl|=inn&(y>lin+.004); zl=(dSu>.085)|(y<lin-.004); zl[gi]=True; tap=np.sin(np.pi*np.clip((x-.204)/(.433-.204),0,1))**.5
rl&=~zl; lid=liscio(rl,zl&~rl)*np.where(vE,tap,0)
bro=np.exp(-((y-8.40)/.10)**2)*sst(.05,.16,x)*(1-sst(.5,.62,x))*(z>1.1)*(1-lid)
# ---- dettagli minori: si fondono i vertici meno importanti ----
def riduci(T,meta,P,imp):
    T=[tuple(t) for t in T]; vt=[set() for _ in range(n)]
    for k,t in enumerate(T):
        for i in t: vt[i].add(k)
    Q=np.zeros((n,4,4)); al=[True]*len(T)
    for t in T:
        a,b,c=P[list(t)]; m=np.cross(b-a,c-a); ar=np.linalg.norm(m); m=m/(ar+1e-12); p=np.r_[m,-m@a]; q=np.outer(p,p)*ar
        for i in t: Q[i]+=q
    ec=collections.Counter()
    for t in T:
        for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])): ec[(min(a,b),max(a,b))]+=1
    bor=np.zeros(n,bool)
    for (a,b),c in ec.items():
        if c==1: bor[a]=bor[b]=True
    pr=lambda i:(bor[i] and not sp0[i])
    def costo(a,b): # a va su b
        if sp0[a] and not sp0[b]: return None
        if pr(a) and not pr(b): return None
        h=np.r_[P[b],1]; return h@(Q[a]+Q[b])@h*(1+imp[a]*40)+1e-7*np.linalg.norm(P[a]-P[b])*(1+imp[a]*30)
    H=[]; ver=[0]*n; vivo=[True]*n
    def metti(i):
        v=set(j for k in vt[i] for j in T[k])-{i}
        for j in v:
            for a,b in ((i,j),(j,i)):
                c=costo(a,b)
                if c is not None: heapq.heappush(H,(c,a,b,ver[a],ver[b]))
    for i in range(n):
        if vt[i]: metti(i)
    cnt=len(T)
    while cnt>meta and H:
        c,a,b,va,vb=heapq.heappop(H)
        if not vivo[a] or not vivo[b] or va!=ver[a] or vb!=ver[b]: continue
        com=[k for k in vt[a] if b in T[k]]; ok=True
        na=set(j for k in vt[a] for j in T[k]); nb_=set(j for k in vt[b] for j in T[k])
        if len((na&nb_)-{a,b})>len(com): continue
        for k in vt[a]:
            if k in com: continue
            t=T[k]; o=P[list(t)]; m=np.cross(o[1]-o[0],o[2]-o[0]); t2=[b if i==a else i for i in t]; q=P[t2]; m2=np.cross(q[1]-q[0],q[2]-q[0])
            if m@m2<.35*np.linalg.norm(m)*np.linalg.norm(m2)+1e-14: ok=False; break
        if not ok: continue
        for k in com:
            for i in T[k]: vt[i].discard(k)
            al[k]=False; cnt-=1
        for k in list(vt[a]): T[k]=tuple(b if i==a else i for i in T[k]); vt[b].add(k)
        vt[a].clear(); vivo[a]=False; Q[b]+=Q[a]; toc=set(j for k in vt[b] for j in T[k])|{b}
        for j in toc: ver[j]+=1
        for j in toc: metti(j)
    return np.array([T[k] for k in range(len(T)) if al[k]])
import collections
P0=Pb[0]; imp=np.clip(lashS+lashG+lip.max(1)*.6,0,1)+.25*np.exp(-((P0[:,0]/2.6)**2+((P0[:,1]-7.5)/2.5)**2))*(P0[:,2]>6); imp[fis&vE]=np.maximum(imp[fis&vE],.6)
T0=TH; Tv=TH[~tB]; T1=riduci(Tv,1050,P0,imp); T2=riduci(T1,330,P0,imp*.4); print('triangoli',len(T0),len(T1),len(T2))
# ---- griglia (u,v) -> tre vertici: serve a posare barba e sopracciglia ----
uv=UV; gu=np.arange(0,13.01,.5); gv=np.arange(0,24.01,.5); GI=[];GW=[]; TT=Tv[(or_[Tv].max(1)==0)]; a,b,c=uv[TT[:,0]],uv[TT[:,1]],uv[TT[:,2]]; de=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]); de[abs(de)<1e-9]=1e9; tu=cKDTree(uv[vh&(or_==0)]); vi=np.where(vh&(or_==0))[0]
for gg in gu:
    for hh in gv:
        l1=((b[:,1]-c[:,1])*(gg-c[:,0])+(c[:,0]-b[:,0])*(hh-c[:,1]))/de; l2=((c[:,1]-a[:,1])*(gg-c[:,0])+(a[:,0]-c[:,0])*(hh-c[:,1]))/de; l3=1-l1-l2; k=np.argmax(np.minimum(np.minimum(l1,l2),l3))
        if min(l1[k],l2[k],l3[k])>-.02: GI.append(TT[k]); GW.append([l1[k],l2[k],l3[k]])
        else:
            d,q=tu.query([gg,hh],k=3); w=1/(d+.05); GI.append(vi[q]); GW.append(w/w.sum())
GI=np.array(GI); GW=np.clip(np.array(GW),0,1); GW/=GW.sum(1,keepdims=True)
# ---- scrittura ----
b64=lambda a: base64.b64encode(a.tobytes()).decode(); i16=lambda a: np.round(a*1000).astype(np.int16); u8=lambda a: np.round(np.clip(a,0,1)*255).astype(np.uint8)
o={'n':n,'ro':round(float(RO),4),'base':[b64(i16(p)) for p in Pb],'uv':b64(np.round(UV*[18,10]).clip(0,255).astype(np.uint8)),'mas':b64(np.concatenate([u8(q) for q in (lip[:,0],lip[:,1],lashS,lashG,omb,ore,AO,jaw,lid,bro,or_,boc.astype(float))])),'tri':[b64(t.astype(np.uint16)) for t in (T0,T1,T2)],'gi':b64(GI.astype(np.uint16)),'gw':b64(u8(GW)),'d':{}}
for k,f,d in D: m=abs(d).max(); o['d'][k]=[round(float(m),4),b64(np.round(d/m*127).astype(np.int8))]
js="// Testa: maglia anatomica di MakeHuman (makehumancommunity.org, pubblico dominio CC0), rifatta nelle proporzioni del gioco. Generata da tools/volti/esporta.py: non modificare a mano.\n// Mezza testa in centesimi di millimetro dal mento; d: tipi di volto (t) e popoli (p) come spostamenti; mas: maschere per la pittura e pesi delle ossa.\nexport const TESTA = "+json.dumps(o,separators=(',',':'))+";\n"
open(sys.argv[1],'w').write(js); print(len(js)//1024,'KB')
np.savez('fin.npz',P0=Pb[0],P1=Pb[1],T0=T0,T1=T1,T2=T2,jaw=jaw,lid=lid,bro=bro,AO=AO,lip=lip,lashS=lashS,omb=omb,ore=ore,UV=UV)
col=lambda a,b=None,c=None: np.stack([.25+.75*a,.25+.75*(b if b is not None else a*0),.25+.75*(c if c is not None else a*0)],1)
ims=[]
for cc in (col(AO,AO,AO),col(lip[:,0],lip[:,1],lashS+lashG),col(jaw,lid,bro),col(omb,ore,or_)):
    N=normals(Pb[0]/9.2,T0); ims.append(vedi(Pb[0]/9.2,T0,N,np.clip(cc,0,1),yaw=.6,c=(.35,1.1,.6),s=330,W=560,H=800)[0])
Image.fromarray(np.hstack(ims)).save('/tmp/mas.png')
