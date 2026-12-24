from lib import *
# Il tema di Brumaferro: torna, travestito, in tutta la colonna sonora
TA="1:1.5 2:.5 3:1 | 5:2 4:1 | 3:1 1:1 0:1 | 1:3 | 1:1.5 2:.5 3:1 | 5:1 7:1 8:1 | 7:1 5:.5 4:.5 3:1 | 2:3 | 3:1.5 4:.5 5:1 | 7:2 5:1 | 8:1 7:.5 5:.5 4:1 | 5:3 | 4:1 3:1 1:1 | 0:2 3:1 | 2:1.5 1:.5 0:1 | 1:3"
CA="1:3 1 6 1 1 3 0 5 3 0 6 5 4 0 5 1"
TB="8:2 9:1 | 10:1.5 9:.5 8:1 | 7:1 5:1 7:1 | 8:3 | 8:1 7:1 5:1 | 4:1.5 5:.5 7:1 | 5:1 4:.5 3:.5 2:1 | 1:3 | 8:2 9:1 | 10:1 12:1 11:1 | 10:1 9:.5 8:.5 7:1 | 9:3 | 8:1 7:1 5:1 | 4:1.5 5:.5 3:1 | 2:1 1:1 0:1 | 1:3"
CB="1:3 3 5 1 6 4 0 1 1 3 6 0 1 4 5 1"

def titolo():
    k=Tk('titolo',80,50,'dor',3,'chiesa',-16.5); CA=k.harm(TA,3); CB=k.harm(TB,3); A=[0,2,3,4,3,2]
    k.air('vento',0,60,420,.8); k.n('bord',0,24,38,.5); k.n('gola',3,9,38,.45)
    for b,d in((2,5),(5,8),(9,9),(10.5,12)): k.n('ice',b,1,k.m(d)+24,.5)
    b=12; k.arp('arpa',b,CA,A,.5,50,.55); k.mel('low',b,TA,.62,1); k.pad('du',b+24," ".join(CA.split()[8:]),.32,57,72)
    b=60; k.arp('arpa',b,CA,A,.5,50,.5,.85); k.mel('tagel',b,TA,.72,0,x=.4); k.mel('viol',b+24,"3:1.5 4:.5 5:1 | 7:2 5:1 | 8:1 7:.5 5:.5 4:1 | 5:3 | 4:1 3:1 1:1 | 0:2 3:1 | 2:1.5 1:.5 0:1 | 1:3",.55,1,g=.8); k.pad('co',b,CA,.5,45,60,3); k.bass('bassi',b,CA,[(0,3,0)],.5,36)
    k.dr('gran',b,"X..  ... o.x ...",1,58,4,.5); k.mel('corno',b+42,"1:1 5:5",.5,0,g=.7)
    b=108; k.mel('viol',b,TB,.72,0,g=.95); k.mel('whis',b,TB,.62,1,g=.8); k.mel('corno',b,TB,.55,-1,g=.75); k.arp('lira',b,CB,[0,2,4,2,3,2],.5,50,.55); k.pad('ca',b,CB,.62,50,67,4); k.pad('archi',b,CB,.6,50,70,4,.9); k.bass('bassi',b,CB,[(0,2,0),(2,1,1)],.65,36)
    k.dr('gran',b,"X.x X.. X.x X.xx",1,58,1,.7) if 0 else [k.dr('gran',b+i*6,"X.xx.o X..x.x",.5,58,1,.72) for i in range(8)]; k.dr('bod',b,"o.x.x. X.oxx.",.5,92,8,.5)
    b=156; k.pad('du',b,"1:6 6 4 1:9",.35,57,72); k.arp('arpa',b,"1:3 1 6 6 4 0 1:9",A,.5,50,.45); k.mel('low',b+6,"5:2 4:1 | 3:1 1:1 0:1 | 1:6",.5,1); k.n('cupa',b+18,2,50,.5); k.n('bord',b,24,38,.3); k.end=b+27
    return k

def dun_via():
    k=Tk('dun_via',150,52,'dor',11,'campo',-18); H=[0,2,3,5,3,2]
    A="1:3 3:2 4:1 | 5~:4 4:1 3:1 | 4:3 2^:2 1:1 | 0:5 r:1 | 1:3 3:2 4:1 | 5:2 7:1 8~:3 | 7:2 5:1 4:2 2:1 | 1:5 r:1"; PA=k.harm(A,6,'')
    B="8:3 9^:2 8:1 | 7~:4 5:1 4:1 | 5:3 7:2 8:1 | 9:5 r:1 | 10:3 9^:2 8:1 | 7:2 8:1 5~:3 | 4:2 5:1 3:2 2:1 | 1:5 r:1"; PB=k.harm(B,6,'')
    k.air('vento',0,200,520,.5); k.n('bord',0,48,40,.35)
    b=0; k.arp('arpa',b,"1:6 1 0 0 4 4 1 1",H,1,52,.55); b=48
    k.arp('arpa',b,PA,H,1,52,.5); k.mel('low',b,A,.62,1); b+=48
    k.arp('arpa',b,PA,H,1,52,.5); k.mel('low',b,A,.64,1); k.pad('archi',b,PA,.35,52,69,3,.7); b+=48
    k.arp('arpa',b,PB,H,1,52,.5); k.mel('whis',b,B,.6,1,g=.85); k.pad('archi',b,PB,.4,52,71,3,.75); k.bass('liuto',b,PB,[(0,3,0),(3,3,1)],.5,40); k.dr('bod',b,"o..o.. o..o.x",1,88,4,.35); b+=48
    k.arp('arpa',b,PB,H,1,52,.5); k.mel('viol',b,B,.6,0); k.mel('whis',b+24,"10:3 9^:2 8:1 | 7:2 8:1 5~:3 | 4:2 5:1 3:2 2:1 | 1:5 r:1",.45,1,g=.6); k.pad('du',b,PB,.3,57,72); k.bass('liuto',b,PB,[(0,3,0),(3,3,1)],.55,40); k.dr('bod',b,"x..o.. x..o.x",1,88,4,.4); b+=48
    k.arp('arpa',b,PA,H,1,52,.5); k.mel('viol',b,A,.55,0); k.pad('low',b,PA,.4,71,80,1,.7); k.pad('archi',b,PA,.35,52,69,3,.7); k.bass('liuto',b,PA,[(0,6,0)],.5,40); b+=48
    k.arp('arpa',b,"1:6 0 4 1:12",[0,2,3,5,7,9],1,52,.45); k.mel('low',b+12,"4:3 2^:2 1:1 | 0:3 2:3 | 1:9",.45,1); k.end=b+33
    return k

def dun_borgo():
    k=Tk('dun_borgo',320,50,'mix',12,'sala',-17,.7)
    A="1:1 3 5 8 5 3 | 4 5 4 2 0 2 | 1 3 5 8^ 5 8 | 9 7 5 4 3 2 | 1 3 5 8 5 3 | 4 5 4 2 4 5 | 7^ 5 4 5 3 2 | 1:2 3:1 1:3"; PA=k.harm(A,6,'')
    B="8~:2 9:1 10 9 8 | 7:2 5:1 7:3 | 8:1 5 3 5 8 9 | 10 9 8 9:3 | 8~:2 9:1 10 9 8 | 7 5 4 2 4 5 | 7^ 5 4 5 3 2 | 1:3 1:3"; PB=k.harm(B,6,'')
    C="5~:3 5:1 4 3 | 2 3 4 5:3 | 7:1 5 7 8 7 5 | 4:3 2:3 | 5~:3 5:1 4 3 | 2 3 4 5 7 8 | 9^ 8 7 5 4 2 | 1:3 1:3"; PC=k.harm(C,6,'')
    str_=[(0,3),None,(2,4),(0,3),(2,4),(2,5)]
    def rhythm(b,p,full=1): k.arp('bouz',b,p,str_,1,50,.5,ring=1.1); full and (k.bass('liuto',b,p,[(0,2.6,0),(3,2.6,1)],.6,38),k.dr('bod',b,"X.oxoo X.oxox",1,96,4,.62),k.dr('son',b,"x.ox.o",1,1,8,.35))
    b=0; k.arp('bouz',b,"1:6 4 0 1",str_,1,50,.5,ring=1.1); k.dr('bod',b+12,"x..x.. x.ox.x",1,96,1,.5); b=24
    for r in(0,1): rhythm(b,PA,r); k.mel('whis',b,A,.66,1); b+=48
    for r in(0,1): rhythm(b,PB); k.mel('whis',b,B,.68,1); r and k.mel('viol',b,B,.55,0,g=.8); b+=48
    for r in(0,1): rhythm(b,PC); k.mel('viol',b,C,.7,0,x=.4); r and k.mel('fla',b,C,.5,1,g=.7); b+=48
    for t,p in((A,PA),(B,PB)):
        for r in(0,1): rhythm(b,p); k.mel('viol',b,t,.7,0,x=.4); k.mel('whis',b,t,.66,1,g=.9); r and k.mel('piva',b,t,.5,1 if t is A else 0,g=.55); k.dr('mani',b,"...x.. ...x.x",1,1,4,.45); b+=48
    k.arp('arpa',b,"1:6",[0,2,3,5,7,8],.5,50,.6); k.n('whis',b,3,k.m(8)+12,.6); k.n('viol',b,3,k.m(5),.6); k.raw('bod',b,92,.7); k.end=b+4
    return k

def dun_guerra():
    k=Tk('dun_guerra',132,45,'dor',13,'sala',-14.5,.75)
    O="1:.5 1 3 1 5 1 3 1 | 0 0 2 0 4 0 2 0 | 1 1 3 1 5 7 8 7 | 5 4 3 4 2 1 0 2"; P1=k.harm(O,4,'o')
    A="1:.5 3 1 3 5:1 7:.5 5 | 4 5 4 2 0:1 2:.5 4 | 1 3 1 3 5 7 8:1 | 7:.5 5 4 2 1:1 0:1"; PA=k.harm(A,4,'o')
    B="8~:1.5 7:.5 8:1 9:1 | 10:1.5 9:.5 8:1 7:1 | 8:1 5:1 7:.5 5 4 2 | 5:3 4:1 | 8~:1.5 7:.5 8:1 9:1 | 10:1 12:1 11:.5 10 9:1 | 8:.5 7 5 4 5:.5 4 2 0 | 1:4"; PB=k.harm(B,4,'')
    dr1="X..xo.x.X..xx.xx"; 
    def base(b,n,h=1): k.dr('gran',b,"X.....x.X..x....",.25,68,n,.8,g=0.55); k.dr('bod',b,dr1,.25,100,n,.62); h and k.dr('rul',b,"....x..o....x.oo",.25,190,n,.5)
    k.n('bord',0,16,45,.6); k.dr('gran',0,"X...X...X...X.xx X...X...X...XXXX",.5,68,1,.85,g=0.55) ; k.mel('corno',0,"1:1.5 5:4.5 r:2 | 1:1.5 5:2.5 8:4",.85,1); b=16
    base(b,4); k.mel('archi',b,O,.62,0,x=.6,leg=False,art=.6); k.bass('bassi',b,P1,[(0,1,0),(1.5,.5,0),(2,1,0),(3.5,.5,1)],.7,33); b+=16
    for r in(0,1): base(b,4); k.mel('viol',b,A,.75,1,x=.6); r and k.mel('whis',b,A,.7,2,g=.8); k.mel('archi',b,O,.5,0,x=.5,leg=False,art=.6); k.bass('bassi',b,PA,[(0,1,0),(1.5,.5,0),(2,1,0),(3.5,.5,1)],.7,33); b+=16
    for r in(0,1): base(b,8); k.mel('piva',b,B,.75,1,g=1.05); k.mel('viol',b,B,.6,1 if r else 0,g=.7); k.pad('ca',b,PB,.6,48,64,4,x=.0); k.bass('bassi',b,PB,[(0,1.5,0),(1.5,.5,0),(2,1,1),(3,1,0)],.72,33); r and k.mel('corno',b,"r:12 5:4 r:12 8:4",.75,0); b+=32
    k.dr('gran',b,"X.x.X.x.X.x.XxXx",.25,68,4,.85,g=0.55); k.mel('archi',b,O,.72,0,x=.8,leg=False,art=.6); k.mel('ott',b,"1:4 | 0:4 | 3:4 | 2:2 0:2",.75,1); k.bass('bassi',b,P1,[(0,.5,0),(.5,.5,0),(1.5,.5,0),(2,1,0),(3.5,.5,1)],.75,33); b+=16
    for r in(0,1): base(b,4); k.mel('viol',b,A,.78,1,x=.6); k.mel('piva',b,A,.7,1,g=.8); k.pad('ott',b,PA,.6,52,69,2); k.bass('bassi',b,PA,[(0,1,0),(1.5,.5,0),(2,1,0),(3.5,.5,1)],.72,33); b+=16
    base(b,8); k.mel('piva',b,B,.8,1); k.mel('whis',b,B,.7,1,g=.8); k.mel('viol',b,B,.7,0); k.pad('ca',b,PB,.75,50,67,4); k.mel('corno',b,"r:12 5:4 r:12 8:4",.85,0); k.bass('bassi',b,PB,[(0,1.5,0),(1.5,.5,0),(2,1,1),(3,1,0)],.75,33); b+=32
    k.raw('gran',b,55,1); k.end=b
    return k

def wea_via():
    k=Tk('wea_via',76,50,'dor',21,'chiesa',-18.5,.9); L=[0,1,2,3,2,1]
    A="1:1 2:1 3:1 | 4:2 3:1 | 2:1 3:.5 2:.5 1:1 | 0:3 | 1:1 2:1 3:1 | 5:2 4:1 | 3:1 2:1 0:1 | 1:3"; PA=k.harm(A,3,'o')
    B="5:1 6:1 5:1 | 7:2 5:1 | 4:1 5:.5 4:.5 3:1 | 2:3 | 3:1 4:1 5:1 | 4:1.5 3:.5 2:1 | 1:1 0:1 2:1 | 1:3"; PB=k.harm(B,3,'')
    k.air('vento',0,130,380,.45); k.n('camp',0,3,50,.38); k.n('camp',12,3,50,.3); k.arp('lira',0,"1o:3 1o 0o 0o 4o 4o 1o 1o",L,.5,50,.55); b=24
    k.arp('lira',b,PA,L,.5,50,.5); k.mel('fla',b,A,.6,1); b+=24
    k.arp('lira',b,PA,L,.5,50,.5); k.mel('co',b,A,.55,0,dbl=-3); k.n('bord',b,24,38,.35); b+=24
    k.arp('lira',b,PB,L,.5,50,.52); k.mel('fla',b,B,.62,1); k.pad('archi',b,PB,.42,50,68,3,.8); k.bass('bassi',b,PB,[(0,3,0)],.42,38); b+=24
    k.arp('arpa',b,PB,[0,2,3,5,3,2],.5,50,.5); k.mel('co',b,B,.6,0); k.mel('viol',b,B,.5,1,g=.7); k.pad('archi',b,PB,.45,50,68,3,.8); k.bass('bassi',b,PB,[(0,3,0)],.48,38); k.dr('gran',b,"o.. ... ..o ...",1,60,2,.4); b+=24
    k.n('camp',b,3,50,.35); k.arp('lira',b,PA,L,.5,50,.5); k.mel('da',b,A,.42,1,g=.8); k.mel('co',b,"1:6 | 2:3 | 0:3 | 1:6 | 0:3 | 1:3",.45,0,dbl=-3); b+=24
    k.mel('fla',b,"5:2 4:1 | 3:1 1:1 0:1 | 1:6",.5,1); k.arp('lira',b,"1o:3 0o 1o:6",L,.5,50,.42); k.n('camp',b+6,3,50,.32); k.end=b+13
    return k

def wea_borgo():
    k=Tk('wea_borgo',150,55,'dor',22,'sala',-17,.75)
    A="1:1 1:.5 2 3:1 | 2:1 0:1 2:1 | 3:1 4:.5 3 2 1 | 2:2 0:1 | 1:1 1:.5 2 3:1 | 4:1 5:1 4:1 | 3:.5 2 1 0 2:1 | 1:3"; PA=k.harm(A,3,'o')
    B="5:1 5:.5 6 7:1 | 5:1 4:1 5:1 | 7:.5 6 5 4 3:1 | 4:2 2:1 | 5:1 5:.5 6 7:1 | 8:1 7:1 5:1 | 4:.5 3 2 0 2:1 | 1:3"; PB=k.harm(B,3,'')
    C="8:1.5 7:.5 8:1 | 9:1 7:1 5:1 | 6:.5 7 8:1 7:.5 6 | 5:3 | 4:1 5:.5 4 3:1 | 5:1 3:1 1:1 | 2:.5 3 2 1 0:1 | 1:3"; PC=k.harm(C,3,'')
    def rit(b,m=1): k.dr('tamb',b,"X..xx. X..x.x",.5,200,4,.6); k.dr('gran',b,"o..... ......",.5,72,4,.4); m and k.dr('son',b,"o.x.x.",.5,1,8,.45)
    k.n('ghir',0,200*1.0,55,.32); k.n('ghir',0,200,62,.24); rit(0,0); k.arp('lira',12,"1o:3 0o 1o 1o",[0,None,2,3,2,1],.5,55,.55); b=24
    for r in(0,1): rit(b,r); k.mel('fla',b,A,.7,1,leg=True); k.arp('lira',b,PA,[0,None,2,3,2,1],.5,55,.5); b+=24
    for r in(0,1): rit(b); k.mel('piva',b,B,.6,0,g=.85); k.arp('bouz',b,PB,[(0,2),None,(1,3),(0,2),(1,3),None],.5,55,.5,ring=1.4); k.bass('liuto',b,PB,[(0,1.5,0),(2,1,1)],.6,38); r and k.mel('fla',b,B,.6,1,g=.8); b+=24
    for r in(0,1): rit(b); k.mel('viol',b,C,.68,0); k.arp('lira',b,PC,[0,None,2,3,2,1],.5,55,.5); k.bass('liuto',b,PC,[(0,1.5,0),(2,1,1)],.6,38); r and k.pad('ca',b,PC,.4,50,65,3); b+=24
    for t,p in((A,PA),(B,PB)):
        rit(b); k.dr('mani',b,"..x.x.",.5,1,8,.5); k.mel('fla',b,t,.7,1); k.mel('piva',b,t,.6,0 if t is B else 1,g=.7); k.mel('viol',b,t,.6,0); k.arp('bouz',b,p,[(0,2),None,(1,3),(0,2),(1,3),None],.5,55,.5,ring=1.4); k.bass('liuto',b,p,[(0,1.5,0),(2,1,1)],.62,38); b+=24
    k.raw('tamb',b,200,.7); k.raw('gran',b,72,.5); k.n('fla',b,2,k.m(8)+12,.6); k.n('viol',b,2,k.m(5),.6); k.ev=[e if 'bow 3' not in e[1] else (e[0],e[1].replace(e[1].split()[3],f'{k.t(b+2):.3f}',1)) for e in k.ev]; k.end=b+2.5
    return k

def wea_guerra():
    k=Tk('wea_guerra',116,50,'eol',23,'chiesa',-14.5,.55)
    O="1:.5 1 1 3 1 1 5 4 | 1 1 1 3 1 1 0 -1 | 1 1 1 3 1 1 5 4 | 6 5 4 3 4 2 0 2"; PO="1o:4 1o 1o 4o:2 0o:2"
    A="1:1.5 2:.5 3:2 | 5:3 4:1 | 3:1 1:1 0:1 2:1 | 1:4 | 1:1.5 2:.5 3:2 | 5:1 7:1 8:2 | 7:1 5:.5 4 3:1 4:1 | 2:4"; PA=k.harm(A,4,'')
    B="8:3 7:1 | 6:2 5:2 | 4:1.5 5:.5 6:1 4:1 | 5:4 | 8:3 9:1 | 10:2 8:2 | 7:1 6:1 5:1 4:1 | 5:4"; PB=k.harm(B,4,'')
    def base(b,n,q=1): k.dr('gran',b,"X.....x.X.....xx",.25,66,n,.82,g=0.55); q and k.dr('rul',b,"X.ooX.oox.ooX.xx",.25,185,n,.5); k.dr('tamb',b,"x...x...x...x.x.",.25,170,n,.4)
    k.n('camp',0,4,38,.6); k.n('camp',8,4,38,.6); k.mel('ott',0,"1:3 5:.5 5:.5 | 8:4 | 7:3 5:.5 4:.5 | 5:4",.8,0,dbl=-3); k.dr('gran',0,"X...X...X...X.X. X...X...X.X.XXXX",.5,66,1,.8,g=0.55); b=16
    for r in(0,1): base(b,4,r); k.mel('archi',b,O,.68,0,x=.6,leg=False,art=.55); k.bass('bassi',b,PO,[(0,1,0),(1.5,.5,0),(2,1,0),(3,.5,0),(3.5,.5,1)],.7,38); b+=16
    base(b,8); k.mel('ott',b,A,.78,1,g=1.0); k.mel('archi',b,O+"|"+O,.5,0,x=.5,leg=False,art=.55); k.bass('bassi',b,PA,[(0,1,0),(1.5,.5,0),(2,1,0),(3,1,0)],.72,38); b+=32
    base(b,8); k.mel('ca',b,A,.8,0,dbl=-7); k.mel('viol',b,A,.65,1); k.pad('archi',b,PA,.55,50,69,4); k.bass('bassi',b,PA,[(0,1,0),(1.5,.5,0),(2,1,0),(3,1,0)],.74,38); k.mel('corno',b,"r:12 1:4 r:12 5:4",.8,0); b+=32
    base(b,8); k.mel('ott',b,B,.82,0,g=1.05); k.mel('da',b,B,.6,1,g=.85); k.pad('ca',b,PB,.6,48,64,4); k.pad('archi',b,PB,.62,50,70,4); k.bass('bassi',b,PB,[(0,2,0),(2,1,0),(3,1,1)],.76,38); k.n('camp',b,4,38,.5); k.n('camp',b+16,4,38,.5); b+=32
    k.dr('gran',b,"X...X...X..xX.xx",.25,66,4,.85,g=0.55); k.mel('archi',b,O,.75,0,x=.8,leg=False,art=.55); k.pad('ca',b,"1o:.5 1o:.5",.9,45,60,3,1.6,x=1); [k.pad('ca',b+q,"1o:.45",.85,45,60,3,1.6,x=1) for q in(4,5.5,8,12,13.5,14.5)]; k.bass('bassi',b,PO,[(0,.5,0),(.5,.5,0),(1.5,.5,0),(2,1,0),(3,1,0)],.75,38); b+=16
    base(b,8); k.mel('ott',b,A,.85,1); k.mel('ca',b,A,.8,0,dbl=-7); k.mel('viol',b,A,.7,1); k.pad('archi',b,PA,.6,50,69,4); k.bass('bassi',b,PA,[(0,1,0),(1.5,.5,0),(2,1,0),(3,1,0)],.76,38); b+=32
    k.raw('gran',b,54,1); k.n('camp',b,4,38,.6); k.end=b
    return k

def ska_via():
    k=Tk('ska_via',58,45,'eol',31,'grotta',-18.5,.7)
    A="1:3 2:1 | 3:2 2:1 1:1 | 5:3 4:1 | 3:4 | 4:2 3:1 2:1 | 1:2 0:2 | 2:1.5 1:.5 0:1 -1:1 | 1:4"; PA=k.harm(A,4,'o')
    B="5:2 6:1 5:1 | 8:3 7:1 | 6:1 5:1 3:1 4:1 | 5:4 | 5:2 6:1 5:1 | 8:2 10:1 9:1 | 8:1.5 7:.5 5:1 4:1 | 5:4"; PB=k.harm(B,4,'')
    k.air('vento',0,150,460,1.0); k.air('rimb',0,150,60,.5); k.n('tagel',0,16,45,.4,send=.5); k.n('gola',4,10,45,.5)
    for b,d in((2,8),(3.5,12),(7,10),(10,9),(11,8),(14,5)): k.n('ice',b,1,k.m(d)+36,.45)
    b=16; k.n('tagel',b,32,45,.34,pan=.3,x=.2); k.mel('tagel',b,A,.68,1); k.arp('lira',b,PA,[0,2,1,3],1,45,.4,ring=2.5); b+=32
    k.n('gola',b,15,45,.5); k.n('gola',b+16,15,45,.5); k.mel('tagel',b,A,.7,1); k.mel('low',b,"5:4 | 5:4 | 8:4 | 7:4 | 6:4 | 5:4 | 4:4 | 5:4",.4,1,g=.8); k.pad('co',b,PA,.45,45,60,3); k.dr('gran',b,"o... .... o..o ....",1,50,2,.5); b+=32
    k.mel('da',b,B,.55,1,g=.95,send=.95); k.pad('co',b,PB,.5,45,62,4); k.bass('bassi',b,PB,[(0,4,0)],.5,33); k.arp('arpa',b,PB,[0,2,3,4,5,4,3,2],.5,45,.4); k.dr('gran',b,"X..o x... X..o x.x.",1,50,2,.5); k.mel('lur',b+12,"1:1 5:3",.5,0); k.mel('lur',b+28,"1:1 5:3",.5,0); b+=32
    k.n('tagel',b,16,45,.3,pan=.3); M="4:2 3:1 2:1 | 1:2 0:2 | 2:1.5 1:.5 0:1 -1:1 | 1:4"; k.mel('tagel',b,M,.6,1); k.pad('du',b,k.harm(M,4),.3,57,72); 
    for q,d in((1,8),(5,10),(9.5,9),(13,8),(14.5,5)): k.n('ice',b+q,1,k.m(d)+36,.4)
    k.end=b+17
    return k

def ska_borgo():
    k=Tk('ska_borgo',152,50,'lid',32,'sala',-17,.65)
    A="1:1 3:.5 5 3:1 | 2:.5 3 4 3 2:1 | 1:1 3:.5 5 8:1 | 7:.5 5 6 5 3:1 | 1:1 3:.5 5 3:1 | 2:.5 3 4 5 6:1 | 5:.5 4 3 2 3 1 | 1:2 r:1"; PA=k.harm(A,3,'')
    B="8~:1 7:.5 8 9:1 | 8:.5 7 5 6 7:1 | 8:1 5:.5 6 5 4 | 3:1 5:2 | 8~:1 7:.5 8 9:1 | 10:.5 9 8 7 6:1 | 5:.5 4 3 2 3 1 | 1:2 r:1"; PB=k.harm(B,3,'')
    C="5:1 4:.5 5 3:1 | 5:.5 6 5 4 3:1 | 2:1 3:.5 4 5 6 | 5:2 r:1 | 5:1 4:.5 5 3:1 | 5:.5 6 7 8 6:1 | 5:.5 4 3 2 3 1 | 1:2 r:1"; PC=k.harm(C,3,'')
    def rit(b,m=1): k.dr('passo',b,"X.. x.. X.. x.x",1,70,2,.7); m and k.dr('mani',b,"..x ..x ..x .xx",1,1,2,.45); m and k.dr('bod',b,"X..x.. X..xx.",.5,82,4,.5)
    def hard(b,t,v=.72,o=0): k.mel('viol',b,t,v,o,x=.7); 
    k.dr('passo',0,"X.x X.x X.x X.x",1,70,1,.6); k.mel('viol',0,"1:3 5:3 1:3 5:3",.4,0); k.n('viol',0,12,50,.35); b=12
    for r in(0,1): rit(b,r); hard(b,A); k.mel('viol',b,"1:3 1 1 1 1 1 1 1:2",.32,0,pan=.35,leg=False); k.arp('lira',b,PA,[0,None,2,1,3,None],.5,50,.45); b+=24
    for r in(0,1): rit(b); hard(b,B); r and k.mel('tagel',b,B,.5,0,g=.8); k.arp('lira',b,PB,[0,None,2,1,3,None],.5,50,.45); k.bass('liuto',b,PB,[(0,2,0),(2,1,1)],.55,38); b+=24
    for r in(0,1): rit(b); k.mel('fla' if r else 'tagel',b,C,.68,1 if r else 0); r and hard(b,C,.55); k.arp('arpa',b,PC,[0,2,3,4,3,2],.5,50,.45); k.bass('liuto',b,PC,[(0,2,0),(2,1,1)],.58,38); b+=24
    for t,p in((A,PA),(B,PB),(B,PB)):
        rit(b); hard(b,t,.76); k.mel('fla',b,t,.62,1,g=.85); k.mel('tagel',b,t,.55,0,g=.7); k.pad('ca',b,p,.4,50,64,3) if p is PB else 0; k.arp('lira',b,p,[0,None,2,1,3,None],.5,50,.5); k.bass('liuto',b,p,[(0,2,0),(2,1,1)],.6,38); b+=24
    k.raw('passo',b,70,.9); k.raw('bod',b,82,.7); k.n('viol',b,2,k.m(8),.7); k.n('viol',b,2,k.m(5),.5); k.end=b+2.5
    return k

def ska_guerra():
    k=Tk('ska_guerra',108,45,'fri',33,'sala',-14.5,.8)
    O="1:.75 1:.25 2:.5 1:.5 3:.5 1:.5 2:.5 1:.5 | 1:.75 1:.25 2:.5 1:.5 0:.5 1:.5 -1:.5 0:.5"
    A="1:2 2:1 1:1 | 3:3 2:1 | 1:1 0:1 -1:1 0:1 | 1:4 | 1:2 3:1 4:1 | 5:3 4:1 | 3:1 2:1 1:1 0:1 | 1:4"; PA=k.harm(A,4,'o')
    B="5:1.5 6:.5 5:2 | 8:3 7:1 | 6:1 5:1 4:1 3:1 | 5:4 | 5:1.5 6:.5 5:2 | 8:2 9:1 8:1 | 7:1 6:1 5:1 2:1 | 1:4"; PB=k.harm(B,4,'')
    def base(b,n,q=1): k.dr('gran',b,"X..X..X.X..X..xx",.25,62,n,.9,g=0.55); k.dr('passo',b,"X...X...X...X...",.25,62,n,.7); q and k.dr('bod',b,"x.xxx.xxx.xxx.xx",.25,78,n,.45)
    def hu(b,n): 
        for i in range(n):
            for q in(0,1.5,3): k.pad('ca',b+i*4+q,"1o:.4",.9,40,57,3,1.6,x=1); 
    k.n('gola',0,15,45,.8); k.n('gola',0,15,33+12,.6,pan=.4); k.mel('lur',0,"1:4 5:4 | 1:4 8:4",.85,0); k.dr('gran',0,"X.......X.....x. X...X...X.X.XXXX",.5,62,1,.9,g=0.55); b=16
    for r in(0,1): base(b,4,r); k.mel('tagel',b,O+"|"+O,.75,0,x=.6,leg=False,art=.8); k.bass('bassi',b,"1o:4 1o 1o 1o:2 0o:2",[(0,.75,0),(.75,.75,0),(1.5,.5,0),(2,.75,0),(2.75,.75,0),(3.5,.5,0)],.75,33); r and hu(b,4); b+=16
    base(b,8); k.mel('tagel',b,A,.85,1,x=.6); k.mel('gola',b,A,.7,0,dbl=None); k.mel('archi',b,(O+"|")*3+O,.5,0,x=.4,leg=False,art=.6); k.bass('bassi',b,PA,[(0,.75,0),(.75,.75,0),(1.5,.5,0),(2,.75,0),(2.75,.75,0),(3.5,.5,0)],.75,33); b+=32
    base(b,8); k.mel('ca',b,B,.9,0,dbl=-7,g=1.1); k.mel('corno',b,B,.75,0,g=.9); k.pad('archi',b,PB,.6,45,66,4); k.bass('bassi',b,PB,[(0,.75,0),(.75,.75,0),(1.5,.5,0),(2,.75,0),(2.75,.75,0),(3.5,.5,0)],.78,33); b+=32
    k.dr('gran',b,"X..xX..xX..xX.XX",.25,62,4,.95,g=0.55); hu(b,4); k.mel('lur',b,"1:4 2:4 1:4 0:4",.85,0); k.dr('inc',b,"x.......x.......",.25,480,4,.45); b+=16
    base(b,8); k.mel('tagel',b,A,.88,1,x=.7); k.mel('ca',b,A,.85,0,dbl=-7); k.mel('viol',b,A,.65,1,g=.8); k.mel('archi',b,(O+"|")*3+O,.55,0,x=.5,leg=False,art=.6); k.mel('lur',b,"r:12 1:4 r:12 5:4",.85,0); k.bass('bassi',b,PA,[(0,.75,0),(.75,.75,0),(1.5,.5,0),(2,.75,0),(2.75,.75,0),(3.5,.5,0)],.78,33); b+=32
    k.raw('gran',b,49,1); k.end=b
    return k

def frontiera():
    k=Tk('frontiera',62,45,'eol',41,'grotta',-18.5,.62); L=[0,2,3,2]
    k.air('vento',0,170,340,1.0); k.air('rimb',0,170,60,.7); k.n('bord',0,60,33+12,.35); k.n('cupa',1,2,45,.45); b=6
    k.mel('tagel',b,"5:4 4:2 | 3:3 2:1 1:2 | 0:4 2:2 | 1:6",.55,0); k.arp('lira',b,"1o:6 1o 0o 1o",[0,1,2,3,2,1],1,45,.42); b+=24
    M="8:3 7:1 5:2 | 4:3 5:1 3:2 | 2:3 3:1 0:2 | 1:6"; P=k.harm(M,6); k.mel('low',b,M,.55,1); k.arp('arpa',b,P,[0,2,3,4,3,2],1,45,.42); k.pad('archi',b,P,.35,52,67,3); b+=24
    k.mel('co',b,"1:2 2:1 3:3 | 5:3 4:3 | 3:2 1:1 0:3 | 1:6",.55,0,dbl=-3); k.arp('lira',b,"1o:6 5o 0o 1o",[0,1,2,3,2,1],1,45,.42); k.dr('gran',b,"X.... . o..o..",1,50,2,.5); k.mel('lur',b+21,"1:1 5:4",.45,0); b+=24
    M="3:3 4:1 5:2 | 7:3 5:1 4:2 | 5:4 3:2 | 1:6 | 8:3 7:1 6:2 | 5:3 6:1 4:2 | 3:2 2:2 0:2 | 1:6"; P=k.harm(M,6); k.mel('viol',b,M,.65,1); k.pad('archi',b,P,.5,48,67,4); k.bass('bassi',b,P,[(0,6,0)],.5,33); k.pad('du',b+24," ".join(P.split()[4:]),.32,57,72); k.arp('arpa',b,P,[0,2,3,4,5,4],1,45,.42); k.dr('gran',b,"X..o.. x....o",1,50,4,.5); k.mel('corno',b+18,"1:1 5:5",.5,0); b+=48
    k.mel('tagel',b,"3:3 2:1 1:2 | 0:4 2:2 | 1:9",.5,0); k.n('cupa',b+12,2,45,.4); k.arp('lira',b,"1o:6 0o 1o",[0,1,2,3,2,1],1,45,.36); k.end=b+22
    return k

def assedio():
    k=Tk('assedio',98,45,'arm',42,'chiesa',-14,.55)
    A="1:1.5 2:.5 3:1 5:1 | 5:3 4:1 | 3:1 1:1 b7:2 | 1:4 | 1:1.5 2:.5 3:1 5:1 | 8:3 7:1 | 6:1 5:1 4:1 3:1 | 2:4".replace('b7','0'); PA=k.harm(A,2,'')
    B="8:2 9:1 10:1 | 9:3 8:1 | 7:1 8:1 9:1 5:1 | 8:4 | 10:2 9:1 8:1 | 6:3 8:1 | 7:1 6:1 4:1 2:1 | 1:4"; PB=k.harm(B,2,'')
    O="1:.5 1 1 1 3 1 1 1 | 1 1 1 1 4 1 3 1"
    def base(b,n,q=1): k.dr('gran',b,"X.x.X.x.X.x.X.xx" if q>1 else "X.....x.X..x..x.",.25,60,n,.95,g=0.58); k.dr('rul',b,"X..xX..xX..xX.xx",.25,180,n,.55); k.dr('inc',b,"x...............",.25,430,n,.4)
    k.n('camp',0,4,33,.8); k.dr('gran',0,"X...X...X...X...X.X.X.X.XXXXXXXX",.5,60,1,.9,g=0.58); k.pad('ott',0,"1:4 4 6 5M",.85,45,62,3); k.pad('ca',8,"6:4 5M",.7,48,66,4); b=16
    base(b,4); k.mel('archi',b,O+"|"+O,.75,0,x=.7,leg=False,art=.55); k.bass('bassi',b,"1o:4 1o 1o 5o",[(0,1,0),(1,.5,0),(1.5,.5,0),(2,1,0),(3,1,0)],.78,33); b+=16
    for r in(0,1): base(b,8,1+r); k.mel('ott',b,A,.85,0+r); k.mel('ca',b,A,.85,0,dbl=-7) if r else 0; k.pad('archi',b,PA,.6,45,68,4); k.mel('viol',b,A,.7,1) if r else 0; k.bass('bassi',b,PA,[(0,1,0),(1,.5,0),(1.5,.5,0),(2,1,0),(3,1,1)],.78,33); b+=32
    k.pad('co',b,"1:8 6 4 5M",.6,45,62,4); k.mel('da',b,"5:4 8:4 | 8:4 10:4 | 8:4 6:4 | 7:8",.55,1); k.dr('gran',b,"X.......x.......X.......x...x.x.",.25,60,4,.75,g=0.58); k.bass('bassi',b,"1:8 6 4 5M",[(0,8,0)],.6,33); k.mel('corno',b+14,"1:.5 1:.5 5:3",.8,0); b+=32
    base(b,8,2); k.mel('ott',b,B,.9,0); k.mel('da',b,B,.7,1); k.mel('viol',b,B,.75,1); k.pad('ca',b,PB,.8,48,66,4); k.pad('archi',b,PB,.65,48,69,4); k.bass('bassi',b,PB,[(0,1,0),(1,.5,0),(1.5,.5,0),(2,1,0),(3,1,1)],.8,33); k.n('camp',b,4,33,.6); k.n('camp',b+16,4,33,.6); b+=32
    k.raw('gran',b,47,1); k.n('camp',b,4,33,.7); k.end=b
    return k

def sotterraneo():
    k=Tk('sotterraneo',50,38,'fri',43,'grotta',-20,.8)
    k.air('rimb',0,110,50,1.0); k.air('suss',4,40,900,.7); k.air('suss',58,44,1300,.6); k.n('bord',0,100,38,.3); k.n('bassi',2,14,38,.35); k.n('bassi',18,14,39,.3); k.n('bassi',34,16,38,.35); k.n('bassi',52,20,36,.35); k.n('bassi',74,22,38,.35)
    for b,d,v in((1,38,.5),(17,45,.35),(33,39,.45),(50,38,.5),(66,43,.35),(82,39,.4),(94,38,.5)): k.n('cupa',b,2,d,v)
    k.pad('du',8,"1o:8 2:8",.28,55,70,3); k.pad('du',40,"2:6 0:6 1o:8",.3,55,72,3); k.pad('co',60,"1o:8 2:6 1o:8",.4,38,55,3); k.mel('da',28,"5:3 6:2 5:4 | 4:2 3:2 2:5",.32,2,g=.7,send=.95)
    k.mel('tagel',46,"1:4 2:2 1:3 | 0:3 1:5",.42,1,send=.7); k.mel('low',70,"5:3 6:1 5:3 | 3:2 2:2 1:6",.36,2,g=.8,send=.8); k.n('gola',62,8,38,.5); k.n('gola',76,9,38,.5)
    for i in range(26): k.n('ice',3+i*3.7+k.R.random()*2,1,k.m(k.R.choice([1,2,5,6,8,9]))+k.R.choice([48,60]),.22+.2*k.R.random(),pan=k.R.uniform(-.8,.8),send=.9)
    for i in range(7): k.raw('gran',12+i*13+k.R.random()*3,44,.35)
    k.end=100; return k

def vittoria():
    k=Tk('vittoria',104,50,'mix',51,'chiesa',-15,.6)
    k.dr('gran',0,"X.xxX...X.xxX...X...............",.25,56,1,.9); k.dr('rul',0,"xxxxX...xxxxX...X...............",.25,190,1,.5); k.mel('ott',0,"1:.5 1:.5 3:1 | 5:1 4:.5 5:.5 | 8:4",.9,1); k.mel('corno',0,"1:2 5:2 8:4",.9,0); k.pad('ca',0,"1:2 0:2 1:4",.85,50,69,4); k.pad('archi',0,"1:2 0:2 1:4",.7,50,72,4); k.bass('bassi',0,"1:2 0:2 1:4",[(0,4,0)],.8,38); k.mel('whis',4,"8:.25 9 10 12 8:3",.7,1); k.n('camp',4,4,50,.6); k.end=8; return k
def caduta():
    k=Tk('caduta',60,50,'eol',52,'grotta',-18,.6)
    k.raw('gran',0,46,.9); k.raw('gran',1,46,.5); k.n('cupa',0,2,38,.7); k.mel('tagel',.5,"5:1.5 4:.5 3:1 2:1 1:1 0:1 | 1:4",.65,0); k.pad('du',1,"1:3 6 1o:5",.34,57,72); k.pad('co',1,"1:3 6 1o:5",.45,43,60,3); k.n('bassi',0,11,38,.5); k.end=11; return k
ALL=[titolo,dun_via,dun_borgo,dun_guerra,wea_via,wea_borgo,wea_guerra,ska_via,ska_borgo,ska_guerra,frontiera,assedio,sotterraneo,vittoria,caduta]
if __name__=='__main__':
    import sys; from multiprocessing import Pool
    w=sys.argv[1:]; L=[f for f in ALL if not w or f.__name__ in w]
    def go(f): return render(f())
    with Pool(2) as p:
        for r in p.imap(go,L): print(json.dumps(r),flush=True)
