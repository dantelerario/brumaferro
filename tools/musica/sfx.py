import numpy as np,json,wave,subprocess
from scipy.signal import butter,sosfilt,lfilter,resample_poly
from lib import Tk,ir,I
import lib
SR=32000; g=np.random.default_rng(5); OUT={}
def T(d): return np.arange(int(d*SR))/SR
def nz(d): return g.standard_normal(int(d*SR))
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,min(b,SR*.49)],'band',fs=SR,output='sos'),x)
def lo(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hi(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def ex(d,tau,a=.002): t=T(d); return np.clip(t/a,0,1)*np.exp(-t/tau)
def gauss(d,c,w): t=T(d); return np.exp(-((t-c)/w)**2)
def sw(f0,f1,d,p=1.): t=T(d)/d; f=f0*(f1/f0)**(t**p); return np.sin(2*np.pi*np.cumsum(f)/SR)
def modal(d,fs,am,ta): t=T(d); return sum(a*np.sin(2*np.pi*f*t+g.random()*6)*np.exp(-t/q) for f,a,q in zip(fs,am,ta))
def tvbp(x,f,Q):  # passa-banda che si muove (state variable)
    y=np.zeros_like(x); l=b=0.
    F=2*np.sin(np.pi*np.minimum(f,SR*.16)/SR); q=1/Q
    for i in range(len(x)): l+=F[i]*b; h=x[i]-l-q*b; b+=F[i]*h; y[i]=b
    return y
def reso(x,f,Q): w=2*np.pi*f/SR; al=np.sin(w)/2/Q; a0=1+al; return lfilter([al/a0,0,-al/a0],[1,-2*np.cos(w)/a0,(1-al)/a0],x)
def grains(d,n,f0,f1,dur,env=None):
    y=np.zeros(int(d*SR)+2000)
    for _ in range(n):
        p=int(g.random()*d*.9*SR); m=int(dur*(.5+g.random())*SR); q=bp(g.standard_normal(m+40),f0*(.7+.6*g.random()),f1,1)[40:]*np.exp(-np.arange(m)/(m*.3)); a=(env(p/SR) if env else 1)*(.3+.7*g.random()); y[p:p+m]+=q[:max(0,len(y)-p)]*a
    return y[:int(d*SR)]
def add(n,y,lev=.8,fade=.01):
    y=np.asarray(y,float); k=int(fade*SR); y[-k:]*=np.linspace(1,0,k); y=y/np.abs(y).max()*lev; OUT.setdefault(n,[]).append(y)
for v in range(4):
    d=.30; r=.85+.3*g.random(); f=(420+1500*gauss(d,.13,.07))*r; y=tvbp(nz(d),f,2.2)*gauss(d,.13,.055)+.35*tvbp(nz(d),f*2.3,3)*gauss(d,.135,.04); add('swing',y,.5)
for v in range(4): # lama su lama
    b=(980+420*g.random()); R=[1,1.83,2.76,3.62,5.4,7.1,8.9]; y=modal(.9,[b*q*(1+.02*g.standard_normal()) for q in R],[.7,.5,1,.6,.8,.5,.35],[.30,.22,.26,.16,.14,.09,.06])*.5; y[:len(T(.08))]+=hi(nz(.08),2500)*ex(.08,.012)*1.3; y+=bp(nz(.9),3000,9000)*ex(.9,.05)*.35*(1+np.sin(2*np.pi*95*T(.9)))*.5; y+=modal(.9,[170,260],[.5,.3],[.03,.03]); add('parry',y,.62)
for v in range(3): # scudo
    y=modal(.5,[150+30*g.random(),285,430,690],[1,.7,.5,.3],[.06,.05,.035,.03])+.28*modal(.5,[1250+200*g.random(),2100,3300],[1,.7,.5],[.14,.1,.07]); y+=lo(nz(.5),1800)*ex(.5,.022)*1.1; add('block',y,.72)
for v in range(4): # colpo sulla carne e sulla cotta
    d=.26; y=sw(150+30*g.random(),52,d,.6)*ex(d,.06)*1.1+lo(nz(d),900)*ex(d,.035)*1.5+bp(nz(d),1500,5200)*ex(d,.016)*.8+grains(d,9,1200,4200,.012,lambda t:np.exp(-t/.05))*.5; add('hit',y,.8)
for v in range(2):
    y=modal(.34,[210,390,640],[1,.6,.4],[.045,.03,.02])+bp(nz(.34),900,5000)*ex(.34,.012)*1.2+bp(nz(.34),300,900)*ex(.34,.09)*(1+np.sin(2*np.pi*46*T(.34)))*.35; add('arrowhit',y,.65)
for v in range(2):
    d=.34; t=T(d); y=sum(np.sin(2*np.pi*(128+v*9)*k*t)/k*np.exp(-t*(16+7*k)) for k in range(1,9))*.8+bp(nz(d),1200,6000)*ex(d,.012)*.7+tvbp(nz(d),1800*np.exp(-t*5)+500,2)*gauss(d,.09,.05)*.9; add('bow',y,.5)
for v in range(4):
    d=.2; y=lo(nz(d),420)*ex(d,.03,.006)*2.2+bp(nz(d),2200,6500)*(gauss(d,.035,.022)+.7*gauss(d,.095,.028))*.42; add('step_g',y,.34)
for v in range(4):
    d=.17; y=modal(d,[115+20*g.random(),260],[1,.5],[.028,.02])+bp(nz(d),1300,4200)*ex(d,.007)*1.0+bp(nz(d),2500,7000)*gauss(d,.075,.014)*.3; add('step_s',y,.36)
for v in range(4):
    d=.26; y=grains(d,60,1400,4600,.016,lambda t:np.exp(-((t-.07)/.06)**2))+lo(nz(d),320)*ex(d,.05,.012)*1.0; add('step_n',y,.34)
for v in range(3):
    d=.34; y=lo(nz(d),700)*ex(d,.06,.01)*1.4+sum(np.pad(sw(500+700*g.random(),1100+800*g.random(),.05)*ex(.05,.015),(int(p*SR),0))[:len(T(d))].tolist()+np.zeros(max(0,len(T(d))-int(p*SR)-len(T(.05)))) if False else np.concatenate([np.zeros(int(p*SR)),sw(500+700*g.random(),1100+800*g.random(),.05)*ex(.05,.015),np.zeros(len(T(d)))])[:len(T(d))] for p in (.05,.09,.15))*.35+bp(nz(d),2000,7000)*gauss(d,.07,.05)*.4; add('swim',y,.4)
for v in range(2):
    d=.3; o=np.zeros(len(T(d)))
    for p,a in ((0,1),(.105,.75)): q=(modal(.12,[430+60*g.random(),820,1500],[1,.7,.4],[.02,.014,.008])+lo(nz(.12),300)*ex(.12,.025)*1.4)*a; k=int(p*SR); o[k:k+len(q)]+=q[:len(o)-k]
    add('hoof',o,.5)
for v in range(3):
    d=.6; y=modal(d,[74,118,196,310,455],[1,.8,.6,.4,.25],[.12,.09,.07,.04,.03])+lo(nz(d),1600)*ex(d,.02)*1.2+grains(d,14,900,3800,.02,lambda t:np.exp(-t/.09))*.5; add('door',y,.85)
for v in range(2):
    d=1.1; y=sw(74,40,d,.5)*ex(d,.22)*1.4+modal(d,[92,151,236,380],[1,.8,.5,.3],[.16,.11,.08,.05])+.22*modal(d,[610,1010,1720],[1,.7,.4],[.25,.18,.1])+lo(nz(d),1300)*ex(d,.03)*1.2+grains(d,26,700,3600,.025,lambda t:np.exp(-t/.16))*.6; add('ram',y,.95)
d=1.7; add('breach',sw(80,34,d,.5)*ex(d,.35)*1.3+grains(d,150,500,4200,.035,lambda t:np.exp(-t/.4))*1.0+modal(d,[88,143,221],[1,.8,.6],[.3,.2,.14])+lo(nz(d),900)*ex(d,.12)*1.1,.98,.1)
for v in range(2): d=1.4; add('boom',sw(95,30,d,.45)*ex(d,.32)*1.4+lo(nz(d),520)*ex(d,.26,.004)*1.4+bp(nz(d),700,3000)*ex(d,.06)*.7+grains(d,40,500,2600,.03,lambda t:np.exp(-t/.4))*.4,.95,.1)
d=1.1; add('splash',lo(nz(d),2600)*ex(d,.13,.01)*1.2+bp(nz(d),1800,7000)*(gauss(d,.12,.09)+.5*gauss(d,.36,.16))*.7+sum(np.concatenate([np.zeros(int(p*SR)),sw(380+500*g.random(),900+700*g.random(),.07)*ex(.07,.02),np.zeros(len(T(d)))])[:len(T(d))] for p in g.random(9)*.7+.1)*.3,.7,.2)
for v in range(2): d=.34; add('land',sw(110,48,d,.5)*ex(d,.05)*1.3+lo(nz(d),1100)*ex(d,.035)*1.2+bp(nz(d),2500,6500)*gauss(d,.09,.03)*.25,.55)
def voice(d,f0,f1,fm,br=.25,rough=.0,a=.02,rel=.12):
    t=T(d); x=t/d; f=f0*(f1/f0)**(x**1.3)*(1+.012*np.sin(2*np.pi*6*t))*(1+rough*lo(nz(d),60)*6); ph=np.cumsum(f)/SR%1; s=(2*ph-1)+.5*np.where(ph<.3,1,-.4)+nz(d)*br; s=s-np.mean(s); y=sum(reso(s,q,Q)*G for q,Q,G in fm); e=np.clip(t/a,0,1)*np.clip((d-t)/rel,0,1)**1.4; return y*e
UH=[(560,5,1),(1050,6,.6),(2450,8,.22),(3300,9,.1)]; AH=[(720,5,1),(1200,6,.7),(2600,8,.25),(3500,9,.12)]
for f0,f1,d in ((150,96,.34),(132,88,.42),(168,104,.30)): add('ugh',voice(d,f0,f1,UH,.35,.02),.42)
for f0,f1,d in ((165,82,.72),(140,74,.85),(185,90,.65)): add('die',np.concatenate([voice(d,f0,f1,AH,.4,.03,.015,.3),np.zeros(int(.12*SR))])+np.concatenate([np.zeros(int((d-.02)*SR)),sw(90,45,.14)*ex(.14,.04)*.6*3])[:int(d*SR)+int(.12*SR)] if False else voice(d,f0,f1,AH,.4,.03,.015,.3),.55)
AF=[(860,5,1),(1450,6,.6),(2950,8,.25),(3900,9,.12)]
for f0,f1,d in ((310,190,.6),(280,170,.7)): add('dief',voice(d,f0,f1,AF,.4,.02,.015,.28),.5)
for f0,f1,d in ((285,215,.28),(300,200,.34)): add('ughf',voice(d,f0,f1,[(700,5,1),(1250,6,.5),(2800,8,.2)],.35,.02),.38)
for v in range(3):
    d=.95+.2*v; t=T(d); am=.55+.45*np.sin(2*np.pi*(24+3*v)*t+2*np.sin(2*np.pi*3*t)); y=voice(d,74+8*v,58+6*v,[(330,3,1),(760,4,.7),(1500,5,.3)],.9,.10,.12,.35)*am; add('growl',y,.62)
for v in range(2): d=.7; add('beastdie',voice(d,330-60*v,120,[(700,3,1),(1500,4,.6),(2600,5,.3)],.5,.05,.02,.35),.55)
d=.7; add('hiss',bp(nz(d),2600,8200)*(gauss(d,.2,.14)+.4*gauss(d,.45,.12))*(1+.5*np.sin(2*np.pi*34*T(d))),.4)
# natura
for v in range(3):
    o=np.zeros(int(1.5*SR)); 
    for k in range(2+v%2): d=.30; t=T(d); q=voice(d,560+60*g.random(),430,[(1150,4,1),(1900,5,.7),(3000,6,.3)],.8,.06,.02,.12)*(.5+.5*np.sign(np.sin(2*np.pi*72*t))*.6); p=int((.05+k*.42)*SR); o[p:p+len(q)]+=q*(1-.2*k)
    add('crow',o,.35,.05)
for v in range(4):
    o=np.zeros(int(1.3*SR)); p=0.03
    for k in range(g.integers(3,7)): d=.05+.09*g.random(); a=2300+1900*g.random(); b=a*(.75+.6*g.random()); q=sw(a,b,d)*np.sin(np.pi*T(d)/d)**1.2; i=int(p*SR); o[i:i+len(q)]+=q[:len(o)-i]; p+=d+.03+.08*g.random()
        # trillo
    add('bird',o,.16,.05)
for v in range(2):
    d=3.0; t=T(d); f=np.interp(t,[0,.35,1.6,2.4,3],[300+20*v,455+30*v,470+25*v,420,330]); f=f*(1+.006*np.sin(2*np.pi*5*t)); ph=2*np.pi*np.cumsum(f)/SR; y=(np.sin(ph)+.35*np.sin(2*ph)+.12*np.sin(3*ph))*np.interp(t,[0,.4,1.8,3],[0,1,.8,0]); add('wolf',y,.30,.05)
for v in range(3): d=.5; f=900+700*g.random(); add('drip',sw(f,f*1.5,d,.4)*ex(d,.03,.001)+.4*np.concatenate([np.zeros(int(.11*SR)),sw(f*1.2,f*1.7,.2)*ex(.2,.02),np.zeros(SR)])[:len(T(d))],.32)
for v in range(2): d=1.3; t=T(d); y=grains(d,46,300,1500,.02,lambda t:.5+.5*np.sin(t*9+v)); y=reso(y,420+130*v,9)+.5*reso(y,910,12); add('creak',y,.25,.1)
d=4.2; add('thunder',lo(nz(d),160,3)*np.interp(T(d),[0,.05,.5,1.1,1.6,4.2],[0,1,.5,.8,.35,0])*1.0+lo(nz(d),900)*ex(d,.09)*.7,.8,.2)
d=6.0; w=nz(d+1); w=bp(w,160,900,1)+.35*bp(w,900,2600,1); k=SR; w[:k]=w[:k]*np.linspace(0,1,k)**.5+w[-k:]*np.linspace(1,0,k)**.5; W0=w[:int(d*SR)]; OUT['wind']=[W0/np.abs(W0).max()*.5]
d=4.0; f=bp(nz(d+.5),120,700,1)*.35+grains(d+.5,70,1500,6000,.006)*1.2; k=int(.5*SR); f[:k]=f[:k]*np.linspace(0,1,k)+f[-k:]*np.linspace(1,0,k); f=f[:int(d*SR)]; OUT['fire']=[f/np.abs(f).max()*.4]
# motivi brevi suonati con gli strumenti della colonna sonora
def sting(n,k,tail,lev,wet=.45):
    L=k.t(k.end)+tail; r=subprocess.run(['./syn',f'{L:.3f}'],input='\n'.join(e for _,e in sorted(k.ev)).encode()+b'\n',capture_output=True); y=np.frombuffer(r.stdout,np.float32).reshape(-1,4).astype(float); h=ir('sala').mean(1); from scipy.signal import fftconvolve; z=y[:,:2].mean(1)+wet*fftconvolve(y[:,2:].mean(1),h)[:len(y)]; z=resample_poly(z,320,441); add(n,z,lev,.3)
k=Tk('a',96,45,'dor',2); k.mel('corno',0,"1:1 5:3",.9,1); k.n('bord',0,4,45,.5); sting('horn_dun',k,1.0,.6)
k=Tk('a',96,50,'eol',2); k.mel('ott',0,"1:.75 1:.25 5:3",.9,0); sting('horn_wea',k,1.0,.6)
k=Tk('a',80,45,'eol',2); k.mel('lur',0,"1:1.2 5:2.4",.95,0); k.raw('gran',1.2,50,.8); sting('horn_ska',k,1.0,.65)
k=Tk('a',120,50,'mix',2); k.arp('arpa',0,"1:2",[0,2,3,5,6,8,9,11],.25,50,.7); k.mel('whis',1.5,"8:.25 9 10 8 12:2",.8,1); k.pad('co',1.5,"1:3",.6,50,66,3); k.raw('gran',2.5,60,.7); sting('level',k,1.5,.7)
k=Tk('a',120,50,'mix',2); k.mel('lira',0,"5:.33 8 9 12:1",.75,1); k.raw('tamb',.99,200,.5); sting('quest',k,1.2,.55)
k=Tk('a',120,62,'mix',2); k.mel('lira',0,"8:.12 10 12:.4",.55,1); k.n('ice',.24,1,98,.5); sting('loot',k,.8,.4)
k=Tk('a',120,57,'dor',2); k.mel('arpa',0,"1:.1 3 5 8:.6",.6,1); k.n('ice',.3,1,93,.4); sting('heal',k,.9,.38)
k=Tk('a',120,45,'dor',2); k.pad('ca',0,"1o:1",.7,45,60,3); k.raw('gran',0,70,.6); sting('buff',k,.7,.45)
k=Tk('a',120,50,'dor',2); k.arp('arpa',0,"1:1",[0,3,2,4,3,5],.16,50,.7); k.n('viol',.1,1,69,.5); sting('song',k,.8,.45)
k=Tk('a',120,50,'dor',2); [k.raw('inc',b,480+30*b,.8) for b in(0,)]; sting('anvil',k,.8,.45)
for v,f in enumerate((1450,1700)): y=modal(.3,[f,f*1.62,f*2.4],[1,.6,.4],[.05,.04,.03])*.4+bp(nz(.3),1500,6000)*(ex(.3,.02)+.7*gauss(.3,.09,.02)); add('equip',y,.42)
add('sel',modal(.09,[640,1290],[1,.4],[.02,.012]),.16); add('ok',modal(.22,[523,784,1046],[.8,.8,.3],[.06,.08,.04]),.24); add('no',modal(.2,[165,247],[1,.6],[.06,.05])+lo(nz(.2),500)*ex(.2,.03),.3)
d=.6; o=sum(np.concatenate([np.zeros(int(p*SR)),sw(260+60*i,520+90*i,.09)*ex(.09,.03),np.zeros(SR)])[:len(T(d))] for i,p in enumerate((.02,.13,.23,.33))); add('potion',o,.4)
# foglio unico
gap=np.zeros(int(.04*SR)); mk=np.zeros(int(.15*SR)); mk[int(.05*SR):int(.05*SR)+3]=[.6,.95,.6]; buf=[mk]; pos=len(mk); MAP={}
for n,L in OUT.items():
    MAP[n]=[]
    for y in L: MAP[n].append([round(pos/SR,4),round(len(y)/SR,4)]); buf+= [y,gap]; pos+=len(y)+len(gap)
z=np.concatenate(buf); w=wave.open('sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(z,-1,1)*32767).astype('<i2').tobytes()); w.close(); json.dump(MAP,open('sfx.json','w'),separators=(',',':')); print(len(z)/SR,'s',len(MAP),'suoni',sum(map(len,OUT.values())),'varianti', len(z)*2/1e6,'MB', np.isnan(z).any())
