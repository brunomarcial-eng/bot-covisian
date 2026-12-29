// Un árbol que se tala a hachazos y cae hacia donde mira quien lo corta. Lo que pille debajo, lo aplasta.
import * as THREE from '../../vendor/three.min.js';
import { uGlobal } from '../personajes/modelo.js';
import { mezcla, suave, limita, acerca, difAng } from '../nucleo/mates.js';

const hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k, NL = 16, NA = 4, _q = new THREE.Quaternion(), _w = new THREE.Quaternion(), _a = new THREE.Vector3();
const FRANJA = { v: `varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); gl_Position.z-=.0008*gl_Position.w; }`,
  f: `varying vec2 vU; uniform vec3 uCol; uniform float uK,uTiempo; void main(){ float x=abs(vU.x-.5)*2.; float bo=smoothstep(.80,.92,x)*smoothstep(1.,.95,x), fl=smoothstep(.42,.5,abs(fract(vU.y*7.-uTiempo*.9-x*.22)-.5)); float a=(bo*.9+(.10+.34*fl)*step(x,.95))*smoothstep(0.,.10,vU.y)*smoothstep(1.,.93,vU.y); gl_FragColor=vec4(uCol*a*uK,1.); }` };
// a: M.talables[i]; op: { golpes, an: medio ancho de lo que aplasta, rumbo, holgura: hacia dónde tiene que caer y cuánto se perdona }
export class Arbol10 {
  constructor(E, a, op = {}) {
    this.E = E; this.J = E.J; this.a = a; this.op = op; this.golpes = op.golpes || 4; this.n = 0; this.an = op.an || 1.5; this.modo = 'pie'; this.t = 0; this.tem = 9; this.dir = 0; this.kF = 0; this.L = a.h * 0.96; const { M } = E;
    const g = new THREE.BufferGeometry(), N = (NL + 1) * (NA + 1), uv = new Float32Array(N * 2), ix = []; for (let j = 0; j <= NL; j++) for (let i = 0; i <= NA; i++) { const n = j * (NA + 1) + i; uv[n * 2] = i / NA; uv[n * 2 + 1] = j / NL; if (j < NL && i < NA) ix.push(n, n + NA + 1, n + 1, n + 1, n + NA + 1, n + NA + 2); } this.P = new Float32Array(N * 3); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); this.u = { uCol: { value: new THREE.Color(1, 0.86, 0.55) }, uK: { value: 0 }, uTiempo: uGlobal.uTiempo };
    this.fr = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: FRANJA.v, fragmentShader: FRANJA.f })); this.fr.frustumCulled = false; this.fr.renderOrder = 8; this.fr.visible = false; M.escena.add(this.fr);
    // la muesca: madera clara a la vista, más honda con cada hachazo
    this.mu = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: new THREE.Color(0.62, 0.40, 0.20), roughness: 0.85 })); this.mu.visible = false; M.escena.add(this.mu);
  }
  quita() { for (const m of [this.fr, this.mu]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } }
  get enPie() { return this.modo === 'pie'; }
  get listo() { return this.enPie && this.n >= this.golpes - 1; }
  dist(p) { return hyp(p.x - this.a.x, p.z - this.a.z); }
  // A falta de un golpe perdona más: con enemigos encima, el hacha se va hacia ellos
  alLado(ju) { const d = this.dist(ju.p), l = this.listo; return this.enPie && d < (l ? 3.2 : 2.9) && Math.abs(difAng(ju.g, Math.atan2(this.a.x - ju.p.x, this.a.z - ju.p.z))) < (l ? 1.75 : 1.0); }
  bien() { return this.op.rumbo === undefined || Math.abs(difAng(this.dir, this.op.rumbo)) < (this.op.holgura || 0.6); }
  // ¿Quién está donde va a caer?
  debajo(o, mas = 0) { const dx = o.x - this.a.x, dz = o.z - this.a.z, s = Math.sin(this.dir), c = Math.cos(this.dir), l = dx * s + dz * c, w = dx * c - dz * s; return l > 0.5 && l < this.L + 0.4 && Math.abs(w) < this.an + mas; }
  // Un hachazo. Devuelve si ha dado en el tronco
  golpe(ju, d) {
    if (!this.alLado(ju)) return false; const { J, a } = this, y = a.y + a.pie, s = Math.sin(ju.g), c = Math.cos(ju.g); this.dir = ju.g; const px = a.x - s * a.r, pz = a.z - c * a.r; J.son.toca('hachazo', { x: px, y, z: pz, vol: 1.2, tono: 0.72 + Math.random() * 0.1 }); for (let i = 0; i < 18; i++) J.fx.una(px, y + az(0.12), pz, -s * 1.8 + az(3), 0.8 + Math.random() * 2, -c * 1.8 + az(3), 0.9, 0.014 + Math.random() * 0.026, 0.78, 0.58, 0.32, 1, 9); this.hojas(6);
    if (this.listo && !this.bien()) { this.tem = 0; this.E.torcido?.(this); return true; } this.n = Math.min(this.golpes, this.n + (d.brutal || d.pesado ? 2 : 1)); if (this.n >= this.golpes && !this.bien()) this.n = this.golpes - 1; if (this.n >= this.golpes && this.op.espera?.(this)) { this.n = this.golpes - 1; this.E.aguanta?.(this); } this.tem = 0; const k = this.n / this.golpes; this.mu.visible = true; this.mu.scale.set(a.r * 0.86, 0.045 + 0.11 * k, a.r * 0.86); this.mu.position.set(a.x - s * a.r * mezcla(0.42, 0.22, k), y + 0.01, a.z - c * a.r * mezcla(0.42, 0.22, k)); this.E.alTajo?.(this); if (this.n >= this.golpes) this.cae(); return true;
  }
  hojas(n) { const { J, a } = this; for (let i = 0; i < n; i++) J.fx.una(a.x + az(3), a.y + a.h * (0.5 + 0.4 * Math.random()), a.z + az(3), az(0.8), -0.3, az(0.8), 3, 0.03 + Math.random() * 0.03, 0.16, 0.24, 0.06, 1, 0.5); }
  cae(dir = this.dir) { if (!this.enPie) return; const { J, a } = this; this.dir = dir; this.modo = 'cae'; this.t = 0; this.an0 = 0.02; this.w = 0.12; a.c.activa = false; this.mu.visible = false; const s = Math.sin(dir), c = Math.cos(dir), y0 = a.y + a.pie, fx = a.x + s * this.L, fz = a.z + c * this.L; this.tope = Math.PI / 2 + Math.atan2(y0 - 0.4 - this.E.M.altura(fx, fz), this.L); J.son.toca('arbol', { x: a.x + s * 3, y: y0, z: a.z + c * 3, vol: 1.2, ref: 9, tono: this.op.tono || 1.55 }); this.E.alCaerArbol?.(this); }
  paso(dt) {
    const { J, a } = this, ju = J.jug, g = a.g; this.t += dt; this.tem += dt; if (this.modo === 'pie') { const lado = this.alLado(ju); if (lado) this.dir = ju.g; const k = 0.045 * Math.sin(this.tem * 34) * Math.exp(-this.tem * 5), i = 0.03 * this.n / this.golpes; this.gira(k + i); this.kF = acerca(this.kF, lado && (this.op.siempre || this.n > 0 || this.dist(ju.p) < 2.6) ? 1 : 0, 7, dt); this.franja(); return; }
    this.kF = acerca(this.kF, 0, 6, dt); this.u.uK.value = this.kF * 0.4; this.fr.visible = this.kF > 0.02; if (this.modo !== 'cae') return; this.w += (2.2 * Math.sin(this.an0) + 0.30) * (this.op.prisa || 2.1) * dt; this.an0 += this.w * dt; const T = this.tope, u = limita(this.an0 / T); if (Math.random() < dt * 40) this.hojas(2);
    if (this.an0 >= T) { this.an0 = T; this.modo = 'suelo'; this.gira(T); this.baja(1); this.choca(); return; } this.gira(this.an0); this.baja(suave(0.7, 1, u));
  }
  gira(an) { const g = this.a.g; _a.set(Math.cos(this.dir), 0, -Math.sin(this.dir)); g.quaternion.setFromAxisAngle(_a, an); void _q; void _w; }
  baja(k) { const { a } = this, s = Math.sin(this.dir), c = Math.cos(this.dir); a.g.position.set(a.x + s * 0.55 * k, mezcla(a.y + a.pie, a.y + a.r + 0.06, k), a.z + c * 0.55 * k); }
  choca() {
    this.J.cuenta.troncos10 = (this.J.cuenta.troncos10 || 0) + 1;
    const { J, a, E } = this, s = Math.sin(this.dir), c = Math.cos(this.dir), ju = J.jug; const pil = []; for (const o of [...J.guardias]) if (o.vivo && o.aplasta && this.debajo(o.p)) pil.push(o); for (const o of pil) if (o.aplasta(s, c)) { /* cuenta quien lo tira */ } J.cuenta.aplasta10 = (J.cuenta.aplasta10 || 0) + pil.length; const d = Math.max(1, hyp(ju.p.x - a.x - s * this.L / 2, ju.p.z - a.z - c * this.L / 2)); ju.tiembla(limita(1.2 / d, 0, 0.20)); for (let i = 0; i < 9; i++) { const l = this.L * (i + 0.5) / 9, x = a.x + s * l, z = a.z + c * l; J.fx.polvo(x, E.M.altura(x, z) + 0.1, z, 10, 2.0); } this.hojas(0); for (let i = 0; i < 40; i++) { const l = this.L * (0.4 + 0.6 * Math.random()), x = a.x + s * l + az(2.4), z = a.z + c * l + az(2.4); J.fx.una(x, E.M.altura(x, z) + 0.4, z, az(4), 1 + Math.random() * 2.4, az(4), 1.6, 0.03 + Math.random() * 0.03, 0.18, 0.27, 0.07, 1, 4); }
    J.son.toca('derrumbe', { x: a.x + s * this.L * 0.5, y: a.y, z: a.z + c * this.L * 0.5, vol: 0.9, tono: 0.9 }); if (pil.length) { J.frena(0.16); J.gloria(20 * pil.length, pil.length > 1 ? `${pil.length} de un árbol` : 'De un árbol'); } E.alSuelo?.(this, pil.length);
  }
  franja() {
    this.fr.visible = this.kF > 0.02; if (!this.fr.visible) return; const { a, P, J } = this, s = Math.sin(this.dir), c = Math.cos(this.dir), M = this.E.M; const n = J.guardias.filter((g) => g.vivo && g.aplasta && this.debajo(g.p)).length, mal = !this.bien(); if (mal) this.u.uCol.value.setRGB(0.55, 0.60, 0.70); else if (n) this.u.uCol.value.setRGB(1, 0.30, 0.10); else this.u.uCol.value.setRGB(1, 0.80, 0.42); this.u.uK.value = this.kF * (this.listo ? 0.62 : 0.34); let k = 0; for (let j = 0; j <= NL; j++) { const l = 0.6 + (this.L - 0.2) * j / NL; for (let i = 0; i <= NA; i++) { const w = (i / NA - 0.5) * 2 * this.an, x = a.x + s * l + c * w, z = a.z + c * l - s * w; P[k++] = x; P[k++] = M.altura(x, z) + 0.08; P[k++] = z; } } this.fr.geometry.attributes.position.needsUpdate = true;
  }
}
