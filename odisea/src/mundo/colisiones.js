// Colisiones: cajas giradas en planta sobre una rejilla. Sirve para caminar, ver, disparar y hornear luz.
export class Colisiones {
  constructor(celda = 4) { this.c = celda; this.cajas = []; this.rej = new Map(); this.altura = () => 0; this.limite = null; this._m = 0; }
  // op: vista=false (no tapa la vista ni la luz), paso=false (se atraviesa), tipo
  caja(cx, cz, hx, hz, y0, y1, giro = 0, op = {}) {
    const b = { cx, cz, hx, hz, y0, y1, s: Math.sin(giro), k: Math.cos(giro), vista: op.vista !== false, paso: op.paso !== false, activa: true, m: 0, ...op };
    const ex = Math.abs(hx * b.k) + Math.abs(hz * b.s), ez = Math.abs(hx * b.s) + Math.abs(hz * b.k);
    b.ex = ex; b.ez = ez; this.cajas.push(b);
    for (let i = Math.floor((cx - ex - 0.6) / this.c); i <= Math.floor((cx + ex + 0.6) / this.c); i++) for (let j = Math.floor((cz - ez - 0.6) / this.c); j <= Math.floor((cz + ez + 0.6) / this.c); j++) { const q = i * 4096 + j; let l = this.rej.get(q); if (!l) this.rej.set(q, l = []); l.push(b); }
    return b;
  }
  // Cambia de sitio una caja (el ariete, una nave que se empuja): la saca de sus celdas y la apunta en las nuevas
  mueve(b, cx, cz) {
    const pasa = (f) => { for (let i = Math.floor((b.cx - b.ex - 0.6) / this.c); i <= Math.floor((b.cx + b.ex + 0.6) / this.c); i++) for (let j = Math.floor((b.cz - b.ez - 0.6) / this.c); j <= Math.floor((b.cz + b.ez + 0.6) / this.c); j++) f(i * 4096 + j); };
    pasa((q) => { const l = this.rej.get(q), k = l ? l.indexOf(b) : -1; if (k >= 0) l.splice(k, 1); }); b.cx = cx; b.cz = cz; pasa((q) => { let l = this.rej.get(q); if (!l) this.rej.set(q, l = []); l.push(b); });
  }
  cerca(x, z) { return this.rej.get(Math.floor(x / this.c) * 4096 + Math.floor(z / this.c)) || VACIO; }
  // Altura del suelo bajo un cilindro
  suelo(x, z, y, r = 0.2, escalon = 0.46) {
    let h = this.altura(x, z), caja = null; if (h > y + escalon) h = Math.min(h, y + escalon);
    for (const b of this.cerca(x, z)) {
      if (!b.activa || !b.paso || b.y1 <= h || b.y1 > y + escalon) continue;
      const dx = x - b.cx, dz = z - b.cz, lx = Math.abs(dx * b.k - dz * b.s), lz = Math.abs(dx * b.s + dz * b.k);
      if (lx < b.hx + r * 0.55 && lz < b.hz + r * 0.55) { h = b.y1; caja = b; }
    }
    this.pisada = caja; return h;
  }
  techo(x, z, y, r = 0.2) { // primera cara inferior por encima de y
    let h = Infinity;
    for (const b of this.cerca(x, z)) { if (!b.activa || !b.paso || b.y0 < y || b.y0 >= h) continue; const dx = x - b.cx, dz = z - b.cz; if (Math.abs(dx * b.k - dz * b.s) < b.hx + r * 0.6 && Math.abs(dx * b.s + dz * b.k) < b.hz + r * 0.6) h = b.y0; }
    return h;
  }
  // Empuja fuera de las paredes; p es {x,y,z} (pies). Devuelve la caja tocada.
  empuja(p, r, alto, escalon = 0.46) {
    let toca = null;
    for (let it = 0; it < 3; it++) {
      let mov = false;
      for (const b of this.cerca(p.x, p.z)) {
        if (!b.activa || !b.paso || b.y1 <= p.y + escalon || b.y0 >= p.y + alto) continue;
        const dx = p.x - b.cx, dz = p.z - b.cz, lx = dx * b.k - dz * b.s, lz = dx * b.s + dz * b.k;
        const qx = Math.max(-b.hx, Math.min(b.hx, lx)), qz = Math.max(-b.hz, Math.min(b.hz, lz));
        let nx = lx - qx, nz = lz - qz, d = Math.hypot(nx, nz), f;
        if (d >= r) continue;
        if (d > 1e-5) { f = (r - d) / d; nx *= f; nz *= f; } else { const px = b.hx - Math.abs(lx), pz = b.hz - Math.abs(lz); if (px < pz) { nx = (px + r) * Math.sign(lx || 1); nz = 0; } else { nx = 0; nz = (pz + r) * Math.sign(lz || 1); } }
        p.x += nx * b.k + nz * b.s; p.z += -nx * b.s + nz * b.k; toca = b; mov = true;
      }
      if (!mov) break;
    }
    if (this.limite) this.limite(p, r); // riberas, barrancos y maleza cerrada: cada isla dice por dónde no se pasa
    return toca;
  }
  // ¿Hay algo sólido dentro de este cilindro?
  ocupado(x, z, r, y0, y1) {
    for (const b of this.cerca(x, z)) { if (!b.activa || !b.paso || b.y1 <= y0 || b.y0 >= y1) continue; const dx = x - b.cx, dz = z - b.cz, lx = Math.max(0, Math.abs(dx * b.k - dz * b.s) - b.hx), lz = Math.max(0, Math.abs(dx * b.s + dz * b.k) - b.hz); if (lx * lx + lz * lz < r * r) return b; }
    return null;
  }
  // Rayo contra las cajas (y el terreno si terreno=true). Devuelve distancia o Infinity.
  rayo(ox, oy, oz, dx, dy, dz, max, op) {
    let t = max, hit = null; this._m++; const c = this.c, m = this._m, soloVista = !op || op.vista !== false;
    let i = Math.floor(ox / c), j = Math.floor(oz / c); const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1;
    const tdx = Math.abs(c / (dx || 1e-9)), tdz = Math.abs(c / (dz || 1e-9));
    let tx = (dx > 0 ? (i + 1) * c - ox : ox - i * c) / Math.abs(dx || 1e-9), tz = (dz > 0 ? (j + 1) * c - oz : oz - j * c) / Math.abs(dz || 1e-9), ta = 0;
    for (let q = 0; q < 200 && ta <= t; q++) {
      const l = this.rej.get(i * 4096 + j);
      if (l) for (const b of l) {
        if (b.m === m) continue; b.m = m; if (!b.activa || (soloVista ? !b.vista : !b.paso)) continue;
        const rx = ox - b.cx, rz = oz - b.cz, lx = rx * b.k - rz * b.s, lz = rx * b.s + rz * b.k, vx = dx * b.k - dz * b.s, vz = dx * b.s + dz * b.k;
        let t0 = 0, t1 = t, e = -1;
        if (Math.abs(vx) < 1e-9) { if (Math.abs(lx) > b.hx) continue; } else { let a = (-b.hx - lx) / vx, d = (b.hx - lx) / vx; if (a > d) { const w = a; a = d; d = w; } if (a > t0) { t0 = a; e = 0; } if (d < t1) t1 = d; if (t0 > t1) continue; }
        if (Math.abs(vz) < 1e-9) { if (Math.abs(lz) > b.hz) continue; } else { let a = (-b.hz - lz) / vz, d = (b.hz - lz) / vz; if (a > d) { const w = a; a = d; d = w; } if (a > t0) { t0 = a; e = 1; } if (d < t1) t1 = d; if (t0 > t1) continue; }
        if (Math.abs(dy) < 1e-9) { if (oy < b.y0 || oy > b.y1) continue; } else { let a = (b.y0 - oy) / dy, d = (b.y1 - oy) / dy; if (a > d) { const w = a; a = d; d = w; } if (a > t0) { t0 = a; e = 2; } if (d < t1) t1 = d; if (t0 > t1) continue; }
        if (t0 > 0 && t0 < t) { t = t0; hit = b; this.eje = e; }
      }
      if (tx < tz) { ta = tx; tx += tdx; i += si; } else { ta = tz; tz += tdz; j += sj; }
    }
    this.golpe = hit; return hit ? t : Infinity;
  }
  // ¿Hay línea libre entre dos puntos?
  libre(ax, ay, az, bx, by, bz, margen = 0.05) { const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz); return l < 1e-3 || this.rayo(ax, ay, az, dx / l, dy / l, dz / l, l - margen) === Infinity; }
}
const VACIO = [];
