# Secondo foglio di suoni: ambiente, animali, gente, musicisti al fuoco, magie. Usa gli attrezzi di sfx.py.
import re
src=open('sfx.py').read().split('\n'); i=[k for k,l in enumerate(src) if l.startswith('for v in range(4):')][0]
exec('\n'.join(src[:i]))
exec('\n'.join(l for l in src if l.startswith(('def voice','    t=T(d); x=t/d; f=f0','UH=','AF=','def sting','    L=k.t(k.end)+tail'))))
g=np.random.default_rng(11)
def at(L,*q): # somma pezzi a tempi dati
    o=np.zeros(int(L*SR))
    for p,y in q: k=int(p*SR); y=np.asarray(y)[:max(0,len(o)-k)]; o[k:k+len(y)]+=y
    return o
def loop(n,y,d,lev,x=.6): # giunta incrociata: il giro non si sente
    k=int(x*SR); y=np.asarray(y,float).copy(); a=np.linspace(0,1,k)**.5; y[:k]=y[:k]*a+y[int(d*SR):int(d*SR)+k]*a[::-1]; y=y[:int(d*SR)]; OUT[n]=[y/np.abs(y).max()*lev]
def pad0(y,d): return np.concatenate([y,np.zeros(max(0,int(d*SR)-len(y)))])[:int(d*SR)]
# --- animali ---
for v in range(2):
    def hoo(d,f): t=T(d); w=f*(1+.05*np.sin(np.pi*t/d))*(1+.004*np.sin(2*np.pi*5*t)); p=2*np.pi*np.cumsum(w)/SR; return (np.sin(p)+.16*np.sin(2*p)+.05*np.sin(3*p)+.04*lo(nz(d),900))*np.sin(np.pi*t/d)**.7
    f=352-26*v; add('owl',at(2.6,(0.05,hoo(.42,f)),(.85,.5*hoo(.14,f*.98)),(1.05,.8*hoo(.16,f)),(1.32,hoo(.75,f*.97))),.30,.1)
for v in range(3):
    d=.5+.1*v; t=T(d); r=38+7*v; car=reso(nz(d)*.3+np.sin(2*np.pi*(105+12*v)*t)*3,560+70*v,7)+.6*reso(nz(d)*.3+np.sin(2*np.pi*(210+24*v)*t)*2,1150+90*v,8); add('frog',car*np.clip(np.sin(2*np.pi*r*t),0,1)**1.4*np.sin(np.pi*np.clip(t/d,0,1))**.5,.26,.05)
for f0,f1 in ((430,240),(360,200)):
    b=lambda s:voice(.16,f0*s,f1*s,[(780,4,1),(1500,5,.7),(2700,7,.25)],.5,.05,.006,.07); add('dog',at(.95,(.02,b(1)),(.32,.9*b(.96)),(.62,.0*b(1)))+.0,.42,.05)
for v,(f,d) in enumerate(((275,.85),(330,.7),(245,1.0))):
    t=T(d); y=voice(d,f,f*.82,[(620,5,1),(1350,6,.55),(2500,8,.18)],.25,.02,.05,.2); add('sheep',y*(.55+.45*np.sin(2*np.pi*(8.2+v)*t)),.34,.06)
def cl(d,f): return voice(d,f,f*.78,[(900,5,1),(1700,6,.6),(3000,8,.3)],.35,.03,.004,d*.5)
for v in range(3):
    n=g.integers(2,5); q=[(.02+k*(.15+.03*g.random()),(.6+.3*g.random())*cl(.075,470+60*g.random())) for k in range(n)]; q.append((q[-1][0]+.19,1.0*cl(.24,560+50*v))) if v%2==0 else None; add('hen',at(1.25,*q),.26,.05)
def crow(d,a,b,c): t=T(d); f=np.interp(t/d,[0,.35,1],[a,b,c]); ph=np.cumsum(f)/SR%1; s=2*ph-1+nz(d)*.12; y=sum(reso(s,q,Q)*G for q,Q,G in ((1150,4,1),(2100,6,.7),(3300,8,.3))); return y*np.clip(t/.02,0,1)*np.clip((d-t)/.08,0,1)
add('gallo',at(2.3,(.03,.7*crow(.2,520,600,610)),(.27,.8*crow(.15,640,690,650)),(.47,.9*crow(.3,620,840,800)),(.8,1.1*crow(1.25,760,960,520))),.36,.1)
for v in range(2):
    d=.75; t=T(d); y=bp(nz(d),500,4200)*np.clip(np.sin(2*np.pi*(13+3*v)*t+1),0,1)**2*np.exp(-t/.3); add('wings',y+lo(nz(d),300)*np.clip(np.sin(2*np.pi*(13+3*v)*t+1),0,1)**2*np.exp(-t/.3),.3,.08)
for v in range(3):
    d=.55; t=T(d); f=np.interp(t/d,[0,.2,1],[980,1240-80*v,760]); p=np.cumsum(f)/SR%1; s=2*p-1; y=(reso(s,1500,4)+.6*reso(s,2900,6))*np.clip(t/.03,0,1)*np.clip((d-t)/.2,0,1); add('gull',at(1.7,(.02,y),(.6,.8*y),(1.1,.55*y)),.24,.06)
for v in range(3):
    f=470+55*v; add('kid',at(1.1,*[(.02+k*.155,(1-.13*k)*voice(.12,f*(1.12-.035*k),f*(.95-.03*k),[(900,5,1),(1700,6,.7),(3300,8,.3)],.4,.02,.008,.06)) for k in range(4+v%2)]),.24,.05)
# --- letti continui ---
D=6.0; L=D+.7; t=T(L); y=np.zeros(len(t))
for k in range(5):
    f=3900+260*k+90*g.random(); r=26+3*g.random(); per=.62+.17*g.random(); ph=g.random()*per; x=((t+ph)%per); y+=np.sin(2*np.pi*f*t)*np.clip(np.sin(2*np.pi*r*x),0,1)**2*(x<3/r)*(.35+.65*g.random())
for k in range(2): f=5200+500*k; y+=.12*np.sin(2*np.pi*f*t)*(.6+.4*np.sin(2*np.pi*(43+9*k)*t))
loop('grilli',y+.02*bp(nz(L),3000,8000),D,.3)
D=7.0; L=D+.8; t=T(L); y=np.zeros(len(t))
for k in range(9): # vocio
    m=np.clip(lo(nz(L),3.2)*7,0,None)*(lo(nz(L),.5)*14>-.2); f0=(105 if k%3 else 190)*(1+.25*g.random()); f=f0*(1+.12*np.clip(lo(nz(L),2.4)*9,-1,1)); p=np.cumsum(f)/SR%1; s=2*p-1+nz(L)*.35; F=420+500*g.random(); y+=(reso(s,F,5)+.6*reso(s,F*2.3,6)+.15*reso(s,2700,7))*m
loop('folla',lo(y,2300),D,.4)
D=7.0; L=D+.8; t=T(L); w=bp(nz(L),280,1800,1); w=w*(.55+.45*np.sin(2*np.pi*t/3.5)**2)+.5*bp(nz(L),1500,5200)*(.4+.6*np.clip(np.sin(2*np.pi*t/3.5+.8),0,1))
for _ in range(70): p=int(g.random()*(L-.12)*SR); d=.05+.05*g.random(); q=sw(420+800*g.random(),700+1100*g.random(),d)*ex(d,.018)*(.3+.7*g.random()); w[p:p+len(q)]+=q*1.1
loop('acqua',w,D,.34)
D=6.0; L=D+.7; y=.55*hi(nz(L),1800)+.6*bp(nz(L),500,2600,1)+grains(L,900,1800,7500,.006)*1.5; loop('pioggia',y,D,.34)
D=8.0; L=D+1; t=T(L); y=lo(nz(L),420)*(.6+.4*np.sin(2*np.pi*t/4))+.45*bp(nz(L),400,1500,1)*np.clip(np.sin(2*np.pi*t/8*1+lo(nz(L),1)*4),0,1); loop('bufera',y,D,.42,1)
for v in range(2):
    d=4.6; t=T(d); add('tuono',lo(nz(d),105+20*v,3)*np.interp(t,[0,.5,1.2,2,3.1,4.6],[0,.7,1,.45,.6,0])+.12*lo(nz(d),420)*np.interp(t,[0,.4,1.3,4.6],[0,1,.3,0]),.6,.4)
# --- lavori e luoghi ---
for v in range(2):
    d=.5; add('ascia',sw(170,80,d,.4)*ex(d,.04)*1.2+modal(d,[310+30*v,640,1020],[1,.7,.5],[.035,.025,.016])+bp(nz(d),1200,6000)*ex(d,.01)*1.2+grains(d,16,1100,4500,.02,lambda t:np.exp(-t/.06))*.7,.5)
for v in range(2): d=.75; t=T(d); add('scopa',bp(nz(d),1700,6800)*gauss(d,.3,.17)*(1+.3*np.sin(2*np.pi*31*t))+grains(d,40,2200,6500,.01,lambda q:np.exp(-((q-.33)/.2)**2))*.5,.16,.05)
d=4.5; b=233.; add('campana',modal(d,[b*q for q in (.5,1,1.19,1.5,2,2.52,3.01,4.1)],[.8,1,.8,.35,.9,.4,.3,.2],[2.2,1.7,1.2,1.0,.8,.5,.35,.2])+bp(nz(d),1500,5000)*ex(d,.012)*.6,.42,.4)
for v in range(4):
    d=.3; y=lo(nz(d),600)*ex(d,.03,.006)*1.2+bp(nz(d),1500,7000)*(gauss(d,.05,.03)+.5*gauss(d,.14,.04))*.8; y+=pad0(sw(700+500*g.random(),1200+600*g.random(),.05)*ex(.05,.015),d)*.5; add('step_w',y,.34)
# --- magie ---
for v in range(2):
    d=1.1; t=T(d); f=np.interp(t,[0,.12,1.1],[300,1700,260]); y=tvbp(nz(d),f,1.1)*np.exp(-t/.28)*np.clip(t/.01,0,1)*1.5+sw(105,34,d,.5)*ex(d,.18)*1.3+grains(d,70,1400,6500,.008,lambda q:np.exp(-q/.35))*.9; add('mg_fuo',y,.62,.1)
    d=1.2; t=T(d); q=[1870,2630,3310,4120,5230,6100]; y=modal(d,[f*(1+.03*g.standard_normal()) for f in q],[1,.8,.7,.6,.4,.3],[.35,.28,.24,.2,.14,.1])*.5+hi(nz(d),3500)*ex(d,.03)*1.0+grains(d,50,3000,9000,.012,lambda z:np.exp(-z/.25))*1.0+sw(160,60,d,.4)*ex(d,.07)*.9; add('mg_gel',y,.5,.1)
    d=1.5; t=T(d); y=sum(np.sin(2*np.pi*f*t+g.random()*6)*np.exp(-t/q)*np.clip(t/a,0,1)*m for f,q,a,m in ((587,.5,.01,1),(880,.45,.03,.8),(1175,.4,.05,.7),(1760,.3,.02,.45),(2349,.22,.01,.3)))+bp(nz(d),2500,8000)*gauss(d,.08,.07)*.7+sw(130,70,d)*ex(d,.1)*.6; add('mg_luc',y,.46,.2)
    d=.95; t=T(d); y=lo(nz(d),900)*ex(d,.06)*1.2+modal(d,[92,140,233],[1,.8,.5],[.16,.12,.07])+grains(d,60,900,4800,.02,lambda q:np.exp(-((q-.16)/.16)**2))*1.3+reso(grains(d,30,300,1500,.02),480,8)*.6; add('mg_nat',y,.52,.1)
    d=1.4; t=T(d); s=sum(((2*((58+v*4)*k*(1+.004*j)*t%1)-1)/k) for k in (1,1.5,2) for j in (0,1)); y=tvbp(s,np.interp(t,[0,.1,1.4],[200,1300,140]),2.2)*np.exp(-t/.4)*np.clip(t/.02,0,1)+bp(nz(d),200,1400,1)[::-1]*gauss(d,.12,.12)*.9+tvbp(nz(d),700+500*np.sin(2*np.pi*3.1*t),6)*np.exp(-t/.5)*.7; add('mg_omb',y,.55,.15)
    d=.9; t=T(d); y=bp(nz(d),1200,9000)*ex(d,.022)*1.6+hi(nz(d),2500)*np.clip(np.sin(2*np.pi*(57+9*v)*t)*3,0,1)*np.exp(-t/.13)*.8+lo(nz(d),260)*ex(d,.2)*1.5+sw(90,36,d,.5)*ex(d,.15); add('mg_zap',y,.62,.1)
d=1.0; t=T(d); y=tvbp(nz(d),np.interp(t,[0,.9,1],[400,2200,2300]),6)*(t/d)**1.5*1.4+sum(np.sin(2*np.pi*f*(t+.18*t*t))*(t/d)**2*.25 for f in (196,294,392)); add('mg_car',y*np.clip((d-t)/.06,0,1),.3)
# --- musicisti ---
k=Tk('a',96,50,'mix',2); k.arp('arpa',0,"1:1",[0,2,4,7,9,11,14],.12,50,.7); k.mel('whis',.8,"5:.3 8:.3 12:1.6",.6,1); k.pad('ca',.8,"1:2.4",.5,50,66,3); k.n('ice',1.4,2,98,.4); sting('scoperta',k,1.4,.5)
k=Tk('a',104,50,'mix',4); k.arp('arpa',0,"1:4 4:4 1:4 5:4 1:4 4:4 5:4 1:4",[0,2,4,5,7,5,4,2],.5,50,.62); k.mel('fla',8,"5:1 6:.5 8:1 6:.5 5:1 3:1.5 2:.5 1:2 5:1 6:.5 8:1 9:.5 8:1 6:1 5:1 3:2 2:.5 3:.5 2:1 1:3",.55,1); sting('bardo_dun',k,1.5,.42)
k=Tk('a',92,50,'dor',5); k.arp('lira',0,"1:4 7:4 1:4 4:4 1:4 7:4 4:4 1:4",[0,2,4,2],.5,50,.62); k.mel('lira',8,"1:1 3:.5 4:.5 5:2 4:.5 3:.5 1:1 7:2 1:1 3:.5 4:.5 5:1 7:1 5:1 4:1 3:.5 2:.5 1:3",.7,1); sting('bardo_wea',k,1.5,.42)
k=Tk('a',80,45,'eol',6); k.pad('tagel',0,"1o:8 1o:8 7o:4 1o:8",.4,40,57,2); k.mel('tagel',2,"5:1.5 4:.5 3:1 2:1 1:3 3:1 4:1 5:2 7:1 5:1 4:1.5 3:.5 2:1 1:4",.62,1); k.mel('gola',10,"1:4 7:2 1:4",.4,0); sting('bardo_ska',k,1.5,.42)
gap=np.zeros(int(.06*SR)); mk=np.zeros(int(.15*SR)); mk[int(.05*SR):int(.05*SR)+3]=[.6,.95,.6]; buf=[mk]; pos=len(mk); MAP={}
for n,L in OUT.items():
    MAP[n]=[]
    for y in L: MAP[n].append([round(pos/SR,4),round(len(y)/SR,4)]); buf+=[y,gap]; pos+=len(y)+len(gap)
z=np.concatenate(buf); w=wave.open('ambienti.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(z,-1,1)*32767).astype('<i2').tobytes()); w.close(); json.dump(MAP,open('ambienti.json','w'),separators=(',',':')); print(len(z)/SR,'s',len(MAP),'suoni',np.isnan(z).any()); print({n:[round(float(np.sqrt((y**2).mean())),3) for y in L] for n,L in OUT.items()})
