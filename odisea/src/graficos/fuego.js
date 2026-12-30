// Llamas, resplandores, chispas y humo. Todo animado en la GPU.
import * as THREE from '../../vendor/three.min.js';
import { uGlobal } from '../personajes/modelo.js';
import { uMundo, conNiebla } from './materiales.js';

const RU = 'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.29+n(p*4.3+9.)*.16;}';

const HUMO = 264;
export class Fuego {
  constructor(escena, max = 64, chispas = 900) {
    this.max = max; this.lista = []; const q = new THREE.PlaneGeometry(1, 1); q.translate(0, 0.5, 0);
    const mk = (geo, vs, fs, orden) => { const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; g.setAttribute('position', geo.attributes.position); g.setAttribute('uv', geo.attributes.uv); g.setAttribute('aP', this.aP); g.setAttribute('aD', this.aD); g.instanceCount = 0; const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTiempo: uGlobal.uTiempo, uHorno: uMundo.uHorno }, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; m.renderOrder = orden; escena.add(m); return m; };
    this.aP = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.aD = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); // xyz+tamaño · semilla, encendido, halo, —
    this.llamas = mk(q, `attribute vec4 aP,aD; varying vec2 vUv; varying vec3 vS; uniform float uTiempo; void main(){ vUv=uv; vS=aD.xyw; vec3 c=cameraPosition-aP.xyz; vec3 d=normalize(vec3(-c.z,0.,c.x)); float h=aP.w*aD.y; vec3 p=aP.xyz+d*position.x*h*(aD.w>0.?aD.w:1.05)+vec3(0.,1.,0.)*(position.y*1.9-.24)*h; p.x+=sin(uTiempo*2.3+aD.x*9.)*.07*h*position.y; vec4 mv=viewMatrix*vec4(p,1.); mv.z+=h*.12; gl_Position=projectionMatrix*mv; }`,
      `varying vec2 vUv; varying vec3 vS; uniform float uTiempo; ${RU} void main(){ vec2 p=vUv; p.x=(p.x-.5)*2.; float t=uTiempo*1.35+vS.x*31.; float f,nu;
      if(vS.z>0.){ float x=p.x+(fb(vec2(p.x*2.+vS.x*5.,p.y*2.2-t*.9))-.5)*.55*p.y; float H=pow(max(1.-x*x,0.),.75)*(.16+1.02*fb(vec2(x*2.6*vS.z+vS.x*9.,t*.42))); float tu=fb(vec2(x*3.6*vS.z-vS.x*3.,p.y*2.7-t*1.7)); float fw=(H-p.y)/.34+(tu-.52)*(1.2+2.6*p.y); f=smoothstep(0.,.9,fw)*smoothstep(-.02,.10,p.y); nu=smoothstep(.55,2.1,fw)*smoothstep(.75,0.,p.y); } else { float w=fb(vec2(p.x*1.5+vS.x*7.,p.y*1.8-t*1.5)); float w2=fb(vec2(p.x*3.4-vS.x*3.,p.y*3.2-t*2.4)); p.x+=(w-.5)*1.05*p.y; float an=(.60*pow(max(1.-p.y,0.),.62)*smoothstep(-.02,.16,p.y)+.05); float d=1.-abs(p.x)/an; f=smoothstep(0.,.75,d+(w2-.55)*1.15*(.35+p.y)); f*=smoothstep(1.,.55,p.y+(.5-w)*.7); nu=smoothstep(.45,1.,f)*smoothstep(.85,.0,p.y); } vec3 c=mix(vec3(1.,.20,.025),vec3(1.,.56,.14),nu); c=mix(c,vec3(1.,.86,.52),smoothstep(.72,1.,nu)); gl_FragColor=vec4(c*f*(2.0+4.2*nu),f); }`, 6);
    this.halos = mk(q, `attribute vec4 aP,aD; varying vec2 vUv; varying float vI; uniform float uTiempo; void main(){ vUv=uv; float par=.88+.12*sin(uTiempo*9.+aD.x*40.)*sin(uTiempo*5.3+aD.x*17.); vI=par*aD.y*aD.z; vec4 mv=viewMatrix*vec4(aP.xyz+vec3(0.,aP.w*.35,0.),1.); vI*=mix(.22,1.,smoothstep(.25,1.25,-mv.z/(aP.w*9.))); /* de cerca no cubre la pantalla */ mv.xy+=vec2(position.x,position.y-.5)*aP.w*9.; mv.z+=aP.w*.5; gl_Position=projectionMatrix*mv; }`,
      `varying vec2 vUv; varying float vI; void main(){ float d=length(vUv-.5)*2.; float a=pow(max(1.-d,0.),2.6); gl_FragColor=vec4(vec3(1.,.42,.12)*a*.30*vI,1.); }`, 5);
    // chispas
    const N = chispas, sg = new THREE.BufferGeometry(), a = new Float32Array(N * 4), b = new Float32Array(N * 3); for (let i = 0; i < N; i++) { a[i * 4] = Math.random(); a[i * 4 + 1] = Math.random(); a[i * 4 + 2] = Math.random(); a[i * 4 + 3] = 0; } this.nCh = N; this.aB = new THREE.BufferAttribute(b, 3); this.aR = new THREE.BufferAttribute(a, 4); sg.setAttribute('position', this.aB); sg.setAttribute('aR', this.aR);
    this.chispas = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTiempo: uGlobal.uTiempo, uAlto: { value: 800 } }, vertexShader: 'attribute vec4 aR; uniform float uTiempo,uAlto; varying float vA; void main(){ float v=.22+.35*aR.y; float t=fract(uTiempo*v+aR.x*7.); float s=aR.w; vec3 p=position+vec3((aR.y-.5)*s*.6,0.,(aR.z-.5)*s*.6); p.y+=t*(1.6+2.6*aR.z)*(.5+s*.9); p.x+=sin(t*7.+aR.x*30.)*.22*t*(1.+s)+t*t*.5*s; p.z+=cos(t*6.+aR.y*30.)*.22*t*(1.+s); vA=smoothstep(0.,.08,t)*(1.-t)*step(.01,s); vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(uAlto*.016*(.35+aR.x)*(.6+s*.4)/-mv.z,1.,9.); }', fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.46,.12)*vA*smoothstep(.5,.1,d)*3.2,1.); }' }));
    this.chispas.frustumCulled = false; this.chispas.renderOrder = 7; escena.add(this.chispas);
    // humo
    this.humoP = new THREE.InstancedBufferAttribute(new Float32Array(HUMO * 4), 4); const hg = new THREE.InstancedBufferGeometry(); hg.index = q.index; hg.setAttribute('position', q.attributes.position); hg.setAttribute('uv', q.attributes.uv); hg.setAttribute('aP', this.humoP); hg.instanceCount = 0;
    this.humo = new THREE.Mesh(hg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: conNiebla({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uTiempo: uGlobal.uTiempo, uCol: { value: new THREE.Color(0.02, 0.022, 0.028) }, uDen: { value: 0.42 } }), vertexShader: `attribute vec4 aP; varying vec2 vUv; varying float vA,vS; uniform float uTiempo;
      #include <fog_pars_vertex>
      void main(){ float id=float(gl_InstanceID%12); float e=aP.w; vS=id*.37+aP.x; float t=fract(uTiempo*.055+id/12.+fract(aP.x*.13)); vUv=uv; vA=smoothstep(0.,.12,t)*pow(1.-t,1.4); vec3 p=aP.xyz; p.y+=t*e*7.; p.x+=t*t*e*2.6+sin(id*2.+t*3.)*.3*e; p.z-=t*t*e*1.4; vec4 mvPosition=viewMatrix*vec4(p,1.); float s=e*(1.1+t*4.2), a=id*1.7+t*1.1; vec2 q=vec2(position.x,position.y-.5); mvPosition.xy+=mat2(cos(a),-sin(a),sin(a),cos(a))*q*s; gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`, fragmentShader: `varying vec2 vUv; varying float vA,vS; uniform vec3 uCol; uniform float uTiempo,uDen;
      #include <fog_pars_fragment>
      ${RU} void main(){ float d=length(vUv-.5)*2.; float f=fb(vUv*3.+vS*5.+uTiempo*.05); float a=smoothstep(1.,.2,d+(f-.5)*1.1)*vA*uDen; vec3 c=uCol*(.6+.9*f)+vec3(.10,.036,.010)*pow(max(vA,0.),3.)*.8; gl_FragColor=vec4(c,a);
      #include <fog_fragment>
      }` })); this.humo.frustumCulled = false; this.humo.renderOrder = 4; escena.add(this.humo);
  }
  pon(antorchas) { this.lista = antorchas; antorchas.forEach((a) => { a.enc = a.luz.on ? 1 : 0; }); this.refresca(true); }
  refresca() {
    const P = this.aP.array, D = this.aD.array; let hu = 0, n = 0; const h1 = (x) => { const v = Math.sin(x * 91.7) * 4375.85; return v - Math.floor(v); };
    this.lista.forEach((a, i) => {
      // Un incendio no es una llama grande: es un frente ancho que se deshace en lenguas
      const g = a.tam > 1.05, m = !g ? 1 : a.tam > 1.8 ? 3 : 2, ab = a.ancho ?? 1; a.i0 = n;
      for (let q = 0; q < m && n < this.max; q++, n++) { const an = h1(i + q * 3.1) * 6.283, r = g ? a.tam * (q ? 0.16 + 0.14 * h1(i * 2 + q) : 0) * ab : 0, e = g ? a.tam * (q ? 0.66 + 0.16 * h1(i * 5 + q * 7) : 0.9) : a.tam; P[n * 4] = a.x + Math.cos(an) * r; P[n * 4 + 1] = a.y - (q ? a.tam * 0.12 * h1(q + i) : 0); P[n * 4 + 2] = a.z + Math.sin(an) * r; P[n * 4 + 3] = e; D[n * 4] = h1(i + q * 0.37); D[n * 4 + 1] = a.enc; D[n * 4 + 2] = q ? 0 : (a.halo ?? 1) * (g ? 1.25 : 1); D[n * 4 + 3] = g ? 0.7 + 1.0 * ab : 0; }
      if (a.enc > 0.05 && a.tam > 0.65 && a.tipo !== 'mano') for (let k = 0; k < 12 && hu < HUMO; k++, hu++) { const H = this.humoP.array; H[hu * 4] = a.x; H[hu * 4 + 1] = a.y + a.tam * 0.9; H[hu * 4 + 2] = a.z; H[hu * 4 + 3] = a.tam * (g ? 1.0 : 0.8); }
    });
    this.aP.needsUpdate = this.aD.needsUpdate = this.humoP.needsUpdate = true; this.llamas.geometry.instanceCount = this.halos.geometry.instanceCount = n; this.humo.geometry.instanceCount = hu;
    const B = this.aB.array, R = this.aR.array, vivas = this.lista.filter((a) => a.enc > 0.3), pes = vivas.map((a) => a.tam), tot = pes.reduce((s, v) => s + v, 0) || 1; let k = 0; vivas.forEach((a, i) => { const c = Math.round(this.nCh * pes[i] / tot); for (let q = 0; q < c && k < this.nCh; q++, k++) { B[k * 3] = a.x; B[k * 3 + 1] = a.y; B[k * 3 + 2] = a.z; R[k * 4 + 3] = a.tam; } }); for (; k < this.nCh; k++) R[k * 4 + 3] = 0; this.aB.needsUpdate = this.aR.needsUpdate = true;
  }
  mueve(a) { const i = a.i0; if (!(i >= 0) || i >= this.max) return; const P = this.aP.array; P[i * 4] = a.x; P[i * 4 + 1] = a.y; P[i * 4 + 2] = a.z; this.aP.needsUpdate = true; }
  paso(dt) { let c = false; for (const a of this.lista) { const o = a.luz.on ? 1 : 0; if (a.enc !== o) { const v = a.tipo === 'senal' || a.tipo === 'incendio' || a.tipo === 'guerra' ? 0.7 : 5; a.enc = o > a.enc ? Math.min(o, a.enc + dt * v) : Math.max(o, a.enc - dt * v); c = true; } } if (c) this.refresca(); }
  espeso(v) { const u = this.humo.material.uniforms; u.uDen.value = v ? 0.62 : 0.42; v ? u.uCol.value.setRGB(0.030, 0.019, 0.015) : u.uCol.value.setRGB(0.02, 0.022, 0.028); }
  // ¿Hay una llama en ese cuerpo? p: los pies; alto y r, su bulto. Las teas que alguien lleva en la mano no cuentan, ni los frentes que ya queman por su cuenta
  toca(p, alto, r) { for (const a of this.lista) { if (a.enc < 0.3 || a.tipo === 'mano' || a.aparte || a.tam < 0.2) continue; const g = a.tam > 1.05, q = a.tam * (g ? 0.28 + 0.42 * (a.ancho ?? 1) : 0.30) + r, dx = a.x - p.x, dz = a.z - p.z; if (dx * dx + dz * dz < q * q && a.y - 0.24 * a.tam < p.y + alto && a.y + 1.15 * a.tam > p.y) return a; } return null; }
  ver(v) { this.llamas.visible = this.halos.visible = this.chispas.visible = this.humo.visible = v; }
}

// Ceniza y pavesas del incendio: una nube que acompaña a la cámara y se repite sin costuras.
export class Ceniza {
  constructor(escena, n = 420) {
    const g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), b = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 3] = Math.random() * 26; a[i * 3 + 1] = Math.random() * 11; a[i * 3 + 2] = Math.random() * 26; for (let k = 0; k < 4; k++) b[i * 4 + k] = Math.random(); }
    g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('aR', new THREE.BufferAttribute(b, 4)); this.fza = 0; this.meta = 0;
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTiempo: uGlobal.uTiempo, uFza: { value: 0 }, uPol: { value: 0 }, uAlto: { value: 800 } }, vertexShader: `attribute vec4 aR; uniform float uTiempo,uFza,uAlto,uPol; varying vec4 vC; void main(){ float br=step(.70,aR.w); vec3 w=vec3(.75+.5*aR.x,mix(-.34-.3*aR.y,.55+.7*aR.y,br),-.42+.3*aR.z); w=mix(w,vec3(.10*aR.x-.02,-.05+.10*aR.y,.08*aR.z-.04),uPol); vec3 p=position+w*uTiempo; p.x+=sin(uTiempo*(.7+aR.y)+aR.x*20.)*.5; p.z+=cos(uTiempo*(.6+aR.x)+aR.z*20.)*.5; vec3 c=cameraPosition-vec3(13.,4.2,13.); p=c+mod(p-c,vec3(26.,11.,26.)); vec4 mv=viewMatrix*vec4(p,1.); float d=-mv.z; gl_Position=projectionMatrix*mv; float s=mix(.020+.020*aR.x,.011+.012*aR.x,br); gl_PointSize=clamp(uAlto*s/max(d,.3),1.,mix(9.,6.,br)); float al=smoothstep(.45,1.6,d)*smoothstep(13.,8.,d)*uFza*step(aR.z,.25+.75*uFza); float t=.5+.5*sin(uTiempo*(5.+8.*aR.y)+aR.x*40.); vC=br>.5?vec4(vec3(1.,.40,.09)*(1.6+2.6*t),al):vec4(vec3(.20,.165,.15),al*.62); if(uPol>.5) vC=vec4(vec3(1.,.80,.42)*(.55+.75*t),al*(.35+.45*aR.x)); }`,
      fragmentShader: 'varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(.5,.18,d)); }' })); this.m.frustumCulled = false; this.m.renderOrder = 8; this.m.visible = false; escena.add(this.m);
  }
  paso(dt, alto) { if (this.fza !== this.meta) { this.fza += Math.sign(this.meta - this.fza) * Math.min(Math.abs(this.meta - this.fza), dt * 0.5); } const u = this.m.material.uniforms; u.uFza.value = this.fza; if (alto) u.uAlto.value = alto; this.m.visible = this.fza > 0.01; }
}
