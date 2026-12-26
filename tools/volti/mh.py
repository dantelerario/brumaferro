import numpy as np, os, functools
D=os.environ.get('MAKEHUMAN','makehuman/makehuman/data/')
def obj():
    V=[];F={};g=None
    for l in open(D+'3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='g': g=p[1]
        elif p[0]=='f': F.setdefault(g,[]).append([int(q.split('/')[0])-1 for q in p[1:]])
    return np.array(V),{k:v for k,v in F.items()}
V0,F0=obj()
@functools.lru_cache(None)
def tg(n):
    o=np.zeros_like(V0)
    for l in open(D+'targets/'+n+'.target'):
        if l.startswith('#') or not l.strip(): continue
        p=l.split(); o[int(p[0])]=[float(x) for x in p[1:4]]
    return o
def mix(d):
    V=V0.copy()
    for k,w in d.items(): V=V+w*tg(k)
    return V
def tris(faces): 
    T=[]
    for f in faces:
        T.append([f[0],f[1],f[2]])
        if len(f)>3: T.append([f[0],f[2],f[3]])
    return np.array(T)
def normals(V,T):
    n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); N=np.zeros_like(V)
    for i in range(3): np.add.at(N,T[:,i],n)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
