// Sombras de contacto: con la profundidad de la escena ya dibujada se calcula cuánto cielo ve cada punto y si algo muy
// cercano le tapa el sol. Se pinta encima de la escena, antes de las manos del jugador.
import * as THREE from '../../vendor/three.min.js';
const PROF = `uniform sampler2D tP; uniform vec2 uNF; uniform vec2 uTan,uWH; float zL(vec2 u){ float d=texture2D(tP,u).r; return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x)); } vec3 pos(vec2 u){ u=(floor(u*uWH+.01)+.5)/uWH; /* siempre en el centro de un punto: si no, el suelo lejano sale a rayas */ float z=zL(u); return vec3((u*2.-1.)*uTan*z,-z); }`;
export class Contacto {
  constructor(im) {
    this.im = im; const mat = (fs, u, q = {}) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, ...q });
    this.c = { tP: { value: null }, uNF: { value: new THREE.Vector2() }, uTan: { value: new THREE.Vector2() }, uWH: { value: new THREE.Vector2(1, 1) } };
    this.mAO = mat(`varying vec2 vUv; ${PROF} uniform vec2 px; uniform vec3 uSol; float ig(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      void main(){ vec3 P=pos(vUv); float z=-P.z; if(z>90.){ gl_FragColor=vec4(1.,1.,z,1.); return; }
        vec3 l=P-pos(vUv-vec2(px.x,0.)), r=pos(vUv+vec2(px.x,0.))-P, b=P-pos(vUv-vec2(0.,px.y)), t=pos(vUv+vec2(0.,px.y))-P; vec3 dx=abs(l.z)<abs(r.z)?l:r, dy=abs(b.z)<abs(t.z)?b:t; vec3 N=normalize(cross(dx,dy)); P+=N*z*.0012;
        float g=ig(gl_FragCoord.xy), g2=ig(gl_FragCoord.xy+37.); float R=mix(.55,1.6,smoothstep(1.,14.,z)); vec2 rp=R/(2.*uTan*z); rp*=min(1.,.22/max(rp.x,rp.y)); float o=0., w=0.;
        for(int i=0;i<6;i++){ float a=(float(i)+g)*1.0471976; vec2 d=vec2(cos(a),sin(a)); float h=0.; for(int j=0;j<4;j++){ float s=(float(j)+.35+.65*g2)/4.; s*=s; vec3 v=pos(vUv+d*rp*s)-P; float q=dot(v,v); h=max(h,(dot(v,N)*inversesqrt(q)-.07)*clamp(1.25-q/(R*R),0.,1.)); } o+=h; w+=1.; }
        float ao=clamp(1.-o/w*1.35,0.,1.); ao=mix(ao*ao*(3.-2.*ao)*.35+ao*.65,1.,smoothstep(45.,90.,z));
        float so=1.; if(z<26.&&dot(N,uSol)>.02){ float L=.10+.030*z; vec3 p=P+N*(.004+z*.0012); for(int i=0;i<9;i++){ float s=(float(i)+.3+.7*g)/9.; vec3 q=p+uSol*L*s*s; vec2 u=q.xy/(-q.z*uTan)*.5+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) break; float dz=-q.z-zL(u); if(dz>.002+z*.0009&&dz<.10+z*.02){ so=mix(.30,1.,smoothstep(.4,1.,s)); break; } } so=mix(so,1.,smoothstep(14.,26.,z)); }
        gl_FragColor=vec4(ao,so,z,1.); }`, { ...this.c, px: { value: new THREE.Vector2() }, uSol: { value: new THREE.Vector3() } });
    this.mBorra = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 d; void main(){ vec4 c=texture2D(t,vUv); vec2 s=c.rg; float w=1.; for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture2D(t,vUv+d*float(i)); float k=exp(-float(i*i)*.13)*max(0.,1.-abs(q.b-c.b)/(.02+.035*c.b)); s+=q.rg*k; w+=k; } gl_FragColor=vec4(s/w,c.b,1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.mPon = mat(`varying vec2 vUv; ${PROF} uniform sampler2D t; uniform vec2 px; uniform float uFza,uFSol; void main(){ float z=zL(vUv); if(z>90.) discard; vec2 p=vUv/px-.5, b=floor(p), f=p-b; vec2 s=vec2(0.); float w=1e-4; for(int j=0;j<2;j++) for(int i=0;i<2;i++){ vec4 q=texture2D(t,(b+vec2(i,j)+.5)*px); float k=(i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y)*(1./(.01+abs(q.b-z)/(.02+z*.02))); s+=q.rg*k; w+=k; } s/=w; if(w<.002) s=vec2(1.);
        float a=mix(1.,s.x,uFza); vec3 c=pow(vec3(a),vec3(.92,1.02,1.10))*mix(vec3(1.),vec3(.52,.58,.70),(1.-s.y)*uFSol); gl_FragColor=vec4(c,1.); }`, { ...this.c, t: { value: null }, px: { value: new THREE.Vector2() }, uFza: { value: 0.85 }, uFSol: { value: 1 } }, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, transparent: true });
  }
  tamano(W, H) { this.c.uWH.value.set(W, H); const w = Math.max(2, W >> 1), h = Math.max(2, H >> 1), q = () => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.a?.dispose(); this.b?.dispose(); this.a = q(); this.b = q(); this.mAO.uniforms.px.value.set(1 / W, 1 / H); this.mPon.uniforms.px.value.set(1 / w, 1 / h); this.w = w; this.h = h; }
  // fs: cuánto pesa el sol (nada en una cueva o bajo la niebla)
  pinta(rt, camara, sol, fs = 1) {
    const { im, c } = this, r = im.r; c.tP.value = rt.depthTexture; c.uNF.value.set(camara.near, camara.far); const ty = Math.tan(camara.fov * Math.PI / 360) / camara.zoom; c.uTan.value.set(ty * camara.aspect, ty); if (sol) this.mAO.uniforms.uSol.value.copy(sol).transformDirection(camara.matrixWorldInverse);
    this.mPon.uniforms.uFSol.value = fs; im.pase(this.mAO, this.a); this.mBorra.uniforms.t.value = this.a.texture; this.mBorra.uniforms.d.value.set(1 / this.w, 0); im.pase(this.mBorra, this.b); this.mBorra.uniforms.t.value = this.b.texture; this.mBorra.uniforms.d.value.set(0, 1 / this.h); im.pase(this.mBorra, this.a);
    this.mPon.uniforms.t.value = this.a.texture; r.autoClear = false; im.pase(this.mPon, rt); r.autoClear = true;
  }
}
