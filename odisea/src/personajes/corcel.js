// Caballos de tiro: malla esculpida (tools/corcel.mjs), esqueleto propio y andares calculados.
// Los cascos se apoyan de verdad: cada pata sigue la huella que deja en el suelo y las articulaciones se resuelven solas.
import * as THREE from '../../vendor/three.min.js';
import { CORCEL, HUESOS, BIN } from '../datos/corcel.js';
import { uRuido, uGlobal, uMundoRef } from './modelo.js';
import { limita as acota, mezcla, suave, TAU } from '../nucleo/mates.js';

let geos = null; const V3 = THREE.Vector3;
const integra = (b, o, n, c, dos) => { const m = n * c, sal = dos ? new Uint16Array(m) : new Uint8Array(m); for (let k = 0; k < c; k++) { let v = 0; for (let i = 0; i < n; i++) { const q = o + k * n + i; if (dos) { const z = b[q] | (b[q + m] << 8); v = (v + ((z >>> 1) ^ -(z & 1))) & 0xffff; } else v = (v + b[q]) & 255; sal[i * c + k] = v; } } return sal; };
export async function cargaCorceles() {
  if (geos) return; const crudo = Uint8Array.from(atob(BIN), (c) => c.charCodeAt(0)), b = new Uint8Array(await new Response(new Blob([crudo]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const C = CORCEL, q = integra(b, C.p, C.v, 3, true), pos = new Float32Array(C.v * 3), n = integra(b, C.no, C.v, 3, true), nor = new Int16Array(C.v * 4); for (let i = 0; i < pos.length; i++) { pos[i] = C.min[i % 3] + q[i] / 65535 * (C.max[i % 3] - C.min[i % 3]); nor[(i / 3 | 0) * 4 + i % 3] = (n[i] - 1023) * 32; }
  const at = { position: new THREE.BufferAttribute(pos, 3), normal: new THREE.BufferAttribute(nor, 4, true), aColor: new THREE.BufferAttribute(integra(b, C.c, C.v, 4, false), 4, true), skinIndex: new THREE.BufferAttribute(integra(b, C.i, C.v, 4, false), 4), skinWeight: new THREE.BufferAttribute(integra(b, C.w, C.v, 4, false), 4, true) };
  geos = C.t.map((l, k) => { const g = new THREE.BufferGeometry(); for (const a in at) g.setAttribute(a, at[a]); g.setIndex(new THREE.BufferAttribute(integra(b, C.k[k], l, 1, true), 1)); g.boundingSphere = new THREE.Sphere(new V3(0, 1.1, 0.1), 1.7); return g; });
}
const CAPAS = { castano: ['#5b3219', '#1a110c'], tordo: ['#8d877c', '#3b3835'], bayo: ['#86592f', '#1d130c'], negro: ['#43342a', '#14100d'], alazan: ['#74391a', '#5a2c15'] };
function materialCorcel(capa) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }), [a, b] = CAPAS[capa] || CAPAS.castano;
  const u = { uPelo: { value: new THREE.Color(a) }, uCrin: { value: new THREE.Color(b) }, uRuido, uDetalle: uGlobal.uDetalle, uRelleno: uGlobal.uRelleno, uTordo: { value: capa === 'tordo' ? 1 : 0 } }; m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, uMundoRef);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aColor; varying vec4 vCol; varying vec3 vRest,vMunP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vCol=aColor; vRest=position;').replace('#include <project_vertex>', '#include <project_vertex>\n vMunP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler3D uRuido; uniform vec3 uPelo,uCrin; uniform float uDetalle,uRelleno,uTordo; uniform vec3 uDinP[3],uDinC[3]; varying vec4 vCol; varying highp vec3 vRest; varying vec3 vMunP; vec4 r4(vec3 p){ vec4 t=texture(uRuido,p/12.); return vec4((t.rgb*2.-1.)*2.,t.a); }')
      .replace('#include <color_fragment>', `vec3 q=vRest; q.x=abs(q.x); vec4 g=r4(q*4.),p=r4(vec3(q.x*180.,q.y*46.,q.z*70.)),h=r4(q*26.); float met=0.,rug=.62,mt=vCol.b*4.,ma=vCol.r*1.992,cu=0.; vec3 bas,gr;
       if(mt<.5){ // pelo corto: brilla a contrapelo y se oscurece con el sudor
        if(vCol.g<.004){ vec4 m=r4(vec3(q.x*150.,q.y*22.,q.z*60.)); bas=uCrin*ma*(.45+1.3*m.w*m.w); gr=m.xyz*vec3(150.,22.,60.)*.0011; rug=.58; }
        else { vec3 fc=mix(vec3(260.,190.,48.),vec3(260.,48.,190.),smoothstep(.95,.80,q.y)); vec4 c=r4((q+h.xyz*.0022)*fc); float me=smoothstep(.22,.78,c.w); float man=smoothstep(.36,.80,r4(q*9.).w)*uTordo*smoothstep(.7,1.,q.y)*.30; bas=mix(uCrin*1.15,uPelo*ma,vCol.g)*(.80+.32*g.w)*(.86+.28*p.w)*(.82+.28*me)*(1.+man); float sud=smoothstep(.38,.95,g.w*.6+h.w*.4); bas*=1.-.16*sud; rug=mix(.56,.44,sud); gr=p.xyz*vec3(180.,46.,70.)*.00016+h.xyz*26.*.0009+c.xyz*fc*.00017; bas=mix(bas,vec3(.118,.095,.070),smoothstep(.70,.10,q.y)*smoothstep(.30,.95,h.w)*.5); } }
       else if(mt<1.5){ bas=vec3(.085,.068,.052)*(.6+.8*p.w); gr=p.xyz*vec3(180.,46.,70.)*.0002; rug=.5; }
       else if(mt<2.5){ bas=vec3(.115,.050,.026)*(.6+.8*h.w); gr=h.xyz*26.*.0012; rug=.48; }
       else if(mt<3.5){ bas=vec3(.62,.36,.14)*(.55+.6*h.w); gr=h.xyz*26.*.0005; rug=.30; met=1.; }
       else { vec3 o=q-vec3(0.0811,1.7244,0.9869); float n=dot(o,vec3(0.,-.373,.928)),l=dot(o,vec3(0.,.928,.373)),r=length(vec2(n,l))/.0165,pu=length(vec2(n*.62,l*1.35))/.0075; bas=mix(vec3(.052,.021,.008),vec3(.006,.004,.003),max(smoothstep(1.15,.75,pu),smoothstep(.72,1.02,r))); gr=vec3(0.); rug=.055; } // ojo castaño de pupila apaisada
       diffuseColor.rgb=bas;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rug;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=met;')
      .replace('#include <normal_fragment_maps>', `{ vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition),qx=dFdx(vRest),qy=dFdy(vRest); gr*=uDetalle*clamp(1.5-length(vViewPosition)*.12,0.,1.); gr.x*=sign(vRest.x); vec3 r1=cross(dpy,normal),r2=cross(normal,dpx); float det=dot(dpx,r1); normal=normalize(abs(det)*normal-sign(det)*(dot(gr,qx)*r1+dot(gr,qy)*r2)); }`)
      .replace('#include <lights_fragment_end>', `{ IncidentLight hz; hz.visible=true; irradiance*=uRelleno; for(int i=0;i<3;i++){ if(uDinC[i].r<=0.) continue; vec3 dp=uDinP[i]-vMunP; float d2=dot(dp,dp); hz.direction=normalize((viewMatrix*vec4(dp,0.)).xyz); hz.color=uDinC[i]*PI/(1.+d2*.55)*clamp(1.-d2/196.,0.,1.); RE_Direct(hz,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); } }\n#include <lights_fragment_end>`)
      .replace('#include <aomap_fragment>', 'float ao=vCol.a; reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=ao*ao; reflectedLight.directDiffuse*=mix(1.,ao,.5); { float bo=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.); reflectedLight.directDiffuse+=reflectedLight.directDiffuse*bo*bo*.8; }');
  };
  m.customProgramCacheKey = () => 'corcel'; return m;
}
// La barda: escamas de bronce sobre el mismo cuerpo del caballo, un dedo por fuera de la piel. Cubre pecho, cuello, cara y lomo
const BARDA = `vec3 q=vRest; q.x=abs(q.x); vec4 g=r4(q*4.),h=r4(q*26.); if(vCol.b*4.>.5||vCol.g<.004) discard;
 float ca=dot(q-vec3(0.,1.72,.86),vec3(0.,-.62,.785)), fr=q.z-(.985-(q.y-1.72)*.62); vec2 uv; float m; float cu=0.;
 if(q.y>1.36&&q.z>.80+.35*max(0.,q.y-1.80)){ float oj=length(q-vec3(0.0811,1.7244,0.9869)); m=min(min(q.y-1.44,1.905-q.y),min(oj-.036,.052+.030*smoothstep(1.55,1.75,q.y)-abs(q.x)+.030*smoothstep(.03,.0,abs(q.y-1.80)))); cu=1.; uv=vec2(q.x*20.,q.y*18.); }
 else if(q.z>.40&&q.y>1.22){ float a=dot(q-vec3(0.,1.24,.44),normalize(vec3(0.,.66,.50))); m=min(.60-a,1.); uv=vec2((q.z*.8-q.y*.6)*24.+q.x*10.,a*24.); }
 else if(q.z>.22){ m=min(q.y-(.80+.05*cos(q.x*22.)),1.); uv=vec2((q.x*1.15-q.z*.5)*22.,q.y*24.); }
 else { float fa=.93+.035*abs(sin(q.z*16.)); m=min(q.y-fa,q.z+1.02); uv=vec2(q.z*22.,q.y*24.); }
 if(m<0.) discard; float fi=floor(uv.y); vec2 e=vec2(fract(uv.x+.5*mod(fi,2.))-.5,fract(uv.y)); float es=length(vec2(e.x,(e.y-.62)*.8)),bo=smoothstep(.40,.53,es); float idd=fract(sin(dot(vec2(floor(uv.x+.5*mod(fi,2.)),fi),vec2(12.9,78.2)))*43758.5);
 vec3 bas=mix(vec3(.60,.36,.13),vec3(.78,.50,.20),idd)*(.55+.55*g.w)*(1.-.70*bo)*(.62+.38*e.y); float rug=mix(.30,.62,h.w),met=1.; vec3 gr=vec3(0.); gr.y=(.5-e.y)*.55; gr.x=e.x*.5;
 if(cu>.5){ bas=vec3(.74,.48,.19)*(.62+.5*g.w); gr=h.xyz*.02; bas*=1.-.55*smoothstep(.012,.004,abs(q.x-.018))*step(1.50,q.y); }
 float ri=smoothstep(.030,.024,m); bas=mix(bas,vec3(.30,.035,.022)*(.6+.7*h.w),ri*(1.-cu)); met*=1.-ri*(1.-cu); rug=mix(rug,.86,ri*(1.-cu)); bas*=1.-.6*smoothstep(.026,.031,m)*smoothstep(.040,.033,m); if(cu>.5) bas*=1.+.5*smoothstep(.012,.004,m);
 bas=mix(bas,vec3(.10,.16,.12),smoothstep(.62,.80,g.w)*.35); if(!gl_FrontFacing){ bas=vec3(.07,.045,.03); met=0.; rug=.9; } diffuseColor.rgb=bas;`;
function materialBarda() {
  const m = materialCorcel('negro'), antes = m.onBeforeCompile; m.side = THREE.DoubleSide; m.onBeforeCompile = (s) => { antes(s); s.vertexShader = s.vertexShader.replace('vRest=position;', 'vRest=position; transformed+=normal*(.017+.030*smoothstep(1.02,.90,position.y)*step(position.z,.25));'); const i = s.fragmentShader.indexOf('vec3 q=vRest; q.x=abs(q.x); vec4 g=r4(q*4.),p='), j = s.fragmentShader.indexOf('diffuseColor.rgb=bas;', i) + 21; s.fragmentShader = s.fragmentShader.slice(0, i) + BARDA + s.fragmentShader.slice(j); }; m.customProgramCacheKey = () => 'barda'; return m;
}
const R = HUESOS.map((h) => new V3(h[0], h[1], h[2])), N = R.length, inv = R.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)), PA = HUESOS.map((h) => h[3]);
// Cada pata: huesos y huella de reposo. En las delanteras la rodilla dobla hacia delante; en las traseras el corvejón, hacia atrás.
const PATAS = [15, 19, 7, 11].map((i, k) => { const a = R[i], b = R[i + 1], c = R[i + 2], d = R[i + 3]; return { i, tras: k < 2, L1: Math.hypot(c.z - b.z, c.y - b.y), L2: Math.hypot(d.z - c.z, d.y - c.y), r1: Math.atan2(c.z - b.z, b.y - c.y), r2: Math.atan2(d.z - c.z, c.y - d.y), a, b, d }; });
const FASE = { galope: [0, 0.12, 0.42, 0.54], trote: [0, 0.5, 0.5, 0], paso: [0, 0.5, 0.75, 0.25] }; // trasera izq., trasera der., delantera izq., delantera der.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _u = new V3(1, 1, 1), _o = new V3();
export class Corcel {
  constructor(capa = 'castano', barda = false) {
    this.raiz = new THREE.Group(); this.mat = materialCorcel(capa); this.M = R.map(() => new THREE.Matrix4()); this.huesos = this.M.map((m) => { const b = new THREE.Bone(); b.matrixWorld = m; return b; }); // los huesos viven en coordenadas del caballo
    const esq = new THREE.Skeleton(this.huesos, inv); this.malla = new THREE.SkinnedMesh(geos[0], this.mat); this.malla.bindMode = 'detached'; this.malla.bind(esq, new THREE.Matrix4()); this.malla.castShadow = this.malla.receiveShadow = true; this.malla.boundingSphere = new THREE.Sphere(new V3(0, 1.1, 0.1), 2.1); this.malla.computeBoundingSphere = () => {}; this.raiz.add(this.malla);
    this.malla.onBeforeShadow = (_r, _o2, _c, _s, ge) => { this.ix = ge.index; ge.index = geos[Math.max(1, this.nivel)].index; }; this.malla.onAfterShadow = (_r, _o2, _c, _s, ge) => { ge.index = this.ix; };
    this.f = Math.random(); this.t = Math.random() * 9; this.v = 0; this.alza = 0; this.alzaQ = 0; this.susto = 0; this.nivel = 0; this.cae = 0; this.tumbado = 0;
    if (barda) { this.matB = materialBarda(); const b = this.barda = new THREE.SkinnedMesh(geos[0], this.matB); b.bindMode = 'detached'; b.bind(esq, new THREE.Matrix4()); b.receiveShadow = true; b.boundingSphere = this.malla.boundingSphere; b.computeBoundingSphere = () => {}; this.raiz.add(b); } this.lleva = []; this.paso(0, 0);
  }
  detalle(d) { const n = d < 9 ? 0 : d < 26 ? 1 : 2; if (n !== this.nivel) { this.nivel = n; this.malla.geometry = geos[n]; if (this.barda) this.barda.geometry = geos[n]; } }
  hueso(i, x, y = 0, z = 0) { // gira el hueso i sobre su posición de reposo, dentro de su padre
    const p = PA[i], r = R[i]; _q.setFromEuler(_e.set(x, y, z)); if (p < 0) _p.copy(_o); else _p.copy(r).sub(R[p]); _m.compose(_p, _q, _u); if (p < 0) this.M[i].copy(_m); else this.M[i].multiplyMatrices(this.M[p], _m);
  }
  // v: velocidad en m/s; giro: cuánto tuerce (rad/s). this.alzaQ: 1 para encabritarse.
  paso(dt, v, giro = 0) {
    this.v += (v - this.v) * Math.min(1, dt * 6); const s = Math.abs(this.v), t = (this.t += dt), kg = suave(4.4, 6.0, s), kt = suave(1.5, 2.6, s) * (1 - kg), kp = 1 - kg - kt, mov = suave(0.06, 0.5, s), al = (this.alza += (this.alzaQ - this.alza) * Math.min(1, dt * (this.alzaQ > this.alza ? 4.2 : 3.2)));
    const T = s < 0.05 ? 1 : kg * mezcla(0.56, 0.44, suave(5, 11, s)) + kt * 0.66 + kp * mezcla(1.5, 0.95, suave(0.3, 1.8, s)); this.f = (this.f + dt / T * (mov > 0 ? 1 : 0)) % 1; const f = this.f, w = f * TAU, ap = kg * mezcla(0.34, 0.24, suave(5, 11, s)) + kt * 0.46 + kp * 0.62, A = s * T * ap / 2, r = Math.sign(this.v || 1), ma = 1 - al; // parte del ciclo en que la pata apoya y mitad de la huella
    // cuerpo: en el galope cabecea y se despega del suelo; al encabritarse gira sobre las patas traseras
    const bote = mov * ma * (kg * 0.055 * Math.sin(w + 1.1) + kt * 0.030 * Math.sin(w * 2 + 0.6) + kp * 0.012 * Math.sin(w * 2)), cab = mov * ma * kg * 0.075 * Math.sin(w - 0.35) - 0.86 * al, resp = 0.004 * Math.sin(t * 1.9), lado = -acota(giro * 0.10, -0.14, 0.14) * mov;
    if (this.tumbado) this.cae = Math.min(1.6, this.cae + dt); const cz = this.cae, ca = this.tumbado ? suave(0, 0.30, cz) : 0, cb = this.tumbado ? suave(0.16, 0.72, cz) : 0, sd = this.tumbado; // ca: se le doblan las manos; cb: rueda hacia su lado
    _o.set(0.10 * sd * cb, mezcla(R[0].y + bote + resp - 0.02 * kg * mov - 0.14 * al - 0.34 * ca, 0.36 + 0.04 * Math.sin(Math.min(1, cz / 0.9) * Math.PI), cb), R[0].z - 0.10 * al); this.hueso(0, mezcla(cab + 0.34 * ca, 0.02, cb), 0, mezcla(lado, -1.50 * sd, cb)); const esp = mov * ma * kg * 0.10 * Math.sin(w + 0.5); this.hueso(1, -esp * 0.6 - 0.10 * al, giro * 0.05 * mov, 0);
    // cuello y cabeza: compensan el cabeceo, y parados bajan, resoplan y se sacuden
    const q0 = 1 - mov, baja = q0 * (0.16 + 0.10 * Math.sin(t * 0.31)) * (1 - this.susto), sac = q0 * Math.max(0, Math.sin(t * 0.47 + 2)) ** 24 * Math.sin(t * 17) * 0.30, estira = kg * mov * 0.16;
    this.hueso(2, baja + estira - cab * 0.5 + mov * ma * (kg * 0.10 * Math.sin(w + 2.2) + kp * 0.06 * Math.sin(w * 2 + 1)) + 0.30 * al + 0.20 * cb, giro * 0.12 + sac * 0.3, 0.16 * sd * cb); this.hueso(3, baja * 0.6 + estira * 0.5 - this.susto * 0.12 + 0.18 * al, giro * 0.12 + sac * 0.4, sac * 0.5); this.hueso(4, -baja * 0.9 - estira * 0.6 + 0.10 * Math.sin(w + 0.4) * mov * kg + 0.22 * al + 0.05 * Math.sin(t * 1.3) * q0, sac * 0.4, sac * 0.4 + 0.10 * sd * cb);
    const col = kg * mov * 0.85 + kt * mov * 0.35 + al * 0.3; this.hueso(5, col * 1.15 + 1.1 * al + 0.05 * Math.sin(t * 2.1), 0.10 * Math.sin(t * 1.7) + 0.16 * Math.sin(w) * mov, 0); this.hueso(6, -col * 0.60 + 0.10 * Math.sin(t * 2.6 + 1), 0.24 * Math.sin(t * 1.7 - 0.9) * (0.5 + mov), 0);
    PATAS.forEach((P, k) => {
      const fa = (f + kg * FASE.galope[k] + kt * FASE.trote[k] + kp * FASE.paso[k]) % 1, ant = P.tras ? 0.02 : 0.05 * kg; let z, y, dob; const alto = (kg * (P.tras ? 0.30 : 0.36) + kt * 0.20 + kp * 0.10) * mov;
      if (fa < ap) { const u = fa / ap; z = mezcla(A, -A, u); y = 0; dob = mezcla(0.30, -0.42, u) * mov; } else { const u = (fa - ap) / (1 - ap), c = u * u * (3 - 2 * u); z = mezcla(-A, A, c); y = alto * Math.sin(Math.PI * Math.pow(u, 0.80)); dob = mezcla(-1.35, 0.25, suave(0.25, 0.95, u)) * mov * (0.4 + 0.6 * kg + 0.3 * kt); }
      z = r * z * ma + P.d.z + (s > 0.05 ? ant : 0) + 0; y += P.d.y;
      if (al > 0.01) { const m = k % 2 ? 1 : -1; if (P.tras) { z = mezcla(z, P.d.z + 0.16, al); y = mezcla(y, P.d.y, al); } else { const pt = Math.sin(t * 9 + m) * 0.16; z = mezcla(z, 0.92 + pt * 0.6, al); y = mezcla(y, 1.42 + pt + 0.10 * m, al); dob = mezcla(dob, -1.2, al); } }
      // de la huella (en el suelo) al sistema del hueso que sujeta la pata
      const pa = PA[P.i]; _p.set(P.d.x, y, z).applyMatrix4(_m.copy(this.M[pa]).invert()).add(R[pa]); if (ca > 0) { const q = Math.max(ca * (P.tras ? 0.35 : 1), cb), pt = 0.10 * Math.sin(cz * 11 + k * 1.7) * suave(1.6, 0.6, cz); _p.x += (P.d.x - _p.x) * q; _p.y += (P.d.y + (P.tras ? 0.20 : 0.46) - 0.14 * cb + pt - _p.y) * q; _p.z += (P.d.z + (P.tras ? -0.20 : 0.10) + (P.tras ? -0.10 : 0.26) * cb + pt - _p.z) * q; dob = mezcla(dob, P.tras ? -0.3 : -0.9, q); } const hz = _p.z - P.a.z, hy = P.a.y - _p.y, bal = Math.atan2(hz, hy) - Math.atan2(P.d.z - P.a.z, P.a.y - P.d.y), a0 = -acota(bal, -1.5, 1.2) * (P.tras ? 0.60 : 0.52); // el hombro o la cadera acompañan
      const c0 = Math.cos(a0), s0 = Math.sin(a0), by = P.b.y - P.a.y, bz = P.b.z - P.a.z, jy = P.a.y + by * c0 - bz * s0, jz = P.a.z + by * s0 + bz * c0; let dz = _p.z - jz, dy = jy - _p.y; const D = acota(Math.hypot(dz, dy), 0.16, (P.L1 + P.L2) * 0.9985), be = Math.atan2(dz, dy), co = Math.acos(acota((P.L1 * P.L1 + D * D - P.L2 * P.L2) / (2 * P.L1 * D), -1, 1)), t1 = be + (P.tras ? -co : co), kz = P.L1 * Math.sin(t1), ky = P.L1 * Math.cos(t1); dz = Math.sin(be) * D - kz; dy = Math.cos(be) * D - ky; const t2 = Math.atan2(dz, dy), A1 = P.r1 - t1, A2 = P.r2 - t2;
      this.hueso(P.i, a0); this.hueso(P.i + 1, A1 - a0); this.hueso(P.i + 2, A2 - A1); this.hueso(P.i + 3, -dob - A2 - (al > 0 ? cab * al : 0) - cab * (1 - al));
    });
    for (const m of this.lleva) { m.matrix.multiplyMatrices(this.M[m.userData.h], inv[m.userData.h]); m.matrixWorldNeedsUpdate = true; }
  }
  // Algo atado a un hueso (la cresta en la cabeza); la geometría, en las medidas del caballo en reposo
  ata(i, geo, mat) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.matrixAutoUpdate = false; m.userData.h = i; this.raiz.add(m); this.lleva.push(m); return m; }
  sobre(i, x, y, z, sal) { return sal.set(x, y, z).sub(R[i]).applyMatrix4(this.M[i]); } // punto del cuerpo en reposo → ya movido (en coordenadas del caballo)
}
