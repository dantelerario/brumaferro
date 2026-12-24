# Atlante di fronde dipinte, con trasparenza: 0 latifoglia, 1 ramo di pino, 2 erica, 3 foglie secche, 4 felce, 5 fiori di campo, 6 canne, 7 sottobosco, 8 grano, 9 cardi
import cairocffi as cairo, numpy as np, math, cv2
S=512; NT=10; out=np.zeros((S,S*NT,4),np.float32); rs=np.random.RandomState(5)
def layer(fn):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,S,S); c=cairo.Context(s); fn(c); return np.frombuffer(bytes(s.get_data()),np.uint8).reshape(S,S,4).astype(np.float32)
def leaf(c,x,y,a,L,W,b,hue=0):
    c.save(); c.translate(x,y); c.rotate(a)
    g=cairo.LinearGradient(0,-W,0,W); g.add_color_stop_rgb(0,min(1,b*1.25+hue),min(1,b*1.25),b*1.1); g.add_color_stop_rgb(.5,b+hue,b,b*.92); g.add_color_stop_rgb(.52,b*.72+hue,b*.72,b*.7); g.add_color_stop_rgb(1,b*.6+hue,b*.6,b*.62)
    c.move_to(0,0); c.curve_to(L*.25,-W*1.1,L*.7,-W*.9,L,0); c.curve_to(L*.7,W*.9,L*.25,W*1.1,0,0); c.set_source(g); c.fill_preserve(); c.set_source_rgba(b*.35,b*.35,b*.35,.5); c.set_line_width(1.1); c.stroke()
    c.set_source_rgba(b*1.35,b*1.35,b*1.2,.6); c.set_line_width(1.3); c.move_to(0,0); c.line_to(L*.9,0); c.stroke(); c.restore()
def twig(c,x,y,a,L,w,b=.22):
    c.set_source_rgb(b,b*.85,b*.75); c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(x,y); c.line_to(x+math.cos(a)*L,y+math.sin(a)*L); c.stroke()
def broad(c):
    for i in range(9): a=i*.7; twig(c,256,256,a,150+30*math.sin(i*3),4)
    P=[]
    for i in range(330): r=235*math.sqrt(rs.rand()); a=rs.rand()*6.283; P.append((r,a))
    P.sort(key=lambda p:-p[0])
    for k,(r,a) in enumerate(P): d=k/len(P); leaf(c,256+math.cos(a)*r*.86,256+math.sin(a)*r*.86,a+rs.uniform(-1.1,1.1),rs.uniform(30,50),rs.uniform(9,15),(.34+.5*d)*rs.uniform(.8,1.12),rs.uniform(-.03,.05))
def pine(c):
    def br(x,y,a,L,b,w):
        twig(c,x,y,a,L,w,.2); n=int(L/3.6)
        for i in range(n):
            t=i/n; px,py=x+math.cos(a)*L*t,y+math.sin(a)*L*t; ln=30*(1-t*.55)*rs.uniform(.8,1.15)
            for s in(1,-1):
                q=b*rs.uniform(.65,1.25); c.set_source_rgb(min(1,q*.96),min(1,q),min(1,q*.93)); c.set_line_width(2.9); aa=a+s*rs.uniform(.45,.85); c.move_to(px,py); c.line_to(px+math.cos(aa)*ln,py+math.sin(aa)*ln); c.stroke()
    for lay,b in((0,.36),(1,.58),(2,.82)):
        for i in range(9):
            t=.08+i*.1+lay*.03
            for s in(1,-1): br(20+470*t*.92,256+rs.uniform(-6,6),s*(.95-t*.45)+rs.uniform(-.1,.1),200*(1-t)**.75*(1-lay*.17)+22,b,3)
        br(14,256,rs.uniform(-.03,.03),480,b,5-lay)
def heath(c):
    for i in range(46):
        x=256+rs.uniform(-190,190); y=508; a=-math.pi/2+(x-256)/300+rs.uniform(-.15,.15); L=rs.uniform(210,440); b=.3+.4*i/46; twig(c,x*.4+256*.6,y,a,L,3.4,.26); n=int(L/9)
        for k in range(n):
            t=k/n; px,py=x*.4+256*.6+math.cos(a)*L*t,y+math.sin(a)*L*t; s=1 if k%2 else -1
            if t>.42: 
                q=b*rs.uniform(.9,1.6); c.set_source_rgb(min(1,q),min(1,q*.80),min(1,q*.95)); c.arc(px+s*rs.uniform(2,8),py,rs.uniform(4,7.5),0,6.3); c.fill()
            else: leaf(c,px,py,a+s*.8,18,4,b*.8)
def dry(c):
    for i in range(12): a=i*.55; twig(c,256,256,a,215,4.5,.24); 
    for i in range(26): a=rs.rand()*6.28; r=rs.uniform(60,170); twig(c,256+math.cos(a)*r,256+math.sin(a)*r,a+rs.uniform(-.8,.8),rs.uniform(40,75),2.6,.24)
    for i in range(120): r=230*math.sqrt(rs.rand()); a=rs.rand()*6.283; leaf(c,256+math.cos(a)*r*.88,256+math.sin(a)*r*.88,rs.rand()*6.28,rs.uniform(28,46),rs.uniform(9,15),rs.uniform(.4,.95),rs.uniform(0,.08))
def fern(c):
    for i in range(9):
        a=-math.pi/2+(i-4)*.27+rs.uniform(-.06,.06); L=rs.uniform(330,460)*(1-.13*abs(i-4)); b=.40+.42*((i*5)%9)/9; bend=(i-4)*.085; px,py=256+(i-4)*7,508; n=30; pts=[]
        for k in range(n+1):
            t=k/n; aa=a+bend*t*2.4; px+=math.cos(aa)*L/n; py+=math.sin(aa)*L/n*(1-.25*t*abs(i-4)/4); pts.append((px,py,aa))
        c.set_source_rgb(b*.5,b*.5,b*.4); c.set_line_width(3.4); c.move_to(256+(i-4)*7,508)
        for p in pts: c.line_to(p[0],p[1])
        c.stroke()
        for k in range(4,n):
            t=k/n; x,y,aa=pts[k]; ln=62*math.sin(min(1,t*1.55+.12)*math.pi*.62)*(1-t)**.55+5
            for sd in(1,-1): leaf(c,x,y,aa+sd*(1.12-.35*t),ln,ln*.2+1.2,b*rs.uniform(.82,1.1),.0)
def flowers(c):
    for i in range(30):
        x=256+rs.uniform(-200,200); a=-math.pi/2+(x-256)/520+rs.uniform(-.12,.12); L=rs.uniform(150,400); b=rs.uniform(.34,.6); x0=x*.7+77; twig(c,x0,509,a,L,2.8,b*.7)
        for k in range(4): t=rs.uniform(.08,.6); leaf(c,x0+math.cos(a)*L*t,509+math.sin(a)*L*t,a+(1 if k%2 else -1)*rs.uniform(.5,1),rs.uniform(26,54),rs.uniform(4,8),b)
        fx,fy=x0+math.cos(a)*L,509+math.sin(a)*L; k=i%3; r=rs.uniform(13,21)
        if k<2:
            n=8 if k==0 else 5
            for q in range(n):
                an=q/n*6.283+i; c.save(); c.translate(fx,fy); c.rotate(an); c.scale(1,.42 if k==0 else .7); v=rs.uniform(.92,1.06); c.set_source_rgb(min(1,v),min(1,v*.98),min(1,v*.95)); c.arc(r*.62,0,r*.55,0,6.3); c.fill(); c.restore()
            c.set_source_rgb(.95,.74,.22); c.arc(fx,fy,r*.34,0,6.3); c.fill()
        else:
            for q in range(11): t=q/11; c.set_source_rgb(1,.95,.98); c.arc(fx+rs.uniform(-5,5)*(1-t)+math.cos(a)*(-t*60),fy-math.sin(a)*(-t*-60),7.5*(.5+.6*t),0,6.3); c.fill()
def reeds(c):
    for i in range(44):
        x=256+rs.uniform(-150,150); a=-math.pi/2+(x-256)/620+rs.uniform(-.07,.07); L=rs.uniform(260,490); b=rs.uniform(.36,.8); w=rs.uniform(5,9.5); x2,y2=x+math.cos(a)*L*.6,509+math.sin(a)*L*.6; x3,y3=x2+math.cos(a+(x-256)/420)*L*.4,y2+math.sin(a+(x-256)/420)*L*.4
        c.set_source_rgb(b,b*.98,b*.8); c.move_to(x-w/2,509); c.curve_to(x-w/2,509-L*.3,x2-w/2,y2,x3,y3); c.curve_to(x2+w/2,y2,x+w/2,509-L*.3,x+w/2,509); c.fill()
    for i in range(7):
        x=256+(i-3)*38+rs.uniform(-10,10); a=-math.pi/2+(x-256)/900; L=rs.uniform(380,470); twig(c,x,509,a,L,4,.4); hx,hy=x+math.cos(a)*(L-62),509+math.sin(a)*(L-62); c.save(); c.translate(hx,hy); c.rotate(a); g=cairo.LinearGradient(0,-9,0,9); g.add_color_stop_rgb(0,.62,.44,.30); g.add_color_stop_rgb(1,.28,.18,.12); c.set_source(g); c.rectangle(-22,-9,48,18); c.fill(); c.arc(26,0,9,-1.6,1.6); c.fill(); c.arc(-22,0,9,1.5,4.8); c.fill(); c.restore()
def under(c):
    P=[(rs.uniform(-1,1),rs.uniform(0,1)) for _ in range(74)]; P.sort(key=lambda p:p[1],reverse=True)
    for k,(u,h) in enumerate(P):
        x=256+u*215*(.55+.45*h); y=505-h*300*(1-.45*abs(u)); d=k/len(P); twig(c,256+u*70,509,math.atan2(y-509,x-(256+u*70)),math.hypot(x-256-u*70,y-509),2.4,.26)
        for q in range(3): leaf(c,x,y,-math.pi/2+(q-1)*.95+u*.5+rs.uniform(-.2,.2),rs.uniform(46,74),rs.uniform(18,28),(.34+.5*d)*rs.uniform(.85,1.12))
def wheat(c):
    for i in range(38):
        x=256+rs.uniform(-215,215); a=-math.pi/2+(x-256)/1500+rs.uniform(-.07,.07); L=rs.uniform(300,415); b=rs.uniform(.5,.86); twig(c,x,509,a,L,3.6,b*.8); hx,hy=x+math.cos(a)*L,509+math.sin(a)*L; tl=a+rs.uniform(-.35,.35)
        for k in range(9):
            t=k/9; px,py=hx+math.cos(tl)*78*t,hy+math.sin(tl)*78*t
            for s in(1,-1): leaf(c,px,py,tl+s*.42,24*(1-t*.35),6.5,min(1,b*1.12)); c.set_source_rgba(b,b*.95,b*.8,.8); c.set_line_width(1.2); c.move_to(px,py); c.line_to(px+math.cos(tl+s*.2)*46,py+math.sin(tl+s*.2)*46); c.stroke()
        if i%3==0: leaf(c,x+math.cos(a)*L*.4,509+math.sin(a)*L*.4,a+rs.choice([-1,1])*.6,120,7,b*.8)
def thistle(c):
    for i in range(11):
        x=256+rs.uniform(-120,120); a=-math.pi/2+(x-256)/330+rs.uniform(-.1,.1); L=rs.uniform(230,440); b=rs.uniform(.4,.7); twig(c,x,509,a,L,5,b*.7)
        for k in range(9): t=.06+k*.09; leaf(c,x+math.cos(a)*L*t,509+math.sin(a)*L*t,a+(1 if k%2 else -1)*rs.uniform(.7,1.15),rs.uniform(46,82)*(1-t*.5),rs.uniform(7,12),b)
        hx,hy=x+math.cos(a)*L,509+math.sin(a)*L; c.set_source_rgb(b,b*.95,b*.8); c.arc(hx,hy,15,0,6.3); c.fill()
        for k in range(26): aa=a+(k-12.5)*.062; q=rs.uniform(.75,1.05); c.set_source_rgb(min(1,q),min(1,q*.72),min(1,q*.96)); c.set_line_width(2.6); c.move_to(hx+math.cos(a)*6,hy+math.sin(a)*6); c.line_to(hx+math.cos(aa)*rs.uniform(30,40),hy+math.sin(aa)*rs.uniform(30,40)); c.stroke()
for i,f in enumerate((broad,pine,heath,dry,fern,flowers,reeds,under,wheat,thistle)):
    a=layer(f); al=a[...,3:4]/255; rgb=np.where(al>0,a[...,:3]/np.maximum(al,1e-3),0); m=(al[...,0]>.3).astype(np.uint8)
    # riempi il fondo con il colore vicino, per evitare aloni
    fill=cv2.inpaint(rgb.clip(0,255).astype(np.uint8),(1-m).astype(np.uint8),4,cv2.INPAINT_TELEA) if False else None
    bl=cv2.GaussianBlur(rgb*m[...,None],(0,0),12)/np.maximum(cv2.GaussianBlur(m.astype(np.float32),(0,0),12)[...,None],1e-3); rgb=np.where(m[...,None]>0,rgb,bl)
    out[:,i*S:(i+1)*S,:3]=rgb; out[:,i*S:(i+1)*S,3:]=al*255
o=out.clip(0,255).astype(np.uint8); cv2.imwrite('tex/leaf.webp',o,[cv2.IMWRITE_WEBP_QUALITY,90])
bg=np.full((S,S*NT,3),(90,70,60),np.float32); a=out[...,3:]/255; cv2.imwrite('/tmp/leaf.jpg',cv2.resize((bg*(1-a)+out[...,:3]*a).astype(np.uint8),(2000,200)))
