import numpy as np, numba as nb
@nb.njit(cache=True)
def ras(P,A,T,W,H,back):
    Z=np.full((H,W),1e9); C=np.zeros((H,W,A.shape[1])); I=np.full((H,W),-1)
    for t in range(T.shape[0]):
        a,b,c=P[T[t,0]],P[T[t,1]],P[T[t,2]]; d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if d==0 or (d>0 and not back): continue
        x0=max(0,int(min(a[0],b[0],c[0]))); x1=min(W-1,int(max(a[0],b[0],c[0]))+1); y0=max(0,int(min(a[1],b[1],c[1]))); y1=min(H-1,int(max(a[1],b[1],c[1]))+1)
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                px=x+.5;py=y+.5
                u=((b[0]-px)*(c[1]-py)-(b[1]-py)*(c[0]-px))/d; v=((c[0]-px)*(a[1]-py)-(c[1]-py)*(a[0]-px))/d; w=1-u-v
                if u<0 or v<0 or w<0: continue
                z=u*a[2]+v*b[2]+w*c[2]
                if z<Z[y,x]:
                    Z[y,x]=z; I[y,x]=t
                    for k in range(A.shape[1]): C[y,x,k]=u*A[T[t,0],k]+v*A[T[t,1],k]+w*A[T[t,2],k]
    return Z,C,I
def vedi(V,T,N,col=None,yaw=0,pitch=0,c=(0,7.2,0.9),s=230,W=520,H=620,back=False,ss=2):
    cy,sy=np.cos(yaw),np.sin(yaw); R=np.array([[cy,0,-sy],[0,1,0],[sy,0,cy]]); cp,sp=np.cos(pitch),np.sin(pitch); R=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@R
    Q=(V-np.array(c))@R.T; M=N@R.T; P=np.stack([W*ss/2+Q[:,0]*s*ss,H*ss/2-Q[:,1]*s*ss,-Q[:,2]],1)
    A=np.concatenate([M,np.ones((len(V),3))*.75 if col is None else col],1); Z,C,I=ras(P,A,T.astype(np.int64),W*ss,H*ss,back)
    n=C[...,:3]; n=n/(np.linalg.norm(n,axis=-1,keepdims=True)+1e-9); L=np.array([.35,.6,.72]); L/=np.linalg.norm(L); d=np.clip(n@L,0,1)*.85+.22+.12*np.clip(n[...,1],0,1); img=np.clip(C[...,3:]*d[...,None],0,1)**(1/1.0); img[I<0]=[.35,.4,.45]
    img=img.reshape(H,ss,W,ss,3).mean((1,3)); return (img*255).astype(np.uint8),(P/ss,Z)
