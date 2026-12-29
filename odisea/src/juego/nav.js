// Navegación de la guardia: rejilla de medio metro con altura por celda (calle, escalera, adarve y torre) y A*.
const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
export class Nav {
  constructor(col, x0 = -40, x1 = 40, z0 = -118, z1 = 2.4, e = 0.5, bases = null) { this.col = col; this.bases = bases; this.e = e; this.x0 = x0; this.z0 = z0; this.nx = Math.round((x1 - x0) / e); this.nz = Math.round((z1 - z0) / e); const n = this.nx * this.nz; this.h = new Float32Array(n); this.lib = new Uint8Array(n); this.g = new Float32Array(n); this.de = new Int32Array(n); this.marca = new Uint32Array(n); this.cerr = new Uint32Array(n); this.zona = new Int32Array(n); this.sucio = true; this.agua = null; this.vez = 0; this.kGra = bases ? n : Math.floor((-80 - z0) / e) * this.nx; } // por debajo de esta celda, las gradas de la ciudadela suben a lo largo de z
  construye() {
    const { col } = this; this.sucio = true;
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) {
      const x = this.x0 + (i + 0.5) * this.e, z = this.z0 + (j + 0.5) * this.e, k = j * this.nx + i; let base = 0, esc = 0.45;
      if (this.bases) { let no; [base, esc, no] = this.bases(x, z); if (no) { this.h[k] = base; this.lib[k] = 0; continue; } const h = col.suelo(x, z, base, 0.02, esc); this.h[k] = h; this.lib[k] = h < base - 0.6 || col.ocupado(x, z, 0.30, h + 0.42, h + 1.65) ? 0 : 1; continue; }
      if (x > 13.7 && x < 26 && z > -7.4 && z < -5.6) { base = 7.05; esc = 0.05; } else if (x > 10.4 && x < 33 && z > -5.6 && z < -0.9) { base = 7; esc = 0.3; } else if (x > 3.8 && x < 10.2 && z > -7.5 && z < 2.2) { base = 11; esc = 0.2; }
      else if (z < -80.1) { const gr = Math.abs(x) < 5.45 && z > -87.05; base = gr ? Math.max(0, Math.min(4.8, (-80.4 - z) / 0.4125 * 0.3)) : 4.9; esc = gr ? 0.4 : 0.3; }
      const h = col.suelo(x, z, base, 0.02, esc); this.h[k] = h; this.lib[k] = (base > 0 && h < 0.05) || col.ocupado(x, z, 0.30, h + 0.50, h + 1.65) ? 0 : 1;
    }
    this.islas(); return this;
  }
  // Celdas con agua: se pasan, pero cuesta más; con pasarela o puente cerca, se va por él
  moja(f) { const n = this.lib.length; this.agua = new Uint8Array(n); for (let k = 0; k < n; k++) { const y = f(...this.xz(k)); if (y !== null && this.h[k] < y - 0.12) this.agua[k] = 1; } }
  // Rehace un trozo cuando algo aparece o desaparece (una barricada, una puerta)
  // ref: isla a la que pertenece el entorno; con ella no hace falta volver a repartirlas (para lo que se mueve en campo abierto)
  repasa(x0, x1, z0, z1, ref = 0) { if (!ref) this.sucio = true; const I = (x) => Math.floor((x - this.x0) / this.e), K = (z) => Math.floor((z - this.z0) / this.e); for (let j = Math.max(0, K(z0)); j <= Math.min(this.nz - 1, K(z1)); j++) for (let i = Math.max(0, I(x0)); i <= Math.min(this.nx - 1, I(x1)); i++) { const k = j * this.nx + i, x = this.x0 + (i + 0.5) * this.e, z = this.z0 + (j + 0.5) * this.e, h = this.h[k]; this.lib[k] = (this.bases ? this.firme(x, z) : z < -82.8 && h < 4 && !(Math.abs(x) < 5.45 && z > -87.05)) || this.col.ocupado(x, z, 0.30, h + 0.50, h + 1.65) ? 0 : 1; if (ref && this.lib[k]) this.zona[k] = ref; } }
  // Roca que no se abre nunca: solo la señalan las islas que la tienen (la cuarta casilla de su base)
  firme(x, z) { const b = this.bases(x, z); return !!b[2] && !!b[3]; }
  // Un paso nuevo por el aire (el tronco sobre el barranco): esas celdas quedan a su altura
  tiende(x0, x1, z0, z1, y) { const I = (x) => Math.floor((x - this.x0) / this.e), K = (z) => Math.floor((z - this.z0) / this.e); for (let j = K(z0); j <= K(z1); j++) for (let i = I(x0); i <= I(x1); i++) { const k = j * this.nx + i; this.h[k] = y; this.lib[k] = 1; } this.sucio = true; }
  isla(x, z) { if (this.sucio) this.islas(); const k = this.cerca(x, z); return k < 0 ? 0 : this.zona[k]; }
  i(x, z) { const i = Math.floor((x - this.x0) / this.e), j = Math.floor((z - this.z0) / this.e); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  // Celda libre más cercana a un punto (y sirve para no confundir calle con adarve)
  cerca(x, z, y = null, r = 5) {
    const ci = Math.floor((x - this.x0) / this.e), cj = Math.floor((z - this.z0) / this.e); let m = -1, md = 1e9;
    for (let j = Math.max(0, cj - r); j <= Math.min(this.nz - 1, cj + r); j++) for (let i = Math.max(0, ci - r); i <= Math.min(this.nx - 1, ci + r); i++) { const k = j * this.nx + i; if (!this.lib[k] || (y !== null && Math.abs(this.h[k] - y) > 1.35)) continue; const d = (i - ci) ** 2 + (j - cj) ** 2; if (d < md) { md = d; m = k; } }
    return m;
  }
  // Reparte las celdas en islas comunicadas: así se sabe al momento que no se puede llegar a un tejado,
  // sin recorrer toda la ciudad para descubrirlo
  islas() {
    const { nx, nz, h, lib, zona } = this, pila = []; let n = 0; zona.fill(0); this.sucio = false;
    for (let s = 0; s < zona.length; s++) {
      if (!lib[s] || zona[s]) continue; zona[s] = ++n; pila.push(s);
      while (pila.length) { const k = pila.pop(), i = k % nx, j = (k - i) / nx; for (const [di, dj] of N8) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const q = b * nx + a; if (!lib[q] || zona[q] || Math.abs(h[q] - h[k]) > (dj ? (Math.min(q, k) < this.kGra ? 0.62 : 0.3) : 0.55)) continue; if (di && dj && (!lib[j * nx + a] || !lib[b * nx + i])) continue; zona[q] = n; pila.push(q); } }
    }
  }
  xz(k) { return [this.x0 + (k % this.nx + 0.5) * this.e, this.z0 + (Math.floor(k / this.nx) + 0.5) * this.e]; }
  // Las escaleras suben a lo largo de x: de lado (cambiando de fila) solo se admite un peldaño bajo
  recta(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.25); let ant = null, fila = 0, mo = 0; for (let s = 0; s <= n; s++) { const t = n ? s / n : 0, k = this.i(ax + (bx - ax) * t, az + (bz - az) * t); if (k < 0 || !this.lib[k]) return false; const f = Math.floor(k / this.nx); if (this.agua) { if (s === 0) mo = this.agua[k]; else if (this.agua[k] !== mo) return false; } if (ant !== null && Math.abs(this.h[k] - ant) > (f !== fila ? (k < this.kGra ? 0.62 : 0.3) : 0.55)) return false; ant = this.h[k]; fila = f; } return true; }
  // Devuelve [[x,z],...] o null si no se puede llegar
  ruta(ax, az, ay, bx, bz, by, tope = 20000) {
    const A = this.cerca(ax, az, ay), B = this.cerca(bx, bz, by); if (A < 0 || B < 0) return null; if (this.recta(ax, az, bx, bz)) return [[bx, bz]]; if (this.sucio) this.islas(); if (this.zona[A] !== this.zona[B]) return null;
    const { nx, nz, h, lib, g, de, marca, cerr } = this, v = ++this.vez, bi = B % nx, bj = Math.floor(B / nx), H = (k) => { const x = Math.abs(k % nx - bi), y = Math.abs(Math.floor(k / nx) - bj); return Math.max(x, y) + 0.414 * Math.min(x, y); };
    const mon = [A], fs = [H(A)]; g[A] = 0; de[A] = -1; marca[A] = v; let n = 0;
    const mete = (k, f) => { let i = mon.length; mon.push(k); fs.push(f); while (i) { const p = (i - 1) >> 1; if (fs[p] <= f) break; mon[i] = mon[p]; fs[i] = fs[p]; i = p; } mon[i] = k; fs[i] = f; };
    const saca = () => { const r = mon[0], k = mon.pop(), f = fs.pop(); if (mon.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= mon.length) break; if (c + 1 < mon.length && fs[c + 1] < fs[c]) c++; if (fs[c] >= f) break; mon[i] = mon[c]; fs[i] = fs[c]; i = c; } mon[i] = k; fs[i] = f; } return r; };
    while (mon.length && n++ < tope) {
      const k = saca(); if (k === B) { const r = []; let q = B; while (q >= 0) { r.push(this.xz(q)); q = de[q]; } r.reverse(); r[r.length - 1] = [bx, bz]; if (!lib[this.i(bx, bz)]) r[r.length - 1] = this.xz(B); const s = [r[0]]; let a = 0; while (a < r.length - 1) { let b = Math.min(r.length - 1, a + 40); while (b > a + 1 && !this.recta(...r[a], ...r[b])) b--; s.push(r[b]); a = b; } if (s.length > 1) s.shift(); return s; }
      if (cerr[k] === v) continue; cerr[k] = v; const i = k % nx, j = (k - i) / nx;
      for (const [di, dj, c] of N8) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const q = b * nx + a; if (!lib[q] || cerr[q] === v || Math.abs(h[q] - h[k]) > (dj ? (q < this.kGra ? 0.62 : 0.3) : 0.55)) continue; if (di && dj && (!lib[j * nx + a] || !lib[b * nx + i])) continue; const w = g[k] + (this.agua && this.agua[q] ? c * 2.1 : c); if (marca[q] === v && g[q] <= w) continue; marca[q] = v; g[q] = w; de[q] = k; mete(q, w + H(q)); }
    }
    return null;
  }
}
