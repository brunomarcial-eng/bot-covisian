// Convierte una malla en un campo de distancia muestreado: la ropa y las corazas se esculpen sobre él.
import { clamp } from './sdf.mjs';

// Malla simétrica: solo se guarda la mitad x >= 0.
export function campo(pos, tri, min, max, paso, banda = 0.026) {
  const n = [0, 1, 2].map((c) => Math.ceil((max[c] - min[c]) / paso) + 1), [nx, ny, nz] = n, tot = nx * ny * nz;
  const d = new Float32Array(new SharedArrayBuffer(tot * 4)).fill(1e3), nor = new Float64Array(pos.length);
  for (let t = 0; t < tri.length; t += 3) { // normales por vértice ponderadas por ángulo
    const [a, b, c] = [tri[t] * 3, tri[t + 1] * 3, tri[t + 2] * 3], P = (i) => [pos[i], pos[i + 1], pos[i + 2]], A = P(a), B = P(b), C = P(c), u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], w = [C[0] - B[0], C[1] - B[1], C[2] - B[2]];
    const N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...N) || 1, ang = (p, q) => Math.acos(clamp((p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / (Math.hypot(...p) * Math.hypot(...q) || 1), -1, 1));
    const wa = ang(u, v), wb = ang([-u[0], -u[1], -u[2]], w), wc = Math.PI - wa - wb; for (let k = 0; k < 3; k++) { nor[a + k] += N[k] / l * wa; nor[b + k] += N[k] / l * wb; nor[c + k] += N[k] / l * wc; }
  }
  for (let t = 0; t < tri.length; t += 3) {
    const a = tri[t] * 3, b = tri[t + 1] * 3, c = tri[t + 2] * 3;
    const ax = pos[a], ay = pos[a + 1], az = pos[a + 2], bx = pos[b], by = pos[b + 1], bz = pos[b + 2], cx = pos[c], cy = pos[c + 1], cz = pos[c + 2];
    if (Math.max(ax, bx, cx) < min[0] - banda) continue;
    const i0 = clamp(Math.floor((Math.min(ax, bx, cx) - banda - min[0]) / paso), 0, nx - 1), i1 = clamp(Math.ceil((Math.max(ax, bx, cx) + banda - min[0]) / paso), 0, nx - 1);
    const j0 = clamp(Math.floor((Math.min(ay, by, cy) - banda - min[1]) / paso), 0, ny - 1), j1 = clamp(Math.ceil((Math.max(ay, by, cy) + banda - min[1]) / paso), 0, ny - 1);
    const k0 = clamp(Math.floor((Math.min(az, bz, cz) - banda - min[2]) / paso), 0, nz - 1), k1 = clamp(Math.ceil((Math.max(az, bz, cz) + banda - min[2]) / paso), 0, nz - 1);
    const abx = bx - ax, aby = by - ay, abz = bz - az, acx = cx - ax, acy = cy - ay, acz = cz - az;
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = min[0] + i * paso, py = min[1] + j * paso, pz = min[2] + k * paso, apx = px - ax, apy = py - ay, apz = pz - az;
      // punto más cercano del triángulo (Ericson)
      let v, w; const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz;
      if (d1 <= 0 && d2 <= 0) { v = 0; w = 0; } else {
        const bpx = px - bx, bpy = py - by, bpz = pz - bz, d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
        if (d3 >= 0 && d4 <= d3) { v = 1; w = 0; } else {
          const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { v = d1 / (d1 - d3); w = 0; } else {
            const cpx = px - cx, cpy = py - cy, cpz = pz - cz, d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
            if (d6 >= 0 && d5 <= d6) { v = 0; w = 1; } else {
              const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { v = 0; w = d2 / (d2 - d6); } else {
                const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { w = (d4 - d3) / (d4 - d3 + d5 - d6); v = 1 - w; } else { const q = 1 / (va + vb + vc); v = vb * q; w = vc * q; }
              }
            }
          }
        }
      }
      const qx = px - (ax + abx * v + acx * w), qy = py - (ay + aby * v + acy * w), qz = pz - (az + abz * v + acz * w), D = Math.sqrt(qx * qx + qy * qy + qz * qz), o = i + nx * (j + ny * k);
      if (D < Math.abs(d[o]) - 1e-9) { const u = 1 - v - w, s = qx * (nor[a] * u + nor[b] * v + nor[c] * w) + qy * (nor[a + 1] * u + nor[b + 1] * v + nor[c + 1] * w) + qz * (nor[a + 2] * u + nor[b + 2] * v + nor[c + 2] * w); d[o] = s < 0 ? -D : D; }
    }
  }
  // Fuera de la banda se propaga la distancia y el signo
  const pasa = (o, p, h) => { const q = d[p]; if (Math.abs(q) < 900) { const e = Math.abs(q) + h; if (e < Math.abs(d[o])) d[o] = q < 0 ? -e : e; } }, X = 1, Y = nx, Z = nx * ny, h = paso * 0.92;
  for (let v = 0; v < 2; v++) {
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = i + nx * (j + ny * k); if (Math.abs(d[o]) < banda) continue; if (i) pasa(o, o - X, h); if (j) pasa(o, o - Y, h); if (k) pasa(o, o - Z, h); }
    for (let k = nz - 1; k >= 0; k--) for (let j = ny - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) { const o = i + nx * (j + ny * k); if (Math.abs(d[o]) < banda) continue; if (i < nx - 1) pasa(o, o + X, h); if (j < ny - 1) pasa(o, o + Y, h); if (k < nz - 1) pasa(o, o + Z, h); }
  }
  return { min, paso, n, d };
}
// Desenfoque gaussiano (en celdas): quita ombligo, costillas y rejilla para armaduras y telas.
export function alisa(c, sigma) {
  const [nx, ny, nz] = c.n, R = Math.ceil(sigma * 2.6), g = []; let s = 0; for (let i = -R; i <= R; i++) { g.push(Math.exp(-i * i / (2 * sigma * sigma))); s += g[g.length - 1]; } for (let i = 0; i < g.length; i++) g[i] /= s;
  let a = c.d, b; const ejes = [[1, nx, true], [nx, ny, false], [nx * ny, nz, false]];
  ejes.forEach(([paso, n, espejo], e) => { b = e === 2 ? new Float32Array(new SharedArrayBuffer(a.length * 4)) : new Float32Array(a.length); for (let o = 0; o < a.length; o++) { const i = Math.floor(o / paso) % n, o0 = o - i * paso; let v = 0; for (let k = -R; k <= R; k++) { let q = i + k; if (q < 0) q = espejo ? -q : 0; if (q >= n) q = n - 1; v += g[k + R] * a[o0 + q * paso]; } b[o] = v; } a = b; });
  return { ...c, d: a };
}
export const lector = (c) => { const { min, paso, n: [nx, ny, nz], d } = c, ip = 1 / paso, Y = nx, Z = nx * ny; return (x, y, z) => {
  let u = (Math.abs(x) - min[0]) * ip, v = (y - min[1]) * ip, w = (z - min[2]) * ip, fuera = 0; const cu = clamp(u, 0, nx - 1.001), cv = clamp(v, 0, ny - 1.001), cw = clamp(w, 0, nz - 1.001); if (cu !== u || cv !== v || cw !== w) fuera = Math.hypot(u - cu, v - cv, w - cw) * paso; u = cu; v = cv; w = cw;
  const i = u | 0, j = v | 0, k = w | 0, o = i + Y * j + Z * k, fx = u - i, fy = v - j, fz = w - k; const a = d[o] + (d[o + 1] - d[o]) * fx, b = d[o + Y] + (d[o + Y + 1] - d[o + Y]) * fx, e = d[o + Z] + (d[o + Z + 1] - d[o + Z]) * fx, f = d[o + Z + Y] + (d[o + Z + Y + 1] - d[o + Z + Y]) * fx; const g = a + (b - a) * fy, h = e + (f - e) * fy; return g + (h - g) * fz + fuera;
}; };
