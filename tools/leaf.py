# Atlante di fronde dipinte, con trasparenza: 0 latifoglia, 1 ramo di pino, 2 erica, 3 foglie secche
import cairocffi as cairo, numpy as np, math, cv2
S=512; out=np.zeros((S,S*4,4),np.float32); rs=np.random.RandomState(5)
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
                q=b*rs.uniform(.9,1.6); c.set_source_rgb(min(1,q),q*.6,min(1,q*.9)); c.arc(px+s*rs.uniform(2,8),py,rs.uniform(4,7.5),0,6.3); c.fill()
            else: leaf(c,px,py,a+s*.8,18,4,b*.8)
def dry(c):
    for i in range(12): a=i*.55; twig(c,256,256,a,215,4.5,.24); 
    for i in range(26): a=rs.rand()*6.28; r=rs.uniform(60,170); twig(c,256+math.cos(a)*r,256+math.sin(a)*r,a+rs.uniform(-.8,.8),rs.uniform(40,75),2.6,.24)
    for i in range(120): r=230*math.sqrt(rs.rand()); a=rs.rand()*6.283; leaf(c,256+math.cos(a)*r*.88,256+math.sin(a)*r*.88,rs.rand()*6.28,rs.uniform(28,46),rs.uniform(9,15),rs.uniform(.4,.95),rs.uniform(0,.08))
for i,f in enumerate((broad,pine,heath,dry)):
    a=layer(f); al=a[...,3:4]/255; rgb=np.where(al>0,a[...,:3]/np.maximum(al,1e-3),0); m=(al[...,0]>.3).astype(np.uint8)
    # riempi il fondo con il colore vicino, per evitare aloni
    fill=cv2.inpaint(rgb.clip(0,255).astype(np.uint8),(1-m).astype(np.uint8),4,cv2.INPAINT_TELEA) if False else None
    bl=cv2.GaussianBlur(rgb*m[...,None],(0,0),12)/np.maximum(cv2.GaussianBlur(m.astype(np.float32),(0,0),12)[...,None],1e-3); rgb=np.where(m[...,None]>0,rgb,bl)
    out[:,i*S:(i+1)*S,:3]=rgb; out[:,i*S:(i+1)*S,3:]=al*255
o=out.clip(0,255).astype(np.uint8); cv2.imwrite('tex/leaf.webp',o,[cv2.IMWRITE_WEBP_QUALITY,90])
bg=np.full((S,S*4,3),(90,70,60),np.float32); a=out[...,3:]/255; cv2.imwrite('/tmp/leaf.jpg',cv2.resize((bg*(1-a)+out[...,:3]*a).astype(np.uint8),(1600,400)))
