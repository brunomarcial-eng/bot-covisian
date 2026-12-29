// Los búhos de la isla. Los grises son los ojos de Calipso: su mirada cae al suelo como un redondel de luz ámbar que va y viene por la senda.
// El blanco es otra cosa: el mochuelo de Atenea, que vuela delante de Odiseo y cierra los ojos cuando toca esconderse.
import * as THREE from '../../vendor/three.min.js';
import { Buho } from '../personajes/buho.js';
import { uGlobal } from '../personajes/modelo.js';
import { mezcla, suave, limita, acerca, acercaAng, difAng } from '../nucleo/mates.js';

const hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k, AN = 7, GA = 26, _e = new THREE.Vector3(), _m = new THREE.Vector3();
const CHARCO = { v: `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.); gl_Position.z-=.0006*gl_Position.w; }`,
  f: `varying vec2 vU; uniform vec3 uCol; uniform float uK,uTiempo; void main(){ float r=vU.x, a=vU.y*6.2832; float bo=smoothstep(.80,.93,r)*smoothstep(1.,.955,r), de=.30+.24*smoothstep(1.,.2,r)+.05*sin(a*9.+uTiempo*.7); float p=bo*1.15+de*step(r,.955); p*=.92+.08*sin(uTiempo*3.1); gl_FragColor=vec4(uCol*p*uK,1.); }` };
const RAYO = { v: `varying vec3 vN,vV; varying float vT; void main(){ vec4 w=modelMatrix*vec4(position,1.); vT=position.z; vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
  f: `varying vec3 vN,vV; varying float vT; uniform vec3 uCol; uniform float uK; void main(){ float f=abs(dot(normalize(vN),normalize(vV))); float a=pow(f,1.6)*mix(.95,.22,sqrt(vT))*smoothstep(0.,.03,vT)*smoothstep(1.,.86,vT); gl_FragColor=vec4(uCol*a*uK,1.); }` };
const luz = (d, u) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: d.v, fragmentShader: d.f });
// El suelo de la isla, medido una vez para no preguntarlo mil veces por fotograma
export class Alfombra { constructor(alt, x0, x1, z0, z1, d = 0.5) { this.x0 = x0; this.z0 = z0; this.d = d; const n = this.n = Math.ceil((x1 - x0) / d) + 1, m = this.m = Math.ceil((z1 - z0) / d) + 1, h = this.h = new Float32Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) h[j * n + i] = alt(x0 + i * d, z0 + j * d); } en(x, z) { const { n, m, h } = this, u = limita((x - this.x0) / this.d, 0, n - 1.001), v = limita((z - this.z0) / this.d, 0, m - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * n + i; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + n] * (1 - a) + h[k + n + 1] * a) * b; } }

// percha: { x, y, z, g }; R: [[x, z, pausa]…] por donde pasa la mirada
export class Vigia {
  constructor(E, percha, R, { r = 2.2, vel = 2.3, i = 0 } = {}) {
    const { J, M } = E; this.E = E; this.J = J; this.R = R; this.i = i % R.length; this.r = r; this.r0 = r; this.vel = vel; this.vis = 0; this.tP = 0; this.modo = 'ronda'; this.t = i * 1.7; const b = this.b = new Buho(M.escena, 'gris', 1.5); b.p.set(percha.x, percha.y, percha.z); this.g = percha.g; b.raiz.rotation.y = percha.g; b.brillo = 2.2; const [x, z] = R[this.i]; this.x = x; this.z = z; this.vx = this.vz = 0; this.k = 0;
    const g = new THREE.BufferGeometry(), N = (AN + 1) * (GA + 1), uv = new Float32Array(N * 2), ix = []; for (let j = 0; j <= AN; j++) for (let k = 0; k <= GA; k++) { const n = j * (GA + 1) + k; uv[n * 2] = j / AN; uv[n * 2 + 1] = k / GA; if (j < AN && k < GA) ix.push(n, n + GA + 1, n + 1, n + 1, n + GA + 1, n + GA + 2); } this.P = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    this.u = { uCol: { value: new THREE.Color(1.0, 0.56, 0.12) }, uK: { value: 0 }, uTiempo: uGlobal.uTiempo }; this.uR = { uCol: this.u.uCol, uK: { value: 0 } }; this.ch = new THREE.Mesh(g, luz(CHARCO, this.u)); const c = new THREE.CylinderGeometry(1, 0.035, 1, 30, 1, true); c.rotateX(Math.PI / 2); c.translate(0, 0, 0.5); this.ra = new THREE.Mesh(c, luz(RAYO, this.uR)); for (const m of [this.ch, this.ra]) { m.frustumCulled = false; m.renderOrder = 8; M.escena.add(m); }
  }
  quita() { this.b.quita(); for (const m of [this.ch, this.ra]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }
  dentro(p, mas = 0) { return hyp(p.x - this.x, p.z - this.z) < this.r + mas; }
  // ¿Ve a Odiseo? Dentro del redondel, sin tapar y sin nada en medio
  ve() { const { J, E } = this, ju = J.jug; if (!ju.vivo || !this.dentro(ju.p) || E.oculto) return false; const o = this.b.ojo(_e); return J.col.libre(o.x, o.y, o.z, ju.p.x, ju.p.y + ju.alto * 0.72, ju.p.z); }
  paso(dt) {
    const { J, E } = this, ju = J.jug, b = this.b; this.t += dt; const d = hyp(ju.p.x - b.p.x, ju.p.z - b.p.z), cerca = d < 46; this.k = acerca(this.k, cerca && !this.ciego ? 1 : 0, 3, dt); this.ch.visible = this.ra.visible = this.k > 0.01; if (d > 60) { b.raiz.visible = false; return; } b.raiz.visible = true;
    // por dónde mira
    let mx, mz, v = this.vel * (J.dif.vista ?? 1); if (this.modo === 'sigue') { mx = ju.p.x; mz = ju.p.z; v = ju.sprint ? 4.8 : 3.3; this.tS -= dt; if (E.oculto || !this.dentro(ju.p, 1.2)) this.tS -= dt * 1.5; if (this.tS <= 0) { this.modo = 'ronda'; this.vis = 0; } } else { const [x, z, s = 0.9] = this.R[this.i]; mx = x; mz = z; if (hyp(x - this.x, z - this.z) < 0.35 && (this.tP += dt) > s) { this.tP = 0; this.i = (this.i + 1) % this.R.length; } if (this.vis > 0.15) v *= 0.35; /* quien corre hace ruido, y el búho vuelve la mirada hacia él */ if (ju.sprint && d < 30 && !E.oculto) { mx = ju.p.x + ju.v.x * 0.8; mz = ju.p.z + ju.v.z * 0.8; v = 7.5; this.tP = 0; } }
    const dx = mx - this.x, dz = mz - this.z, l = hyp(dx, dz) || 1, q = Math.min(v, l * 2.6); this.vx = acerca(this.vx, dx / l * q, 5, dt); this.vz = acerca(this.vz, dz / l * q, 5, dt); this.x += this.vx * dt; this.z += this.vz * dt;
    // lo que tarda en estar seguro
    if (this.modo === 'ronda') { this.vis = limita(this.vis + (this.ve() ? dt / 0.62 * (J.dif.vista ?? 1) * (ju.agachado ? 0.7 : ju.sprint ? 2 : 1) : -dt * 0.7)); if (this.vis > 0.05 && !this.avi) { this.avi = true; b.vigor = 1; J.son.toca('mochuelo', { x: b.p.x, y: b.p.y, z: b.p.z, vol: 0.5, tono: 0.7, ref: 8 }); } if (this.vis <= 0) this.avi = false; if (this.vis >= 1) { this.modo = 'sigue'; this.tS = 6; E.delata(this); } }
    const rojo = this.modo === 'sigue' ? 1 : this.vis; this.u.uCol.value.setRGB(1, mezcla(0.56, 0.16, rojo), mezcla(0.12, 0.03, rojo)); this.u.uK.value = 0.26 * this.k * (1 + 0.9 * rojo); this.uR.uK.value = 0.060 * this.k * (1 + 1.2 * rojo); b.brillo = 2.2 + 3 * rojo;
    // la cabeza gira hacia donde mira; si no le da, gira el cuerpo
    const a = Math.atan2(this.x - b.p.x, this.z - b.p.z), h = hyp(this.x - b.p.x, this.z - b.p.z), ys = E.sue.en(this.x, this.z); let r = difAng(this.g, a); if (Math.abs(r) > 2.2) { this.g = acercaAng(this.g, a, 2, dt); r = difAng(this.g, a); } b.raiz.rotation.y = this.g; b.giro = r; b.cabeceo = Math.atan2(b.p.y + 0.6 - ys, h) * 0.75; b.parpado = Math.sin(this.t * 0.9) > 0.995 ? 1 : 0; b.paso(dt); if (!this.ch.visible) return;
    const P = this.P; let n = 0; for (let j = 0; j <= AN; j++) { const ra = this.r * j / AN; for (let k = 0; k <= GA; k++) { const w = k / GA * Math.PI * 2, x = this.x + Math.sin(w) * ra, z = this.z + Math.cos(w) * ra; P[n++] = x; P[n++] = E.sue.en(x, z) + 0.07; P[n++] = z; } } this.ch.geometry.attributes.position.needsUpdate = true;
    const o = b.ojo(_e); this.ra.position.copy(o); _m.set(this.x, ys, this.z); this.ra.lookAt(_m); const L = o.distanceTo(_m); this.ra.scale.set(this.r * 0.94, this.r * 0.94, L);
  }
}

// El mochuelo blanco. va(x, y, z) lo manda a posarse; ojos: 1 abiertos, 0 cerrados
export class Mochuelo {
  constructor(J, x, y, z) { this.J = J; const b = this.b = new Buho(J.M.escena, 'blanco', 1.35); b.p.set(x, y, z); b.brillo = 1.6; this.g = 0; this.t = 0; this.tU = 3; this.de = this.a = null; this.ojos = 1; this.mira = null; }
  get p() { return this.b.p; } get posado() { return !this.a; }
  quita() { this.b.quita(); }
  va(x, y, z, vel = 6.5, arco = 1.2) { const p = this.b.p; this.de = { x: p.x, y: p.y, z: p.z }; this.a = { x, y, z }; this.L = hyp(x - p.x, y - p.y, z - p.z) || 0.1; this.vel = vel; this.arco = arco; this.u = 0; this.J.son.toca('hojas', { x: p.x, y: p.y, z: p.z, vol: 0.5, tono: 1.5 }); }
  ulula(vol = 0.8, tono = 1) { const p = this.b.p; this.J.son.toca('mochuelo', { x: p.x, y: p.y, z: p.z, vol, tono, ref: 9 }); this.tU = 5 + Math.random() * 4; this.canta = 0.5; }
  paso(dt) {
    const { J, b } = this, c = J.cam.position, p = b.p; this.t += dt; this.canta = Math.max(0, (this.canta || 0) - dt); let meta;
    if (this.a) { const { de, a } = this; this.u = Math.min(1, this.u + dt * this.vel / this.L); const u = this.u, e = u * u * (3 - 2 * u); meta = Math.atan2(a.x - de.x, a.z - de.z); p.set(mezcla(de.x, a.x, e), mezcla(de.y, a.y, e) + this.arco * Math.sin(Math.PI * e), mezcla(de.z, a.z, e)); b.vuela = u < 0.94; b.vigor = u < 0.3 ? 1 : 0.55; b.giro = acerca(b.giro, 0, 6, dt); b.cabeceo = acerca(b.cabeceo, 0, 6, dt); if (u >= 1) { this.a = null; b.vuela = false; } }
    else { const m = this.mira || c, r = Math.atan2(m.x - p.x, m.z - p.z); meta = r; b.giro = acerca(b.giro, limita(difAng(this.g, r), -2.4, 2.4), 6, dt); b.cabeceo = acerca(b.cabeceo, limita(Math.atan2(p.y + 0.5 - (m.y ?? c.y), hyp(m.x - p.x, m.z - p.z)), -0.7, 0.7) * 0.8, 5, dt); b.ladeo = 0.16 * Math.sin(this.t * 0.7) * suave(0.3, 0.8, Math.sin(this.t * 0.31)); }
    this.g = acercaAng(this.g, meta, this.a ? 7 : 1.6, dt); b.raiz.rotation.y = this.g; b.parpado = acerca(b.parpado, 1 - this.ojos, 14, dt); b.paso(dt); void az;
  }
}
