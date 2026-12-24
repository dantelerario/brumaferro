import numpy as np, cv2, sys
from scipy.spatial import cKDTree
N=512
rs=np.random.RandomState(7)
fx=np.fft.fftfreq(N)*N; FX,FY=np.meshgrid(fx,fx); FR=np.hypot(FX,FY)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); U=xx/N; Vv=yy/N
def nrm(a): a=a-a.min(); return a/(a.max()+1e-9)
def noise(f0,slope=1.6,ax=1.0,ay=1.0,hi=None,seed=None):
    r=np.random.RandomState(seed) if seed is not None else rs
    w=np.fft.fft2(r.randn(N,N)); R=np.hypot(FX/ax,FY/ay)
    a=np.where(R<f0,0.0,(np.maximum(R,1e-3)/f0)**-slope); a=np.where(R<f0,(R/f0)**2,a)
    if hi: a*=np.exp(-(R/hi)**2)
    a[0,0]=0; n=np.real(np.fft.ifft2(w*a)); return n/(n.std()+1e-9)
def n01(*a,**k): return np.clip(noise(*a,**k)*.2+.5,0,1)
def worley(n,seed=1,k=2,ay=1.0,jit=None):
    r=np.random.RandomState(seed); p=r.rand(n,2)*[N,N*ay]
    t=cKDTree(p,boxsize=[N,N*ay]); d,i=t.query(np.stack([xx.ravel(),(yy*ay).ravel()%(N*ay)],1),k=k)
    return [d[:,j].reshape(N,N) for j in range(k)],i.reshape(N,N,k),p
def warp(a,dx,dy): return cv2.remap(a.astype(np.float32),((xx+dx)%N).astype(np.float32),((yy+dy)%N).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def blur(a,s): 
    p=int(s*3)+2; b=cv2.copyMakeBorder(a.astype(np.float32),p,p,p,p,cv2.BORDER_WRAP); return cv2.GaussianBlur(b,(0,0),s)[p:-p,p:-p]
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def kuwa(img,r):
    p=r*2+2; b=cv2.copyMakeBorder(img.astype(np.float32),p,p,p,p,cv2.BORDER_WRAP); k=(r+1,r+1)
    m=cv2.boxFilter(b,-1,k,anchor=(0,0)); g=b.mean(2) if b.ndim==3 else b; mg=cv2.boxFilter(g,-1,k,anchor=(0,0)); s=cv2.boxFilter(g*g,-1,k,anchor=(0,0))-mg*mg
    best=None;bs=None
    for dy in (0,r):
        for dx in (0,r):
            ms=np.roll(m,(dy,dx),(0,1)); ss=np.roll(s,(dy,dx),(0,1))
            if best is None: best,bs=ms.copy(),ss.copy()
            else:
                w=ss<bs; best[w]=ms[w]; bs=np.where(w,ss,bs)
    return best[p:-p,p:-p]
layers=[]
def add(name,H,C,depth=1.0,rough=.85,paint=3,ao=.55,edge=.5,rv=0):
    H=H.astype(np.float32)
    if C.ndim==2: C=np.repeat(C[...,None],3,2)
    lo=blur(H,7); cav=np.clip((lo-H)*2.2,0,1); ed=np.clip((H-blur(H,2.2))*4.,0,1)
    C=C*(1-cav*ao)[...,None]*(1+ed*edge)[...,None]
    if paint: C=C*.35+kuwa(C,paint)*.65
    C=C/C.reshape(-1,3).mean(0)*.5
    HB=blur(H,.8); gx=(np.roll(HB,-1,1)-np.roll(HB,1,1))*N/64*depth; gy=(np.roll(HB,-1,0)-np.roll(HB,1,0))*N/64*depth
    n=np.stack([-gx,gy,np.ones_like(gx)],2); n/=np.linalg.norm(n,axis=2,keepdims=True)
    R=np.clip(rough+(H-.5)*rv+ (n01(8)-.5)*.12,0.05,1)
    layers.append((name,np.clip(C,0,1),n,R,nrm(H)))
    print(len(layers)-1,name)
def tint(v,a,b): 
    a=np.array(a);b=np.array(b); return a+(b-a)*v[...,None]
# 0 pelle
h=n01(14,1.2)*.5+n01(3)*.5; add('skin',h,tint(n01(5),[.92,.86,.84],[1.02,1,.98]),.25,.6,2,.2,.2)
# 1 stoffa: trama + pennellate
w=.5+.25*np.sin(U*2*np.pi*64)*np.sin(Vv*2*np.pi*64)+.18*noise(24,1.2,.25,1).clip(-2,2)*.5+.2*noise(3).clip(-2,2)*.5
add('cloth',nrm(w),tint(n01(4,1.4,1,.4),[.82,.8,.84],[1.1,1.08,1.02])*(1+.05*np.sign(np.sin(U*2*np.pi*64)*np.sin(Vv*2*np.pi*64)))[...,None],.6,.92,3,.4,.3)
# 2 cuoio
(d,i,p)=worley(900,3); c=sm(0,5,d[1]-d[0]); cr=1-np.exp(-np.abs(noise(5,1.8))*9)
h=c*.35+cr*.45+n01(4)*.3; add('leather',nrm(h),tint(n01(4),[.72,.68,.66],[1.12,1.06,1.0])*(.75+.25*cr)[...,None],.7,.68,2,.6,.7,-.25)
# 3 maglia di ferro
s=24; X=U*s; Y=Vv*s*1.5; h=np.zeros((N,N)); 
for ox,oy in ((0,0),(.5,.5)):
    a=(X+ox)%1-.5; b=(Y+oy)%1-.5; r=np.hypot(a,b*.9); h=np.maximum(h,np.clip(1-np.abs(r-.36)/.15,0,1)*(.6+.4*(b>-.1)))
add('mail',h,.35+.75*h[...,None]*np.ones(3),1.5,.45,0,.7,.4)
# 4 metallo martellato e graffiato
(d,i,p)=worley(260,5); dm=np.clip(d[0]/18,0,1)**2; sc=np.clip(noise(40,.6,.05,1.4)-1.2,0,2)*.25+np.clip(noise(40,.6,1.2,.06)-1.6,0,2)*.25
h=1-dm*.35-sc*.4+n01(3)*.2; add('metal',nrm(h),tint(n01(3,1.2),[.78,.8,.86],[1.12,1.1,1.05])*(1+sc*.5)[...,None],.45,.42,2,.35,.6,-.5)
# 5 pelo
g=noise(20,1.5,1,.12); g2=noise(8,1.6,1,.2); h=nrm(warp(g*.6+g2*.6,noise(3)*7,noise(3)*3)); add('fur',h,tint(h,[.42,.4,.42],[1.4,1.36,1.28]),1.1,.95,2,.6,.6)
# 6 assi di legno
nb=6; k=np.floor(Vv*nb); t=Vv*nb-k; gap=sm(0,.045,t)*sm(0,.045,1-t); off=(k*.37%1); joint=np.minimum(np.abs(((U+off)*1)%1-.02),1); jn=sm(.0,.006,np.abs(((U+off)%1)-.5)); gr=noise(16,1.5,.05,1); gr=warp(gr,0,noise(3)*9); pl=np.array([.82,1.08,.93,1.12,.88,1.02])[k.astype(int)]
h=gap*jn*(.7+.12*np.clip(gr,-2,2)); knots=worley(9,8)[0][0]; kk=np.exp(-(knots/7)**2)
C=tint(np.clip(gr*.2+.5,0,1),[.66,.6,.56],[1.12,1.05,.98])*(pl*(.35+.65*gap*jn)*(1-.5*kk))[...,None]; nail=np.zeros((N,N))
for kk2 in range(nb):
    for xo in (.475,.525): 
        dx=np.abs(((U+kk2*.37)%1)-xo)*N; dy=np.abs(t-.5)*N/nb; q=(k==kk2)&(np.hypot(dx,dy)<4.2); nail[q]=1
C=C*(1-.6*nail)[...,None]; add('planks',h,C,1.6,.86,2,.6,.6)
# 7 muratura irregolare
rows=8; k=np.floor(Vv*rows+noise(2,2)*.05); k=k%rows; wv=noise(3,1.8)*.05; t=(Vv*rows+wv)%1; k=np.floor((Vv*rows+wv)%rows).astype(int)%rows
D=np.full((N,N),1.); ID=np.zeros((N,N),int); r=np.random.RandomState(4)
for row in range(rows):
    nx=r.randint(4,6); cuts=np.sort((np.arange(nx)+r.uniform(-.24,.24,nx)+(.5 if row%2 else 0))/nx%1); u=(U+noise(4,1.8,seed=row)*.004)%1; m=k==row
    j=np.searchsorted(cuts,u.ravel()).reshape(N,N)%nx; a=np.abs(u[...,None]-cuts); a=np.minimum(a,1-a).min(2)*rows*1.0; D[m]=a[m]; ID[m]=(j+row*7+1)[m]
e=np.minimum(D,np.minimum(t,1-t)); e=e+noise(14,1.4)*.022; face=sm(.0,.13,e); br=r.uniform(.72,1.2,200)[ID]; hu=r.uniform(-1,1,200)[ID]
crk=1-np.exp(-np.abs(noise(6,1.8))*14); h=face*(.62+.12*n01(6)+.22*(br-.7))*(.88+.12*crk)+.05*noise(30,1).clip(-2,2)*.3
C=np.stack([br*(1+.03*hu),br,br*(1-.035*hu)],2)*(.55+.45*face)[...,None]*(.86+.28*n01(5))[...,None]*(.86+.14*crk)[...,None]; moss=sm(.55,.8,n01(3,1.8)+.25*(1-face)); C=C*(1-moss[...,None]*.35)+np.array([.38,.46,.26])*moss[...,None]*.35
add('stone',h,C,2.2,.9,3,.65,.75)
# 8 paglia
g=noise(28,1.5,1.1,.07); g=warp(g,noise(4)*9,0); st=((Vv*5+noise(4)*.05+.5*0)%1); h=nrm(np.clip(g,-2.4,2.4))*.6+(1-st)*.5; add('thatch',nrm(h),tint(nrm(np.clip(g,-2,2)),[.5,.44,.36],[1.3,1.2,.98])*(.55+.45*sm(0,.3,1-st))[...,None],1.6,.97,2,.7,.6)
# 9 scandole
rows=10; k=np.floor(Vv*rows); t=Vv*rows-k; nx=9; u=U*nx+(k%2)*.5+noise(5)*.01; j=np.floor(u); f=u-j; e=np.minimum(f,1-f); r=np.random.RandomState(9); b=r.uniform(.66,1.24,400)[((j%nx)*13+k*31).astype(int)%400]; cut=(t>.93+.06*np.sin(j*3.1+k))
h=(t*.75+.15)*sm(0,.05,e)*(.8+.2*b); h=np.where(cut,.1,h); C=np.stack([b,b*.99,b*1.0],2)*(.45+.55*sm(0,.05,e)*sm(0,.3,t))[...,None]*(.85+.3*n01(12,1,1,.2))[...,None]; add('shingle',h,C,2.0,.85,2,.65,.7)
# 10 intonaco
crk=1-np.exp(-np.abs(noise(3,1.9))*22); h=.6+.12*noise(8,1.4)*.6+.25*crk; add('plaster',nrm(h),tint(n01(3,1.5),[.78,.74,.68],[1.08,1.06,1.02])*(.8+.2*crk)[...,None],.8,.95,4,.5,.4)
# 11 corteccia
g=np.abs(warp(noise(7,1.7,1,.2),noise(4)*8,noise(3)*10)); h=nrm(np.minimum(g,1.2))**.7; h=h*.85+.15*n01(24); add('bark',h,tint(h,[.36,.33,.32],[1.2,1.14,1.05]),2.6,.95,2,.6,.6)
# 12 erba (suolo)
g=noise(16,1.5); g=warp(g,noise(6)*10,noise(6)*10); h=nrm(np.clip(g*.6+noise(6)*.6,-2.5,2.5)); add('grass',h,tint(h,[.55,.6,.52],[1.22,1.2,1.0])*(1+.0*h)[...,None]*tint(n01(3),[1.06,.98,.9],[.96,1.02,1.0]),1.2,.97,3,.5,.4)
# 13 fango e ciottoli
(d,i,p)=worley(170,12); r=np.random.RandomState(3); rad=r.uniform(3,13,170)*(r.rand(170)>.45); peb=np.clip(1-(d[0]/np.maximum(rad[i[...,0]],.1))**2,0,1); b=r.uniform(.8,1.35,170)[i[...,0]]; g=n01(4,1.5); h=g*.5+np.sqrt(peb)*.5; C=tint(g,[.68,.64,.6],[1.1,1.06,1.0]); C=np.where(peb[...,None]>.02,(b*(.7+.4*peb))[...,None]*np.array([1.05,1.05,1.06]),C); add('dirt',nrm(h),C,1.6,.95,3,.6,.5)
# 14 roccia stratificata
st=Vv*7+noise(2,1.9)*.28+noise(7,1.7)*.07; f=st%1; k=np.floor(st)%7; ledge=sm(0,.18,f)*(1-.55*f); (d,i,p)=worley(46,21,2,.5); cr=sm(0,9,d[1]-d[0]); facet=r.uniform(.7,1.2,46)[i[...,0]]; h=ledge*.55+cr*.22+(facet-.7)*.4+.05*noise(20,1.2); b=np.array([.85,1.05,.95,1.15,.8,1.0,1.1])[k.astype(int)]
add('rock',nrm(h),(b*facet*(.5+.5*cr)*(.7+.4*ledge))[...,None]*tint(n01(3),[.96,.95,1.02],[1.06,1.02,.95]),2.6,.9,4,.6,.8)
# 15 neve
h=nrm(noise(3,2.2)+.25*noise(9,1.5,.5,1)); sp=(noise(60,.4)>2.7); add('snow',h,tint(h,[.86,.92,1.02],[1.05,1.05,1.05])+sp[...,None]*.2,.8,.7,4,.3,.2)
# 16 selciato
(d,i,p)=worley(74,31); e=(d[1]-d[0])/2+noise(10,1.4)*1.1; f=sm(.3,6,e); r=np.random.RandomState(6); b=r.uniform(.72,1.25,74)[i[...,0]]; hu=r.uniform(-1,1,74)[i[...,0]]; h=f*(.6+.3*(b-.7))+.06*n01(9); add('cobble',nrm(h),np.stack([b*(1+.025*hu),b,b*(1-.03*hu)],2)*(.5+.5*f)[...,None]*(.85+.3*n01(6))[...,None],2.4,.88,3,.65,.7)
# 17 torba, foglie e muschio
(d,i,p)=worley(420,41,2,1.7); r=np.random.RandomState(8); b=r.uniform(.6,1.3,420)[i[...,0]]; hu=r.uniform(-1,1,420)[i[...,0]]; f=sm(0,7,d[1]-d[0]); h=f*.4*b+n01(6)*.6; add('litter',nrm(h),np.stack([b*(1.05+.09*hu),b,b*(.94-.06*hu)],2)*(.55+.45*f)[...,None]*(.8+.4*n01(4))[...,None],1.5,.97,3,.55,.4)
# 18 osso / pietra liscia
crk=1-np.exp(-np.abs(noise(4,1.9))*26); h=.5+.2*n01(3)+.3*crk; add('bone',nrm(h),tint(n01(4),[.82,.78,.7],[1.08,1.06,1.0])*(.62+.38*crk)[...,None],.9,.75,3,.4,.5)
# 19 legno grezzo (venature lungo Y)
g=warp(noise(14,1.5,1,.06),noise(3)*12,0); h=nrm(np.clip(g,-2.2,2.2)); add('wood',h,tint(h,[.56,.5,.46],[1.2,1.12,1.02]),1.1,.82,2,.5,.5)
# 20 cenere / brughiera bruciata
cr=worley(120,51); f=sm(0,6,cr[0][1]-cr[0][0]); h=f*.4+n01(5)*.6; add('ash',nrm(h),tint(n01(4),[.7,.68,.7],[1.12,1.08,1.04])*(.6+.4*f)[...,None],1.3,.97,3,.5,.4)
# 21 mattoni sottili / filari (torri)
rows=14; wv=noise(4,1.8)*.04; k=np.floor((Vv*rows+wv)%rows).astype(int)%rows; t=(Vv*rows+wv)%1; nx=6; u=U*nx+(k%2)*.5+noise(6)*.02+.13*np.sin(k*2.1); j=np.floor(u); f=u-j; e=np.minimum(np.minimum(f,1-f)*1.7,np.minimum(t,1-t))+noise(16,1.3)*.025; fc=sm(.0,.15,e); r=np.random.RandomState(19); b=r.uniform(.7,1.22,500)[((j%nx)*17+k*29).astype(int)%500]; h=fc*(.6+.35*(b-.7)); add('brick',nrm(h),b[...,None]*(.54+.46*fc)[...,None]*(.85+.3*n01(6))[...,None]*np.array([1.,1.,1.]),1.9,.9,2,.65,.7)
C=np.concatenate([l[1] for l in layers]); Nn=np.concatenate([np.dstack([l[2][...,0]*.5+.5,l[2][...,1]*.5+.5,l[3]]) for l in layers])
out='tex/'
a=(np.clip(C,0,1)*255).astype(np.uint8)[...,::-1]; b=(np.clip(Nn,0,1)*255).astype(np.uint8)[...,::-1]
# due file per restare sotto i limiti di dimensione
cv2.imwrite(out+'color.webp',a,[cv2.IMWRITE_WEBP_QUALITY,86]); cv2.imwrite(out+'normal.webp',b,[cv2.IMWRITE_WEBP_QUALITY,88])
n=len(layers); g=np.zeros((4*260,6*260,3),np.uint8)
for i,l in enumerate(layers): g[(i//6)*260:(i//6)*260+256,(i%6)*260:(i%6)*260+256]=cv2.resize((np.clip(l[1],0,1)*255).astype(np.uint8)[...,::-1],(256,256),interpolation=cv2.INTER_AREA)
cv2.imwrite('/tmp/tex.jpg',g)
