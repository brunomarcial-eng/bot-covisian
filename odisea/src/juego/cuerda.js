// Cuerda del arco (y la flecha tensada): dos tramos rectos entre las palas y la mano.
import * as THREE from '../../vendor/three.min.js';
import { geoArma } from '../personajes/armas.js';
import { AGARRE, REPOSO } from '../personajes/esqueleto.js';
const geo = new THREE.CylinderGeometry(0.0021, 0.0021, 1, 5).rotateX(Math.PI / 2).translate(0, 0, 0.5); { const n = geo.attributes.position.count; geo.setAttribute('aColor', new THREE.BufferAttribute(new Uint8Array(n * 4).fill(200), 4, true)); const m = new Uint8Array(n * 4); for (let i = 0; i < n; i++) m[i * 4] = 7; const a = new THREE.BufferAttribute(m, 4); a.gpuType = THREE.FloatType; geo.setAttribute('aMat', a); }
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), _s = new THREE.Vector3();
const manoD = AGARRE[1].clone().sub(REPOSO[10]);
export class CuerdaArco {
  constructor(per) { this.per = per; this.arco = per.armas.find((m) => m.geometry === geoArma('arco')); const mk = (g) => { const m = new THREE.Mesh(g, per.mat); m.matrixAutoUpdate = false; m.frustumCulled = false; per.raiz.add(m); return m; }; this.c = [mk(geo), mk(geo)]; this.f = mk(geoArma('flecha')); this.f.visible = false; this.vib = 0; }
  quita() {}
  tramo(m, a, b) { _d.subVectors(b, a); const l = _d.length(); _q.setFromUnitVectors(Z, _d.divideScalar(l || 1)); m.matrix.compose(a, _q, _s.set(1, 1, l)); m.matrixWorldNeedsUpdate = true; }
  // tira: 0..1 (la mano derecha lleva la cuerda) o null (en reposo)
  pon(tira, flecha = false) { const M = this.arco.matrix, vis = this.arco.visible; this.c[0].visible = this.c[1].visible = vis; this.f.visible = vis && !!flecha; if (!vis) return; _a.set(-0.070, 0, 0.628).applyMatrix4(M); _b.set(-0.070, 0, -0.628).applyMatrix4(M); _c.set(-0.070, 0, 0).applyMatrix4(M); if (tira !== null) { _s.copy(manoD).applyMatrix4(this.per.esq.huesos[10].matrix); _c.lerp(_s.clone(), tira); } this.tramo(this.c[0], _a, _c); this.tramo(this.c[1], _b, _c); if (flecha) { const g = _a.set(0.012, 0.018, 0.0).applyMatrix4(M); _d.subVectors(g, _c).normalize(); _q.setFromUnitVectors(Z, _d); this.f.matrix.compose(_b.copy(_c).addScaledVector(_d, 0.355), _q, _s.set(1, 1, 1)); this.f.matrixWorldNeedsUpdate = true; } }
}
