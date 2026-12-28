// Las Sirenas: cuerpo de ave esculpido (tools/sirena.mjs) y cabeza de mujer de las de siempre, que canta y mira.
// Posadas, con las alas plegadas; en el aire, baten, planean y se dejan caer.
import * as THREE from '../../vendor/three.min.js';
import { despliega, materialBestia, acota, suave, mezcla, TAU } from './bestia.js';
import { creaPersonaje } from './modelo.js';
import { cargaRopas7 } from './ropas7.js';
import './ropas9.js';
import { Animador } from './animacion.js';
import { iluminaPersonaje } from '../juego/guardia.js';
const V3 = THREE.Vector3; let G = null;
export const cargaSirenas = async () => { await cargaRopas7(); if (G) return; const d = await import('../datos/sirena.js'); G = { h: d.HUESOS, g: await despliega(d.MALLA, d.BIN, 0.95, 2.4) }; };
// vCol.g: 0 pardo oscuro, 0,5 rojizo, 1 crema. Las plumas largas llevan franjas
const PINTA = `vec4 g=r4(q*4.),h=r4(q*22.),p=r4(vec3(q.x*150.,q.y*150.,q.z*70.));
 if(mt<.5){ float k=clamp(vCol.g+(g.w-.5)*.20+(p.w-.5)*.18,0.,1.); bas=k<.5?mix(uOsc,uMan,k*2.):mix(uMan,uCla,k*2.-1.); float l=length(vec2(q.x-.55,q.z)); bas*=mix(1.,.62+.38*smoothstep(-.35,.25,sin(l*46.+g.x*1.5)),smoothstep(.22,.34,max(q.x,-q.z-.35))*.8); bas*=min(ma,1.4)*(.78+.34*p.w); gr=p.xyz*vec3(150.,150.,70.)*.00012+h.xyz*22.*.0008; rug=.60; }
 else { bas=mix(vec3(.05,.040,.035),vec3(.62,.40,.14),vCol.g)*min(ma,1.3)*(.75+.4*h.w); gr=h.xyz*22.*.0012; rug=.45; }`;
const DECL = 'uniform vec3 uMan,uOsc,uCla;', c3 = (c) => ({ value: new THREE.Color(c) });
const PLUMAJE = [['#8a4a24', '#1d1512', '#ead9b8'], ['#6d5a3c', '#171a1e', '#e6dcc4'], ['#9a6a34', '#2a1a12', '#f0e4c8']];
const GEM = [[0.59, 0.30], [-0.38, 0.55], [0.72, 0.26]], _g = new THREE.Matrix4(); // cuánto se corren las puntas al plegar: hacia abajo y hacia la cola
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _p = new V3(), _u = new V3(1, 1, 1), CUE = new V3(0, 1.372, 0.002), EC = 1.10;
export class Sirena {
  constructor(J, op = {}) {
    const i = op.i || 0, [man, osc, cla] = PLUMAJE[i % 3]; this.J = J; this.i = i; this.t = i * 2.1; this.p = { x: 0, y: 0, z: 0 }; this.g = op.g || 0; this.vuelo = 0; this.vueloQ = 0; this.bate = 0; this.f = 0; this.cu = 0; this.la = 0; this.canta = 0; this.mira = [0, 0]; this.mi = [0, 0]; this.E = op.talla || 1.15;
    this.mat = materialBestia('sirena', { uMan: c3(man), uOsc: c3(osc), uCla: c3(cla) }, DECL, PINTA); this.R = G.h.map((h) => new V3(h[0], h[1], h[2])); this.PA = G.h.map((h) => h[3]); this.M = this.R.map(() => new THREE.Matrix4()); const hu = this.M.map((m) => { const b = new THREE.Bone(); b.matrixWorld = m; return b; });
    const ma = this.malla = new THREE.SkinnedMesh(G.g[0], this.mat); this.esq = new THREE.Skeleton(hu, this.R.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z))); ma.bindMode = 'detached'; ma.bind(this.esq, new THREE.Matrix4()); ma.castShadow = ma.receiveShadow = true; ma.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 2.4); ma.computeBoundingSphere = () => {};
    this.raiz = new THREE.Group(); this.raiz.name = 'sirena'; this.raiz.scale.setScalar(this.E); this.raiz.add(ma); this.per = creaPersonaje(i % 2 ? 'sirenaB' : 'sirena', { detalle: J.cal?.detalle ?? true, sombra: true }); this.ani = new Animador(this.per); this.ani.actua('dama'); this.ani.postura('libre'); for (let k = 0; k < 20; k++) this.ani.paso(0.05); this.cab = new THREE.Group(); this.cab.rotation.order = 'YXZ'; this.per.raiz.scale.setScalar(EC); this.per.raiz.position.set(0, -1.462 * EC, 0.004); this.cab.add(this.per.raiz); this.raiz.add(this.cab); (op.padre || J.M.escena).add(this.raiz); this.nivel = 0; this.paso(0);
  }
  hueso(i, x, y = 0, z = 0, o = 'XZY') { const p = this.PA[i], r = this.R[i]; _q.setFromEuler(_e.set(x, y, z, o)); if (p < 0) _p.set(r.x, r.y + (this.bot || 0), r.z); else _p.copy(r).sub(this.R[p]); _m.compose(_p, _q, _u); if (p < 0) this.M[i].copy(_m); else this.M[i].multiplyMatrices(this.M[p], _m); }
  detalle(d) { const n = d < 14 ? 0 : d < 42 ? 1 : 2; if (n !== this.nivel) { this.nivel = n; this.malla.geometry = G.g[n]; } this.per.pon(d < 9 ? 0 : d < 20 ? 1 : d < 45 ? 2 : 3); }
  // Punto de la cabeza, en el mundo
  cara() { this.raiz.updateMatrixWorld(true); return this.cab.localToWorld(new V3(0, 0.18, 0.08)); }
  // bate: fuerza del aleteo 0..1; cu: picado (+) o subida (-); la: alabeo
  paso(dt) {
    const t = (this.t += dt), k = this.vuelo += (this.vueloQ - this.vuelo) * (1 - Math.exp(-dt * 3.2)), b = this.bate, w = 5.2 + 3.4 * b; this.f += dt * w; const f = this.f, A = k * mezcla(0.10, 0.74, b), res = Math.sin(t * 1.5 + this.i); this.bot = k * -0.05 * Math.sin(f - 0.4) * b + 0.006 * res * (1 - k);
    const inc = 0.95 * k + this.cu * k; this.hueso(0, inc, 0, 0); this.hueso(1, 0.02 * res - 0.10 * k, 0, 0); this.hueso(2, -0.10 * k + 0.05 * res * (1 - k) - 0.35 * k * Math.max(0, -this.cu), 0, 0);
    for (const s of [1, -1]) { const h = s > 0 ? 3 : 6, ab = Math.sin(f), ab2 = Math.sin(f - 0.75), sube = Math.max(0, Math.cos(f)) * b * k, eri = this.eriza || 0, ce = 1 - k, ple = ce * (1 - 0.75 * eri);
      this.hueso(h, -(inc - 0.10) * 0.98, s * (1.22 * ple + 0.12 * k + 0.20 * sube), s * (-1.40 * ple + 0.55 * eri * ce + A * ab + 0.16 * k * (1 - b))); this.hueso(h + 1, 0, s * (-2.80 * ple - 0.30 * k * (0.3 + sube)), s * (0.05 * ce + A * 0.55 * ab2 - 0.10 * k)); this.hueso(h + 2, 0, s * (2.65 * ple + 0.30 * k * (0.3 + sube)), s * (A * 0.60 * Math.sin(f - 1.3) - 0.06 * k));
      _g.makeRotationFromEuler(_e.set(-(inc - 0.10) * 0.98, 0, s * (-1.40 * ple + 0.55 * eri * ce + A * ab), 'XZY')); for (let q = 0; q < 3; q++) { const v = (s > 0 ? 13 : 16) + q, m = this.M[v].copy(this.M[h + q]); if (ple < 0.01) continue; _p.set(s * GEM[q][0] * ple, 0, -GEM[q][1] * ple).applyMatrix4(_g).transformDirection(this.M[1]).multiplyScalar(Math.hypot(...GEM[q]) * ple); m.elements[12] += _p.x; m.elements[13] += _p.y; m.elements[14] += _p.z; } }
    for (const [h, s] of [[9, 1], [11, -1]]) { const gr = this.garras || 0; this.hueso(h, k * mezcla(0.10, -1.25, gr) - this.M0, 0, 0); this.hueso(h + 1, k * mezcla(0.35, 0.15, gr) + this.M0, 0, 0); void s; }
    this.mi[0] += (this.mira[0] - this.mi[0]) * (1 - Math.exp(-dt * 6)); this.mi[1] += (this.mira[1] - this.mi[1]) * (1 - Math.exp(-dt * 6)); this.cab.position.copy(CUE).sub(this.R[1]).applyMatrix4(this.M[1]); this.cab.rotation.set(mezcla(0, 0.42, k) + acota(this.mi[1], -0.7, 0.7) + 0.03 * res * this.canta, acota(this.mi[0], -1.25, 1.25), 0.05 * Math.sin(t * 0.8 + this.i) * this.canta);
    if (this.canta > 0.05 && !(this.tC > t)) { this.tC = t + 1.4 + Math.random(); this.ani.habla(1.5); } this.ani.paso(dt);
    this.raiz.position.set(this.p.x, this.p.y, this.p.z); this.raiz.rotation.set(0, this.g, this.la * k, 'YXZ'); if (this.J.M?.escena && dt) iluminaPersonaje(this.J, this, dt);
  }
  M0 = 0;
  quita() { this.raiz.removeFromParent(); this.mat.dispose(); this.esq.dispose(); this.per.mat.dispose(); this.per.esq.esqueleto.dispose(); }
}
void suave; void TAU;
