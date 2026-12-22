// Escultura por campos de distancia (SDF): primitivas, mallado y utilidades.
// Solo se usa al esculpir (tools/esculpir.mjs); el juego carga el resultado ya hecho.

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
const hyp = Math.hypot;

// --- primitivas: devuelven f(x,y,z) -------------------------------------------------
export const esfera = (c, r) => (x, y, z) => hyp(x - c[0], y - c[1], z - c[2]) - r;

export const elipsoide = (c, r) => (x, y, z) => {
  const px = x - c[0], py = y - c[1], pz = z - c[2];
  const k0 = hyp(px / r[0], py / r[1], pz / r[2]);
  const k1 = hyp(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2]));
  return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};

// Cono redondeado aproximado: cápsula con radio interpolado.
export const capsula = (a, b, ra, rb = ra) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L = bx * bx + by * by + bz * bz;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const t = clamp((px * bx + py * by + pz * bz) / L, 0, 1);
    return hyp(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t);
  };
};

export const caja = (c, h, r = 0) => (x, y, z) => {
  const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r;
  return hyp(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
};

// Cápsula en un sistema propio (origen o, ejes u,v,w): para manos y pies orientados.
export const enEjes = (o, u, v, w, f) => (x, y, z) => {
  const px = x - o[0], py = y - o[1], pz = z - o[2];
  return f(px * u[0] + py * u[1] + pz * u[2], px * v[0] + py * v[1] + pz * v[2], px * w[0] + py * w[1] + pz * w[2]);
};

export const espejo = (f) => (x, y, z) => f(Math.abs(x), y, z);
export const union = (...fs) => (x, y, z) => { let d = 1e9; for (const f of fs) d = Math.min(d, f(x, y, z)); return d; };
export const unionS = (k, ...fs) => (x, y, z) => { let d = fs[0](x, y, z); for (let i = 1; i < fs.length; i++) d = smin(d, fs[i](x, y, z), k); return d; };

// --- ruido ---------------------------------------------------------------------------
const h3 = (x, y, z) => { let n = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
export const ruido = (x, y, z) => {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  let fx = x - ix, fy = y - iy, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const c = (a, b, d) => h3(ix + a, iy + b, iz + d);
  return mix(mix(mix(c(0, 0, 0), c(1, 0, 0), fx), mix(c(0, 1, 0), c(1, 1, 0), fx), fy),
    mix(mix(c(0, 0, 1), c(1, 0, 1), fx), mix(c(0, 1, 1), c(1, 1, 1), fx), fy), fz) * 2 - 1;
};
export const fbm = (x, y, z, o = 3) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * ruido(x, y, z); x = x * 2.03 + 17; y = y * 2.03 + 5; z = z * 2.03 + 11; a *= 0.5; } return s; };

export const gradiente = (f, x, y, z, e = 0.0006) => {
  const a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
  const nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d, l = hyp(nx, ny, nz) || 1;
  return [nx / l, ny / l, nz / l];
};

// --- mallado por "surface nets" -------------------------------------------------------
export function mallar(f, min, max, paso) {
  const nx = Math.ceil((max[0] - min[0]) / paso) + 1, ny = Math.ceil((max[1] - min[1]) / paso) + 1, nz = Math.ceil((max[2] - min[2]) / paso) + 1;
  const v = new Float32Array(nx * ny * nz);
  // Evaluación en bloques: se saltan los que quedan lejos de la superficie.
  const B = 6;
  for (let k0 = 0; k0 < nz; k0 += B) for (let j0 = 0; j0 < ny; j0 += B) for (let i0 = 0; i0 < nx; i0 += B) {
    const cx = min[0] + (i0 + (B - 1) / 2) * paso, cy = min[1] + (j0 + (B - 1) / 2) * paso, cz = min[2] + (k0 + (B - 1) / 2) * paso;
    const d = f(cx, cy, cz), lejos = Math.abs(d) > paso * B * 1.7;
    for (let k = k0; k < Math.min(nz, k0 + B); k++) for (let j = j0; j < Math.min(ny, j0 + B); j++) for (let i = i0; i < Math.min(nx, i0 + B); i++)
      v[i + nx * (j + ny * k)] = lejos ? d : f(min[0] + i * paso, min[1] + j * paso, min[2] + k * paso);
  }
  const idx = new Int32Array(nx * ny * nz).fill(-1), pos = [], tri = [];
  const at = (i, j, k) => v[i + nx * (j + ny * k)];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0, sx = 0, sy = 0, sz = 0, n = 0;
    const c = [at(i, j, k), at(i + 1, j, k), at(i, j + 1, k), at(i + 1, j + 1, k), at(i, j, k + 1), at(i + 1, j, k + 1), at(i, j + 1, k + 1), at(i + 1, j + 1, k + 1)];
    for (let q = 0; q < 8; q++) if (c[q] < 0) m |= 1 << q;
    if (m === 0 || m === 255) continue;
    const e = (a, b, ax, ay, az, dx, dy, dz) => { if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); sx += ax + dx * t; sy += ay + dy * t; sz += az + dz * t; n++; } };
    e(0, 1, 0, 0, 0, 1, 0, 0); e(2, 3, 0, 1, 0, 1, 0, 0); e(4, 5, 0, 0, 1, 1, 0, 0); e(6, 7, 0, 1, 1, 1, 0, 0);
    e(0, 2, 0, 0, 0, 0, 1, 0); e(1, 3, 1, 0, 0, 0, 1, 0); e(4, 6, 0, 0, 1, 0, 1, 0); e(5, 7, 1, 0, 1, 0, 1, 0);
    e(0, 4, 0, 0, 0, 0, 0, 1); e(1, 5, 1, 0, 0, 0, 0, 1); e(2, 6, 0, 1, 0, 0, 0, 1); e(3, 7, 1, 1, 0, 0, 0, 1);
    idx[i + nx * (j + ny * k)] = pos.length / 3;
    pos.push(min[0] + (i + sx / n) * paso, min[1] + (j + sy / n) * paso, min[2] + (k + sz / n) * paso);
  }
  const id = (i, j, k) => idx[i + nx * (j + ny * k)];
  const quad = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (inv) tri.push(a, c, b, a, d, c); else tri.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = at(i, j, k) < 0;
    if (s !== at(i + 1, j, k) < 0) quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k), !s);
    if (s !== at(i, j + 1, k) < 0) quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k), id(i, j, k - 1), !s);
    if (s !== at(i, j, k + 1) < 0) quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k), !s);
  }
  // Se pegan los vértices a la superficie exacta.
  for (let q = 0; q < pos.length; q += 3) for (let it = 0; it < 2; it++) {
    const d = f(pos[q], pos[q + 1], pos[q + 2]); if (Math.abs(d) > paso) break;
    const g = gradiente(f, pos[q], pos[q + 1], pos[q + 2], paso * 0.25);
    pos[q] -= g[0] * d * 0.8; pos[q + 1] -= g[1] * d * 0.8; pos[q + 2] -= g[2] * d * 0.8;
  }
  return { pos: new Float32Array(pos), tri: new Uint32Array(tri) };
}
