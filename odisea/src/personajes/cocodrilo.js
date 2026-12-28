// El cocodrilo de la laguna: malla esculpida (tools/cocodrilo.mjs) y todo lo que hace con el cuerpo: nadar a coletazos, andar
// a cuatro patas, lanzarse, cerrar la quijada, girar sobre sí mismo con la presa y quedarse panza arriba.
import * as THREE from '../../vendor/three.min.js';
import { despliega, materialBestia, acota, suave, mezcla, TAU } from './bestia.js';
const V3 = THREE.Vector3; let G = null;
export const cargaCocodrilo = async () => { if (G) return; const d = await import('../datos/cocodrilo.js'); G = { h: d.HUESOS, g: await despliega(d.MALLA, d.BIN, 0.4, 3.4) }; };
// Escamas: losetas al tresbolillo que rodean el cuerpo, placas en el vientre, grano fino en la cabeza y las patas
const PINTA = `vec4 g=r4(q*2.2),h=r4(q*11.),p=r4(q*52.); float an=atan(q.x,q.y-.30),fi=q.z>1.2?1.9:q.x>.52?2.1:1.; vec2 s=vec2(an*6.5*fi/(.55+.45*step(.52,q.x)),q.z*13.5*fi); s.x+=.5*mod(floor(s.y),2.)+.25*h.w; vec2 e=fract(s)-.5; float bo=max(abs(e.x),abs(e.y))+.18*length(e),raya=smoothstep(.40,.60,bo);
 if(mt<.5){ float k=clamp(vCol.g+clamp(g.w-.5,-.5,.5)*.16,0.,1.),ba=smoothstep(.10,.55,sin(q.z*7.4+g.x*1.1)*.5+g.w*.7)*smoothstep(.55,.15,k); bas=k<.45?mix(uOsc,uMan,k/.45):mix(uMan,uCla,(k-.45)/.55); bas=mix(bas,uOsc*.55,ba*.62); bas*=min(ma,1.25)*(.74+.34*p.w)*(.86+.22*h.w); bas*=mix(1.,.40,raya*mix(1.,.55,vCol.g)); bas=mix(bas,vec3(.055,.070,.028)*(.7+.6*h.w),smoothstep(.60,.80,h.w*.55+g.w*.5)*(1.-vCol.g)*.55); float a2=q.z>1.2?.55:1.; gr=vec3(-cos(an)*e.x,sin(an)*e.x,0.)*.62*a2+vec3(0.,0.,-e.y)*.52*a2+h.xyz*11.*.0022+p.xyz*52.*.0006; rug=mix(.34,.55,p.w)-.10*uMoja; bas*=1.-.22*uMoja; }
 else if(mt<2.5){ bas=mix(vec3(.10,.020,.018),vec3(.66,.42,.27),smoothstep(.10,.75,vCol.g))*min(ma,1.25)*(.72+.45*h.w); gr=h.xyz*11.*.0030; rug=.22; }
 else if(mt<3.5){ bas=mix(vec3(.30,.20,.09),vec3(.86,.78,.60),smoothstep(.05,.42,vCol.g))*(.82+.3*p.w); rug=.24; }
 else { vec3 d=q-uOjo.xyz; float v=d.y/uOjo.w,u=(d.z*.92-d.x*.25)/uOjo.w; float ra=smoothstep(.17,.09,abs(u)+.10*v*v); bas=mix(uIri*(.6+.6*p.w),vec3(.005),ra); bas=mix(bas,vec3(.02,.012,.006),smoothstep(.70,.95,length(vec2(u,v)))); rug=.05; bas+=uIri*uAscua*(1.-ra); }`;
const c3 = (c) => ({ value: new THREE.Color(c) }), DECL = 'uniform vec3 uMan,uOsc,uCla,uIri; uniform vec4 uOjo; uniform float uAscua,uMoja;';
export const DURA = { muerde: 0.50, coletazo: 0.95, herido: 0.40, atasco: 99 };
const _p = new V3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _u = new V3(1, 1, 1), _m = new THREE.Matrix4();
export class Cocodrilo {
  constructor(tam = 1) {
    const R = this.R = G.h.map((h) => new V3(h[0], h[1], h[2])); this.PA = G.h.map((h) => h[3]); this.geos = G.g; this.tam = tam; this.M = R.map(() => new THREE.Matrix4()); this.raiz = new THREE.Group(); this.raiz.scale.setScalar(tam); this.raiz.rotation.order = 'YXZ';
    const mat = this.mat = materialBestia('cocodrilo', { uMan: c3('#857c49'), uOsc: c3('#3b3a22'), uCla: c3('#cbbf8c'), uIri: c3('#c9a51e'), uOjo: { value: new THREE.Vector4(0.196, 0.568, 1.545, 0.042) }, uAscua: { value: 0.12 }, uMoja: { value: 1 } }, DECL, PINTA);
    const hu = this.M.map((m) => { const b = new THREE.Bone(); b.matrixWorld = m; return b; }), ma = this.malla = new THREE.SkinnedMesh(G.g[0], mat); this.esq = new THREE.Skeleton(hu, R.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z))); ma.bindMode = 'detached'; ma.bind(this.esq, new THREE.Matrix4()); ma.castShadow = ma.receiveShadow = true; ma.frustumCulled = false; this.raiz.add(ma);
    ma.onBeforeShadow = (_r, _o, _c, _s, ge) => { this.ix = ge.index; ge.index = this.geos[Math.max(1, this.nivel)].index; }; ma.onAfterShadow = (_r, _o, _c, _s, ge) => { ge.index = this.ix; };
    this.nivel = 0; this.min = 0; this.f = Math.random(); this.t = 0; this.v = 0; this.nada = 1; this.boca = this.bocaQ = 0; this.cab = this.cabQ = 0; this.gira = this.giraQ = 0; this.cola = this.colaQ = 0; this.vuelco = this.vuelcoQ = 0; this.brio = 1; this.accion = null; this.ta = 0; this.lado = 1; this.paso(0, 0);
  }
  detalle(d) { const n = Math.max(this.min, d < 12 ? 0 : d < 30 ? 1 : 2); if (n !== this.nivel) { this.nivel = n; this.malla.geometry = this.geos[n]; } }
  haz(n, vel = 1) { this.accion = n; this.ta = 0; this.vel = vel; }
  hueso(i, x, y = 0, z = 0, o = null) { const p = this.PA[i], r = this.R[i]; _q.setFromEuler(_e.set(x, y, z)); if (p < 0) _p.copy(r).add(o); else _p.copy(r).sub(this.R[p]); _m.compose(_p, _q, _u); if (p < 0) this.M[i].copy(_m); else this.M[i].multiplyMatrices(this.M[p], _m); }
  sobre(i, x, y, z, sal) { return sal.set(x, y, z).sub(this.R[i]).applyMatrix4(this.M[i]); }
  // v: metros por segundo hacia delante; giro: rad/s; nada: 0 anda, 1 nada; vuelco: radianes sobre su eje (π, panza arriba)
  paso(dt, v = 0, giro = 0) {
    const sg = (k, r) => (this[k] += (this[k + 'Q'] - this[k]) * (1 - Math.exp(-r * dt))); v /= this.tam; this.v += (v - this.v) * Math.min(1, dt * 7); this.t += dt; let ac = this.accion; if (ac) { this.ta += dt * (this.vel || 1); if (this.ta >= DURA[ac]) ac = this.accion = null; }
    const s = Math.abs(this.v), t = this.t, mov = suave(0.05, 0.5, s), N = this.nada, u = ac ? this.ta / DURA[ac] : 0, mu = ac === 'muerde' ? u : 0, co = ac === 'coletazo' ? u : 0, he = ac === 'herido' ? Math.sin(Math.PI * u) : 0, B = this.brio, pan = Math.abs(Math.sin(this.vuelco / 2)); sg('cab', 9); sg('gira', 7); sg('cola', 8); this.boca += (((mu ? (mu < 0.30 ? 1.05 : 0) : Math.max(this.bocaQ, he * 0.5)) - this.boca)) * (1 - Math.exp(-(mu > 0.30 ? 46 : 15) * dt)); this.vuelco += (this.vuelcoQ - this.vuelco) * (1 - Math.exp(-7 * dt));
    this.f = (this.f + dt * (N > 0.5 ? 0.55 + s * 0.42 : s * 0.72)) % 1; const w = this.f * TAU, A = mezcla(0.05 + 0.10 * mov, 0.10 + 0.14 * suave(0, 5, s), N) * B, re = 0.008 * Math.sin(t * 1.5);
    // el tronco culebrea; de la cadera a la punta de la cola la onda crece
    const alza = (1 - N) * mov * (0.09 + 0.012 * Math.sin(w * 2)) * (1 - pan); this.o ||= new V3(); this.o.set(0, alza + re + pan * 0.02, 0); this.hueso(0, 0, A * 0.35 * Math.sin(w) + giro * 0.05, this.vuelco, this.o);
    const tor = this.vuelco ? 0.10 * pan * Math.sin(t * 7) * B : 0; this.hueso(1, 0.02 * he, -A * 0.45 * Math.sin(w + 0.5) + giro * 0.06 + this.gira * 0.18 + tor, 0); const cz = co ? -this.lado * 0.35 * Math.sin(Math.PI * co) : 0, sac = (ac === 'atasco' ? 1 : 0) * Math.sin(t * 15);
    this.hueso(2, -this.cab * 0.42 - this.boca * 0.10, -A * 0.35 * Math.sin(w + 0.9) + this.gira * 0.34 + cz + sac * 0.10, sac * 0.06); this.hueso(3, -this.cab * 0.42 - this.boca * 0.26 - he * 0.2, -A * 0.2 * Math.sin(w + 1.2) + this.gira * 0.34 + cz + sac * 0.16, sac * 0.12); this.hueso(4, 0.02 + this.boca * 0.62);
    const az = co ? this.lado * (suave(0, 0.30, co) * 1 - suave(0.30, 0.58, co) * 2.1 + suave(0.62, 1, co) * 1.1) : 0; this.hueso(5, 0, -A * 0.7 * Math.sin(w - 0.7) - giro * 0.06 + az * 0.30, 0); for (let i = 0; i < 5; i++) { const k = 0.7 + i * 0.22; this.hueso(6 + i, (i < 2 ? 0.02 : -0.035) * (1 - N) * (1 - pan), A * 1.5 * k * Math.sin(w - 1.5 - i * 0.75) - giro * 0.08 + this.cola * 0.22 + az * (0.42 + 0.05 * i) + tor * k * 1.4, 0); }
    // patas: en el agua, pegadas al cuerpo; en tierra, en diagonal; panza arriba, pataleando
    for (let n = 0; n < 4; n++) {
      const de = n < 2, si = n % 2 ? -1 : 1, i = 11 + n * 3, fa = (this.f + (de ? (si > 0 ? 0 : 0.5) : si > 0 ? 0.55 : 0.05)) % 1, ap = fa < 0.6, c = ap ? fa / 0.6 : (fa - 0.6) / 0.4, ade = (ap ? mezcla(1, -1, c) : mezcla(-1, 1, c)) * 0.42 * mov, lev = ap ? 0 : Math.sin(Math.PI * c) * 0.38 * mov; const g = 1 - N, pt = pan * Math.sin(t * 11 + n * 1.7) * 0.5 * B;
      const yaw = -si * ade * g + si * (de ? 0.95 : 0.85) * N * 0.9 + pt * 0.5, rol = si * (lev * g + 0.30 * alza / 0.1 * -0.6) - si * 0.22 * N + si * pan * (0.25 + pt); this.hueso(i, N * 0.15, yaw, rol); this.hueso(i + 1, (de ? -0.1 : 0.2) * N, si * ade * 0.35 * g + si * 0.35 * N, -si * (lev * 0.7 * g + 0.25 * alza / 0.1 * -0.6) + pt * 0.6); this.hueso(i + 2, 0.55 * N + pan * 0.3, si * ade * 0.6 * g, -si * lev * 0.1);
    }
  }
  quita() { this.raiz.removeFromParent(); this.mat.dispose(); this.esq.dispose(); }
}
void acota;
