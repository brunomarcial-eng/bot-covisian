// Cuerpos sueltos: cajones, ruedas, tablones y astillas con peso, giro y rozamiento de verdad.
// Cada uno es una nube de puntos de contacto; chocan con el suelo y con la cara de un muro que vuelca.
import * as THREE from '../../vendor/three.min.js';
const V = () => new THREE.Vector3(), _r = V(), _v = V(), _n = V(), _t = V(), _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _qi = new THREE.Quaternion();

export const esquinas = (x, y, z) => { const l = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) l.push(new THREE.Vector3(a * x, b * y, c * z)); return l; };
export const aro = (r, h, n = 12) => { const l = []; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = i / n * 6.2832; l.push(new THREE.Vector3(s * h, Math.cos(a) * r, Math.sin(a) * r)); } return l; }; // rueda con el eje en x

export class Cuerpo {
  // medio: [hx, hy, hz] para la inercia; puntos: contactos en su propio espacio
  constructor(g, medio, { m = 20, puntos = null, bote = 0.18, roce = 0.62 } = {}) {
    const [x, y, z] = medio; this.g = g; this.m = m; this.bote = bote; this.roce = roce; this.puntos = puntos || esquinas(x, y, z); this.iI = new THREE.Vector3(3 / (m * (y * y + z * z)), 3 / (m * (x * x + z * z)), 3 / (m * (x * x + y * y)));
    this.p = g.position; this.q = g.quaternion; this.v = V(); this.w = V(); this.p0 = g.position.clone(); this.q0 = g.quaternion.clone(); this.duerme = true; this.quieto = 0; this.golpe = 0;
  }
  vuelve() { this.p.copy(this.p0); this.q.copy(this.q0); this.v.set(0, 0, 0); this.w.set(0, 0, 0); this.duerme = true; this.quieto = 0; this.suelta = false; }
  lanza(vx, vy, vz, wx = 0, wy = 0, wz = 0) { this.v.set(vx, vy, vz); this.w.set(wx, wy, wz); this.duerme = false; this.quieto = 0; }
  // I⁻¹·x en el mundo
  inv(x, sal) { return sal.copy(x).applyQuaternion(_qi.copy(this.q).invert()).multiply(this.iI).applyQuaternion(this.q); }
  choca(r, n, hondo, vm) { // un punto de contacto: impulso normal con rebote y rozamiento de Coulomb
    _v.crossVectors(this.w, r).add(this.v); if (vm) _v.sub(vm); const vn = _v.dot(n);
    if (vn < 0) {
      this.inv(_a.crossVectors(r, n), _b); const kn = 1 / this.m + _c.crossVectors(_b, r).dot(n), j = -(1 + (vn < -0.7 ? this.bote : 0)) * vn / kn; this.golpe = Math.max(this.golpe, -vn); this.v.addScaledVector(n, j / this.m); this.w.addScaledVector(_b, j);
      _v.crossVectors(this.w, r).add(this.v); if (vm) _v.sub(vm); _t.copy(_v).addScaledVector(n, -_v.dot(n)); const vt = _t.length(); if (vt > 1e-4) { _t.multiplyScalar(-1 / vt); this.inv(_a.crossVectors(r, _t), _b); const kt = 1 / this.m + _c.crossVectors(_b, r).dot(_t), f = Math.min(vt / kt, this.roce * j); this.v.addScaledVector(_t, f / this.m); this.w.addScaledVector(_b, f); }
    }
    this.p.addScaledVector(n, Math.max(0, hondo - 0.002) * 0.35);
  }
}
// Un cuadro de simulación. muro: { x, z, ang, vel, ancho, alto, cara } gira por su canto de abajo hacia -z
export function mueveCuerpos(l, dt, suelo = () => 0, muro = null, alGolpear = null) {
  const h = 1 / 120, n = Math.max(1, Math.min(8, Math.round(dt / h))); let vivos = 0;
  for (const c of l) {
    if (c.duerme) continue; vivos++; c.golpe = 0;
    for (let i = 0; i < n; i++) {
      c.v.y -= 9.8 * h; c.v.multiplyScalar(0.9985); c.w.multiplyScalar(0.994);
      for (const q of c.puntos) {
        _r.copy(q).applyQuaternion(c.q); const x = c.p.x + _r.x, y = c.p.y + _r.y, z = c.p.z + _r.z, s = suelo(x, z);
        if (y < s) c.choca(_r, _n.set(0, 1, 0), s - y);
        if (muro) { const S = Math.sin(muro.ang), K = Math.cos(muro.ang), dy = y, dz = z - muro.z, ly = dy * K - dz * S, lz = dy * S + dz * K; if (Math.abs(x - muro.x) < muro.ancho && ly > 0 && ly < muro.alto && lz < muro.cara && lz > -0.25) c.choca(_r, _n.set(0, S, K), muro.cara - lz, _vm.set(0, muro.vel * dz, -muro.vel * dy)); }
      }
      c.p.addScaledVector(c.v, h); const w = c.w.length(); if (w > 1e-5) c.q.premultiply(_q.setFromAxisAngle(_a.copy(c.w).multiplyScalar(1 / w), w * h)).normalize();
    }
    if (c.golpe > 1.1 && alGolpear) alGolpear(c, c.golpe); if (c.v.lengthSq() < 0.012 && c.w.lengthSq() < 0.03) { c.quieto += dt; if (c.quieto > 0.45) c.duerme = true; } else c.quieto = 0;
  }
  return vivos;
}
const _vm = V();
