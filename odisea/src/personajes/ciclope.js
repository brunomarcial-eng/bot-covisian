// Polifemo: el mismo esqueleto que los hombres, casi cuatro veces mayor, con un solo ojo en el centro y una quijada
// que se descuelga al rugir. Las piezas esculpidas (tools/ciclope.mjs) se cargan solo al entrar en el canto quinto.
import * as THREE from '../../vendor/three.min.js';
import { Esqueleto, REPOSO } from './esqueleto.js';
import { creaPersonaje, sumaPiezas, VESTUARIO } from './modelo.js';
export const TAM_CICLOPE = 3.85;
let O = null, Q = null, lista = null;
export const cargaCiclope = () => (lista ||= (async () => { const m = await import('../datos/ciclope.js'); O = new THREE.Vector3(...m.OJO); Q = new THREE.Vector3(...m.QUIJADA); await sumaPiezas(m.PARTES, m.BIN); })());
const CUERPO = ['cic_cuerpo', 'cic_manoI', 'cic_manoD', 'cic_pieI', 'cic_pieD', 'cic_cabeza', 'cic_dientesA', 'cic_dientesB', 'cic_encias', 'cic_lengua', 'cic_faldon', 'cic_zalea', 'cic_soga', 'cic_correas', 'cic_collar', 'cic_cuernos', 'cic_cencerro', 'cic_barba', 'cic_melena', 'cic_cejas', 'cic_vello', 'cic_vellon'], PAL = { 0: '#9c7357', 1: '#aaa08a', 4: '#5a4531', 5: '#7a5a30', 6: '#94601f', 7: '#c4b28c' };
VESTUARIO.polifemo = { piezas: [...CUERPO, 'cic_parpado', 'cic_ojo'], paleta: PAL, lana: 1 };
VESTUARIO.polifemoCiego = { piezas: [...CUERPO, 'cic_herida'], paleta: PAL, lana: 1 };
const EX = new THREE.Vector3(1, 0, 0), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _a = new THREE.Vector3(), _c = new THREE.Vector3();
export class EsqueletoCiclope extends Esqueleto {
  constructor() { super(); this.conCapa = false; }
  // El ojo, el párpado y la quijada giran sobre su propio centro, no sobre el de una cara humana
  termina(dt, viento = 0) {
    super.termina(dt, viento); if (!O) return; const p = this.p, q = this.q, C = this.cara, gira = (i, c, g) => { q[i].copy(q[4]).multiply(g); _c.subVectors(c, REPOSO[4]).applyQuaternion(q[4]).add(p[4]); p[i].copy(_c).sub(_a.subVectors(c, REPOSO[i]).applyQuaternion(q[i])); };
    gira(19, O, _q.setFromAxisAngle(EX, Math.min(1.12, Math.max(0, C.par) * 1.12 + Math.max(-0.06, C.oy * 0.6)))); gira(20, Q, _q.setFromAxisAngle(EX, C.boca * 0.42)); gira(21, O, _q.setFromEuler(_e.set(C.oy, C.ox, 0, 'YXZ')));
  }
}
export function creaCiclope(op = {}) { const per = creaPersonaje('polifemo', { ...op, Esq: EsqueletoCiclope }); per.raiz.scale.setScalar(TAM_CICLOPE); return per; }
