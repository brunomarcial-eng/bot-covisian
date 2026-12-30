// Imagen final: escena en alto rango dinámico, brazos aparte, resplandor y etalonaje de cine. Luego se suavizan los
// bordes que quedan y se lleva a la resolución nativa de la pantalla siguiendo las aristas, sin dientes de sierra.
import * as THREE from '../../vendor/three.min.js';
import { Contacto } from './contacto.js';

export const CALIDADES = {
  baja: { rango: 0, tex: 512, sombra: 1024, radioSombra: 17, px: 1.2, nativo: 1.75, msaa: 2, bloom: 4, rayos: 8, matojos: 500, chispas: 260, detalle: 1, lod: [1.5, 5, 20], alcance: 420, sombraCada: 2 },
  media: { rango: 1, tex: 1024, sombra: 1536, radioSombra: 22, px: 1.6, nativo: 2, msaa: 4, bloom: 5, rayos: 12, matojos: 1300, chispas: 600, detalle: 2, lod: [3, 10, 34], alcance: 700 },
  alta: { rango: 2, tex: 1024, sombra: 2048, radioSombra: 26, px: 2, nativo: 2.5, super: 1.3, msaa: 4, bloom: 5, rayos: 14, matojos: 2600, chispas: 1000, detalle: 2, lod: [9, 24, 60], alcance: 900 },
};
const VS = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}';

export class Imagen {
  constructor(renderer, cal) {
    this.r = renderer; this.cal = cal; this.escala = 1; this.esc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.esc.add(this.q);
    const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.mBaja = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float uPri; vec3 s(vec2 o){vec3 c=texture2D(t,vUv+o*px).rgb; return min(c,vec3(40.));}
      void main(){ vec3 a=s(vec2(-1,-1)),b=s(vec2(1,-1)),c=s(vec2(-1,1)),d=s(vec2(1,1)),e=s(vec2(0.)); vec3 r; if(uPri>.5){ vec4 w=1./(1.+vec4(max(a.r,a.g),max(b.r,b.g),max(c.r,c.g),max(d.r,d.g))); r=(a*w.x+b*w.y+c*w.z+d*w.w)/dot(w,vec4(1.)); float l=max(r.r,max(r.g,r.b)); r*=smoothstep(.25,1.4,l); } else r=e*.4+(a+b+c+d)*.15; gl_FragColor=vec4(r,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, uPri: { value: 0 } });
    this.mSube = mat(`varying vec2 vUv; uniform sampler2D t,u; uniform vec2 px; uniform float k; void main(){ vec3 s=texture2D(t,vUv).rgb*4.; s+=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb)*2.; s+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+vec2(px.x,-px.y)).rgb+texture2D(t,vUv+vec2(-px.x,px.y)).rgb; gl_FragColor=vec4(texture2D(u,vUv).rgb+s/16.*k,1.); }`, { t: { value: null }, u: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 0.85 } });
    this.u = { t: { value: null }, b: { value: null }, uExp: { value: 1 }, uT: { value: 0 }, uRes: { value: new THREE.Vector2() }, uFundido: { value: 0 }, uDano: { value: 0 }, uFoco: { value: 0 }, uFrio: { value: 1 }, uSat: { value: 1 }, uGrano: { value: 1 }, uOlvido: { value: 0 }, uNue: { value: 0 } };
    this.mFin = mat(`varying vec2 vUv; uniform sampler2D t,b; uniform float uExp,uT,uFundido,uDano,uFoco,uFrio,uSat,uGrano,uOlvido,uNue; uniform vec2 uRes;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 aces(vec3 x){ mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=A*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(B*x,0.,1.); }
      void main(){ vec2 uv=vUv, c=uv-.5; float r2=dot(c,c); vec3 col; if(uOlvido>0.){ float o=uOlvido*(.25+r2*3.); uv+=o*.011*vec2(sin(uv.y*8.+uT*1.05)+.5*sin(uv.y*15.-uT*.7),cos(uv.x*7.-uT*.85)); uv=mix(uv,vec2(.5)+(uv-.5)*(.985-.012*sin(uT*.9)),uOlvido); }
        float ca=.0011*r2*4.+uDano*.004*r2; col=vec3(texture2D(t,uv+c*ca).r,texture2D(t,uv).g,texture2D(t,uv-c*ca).b);
        if(uNue>.5){ /* nitidez: cada punto se separa un poco de sus vecinos, sin halos */ vec2 e=1.15/uRes; const vec3 W=vec3(.3,.6,.1); float m=dot(col,W), a1=dot(texture2D(t,uv+vec2(e.x,0.)).rgb,W), a2=dot(texture2D(t,uv-vec2(e.x,0.)).rgb,W), a3=dot(texture2D(t,uv+vec2(0.,e.y)).rgb,W), a4=dot(texture2D(t,uv-vec2(0.,e.y)).rgb,W), md=(a1+a2+a3+a4)*.25; col*=clamp(1.+.42*(m-md)/(md+m+.02),.80,1.22); }
        vec3 bl=texture2D(b,uv).rgb, re=bl*mix(.115,.040,uNue); if(uNue>.5) re/=1.+9.*max(re.r,max(re.g,re.b)); /* un fuego delante de la cámara no tiñe todo el plano */ col+=re;
        if(uFoco>0.){ col=mix(col,texture2D(b,uv).rgb*.6+col*.4,uFoco*smoothstep(.10,.42,r2)); }
        if(uOlvido>0.){ vec2 d=vec2(.012+.006*sin(uT*.8),.004)*uOlvido; vec3 q=texture2D(b,uv).rgb; col=mix(col,texture2D(t,uv+d).rgb*.5+texture2D(t,uv-d).rgb*.5,min(1.,uOlvido*1.2)*smoothstep(.01,.20,r2)*.8); col=mix(col,q*.85+col*.25,uOlvido*uOlvido*smoothstep(.03,.34,r2)*.85); }
        col*=uExp; float vi=1.-smoothstep(.16,.78,r2*1.35)*mix(.62,.22,uNue); col*=vi;
        if(uNue>.5){ /* revelado neutro: contraste suave, blancos que no se queman y color sin virar */
          float lu=max(dot(col,vec3(.2126,.7152,.0722)),1e-5); vec3 k=col*1.10; k=pow(k,vec3(1.20))*1.04; vec3 a=(k*(2.51*k+.03))/(k*(2.43*k+.59)+.14); vec3 g=aces(col*1.25); col=clamp(mix(g,a,.70),0.,1.); float l2=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l2),col,1.08*uSat); /* el ojo se acostumbra a la lumbre: el ámbar pierde amarillo y las piedras conservan su color */ float am=smoothstep(.03,.30,(col.r-col.g)/max(col.r,1e-4)); col.b=mix(col.b,max(col.b,.34*min(col.r,col.g)),.70*am); col.r*=1.-.05*am*smoothstep(.10,.45,col.g/max(col.r,1e-4)); col*=mix(vec3(.985,1.0,1.02),vec3(1.),smoothstep(.0,.30,l2)); }
        else { col=aces(col); float l1=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l1),col,.90*uSat);
        col=mix(col,col*vec3(.90,1.0,1.09)+vec3(-.001,.0015,.006),(1.-smoothstep(.0,.42,l1))*uFrio); col=mix(col,col*vec3(1.035,1.0,.94),smoothstep(.35,.95,l1)); }
        float l=dot(col,vec3(.2126,.7152,.0722)); /* golpes y olvido, igual con las dos imágenes */
        col=mix(col,vec3(l*.75,l*.12,l*.08),clamp(uDano,0.,1.)*smoothstep(.02,.42,r2)*.85);
        if(uOlvido>0.){ float e=smoothstep(.02,.40,r2+.05*uOlvido*sin(uT*1.3)); vec3 ro=mix(vec3(l),col,.72)*vec3(1.13,.93,1.02)+vec3(.115,.045,.085)*e; col=mix(col,ro,uOlvido*(.35+.65*e)); }
        col=pow(max(col,0.),vec3(1./2.2));
        col*=1.-uFundido; col+=(h(vUv*uRes+3.)-.5)/255.; gl_FragColor=vec4(col,1.); }`, this.u);
    // Suavizado morfológico: busca el escalón más cercano a lo largo de cada borde y mezcla lo que toca
    const AA = `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; float Y(vec3 c){return dot(c,vec3(.299,.587,.114));} float L(vec2 u){return Y(texture2D(t,u).rgb);}
      vec3 suaviza(vec2 u){ vec3 c=texture2D(t,u).rgb; float m=Y(c), n=L(u+vec2(0.,px.y)), s=L(u-vec2(0.,px.y)), e=L(u+vec2(px.x,0.)), w=L(u-vec2(px.x,0.)); float mi=min(m,min(min(n,s),min(e,w))), ma=max(m,max(max(n,s),max(e,w))), k=ma-mi; if(k<max(.030,ma*.095)) return c;
        float ne=L(u+px), sw=L(u-px), nw=L(u+vec2(-px.x,px.y)), se=L(u+vec2(px.x,-px.y)); bool H=abs(n+s-2.*m)*2.+abs(ne+se-2.*e)+abs(nw+sw-2.*w)>=abs(e+w-2.*m)*2.+abs(ne+nw-2.*n)+abs(se+sw-2.*s);
        float a=H?s:w, b=H?n:e, ga=abs(a-m), gb=abs(b-m), q=H?px.y:px.x, me; if(ga>=gb){ q=-q; me=.5*(a+m); } else me=.5*(b+m); float g=max(ga,gb)*.25; vec2 o=H?vec2(0.,q):vec2(q,0.), d=H?vec2(px.x,0.):vec2(0.,px.y), p=u+o*.5, p1=p-d, p2=p+d; float d1=0.,d2=0., z=1.; bool f1=false,f2=false;
        for(int i=0;i<9;i++){ if(!f1){ d1=L(p1)-me; f1=abs(d1)>=g; } if(!f2){ d2=L(p2)-me; f2=abs(d2)>=g; } if(f1&&f2) break; z=i<3?1.:i<6?2.:4.; if(!f1) p1-=d*z; if(!f2) p2+=d*z; }
        float x1=H?u.x-p1.x:u.y-p1.y, x2=H?p2.x-u.x:p2.y-u.y, c1=x1<x2?d1:d2, off=(c1<0.)!=(m-me<0.)?.5-min(x1,x2)/(x1+x2):0.; float av=(2.*(n+s+e+w)+ne+nw+se+sw)/12., sb=smoothstep(0.,1.,min(1.,abs(av-m)/k)); return texture2D(t,u+o*max(off,sb*sb*.55)).rgb; }`;
    const GRANO = `uniform float uT,uGrano,uCelda; float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float hs(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),f.x),f.y); }
      vec3 acaba(vec3 c){ float l=dot(c,vec3(.3,.59,.11)), k=floor(uT*24.); vec2 p=gl_FragCoord.xy/uCelda+vec2(h(vec2(k,3.)),h(vec2(k,7.)))*640.; return c+(hs(p)+hs(p*.53+71.)-1.)*.026*uGrano*(1.-.6*l)+(h(gl_FragCoord.xy+k)-.5)/255.; }`;
    const ug = () => ({ t: { value: null }, px: { value: new THREE.Vector2() }, uT: this.u.uT, uGrano: this.u.uGrano, uCelda: { value: 1 } });
    this.mAA = mat(AA + 'void main(){ gl_FragColor=vec4(suaviza(vUv),1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } }); this.mAAfin = mat(AA + GRANO + 'void main(){ gl_FragColor=vec4(acaba(suaviza(vUv)),1.); }', ug());
    // Ampliación guiada por la dirección del borde: doce muestras con un núcleo estirado a lo largo de la arista
    this.mSale = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; ${GRANO} vec4 F(vec2 b,float x,float y){ vec3 c=texture2D(t,(b+vec2(x,y)+.5)*px).rgb; return vec4(c,dot(c,vec3(.299,.587,.114))); }
      vec2 gN,gT; float gE; vec4 ac; void P(vec4 c,vec2 v){ float a=dot(v,gN)*(1.+.06*gE), b=dot(v,gT)*mix(1.,.62,gE), r=min(a*a+b*b,4.), k=1.-r*.25; k*=k; ac+=vec4(c.rgb,1.)*(1.-r)*k*k; }
      void main(){ vec2 p=vUv/px-.5, b=floor(p), f=p-b; vec4 a0=F(b,0.,-1.),a1=F(b,1.,-1.),b0=F(b,-1.,0.),b1=F(b,0.,0.),b2=F(b,1.,0.),b3=F(b,2.,0.),c0=F(b,-1.,1.),c1=F(b,0.,1.),c2=F(b,1.,1.),c3=F(b,2.,1.),d0=F(b,0.,2.),d1=F(b,1.,2.);
        vec4 W=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y); vec2 g=vec2(dot(W,vec4(b2.a-b0.a,b3.a-b1.a,c2.a-c0.a,c3.a-c1.a)),dot(W,vec4(c1.a-a0.a,c2.a-a1.a,d0.a-b1.a,d1.a-b2.a))); float lg=length(g), mi=min(min(b1.a,b2.a),min(c1.a,c2.a)), ma=max(max(b1.a,b2.a),max(c1.a,c2.a));
        gN=lg>1e-4?g/lg:vec2(1.,0.); gT=vec2(-gN.y,gN.x); gE=smoothstep(.02,.16,lg)*smoothstep(.0,.6,lg/(ma-mi+.02)); ac=vec4(0.);
        P(a0,vec2(0.,-1.)-f); P(a1,vec2(1.,-1.)-f); P(b0,vec2(-1.,0.)-f); P(b1,-f); P(b2,vec2(1.,0.)-f); P(b3,vec2(2.,0.)-f); P(c0,vec2(-1.,1.)-f); P(c1,vec2(0.,1.)-f); P(c2,vec2(1.)-f); P(c3,vec2(2.,1.)-f); P(d0,vec2(0.,2.)-f); P(d1,vec2(1.,2.)-f);
        vec3 c=ac.rgb/ac.a, lo=min(min(b1.rgb,b2.rgb),min(c1.rgb,c2.rgb)), hi=max(max(b1.rgb,b2.rgb),max(c1.rgb,c2.rgb)); gl_FragColor=vec4(acaba(clamp(c,lo,hi)),1.); }`, ug());
    this.neg = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.neg.needsUpdate = true;
  }
  // La pantalla va siempre a su resolución; lo que se adapta es la de la escena
  tamano(w, h) {
    this.w = w; this.h = h; const C = this.cal, d = devicePixelRatio || 1, n = Math.min(d, C.nativo), NW = Math.max(2, Math.round(w * n)), NH = Math.max(2, Math.round(h * n)); if (NW !== this.NW || NH !== this.NH) { this.NW = NW; this.NH = NH; this.r.setPixelRatio(1); this.r.setSize(NW, NH, false); }
    const p = Math.min(Math.max(d, C.super || 1), C.px) * this.escala, W = Math.max(2, Math.round(w * p)), H = Math.max(2, Math.round(h * p)); if (W === this.W && H === this.H) return; this.W = W; this.H = H; this.rt?.dispose(); this.ld?.dispose(); this.ld2?.dispose(); this.mips?.forEach((m) => m.dispose());
    this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: C.msaa, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); if (this.nue) { this.rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); this.con.tamano(W, H); } const ld = () => new THREE.WebGLRenderTarget(W, H, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); this.ld = ld(); this.ld2 = W === NW && H === NH ? null : ld();
    this.mips = []; let a = W, b = H; for (let i = 0; i < C.bloom; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push(new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false }), new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false })); }
    this.u.uRes.value.set(W, H); for (const m of [this.mAA, this.mAAfin, this.mSale]) { m.uniforms.px.value.set(1 / W, 1 / H); if (m.uniforms.uCelda) m.uniforms.uCelda.value = Math.max(1, n * 0.85); }
  }
  // versión nueva: guarda la profundidad para las sombras de contacto
  nueva(on) { this.nue = on && this.cal.rango > 0; /* en los móviles modestos, sin sombras de contacto */ this.u.uNue.value = on ? 1 : 0; this.u.uGrano.value = on ? 0.35 : 1; if (this.nue) this.con ||= new Contacto(this); const { w, h } = this; this.W = 0; this.tamano(w, h); }
  pase(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.esc, this.cam); }
  dibuja(escena, camara, brazos, t) {
    const r = this.r; r.autoClear = true; r.info.reset(); r.setRenderTarget(this.rt); r.render(escena, camara); if (this.nue) this.con.pinta(this.rt, camara, this.sol, this.solF ?? 1);
    if (brazos && brazos.visible) { r.autoClear = false; r.clearDepth(); const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.render(brazos.escena, brazos.camara); r.shadowMap.autoUpdate = s; r.autoClear = true; }
    let src = this.rt; const M = this.mips; for (let i = 0; i < M.length; i += 2) { this.mBaja.uniforms.t.value = src.texture; this.mBaja.uniforms.px.value.set(1 / src.width, 1 / src.height); this.mBaja.uniforms.uPri.value = i === 0 ? 1 : 0; this.pase(this.mBaja, M[i]); src = M[i]; }
    let ant = M[M.length - 2]; for (let i = M.length - 4; i >= 0; i -= 2) { this.mSube.uniforms.t.value = ant.texture; this.mSube.uniforms.u.value = M[i].texture; this.mSube.uniforms.px.value.set(1 / ant.width, 1 / ant.height); this.pase(this.mSube, M[i + 1]); ant = M[i + 1]; }
    this.u.t.value = this.rt.texture; this.u.b.value = ant.texture; this.u.uT.value = t; this.pase(this.mFin, this.ld); if (!this.ld2) { this.mAAfin.uniforms.t.value = this.ld.texture; this.pase(this.mAAfin, null); } else { this.mAA.uniforms.t.value = this.ld.texture; this.pase(this.mAA, this.ld2); this.mSale.uniforms.t.value = this.ld2.texture; this.pase(this.mSale, null); }
  }
}
