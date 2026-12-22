// Esqueleto con cinemática inversa: las poses dicen dónde están manos y pies,
// y brazos y piernas se resuelven solos.
import * as THREE from '../../vendor/three.min.js';

export const HUESOS = ['cadera', 'espalda', 'pecho', 'cuello', 'cabeza', 'brazoI', 'anteI', 'manoI', 'brazoD', 'anteD', 'manoD', 'musloI', 'piernaI', 'pieI', 'musloD', 'piernaD', 'pieD', 'capaA', 'capaB'];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const HOMBRO = V(0.185, 1.425, -0.015), CODO = V(0.368, 1.207, -0.022), MUNECA = V(0.533, 1.008, 0.0);
const MUSLO = V(0.095, 0.92, 0), RODILLA = V(0.112, 0.50, 0.012), TOBILLO = V(0.118, 0.085, -0.015);
const esp = (v) => V(-v.x, v.y, v.z);
export const REPOSO = [V(0, 0.96, 0), V(0, 1.08, 0), V(0, 1.26, -0.005), V(0, 1.49, -0.015), V(0, 1.575, 0.0),
  HOMBRO, CODO, MUNECA, esp(HOMBRO), esp(CODO), esp(MUNECA), MUSLO, RODILLA, TOBILLO, esp(MUSLO), esp(RODILLA), esp(TOBILLO), V(0, 1.32, -0.15), V(0, 0.80, -0.24)];
const INVERSAS = REPOSO.map((p) => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));

// Base ortonormal (dirección, eje) -> cuaternión
const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
const base = (dir, eje, q) => { _x.copy(dir).normalize(); _y.copy(eje).addScaledVector(_x, -eje.dot(_x)); if (_y.lengthSq() < 1e-8) _y.set(_x.y, -_x.x, 0.01).addScaledVector(_x, 0); _y.normalize(); _z.crossVectors(_x, _y); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
const inv = (dir, eje) => base(dir, eje, new THREE.Quaternion()).invert();

const LADO = [1, -1].map((s) => {
  const h = V(HOMBRO.x * s, HOMBRO.y, HOMBRO.z), c = V(CODO.x * s, CODO.y, CODO.z), m = V(MUNECA.x * s, MUNECA.y, MUNECA.z);
  const dB = c.clone().sub(h), dA = m.clone().sub(c), polo = V(0.35 * s, 0, -1), ejeB = V().crossVectors(dB, polo);
  const dir = dA.clone().normalize(), palma = V(dir.y * s, -dir.x * s, 0).normalize();
  // agarre: 8,3 cm por delante de la muñeca y 3 cm hacia la palma; el arma apunta a +z
  const agarre = dir.clone().multiplyScalar(0.083).addScaledVector(palma, 0.030);
  const mu = V(MUSLO.x * s, MUSLO.y, MUSLO.z), ro = V(RODILLA.x * s, RODILLA.y, RODILLA.z), to = V(TOBILLO.x * s, TOBILLO.y, TOBILLO.z);
  const dM = ro.clone().sub(mu), dP = to.clone().sub(ro), ejeP = V().crossVectors(V(0, -1, 0), V(0, 0, 1));
  return {
    lB: dB.length(), lA: dA.length(), iB: inv(dB, ejeB), iA: inv(dA, ejeB), iManoArma: inv(dA, V(0, 0, 1)), agarre, palma,
    lM: dM.length(), lP: dP.length(), iM: inv(dM, ejeP), iP: inv(dP, ejeP),
  };
});
export const AGARRE = LADO.map((l, i) => l.agarre.clone().add(REPOSO[i ? 10 : 7]));

// ---------------------------------------------------------------- poses
// cad: desplazamiento de cadera; c*: giros (rad) de cadera, espalda, pecho, cuello, cabeza
// mi/md: agarre de cada mano (espacio del pecho, relativo a su articulación); wi/wd: hacia dónde apunta lo que empuña; pi/pd: hacia dónde va el codo
// ti/td: tobillos (espacio del personaje); ri/rd: [cabeceo, giro] del pie; rot: volteo completo del cuerpo (caídas)
const ESQ = { cad: 3, cr: 3, er: 3, pr: 3, kr: 3, hr: 3, mi: 3, wi: 3, pi: 3, md: 3, wd: 3, pd: 3, ti: 3, ri: 2, td: 3, rd: 2, rot: 3 };
export const OFS = {}; let _o = 0; for (const k in ESQ) { OFS[k] = _o; _o += ESQ[k]; }
export const TAM = _o;
const NEUTRA = {
  cad: [0, 0, 0], cr: [0, 0, 0], er: [0, 0, 0], pr: [0, 0, 0], kr: [0, 0, 0], hr: [0, 0, 0],
  mi: [0.27, -0.44, 0.09], wi: [0, 0, 1], pi: [0.5, 0, -1], md: [-0.27, -0.44, 0.09], wd: [0, 0, 1], pd: [-0.5, 0, -1],
  ti: [0.115, 0.085, 0.0], ri: [0, 0.18], td: [-0.115, 0.085, 0.0], rd: [0, -0.18], rot: [0, 0, 0],
};
export function pose(o = {}, sobre = null) {
  const a = new Float32Array(TAM); if (sobre) a.set(sobre); else for (const k in ESQ) a.set(NEUTRA[k], OFS[k]);
  for (const k in o) a.set(o[k], OFS[k]);
  return a;
}
export function mezclaPose(sal, a, b, t) { for (let i = 0; i < TAM; i++) sal[i] = a[i] + (b[i] - a[i]) * t; return sal; }

const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qRot = new THREE.Quaternion();
const _S = V(), _T = V(), _D = V(), _P = V(), _E = V(), _K = V(), _A = V(), _W = V(), _F = V(), _G = V(), UNO = V(1, 1, 1);
const lee = (a, k, v) => v.set(a[OFS[k]], a[OFS[k] + 1], a[OFS[k] + 2]);
const giro = (a, k, q) => q.setFromEuler(_e.set(a[OFS[k]], a[OFS[k] + 1], a[OFS[k] + 2], 'YXZ'));

function dosHuesos(S, T, polo, l1, l2, codo) { // devuelve la articulación media
  _D.subVectors(T, S); let d = _D.length(); const max = (l1 + l2) * 0.9995, min = Math.abs(l1 - l2) + 0.02;
  if (d > max) { T.copy(S).addScaledVector(_D, max / d); d = max; } else if (d < min) { T.copy(S).addScaledVector(_D, min / (d || 1)); d = min; }
  _D.subVectors(T, S).normalize();
  _P.copy(polo).addScaledVector(_D, -polo.dot(_D)); if (_P.lengthSq() < 1e-6) _P.set(0, 0, 1).addScaledVector(_D, -_D.z); _P.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return codo.copy(S).addScaledVector(_D, a).addScaledVector(_P, h);
}

export class Esqueleto {
  constructor() {
    this.raiz = new THREE.Group();
    this.p = REPOSO.map((v) => v.clone()); this.q = REPOSO.map(() => new THREE.Quaternion());
    this.huesos = HUESOS.map((n) => { const b = new THREE.Bone(); b.name = n; b.matrixAutoUpdate = false; this.raiz.add(b); return b; });
    this.esqueleto = new THREE.Skeleton(this.huesos, INVERSAS.map((m) => m.clone()));
    this.capa = { a: 0, va: 0, b: 0, vb: 0 };
    this.actual = pose(); this.aplica(this.actual);
  }

  // Aplica una pose (Float32Array). piernas=false deja las piernas sin calcular (brazos en primera persona).
  aplica(a, dt = 0, viento = 0, velocidad = 0) {
    const p = this.p, q = this.q, R = REPOSO;
    giro(a, 'rot', _qRot);
    lee(a, 'cad', _T); p[0].copy(R[0]).add(_T); giro(a, 'cr', q[0]);
    const hijo = (i, padre, clave) => { _A.subVectors(R[i], R[padre]).applyQuaternion(q[padre]); p[i].copy(p[padre]).add(_A); if (clave) giro(a, clave, _q), q[i].copy(q[padre]).multiply(_q); else q[i].copy(q[padre]); };
    hijo(1, 0, 'er'); hijo(2, 1, 'pr'); hijo(3, 2, 'kr'); hijo(4, 3, 'hr');
    // brazos
    for (let s = 0; s < 2; s++) {
      const L = LADO[s], b = s ? 8 : 5;
      _S.subVectors(R[b], R[2]).applyQuaternion(q[2]).add(p[2]); p[b].copy(_S);
      lee(a, s ? 'md' : 'mi', _G).applyQuaternion(q[2]).add(p[2]);
      lee(a, s ? 'wd' : 'wi', _W).applyQuaternion(q[2]).normalize();
      lee(a, s ? 'pd' : 'pi', _K).applyQuaternion(q[2]);
      const qm = q[b + 2]; _F.subVectors(_G, _S).normalize();
      for (let it = 0; it < 3; it++) {
        base(_F, _W, qm).multiply(L.iManoArma); // la mano sigue al antebrazo, el arma manda
        // reconstruye con el eje del arma exacto
        _x.copy(_W); _A.copy(_F).addScaledVector(_x, -_F.dot(_x)); if (_A.lengthSq() < 0.02) _A.set(0, -1, 0).addScaledVector(_x, _x.y); _A.normalize();
        base(_A, _W, qm).multiply(L.iManoArma);
        _T.copy(L.agarre).applyQuaternion(qm); _T.subVectors(_G, _T);
        dosHuesos(_S, _T, _K, L.lB, L.lA, _E); _F.subVectors(_T, _E).normalize();
      }
      p[b + 1].copy(_E); p[b + 2].copy(_T);
      _D.subVectors(_E, _S); _P.crossVectors(_D, _K); base(_D, _P, q[b]).multiply(L.iB);
      _D.subVectors(_T, _E); base(_D, _P, q[b + 1]).multiply(L.iA);
      // el antebrazo acompaña la mitad de la torsión de la muñeca
      _A.copy(L.palma).applyQuaternion(q[b + 1]); _W.copy(L.palma).applyQuaternion(qm); _D.normalize();
      _W.addScaledVector(_D, -_W.dot(_D)).normalize(); _A.addScaledVector(_D, -_A.dot(_D)).normalize();
      const ang = Math.atan2(_P.crossVectors(_A, _W).dot(_D), _A.dot(_W)); q[b + 1].premultiply(_q.setFromAxisAngle(_D, ang * 0.55));
    }
    // piernas
    for (let s = 0; s < 2; s++) {
      const L = LADO[s], b = s ? 14 : 11, r = OFS[s ? 'rd' : 'ri'];
      _S.subVectors(R[b], R[0]).applyQuaternion(q[0]).add(p[0]); p[b].copy(_S);
      lee(a, s ? 'td' : 'ti', _T);
      q[b + 2].setFromEuler(_e.set(a[r], a[r + 1], 0, 'YXZ'));
      _K.set(Math.sin(a[r + 1]) + (s ? -0.12 : 0.12), 0.25, Math.cos(a[r + 1]));
      dosHuesos(_S, _T, _K, L.lM, L.lP, _E); p[b + 1].copy(_E); p[b + 2].copy(_T);
      _D.subVectors(_E, _S); _P.crossVectors(_D, _K); base(_D, _P, q[b]).multiply(L.iM);
      _D.subVectors(_T, _E); base(_D, _P, q[b + 1]).multiply(L.iP);
    }
    // capa: dos muelles amortiguados
    const c = this.capa;
    if (dt > 0) {
      const d = Math.min(dt, 0.04), obj = 0.10 + velocidad * 0.13 + viento * 0.12;
      c.va += ((obj - c.a) * 40 - c.va * 7) * d; c.a += c.va * d; c.vb += ((c.a * 0.7 - c.b) * 30 - c.vb * 5) * d; c.b += c.vb * d;
    }
    hijo(17, 2, null); q[17].multiply(_q.setFromAxisAngle(_x.set(1, 0, 0), c.a)); hijo(18, 17, null); q[18].multiply(_q.setFromAxisAngle(_x.set(1, 0, 0), c.b));

    const cae = a[OFS.rot] || a[OFS.rot + 1] || a[OFS.rot + 2];
    for (let i = 0; i < this.huesos.length; i++) {
      if (cae) { p[i].applyQuaternion(_qRot); q[i].premultiply(_qRot); }
      this.huesos[i].matrix.compose(p[i], q[i], UNO); this.huesos[i].matrixWorldNeedsUpdate = true;
    }
    this.actual = a;
  }
}
