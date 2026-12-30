// La vela, la verga y los cabos de la nave en alta mar: tela que se hincha, flamea o se rasga, y sogas que se tensan.
import * as THREE from '../../vendor/three.min.js';
import { suelto } from './materiales.js';
import { mezcla, limita } from '../nucleo/mates.js';

// Un cabo entre dos puntos, con su comba
export class Cabo {
  constructor(padre, tex, r = 0.022, n = 14) {
    const g = new THREE.BufferGeometry(), L = 6, U = [], I = []; this.n = n; this.r = r; this.L = L; this.P = new Float32Array((n + 1) * (L + 1) * 3); for (let i = 0; i <= n; i++) for (let j = 0; j <= L; j++) U.push(j / L, i); for (let i = 0; i < n; i++) for (let j = 0; j < L; j++) { const a = i * (L + 1) + j, b = a + L + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); this.N = new Float32Array(this.P.length); g.setAttribute('normal', new THREE.BufferAttribute(this.N, 3)); this.uv = new THREE.Float32BufferAttribute(U, 2); g.setAttribute('uv', this.uv); g.setIndex(I); this.g = g;
    this.m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex?.paja?.color || null, normalMap: tex?.paja?.normal || null, color: 0xd8b98a, roughness: 0.95 })); this.m.frustumCulled = false; this.m.castShadow = true; padre.add(this.m);
  }
  // a, b: puntos en el espacio del padre; comba: cuánto cuelga; vib: temblor de cuerda tensa
  pon(a, b, comba = 0, vib = 0) {
    const { n, L, r, P, N } = this; _d.set(b.x - a.x, b.y - a.y, b.z - a.z); const l = _d.length() || 1; _d.divideScalar(l); _x.set(-_d.z, 0, _d.x); if (_x.lengthSq() < 1e-4) _x.set(1, 0, 0); _x.normalize(); _y.crossVectors(_d, _x); let o = 0;
    for (let i = 0; i <= n; i++) { const t = i / n, k = 4 * t * (1 - t), af = 1 - (this.fino || 0) * t, cx = mezcla(a.x, b.x, t) + _x.x * vib * k * Math.sin(t * 19), cy = mezcla(a.y, b.y, t) - comba * k, cz = mezcla(a.z, b.z, t) + _x.z * vib * k * Math.sin(t * 19); for (let j = 0; j <= L; j++) { const g = j / L * 6.2832, c = Math.cos(g), s = Math.sin(g), nx = _x.x * c + _y.x * s, ny = _x.y * c + _y.y * s, nz = _x.z * c + _y.z * s; P[o] = cx + nx * r * af; P[o + 1] = cy + ny * r * af; P[o + 2] = cz + nz * r * af; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz; this.uv.array[o / 3 * 2 + 1] = t * l * 2.2; o += 3; } }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = this.uv.needsUpdate = true;
  }
  set ve(v) { this.m.visible = v; } get ve() { return this.m.visible; }
  quita() { this.m.parent?.remove(this.m); this.g.dispose(); this.m.material.dispose(); }
}
const _d = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3();

const NU = 22, NV = 14;
export class Vela {
  // y, z: dónde cruza la verga el mástil; L: media verga; H: caída del paño
  constructor(padre, tex, { y, z, L, H }) {
    Object.assign(this, { y, z, L, H, lleno: 0.9, giro: 0, tens: 0.5, t: 0, rota: 0, lado: 1, fuerza: 1 }); this.g = new THREE.Group(); this.g.position.set(0, y, z); padre.add(this.g);
    const g = new THREE.BufferGeometry(), U = [], K = [], I = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, f = Math.floor(u * 11 + 1e-6) % 2; U.push(u * 3.2, j / NV * 2.1); K.push(...(f ? [0.93, 0.84, 0.70] : [0.62, 0.17, 0.11])); } for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    this.P = new Float32Array((NU + 1) * (NV + 1) * 3); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); this.geo = g; this.uR = { value: 0 };
    const mat = new THREE.MeshStandardMaterial({ map: tex.tela.color, normalMap: tex.tela.normal, vertexColors: true, roughness: 0.92, side: THREE.DoubleSide, emissive: 0x2a2018, emissiveIntensity: 0.35 }); const des = 'float jir=fract(sin(floor(vMapUv.x*4.2)*12.9)*43.7), ras=vMapUv.y/2.1+(fract(vMapUv.x*4.2)-.5)*(fract(vMapUv.x*4.2)-.5)*.5+.05*sin(vMapUv.y*31.+vMapUv.x*7.); if(uRota>.01&&ras>1.35-uRota*(.62+.55*jir)) discard; if(uRota>.05&&abs(fract(vMapUv.x*4.2)-.02)<.035*uRota*vMapUv.y) discard;';
    mat.onBeforeCompile = (s) => { s.uniforms.uRota = this.uR; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRota;').replace('#include <map_fragment>', des + '\n#include <map_fragment>'); }; suelto(mat, 'tela'); this.m = new THREE.Mesh(g, mat); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; this.g.add(this.m);
    const ma = suelto(new THREE.MeshStandardMaterial({ map: tex.madera.color, normalMap: tex.madera.normal, roughness: 0.8, color: 0xb09a80 }), 'madera'), v = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, L * 2 + 0.7, 10, 1).rotateZ(Math.PI / 2), ma); v.castShadow = true; v.position.z = -0.02; this.g.add(v); this.verga = v; for (let i = 0; i < 12; i++) { const a = new THREE.Mesh(_anilla, _cab); a.position.set((i / 11 - 0.5) * 2 * L * 0.97, -0.03, 0); this.g.add(a); } this.forma(0);
  }
  forma(dt) {
    this.t += dt; const { P, L, H, t, lleno: q, fuerza: f } = this, fl = (1 - q) * (0.55 + 0.45 * f); this.uR.value = this.rota; let o = 0; for (let j = 0; j <= NV; j++) { const v = j / NV; for (let i = 0; i <= NU; i++) { const u = i / NU * 2 - 1, pan = Math.pow(Math.max(0, Math.cos(u * 1.5)), 0.6), b = (0.35 + 1.55 * q * f) * Math.sin(v * Math.PI * 0.86) * pan, w = fl * v * (0.62 * Math.sin(u * 5.5 + v * 4.2 - t * 9.5) + 0.34 * Math.sin(u * 11 - v * 7 + t * 14.3)) + q * 0.035 * Math.sin(u * 7 + t * 3.1) * v; P[o++] = u * L * (1 - 0.05 * v - 0.05 * b * 0.5); P[o++] = -0.05 - v * H * (1 - 0.05 * q * pan) + fl * 0.35 * v * Math.sin(t * 8.1 + u * 3); P[o++] = 0.09 + b + w; } }
    this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); this.g.rotation.y = this.giro;
  }
  // El puño de escota (0 babor, 1 estribor), en el espacio del padre
  puno(k, sal) { const i = (NV * (NU + 1) + (k ? NU : 0)) * 3; this.g.updateMatrix(); return sal.fromArray(this.P, i).applyMatrix4(this.g.matrix); }
  penol(k, sal) { this.g.updateMatrix(); return sal.set((k ? 1 : -1) * (this.L + 0.2), 0, 0).applyMatrix4(this.g.matrix); }
  quita() { this.g.parent?.remove(this.g); this.geo.dispose(); }
}
const _anilla = new THREE.TorusGeometry(0.082, 0.016, 6, 12).rotateY(Math.PI / 2), _cab = new THREE.MeshStandardMaterial({ color: 0x9c7d52, roughness: 0.95 }); void limita;
