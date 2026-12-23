// Lo que comparten todos los que andan por el mundo y pelean, hombres o bestias: pisar, buscar camino, apartarse y ver a su blanco.
import { acerca, acercaAng } from '../nucleo/mates.js';
export class Andante {
  sueloEn(x, z, y) { return this.J.col.suelo(x, z, y, 0.1, 0.5); }
  get vivo() { return this.estado !== 'muerto' && !this.quitado; }
  get v() { const v = this._v || (this._v = { x: 0, z: 0 }); v.x = this.vx; v.z = this.vz; return v; }
  // En batalla ya no hay sigilo: basta con tener línea de visión con su blanco
  veBlanco() {
    const b = this.bl, { J } = this; if (!b || !b.vivo) return 0; if (this.tVe > 0) return this.visto || 0; this.tVe = 0.12 + Math.random() * 0.08; const y = this.ojos(), dx = b.p.x - this.p.x, dz = b.p.z - this.p.z; if (dx * dx + dz * dz > 1700) return 0;
    return J.col.libre(this.p.x, y, this.p.z, b.p.x, b.ojos() + 0.03, b.p.z) || J.col.libre(this.p.x, y, this.p.z, b.p.x, b.p.y + 0.9, b.p.z) ? 1 : 0;
  }
  anda(x, z, vel, dt, parar = 0.35, y = null) { // true si ha llegado
    const d = Math.hypot(x - this.p.x, z - this.p.z); if (d < parar) { this.vx = acerca(this.vx, 0, 9, dt); this.vz = acerca(this.vz, 0, 9, dt); return true; } this.tRuta -= dt; if (!this.ruta || this.tRuta <= 0) { if (this.J.cupoRuta > 0 || !this.ruta) { this.J.cupoRuta--; this.ruta = this.J.nav.ruta(this.p.x, this.p.z, this.p.y, x, z, y); this.ir = 0; this.tRuta = 0.7 + Math.random() * 0.4; this.sinRuta = !this.ruta; } }
    if (!this.ruta && this.J.batalla && this.porTejado(x, z, vel, dt, y)) return false;
    if (!this.ruta) { this.vx = acerca(this.vx, 0, 8, dt); this.vz = acerca(this.vz, 0, 8, dt); return false; } let q = this.ruta[Math.min(this.ir, this.ruta.length - 1)]; if (this.ir < this.ruta.length - 1 && Math.hypot(q[0] - this.p.x, q[1] - this.p.z) < 0.35) { this.ir++; q = this.ruta[this.ir]; } const dx = q[0] - this.p.x, dz = q[1] - this.p.z, l = Math.hypot(dx, dz) || 1; const f = 1 - Math.exp(-7 * dt); this.vx += (dx / l * vel - this.vx) * f; this.vz += (dz / l * vel - this.vz) * f; if (!this.miraA) this.g = acercaAng(this.g, Math.atan2(dx, dz), 6.5, dt); return this.ir >= this.ruta.length - 1 && l < parar;
  }
  // En los tejados no hay rejilla: va recto, sin acercarse al borde
  porTejado(x, z, vel, dt, y) { const p = this.p; if (y !== null && Math.abs(y - p.y) > 0.9) return false; const d = Math.hypot(x - p.x, z - p.z) || 1, dx = (x - p.x) / d, dz = (z - p.z) / d; if (Math.abs(this.sueloEn(p.x + dx * 0.55, p.z + dz * 0.55, p.y) - p.y) > 0.5) return false; const f = 1 - Math.exp(-7 * dt); this.vx += (dx * vel - this.vx) * f; this.vz += (dz * vel - this.vz) * f; if (!this.miraA) this.g = acercaAng(this.g, Math.atan2(dx, dz), 6.5, dt); return true; }
  frena(dt, k = 10) { this.vx = acerca(this.vx, 0, k, dt); this.vz = acerca(this.vz, 0, k, dt); }
  separa(l, dt) { const p = this.p; for (const o of l) if (o !== this && o.estado !== 'muerto' && Math.abs(o.p.y - p.y) < 1) { const dx = p.x - o.p.x, dz = p.z - o.p.z, d = Math.hypot(dx, dz), D = o.bando === this.bando ? 0.8 : 0.95; if (d < D && d > 0.01) { this.vx += dx / d * (D - d) * 56 * dt; this.vz += dz / d * (D - d) * 56 * dt; } } }
}
