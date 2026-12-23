// Albañil: acumula geometría por material y, a la vez, sus colisiones.
import * as THREE from '../../vendor/three.min.js';
import { ESCALA } from '../graficos/texturas.js';
import { mezcla, TAU } from '../nucleo/mates.js';

const h3 = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
const rv = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), c = h * h * (3 - 2 * h), q = (l, m, n) => h3(i + l, j + m, k + n); return mezcla(mezcla(mezcla(q(0, 0, 0), q(1, 0, 0), a), mezcla(q(0, 1, 0), q(1, 1, 0), a), b), mezcla(mezcla(q(0, 0, 1), q(1, 0, 1), a), mezcla(q(0, 1, 1), q(1, 1, 1), a), b), c) * 2 - 1; };

export class Constructor {
  constructor(col) { this.col = col; this.g = {}; this.sub = 0.9; }
  cubo(mat) { return this.g[mat] || (this.g[mat] = { p: [], n: [], u: [], t: [], i: [] }); }

  // Caja redondeada, subdividida y con deformación suave (paredes hechas a mano).
  // c: centro de la base [x,y,z]; s: tamaño [ancho, alto, fondo]
  caja(mat, x, y, z, w, h, d, op = {}) {
    const g = this.cubo(mat), E = ESCALA[mat], giro = op.giro || 0, S = Math.sin(giro), K = Math.cos(giro), r = Math.min(op.r ?? 0.03, w / 2.01, h / 2.01, d / 2.01), amp = op.amp || 0, sub = op.sub || this.sub, tin = op.tinte || [1, 1, 1];
    const min = [-w / 2, 0, -d / 2], max = [w / 2, h, d / 2], tal = op.talud || 0, sinB = op.sinBase !== false && !op.base, vert = op.veta; // veta: eje de la fibra en madera
    const azu = op.uv ? op.uv[0] : h3(x, y, z) * 7, azv = op.uv ? op.uv[1] : h3(z, x, y) * 7;
    const lin = (a, b) => { const l = [a]; if (r > 0) l.push(a + r); const n = Math.max(1, Math.round((b - a - 2 * r) / sub)); for (let q = 1; q < n; q++) l.push(a + r + (b - a - 2 * r) * q / n); if (r > 0) l.push(b - r); l.push(b); return l; };
    const ejes = [lin(min[0], max[0]), lin(min[1], max[1]), lin(min[2], max[2])];
    for (let eje = 0; eje < 3; eje++) for (const lado of [-1, 1]) {
      if (eje === 1 && lado === -1 && sinB) continue; if (op.sin && op.sin.includes(eje * 2 + (lado > 0 ? 1 : 0))) continue;
      const a = (eje + 1) % 3, b = (eje + 2) % 3, A = ejes[a], B = ejes[b], o = g.p.length / 3;
      for (const v of B) for (const u of A) {
        const q = [0, 0, 0]; q[eje] = lado < 0 ? min[eje] : max[eje]; q[a] = u; q[b] = v;
        const n = [0, 0, 0]; let l = 0; const p = [0, 0, 0];
        if (r > 0) { for (let k = 0; k < 3; k++) { const e = Math.max(min[k] + r, Math.min(max[k] - r, q[k])); n[k] = q[k] - e; l += n[k] * n[k]; p[k] = e; } l = Math.sqrt(l) || 1; for (let k = 0; k < 3; k++) { n[k] /= l; p[k] += n[k] * r; } } else { n[eje] = lado; p[0] = q[0]; p[1] = q[1]; p[2] = q[2]; }
        if (tal) { const f = 1 + tal * (1 - p[1] / h); p[0] *= 1 + (f - 1) * (op.taludX ?? 1); p[2] *= f; }
        let wx = x + p[0] * K + p[2] * S, wy = y + p[1], wz = z - p[0] * S + p[2] * K; const nx = n[0] * K + n[2] * S, nz = -n[0] * S + n[2] * K;
        if (amp) { const f = 0.55; const bajo = Math.min(1, p[1] * 2); wx += rv(wx * f, wy * f, wz * f) * amp; wz += rv(wx * f + 31, wy * f, wz * f) * amp; wy += rv(wx * f, wy * f + 17, wz * f) * amp * 0.6 * bajo; }
        g.p.push(wx, wy, wz); g.n.push(nx, n[1], nz); g.t.push(...tin);
        let U, V; // proyección por cara a escala del mundo
        if (eje === 1) { U = p[0]; V = p[2]; } else if (eje === 0) { U = p[2]; V = p[1]; } else { U = p[0]; V = p[1]; }
        if (vert === 0 && eje !== 0) { const w2 = U; U = V; V = w2; } if (vert === 2 && eje === 0) { const w2 = U; U = V; V = w2; }
        if (vert === 1 && eje === 1) { U = p[0]; V = p[2] * 0.2; }
        if (op.mundo) { U = eje === 0 ? wz : wx; V = eje === 1 ? wz : wy; g.u.push(U / E, V / E); } else g.u.push(U / E + azu, V / E + azv);
      }
      const nu = A.length, nv = B.length, inv = lado < 0;
      for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const q = o + j * nu + i; inv ? g.i.push(q, q + nu, q + 1, q + 1, q + nu, q + nu + 1) : g.i.push(q, q + 1, q + nu, q + 1, q + nu + 1, q + nu); }
    }
    if (op.col !== false) return this.col.caja(x, z, w / 2, d / 2, y, y + h, giro, { mat, ...op.colOp });
  }

  // Sólido de revolución: perfil [[radio, y], ...]
  torno(mat, x, y, z, perfil, op = {}) {
    const g = this.cubo(mat), E = ESCALA[mat], N = op.fijo ? op.lados : Math.round((op.lados || 14) * 1.6), o = g.p.length / 3, tin = op.tinte || [1, 1, 1], M = op.matriz, az = h3(x, y, z) * 5; let L = 0;
    const v = new THREE.Vector3(), q = new THREE.Vector3();
    perfil.forEach((p, j) => {
      if (j) L += Math.hypot(p[0] - perfil[j - 1][0], p[1] - perfil[j - 1][1]);
      const a = perfil[Math.max(0, j - 1)], b = perfil[Math.min(perfil.length - 1, j + 1)]; let nr = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nr, ny) || 1; nr /= l; ny /= l;
      for (let i = 0; i <= N; i++) { const t = i / N * TAU, c = Math.cos(t), s = Math.sin(t), est = op.estrias ? 1 - 0.05 * Math.abs(Math.sin(t * op.estrias / 2)) : 1; v.set(c * p[0] * est, p[1], s * p[0] * est); q.set(c * nr, ny, s * nr); if (M) { v.applyMatrix4(M); q.transformDirection(M); } g.p.push(x + v.x, y + v.y, z + v.z); g.n.push(q.x, q.y, q.z); g.u.push(op.veta ? i / N * TAU * Math.max(0.1, perfil[0][0] || 0.1) / E + az : i / N * 2 + az, L / E + az); if (op.tonos) g.t.push(tin[0] * op.tonos[i], tin[1] * op.tonos[i], tin[2] * op.tonos[i]); else g.t.push(...tin); }
    });
    for (let j = 0; j < perfil.length - 1; j++) for (let i = 0; i < N; i++) { const a = o + j * (N + 1) + i, b = a + N + 1; g.i.push(a, b, a + 1, a + 1, b, b + 1); }
    if (op.radio) this.col.caja(x, z, op.radio * 0.88, op.radio * 0.88, y, y + (op.alto || perfil[perfil.length - 1][1]), op.giroCol || 0, op.colOp);
  }

  // Poste o viga entre dos puntos
  viga(mat, a, b, r, op = {}) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.normalize();
    const M = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)), r2 = op.r2 ?? r, n = Math.max(1, Math.round(L / (op.sub || 1.2)));
    const p = [[0, 0], [r * 0.96, 0]]; for (let i = 0; i <= n; i++) p.push([mezcla(r, r2, i / n) * (1 + 0.05 * rv(i * 1.7, a[0], a[2])), L * i / n]); p.push([0, L]);
    this.torno(mat, a[0], a[1], a[2], p, { lados: (op.lados || 8) + (r > 0.05 ? 4 : 0), fijo: true, matriz: M, tinte: op.tinte, veta: true });
  }
  // Cuerda por puntos (curva suave)
  cuerda(mat, pts, r, op = {}) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n = op.tramos || pts.length * 5, geo = new THREE.TubeGeometry(c, n, r, op.lados || 8, false);
    if (op.fibra) { const U = geo.attributes.uv, E = ESCALA[mat], L = c.getLength(), az = h3(pts[0][0], pts[0][1], pts[0][2]) * 5; if (op.r2) { const P = geo.attributes.position, q = new THREE.Vector3(), k0 = (op.lados || 8) + 1; for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const k = 1 + (op.r2 / r - 1) * i / n; for (let j = 0; j < k0; j++) { const o = i * k0 + j; P.setXYZ(o, q.x + (P.getX(o) - q.x) * k, q.y + (P.getY(o) - q.y) * k, q.z + (P.getZ(o) - q.z) * k); } } } for (let i = 0; i < U.count; i++) U.setXY(i, U.getY(i) * Math.max(0.35, TAU * r / E) + az, U.getX(i) * L / E + az); this.malla(mat, geo, null, op); return; } // la veta corre a lo largo
    this.malla(mat, geo, null, { ...op, escUV: [n * 0.12, 0.3] });
  }
  // Soga de tres cabos retorcidos: los vértices siguen a los cabos, así los surcos salen limpios con pocos triángulos
  soga(mat, pts, r, op = {}) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), L = c.getLength(), paso = op.paso || r * 6.6, n = Math.ceil(L / paso * 12), k = 6 * 3, fr = c.computeFrenetFrames(n, false), d = r * 0.5, rs = r * 0.52, P = [], N = [], U = [], I = [], tonos = [], q = new THREE.Vector3(), e = new THREE.Vector3();
    const R = (a) => { const f = ((a * 3 / (2 * Math.PI)) % 1 + 1) % 1 * 2 * Math.PI / 3 - Math.PI / 3; return d * Math.cos(f) + Math.sqrt(rs * rs - (d * Math.sin(f)) ** 2); };
    for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const g = i / n * L / paso * 2 * Math.PI, A = fr.normals[i], B = fr.binormals[i]; for (let j = 0; j <= k; j++) { const a = j / k * 2 * Math.PI, w = R(a), dw = (R(a + 0.02) - R(a - 0.02)) / 0.04, m = a + g, x = Math.cos(m), y = Math.sin(m), nx = w * x + dw * y, ny = w * y - dw * x; P.push(q.x + (A.x * x + B.x * y) * w, q.y + (A.y * x + B.y * y) * w, q.z + (A.z * x + B.z * y) * w); e.set(A.x * nx + B.x * ny, A.y * nx + B.y * ny, A.z * nx + B.z * ny).normalize(); N.push(e.x, e.y, e.z); U.push(a / 6.2832 * r * 42, i / n * L * 2.6); tonos.push(0.30 + 0.70 * Math.min(1, Math.max(0, (w / r - 0.54) / 0.42))); if (i < n && j < k) { const o = i * (k + 1) + j; I.push(o, o + 1, o + k + 1, o + 1, o + k + 2, o + k + 1); } } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); this.malla(mat, geo, null, { ...op, tonos });
  }
  // Cualquier geometría de three
  malla(mat, geo, M, op = {}) {
    const g = this.cubo(mat), o = g.p.length / 3, P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, v = new THREE.Vector3(), tin = op.tinte || [1, 1, 1], e = op.escUV || [1, 1], NM = M ? new THREE.Matrix3().getNormalMatrix(M) : null;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (M) v.applyMatrix4(M); g.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i); if (NM) v.applyMatrix3(NM).normalize(); g.n.push(v.x, v.y, v.z); g.u.push((U ? U.getX(i) : 0) * e[0], (U ? U.getY(i) : 0) * e[1]); g.t.push(...tin); }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) g.i.push(geo.index.getX(i) + o); else for (let i = 0; i < P.count; i++) g.i.push(i + o);
  }
  // Superficie libre P(u, v) con normales suaves: cascos, techos de paja, lomas
  manto(mat, nu, nv, P, op = {}) {
    const g = this.cubo(mat), o = g.p.length / 3, c = op.cara || 1, e = 0.002, n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), E = ESCALA[mat];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = P(u, v), q = [P(Math.max(0, u - e), v), P(Math.min(1, u + e), v), P(u, Math.max(0, v - e)), P(u, Math.min(1, v + e))]; a.set(q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]); b.set(q[3][0] - q[2][0], q[3][1] - q[2][1], q[3][2] - q[2][2]); n.crossVectors(a, b); if (n.lengthSq() < 1e-14) n.set(0, c, 0); n.normalize().multiplyScalar(c); g.p.push(p[0], p[1], p[2]); g.n.push(n.x, n.y, n.z); const t = op.tinte ? (typeof op.tinte === 'function' ? op.tinte(u, v, p) : op.tinte) : [1, 1, 1]; g.t.push(t[0], t[1], t[2]); const w = op.uv ? op.uv(u, v, p) : [p[0] / E, p[2] / E]; g.u.push(w[0], w[1]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = o + j * (nu + 1) + i, r = q + 1, s = q + nu + 1, t = s + 1; if (c > 0) g.i.push(q, r, s, r, t, s); else g.i.push(q, s, r, r, s, t); }
  }
  cuad(mat, pts, uv, op = {}) { // cuadrilátero suelto [a,b,c,d] antihorario
    const g = this.cubo(mat), o = g.p.length / 3, a = pts[0], b = pts[1], c = pts[2], n = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize();
    pts.forEach((p, i) => { g.p.push(...p); g.n.push(n.x, n.y, n.z); g.u.push(...uv[i]); g.t.push(...(op.tinte || [1, 1, 1])); }); g.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }

  // Geometrías listas, con huecos para la luz horneada
  termina() {
    const sal = {};
    for (const [k, g] of Object.entries(this.g)) {
      const n = g.p.length / 3, b = new THREE.BufferGeometry(), t = new Uint8Array(n * 4), nor = new Int8Array(n * 4);
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { t[i * 4 + c] = Math.min(255, Math.round(g.t[i * 3 + c] * 127.5)); nor[i * 4 + c] = Math.round(g.n[i * 3 + c] * 127); }
      b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); b.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); b.setAttribute('aTinte', new THREE.BufferAttribute(t, 4, true));
      b.setAttribute('aLuz', new THREE.BufferAttribute(new Uint8Array(n * 4).fill(255), 4, true)); b.setAttribute('aDir', new THREE.BufferAttribute(new Uint8Array(n * 4).fill(128), 4, true));
      b.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(g.i, 1) : new THREE.Uint16BufferAttribute(g.i, 1)); b.computeBoundingSphere(); sal[k] = b;
    }
    return sal;
  }
}
