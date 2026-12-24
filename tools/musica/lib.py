import subprocess,random,re,os,math,json
import numpy as np
from scipy.signal import fftconvolve,butter,sosfilt,lfilter
SR=44100
MODE=dict(dor=[0,2,3,5,7,9,10],eol=[0,2,3,5,7,8,10],mix=[0,2,4,5,7,9,10],ion=[0,2,4,5,7,9,11],fri=[0,1,3,5,7,8,10],lid=[0,2,4,6,7,9,11],arm=[0,2,3,5,7,8,11])
# (sintetizzatore, tipo, guadagno, pan, riverbero)
I=dict(arpa=('pluck',0,.95,-.25,.34),lira=('pluck',1,1.0,.2,.30),bouz=('pluck',2,.62,.35,.18),liuto=('pluck',3,0.855,0,.16),
 viol=('bow',0,1.209,.22,.34),tagel=('bow',1,0.828,-.18,.36),bassi=('bow',2,.70,0,.26),ghir=('bow',3,.62,.12,.22),archi=('bow',4,.58,0,.42),
 whis=('flute',0,1.282,.1,.40),low=('flute',1,1.625,-.08,.46),fla=('flute',2,1.418,.15,.36),
 piva=('pipe',0,0.837,-.12,.32),bord=('pipe',1,.9,0,.25),corno=('horn',0,.85,-.2,.55),lur=('horn',1,.9,.2,.5),ott=('horn',2,0.648,0,.5),
 co=('choir',0,1.6,0,.6),ca=('choir',1,1.5,0,.55),da=('choir',2,1.0,0,.65),du=('choir',3,.42,0,.7),gola=('choir',4,1.8,0,.4),
 bod=('drum',0,1.600,.05,.16),gran=('drum',1,.95,0,.30),tamb=('drum',2,1.650,-.3,.22),rul=('drum',3,0.975,.12,.30),son=('drum',4,1.350,.4,.16),passo=('drum',5,.8,-.1,.2),legno=('drum',6,.7,.4,.3),inc=('drum',7,1.1,.35,.5),mani=('drum',8,1.500,-.2,.28),
 camp=('bell',0,1.250,.1,.6),ice=('bell',1,0.990,.3,.6),cupa=('bell',2,1.0,-.1,.7),vento=('air',0,.8,0,.1),suss=('air',1,.6,0,.5),rimb=('air',2,1.0,0,.2))
SUST={'viol','tagel','archi','whis','low','fla','piva','corno','lur','ott','co','ca','da','du','gola','bassi','ghir'}
class Tk:
    def __init__(s,name,bpm,root,mode,seed=1,space='sala',lufs=-17,wet=1.0): s.name,s.bpm,s.root,s.mode,s.space,s.lufs,s.wet=name,bpm,root,MODE[mode],space,lufs,wet; s.ev=[]; s.R=random.Random(seed); s.end=0; s.warp=[]
    def t(s,b): 
        t=b*60/s.bpm
        for b0,extra in s.warp:
            if b>b0: t+=extra*60/s.bpm*min(1,(b-b0))
        return t
    def m(s,d,acc=0): return s.root+s.mode[(d-1)%7]+12*((d-1)//7)+acc
    @staticmethod
    def f(m): return 440*2**((m-69)/12)
    def n(s,i,b,d,midi,v=.7,pan=None,send=None,leg=0,frm=0,x=0,g=1,hum=.007):
        k,ty,g0,p0,s0=I[i]; t=max(0,s.t(b)+s.R.gauss(0,hum)+.05); dd=max(.03,s.t(b+d)-s.t(b)); s.ev.append((t,f"{k} {ty} {t:.4f} {dd:.4f} {(s.f(midi) if midi<=140 else midi):.3f} {min(1,v*(1+s.R.gauss(0,.05))):.3f} {p0 if pan is None else pan} {(s0 if send is None else send)*s.wet:.3f} {leg} {s.f(frm) if frm else 0:.3f} {x} {g0*g:.3f}")); s.end=max(s.end,b+d)
    def mel(s,i,b,txt,v=.7,oct=0,g=1,pan=None,send=None,x=0,art=.97,leg=True,dbl=None,hum=.007):
        """grado:durata con abbellimenti: ^ acciaccatura, ~ gruppetto, . staccato, > accento, / scivolata; r pausa; b# alterazioni"""
        last=1.; prev=None
        for tok in txt.replace('|',' ').split():
            mt=re.match(r'^(r|[b#]?-?\d+)([\^~.>/]*)(?::([\d.]+))?$',tok); assert mt,tok
            h,orn,du=mt.groups(); du=float(du) if du else last; last=du
            if h=='r': b+=du; prev=None; continue
            acc=0
            if h[0] in 'b#': acc=-1 if h[0]=='b' else 1; h=h[1:]
            dg=int(h); mi=s.m(dg,acc)+12*oct; vv=v*(1.18 if '>' in orn else 1); L=(leg and i in SUST); dd=du*art
            if '.' in orn: dd=du*.45
            lg=1 if (L and prev is not None and prev!=mi) else 0
            bb=b; sec=60/s.bpm; cut=.055/sec
            if '~' in orn and du*sec>.26: # nota, taglio sopra, nota, tocco sotto, nota
                up,dn=s.m(dg+1)+12*oct,s.m(dg-1)+12*oct; p=du/3 if du*sec<.75 else .2/sec; seq=[(mi,p),(up,cut),(mi,p-cut),(dn,cut),(mi,du-2*p-cut)]
                pr=prev
                for q,(mm,l) in enumerate(seq):
                    if l<=0: continue
                    s.n(i,bb,l*(art if q==4 else 1),mm,vv*(1 if q in(0,2,4) else .8),pan,send,1 if (pr is not None and pr!=mm and L) else 0,pr or 0,x,g,0); bb+=l; pr=mm
            else:
                if '^' in orn and du*sec>.12:
                    up=s.m(dg+1)+12*oct; s.n(i,bb,cut,up,vv*.75,pan,send,lg,prev or 0,x,g,0); bb+=cut; dd-=cut; lg=1 if L else 0; prev=up
                if '/' in orn: lg=1; prev=s.m(dg-1)+12*oct
                s.n(i,bb,dd,mi,vv,pan,send,lg,prev or 0,x,g,hum if lg==0 else 0)
            if dbl is not None: s.n(i,b,dd,s.m(dg+dbl)+12*oct if isinstance(dbl,int) else dbl,vv*.7,pan,send,0,0,x,g*.7)
            prev=mi if '.' not in orn else None; b+=du
        return b
    def prog(s,txt):
        o=[]
        for tok in txt.replace('|',' ').split():
            mt=re.match(r'^(-?\d+)([osM]?)(?::([\d.]+))?$',tok); d,k,du=mt.groups(); o.append((int(d),k,float(du) if du else o[-1][2]))
        return o
    def tri(s,d,k): return [d,d+4] if k=='o' else [d,d+3,d+4] if k=='s' else [d,d+2,d+4]
    def harm(s,txt,bar,kind='',end=1,half=False):
        """armonizza una melodia: un accordo per battuta, il più consonante con le note tenute e con un passo naturale dal precedente"""
        bars=[]; b=0.; last=1.
        for tok in txt.replace('|',' ').split():
            h,o,du=re.match(r'^(r|[b#]?-?\d+)([\^~.>/]*)(?::([\d.]+))?$',tok).groups(); du=float(du) if du else last; last=du
            if h!='r':
                acc=-1 if h[0]=='b' else 1 if h[0]=='#' else 0; pc=s.m(int(h.lstrip('b#')),acc)%12; t=b; r=du
                while r>1e-6:
                    k=int(t/bar+1e-6); l=min(r,(k+1)*bar-t); 
                    while len(bars)<=k: bars.append([])
                    bars[k].append((pc,l,t-k*bar)); t+=l; r-=l
            b+=du
        n=int(round(b/bar)); bars+=[[] for _ in range(n-len(bars))]; D=[d for d in range(1,8) if (s.m(d+4)-s.m(d))%12==7]
        def cost(d,B):
            P=[s.m(q)%12 for q in s.tri(d,kind)]; c=0
            for pc,l,t in B:
                w=l*(1.5 if t<1e-6 else 1)
                if pc in P: c-=.25*w
                else: c+=w*(2.6*min(1,l/ (bar*.25)) if any((pc-p)%12 in(1,11) for p in P) else .8)
            return c+(0 if d in(1,4,5) else .10*bar)
        TR=lambda a,b: (.16 if a==b else 0 if (b-a)%7 in(3,4) else .05 if (b-a)%7 in(1,6) else .1)*bar
        best=[{d:(cost(d,bars[0])+(0 if d==1 else bar),[d]) for d in D}]
        for k in range(1,n):
            cur={}
            for d in D:
                x=min(((v+TR(p,d),pa) for p,(v,pa) in best[-1].items()),key=lambda z:z[0]); cur[d]=(x[0]+cost(d,bars[k])+(bar*2 if k==n-1 and end and d!=end else 0),x[1]+[d])
            best.append(cur)
        pa=min(best[-1].values(),key=lambda z:z[0])[1]; return ' '.join(f'{d}{kind}:{bar}' for d in pa)
    def pad(s,i,b,txt,v=.5,lo=52,hi=70,nv=3,g=1,x=0,send=None,spread=.5,art=1.0):
        prev=None
        for d,k,du in s.prog(txt):
            pcs={(s.m(q)+(1 if k=='M' and j==1 and (s.m(q)-s.m(d))%12==3 else 0))%12 for j,q in enumerate(s.tri(d,k))}; C=[m for m in range(lo,hi+1) if m%12 in pcs]
            if prev is None: st=max(1,len(C)//nv); V=[C[min(len(C)-1,q*st)] for q in range(nv)]
            else:
                V=[]; 
                for p in prev:
                    c=min(C,key=lambda m:(abs(m-p)+(50 if m in V else 0),m)); V.append(c)
            V=sorted(V)
            gp={"ca":.5,"co":.55,"archi":.62,"da":.6,"ott":.7}.get(i,1)
            for q,mm in enumerate(V): s.n(i,b,du*art,mm,v,(q/(max(1,len(V)-1))-.5)*2*spread,send,0,0,x,g*gp,.02)
            prev=V; b+=du
        return b
    def arp(s,i,b,txt,pat,step,base,v=.55,g=1,pan=None,send=None,rep=None,acc=(0,),ring=2.2,x=0):
        for d,k,du in s.prog(txt):
            T=s.tri(d,k); lad=[]; o=-3
            while len(lad)<14:
                for q in T:
                    m=s.m(q+7*o)
                    if m>=base: lad.append(m)
                o+=1
            lad=sorted(lad); n=int(round(du/step))
            # la prima nota è sempre la fondamentale
            r=s.m(d)%12; i0=next(j for j,m in enumerate(lad) if m%12==r); 
            for j in range(n):
                q=pat[j%len(pat)]
                if q is None: continue
                L=q if isinstance(q,tuple) else (q,)
                for w,z in enumerate(L): s.n(i,b+j*step+w*.012*s.bpm/60,step*ring,lad[min(len(lad)-1,i0+z)] ,v*(1.18 if j%len(pat) in acc else .88+.1*s.R.random()),pan,send,0,0,x,g)
            b+=du
        return b
    def bass(s,i,b,txt,rh,v=.6,lo=36,g=1,x=0,send=None):
        """rh: lista di (posizione, durata, 0 fondamentale / 1 quinta / 2 ottava) ripetuta ogni accordo"""
        for d,k,du in s.prog(txt):
            r=s.m(d); 
            while r-12>=lo: r-=12
            while r<lo: r+=12
            for p,l,w in rh:
                if p<du-1e-6: s.n(i,b+p,min(l,du-p)*.96,r+(0,7,12,5)[w],v,None,send,0,0,x,g)
            b+=du
        return b
    def dr(s,i,b,pat,step,f,times=1,v=.7,g=1,pan=None,send=None,hum=.006):
        P=pat.replace(' ','').replace('|','')
        for r in range(times):
            for j,c in enumerate(P):
                if c=='.': continue
                vv={'X':1.0,'x':.68,'o':.42,'-':.25}[c]*v; s.raw(i,b+j*step,f,vv,pan,send,g,hum)
            b+=len(P)*step
        return b
    def raw(s,i,b,f,v,pan=None,send=None,g=1,hum=.006,d=.5):
        k,ty,g0,p0,s0=I[i]; t=max(0,s.t(b)+s.R.gauss(0,hum)+.05); s.ev.append((t,f"{k} {ty} {t:.4f} {d:.3f} {f} {min(1,v*(1+s.R.gauss(0,.06))):.3f} {p0 if pan is None else pan} {(s0 if send is None else send)*s.wet:.3f} 0 0 0 {g0*g:.3f}")); s.end=max(s.end,b)
    def air(s,i,b,d,f,v,g=1): k,ty,g0,p0,s0=I[i]; s.ev.append((s.t(b),f"{k} {ty} {s.t(b):.3f} {s.t(b+d)-s.t(b):.3f} {f} {v} 0 {s0} 0 0 0 {g0*g}"))
def ir(kind):
    T,pre,hi,lo,er={'campo':(1.7,.012,.45,1.15,.5),'sala':(2.6,.022,.42,1.2,.7),'chiesa':(4.6,.034,.38,1.25,.6),'grotta':(5.4,.045,.24,1.35,.9)}[kind]
    g=np.random.default_rng(7); n=int((T*1.25+pre)*SR); out=np.zeros((n,2)); t=np.arange(n)/SR
    for c in range(2):
        w=g.standard_normal(n); L=sosfilt(butter(2,350,'low',fs=SR,output='sos'),w)*1.6; M=sosfilt(butter(1,[350,2600],'band',fs=SR,output='sos'),w); H=sosfilt(butter(2,2600,'high',fs=SR,output='sos'),w)*.7
        y=L*10**(-3*t/(T*lo))+M*10**(-3*t/T)+H*10**(-3*t/(T*hi)); y*=np.clip(t/.05,0,1)**.5
        for k in range(9):
            j=int((.008+.011*k+g.random()*.008)*SR); y[j]+=er*8*(1 if g.random()>.5 else -1)*.78**k
        p=int(pre*SR); out[p:,c]=y[:n-p]
    out=sosfilt(butter(2,130,'high',fs=SR,output='sos'),out,axis=0); return out/np.sqrt((out**2).sum(0).mean())*.82
IRS={}
def render(tk,tail=5.0,out='out',keep=False):
    L=tk.t(tk.end)+tail; r=subprocess.run(['./syn',f'{L:.3f}'],input='\n'.join(e for _,e in sorted(tk.ev)).encode()+b'\n',capture_output=True)
    if r.stderr: print(r.stderr.decode()[:300])
    y=np.frombuffer(r.stdout,np.float32).reshape(-1,4).astype(np.float64); h=IRS.setdefault(tk.space,ir(tk.space)); wet=np.stack([fftconvolve(y[:,2+c],h[:,c])[:len(y)] for c in range(2)],1); z=y[:,:2]+wet
    z=sosfilt(butter(2,30,'high',fs=SR,output='sos'),z,axis=0)
    # equalizzazione: meno rimbombo, più aria e presenza
    def shelf(z,f,dB,hi):
        A=10**(dB/40); w=2*np.pi*f/SR; c,n=np.cos(w),np.sin(w); al=n/2*2**.5; q=2*A**.5*al; e=-1 if hi else 1
        b=[A*((A+1)-e*(A-1)*c+q),e*2*A*((A-1)-e*(A+1)*c),A*((A+1)-e*(A-1)*c-q)]; a=[(A+1)+e*(A-1)*c+q,-e*2*((A-1)+e*(A+1)*c),(A+1)+e*(A-1)*c-q]
        return lfilter(np.array(b)/a[0],np.array(a)/a[0],z,axis=0)
    war=tk.lufs>-15.5; z=shelf(z,95,-4.5 if war else -1.5,0); z=shelf(z,1100,3.0 if war else 1.5,1); z=shelf(z,3800,3.5 if war else 3.0,1)
    # colla: compressore lento sul totale
    e=np.sqrt(sosfilt(butter(1,4,'low',fs=SR,output='sos'),(z**2).mean(1)).clip(1e-9)); ref=np.percentile(e,70); G=np.where(e>ref,(e/ref)**-.35,1); G=sosfilt(butter(1,6,'low',fs=SR,output='sos'),G-1)+1; z*=G[:,None]
    fo=int(min(tail,2.0)*SR); z[-fo:]*=np.linspace(1,0,fo)[:,None]**1.5
    os.makedirs(out,exist_ok=True); p=f'{out}/{tk.name}'; wav(p+'.wav',z*.5/np.abs(z).max())
    I0=lufs(p+'.wav'); g=10**((tk.lufs-I0)/20)*.5/np.abs(z).max(); z*=g; pk=np.abs(z).max()
    # limitatore morbido
    k=.7; a=np.abs(z); z=np.where(a>k,np.sign(z)*(k+(.93-k)*np.tanh((a-k)/(.93-k))),z); wav(p+'.wav',z)
    return dict(name=tk.name,len=round(tk.t(tk.end)+.05,3),dur=round(L,2),pk=round(pk,2),lufs=round(lufs(p+'.wav'),1))
def wav(p,z):
    import wave
    w=wave.open(p,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(z,-1,1)*32767+np.random.uniform(-.5,.5,z.shape)).astype('<i2').tobytes()); w.close()
def lufs(p):
    r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',p,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
