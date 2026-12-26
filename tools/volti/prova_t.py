from mh import *; from ras import vedi; from tipi import *; from PIL import Image, ImageDraw; import sys
def somma(d):
    o=np.zeros_like(V0)
    for k,w in d.items():
        if not w: continue
        if k.startswith('lr/'):
            a,b=k[3:].split('/'); o+=w*(tg(f'{a}/l-{b}')+tg(f'{a}/r-{b}'))
        else: o+=w*tg(k)
    return o
if __name__=='__main__':
    B=F0['body']; E=F0['helper-l-eye']+F0['helper-r-eye']; T=tris(B); T=T[(V0[T][:,:,1].min(1)>5.9)&(abs(V0[T][:,:,0]).max(1)<1.6)]; TE=tris(E); TT=np.vstack([T,TE]); col=np.ones((len(V0),3))*[.82,.62,.5]; col[np.unique(TE)]=[.95,.95,.95]
    def foto(f,ds,lab):
        V=V0+somma(BASE[f])+sum(somma(d) for d in ds); N=normals(V,TT); s=sorted(set(sum(F0['helper-l-eye'],[]))); e=(V[s].min(0)+V[s].max(0))/2; W=col.copy(); ii=np.unique(TE); z=V[ii]; r=np.hypot(abs(z[:,0])-e[0],z[:,1]-e[1]); W[ii[r<.065]]=[.25,.4,.6]; W[ii[r<.03]]=[.05,.05,.05]
        a=np.hstack([vedi(V,TT,N,W,yaw=y,c=(0,e[1]-.15,.8),s=135,W=300,H=370)[0] for y in (0,-.75)]); im=Image.fromarray(a); ImageDraw.Draw(im).text((5,5),lab,fill=(255,255,255)); return np.array(im)
    if sys.argv[1]=='tipi': Image.fromarray(np.vstack([np.hstack([foto(f,[TIPI[f][k]],f'{f} {k}') for k in range(5)]) for f in (0,1)])).resize((2250,555*1)).save('/tmp/tipi.png')
    else: ks=list(POPOLI); Image.fromarray(np.vstack([np.hstack([foto((i//5)%2 if False else 0,[TIPI[0][0],POPOLI[k]],k) for i,k in enumerate(ks[j:j+5])]) for j in (0,5,10)])).resize((2250,832)).save('/tmp/popoli.png')
