// Horno de luz: oclusión ambiental y luz de fuego por vértice, con sombras trazadas por rayos.
// Guarda qué aporta cada antorcha a cada vértice, para poder apagarlas o encenderlas en plena partida.
import * as THREE from '../../vendor/three.min.js';

const DIRS = (() => { const l = []; for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, a = i * 2.39996, y = Math.sqrt(1 - t * 0.92), r = Math.sqrt(1 - y * y); l.push([r * Math.cos(a), y, r * Math.sin(a)]); } return l; })();

export class Horno {
  constructor(col) { this.col = col; this.mallas = []; this.luces = []; this.bajo = (x, y, z) => y < 4 && z < 2; } // bajo: dónde un rayo hacia el suelo da en tierra
  // luz: {x,y,z, r,g,b, fuerza, radio, on}
  luz(l) { l.on = l.on !== false; l.id = this.luces.length; l.aporta = []; this.luces.push(l); return l; }

  async hornea(mallas, { rayos = 14, avisa } = {}) {
    this.mallas = mallas; const col = this.col; let hechos = 0, total = mallas.reduce((a, m) => a + m.geometry.attributes.position.count, 0), t0 = performance.now();
    this.tiempos = {}; for (const m of mallas) { const tm = performance.now(); this.tiempos[m.name + mallas.indexOf(m)] = [tm, m.geometry.attributes.position.count];
      m.userData.antes?.(); m.updateWorldMatrix(true, false); const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, n = P.count, M = m.matrixWorld.elements;
      const ao = m.userData.ao = new Uint8Array(n), acu = m.userData.acu = new Float32Array(n * 6), cache = new Map(); // rgb + dirección
      for (let i = 0; i < n; i++) {
        const lx = P.getX(i), ly = P.getY(i), lz = P.getZ(i), a = N.getX(i), b = N.getY(i), c = N.getZ(i);
        const x = M[0] * lx + M[4] * ly + M[8] * lz + M[12], y = M[1] * lx + M[5] * ly + M[9] * lz + M[13], z = M[2] * lx + M[6] * ly + M[10] * lz + M[14];
        const nx = M[0] * a + M[4] * b + M[8] * c, ny = M[1] * a + M[5] * b + M[9] * c, nz = M[2] * a + M[6] * b + M[10] * c;
        const ox = x + nx * 0.09, oy = y + ny * 0.09 + 0.02, oz = z + nz * 0.09;
        const clave = Math.round(x * 20) + ',' + Math.round(y * 20) + ',' + Math.round(z * 20) + ',' + Math.round(nx * 3) + Math.round(ny * 3) + Math.round(nz * 3), ya = cache.get(clave);
        if (ya !== undefined) ao[i] = ao[ya];
        else {
          cache.set(clave, i);
          // base alrededor de la normal
          let tx = ny, ty = -nx, tz = 0; if (Math.abs(nz) > 0.8) { tx = nz; ty = 0; tz = -nx; } let l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
          let s = 0, w = 0; for (let q = 0; q < rayos; q++) { const d = DIRS[(q * 5) % 14], dx = tx * d[0] + nx * d[1] + bx * d[2], dy = ty * d[0] + ny * d[1] + by * d[2], dz = tz * d[0] + nz * d[1] + bz * d[2], pe = dy > -0.1 ? 1 : 0.45; w += pe; const t = col.rayo(ox, oy, oz, dx, dy, dz, 7); s += pe * (t === Infinity ? (dy < -0.05 && this.bajo(x, y, z) ? 0.35 : 1) : Math.min(1, t / 7) * 0.62); }
          ao[i] = Math.round(255 * Math.pow(s / w, 1.15));
        }
        for (const L of this.luces) {
          const dx = L.x - x, dy = L.y - y, dz = L.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > L.radio * L.radio) continue;
          const d = Math.sqrt(d2), co = (dx * nx + dy * ny + dz * nz) / d; if (co < -0.12) continue;
          const f = 1 - d2 / (L.radio * L.radio), at = L.fuerza * f * f / (1 + d2 * 0.55); if (at < 0.004) continue;
          let v = 1; if (d > 0.5) { v = 0; const px = L.x, py = L.y, pz = L.z; for (let q = 0; q < 3; q++) { const e = q * 0.11 - 0.11; const qx = px + e, qz = pz - e * 0.8, rx = qx - ox, ry = py + 0.1 - oy, rz = qz - oz, rl = Math.hypot(rx, ry, rz); if (col.rayo(ox, oy, oz, rx / rl, ry / rl, rz / rl, rl - 0.32) === Infinity) v += 1 / 3; } }
          // rebote: lo que queda en sombra cerca del fuego no es negro del todo
          const I = at * (v * 0.94 + 0.06); if (I > 0.003) (L.aporta[this.mallas.indexOf(m)] ||= []).push(i, I, dx / d * v, dy / d * v, dz / d * v);
        }
        if ((++hechos & 1023) === 0 && performance.now() - t0 > 24) { avisa?.(hechos / total); await new Promise((r) => setTimeout(r)); t0 = performance.now(); }
      }
      const q = this.tiempos[m.name + mallas.indexOf(m)]; q[0] = Math.round(performance.now() - q[0]);
    }
    for (const L of this.luces) { L.aporta = L.aporta.map((a) => a && new Float32Array(a)); if (L.on) this.suma(L, 1); }
    this.mallas.forEach((m) => this.vuelca(m));
  }
  suma(L, signo) { L.aporta.forEach((a, k) => { if (!a) return; const s = this.mallas[k].userData.acu; for (let q = 0; q < a.length; q += 5) { const i = a[q] * 6, I = a[q + 1] * signo; s[i] += L.r * I; s[i + 1] += L.g * I; s[i + 2] += L.b * I; s[i + 3] += a[q + 2] * I; s[i + 4] += a[q + 3] * I; s[i + 5] += a[q + 4] * I; } }); }
  vuelca(m) {
    const { ao, acu } = m.userData, l = m.geometry.attributes.aLuz, d = m.geometry.attributes.aDir, A = l.array, D = d.array;
    for (let i = 0; i < ao.length; i++) {
      const q = i * 6, r = Math.max(0, acu[q]), g = Math.max(0, acu[q + 1]), b = Math.max(0, acu[q + 2]); A[i * 4] = Math.min(255, Math.sqrt(r / 12) * 255); A[i * 4 + 1] = Math.min(255, Math.sqrt(g / 12) * 255); A[i * 4 + 2] = Math.min(255, Math.sqrt(b / 12) * 255); A[i * 4 + 3] = ao[i];
      const e = Math.max(1e-5, r), k = Math.min(1, 1 / 1); D[i * 4] = 127.5 + 127.5 * clampU(acu[q + 3] / e * k); D[i * 4 + 1] = 127.5 + 127.5 * clampU(acu[q + 4] / e * k); D[i * 4 + 2] = 127.5 + 127.5 * clampU(acu[q + 5] / e * k);
    }
    l.needsUpdate = true; d.needsUpdate = true;
  }
  enciende(L, si) { if (L.on === si) return; L.on = si; this.suma(L, si ? 1 : -1); L.aporta.forEach((a, k) => a && this.vuelca(this.mallas[k])); }
  // Varias a la vez: se suman todas y cada malla se vuelca una sola vez
  varias(l) { const t = new Set(); for (const [L, si] of l) { if (L.on === si) continue; L.on = si; this.suma(L, si ? 1 : -1); L.aporta.forEach((a, k) => a && t.add(k)); } for (const k of t) this.vuelca(this.mallas[k]); }
  // Luz de fuego que llega a un punto: para personajes, sigilo y brazos. Devuelve las dos más fuertes.
  en(x, y, z, sal) {
    let a = null, b = null, fa = 0, fb = 0, suma = 0;
    for (const L of this.luces) { if (!L.on) continue; const dx = L.x - x, dy = L.y - y, dz = L.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > L.radio * L.radio) continue; const f = 1 - d2 / (L.radio * L.radio); let at = L.fuerza * f * f / (1 + d2 * 0.55); if (at < 0.01) continue; if (!this.col.libre(x, y, z, L.x, L.y + 0.1, L.z, 0.35)) at *= 0.05; suma += at; if (at > fa) { b = a; fb = fa; a = L; fa = at; } else if (at > fb) { b = L; fb = at; } }
    sal.a = a; sal.fa = fa; sal.b = b; sal.fb = fb; sal.suma = suma; return sal;
  }
}
const clampU = (x) => (x < -1 ? -1 : x > 1 ? 1 : x);
void THREE;
