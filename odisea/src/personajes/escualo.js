// Un perro de mar: tres metros de músculo. Una sola malla que ondula de la cabeza a la cola, y la quijada aparte, que se abre.
import * as THREE from '../../vendor/three.min.js';
import { suave, mezcla, limita } from '../nucleo/mates.js';

const LARGO = 2.9, RADIO = [[0, 0.012], [0.03, 0.075], [0.08, 0.135], [0.15, 0.185], [0.24, 0.232], [0.36, 0.262], [0.46, 0.255], [0.58, 0.215], [0.70, 0.150], [0.82, 0.088], [0.92, 0.050], [1, 0.040]];
const radio = (t) => { let i = 0; while (i < RADIO.length - 2 && t > RADIO[i + 1][0]) i++; const [a, r] = RADIO[i], [b, s] = RADIO[i + 1], p = RADIO[Math.max(0, i - 1)], n = RADIO[Math.min(RADIO.length - 1, i + 2)], u = (t - a) / (b - a), m0 = (s - p[1]) / (b - p[0]) * (b - a), m1 = (n[1] - r) / (n[0] - a) * (b - a), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * r + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * s + (u3 - u2) * m1; };
const zDe = (t) => LARGO * (0.44 - t), LOMO = [0.125, 0.165, 0.195], VIENTRE = [0.74, 0.76, 0.72], BOCA = [0.34, 0.055, 0.05], HUESO = [1.0, 0.97, 0.88];
// La boca: por debajo del morro, un hueco que se mete hacia arriba
const hueco = (t, a) => suave(0.052, 0.085, t) * suave(0.225, 0.185, t) * suave(-0.42, -0.62, Math.sin(a));
let GEO = null;
function hace() {
  const P = [], K = [], I = [], cose = (f, nu, nv, inv) => { const o = P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z, c] = f(i / nu, j / nv); P.push(x, y, z); K.push(...c); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + nu + 1; inv ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1); } };
  const cuero = (t, s, ruido) => { const k = suave(-0.34, 0.02, s + ruido), q = 0.88 + 0.12 * Math.sin(t * 90 + s * 7) * Math.sin(s * 31); return [0, 1, 2].map((i) => mezcla(VIENTRE[i], LOMO[i], k) * q); };
  cose((u, v) => { const t = Math.pow(v, 1.12), a = u * 6.2832 + Math.PI / 2, r = radio(t), s = Math.sin(a), c = Math.cos(a), h = hueco(t, a), x = c * r * mezcla(0.98, 0.80, suave(0.6, 1, t)), y = s * r * (s > 0 ? 1.02 : 0.90) + 0.045 * suave(0.16, 0, t) + 0.10 * h; const ag = [0.262, 0.280, 0.298, 0.316, 0.334].some((g) => Math.abs(t - g - 0.012 * (s + 0.1)) < 0.0032) && s < 0.42 && s > -0.55; let k = h > 0.35 ? BOCA.map((q) => q * mezcla(1.3, 0.45, h)) : cuero(t, s, 0.10 * Math.sin(t * 23)); if (ag) k = [0.05, 0.05, 0.06]; const o = Math.hypot((t - 0.108) * LARGO, y - 0.075 - 0.02) < 0.021 && Math.abs(c) > 0.5; if (o) k = [0.004, 0.004, 0.006]; return [x, y, zDe(t), k]; }, 40, 74);
  // aletas: láminas con canto, gruesas en el arranque
  const aleta = (f, g, n = 9, m = 8) => { for (const s of [1, -1]) cose((u, v) => { const [x, y, z, nx, ny, nz] = f(u, v), e = g * (1 - v * 0.8) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(limita(u), 0.6))), 0.7) * s, k = 0.85 + 0.3 * v; return [x + nx * e, y + ny * e, z + nz * e, LOMO.map((q) => q * k * (s < 0 && Math.abs(ny) > 0.5 ? 3.1 : 1))]; }, n, m, s < 0); };
  const vela = (y0, z0, l, al, cae, pun) => aleta((u, v) => [0, y0 + al * Math.sin(v * Math.PI / 2) * (1 - 0.10 * u), z0 - cae * Math.pow(v, 1.2) - u * l * mezcla(1, pun, Math.pow(v, 0.8)), 1, 0, 0], 0.034);
  vela(radio(0.40) * 0.86, zDe(0.335), 0.46, 0.43, 0.30, 0.16); vela(radio(0.76) * 0.8, zDe(0.755), 0.15, 0.10, 0.09, 0.25);
  aleta((u, v) => [0, 0.01 + 0.62 * v, zDe(0.965) - 0.52 * Math.pow(v, 1.1) - u * 0.27 * mezcla(1, 0.22, v), 1, 0, 0], 0.030, 9, 10); aleta((u, v) => [0, 0.01 - 0.34 * v, zDe(0.965) - 0.23 * Math.pow(v, 1.1) - u * 0.22 * mezcla(1, 0.20, v), 1, 0, 0], 0.026, 9, 8);
  for (const s of [-1, 1]) { aleta((u, v) => [s * (0.17 + 0.60 * v), -0.10 - 0.20 * v, zDe(0.335) - 0.34 * Math.pow(v, 1.2) - u * 0.34 * mezcla(1, 0.18, v), 0.3 * s, 0.95, 0], 0.028, 9, 9); aleta((u, v) => [s * (0.07 + 0.17 * v), -0.10 - 0.07 * v, zDe(0.70) - 0.10 * v - u * 0.17 * mezcla(1, 0.25, v), 0.3 * s, 0.95, 0], 0.014, 6, 5); }
  // dientes de arriba, en arco
  const diente = (PP, KK, II, x, y, z, a, al, inc) => { const o = PP.length / 3, w = 0.017; for (const [dx, dy, dz] of [[-w, 0, 0], [w, 0, 0], [0, 0, -0.012], [0, al, inc]]) { PP.push(x + dx * Math.cos(a) + dz * Math.sin(a), y + dy, z - dx * Math.sin(a) + dz * Math.cos(a)); KK.push(...HUESO); } II.push(o, o + 3, o + 1, o + 1, o + 3, o + 2, o + 2, o + 3, o, o, o + 1, o + 2); };
  for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 2.5, x = Math.sin(a) * 0.128, z = zDe(0.20) + Math.cos(a) * 0.315 - 0.02, t = 0.44 - z / LARGO; diente(P, K, I, x, -radio(t) * 0.62 + 0.02, z, a, -0.050, 0.004); }
  const arma = (p, k, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); g.setIndex(i); g.computeVertexNormals(); return g; }, cuerpo = arma(P, K, I);
  // la quijada, con el gozne en el origen y el morro hacia z+
  const p = [], k = [], q = [], put = (f, nu, nv, inv) => { const o = p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z, c] = f(i / nu, j / nv); p.push(x, y, z); k.push(...c); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * (nu + 1) + i, b = a + nu + 1; inv ? q.push(a, a + 1, b, a + 1, b + 1, b) : q.push(a, b, a + 1, a + 1, b, b + 1); } }, borde = (u) => { const a = (u - 0.5) * Math.PI; return [Math.sin(a) * 0.150, Math.cos(a) * 0.335]; };
  put((u, v) => { const [x, z] = borde(u), r = 1 - v; return [x * r, -0.085 * Math.sin(v * Math.PI / 2) - 0.006, z * r - 0.05 * v, VIENTRE.map((c) => c * (0.82 + 0.18 * r))]; }, 22, 8, true); put((u, v) => { const [x, z] = borde(u), r = 1 - v; return [x * r * 0.96, -0.040 * Math.sin(v * Math.PI / 2) + 0.004, z * r * 0.96 - 0.05 * v, BOCA.map((c) => c * mezcla(1.5, 0.5, v))]; }, 22, 8, false);
  for (let i = 0; i < 13; i++) { const u = 0.10 + 0.80 * i / 12, [x, z] = borde(u); diente(p, k, q, x * 0.93, 0, z * 0.95, (u - 0.5) * Math.PI, 0.046, -0.004); }
  return { cuerpo, quijada: arma(p, k, q) };
}
export class Escualo {
  constructor(padre, tam = 1) {
    GEO ||= hace(); this.u = { uOnda: { value: 0 }, uBrio: { value: 1 }, uCurva: { value: 0 } }; const u = this.u, mat = this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.30, metalness: 0.05, side: THREE.DoubleSide });
    mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = 'uniform float uOnda,uBrio,uCurva;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=vec3(position); { float k=smoothstep(.7,-1.6,position.z); transformed.x+=(sin(position.z*2.1+uOnda)*.26*uBrio+uCurva*(.62-position.z)*.42)*k*k+.02*uBrio*sin(uOnda+1.4); }'); }; mat.customProgramCacheKey = () => 'escualo';
    this.g = new THREE.Group(); this.g.rotation.order = 'YXZ'; const c = new THREE.Mesh(GEO.cuerpo, mat); c.castShadow = c.receiveShadow = true; c.frustumCulled = false; this.q = new THREE.Mesh(GEO.quijada, mat); this.q.castShadow = true; this.q.frustumCulled = false; this.q.position.set(0, -radio(0.21) * 0.62, zDe(0.215)); this.g.add(c, this.q); this.g.scale.setScalar(tam); this.tam = tam; padre.add(this.g); this.boca = this.bocaQ = 0; this.f = Math.random() * 9;
  }
  paso(dt, ritmo = 6) { this.f += dt * ritmo; this.u.uOnda.value = this.f; this.boca += (this.bocaQ - this.boca) * (1 - Math.exp(-dt * 16)); this.q.rotation.x = 0.10 + this.boca * 0.80; this.q.position.y = -radio(0.21) * 0.62 - 0.03 * this.boca; }
  punto(x, y, z, o = new THREE.Vector3()) { this.g.updateMatrixWorld(); return o.set(x, y, z).applyMatrix4(this.g.matrixWorld); }
  quita() { this.g.removeFromParent(); this.mat.dispose(); }
}
export const MORRO = zDe(0.02), COLA = zDe(1);
