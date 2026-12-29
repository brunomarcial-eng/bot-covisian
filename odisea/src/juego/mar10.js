// Lo que comparten la travesía y la tormenta: el timón de la balsa entre las manos, el cielo que gira con el rumbo y la Osa Mayor.
import * as THREE from '../../vendor/three.min.js';
import { uGlobal } from '../personajes/modelo.js';
import { XM, CUBIERTA } from '../mundo/ogigia.js';
import { limita, acerca, suave } from '../nucleo/mates.js';
import { Figurante } from './figurante.js';
import { cuelga } from '../personajes/armas.js';
import { POSTURAS } from '../personajes/animacion.js';
import { pose } from '../personajes/esqueleto.js';

export const TIM = [-0.24, -1.92], POPA = -2.36; // dónde se planta quien gobierna; por dónde pasa el remo
const Y = new THREE.Vector3(0, 1, 0), _w = new THREE.Vector3(), PX = 0.28;
export class Timon10 {
  constructor(E) { this.E = E; this.J = E.J; this.M = E.M; this.tim = 0; const m = this.c = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 1, 12), new THREE.MeshStandardMaterial({ color: 0x7a4c2c, roughness: 0.85 })); m.castShadow = true; this.M.enAgua.g.add(m); this.remo = this.M.enAgua.P.timon; }
  quita() { this.c.removeFromParent(); this.c.geometry.dispose(); this.c.material.dispose(); this.remo.rotation.y = 0; this.remo.position.set(0, 0, 0); this.suelta(); }
  // A popa, con la caña entre las manos
  coge(cab = 0.06) { const ju = this.J.jug; ju.coloca(XM + TIM[0], CUBIERTA, TIM[1], 0, cab); ju.modo = 'guion'; ju.agachado = false; document.body.classList.add('bogando'); this.en = true; }
  suelta() { if (this.en) { document.body.classList.remove('bogando'); if (this.J.jug.modo === 'guion') this.J.jug.modo = 'pie'; } this.en = false; if (this.E.S.porte === this.P) this.E.S.porte = null; }
  // manos: si la lleva cogida; si no, la caña va sola
  paso(dt, manos = true) {
    const { J, E } = this, ju = J.jug; if (!this.en) return; ju.p.x = XM + TIM[0]; ju.p.y = CUBIERTA; ju.p.z = TIM[1]; ju.v.x = ju.v.y = ju.v.z = 0; ju.caida = CUBIERTA; ju.bob = 0; this.tim = acerca(this.tim, manos && !J.bloqueo ? limita(J.ent.mx || 0, -1, 1) : 0, 5, dt);
    const t = this.tim, a = -0.26 * t, s = Math.sin(a), c = Math.cos(a), r = this.remo; r.rotation.y = a; r.position.set(PX - (PX * c + POPA * s), 0, POPA - (-PX * s + POPA * c)); const A = [0.10 - PX, 0.95, -1.75 - POPA], T = [PX + A[0] * c + A[2] * s, CUBIERTA + A[1], POPA - A[0] * s + A[2] * c], B = [T[0] - 0.12 - 0.26 * t, CUBIERTA + 1.36, -1.12], m = this.c, q = _w.set(B[0] - T[0], B[1] - T[1], B[2] - T[2]), l = q.length(), D = [q.x / l, q.y / l, q.z / l];
    m.position.set((T[0] + B[0]) / 2, (T[1] + B[1]) / 2, (T[2] + B[2]) / 2); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, q.divideScalar(l)); const w = (k) => [XM + B[0] - D[0] * k, B[1] - D[1] * k, B[2] - D[2] * k], D2 = D.map((v) => -v); const va = manos && Math.cos(ju.g) > 0.1 && ju.vivo; if (va) this.P = E.S.porte = { f: { tipo: 'agarra', ocupa: true, max: 0.56, manos: () => [w(0.05), w(0.24)], eje: () => [D2, D2] }, p: 0, t: E.t, fin: 0 }; else if (E.S.porte === this.P) E.S.porte = null;
  }
}
// Todo lo que está lejos se mueve cuando la que gira es la balsa: e, cuánto se ha ido la proa hacia la derecha
export function giraCielo(M, e) { const c = M.cielo, d = c.dir; c.malla.rotation.y = e; if (!d) return; const s = Math.sin(e), k = Math.cos(e); M.oceano.u.uAstro.value.set(d.x * k + d.z * s, d.y, -d.x * s + d.z * k); }

// La Osa: siete estrellas, y entre ellas un hilo que se enciende cuando la balsa lleva el rumbo
const E7 = [[10.4, 5.6, 1.25], [10.9, 0.2, 1.05], [3.2, -1.5, 1.0], [1.7, 2.7, 0.75], [-3.9, 3.5, 1.2], [-8.2, 4.4, 1.1], [-13.4, 1.0, 1.2]], U7 = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]], D = 420;
export class OsaMayor {
  constructor(M, alto = 0.235) {
    this.M = M; const g = this.g = new THREE.Group(), k = 0.0148, P = [], U = [], C = [], I = [], pt = E7.map(([x, y]) => [-x * k * D, y * k * D]); const quad = (a, b, w, tipo) => { const n = P.length / 3, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l; for (const [s, t] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { P.push(a[0] + dx * t - uy * w * s, a[1] + dy * t + ux * w * s, 0); U.push(s, t); C.push(tipo); } I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); };
    for (const [i, j] of U7) quad(pt[i], pt[j], 0.55, 0); E7.forEach(([, , m], i) => { const [x, y] = pt[i], r = 8.5 * m; quad([x, y - r], [x, y + r], r, 1 + i * 0.1); }); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setAttribute('aT', new THREE.Float32BufferAttribute(C, 1)); q.setIndex(I); this.u = { uK: { value: 0 }, uV: { value: 1 }, uTiempo: uGlobal.uTiempo };
    const m = this.m = new THREE.Mesh(q, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute float aT; varying vec2 vU; varying float vT; void main(){ vU=uv; vT=aT; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 vU; varying float vT; uniform float uK,uV,uTiempo; void main(){ vec3 c; if(vT<.5){ float a=smoothstep(1.,.1,abs(vU.x))*smoothstep(0.,.10,vU.y)*smoothstep(1.,.90,vU.y); c=mix(vec3(.10,.14,.20),vec3(.95,.66,.26),uK)*a*(.35+.65*uK); } else { vec2 p=vec2(vU.x,vU.y*2.-1.); float r=length(p), tw=.86+.14*sin(uTiempo*(2.1+vT*3.)+vT*70.); float d=smoothstep(.20,.06,r)*3.2+exp(-r*7.5)*.55*smoothstep(1.,.5,r)+(smoothstep(.05,.0,abs(p.x))*smoothstep(.75,.0,abs(p.y))+smoothstep(.05,.0,abs(p.y))*smoothstep(.75,.0,abs(p.x)))*.30; c=mix(vec3(.80,.90,1.15),vec3(1.25,.98,.62),uK)*d*tw; } gl_FragColor=vec4(c*uV,1.); }` })); m.frustumCulled = false; m.renderOrder = -5; m.rotation.z = -0.22; m.position.set(0, Math.sin(alto) * D, Math.cos(alto) * D); m.rotation.order = 'YXZ'; m.rotation.x = alto; g.add(m); g.position.set(XM, 0, 0); M.sitios.mar.g.add(g);
  }
  // a: a cuánto queda de la proa, hacia la izquierda; ok: 0-1, lleva el rumbo; ve: 0 tapada, 1 a la vista
  pon(a, ok, ve, dt) { this.g.rotation.y = a; this.u.uK.value = acerca(this.u.uK.value, ok, 4, dt); this.u.uV.value = ve; this.m.visible = ve > 0.01; }
  quita() { this.g.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
}

// Poseidón (V, 282-296): no se le ve más que cuando relampaguea, metido en el mar hasta la cintura, con el tridente en alto
const BRAZO = { mi: [0.42, -0.06, 0.30], wi: [0.2, 0.75, 0.4], pi: [0.5, -0.85, 0], hr: [0.10, 0, 0] }, EN_ALTO = pose({ ...BRAZO, md: [-0.34, 0.26, 0.24], wd: [0.05, 1, 0.06], pd: [-0.8, -0.6, 0] }, POSTURAS.vitorea), ABAJO = pose({ ...BRAZO, md: [-0.30, -0.22, 0.30], wd: [0.04, 1, 0.24], pd: [-0.9, -0.3, -0.2], pr: [0.10, 0, 0] }, POSTURAS.vitorea), AL_PUNO = new THREE.Matrix4().makeRotationX(Math.PI / 2).scale(new THREE.Vector3(0.74, 0.62, 0.74)).multiply(new THREE.Matrix4().makeRotationY(1.5)).multiply(new THREE.Matrix4().makeTranslation(0, -0.42, 0)); // lo que se empuña va por el eje z
export class Dios {
  constructor(J, M, a = 0, R = 98) {
    this.J = J; this.M = M; const f = this.f = new Figurante(J, 'eolo', { x: 0, y: 0, z: 0, pose: EN_ALTO, papel: null, sombra: false, padre: M.sitios.mar.g }), E = this.E = 44; this.a = a; this.R = R; this.v = 0; f.per.raiz.scale.setScalar(E); this.asta = cuelga(f.per, 'vara', 1); f.ani.quieto = true; /* un dios no se rasca la cabeza */ this.mat = new THREE.MeshStandardMaterial({ color: 0x18262d, roughness: 0.5, emissive: 0x04090b, transparent: true, fog: false, side: THREE.DoubleSide }); f.per.raiz.traverse((o) => { if (o.isMesh) { o.material = this.mat; o.castShadow = o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = -3; } });
    const t = this.tri = new THREE.Group(), p = (r, h, x, y, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, h, 9), this.mat); m.position.set(x, y, 0); m.rotation.z = rz; m.renderOrder = -3; t.add(m); }; p(0.030, 2.5, 0, 0.1); p(0.024, 0.46, 0, 1.30, Math.PI / 2); for (const s of [-1, 0, 1]) { p(0.020, s ? 0.42 : 0.56, s * 0.22, s ? 1.50 : 1.56); const c = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 8), this.mat); c.position.set(s * 0.22, s ? 1.78 : 1.90, 0); t.add(c); } t.matrixAutoUpdate = false; this.asta.material = new THREE.MeshBasicMaterial({ visible: false }); /* la vara no se ve: solo dice dónde está el puño */ const h = this.pel = new THREE.Group(), bo = (x, y, z, a, b, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), this.mat); m.position.set(x, y, z); m.scale.set(a, b, c); m.renderOrder = -3; h.add(m); }; bo(0, 1.63, -0.03, 0.118, 0.140, 0.120); for (const s of [-1, 1]) { bo(s * 0.10, 1.54, -0.05, 0.055, 0.150, 0.06); bo(s * 0.15, 1.44, -0.06, 0.050, 0.100, 0.05); bo(s * 0.045, 1.44, 0.10, 0.052, 0.110, 0.05); } bo(0, 1.50, 0.10, 0.080, 0.090, 0.06); bo(0, 1.38, 0.12, 0.050, 0.120, 0.045); for (let i = -3; i <= 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.10 - 0.012 * Math.abs(i), 7), this.mat); c.position.set(i * 0.033, 1.79 - 0.006 * i * i, 0.05); c.renderOrder = -3; h.add(c); } h.scale.setScalar(E); M.sitios.mar.g.add(h); f.per.raiz.add(t); this.pon(0, 0);
  }
  // v: cuánto se le ve; baja: el tridente que cae
  pon(v, dt, baja = 0) {
    const { f, tri: t, a, R, E } = this, vi = v > 0.01; this.v = v; f.per.raiz.visible = t.visible = this.pel.visible = vi; if (!vi) return; const X = XM + Math.sin(a) * R, Z = Math.cos(a) * R; f.p.x = X; f.p.y = -E * 1.02; f.p.z = Z; f.g = a + Math.PI; f.coloca(); this.pel.position.set(X, -E * 1.02, Z); this.pel.rotation.y = f.g; this.mat.opacity = limita(v * 2.2); const ab = baja > 0.02; if (ab !== this.ab) { this.ab = ab; f.ani.postura(ab ? ABAJO : EN_ALTO); } t.matrix.multiplyMatrices(this.asta.matrix, AL_PUNO); t.matrixWorldNeedsUpdate = true; void dt;
  }
  quita() { this.f.quita(); this.tri.removeFromParent(); this.pel.removeFromParent(); this.tri.traverse((o) => o.geometry?.dispose()); this.mat.dispose(); }
}
// La pardela (V, 337 y 353): Ino, que sale del agua con un velo
export class Pardela {
  constructor(padre) { const g = this.g = new THREE.Group(), m = this.m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), hace = (f, nu, nv) => { const P = [], K = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z, c] = f(i / nu, j / nv); P.push(x, y, z); K.push(...c); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); q.setIndex(I); q.computeVertexNormals(); return new THREE.Mesh(q, m); }, W = [0.92, 0.94, 0.95], D = [0.20, 0.21, 0.23], r = (v) => 0.075 * Math.pow(Math.sin(Math.PI * Math.min(1, v * 0.93 + 0.05)), 0.8) + 0.012;
    g.add(hace((u, v) => { const a = u * 6.2832, z = 0.27 - v * 0.56, q = r(v) * (v < 0.22 ? 0.62 + 0.25 * v : 1), s = Math.sin(a); return [Math.cos(a) * q, s * q * 0.9 + 0.03 * suave(0.3, 0, v), z, s > 0.25 ? D : W]; }, 18, 22)); const pi = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.075, 8), new THREE.MeshStandardMaterial({ color: 0xc9983f, roughness: 0.5 })); pi.rotation.x = Math.PI / 2; pi.position.set(0, 0.03, 0.30); g.add(pi); this.al = [-1, 1].map((s) => { const a = new THREE.Group(), w = hace((u, v) => { const c = 0.17 * (1 - 0.72 * v * v), y = 0.022 * Math.sin(Math.PI * u) * (1 - v); return [s * v * 0.52, y, 0.09 - 0.10 * v * v - u * c, v > 0.86 ? [0.08, 0.08, 0.09] : u > 0.7 ? W : D]; }, 8, 14); a.add(w); a.position.set(s * 0.04, 0.03, 0); g.add(a); return a; }); g.scale.setScalar(1.5); padre.add(g); this.t = 0; this.vuela = true; }
  paso(dt) { this.t += dt; const b = this.vuela ? 0.12 + 0.55 * Math.sin(this.t * 9) * suave(-0.4, 0.4, Math.sin(this.t * 1.1)) : -1.25; this.al.forEach((a, i) => { a.rotation.z = acerca(a.rotation.z, (i ? 1 : -1) * b, 14, dt); a.rotation.y = acerca(a.rotation.y, this.vuela ? 0 : (i ? 1 : -1) * 1.1, 8, dt); }); }
  quita() { this.g.removeFromParent(); }
}
