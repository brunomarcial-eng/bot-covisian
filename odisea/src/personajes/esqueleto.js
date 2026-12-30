// Esqueleto con cinemática inversa: las poses dicen dónde están manos y pies, y brazos y piernas
// se resuelven solos. Encima lleva lo que da vida: clavículas, dedos, párpados, mirada, falda y capa.
import * as THREE from '../../vendor/three.min.js';
import { REPOSO as R0, MANO } from '../datos/personajes.js';
import { GENTE } from './gente.js';

export const HUESOS = ['cadera', 'espalda', 'pecho', 'cuello', 'cabeza', 'brazoI', 'anteI', 'manoI', 'brazoD', 'anteD', 'manoD', 'musloI', 'piernaI', 'pieI', 'musloD', 'piernaD', 'pieD', 'claviI', 'claviD', 'parpados', 'mandibula', 'ojoI', 'ojoD', 'faldaA', 'faldaT', 'faldaI', 'faldaD'];
const CAPA0 = 27, DEDO0 = [39, 54], NH = 69, FILAS = 4, COLS = 3;
const V = (x, y, z) => new THREE.Vector3(x, y, z), v3 = (a) => V(a[0], a[1], a[2]), esp = (v) => V(-v.x, v.y, v.z);
const HOMBRO = v3(R0.hombro), CODO = v3(R0.codo), MUNECA = v3(R0.muneca), MUSLO = v3(R0.muslo), RODILLA = v3(R0.rodilla), TOBILLO = v3(R0.tobillo), CLAV = v3(R0.clavicula), OJO = v3(R0.ojo);
const mixn = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Mismo corte de capa que en tools/esculpir.mjs
const puntoCapa = (u, v) => { const a = u * mixn(1.34, 1.00, sm(0, 0.4, v)), r = mixn(0.166, 0.300, Math.pow(v, 0.9)), y = mixn(1.490, 0.36, v) - 0.055 * u * u * (1 - v); return V(Math.sin(a) * r, y, -Math.cos(a) * r * mixn(0.66, 0.80, v) + 0.006 - 0.045 * sm(0.1, 0.5, v) * (1 - v)); };
export const REPOSO = [v3(R0.cadera), v3(R0.espalda), v3(R0.pecho), v3(R0.cuello), v3(R0.cabeza), HOMBRO, CODO, MUNECA, esp(HOMBRO), esp(CODO), esp(MUNECA), MUSLO, RODILLA, TOBILLO, esp(MUSLO), esp(RODILLA), esp(TOBILLO), CLAV, esp(CLAV), V(0, OJO.y, OJO.z), v3(R0.mandibula), OJO, esp(OJO), V(0, 1.02, 0.120), V(0, 1.02, -0.072), V(0.150, 1.02, 0.02), V(-0.150, 1.02, 0.02)];
for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) REPOSO.push(puntoCapa(c - 1, 0.04 + 0.96 * f / 3));
for (const s of [1, -1]) for (const p of MANO.p) REPOSO.push(V(p[0] * s, p[1], p[2]));

// Base ortonormal (dirección, eje) -> cuaternión
const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V(), EX = V(1, 0, 0), EY = V(0, 1, 0), EZ = V(0, 0, 1);
const base = (dir, eje, q) => { _x.copy(dir).normalize(); _y.copy(eje).addScaledVector(_x, -eje.dot(_x)); if (_y.lengthSq() < 1e-8) _y.set(_x.y, -_x.x, 0.01).addScaledVector(_x, 0); _y.normalize(); _z.crossVectors(_x, _y); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
const inv = (dir, eje) => base(dir, eje, new THREE.Quaternion()).invert();

// La empuñadura cruza la palma en diagonal: del pliegue del índice al talón de la mano
export const CRUZA = 0.30;
const LADO = [1, -1].map((s) => {
  const h = V(HOMBRO.x * s, HOMBRO.y, HOMBRO.z), c = V(CODO.x * s, CODO.y, CODO.z), m = V(MUNECA.x * s, MUNECA.y, MUNECA.z);
  const dB = c.clone().sub(h), dA = m.clone().sub(c), polo = V(0.35 * s, 0, -1), ejeB = V().crossVectors(dB, polo);
  const dir = dA.clone().normalize(), palma = V(dir.y * s, -dir.x * s, 0).normalize();
  const agarre = dir.clone().multiplyScalar(0.076).addScaledVector(palma, 0.036); // centro del puño; el arma apunta a +z, algo hacia los dedos
  const mu = V(MUSLO.x * s, MUSLO.y, MUSLO.z), ro = V(RODILLA.x * s, RODILLA.y, RODILLA.z), to = V(TOBILLO.x * s, TOBILLO.y, TOBILLO.z);
  const dM = ro.clone().sub(mu), dP = to.clone().sub(ro), ejeP = V().crossVectors(V(0, -1, 0), V(0, 0, 1));
  return { uB: dB.clone().normalize(), uA: dA.clone().normalize(), uM: ro.clone().sub(mu).normalize(), lB: dB.length(), lA: dA.length(), iB: inv(dB, ejeB), iA: inv(dA, ejeB), iManoArma: inv(dir.clone().addScaledVector(EZ, -CRUZA), V(0, 0, 1).addScaledVector(dir, CRUZA)), agarre, palma, dir, lM: dM.length(), lP: dP.length(), iM: inv(dM, ejeP), iP: inv(dP, ejeP) };
});
export const AGARRE = LADO.map((l, i) => l.agarre.clone().add(REPOSO[i ? 10 : 7]));
export const LARGO = { muslo: LADO[0].lM, pierna: LADO[0].lP, brazo: LADO[0].lB, ante: LADO[0].lA };
const iCapa = []; for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) { const P = (q, w) => REPOSO[CAPA0 + q * COLS + w], a = Math.min(f, FILAS - 2); iCapa.push(inv(P(a + 1, c).clone().sub(P(a, c)), P(f, 2).clone().sub(P(f, 0)))); }

// ---------------------------------------------------------------- poses
// cad: desplazamiento de cadera; c*: giros (rad) de cadera, espalda, pecho, cuello, cabeza
// mi/md: agarre de cada mano (espacio del pecho, relativo a su articulación); wi/wd: hacia dónde apunta lo que empuña; pi/pd: hacia dónde va el codo
// ti/td: tobillos (espacio del personaje); ri/rd: [cabeceo, giro] del pie; rot: volteo completo del cuerpo; ho: hombros encogidos [izq, der]
// qi/qd: cuánto se abre la rodilla respecto a donde apunta el pie
const ESQ = { cad: 3, cr: 3, er: 3, pr: 3, kr: 3, hr: 3, mi: 3, wi: 3, pi: 3, md: 3, wd: 3, pd: 3, ti: 3, ri: 2, td: 3, rd: 2, rot: 3, ho: 2, qi: 1, qd: 1 };
export const OFS = {}; let _o = 0; for (const k in ESQ) { OFS[k] = _o; _o += ESQ[k]; }
export const TAM = _o;
const NEUTRA = {
  cad: [0, 0, 0], cr: [0, 0, 0], er: [0, 0, 0], pr: [0, 0, 0], kr: [0, 0, 0], hr: [0, 0, 0],
  mi: [0.27, -0.44, 0.09], wi: [0, 0, 1], pi: [0.5, 0, -1], md: [-0.27, -0.44, 0.09], wd: [0, 0, 1], pd: [-0.5, 0, -1],
  ti: [0.115, 0.085, 0.0], ri: [0, 0.18], td: [-0.115, 0.085, 0.0], rd: [0, -0.18], rot: [0, 0, 0], ho: [0, 0], qi: [0], qd: [0],
};
export function pose(o = {}, sobre = null) {
  const a = new Float32Array(TAM); if (sobre) a.set(sobre); else for (const k in ESQ) a.set(NEUTRA[k], OFS[k]);
  for (const k in o) a.set(o[k], OFS[k]);
  return a;
}
export function mezclaPose(sal, a, b, t) { for (let i = 0; i < TAM; i++) sal[i] = a[i] + (b[i] - a[i]) * t; return sal; }

const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qRot = new THREE.Quaternion();
const _S = V(), _T = V(), _D = V(), _P = V(), _E = V(), _K = V(), _A = V(), _W = V(), _F = V(), _G = V(), UNO = V(1, 1, 1), _h = V(), _i = V(), _j = V(), _k = V(), _l = V();
const lee = (a, k, v) => v.set(a[OFS[k]], a[OFS[k] + 1], a[OFS[k] + 2]);
const giro = (a, k, q) => q.setFromEuler(_e.set(a[OFS[k]], a[OFS[k] + 1], a[OFS[k] + 2], 'YXZ'));

function dosHuesos(S, T, polo, l1, l2, codo, desde = 0.955) { // devuelve la articulación media; se estira con suavidad, sin bloquearse de golpe
  _D.subVectors(T, S); let d = _D.length(); const L = l1 + l2, da = L * desde, bl = L * (0.999 - desde), min = Math.abs(l1 - l2) + 0.03;
  let n = d > da ? da + bl * (1 - Math.exp(-(d - da) / bl)) : d; if (n < min) n = min; T.copy(S).addScaledVector(_D, n / (d || 1)); d = n;
  _D.subVectors(T, S).normalize();
  _P.copy(polo).addScaledVector(_D, -polo.dot(_D)); if (_P.lengthSq() < 1e-6) _P.set(0, 0, 1).addScaledVector(_D, -_D.z); _P.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return codo.copy(S).addScaledVector(_D, a).addScaledVector(_P, h);
}

const _dedos = new Float32Array(60), IDENT = new THREE.Matrix4(), HUESO1 = new THREE.Bone();
export class Esqueleto {
  constructor() {
    this.raiz = new THREE.Group();
    this.p = REPOSO.map((v) => v.clone()); this.q = REPOSO.map(() => new THREE.Quaternion());
    this.huesos = Array.from({ length: 17 }, () => ({ matrix: new THREE.Matrix4() })); // para colgar armas y flechas
    const e = this.esqueleto = new THREE.Skeleton(Array(NH).fill(HUESO1), Array(NH).fill(IDENT)); e.update = () => { this.vuelca(e.boneMatrices); if (e.boneTexture) e.boneTexture.needsUpdate = true; };
    this.cara = { par: 0, boca: 0, ox: 0, oy: 0 }; // párpados 0..1, boca 0..1, mirada en radianes (izquierda, abajo)
    this.mano = [0, 1].map(() => ({ q: Float32Array.from(MANO.q.suelta), p: new Float32Array(45), v: true, n: 'suelta' }));
    this.tela = { w: new Float32Array(FILAS * COLS * 3), a: new Float32Array(FILAS * COLS * 3), ini: false, resto: 0, x: 0, z: 0 }; this.fal = new Float32Array(4); this.falV = new Float32Array(4); this.conCapa = true; this.art = null; this.libre = [false, false]; this.pasea = 0; this.mun = [0, 1].map(() => ({ d: V(0, 0, 0), v: V(0, 0, 0), ini: false })); this.vida = Float32Array.from({ length: 12 }, () => Math.random()); this.tVida = Math.random() * 50;
    this.dobla = [0, 0]; // muñecas vencidas hacia atrás, para empujar con la palma
   
    this.actual = pose(); this.aplica(this.actual);
  }
  // Lleva los dedos hacia un gesto (suelta, puno, cerrada, abierta, indice, cuerda)
  gesto(s, n, k = 1) { const M = this.mano[s]; const viva = GENTE.on && n === 'suelta'; if (M.n === n && M.v === false && !viva) return; const o = viva ? this.dedos(s) : MANO.q[n], q = M.q; let dif = 0; for (let i = 0; i < 60; i += 4) { const sg = q[i] * o[i] + q[i + 1] * o[i + 1] + q[i + 2] * o[i + 2] + q[i + 3] * o[i + 3] < 0 ? -1 : 1; let l = 0; for (let c = 0; c < 4; c++) { const d = o[i + c] * sg - q[i + c]; dif += Math.abs(d); q[i + c] += d * k; l += q[i + c] ** 2; } l = 1 / Math.sqrt(l); for (let c = 0; c < 4; c++) q[i + c] *= l; } M.n = n; M.v = true; if (dif < 0.002) M.fin = true; else M.fin = false; }

  // Mano relajada: cada dedo cae un poco distinto y se acomoda de vez en cuando
  dedos(s) { const A = MANO.q.suelta, B = MANO.q.puno, o = _dedos, V0 = this.vida, t = this.tVida; for (let f = 0; f < 5; f++) { const c = (f ? 0.11 + 0.050 * f : 0.10) + 0.13 * (V0[(f + s * 5) % 12] - 0.35) + 0.05 * Math.sin(t * (0.35 + 0.11 * f) + V0[f + 5] * 6.28 + s * 2); for (let j = 0; j < 3; j++) { const i = (f * 3 + j) * 4; let d = 0, l = 0; for (let k = 0; k < 4; k++) d += A[i + k] * B[i + k]; const g = d < 0 ? -1 : 1; for (let k = 0; k < 4; k++) { o[i + k] = A[i + k] + (B[i + k] * g - A[i + k]) * c; l += o[i + k] ** 2; } l = 1 / Math.sqrt(l); for (let k = 0; k < 4; k++) o[i + k] *= l; } } return o; }

  // Aplica una pose (Float32Array).
  aplica(a, dt = 0, viento = 0) {
    const p = this.p, q = this.q, R = REPOSO;
    giro(a, 'rot', _qRot);
    lee(a, 'cad', _T); p[0].copy(R[0]).add(_T); giro(a, 'cr', q[0]);
    const hijo = (i, padre, clave) => { _A.subVectors(R[i], R[padre]).applyQuaternion(q[padre]); p[i].copy(p[padre]).add(_A); if (clave) giro(a, clave, _q), q[i].copy(q[padre]).multiply(_q); else q[i].copy(q[padre]); };
    hijo(1, 0, 'er'); hijo(2, 1, 'pr'); hijo(3, 2, 'kr'); hijo(4, 3, 'hr');
    // brazos
    for (let s = 0; s < 2; s++) {
      const L = LADO[s], b = s ? 8 : 5, cl = 17 + s, sg = s ? -1 : 1;
      // la clavícula acompaña: sube al levantar el brazo y avanza al alargarlo
      lee(a, s ? 'md' : 'mi', _G); _S.subVectors(R[b], R[2]); _D.subVectors(_G, _S); const l = _D.length() || 1, al = Math.min(1, l / 0.55), up = _D.y / l, ad = _D.z / l, cr = -sg * _D.x / l;
      const sube = 0.42 * sm(-0.35, 0.95, up) * al + a[OFS.ho + s], av = al * (0.30 * Math.max(0, ad) - 0.16 * Math.max(0, -ad) + 0.22 * Math.max(0, cr));
      _A.subVectors(R[cl], R[2]).applyQuaternion(q[2]); p[cl].copy(p[2]).add(_A); q[cl].copy(q[2]).multiply(_q.setFromEuler(_e.set(0, -sg * av, sg * sube, 'YXZ')));
      _S.subVectors(R[b], R[cl]); if (this.ancho) _S.x *= this.ancho; _S.applyQuaternion(q[cl]).add(p[cl]); p[b].copy(_S); // ancho: hombros más estrechos
      _G.applyQuaternion(q[2]).add(p[2]);
      lee(a, s ? 'wd' : 'wi', _W).applyQuaternion(q[2]).normalize();
      lee(a, s ? 'pd' : 'pi', _K).applyQuaternion(q[2]);
      const qm = q[b + 2]; _F.subVectors(_G, _S).normalize();
      for (let it = 0; it < 3; it++) {
        _A.copy(_F).addScaledVector(_W, -_F.dot(_W)); if (_A.lengthSq() < 0.02) _A.set(0, -1, 0).addScaledVector(_W, _W.y); _A.normalize(); if (this.dobla[s]) _A.applyAxisAngle(_W, sg * this.dobla[s]); // la mano sigue al antebrazo, el arma manda
        base(_A, _W, qm).multiply(L.iManoArma); if (GENTE.on && !this.firme) this.muneca(s, qm, _F); /* firme: los brazos de quien juega, donde manda el arma */
        _T.copy(L.agarre).applyQuaternion(qm); _T.subVectors(_G, _T);
        dosHuesos(_S, _T, _K, L.lB, L.lA, _E); _F.subVectors(_T, _E).normalize();
      }
      p[b + 1].copy(_E); p[b + 2].copy(_T);
      _D.subVectors(_E, _S); _P.crossVectors(_D, _K); base(_D, _P, q[b]).multiply(L.iB);
      _D.subVectors(_T, _E); base(_D, _P, q[b + 1]).multiply(L.iA);
      if (GENTE.on && dt > 0) this.pende(s, dt); this.torsion(s);
    }
    // piernas
    for (let s = 0; s < 2; s++) {
      const L = LADO[s], b = s ? 14 : 11, r = OFS[s ? 'rd' : 'ri'];
      _S.subVectors(R[b], R[0]).applyQuaternion(q[0]).add(p[0]); p[b].copy(_S);
      lee(a, s ? 'td' : 'ti', _T);
      q[b + 2].setFromEuler(_e.set(a[r], a[r + 1], 0, 'YXZ'));
      _K.set(Math.sin(a[r + 1]) + (s ? -0.10 : 0.10), 0.25, Math.cos(a[r + 1]));
      const ab = a[OFS.qi + s]; if (ab) _K.applyQuaternion(_q.setFromAxisAngle(_D.subVectors(_T, _S).normalize(), ab));
      dosHuesos(_S, _T, _K, L.lM, L.lP, _E, GENTE.on ? 0.984 : 0.955); p[b + 1].copy(_E); p[b + 2].copy(_T);
      _D.subVectors(_E, _S); _P.crossVectors(_D, _K); base(_D, _P, q[b]).multiply(L.iM);
      _D.subVectors(_T, _E); base(_D, _P, q[b + 1]).multiply(L.iP); if (GENTE.on) this.repartoP(s, a[r]);
    }
    if (a[OFS.rot] || a[OFS.rot + 1] || a[OFS.rot + 2]) for (let i = 0; i < 19; i++) { p[i].applyQuaternion(_qRot); q[i].premultiply(_qRot); }
    this.actual = a; this.termina(dt, viento);
  }
  // La muñeca no se quiebra: por encima de lo que da de sí cede con suavidad, y la mano que no lleva nada sigue al antebrazo
  muneca(s, qm, ante) {
    const L = LADO[s]; _h.copy(L.dir).applyQuaternion(qm); const co = Math.max(-1, Math.min(1, _h.dot(ante))), an = Math.acos(co); if (an < 0.02) return; _j.crossVectors(_h, ante); if (_j.lengthSq() < 1e-8) return; _j.normalize();
    const de = Math.abs(_k.copy(L.palma).applyQuaternion(qm).dot(_j)), li = this.libre[s], lim = mixn(li ? 0.72 : 1.02, li ? 0.26 : 0.58, de * de) + this.dobla[s], a0 = lim * 0.45, x = an * (li ? 0.72 - 0.46 * this.pasea : 1), r = x < a0 ? x : a0 + (lim - a0) * (1 - Math.exp(-(x - a0) / (lim - a0))); qm.premultiply(_q.setFromAxisAngle(_j, an - r));
  }
  // La mano suelta tiene peso: llega un poco después que el brazo y se asienta
  pende(s, dt) {
    const M = this.mun[s], b = s ? 10 : 7, qm = this.q[b]; _h.copy(LADO[s].dir).applyQuaternion(qm); if (!M.ini || dt > 0.2) { M.d.copy(_h); M.v.set(0, 0, 0); M.ini = true; return; }
    const w = this.libre[s] ? 15 : 34, z = this.libre[s] ? 0.62 : 0.9, n = Math.max(1, Math.ceil(dt * 90)), h = dt / n; for (let i = 0; i < n; i++) { _j.subVectors(_h, M.d).multiplyScalar(w * w).addScaledVector(M.v, -2 * z * w); M.v.addScaledVector(_j, h); M.d.addScaledVector(M.v, h); } M.d.normalize();
    _j.crossVectors(_h, M.d); const an = Math.atan2(_j.length(), _h.dot(M.d)); if (an < 1e-4) return; const mx = this.libre[s] ? 0.42 : 0.14, r = mx * Math.tanh(an / mx); qm.premultiply(_q.setFromAxisAngle(_j.normalize(), r));
  }
  // Cuánto gira y dobla cada articulación, para que la piel lo reparta (ver gente.js)
  reparto(s, ang) {
    if (!this.art) return; const L = LADO[s], b = s ? 8 : 5, q = this.q, p = this.p, A = this.art[s]; A.x = ang;
    A.y = this.rueda(L.uB, q[17 + s], q[b], _h.subVectors(p[b + 1], p[b]).normalize()); _j.subVectors(p[b + 2], p[b + 1]).normalize(); A.z = Math.acos(Math.max(-1, Math.min(1, _h.dot(_j))));
  }
  repartoP(s, cab) { if (!this.art) return; const L = LADO[s], b = s ? 14 : 11, q = this.q, p = this.p, A = this.art[2 + s]; A.y = this.rueda(L.uM, q[0], q[b], _h.subVectors(p[b + 1], p[b]).normalize()); _j.subVectors(p[b + 2], p[b + 1]).normalize(); A.z = Math.acos(Math.max(-1, Math.min(1, _h.dot(_j)))); A.x = -Math.max(0, Math.min(0.95, cab * 0.95)); A.w = sm(0.08, 0.6, cab); }
  // giro sobre su propio eje de un hueso respecto a su padre, descontado el balanceo
  rueda(u, qp, qh, dir) { _k.copy(u).applyQuaternion(qp); _q.setFromUnitVectors(_k, dir); _l.set(0, 0, 1).addScaledVector(u, -u.z).normalize(); _i.copy(_l).applyQuaternion(qp).applyQuaternion(_q); _l.applyQuaternion(qh); const a = Math.atan2(_k.crossVectors(_i, _l).dot(dir), _i.dot(_l)); return Math.max(-1.9, Math.min(1.9, a)); }
  torsion(s) { // el antebrazo acompaña parte del giro de la muñeca
    const L = LADO[s], b = s ? 8 : 5, q = this.q, p = this.p; _D.subVectors(p[b + 2], p[b + 1]).normalize(); _A.copy(L.palma).applyQuaternion(q[b + 1]); _W.copy(L.palma).applyQuaternion(q[b + 2]);
    _W.addScaledVector(_D, -_W.dot(_D)).normalize(); _A.addScaledVector(_D, -_A.dot(_D)).normalize();
    const ang = Math.atan2(_P.crossVectors(_A, _W).dot(_D), _A.dot(_W)); q[b + 1].premultiply(_q.setFromAxisAngle(_D, ang * 0.55)); if (GENTE.on) this.reparto(s, ang);
  }
  // Orienta los huesos a partir de posiciones dadas (muñeco de física)
  brazoDe(s, polo) { if (this.art) this.art[s].set(0, 0, 0, 0); const L = LADO[s], b = s ? 8 : 5, p = this.p, q = this.q; _D.subVectors(p[b + 1], p[b]); _P.crossVectors(_D, polo); base(_D, _P, q[b]).multiply(L.iB); _D.subVectors(p[b + 2], p[b + 1]); base(_D, _P, q[b + 1]).multiply(L.iA); }
  piernaDe(s, polo) { if (this.art) this.art[2 + s].set(0, 0, 0, 0); const L = LADO[s], b = s ? 14 : 11, p = this.p, q = this.q; _D.subVectors(p[b + 1], p[b]); _P.crossVectors(_D, polo); base(_D, _P, q[b]).multiply(L.iM); _D.subVectors(p[b + 2], p[b + 1]); base(_D, _P, q[b + 1]).multiply(L.iP); }

  // Todo lo que cuelga del cuerpo ya colocado: cara, dedos, falda, capa.
  termina(dt, viento = 0) {
    this.tVida += dt;
    const p = this.p, q = this.q, R = REPOSO, C = this.cara;
    for (let i = 19; i < 23; i++) { _A.subVectors(R[i], R[4]).applyQuaternion(q[4]); p[i].copy(p[4]).add(_A); }
    q[19].copy(q[4]).multiply(_q.setFromAxisAngle(EX, Math.min(0.62, C.par * 0.62 + Math.max(-0.10, C.oy * 0.55)))); q[20].copy(q[4]).multiply(_q.setFromAxisAngle(EX, C.boca * 0.30));
    _q.setFromEuler(_e.set(C.oy, C.ox, 0, 'YXZ')); q[21].copy(q[4]).multiply(_q); q[22].copy(q[21]);
    for (let s = 0; s < 2; s++) { // dedos
      const M = this.mano[s], h = s ? 10 : 7, qh = q[h], ph = p[h], sg = s ? -1 : 1, D = DEDO0[s], P0 = MANO.p, m = R0.muneca;
      if (M.v) { for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) { const i = f * 3 + j, r = P0[i]; if (!j) _A.set(r[0] - m[0], r[1] - m[1], r[2] - m[2]); else { const k = i - 1, a = P0[k]; _A.set(r[0] - a[0], r[1] - a[1], r[2] - a[2]).applyQuaternion(_q.fromArray(M.q, k * 4)); _A.x += M.p[k * 3]; _A.y += M.p[k * 3 + 1]; _A.z += M.p[k * 3 + 2]; } _A.toArray(M.p, i * 3); } M.v = !M.fin; }
      for (let i = 0; i < 15; i++) { p[D + i].set(M.p[i * 3] * sg, M.p[i * 3 + 1], M.p[i * 3 + 2]).applyQuaternion(qh).add(ph); _q.set(M.q[i * 4], M.q[i * 4 + 1] * sg, M.q[i * 4 + 2] * sg, M.q[i * 4 + 3]); q[D + i].copy(qh).multiply(_q); }
    }
    this.falda(dt); if (this.conCapa) this.capa(dt, viento);
    for (let i = 0; i < 17; i++) this.huesos[i].matrix.compose(p[i], q[i], UNO);
  }
  falda(dt) { // cuatro paños con inercia que los muslos empujan
    const p = this.p, q = this.q, R = REPOSO; _q2.copy(q[0]).invert(); const F = this.fal, W = this.falV;
    _D.subVectors(p[12], p[11]).applyQuaternion(_q2); const a1 = Math.atan2(_D.z, Math.max(0.02, -_D.y)), l1 = Math.atan2(_D.x, Math.max(0.05, -_D.y)); _E.subVectors(p[15], p[14]).applyQuaternion(_q2); const a2 = Math.atan2(_E.z, Math.max(0.02, -_E.y)), l2 = Math.atan2(-_E.x, Math.max(0.05, -_E.y));
    _A.set(0, -1, 0).applyQuaternion(_q2); const gz = Math.atan2(_A.z, Math.max(0.15, -_A.y)), gx = Math.atan2(_A.x, Math.max(0.15, -_A.y)), lim = (v, m) => Math.max(-m, Math.min(m, v));
    const mx = Math.max(a1, a2), mn = Math.min(a1, a2), O0 = Math.max(mx * 0.93, lim(gz, 1.30)), O1 = Math.min(mn * 0.93, lim(gz, 1.30)), O2 = Math.max(l1 * 0.8, lim(gx, 0.8)), O3 = Math.max(l2 * 0.8, lim(-gx, 0.8));
    if (dt > 0) { const d = Math.min(dt, 0.033); let n = 0; for (const o of [O0, O1, O2, O3]) { W[n] += ((o - F[n]) * 210 - W[n] * 13) * d; F[n] += W[n] * d; n++; } } else { F[0] = O0; F[1] = O1; F[2] = O2; F[3] = O3; W.fill(0); }
    F[0] = Math.max(F[0], mx * 0.80, -0.05); F[1] = Math.min(F[1], mn * 0.80, 0.05); F[2] = Math.max(F[2], l1 * 0.6, -0.04); F[3] = Math.max(F[3], l2 * 0.6, -0.04);
    if (this.falD && GENTE.on) { const D = this.falD, k = dt > 0 ? 1 - Math.exp(-13 * dt) : 1, l0 = lim(gz, 1.30), f = (a) => Math.max(a * 0.93, l0 * 0.5, -0.05) - F[0], t = (a) => Math.min(a * 0.93, l0 * 0.5, 0.05) - F[1]; D.x += (Math.min(0, f(a1)) * 0.75 - D.x) * k; D.y += (Math.min(0, f(a2)) * 0.75 - D.y) * k; D.z += (Math.max(0, t(a1)) * 0.75 - D.z) * k; D.w += (Math.max(0, t(a2)) * 0.75 - D.w) * k; }
    for (let i = 0; i < 4; i++) { const k = 23 + i; _A.subVectors(R[k], R[0]).applyQuaternion(q[0]); p[k].copy(p[0]).add(_A); q[k].copy(q[0]).multiply(i < 2 ? _q.setFromAxisAngle(EX, -F[i]) : _q.setFromAxisAngle(EZ, i === 2 ? F[2] : -F[3])); }
  }
  capa(dt, viento) { // tela de 3 x 4 puntos: hereda el movimiento del cuerpo en el mundo y choca con él
    const T = this.tela, W = T.w, A = T.a, r = this.raiz, g = r.rotation.y, c = Math.cos(g), s = Math.sin(g), e = r.scale.x || 1, X = r.position, p = this.p, q = this.q, R = REPOSO, N = FILAS * COLS;
    const aM = (v, i, w) => { w[i] = X.x + e * (v.x * c + v.z * s); w[i + 1] = X.y + e * v.y; w[i + 2] = X.z + e * (-v.x * s + v.z * c); }, aL = (i, v) => { const x = (W[i] - X.x) / e, y = (W[i + 1] - X.y) / e, z = (W[i + 2] - X.z) / e; return v.set(x * c - z * s, y, x * s + z * c); };
    const salto = Math.hypot(X.x - T.x, X.z - T.z) > 1.2; T.x = X.x; T.z = X.z;
    if (!T.ini || salto) { for (let i = 0; i < N; i++) { _A.subVectors(R[CAPA0 + i], R[2]).applyQuaternion(q[2]).add(p[2]); aM(_A, i * 3, W); } A.set(W); T.ini = true; }
    for (let i = 0; i < COLS; i++) { _A.subVectors(R[CAPA0 + i], R[2]).applyQuaternion(q[2]).add(p[2]); aM(_A, i * 3, W); }
    if (dt > 0) {
      T.resto = Math.min(0.05, T.resto + dt); const h = 1 / 60, roce = GENTE.on ? 0.976 : 0.955, pesa = GENTE.on ? -9.2 : -7.6;
      while (T.resto >= h) {
        T.resto -= h; T.t = (T.t || 0) + h; const wx = Math.sin(T.t * 1.7 + X.x) * viento * 1.6, wz = (0.6 + Math.sin(T.t * 2.3 + X.z * 0.7)) * viento * 1.4;
        for (let i = COLS * 3; i < N * 3; i += 3) { const f = i / 3 / COLS | 0; for (let k = 0; k < 3; k++) { const v = (W[i + k] - A[i + k]) * roce; A[i + k] = W[i + k]; W[i + k] += Math.max(-0.12, Math.min(0.12, v)) + (k === 1 ? pesa : k ? wz * f * 0.5 : wx * f * 0.5) * h * h; } }
        for (let it = 0; it < 3; it++) {
          const une = (i, j, l, fijo, soloMax) => { const a = i * 3, b = j * 3, dx = W[b] - W[a], dy = W[b + 1] - W[a + 1], dz = W[b + 2] - W[a + 2], d = Math.hypot(dx, dy, dz) || 1e-5; if (soloMax && d < l) return; const m = (d - l) / d, wa = fijo ? 0 : 0.5, wb = fijo ? 1 : 0.5; W[a] += dx * m * wa; W[a + 1] += dy * m * wa; W[a + 2] += dz * m * wa; W[b] -= dx * m * wb; W[b + 1] -= dy * m * wb; W[b + 2] -= dz * m * wb; };
          for (let f = 1; f < FILAS; f++) for (let k = 0; k < COLS; k++) { const i = f * COLS + k; une(i - COLS, i, R[CAPA0 + i].distanceTo(R[CAPA0 + i - COLS]) * e, f === 1); if (k) une(i - 1, i, R[CAPA0 + i].distanceTo(R[CAPA0 + i - 1]) * e, false); if (k === 2) une(i - 2, i, R[CAPA0 + i].distanceTo(R[CAPA0 + i - 2]) * e * 0.8, false); }
          for (let i = COLS; i < N; i++) { // el cuerpo empuja la tela hacia fuera
            aL(i * 3, _A); let mueve = false; const cuerpo = (P, Q, r1, r2) => { _D.subVectors(Q, P); const t = Math.max(0, Math.min(1, _E.subVectors(_A, P).dot(_D) / (_D.lengthSq() || 1))); _E.copy(P).addScaledVector(_D, t); _P.subVectors(_A, _E); const d = _P.length(), rr = r1 + (r2 - r1) * t; if (d < rr) { _A.addScaledVector(_P, (rr - d) / (d || 1)); mueve = true; } };
            { // tronco con coraza y falda: elipses por alturas, para que el manto caiga por fuera
              const ax = p[2].x - p[0].x, ay = Math.max(0.05, p[2].y - p[0].y), az = p[2].z - p[0].z, t = (_A.y - p[0].y) / ay, al = _A.y - p[0].y; if (al > -0.42 && t < 1.9) { const f = al < 0 ? Math.pow(Math.min(1, -al / 0.50), 0.74) : 0, k = Math.max(0, Math.min(1, t)), rx = 0.200 + 0.068 * f + 0.022 * k, rz = 0.158 + 0.075 * f + 0.014 * k, cx = p[0].x + ax * Math.max(0, t), cz = p[0].z + az * Math.max(0, t) + (al < 0 ? 0.012 : 0), dx = _A.x - cx, dz = _A.z - cz, d = Math.hypot(dx / rx, dz / rz) || 1e-3; if (d < 1) { _A.x = cx + dx / d; _A.z = cz + dz / d; mueve = true; } }
            } cuerpo(p[11], p[12], 0.125, 0.085); cuerpo(p[14], p[15], 0.125, 0.085); if (i >= 2 * COLS) { cuerpo(p[12], p[13], 0.085, 0.07); cuerpo(p[15], p[16], 0.085, 0.07); } if (_A.y < 0.03) { _A.y = 0.03; mueve = true; } if (mueve) aM(_A, i * 3, W);
          }
        }
      }
    }
    for (let i = 0; i < N; i++) aL(i * 3, p[CAPA0 + i]);
    for (let f = 0; f < FILAS; f++) for (let k = 0; k < COLS; k++) { const i = CAPA0 + f * COLS + k, a = Math.min(f, FILAS - 2) * COLS + CAPA0 + k; _D.subVectors(p[a + COLS], p[a]); if (f > 0 && f < FILAS - 1) _D.add(_E.subVectors(p[a], p[a - COLS])); _W.subVectors(p[CAPA0 + f * COLS + 2], p[CAPA0 + f * COLS]); base(_D, _W, q[i]).multiply(iCapa[f * COLS + k]); }
  }
  // Escribe las matrices de los huesos: giro y traslación menos el reposo.
  vuelca(m) {
    const p = this.p, q = this.q, R = REPOSO;
    for (let i = 0, o = 0; i < NH; i++, o += 16) { const { x, y, z, w } = q[i], P = p[i], r = R[i], a = 1 - 2 * (y * y + z * z), b = 2 * (x * y + w * z), c = 2 * (x * z - w * y), d = 2 * (x * y - w * z), e = 1 - 2 * (x * x + z * z), f = 2 * (y * z + w * x), g = 2 * (x * z + w * y), h = 2 * (y * z - w * x), k = 1 - 2 * (x * x + y * y); m[o] = a; m[o + 1] = b; m[o + 2] = c; m[o + 3] = 0; m[o + 4] = d; m[o + 5] = e; m[o + 6] = f; m[o + 7] = 0; m[o + 8] = g; m[o + 9] = h; m[o + 10] = k; m[o + 11] = 0; m[o + 12] = P.x - (a * r.x + d * r.y + g * r.z); m[o + 13] = P.y - (b * r.x + e * r.y + h * r.z); m[o + 14] = P.z - (c * r.x + f * r.y + k * r.z); m[o + 15] = 1; }
  }
}
void EY;
