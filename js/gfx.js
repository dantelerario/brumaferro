// Motore visivo: materiali dipinti, cielo, nebbia, post-elaborazione.
import * as THREE from 'three';
export { THREE };

export const U = { // uniformi condivise da tutti i materiali
  uTime: { value: 0 }, uSun: { value: new THREE.Vector3(.4, .5, .3).normalize() }, uSunCol: { value: new THREE.Color(1, .8, .6) },
  uFogA: { value: new THREE.Color(.2, .22, .28) }, uFogB: { value: new THREE.Color(.7, .5, .35) }, uFogP: { value: new THREE.Vector4(.004, .06, 0, .02) },
  uInvV: { value: new THREE.Matrix3() }, uWind: { value: new THREE.Vector2(.8, .5) }, uCam: { value: new THREE.Vector3() }, uRim: { value: new THREE.Color(.4, .5, .7) }, uWet: { value: 0 },
  uTexC: { value: null }, uTexN: { value: null }, uSnow: { value: 0 }, uNite: { value: 0 }, uCamD: { value: 7 }, uRain: { value: 0 }, uSkyT: { value: new THREE.Color(.3, .35, .4) }, uAmb: { value: new THREE.Color(1, 1, 1) }, uShd: { value: 0 }, uPud: { value: 0 }, uHaze: { value: 0 }, uLM: { value: null }, uLMp: { value: new THREE.Vector4() },
  uFill: { value: new THREE.Color(.2, .2, .2) }, uRimK: { value: 1 }, // solo personaggi: luce di riempimento e forza del contorno, legate all'ora (env.js)
};
export const NOISE_GLSL = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}`;
export const FOG_GLSL = `
uniform vec3 uFogA,uFogB,uSun; uniform vec4 uFogP;
vec3 fogTint(vec3 rd){ float s=max(dot(rd,normalize(vec3(uSun.x,uSun.y*.5,uSun.z))),0.); return mix(uFogA,uFogB,pow(s,5.)*.85+.1*s); }
vec3 applyFog(vec3 c,vec3 ro,vec3 wp){ vec3 d=wp-ro; float L=length(d); vec3 rd=d/max(L,.001);
  float f=1.-exp(-pow(L*uFogP.x,1.45)); float b=uFogP.y; float y0=ro.y-uFogP.z; float ry=abs(rd.y)<.001?.001:rd.y;
  float h=uFogP.w*exp(-max(y0,-8.)*b)*(1.-exp(-L*ry*b))/(ry*b); f=1.-(1.-f)*exp(-max(h,0.)); return mix(c,fogTint(rd),clamp(f,0.,1.)); }`;
THREE.ShaderChunk.fog_pars_vertex = `varying vec3 vFogV;`;
THREE.ShaderChunk.fog_vertex = `vFogV = mvPosition.xyz;`;
THREE.ShaderChunk.fog_pars_fragment = `varying vec3 vFogV; uniform mat3 uInvV;` + FOG_GLSL;
THREE.ShaderChunk.fog_fragment = `gl_FragColor.rgb = applyFog(gl_FragColor.rgb, cameraPosition, cameraPosition + uInvV * vFogV);`;

// le nuvole passano anche sul terreno: ombra morbida sulla sola luce diretta
THREE.ShaderChunk.fog_pars_fragment += `
uniform float uShd; float csh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float csv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(csh(i),csh(i+vec2(1,0)),f.x),mix(csh(i+vec2(0,1)),csh(i+vec2(1,1)),f.x),f.y);} uniform float uTimeC;
float cloudSh(){ vec3 q=cameraPosition+uInvV*vFogV; vec2 p=(q.xz+uSun.xz/max(uSun.y,.25)*(140.-q.y))*.0105+uTimeC*vec2(.021,.012); float n=csv(p)*.62+csv(p*2.3+7.)*.38; return 1.-uShd*smoothstep(.42,.68,n); }`;
// sotterranei: la luce di torce, bracieri e bagliori viene da una mappa vista dall'alto (luce.js)
THREE.ShaderChunk.fog_pars_fragment += `uniform sampler2D uLM; uniform vec4 uLMp;
vec3 lmLight(vec3 nv){ vec3 p=cameraPosition+uInvV*vFogV, n=normalize(uInvV*nv); vec2 uv=(p.xz+n.xz*.9)*uLMp.x+.5; float e=uLMp.y; vec3 c=texture2D(uLM,uv).rgb; c*=c; const vec3 w=vec3(.4,.4,.2);
 vec2 g=vec2(dot(texture2D(uLM,uv+vec2(e,0.)).rgb-texture2D(uLM,uv-vec2(e,0.)).rgb,w),dot(texture2D(uLM,uv+vec2(0.,e)).rgb-texture2D(uLM,uv-vec2(0.,e)).rgb,w));
 vec3 l=normalize(vec3(g.x*7.,clamp((2.6-p.y)*.35,-1.,1.)+.02,g.y*7.)); float h=(p.y-2.)/5.4; return c*uLMp.z*(.4+.8*max(dot(n,l),0.))*exp(-h*h); }`;
THREE.ShaderChunk.lights_fragment_end += `
{ if(uLMp.z>0.) reflectedLight.directDiffuse+=lmLight(normal)*material.diffuseColor*RECIPROCAL_PI*14.; }`;
THREE.ShaderChunk.lights_fragment_end += `
{ float _cs=cloudSh(); reflectedLight.directDiffuse*=_cs; reflectedLight.directSpecular*=_cs; }`;
U.uTimeC = U.uTime;
export function patch(m, fn, key) { m.fog = true; m.onBeforeCompile = s => { for (const k in U) s.uniforms[k] = U[k]; fn && fn(s); }; m.customProgramCacheKey = () => key || m.type + (fn ? fn.toString().length : 0); return m; }

// densità della trama per strato (ripetizioni al metro)
const SCALE = [3, 2.2, 2.4, 3.4, 1.7, 2.2, .42, .4, .5, .55, .3, .6, .35, .4, .2, .16, .38, .5, .9, 1.1, .3, .3, 1, 1];
export function uber(o = {}) { // o.uv: coordinate esplicite; o.wind: ondeggia; o.rim: contorno; o.frag, o.lights, o.out: aggiunte dopo il colore, dopo le luci e in uscita; o.metal: quanto metallo resta
  const m = new THREE.MeshStandardMaterial({ side: o.side || THREE.FrontSide, transparent: !!o.transparent });
  const rim = o.rim ?? .5;
  patch(m, s => {
    if (o.uniforms) Object.assign(s.uniforms, o.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aCol; attribute vec4 aMat; ${o.uv ? 'attribute vec2 aUv; varying vec2 vUvx;' : ''} varying vec4 vCol; varying vec3 vMat; varying vec3 vOP; varying vec3 vON; varying vec3 vAx; varying vec3 vAy; flat varying int vLay; uniform float uTime; uniform vec2 uWind;`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
vCol=aCol; vCol.rgb=pow(vCol.rgb,vec3(2.2)); vMat=aMat.yzw; vLay=int(aMat.x*255.+.5); vOP=position; vON=normal; vec3 _ax=vec3(1,0,0),_ay=vec3(0,1,0); ${o.uv ? 'vUvx=aUv;' : ''}
#ifdef USE_SKINNING
 mat3 _sk=mat3(bindMatrixInverse*skinMatrix*bindMatrix); _ax=_sk*_ax; _ay=_sk*_ay;
#endif
#ifdef USE_INSTANCING
 _ax=mat3(instanceMatrix)*_ax; _ay=mat3(instanceMatrix)*_ay;
#endif
vAx=normalize(normalMatrix*_ax); vAy=normalize(normalMatrix*_ay);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
${o.cloth ? 'float _w=clamp(aUv.y,0.,1.); vec3 _wp=(modelMatrix*vec4(position,1.)).xyz; float _p=dot(_wp,vec3(.9,.4,.7)); transformed+=normal*(sin(uTime*2.6+_p*2.2)*.16+sin(uTime*4.7+_p*4.1)*.07)*_w;' : ''}${o.vert || ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray; uniform sampler2DArray uTexC,uTexN; uniform vec3 uRim,uSunCol,uFill; uniform float uRimK; uniform float uTime,uSnow,uNite,uWet;
varying vec4 vCol; varying vec3 vMat; varying vec3 vOP; varying vec3 vON; varying vec3 vAx; varying vec3 vAy; flat varying int vLay; ${o.uv ? 'varying vec2 vUvx;' : ''}
const float SC[24]=float[24](${SCALE.map(x => x.toFixed(3)).join(',')});
const float BP[24]=float[24](.22,.7,.8,1.,.7,.75,1.,1.,1.,1.,.8,1.,1.,1.,1.,1.,1.,1.,.8,.9,1.,1.,1.,1.);
vec3 dN; vec3 gN; float dR; ${o.fragPars || ''}`)
      .replace('#include <color_fragment>', `
{ float sc=SC[vLay]; vec3 on=normalize(vON); vec3 t; vec4 q;
${o.uv ? `vec2 u=vUvx*sc; t=texture(uTexC,vec3(u,float(vLay))).rgb; vec3 n=texture(uTexN,vec3(u,float(vLay))).rgb; dR=n.z; n.xy=n.xy*2.-1.; vec3 T=abs(on.y)>.98?vec3(1,0,0):normalize(cross(vec3(0,1,0),on)); vec3 Bt=cross(on,T); dN=normalize(on+(T*n.x+Bt*n.y)*1.15);`
        : `vec3 w=max(pow(abs(on),vec3(5.))-.03,0.); w/=w.x+w.y+w.z; vec3 p=vOP*sc,px=dFdx(p),py=dFdy(p); float L=float(vLay); t=vec3(0.); vec3 a=vec3(.5,.5,0.),b=a,c=a; // i lati che pesano poco non si leggono: due letture invece di sei, quasi ovunque
 if(w.x>0.){ t+=textureGrad(uTexC,vec3(p.zy,L),px.zy,py.zy).rgb*w.x; a=textureGrad(uTexN,vec3(p.zy,L),px.zy,py.zy).rgb; }
 if(w.y>0.){ t+=textureGrad(uTexC,vec3(p.xz,L),px.xz,py.xz).rgb*w.y; b=textureGrad(uTexN,vec3(p.xz,L),px.xz,py.xz).rgb; }
 if(w.z>0.){ t+=textureGrad(uTexC,vec3(p.xy,L),px.xy,py.xy).rgb*w.z; c=textureGrad(uTexN,vec3(p.xy,L),px.xy,py.xy).rgb; }
 dR=a.z*w.x+b.z*w.y+c.z*w.z; a.xy=a.xy*2.-1.;b.xy=b.xy*2.-1.;c.xy=c.xy*2.-1.;
 dN=normalize(on+(vec3(0,a.y,a.x)*w.x+vec3(b.x,0,b.y)*w.y+vec3(c.x,c.y,0)*w.z)*BP[vLay]);`}
 
#ifdef USE_SKINNING
 if(vLay==0){ t=mix(vec3(.5),t,.15); dN=normalize(mix(on,dN,.22)); } // pelle e capelli: il chiaroscuro è già dipinto
#endif
 t=t*2.; float em=vCol.a; diffuseColor.rgb=vCol.rgb*mix(t*t*.55+t*.45,vec3(1.),em*.8);
 ${o.uv ? 'if(uSnow>.01){ float sn=smoothstep(.3,.72,dN.y+(t.r-1.)*.35)*uSnow*(1.-em); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.6,.74),sn); }' : ''} vec3 X=normalize(vAx),Y=normalize(vAy),Z=cross(X,Y); gN=normalize(X*dN.x+Y*dN.y+Z*dN.z); } ${o.frag || ''}`)
      .replace('#include <roughnessmap_fragment>', 'float _wet=uWet*(.35+.65*smoothstep(-.1,.8,inverseTransformDirection(normalize(gN),viewMatrix).y))*(1.-vCol.a); diffuseColor.rgb*=1.-.34*_wet; float roughnessFactor=clamp(mix(vMat.y,dR,.45)*(1.-.58*_wet),.12,1.);').replace('#include <metalnessmap_fragment>', `float metalnessFactor=vMat.x${o.metal ? '*' + o.metal.toFixed(2) : ''};`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + (o.lights || ''))
      .replace('#include <normal_fragment_maps>', 'normal=normalize(gN);\n#ifdef DOUBLE_SIDED\n normal*=faceDirection;\n#endif')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=vCol.rgb*vCol.a*${(o.glow ?? 3.2).toFixed(2)}${o.uv ? '*mix(.4,1.25,uNite)' : ''};`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=vMat.z; reflectedLight.indirectSpecular*=vMat.z*vMat.z;')
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); float f=pow(1.-max(dot(V,normal),0.),3.); float up=(inverseTransformDirection(normal,viewMatrix).y*.5+.5); outgoingLight+=uRim*f*${rim.toFixed(2)}*(.25+.75*up)*(.35+diffuseColor.rgb)*vMat.z; ${o.out || ''} }
#include <opaque_fragment>`);
  }, 'ub' + JSON.stringify({ ...o, uniforms: 0 }));
  return m;
}
export function toGeo(g) { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(g.pos, 3)); b.setAttribute('normal', new THREE.BufferAttribute(g.nor, 3, true)); b.setAttribute('aCol', new THREE.BufferAttribute(g.col, 4, true)); b.setAttribute('aMat', new THREE.BufferAttribute(g.mat, 4, true));
  if (g.uv) b.setAttribute('aUv', new THREE.BufferAttribute(g.uv, 2)); if (g.si) { b.setAttribute('skinIndex', new THREE.BufferAttribute(g.si, 4)); b.setAttribute('skinWeight', new THREE.BufferAttribute(g.sw, 4, true)); } b.setIndex(new THREE.BufferAttribute(g.idx, 1)); b.computeBoundingSphere(); return b; }

async function loadArray(url, srgb, prog) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; }); const n = Math.round(img.height / 512), c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d', { willReadFrequently: true });
  const d = new Uint8Array(512 * 512 * 4 * n); for (let i = 0; i < n; i++) { x.drawImage(img, 0, -i * 512); d.set(x.getImageData(0, 0, 512, 512).data, i * 512 * 512 * 4); }
  const t = new THREE.DataArrayTexture(d, 512, 512, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; prog && prog(); return t;
}
export const trame = q => { for (const t of [U.uTexC.value, U.uTexN.value]) if (t && t.anisotropy !== [2, 4, 8, 8][q]) { t.anisotropy = [2, 4, 8, 8][q]; t.needsUpdate = true; } };
export async function loadTextures(base = 'tex/', prog) { [U.uTexC.value, U.uTexN.value] = await Promise.all([loadArray(base + 'color.webp', true, prog), loadArray(base + 'normal.webp', false, prog)]); }

// ---------- cielo ----------
export function makeSky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U, uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uCloud: { value: new THREE.Color() }, uCloudD: { value: new THREE.Color() }, uAur: { value: new THREE.Color(0, 0, 0) }, uMoon: { value: new THREE.Color(1, 1, 1) }, uDisc: { value: new THREE.Vector2(.03, 1) }, uCov: { value: .5 }, uStars: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uTop,uMid,uCloud,uCloudD,uAur,uMoon,uSunCol; uniform vec2 uDisc; uniform float uTime,uCov,uStars,uHaze; ${NOISE_GLSL} ${FOG_GLSL}
void main(){ vec3 d=normalize(vD); float h=max(d.y,0.); vec3 hz=fogTint(d); vec3 c=mix(hz,uMid,smoothstep(0.,.22,h)); c=mix(c,uTop,smoothstep(.15,.75,h));
 float sd=dot(d,uSun);
 if(uStars>0.){ vec2 q=d.xz/(d.y+.35)*70.; vec2 id=floor(q); float r=h21(id); vec2 f=fract(q)-.5-(vec2(h21(id+3.),h21(id+7.))-.5)*.7; c+=uStars*smoothstep(.09,.0,length(f))*step(.86,r)*smoothstep(.08,.4,h)*(.6+.4*sin(uTime*2.+r*90.)); }
 float ang=acos(clamp(sd,-1.,1.)); float disc=smoothstep(uDisc.x,uDisc.x*.94,ang); if(ang<uDisc.x*1.1&&uDisc.y>.5){ vec3 up=abs(uSun.y)>.9?vec3(1,0,0):vec3(0,1,0); vec3 X=normalize(cross(up,uSun)),Y=cross(uSun,X); vec2 mq=vec2(dot(d,X),dot(d,Y))/uDisc.x; float cr=fbm(mq*2.6+4.)*.6+fbm(mq*7.)*.4; float limb=sqrt(max(1.-dot(mq,mq),0.)); c=mix(c,uMoon*(.45+.75*cr)*(.35+.65*limb)*2.2,disc); } else c+=uMoon*disc*4.;
 c+=uSunCol*(pow(max(sd,0.),220.)*.6+pow(max(sd,0.),18.)*.16+pow(max(sd,0.),4.)*.05);
 if(uAur.r+uAur.g+uAur.b>.01&&h>.02){ vec2 p=d.xz/(d.y+.25); float a=0.; for(int i=0;i<3;i++){ float k=float(i); float l=p.y*1.1+sin(p.x*1.3+uTime*.05+k*2.)*.5+fbm(p*1.2+k*5.+uTime*.02)*1.3-1.+k*.55; a+=exp(-l*l*26.)*(.55+.45*vn(vec2(p.x*9.+k*7.,uTime*.25)))+.35*exp(-max(l,0.)*3.2)*step(0.,l)*(.5+.5*vn(vec2(p.x*16.,uTime*.3+k))); } c+=mix(uAur,uAur.brg,smoothstep(.25,.8,h)*.5)*a*smoothstep(.04,.3,h)*(1.-smoothstep(.75,1.,h)); }
 if(d.y>.01){ vec2 p=d.xz/(d.y+.12); vec2 w=uTime*vec2(.006,.0035); float n=fbm(p*.9+w+fbm(p*1.7-w*1.5)*.9); float n2=fbm(p*.9+w+uSun.xz*.14+fbm(p*1.7-w*1.5)*.9); float cv=smoothstep(1.-uCov-.12,1.-uCov+.3,n); float lit=clamp((n-n2)*4.+.5,0.,1.); vec3 cl=mix(uCloudD,uCloud,lit*.8+.2*(1.-cv)); cl+=uSunCol*pow(max(sd,0.),7.)*.45*(1.-cv*.6); c=mix(c,cl,cv*smoothstep(.015,.2,d.y)*.93); }
 c=mix(c,hz,uHaze*smoothstep(.62,.12,d.y));
 gl_FragColor=vec4(c,1.); }` });
  const s = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); s.frustumCulled = false; s.renderOrder = 9; return s; // per ultimo: si calcola solo il cielo che si vede
}

// ---------- post ----------
const QV = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
// dalla luce ai colori dello schermo: la stessa curva per il gioco e per l'anteprima dei cavalli
export const TONI = `float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
 vec3 tm(vec3 x){ x*=uExp; mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777); mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=A*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081); return clamp(B*x,0.,1.); }`;
export class Post {
  constructor(r) { this.r = r; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q);
    const M = (f, u) => new THREE.ShaderMaterial({ vertexShader: QV, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
    this.pre = M(`varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0); for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1)*2.-1.; vec3 s=texture2D(t,v+o*px).rgb; s=clamp(s,vec3(0.),vec3(24.)); if(isnan(s.x+s.y+s.z)) s=vec3(0.); c+=s/(1.+max(s.r,max(s.g,s.b))); } c*=.25; c=c/(1.-min(max(c.r,max(c.g,c.b)),.98)); float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.75,2.2,l),1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.dn = M(`varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture2D(t,v).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1)*2.-1.; c+=texture2D(t,v+o*px).rgb*3.; } gl_FragColor=vec4(c/16.,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.up = M(`varying vec2 v; uniform sampler2D t,b; uniform vec2 px; void main(){ vec3 c=texture2D(t,v).rgb*4.; for(int i=0;i<4;i++){ vec2 o=vec2(i&1,i>>1)*2.-1.; c+=texture2D(t,v+o*px).rgb+2.*texture2D(t,v+(i<2?vec2(float(i)*2.-1.,0.):vec2(0.,float(i)*2.-5.))*px).rgb; } gl_FragColor=vec4(c/16.*.85+texture2D(b,v).rgb,1.); }`, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } });
    this.ao = M(`varying vec2 v; uniform sampler2D d; uniform vec4 p; uniform vec2 px; const float PI=3.14159;
 vec3 P(vec2 q){ float z=texture2D(d,q).r*2.-1.; float e=2.*p.z*p.w/(p.w+p.z-z*(p.w-p.z)); return vec3((q*2.-1.)*p.xy*e,-e); }
 void main(){ vec3 c=P(v); if(-c.z>90.){ gl_FragColor=vec4(1.,-c.z/200.,0.,1.); return; } vec3 l=P(v-vec2(px.x,0.)),r=P(v+vec2(px.x,0.)),u=P(v+vec2(0.,px.y)),b=P(v-vec2(0.,px.y)); vec3 dx=abs(l.z-c.z)<abs(r.z-c.z)?c-l:r-c,dy=abs(b.z-c.z)<abs(u.z-c.z)?c-b:u-c; vec3 n=normalize(cross(dx,dy));
  float R=1.15,sr=clamp(R/(p.y*-c.z)*.5,.0,.16); float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832; float o=0.; for(int i=0;i<12;i++){ float k=(float(i)+.5)/12.; float t=a+float(i)*2.39996; vec2 q=v+vec2(cos(t)*p.y/p.x,sin(t))*sr*sqrt(k); vec3 s=P(q)-c; float d2=dot(s,s); float h=max(dot(s,n)-.035-.0022*-c.z,0.)/sqrt(d2+.02); o+=h*smoothstep(R*R*1.6,.1,d2); } o=1.-o/12.*2.1; gl_FragColor=vec4(clamp(o,0.,1.),-c.z/200.,0.,1.); }`, { d: { value: null }, p: { value: new THREE.Vector4() }, px: { value: new THREE.Vector2() } });
    this.ab = M(`varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec2 c=texture2D(t,v).rg; float s=c.r*.2,w=.2; for(int i=1;i<4;i++) for(int j=-1;j<2;j+=2){ vec2 q=texture2D(t,v+px*float(i*j)*1.3).rg; float k=.14*exp(-abs(q.g-c.g)/(c.g*.06+.0006)); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,c.g,0.,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.fin = M(`varying vec2 v; uniform sampler2D ao; uniform float uAO; uniform sampler2D t,bl; uniform vec2 px; uniform float uB,uExp,uSat,uT,uHurt,uGrey; uniform vec3 uLift,uGain; uniform vec2 uRay; uniform vec3 uRayC;
 ${TONI}
 vec3 S(vec2 p){ vec3 c=texture2D(t,p).rgb; return isnan(c.x+c.y+c.z)?vec3(0.):clamp(c,vec3(0.),vec3(400.)); }
 void main(){ vec3 c=S(v);
  if(uAO>.01){ vec2 q=texture2D(ao,v).rg; float D=q.g*200.; float k=mix(1.,q.r,uAO*smoothstep(70.,18.,D)); c*=mix(k,1.,smoothstep(1.2,3.5,lum(c))); }
  vec3 b=texture2D(bl,v).rgb; c+=b*uB;
  if(uRayC.r>.001){ vec2 d=(uRay-v)*.055; vec2 p=v; vec3 a=vec3(0.); float q=1.; for(int i=0;i<14;i++){ p+=d; a+=texture2D(bl,p).rgb*q; q*=.9; } c+=a*uRayC*.07; }
  c=tm(c); c=pow(c,vec3(1./2.35)); float l=lum(c),cr=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); c=max(vec3(0.),mix(vec3(l),c,uSat*(1.+.34*(1.-smoothstep(.0,.55,cr)))*(1.-uGrey))); c=c*uGain+uLift*(1.-c); c=mix(c*vec3(.99,.99,1.018),c*vec3(1.012,1.002,.985),smoothstep(.12,.72,l)); c=mix(c,c*c*(3.-2.*c),.42);
  vec2 q=v-.5; float vg=dot(q,q); c*=1.-vg*.5; c=mix(c,vec3(.45,.02,.02),uHurt*.75*smoothstep(.16,.55,vg)); c=clamp(c,0.,1.); gl_FragColor=vec4(c,sqrt(lum(c))); }`,
      { ao: { value: null }, uAO: { value: 0 }, t: { value: null }, bl: { value: null }, px: { value: new THREE.Vector2() }, uB: { value: .55 }, uExp: { value: 1.15 }, uSat: { value: .99 }, uT: { value: 0 }, uHurt: { value: 0 }, uGrey: { value: 0 }, uLift: { value: new THREE.Vector3(0, 0, 0) }, uGain: { value: new THREE.Vector3(1, 1, 1) }, uRay: { value: new THREE.Vector2(.5, .8) }, uRayC: { value: new THREE.Vector3() } });
    // bordi: antialias sull'immagine già colorata (la luminosità sta nel canale alfa). Trova il bordo, ne cerca i due capi e sposta la lettura quanto basta
    this.aa = M(`varying vec2 v; uniform sampler2D t; uniform vec2 px; float L(vec2 p){ return textureLod(t,p,0.).a; }
 void main(){ vec4 c=textureLod(t,v,0.); float m=c.a,n=L(v+vec2(0,px.y)),s=L(v-vec2(0,px.y)),e=L(v+vec2(px.x,0)),w=L(v-vec2(px.x,0)); float hi=max(m,max(max(n,s),max(e,w))),lo=min(m,min(min(n,s),min(e,w))),r=hi-lo; if(r<max(.035,hi*.09)){ gl_FragColor=c; return; }
  float ne=L(v+px),nw=L(v+vec2(-px.x,px.y)),se=L(v+vec2(px.x,-px.y)),sw=L(v-px); float eh=abs(nw+sw-2.*w)+2.*abs(n+s-2.*m)+abs(ne+se-2.*e),ev=abs(nw+ne-2.*n)+2.*abs(w+e-2.*m)+abs(sw+se-2.*s); bool h=eh>=ev;
  float a=h?s:w,b=h?n:e,ga=abs(a-m),gb=abs(b-m); float st=h?px.y:px.x; bool g=ga>=gb; if(g) st=-st; float gr=.25*max(ga,gb),av=.5*((g?a:b)+m);
  vec2 q=v; if(h) q.y+=st*.5; else q.x+=st*.5; vec2 o=h?vec2(px.x,0.):vec2(0.,px.y); vec2 p1=q-o,p2=q+o; float l1=L(p1)-av,l2=L(p2)-av; bool d1=abs(l1)>=gr,d2=abs(l2)>=gr;
  float k=1.; for(int i=0;i<9;i++){ if(d1&&d2) break; k=i<3?1.:i<6?2.:4.; if(!d1){ p1-=o*k; l1=L(p1)-av; d1=abs(l1)>=gr; } if(!d2){ p2+=o*k; l2=L(p2)-av; d2=abs(l2)>=gr; } }
  float x1=h?v.x-p1.x:v.y-p1.y,x2=h?p2.x-v.x:p2.y-v.y; float x=min(x1,x2),f=-x/(x1+x2)+.5; bool ok=((x1<x2?l1:l2)<0.)!=(m-av<0.); f=ok?f:0.;
  float mid=(2.*(n+s+e+w)+ne+nw+se+sw)/12.; float u=clamp(abs(mid-m)/r,0.,1.); u=(-2.*u+3.)*u*u; f=max(f,u*u*.6); vec2 z=v; if(h) z.y+=f*st; else z.x+=f*st; gl_FragColor=textureLod(t,z,0.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
    // uscita: ingrandimento morbido sui bordi e deciso nei dettagli, poi una passata di nitidezza che non crea aloni; il retino finissimo evita le strisce nel cielo
    this.esce = M(`varying vec2 v; uniform sampler2D t; uniform vec2 px; uniform float uN,uZ;
 vec3 T(vec2 p){ return textureLod(t,p,0.).rgb; }
 vec3 cub(vec2 uv){ vec2 s=uv/px,c=floor(s-.5)+.5,f=s-c; vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2; vec2 a=(c-1.)*px,b=(c+w2/w12)*px,d=(c+2.)*px; vec3 o=T(vec2(b.x,a.y))*(w12.x*w0.y)+T(vec2(a.x,b.y))*(w0.x*w12.y)+T(b)*(w12.x*w12.y)+T(vec2(d.x,b.y))*(w3.x*w12.y)+T(vec2(b.x,d.y))*(w12.x*w3.y); return o/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y); }
 void main(){ vec3 c=uZ>.5?cub(v):T(v),n=T(v+vec2(0,px.y)),s=T(v-vec2(0,px.y)),e=T(v+vec2(px.x,0)),w=T(v-vec2(px.x,0)); vec3 lo=min(c,min(min(n,s),min(e,w))),hi=max(c,max(max(n,s),max(e,w))); vec3 a=sqrt(clamp(min(lo,1.-hi)/max(hi,1e-3),0.,1.)); float k=-min(a.r,min(a.g,a.b))*uN; c=clamp((c+(n+s+e+w)*k)/(1.+4.*k),lo,hi);
  c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, uN: { value: .12 }, uZ: { value: 0 } }); }
  size(w, h, msaa = 4, W = w) { this.rt?.dispose(); for (const x of this.ld || []) x.dispose(); this.ld = [0, 1].map(() => new THREE.WebGLRenderTarget(w, h, { depthBuffer: false })); this.esce.uniforms.uZ.value = W > w ? 1 : 0; this.esce.uniforms.uN.value = W > w ? .17 : .1; (this.m || []).forEach(x => x.dispose()); (this.n || []).forEach(x => x.dispose()); const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: msaa }); (this.aos || []).forEach(x => x.dispose()); this.aos = null; this.rt.depthTexture?.dispose(); if (this.aoOn) { this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); const q = { depthBuffer: false, type: THREE.HalfFloatType, format: THREE.RGBAFormat }; this.aos = [new THREE.WebGLRenderTarget(w >> 1, h >> 1, q), new THREE.WebGLRenderTarget(w >> 1, h >> 1, q)]; } this.m = []; this.n = []; let a = w >> 1, b = h >> 1; for (let i = 0; i < 6 && a > 4 && b > 4; i++) { this.m.push(new THREE.WebGLRenderTarget(a, b, o)); this.n.push(new THREE.WebGLRenderTarget(a, b, o)); a >>= 1; b >>= 1; } this.w = w; this.h = h; }
  pass(m, out) { this.q.material = m; this.r.setRenderTarget(out); this.r.render(this.s, this.cam); }
  render(scene, cam) { const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); const ac = r.autoClear; r.autoClear = false;
    const { pre, dn, up, fin, m, n } = this; fin.uniforms.uAO.value = this.aos ? .9 : 0; if (this.aos) { const [A, B] = this.aos, W = A.width, H = A.height, e = cam.projectionMatrix.elements; this.ao.uniforms.d.value = this.rt.depthTexture; this.ao.uniforms.p.value.set(1 / e[0], 1 / e[5], cam.near, cam.far); this.ao.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.ao, A); this.ab.uniforms.t.value = A.texture; this.ab.uniforms.px.value.set(1 / W, 0); this.pass(this.ab, B); this.ab.uniforms.t.value = B.texture; this.ab.uniforms.px.value.set(0, 1 / H); this.pass(this.ab, A); fin.uniforms.ao.value = A.texture; } pre.uniforms.t.value = this.rt.texture; pre.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(pre, m[0]);
    for (let i = 1; i < m.length; i++) { dn.uniforms.t.value = m[i - 1].texture; dn.uniforms.px.value.set(1 / m[i - 1].width, 1 / m[i - 1].height); this.pass(dn, m[i]); }
    let prev = m[m.length - 1]; for (let i = m.length - 2; i >= 0; i--) { up.uniforms.t.value = prev.texture; up.uniforms.b.value = m[i].texture; up.uniforms.px.value.set(1 / prev.width, 1 / prev.height); this.pass(up, n[i]); prev = n[i]; }
    fin.uniforms.t.value = this.rt.texture; fin.uniforms.bl.value = prev.texture; fin.uniforms.px.value.set(1 / this.w, 1 / this.h); const [A, B] = this.ld; this.pass(fin, A); this.aa.uniforms.t.value = A.texture; this.aa.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.aa, B); this.esce.uniforms.t.value = B.texture; this.esce.uniforms.px.value.set(1 / this.w, 1 / this.h); this.pass(this.esce, null); r.autoClear = ac; }
}
