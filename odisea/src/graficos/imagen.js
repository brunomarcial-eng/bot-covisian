// Imagen final: escena en alto rango dinámico, brazos aparte, resplandor, etalonaje de cine y grano.
import * as THREE from '../../vendor/three.min.js';

export const CALIDADES = {
  baja: { tex: 512, sombra: 1024, radioSombra: 17, px: 1.0, msaa: 0, bloom: 4, rayos: 8, matojos: 500, chispas: 260, detalle: false, lodCerca: 5, alcance: 420, sombraCada: 2 },
  media: { tex: 1024, sombra: 1536, radioSombra: 22, px: 1.35, msaa: 2, bloom: 5, rayos: 12, matojos: 1300, chispas: 600, detalle: true, lodCerca: 9, alcance: 700 },
  alta: { tex: 1024, sombra: 2048, radioSombra: 26, px: 1.75, msaa: 4, bloom: 5, rayos: 14, matojos: 2600, chispas: 1000, detalle: true, lodCerca: 16, alcance: 900 },
};
const VS = 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}';

export class Imagen {
  constructor(renderer, cal) {
    this.r = renderer; this.cal = cal; this.escala = 1; this.esc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.esc.add(this.q);
    const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.mBaja = mat(`varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float uPri; vec3 s(vec2 o){vec3 c=texture2D(t,vUv+o*px).rgb; return min(c,vec3(40.));}
      void main(){ vec3 a=s(vec2(-1,-1)),b=s(vec2(1,-1)),c=s(vec2(-1,1)),d=s(vec2(1,1)),e=s(vec2(0.)); vec3 r; if(uPri>.5){ vec4 w=1./(1.+vec4(max(a.r,a.g),max(b.r,b.g),max(c.r,c.g),max(d.r,d.g))); r=(a*w.x+b*w.y+c*w.z+d*w.w)/dot(w,vec4(1.)); float l=max(r.r,max(r.g,r.b)); r*=smoothstep(.25,1.4,l); } else r=e*.4+(a+b+c+d)*.15; gl_FragColor=vec4(r,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, uPri: { value: 0 } });
    this.mSube = mat(`varying vec2 vUv; uniform sampler2D t,u; uniform vec2 px; uniform float k; void main(){ vec3 s=texture2D(t,vUv).rgb*4.; s+=(texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb)*2.; s+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+vec2(px.x,-px.y)).rgb+texture2D(t,vUv+vec2(-px.x,px.y)).rgb; gl_FragColor=vec4(texture2D(u,vUv).rgb+s/16.*k,1.); }`, { t: { value: null }, u: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 0.85 } });
    this.u = { t: { value: null }, b: { value: null }, uExp: { value: 1 }, uT: { value: 0 }, uRes: { value: new THREE.Vector2() }, uFundido: { value: 0 }, uDano: { value: 0 }, uFoco: { value: 0 }, uFrio: { value: 1 }, uSat: { value: 1 }, uGrano: { value: 1 } };
    this.mFin = mat(`varying vec2 vUv; uniform sampler2D t,b; uniform float uExp,uT,uFundido,uDano,uFoco,uFrio,uSat,uGrano; uniform vec2 uRes;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 aces(vec3 x){ mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); x=A*x; x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081); return clamp(B*x,0.,1.); }
      void main(){ vec2 uv=vUv, c=uv-.5; float r2=dot(c,c); vec3 col;
        float ca=.0011*r2*4.+uDano*.004*r2; col=vec3(texture2D(t,uv+c*ca).r,texture2D(t,uv).g,texture2D(t,uv-c*ca).b);
        vec3 bl=texture2D(b,uv).rgb; col=mix(col,bl,.0)+bl*.115;
        if(uFoco>0.){ col=mix(col,texture2D(b,uv).rgb*.6+col*.4,uFoco*smoothstep(.10,.42,r2)); }
        col*=uExp; float vi=1.-smoothstep(.16,.78,r2*1.35)*.62; col*=vi;
        col=aces(col);
        float l=dot(col,vec3(.2126,.7152,.0722)); col=mix(vec3(l),col,.90*uSat);
        col=mix(col,col*vec3(.90,1.0,1.09)+vec3(-.001,.0015,.006),(1.-smoothstep(.0,.42,l))*uFrio); col=mix(col,col*vec3(1.035,1.0,.94),smoothstep(.35,.95,l));
        col=mix(col,vec3(l*.75,l*.12,l*.08),clamp(uDano,0.,1.)*smoothstep(.02,.42,r2)*.85);
        col=pow(max(col,0.),vec3(1./2.2));
        float g=(h(floor(vUv*uRes)+floor(uT*24.)*17.13)+h(floor(vUv*uRes)+floor(uT*24.)*5.7+91.)-1.); col+=g*.034*uGrano*(1.-.65*l);
        col*=1.-uFundido; col+=(h(vUv*uRes+3.)-.5)/255.; gl_FragColor=vec4(col,1.); }`, this.u);
    this.neg = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.neg.needsUpdate = true;
  }
  tamano(w, h) {
    this.w = w; this.h = h; const p = Math.min(devicePixelRatio || 1, this.cal.px) * this.escala, W = Math.max(2, Math.round(w * p)), H = Math.max(2, Math.round(h * p)); if (W === this.W && H === this.H) return; this.W = W; this.H = H;
    this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.rt?.dispose(); this.mips?.forEach((m) => m.dispose());
    this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.cal.msaa, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.mips = []; let a = W, b = H; for (let i = 0; i < this.cal.bloom; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.mips.push(new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false }), new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false })); }
    this.u.uRes.value.set(W, H);
  }
  pase(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.esc, this.cam); }
  dibuja(escena, camara, brazos, t) {
    const r = this.r; r.autoClear = true; r.info.reset(); r.setRenderTarget(this.rt); r.render(escena, camara);
    if (brazos && brazos.visible) { r.autoClear = false; r.clearDepth(); const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.render(brazos.escena, brazos.camara); r.shadowMap.autoUpdate = s; r.autoClear = true; }
    let src = this.rt; const M = this.mips; for (let i = 0; i < M.length; i += 2) { this.mBaja.uniforms.t.value = src.texture; this.mBaja.uniforms.px.value.set(1 / src.width, 1 / src.height); this.mBaja.uniforms.uPri.value = i === 0 ? 1 : 0; this.pase(this.mBaja, M[i]); src = M[i]; }
    let ant = M[M.length - 2]; for (let i = M.length - 4; i >= 0; i -= 2) { this.mSube.uniforms.t.value = ant.texture; this.mSube.uniforms.u.value = M[i].texture; this.mSube.uniforms.px.value.set(1 / ant.width, 1 / ant.height); this.pase(this.mSube, M[i + 1]); ant = M[i + 1]; }
    this.u.t.value = this.rt.texture; this.u.b.value = ant.texture; this.u.uT.value = t; this.pase(this.mFin, null);
  }
}
