// Lo que queda de la nave: la quilla con el arranque de sus costillas, cuatro tablas que aún aguantan clavadas y el mástil atravesado.
import * as THREE from '../../vendor/three.min.js';
import { azar } from '../nucleo/mates.js';
import { XM } from './telepilo.js';

const OSC = [0.46, 0.39, 0.34], MAD = [0.70, 0.60, 0.50], PALO = [0.80, 0.70, 0.58];
export const PISO_B = 0.34, NUDOS_B = [[-1.55, -0.02], [0.15, 0.03], [1.75, 0.08]]; // dónde se ata: z, x
export class Balsa {
  constructor(M) {
    const R = azar(431), pad = M.sitios.mar.g, y0 = PISO_B; this.g = new THREE.Group(); this.g.position.set(XM, 0, 0); this.g.rotation.order = 'YXZ'; pad.add(this.g);
    this.casco = M.pieza(0, 0, 0, (C) => {
      C.cuerda('madera', [[0, y0 + 0.62, -4.3], [0, y0 - 0.02, -3.5], [0, y0 - 0.18, -2.4], [0, y0 - 0.20, 0], [0, y0 - 0.18, 2.5], [0, y0 - 0.06, 3.5], [0.02, y0 + 0.42, 4.25]], 0.135, { tinte: OSC, tramos: 40, lados: 10, r2: 0.105 });
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -2.9 + i * 0.72, l = R.entre(0.28, 0.72), h = R.entre(0.10, 0.32); C.cuerda('madera', [[0, y0 - 0.20, z], [s * l * 0.6, y0 - 0.16, z + 0.02], [s * (l + 0.18), y0 - 0.04 + h * 0.5, z + R.entre(-0.05, 0.05)]], 0.052, { tinte: OSC, tramos: 8, lados: 7, r2: 0.022 }); } // costillas partidas
      for (const [x, l, d] of [[-0.66, 4.3, -0.15], [-0.40, 5.0, 0.12], [-0.13, 5.3, -0.05], [0.14, 5.2, 0.10], [0.41, 4.7, -0.10], [0.67, 4.0, 0.2]]) C.caja('madera', x, y0 - 0.055, d, 0.245, 0.055, l, { veta: 2, r: 0.012, giro: R.entre(-0.012, 0.012), tinte: MAD.map((c) => c * R.entre(0.8, 1.12)), col: false, sub: 1, base: true });
      for (const [x, z] of [[-0.40, 2.62], [0.14, -2.52], [0.41, 2.25], [-0.13, -2.7]]) for (let k = 0; k < 3; k++) C.viga('madera', [x - 0.07 + k * 0.07, y0 - 0.03, z], [x - 0.07 + k * 0.07 + R.entre(-0.02, 0.02), y0 - 0.03 + R.entre(-0.02, 0.03), z + Math.sign(z) * R.entre(0.08, 0.24)], 0.024, { r2: 0.003, tinte: [0.95, 0.82, 0.62], lados: 6 }); // astillas
      for (const z of [-1.7, 0, 1.8]) for (const x of [-0.66, -0.40, -0.13, 0.14, 0.41, 0.67]) C.torno('bronce', x, y0 - 0.002, z, [[0, 0.007], [0.013, 0.005], [0.016, 0]], { lados: 8 });
    }, 0, this.g);
    this.palo = M.pieza(0, 0, 0, (C) => { C.viga('madera', [0.05, 0, -3.9], [0, 0, 3.6], 0.150, { r2: 0.105, tinte: PALO, lados: 14 }); for (const z of [-3.2, -2.9]) C.torno('soga', 0.045, 0, z, [[0.150, -0.05], [0.178, -0.02], [0.178, 0.03], [0.150, 0.06]], { lados: 14, matriz: new THREE.Matrix4().makeRotationX(Math.PI / 2) }); for (let k = 0; k < 7; k++) C.viga('madera', [Math.cos(k) * 0.07, Math.sin(k) * 0.07, 3.5], [Math.cos(k) * 0.09, Math.sin(k) * 0.09, 3.65 + 0.35 * R()], 0.034, { r2: 0.003, tinte: [0.98, 0.84, 0.62], lados: 6 }); }, 0, this.g);
    // las tres ataduras: cada una, cinco vueltas de correa y el nudo
    this.nudos = NUDOS_B.map(([z, x]) => { const g = M.pieza(0, 0, 0, (C) => { for (let i = 0; i < 5; i++) { const q = z - 0.13 + i * 0.065, P = []; for (let k = 0; k <= 21; k++) { const a = k / 20 * 6.2832, c = Math.cos(a), s = Math.sin(a); P.push([x + c * (0.185 + 0.10 * Math.max(0, -s)), y0 + 0.135 + s * (s > 0 ? 0.185 : 0.46), q + 0.02 * Math.sin(a + i)]); } C.cuerda('soga', P, 0.021, { tramos: 40, lados: 7, tinte: [0.52, 0.34, 0.22] }); } C.torno('soga', x + 0.10, y0 + 0.30, z, [[0, -0.05], [0.05, -0.03], [0.062, 0], [0.05, 0.03], [0, 0.05]], { lados: 12, tinte: [0.50, 0.32, 0.20] }); C.cuerda('soga', [[x + 0.10, y0 + 0.31, z], [x + 0.24, y0 + 0.24, z + 0.08], [x + 0.33, y0 + 0.02, z + 0.13]], 0.016, { tramos: 10, lados: 6, tinte: [0.52, 0.34, 0.22] }); }, 0, this.g); g.visible = false; return g; });
    this.suelto(3); this.t = 0;
  }
  // Cuántas ataduras hay: el mástil se arrima a la quilla con cada una
  suelto(n) { this.n = n; this.nudos.forEach((g, i) => { g.visible = i < n; }); }
  paso(dt) { this.t += dt; const n = this.n, f = 1 - n / 3, m = Math.sin(this.t * 1.9), P = this.palo; this.ab = (this.ab ?? f) + (f - (this.ab ?? f)) * (1 - Math.exp(-dt * 4)); P.position.set(-0.02 + 0.10 * this.ab * m, PISO_B + 0.135 + this.ab * 0.05 * Math.sin(this.t * 2.7), 0.12 * this.ab * m); P.rotation.set(0.03 * this.ab * Math.sin(this.t * 2.3), 0.035 + this.ab * (0.16 + 0.08 * m), 0); }
  quita() { this.g.removeFromParent(); this.g.traverse((o) => o.geometry?.dispose()); }
}
