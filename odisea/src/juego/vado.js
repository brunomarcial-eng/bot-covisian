// Andar por el agua: cuanto más hondo, más frena; cada paso chapotea y deja ondas. Sirve para Odiseo y para todos los demás.
import * as THREE from '../../vendor/three.min.js';
import { limita, suave } from '../nucleo/mates.js';
const N = 26;
export class Vado {
  constructor(J, escena) {
    this.J = J; this.g = new THREE.Group(); this.g.name = 'ondas'; this.o = []; this.i = 0; this.pies = new WeakMap(); const geo = new THREE.RingGeometry(0.90, 1, 48).rotateX(-Math.PI / 2);
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xcfe0c4, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.renderOrder = 2; m.visible = false; m.frustumCulled = false; this.g.add(m); this.o.push({ m, t: 9, d: 1, r: 1, a: 0 }); }
    escena.add(this.g);
  }
  // Metros de agua por encima de los pies; 0 en seco o en un canto sin agua que vadear
  hondo(p) { const f = this.J.M?.agua, y = f ? f(p.x, p.z) : null; return y === null || y === undefined ? 0 : Math.max(0, y - p.y); }
  // Lo que queda del paso: por el tobillo casi todo, por el muslo la mitad
  static freno(h) { return 1 - 0.5 * suave(0.08, 0.62, h); }
  onda(x, y, z, r, a = 0.3, d = 1.1) { const o = this.o[this.i = (this.i + 1) % N]; o.t = 0; o.d = d; o.r = r; o.a = a; o.m.position.set(x, y + 0.012, z); o.m.visible = true; }
  pisa(p, h, f = 1, propio = false) { // un paso: ondas, gotas y chapoteo
    const y = p.y + h, { J } = this, k = limita(h / 0.5, 0.25, 1); this.onda(p.x, y, p.z, 0.55 + 0.75 * f * k, 0.22 + 0.16 * f, 0.9 + 0.5 * k); if (f > 0.7) this.onda(p.x, y, p.z, 0.35 + 0.4 * f, 0.30, 0.7); J.fx.gotas(p.x, y, p.z, Math.round(3 + 7 * f * k), 0.6 + 0.8 * f);
    J.son.toca('chapoteo', propio ? { vol: 0.10 + 0.20 * f * k, tono: 1.55 - 0.45 * k + 0.12 * Math.random() } : { x: p.x, y, z: p.z, vol: 0.22 + 0.2 * f * k, tono: 1.45 - 0.35 * k, ref: 2 });
  }
  // Los demás: avisa con lo que han andado y devuelve cuánto les frena
  anda(q, v, dt) {
    if (!this.J.M.agua) return 1; const h = this.hondo(q.p); if (h < 0.06) return 1; const e = this.pies.get(q) || { a: 0 }; e.a += Math.min(v, 3) * Vado.freno(h) * dt; if (e.a > 0.72) { e.a = 0; const c = this.J.cam.position; if (Math.hypot(c.x - q.p.x, c.z - q.p.z) < 24) this.pisa(q.p, h, v > 2.4 ? 0.8 : 0.45); } this.pies.set(q, e); return Vado.freno(h);
  }
  paso(dt) { for (const o of this.o) { if (!o.m.visible) continue; o.t += dt; const u = o.t / o.d; if (u >= 1) { o.m.visible = false; continue; } o.m.scale.setScalar(o.r * (0.18 + 0.82 * Math.sqrt(u))); o.m.material.opacity = o.a * (1 - u) * Math.min(1, u * 8); } }
}
