// Circe en su sala. No se la mata: se le deshace el hechizo. Lanza rayos que el bronce del escudo le devuelve, teje lazos en el suelo que hay que
// saltar, se deshace en humo cuando la acosan, apaga las luces y suelta a sus leones. Quien ha comido la hierba de Hermes aguanta mientras dure la flor.
import * as THREE from '../../vendor/three.min.js';
import { Guardia, TIPOS } from './guardia.js';
import { cuelga } from '../personajes/armas.js';
import { pose } from '../personajes/esqueleto.js';
import { POSTURAS, ACCIONES } from '../personajes/animacion.js';
import { limita, mezcla, suave, acerca, acercaAng, difAng, TAU } from '../nucleo/mates.js';

const az = (k) => (Math.random() - 0.5) * k, hyp = Math.hypot, _v = new THREE.Vector3(), _c = new THREE.Color();
TIPOS.circe = { modelo: 'circe', pueblo: 'm', vida: 900, armas: '', calma: 'maga', alerta: 'maga', ataques: [], alcance: 0, corre: 1.6, escudo: 0, jefe: true, paso: 1.02, aguante: 9e9 };
POSTURAS.maga = pose({ cr: [0.03, -0.14, 0], pr: [-0.05, 0.02, 0], hr: [-0.05, 0.12, 0], md: [-0.27, 0.06, 0.32], wd: [0.06, 0.86, 0.50], pd: [-0.9, -0.6, -0.2], mi: [0.31, -0.02, 0.27], wi: [-0.35, 0.35, 0.85], pi: [0.9, -0.6, -0.3] });
POSTURAS.magaCopa = pose({ er: [0.03, 0, 0], pr: [0.02, 0, 0], hr: [0.08, 0, 0.04], md: [-0.24, -0.20, 0.20], wd: [0.05, 0.96, 0.25], pd: [-0.9, -0.4, -0.3], mi: [0.10, -0.02, 0.40], wi: [-0.2, 0.95, 0.2], pi: [0.9, -0.6, 0] });
POSTURAS.magaCae = pose({ cad: [0, -0.40, 0.02], cr: [0.16, 0, 0], er: [0.20, 0, 0.03], pr: [0.20, 0, 0.03], kr: [0.10, 0, 0], hr: [0.10, 0, 0], ti: [0.15, 0.085, 0.36], td: [-0.13, 0.10, -0.38], rd: [0.95, -0.12], md: [-0.22, -0.20, 0.34], wd: [-0.75, -0.25, 0.60], pd: [-0.9, -0.3, -0.2], mi: [0.10, -0.06, 0.40], wi: [0.1, 0.75, 0.2], pi: [0.8, -0.5, 0] });
{
  const M = POSTURAS.maga, k = (o) => pose(o, M);
  Object.assign(ACCIONES, {
    conjura: { pies: [[0.12, 1, -0.16, -0.34], [0.74, 0, 0.13, 0.42]], dur: 1.45, golpe: 0.98, fin: 1.1, claves: [[0, M], [0.50, k({ md: [-0.32, 0.50, -0.02], wd: [-0.18, 0.80, -0.55], pd: [-1, 0.1, -0.2], mi: [0.30, 0.16, 0.40], wi: [-0.2, 0.7, 0.7], cr: [0, -0.42, 0], pr: [-0.18, -0.20, 0], hr: [0.06, 0.52, 0], cad: [0, -0.03, -0.09] })], [0.86, k({ md: [-0.33, 0.53, -0.05], wd: [-0.20, 0.76, -0.62], pd: [-1, 0.1, -0.2], mi: [0.28, 0.20, 0.42], wi: [-0.2, 0.7, 0.7], cr: [0, -0.46, 0], pr: [-0.21, -0.22, 0], hr: [0.08, 0.56, 0], cad: [0, -0.03, -0.11] })], [1.0, k({ md: [-0.06, 0.16, 0.58], wd: [0.02, 0.06, 1], mi: [0.38, -0.12, 0.02], wi: [0, 0.2, 1], cr: [0.09, 0.32, 0], pr: [0.14, 0.24, 0], hr: [-0.06, -0.42, 0], cad: [0, -0.07, 0.12] })], [1.45, M]] },
    teje: { dur: 1.9, golpe: 1.1, claves: [[0, M], [0.45, k({ md: [-0.36, 0.40, 0.16], wd: [0.2, 0.95, 0.2], mi: [0.36, 0.40, 0.16], wi: [-0.2, 0.95, 0.2], pd: [-1, 0, -0.2], pi: [1, 0, -0.2], pr: [-0.16, 0, 0], hr: [-0.20, 0, 0], cr: [-0.04, 0, 0] })], [0.85, k({ md: [0.06, 0.34, 0.34], wd: [0.75, 0.55, 0.3], mi: [-0.06, 0.24, 0.36], wi: [-0.75, 0.55, 0.3], pd: [-1, 0.1, 0], pi: [1, 0.1, 0], pr: [-0.06, 0, 0], hr: [0.05, 0, 0] })], [1.10, k({ md: [-0.40, -0.24, 0.34], wd: [-0.3, -0.5, 0.8], mi: [0.40, -0.24, 0.34], wi: [0.3, -0.4, 0.8], pr: [0.22, 0, 0], er: [0.12, 0, 0], hr: [0.10, 0, 0], cad: [0, -0.08, 0.04] })], [1.9, M]] },
    alzaVara: { dur: 2.6, claves: [[0, M], [0.60, k({ md: [-0.24, 0.62, 0.06], wd: [-0.05, 0.95, -0.30], pd: [-1, 0.2, 0], mi: [0.24, 0.02, 0.38], wi: [-0.3, 0.8, 0.4], pr: [-0.14, -0.06, 0], hr: [0.22, 0.10, 0], cr: [0, -0.12, 0] })], [1.9, k({ md: [-0.24, 0.64, 0.02], wd: [-0.05, 0.92, -0.40], pd: [-1, 0.2, 0], mi: [0.22, 0.04, 0.40], wi: [-0.3, 0.8, 0.4], pr: [-0.17, -0.06, 0], hr: [0.24, 0.10, 0], cr: [0, -0.14, 0] })], [2.12, k({ md: [-0.05, 0.02, 0.60], wd: [0.05, -0.30, 1], mi: [0.30, -0.14, 0.18], pr: [0.22, 0.08, 0], cr: [0.14, 0.10, 0], hr: [0, 0, 0] })], [2.6, M]] },
  });
}
// Los colores de su magia: el morado de la tela, con el hilo de oro
const MOR = [1.25, 0.42, 2.3], ORO = [2.3, 1.55, 0.45];
export const brilla = (J, x, y, z, n, f = 1, r = 0.2, sube = 0) => { for (let i = 0; i < n; i++) { const c = Math.random() < 0.34 ? ORO : MOR; J.fx.una(x + az(r * 2), y + az(r * 2), z + az(r * 2), az(2.4 * f), az(2.0 * f) + sube, az(2.4 * f), 0.35 + Math.random() * 0.75, 0.010 + Math.random() * 0.020, c[0], c[1], c[2], 0.9, -0.15); } };

const VERT = 'varying vec2 vU; varying vec3 vN,vP; void main(){ vU=uv; vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; vN=normalMatrix*normal; gl_Position=projectionMatrix*p; }';
const RUI = 'float h2(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }';
const aditivo = (frag, u) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: VERT, fragmentShader: frag });

// ------------------------------------------------------------------ el rayo: un ovillo de luz que busca el pecho, y que el bronce devuelve
export class Rayo {
  constructor(S, o) {
    this.S = S; this.J = S.J; this.p = { x: o.x, y: o.y, z: o.z }; const d = hyp(o.dx, o.dy, o.dz) || 1; this.v = [o.dx / d, o.dy / d, o.dz / d]; this.vel = o.vel; this.vuelta = false; this.t = 0; this.vivo = true; this.maga = o.maga; this.golpes = o.golpes ?? 0; this.r = 0; this.cerca = 9;
    this.u = { uT: { value: 0 }, uV: { value: 0 } }; this.m = new THREE.Mesh(GEO_R ||= new THREE.IcosahedronGeometry(0.17, 4), aditivo(`varying vec2 vU; varying vec3 vN,vP; uniform float uT,uV; ${RUI} void main(){ vec3 n=normalize(vN); float f=abs(dot(n,normalize(vP))),a=atan(n.y,n.x),h=pow(vn(vec2(a*3.+uT*4.,f*7.-uT*6.)),2.)*2.2, b=pow(f,2.2); vec3 mo=mix(vec3(.95,.28,2.1),vec3(2.2,1.5,.5),uV),nu=vec3(2.6,2.2,2.6); gl_FragColor=vec4((mo*(h*.7+.25)*smoothstep(0.,.5,f)+nu*pow(f,9.)+mo*b*.5)*1.25,1.); }`, this.u)); this.J.M.escena.add(this.m); this.luz = { ...this.p, f: 2.6, c: [0.85, 0.45, 1.0], on: true, dia: true }; this.J.lucesDin.push(this.luz); this.coloca();
  }
  coloca() { const { p } = this; this.m.position.set(p.x, p.y, p.z); this.m.rotation.set(this.t * 3, this.t * 4, 0); const e = suave(0, 0.18, this.t) * (1 + 0.10 * Math.sin(this.t * 24)) * (this.vuelta ? 1.15 : 1); this.m.scale.setScalar(Math.max(0.01, e)); Object.assign(this.luz, p); this.u.uT.value = this.t; this.u.uV.value = acerca(this.u.uV.value, this.vuelta ? 1 : 0, 12, 0.03); }
  quita() { if (!this.vivo) return; this.vivo = false; this.m.removeFromParent(); this.m.material.dispose(); const n = this.J.lucesDin.indexOf(this.luz); if (n >= 0) this.J.lucesDin.splice(n, 1); }
  estalla(n = 34) { const p = this.p; brilla(this.J, p.x, p.y, p.z, n, 1.6, 0.08); this.J.son.toca('apagar', { x: p.x, y: p.y, z: p.z, vol: 0.55, tono: 1.7 }); this.quita(); }
  busca(q, k, dt) { const { p, v } = this, d = [q.x - p.x, q.y - p.y, q.z - p.z], l = hyp(...d) || 1, w = Math.min(1, k * dt); for (let i = 0; i < 3; i++) v[i] += (d[i] / l - v[i]) * w; const m = hyp(...v) || 1; for (let i = 0; i < 3; i++) v[i] /= m; return l; }
  paso(dt) {
    if (!this.vivo) return; const { J, p, v } = this, ju = J.jug, g = this.maga; this.t += dt; const pe = { x: ju.p.x, y: ju.p.y + (ju.agachado ? 0.8 : 1.22), z: ju.p.z }; let d;
    if (this.vuelta) { const c = g.pecho(); d = this.busca(c, 3.4, dt); } else { d = this.busca(pe, this.t < 0.25 ? 3 : 1.35, dt); }
    const l = this.vel * dt; for (let i = 0; i < 3; i++) p['xyz'[i]] += v[i] * l; if (Math.random() < dt * 60) { const c = Math.random() < (this.vuelta ? 0.8 : 0.25) ? ORO : MOR; J.fx.una(p.x + az(0.16), p.y + az(0.16), p.z + az(0.16), az(0.5) - v[0] * 0.5, az(0.5), az(0.5) - v[2] * 0.5, 0.45 + Math.random() * 0.4, 0.012 + Math.random() * 0.022, ...c, 0.85, -0.1); }
    if (!this.vuelta && d < 7 && !this.avisa) { this.avisa = true; J.son.toca('silbido', { x: p.x, y: p.y, z: p.z, vol: 0.7, tono: 1.5 }); }
    if (!this.vuelta && d < 0.62) { // en el escudo, o en la carne
      const r = ju.hiere(11 * (J.dif.dano || 1), { x: p.x - v[0], z: p.z - v[2] }, 'proyectil'); if (r === 'bloqueo' || r === 'parada') { this.devuelve(ju.tBloq < 0.42); } else if (r === 'golpe') { this.S.et?.toca?.(); this.estalla(46); } else if (this.t > 0.4 && d < 0.2) this.estalla(20);
    } else if (this.vuelta && d < 0.62) { g.leLlega(this); return; }
    const telar = Math.abs(p.x) < 2.3 && p.z < -118.0; if (this.vivo && (this.t > 7 || (this.t > 0.2 && !telar && J.col.ocupado(p.x, p.z, 0.05, p.y - 0.05, p.y + 0.05)))) this.estalla(24); else if (this.vivo) this.coloca();
  }
  // De vuelta por donde vino, dorado y más deprisa
  devuelve(limpio) { const { J, p } = this, ju = J.jug, c = this.maga.pecho(), s = Math.sin(ju.g) * 0.55, k = Math.cos(ju.g) * 0.55, d = [c.x - p.x, c.y - p.y, c.z - p.z], l = hyp(...d) || 1; this.vuelta = true; this.t = 0.2; this.limpio = limpio; this.vel = limpio ? 17 : 13; this.v = [mezcla(s, d[0] / l, 0.6), d[1] / l + 0.05, mezcla(k, d[2] / l, 0.6)]; p.x += s; p.z += k; J.son.toca('choque', { vol: 0.8, tono: 1.5 }); J.son.toca('energia', { vol: 0.5 }); brilla(J, p.x, p.y, p.z, 24, 1.3, 0.1); J.cuenta.devueltos = (J.cuenta.devueltos || 0) + 1; if (limpio) { J.frena(0.10); J.gloria(8); } J.hud.visto?.('rayo7'); }
}
let GEO_R = null;

// ------------------------------------------------------------------ el lazo: hilos de luz en el suelo que se cierran donde estabas
export class Lazo {
  constructor(S, x, z, dur = 1.7) {
    this.S = S; this.J = S.J; this.x = x; this.z = z; this.t = 0; this.dur = dur; this.R = 1.9; this.vivo = true; this.u = { uT: { value: 0 }, uK: { value: 0 } }; this.m = new THREE.Mesh(GEO_L ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), aditivo(`varying vec2 vU; varying vec3 vN,vP; uniform float uT,uK; ${RUI} void main(){ vec2 e=(vU-.5)*2.; float r=length(e),a=atan(e.y,e.x); float R=mix(.98,.42,uK),o=0.; for(int i=0;i<5;i++){ float f=float(i),w=R+(.055+.05*(1.-uK))*sin(a*(3.+f)+uT*(2.4+f*.9)*(mod(f,2.)*2.-1.)+f*2.1); o+=smoothstep(.022,.0,abs(r-w)); } float ra=smoothstep(.05,.0,abs(sin(a*6.+uT*1.3)))*smoothstep(R,R*.25,r)*uK; float re=smoothstep(R,R-.5,r)*.10*(1.-smoothstep(.95,1.,r)); vec3 c=mix(vec3(.80,.25,1.8),vec3(2.2,1.4,.4),smoothstep(.6,1.,uK)); gl_FragColor=vec4(c*(o*.55+ra*.5+re)*smoothstep(0.,.12,uK+.1)*step(r,1.),1.); }`, this.u)); this.m.scale.setScalar(this.R * 2); this.m.position.set(x, S.suelo(x, z) + 0.035, z); this.J.M.escena.add(this.m); this.luz = { x, y: this.m.position.y + 0.4, z, f: 1.4, c: [0.85, 0.4, 1.0], on: true, dia: true }; this.J.lucesDin.push(this.luz); this.J.son.toca('cuerda', { x, y: 7, z, vol: 0.8, tono: 0.7 });
  }
  quita() { if (!this.vivo) return; this.vivo = false; this.m.removeFromParent(); this.m.material.dispose(); const n = this.J.lucesDin.indexOf(this.luz); if (n >= 0) this.J.lucesDin.splice(n, 1); }
  paso(dt) {
    if (!this.vivo) return; const { J } = this, ju = J.jug; this.t += dt; const k = limita(this.t / this.dur); this.u.uT.value = this.t; this.u.uK.value = k * k; this.luz.f = 0.8 + 1.8 * k; if (Math.random() < dt * 22) { const a = Math.random() * TAU, r = this.R * mezcla(0.98, 0.42, k * k); J.fx.una(this.x + Math.cos(a) * r, this.m.position.y + 0.02, this.z + Math.sin(a) * r, az(0.2), 0.5 + Math.random() * 0.8, az(0.2), 0.5, 0.010 + Math.random() * 0.012, ...MOR, 0.8, 0); }
    if (k < 1) return; const d = hyp(ju.p.x - this.x, ju.p.z - this.z); if (d < 0.95 && ju.p.y - this.m.position.y < 0.45 && !(ju.tInv > 0)) { const r = ju.hiere(9 * (J.dif.dano || 1), null, 'lazo'); if (r === 'golpe') this.S.et?.toca?.(); } J.son.toca('energia', { x: this.x, y: 7, z: this.z, vol: 0.5 }); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; J.fx.una(this.x + Math.cos(a) * 0.8, this.m.position.y + 0.05, this.z + Math.sin(a) * 0.8, -Math.cos(a) * 1.2, 1.4 + Math.random() * 2, -Math.sin(a) * 1.2, 0.5 + Math.random() * 0.3, 0.012 + Math.random() * 0.016, ...(i % 3 ? MOR : ORO), 0.9, 2); } this.quita();
  }
}
let GEO_L = null;

// ------------------------------------------------------------------ ella
// modo: escena (la mueve la misión), quieta, conjura, teje, humo, rota
export class Maga extends Guardia {
  constructor(J, op) { super(J, { tipo: 'circe', ...op }); this.nombre = 'Circe'; this.titulo = 'Circe'; this.vara = cuelga(this.per, 'vara', 1); this.ani.puedeCaer = false; this.minVida = 1; this.modo = 'escena'; this.ani.actua('dama'); this.estado = 'guion'; this.tM = 0; this.ronda = 0; this.golpesR = 0; this.cdA = 1.2; this.nR = 0; this.veo = 1; this.luzV = { x: 0, y: 0, z: 0, f: 0, c: [0.85, 0.5, 1.0], on: true, dia: true }; J.lucesDin.push(this.luzV); this.foM = { x: 0, y: 0, z: 0 }; }
  di() { } oye() { } ve() { return 1; } alerta() { } despierta() { } preso() { } rematado() { } turno() { return false; }
  get vendido() { return 0; } set vendido(v) { void v; }
  pecho() { return { x: this.p.x, y: this.p.y + (this.modo === 'rota' ? 0.85 : 1.22), z: this.p.z }; }
  punta() { const m = this.vara.matrix.elements, s = Math.sin(this.g), k = Math.cos(this.g), e = this.k.paso, x = m[12] + m[8] * 0.72, y = m[13] + m[9] * 0.72, z = m[14] + m[10] * 0.72; return { x: this.p.x + (x * k + z * s) * e, y: this.p.y + y * e, z: this.p.z + (-x * s + z * k) * e }; }
  pon(m) { this.modo = m; this.tM = 0; this.hecho = false; this.ani.actua(m === 'escena' ? 'dama' : null); }
  quita() { const n = this.J.lucesDin.indexOf(this.luzV); if (n >= 0) this.J.lucesDin.splice(n, 1); super.quita(); }
  // En humo de colores a otro sitio de la sala
  vete(x, z, alLlegar = null) { if (this.modo === 'humo') return; const { J, p } = this; this.va = [x, z, alLlegar]; this.ani.para(); this.pon('humo'); brilla(J, p.x, p.y + 1.0, p.z, 70, 1.0, 0.32, 0.8); J.son.toca('apagar', { x: p.x, y: p.y + 1, z: p.z, vol: 1, tono: 0.8 }); J.son.toca('silbido', { x: p.x, y: p.y + 1, z: p.z, vol: 0.5, tono: 0.6 }); }
  paso(dt) {
    const { J, p } = this, ju = J.jug; this.t += dt; this.tM += dt; this.cdA -= dt; this.tVida -= dt; const F = this.foM; F.x = ju.p.x; F.y = ju.ojos(); F.z = ju.p.z; const a = Math.atan2(ju.p.x - p.x, ju.p.z - p.z), d = hyp(ju.p.x - p.x, ju.p.z - p.z); this.dJ = d; let quiere = 0.35;
    if (this.modo === 'escena') { this.control?.(this, dt); quiere = this.enc ?? 0.35; }
    else if (this.modo === 'humo') {
      const [x, z, f] = this.va; if (!this.hecho && this.tM > 0.62) { this.hecho = true; p.x = x; p.z = z; p.y = this.sueloEn(x, z, this.J.M.casa.telar.y); this.g = Math.atan2(ju.p.x - x, ju.p.z - z); this.vx = this.vz = 0; this.coloca(); brilla(J, x, p.y + 1.0, z, 60, 0.9, 0.32, 0.6); J.son.toca('encender', { x, y: p.y + 1, z, vol: 0.7, tono: 1.4 }); } if (this.tM > 0.84) { this.pon('quieta'); this.cdA = Math.max(this.cdA, 0.35); f?.(); }
    } else {
      this.g = acercaAng(this.g, a, this.modo === 'rota' ? 1.5 : 5, dt); this.ani.foco = F; this.frena(dt);
      if (this.modo === 'quieta') { this.ani.postura('maga'); quiere = 0.6; }
      else if (this.modo === 'conjura') { const t = this.ani.t; quiere = 0.6 + 2.6 * suave(0.1, 0.95, t); if (Math.random() < dt * 34) { const q = this.punta(), an = Math.random() * TAU, r = 0.35 + Math.random() * 0.25; J.fx.una(q.x + Math.cos(an) * r, q.y + az(0.5), q.z + Math.sin(an) * r, -Math.cos(an) * r * 2.2, az(0.4), -Math.sin(an) * r * 2.2, 0.42, 0.011 + Math.random() * 0.012, ...(Math.random() < 0.3 ? ORO : MOR), 0.9, 0); } if (!this.hecho && t >= ACCIONES.conjura.golpe) { this.hecho = true; const q = this.punta(); this.op.suelta?.(q); J.son.toca('energia', { x: q.x, y: q.y, z: q.z, vol: 1 }); } if (this.ani.enCurso !== 'conjura') this.pon('quieta'); }
      else if (this.modo === 'teje') { quiere = 1.6; const t = this.ani.t; if (!this.hecho && t >= ACCIONES.teje.golpe) { this.hecho = true; this.op.enlaza?.(); } if (this.ani.enCurso !== 'teje') this.pon('quieta'); }
      else if (this.modo === 'rota') { quiere = 0.05; this.ani.postura('magaCae'); if (Math.random() < dt * 16) brilla(J, p.x, p.y + 0.9, p.z, 1, 0.4, 0.4, 0.5); if (this.tM > this.durR) { this.ani.postura('maga'); this.op.rehecha?.(); } }
    }
    this.ani.quieto = true; const ver = !(this.modo === 'humo' && this.tM < 0.62); this.per.raiz.visible = ver; const L = this.luzV; L.f = acerca(L.f, ver ? quiere * 2.2 : 0, 8, dt); if (ver) Object.assign(L, this.punta()); if (this.modo !== 'escena' || this.suelta_) this.mueve(dt, false); else this.mueve(dt, false);
  }
  conjura() { this.pon('conjura'); this.ani.haz('conjura', this.J.dif.ritmo > 1 ? 1.1 : 1); this.J.son.toca('trinquete', { x: this.p.x, y: this.p.y + 1.6, z: this.p.z, vol: 0.12, tono: 2 }); }
  teje() { this.pon('teje'); this.ani.haz('teje'); }
  // Su propio rayo de vuelta
  leLlega(r) {
    const { J } = this; if (this.modo === 'humo' || this.modo === 'escena') { r.estalla(30); return; }
    if (this.modo !== 'rota' && r.golpes > 0) { r.golpes--; r.vuelta = false; r.t = 0; r.vel = Math.min(15, r.vel0 = (r.vel0 || 8) + 2.4); r.avisa = false; const p = r.p, ju = J.jug, l = hyp(ju.p.x - p.x, ju.p.z - p.z) || 1; r.v = [(ju.p.x - p.x) / l, 0, (ju.p.z - p.z) / l]; this.ani.haz('reves', 1.3); J.son.toca('choque', { x: p.x, y: p.y, z: p.z, vol: 1, tono: 1.7 }); brilla(J, p.x, p.y, p.z, 26, 1.4, 0.1); J.hud.aviso('¡Lo devuelve! Otra vez el escudo', 1.4); return; }
    r.estalla(70); this.rompe(r.limpio ? 4.2 : 3.5);
  }
  rompe(dur) { const { J, p } = this; this.ani.para(); this.pon('rota'); this.durR = dur; this.golpesR = 0; J.frena(0.22); J.son.toca('grunido', { x: p.x, y: p.y + 1.5, z: p.z, vol: 0.5, tono: 1.9 }); J.son.toca('choque', { x: p.x, y: p.y + 1, z: p.z, vol: 1, tono: 0.7 }); this.op.rompe?.(); }
  // Los golpes no abren carne: deshacen el hechizo. Entera, se vuelve humo antes de que llegue la hoja
  recibe(dano, x, z, op = {}) {
    const { J, p } = this; if (this.modo === 'escena' || this.modo === 'humo' || op.de) return; const ang = Math.atan2(x - p.x, z - p.z), sx = Math.sin(ang), sz = Math.cos(ang);
    if (this.modo !== 'rota') { if (op.flecha) { brilla(J, p.x + sx * 0.6, p.y + 1.3, p.z + sz * 0.6, 30, 1.1, 0.1); J.son.toca('apagar', { x: p.x, y: p.y + 1, z: p.z, vol: 0.7, tono: 1.8 }); J.hud.aviso('La flecha se le deshace en pétalos', 1.8); return 'bloqueo'; } this.op.acosa?.(); return 'bloqueo'; }
    if (op.escudazo || op.arcazo) { J.son.toca('escudo', { x: p.x, y: p.y + 1.2, z: p.z, vol: 1 }); return; } const q = op.brutal ? 3 : op.pesado || op.punta ? 1.5 : 1; this.golpesR += q; this.tVida = 4; J.cuenta.golpes++; this.vida = Math.max(this.op.suelo_?.() ?? 1, this.vida - (this.op.fuerza?.() ?? 100) * q); brilla(J, p.x + sx * 0.3, p.y + 1.1, p.z + sz * 0.3, 44, 1.6, 0.14); J.son.toca('choque', { x: p.x, y: p.y + 1.2, z: p.z, vol: 0.9, tono: 1.35 }); J.son.toca('energia', { x: p.x, y: p.y + 1.2, z: p.z, vol: 0.4 }); J.hud.marca(false); this.ani.impulso(-(sx * Math.cos(this.g) - sz * Math.sin(this.g)), -(sx * Math.sin(this.g) + sz * Math.cos(this.g)), 1.1); if (this.vida <= (this.op.suelo_?.() ?? 1) + 0.5) this.op.cede?.(); else if (this.golpesR >= 3) { this.ani.postura('maga'); this.op.rehecha?.(); }
  }
  muere() { }
}
void _v; void _c; void difAng;
