// El gran ciervo. Subir al otero con la lanza, ver humo, bajar tras las huellas, no ponerse a favor del viento, una lanzada,
// atarle las patas con mimbre trenzado y llevarlo a la espalda hasta la nave con los lobos detrás.
//  pasos: 0 subir al otero · 1 el rastro · 2 el ciervo · 3 la lanza, los mimbres y la carga · 4 de vuelta
import * as THREE from '../../vendor/three.min.js';
import { Etapa, PI, hyp, az } from './etapa.js';
import { hebras, tirones } from './faenas.js';
import { OTERO, CASA, enRegato } from '../mundo/eea.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';

const FUEGO = [-6.2, 40.6], _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
// Las tres señales y por dónde va el rastro de una a otra
const PISTA7 = [{ t: 'barro', x: 24.4, z: -9.2, g: -2.4, d: ['Una pezuña. Honda como un cuenco.', 2.4] }, { t: 'rama', x: 2.2, z: -8.2, d: ['Esta rama la han partido unos cuernos. Más altos que yo.', 3] }, { t: 'barro', x: -23.6, z: -3.6, g: -1.8, d: ['El agua aún está entrando en la huella. Ha bajado a beber.', 3] }];
const HILO = [[[33, 0], [30.4, -5], [24.4, -9.2]], [[24.4, -9.2], [20, -13], [16, -17], [9, -13.4], [2.2, -8.2]], [[2.2, -8.2], [-5, -4], [-12, -2.6], [-18, -2.4], [-23.6, -3.6]], [[-23.6, -3.6], [-25, -10], [-23.6, -17], [-21.4, -22]]];
// Dónde bebe o pace, de dónde se le viene, y por dónde escapa hasta el siguiente
const SITIOS = [{ x: -20.6, z: -22.4, g: PI, de: [-24.4, -8], r: [[-16, -26.8], [-8, -27.4], [4, -28.4], [12, -30], [8, -37], [0.5, -42]] }, { x: 0.5, z: -42, g: 2.4, de: [13, -30], r: [[7, -37.6], [13.6, -31], [15.4, -20], [8, -12], [-4, -6], [-13, -3.6]] }, { x: -13, z: -3.6, g: -1.2, de: [4, -9], r: [[-19, -2], [-24, -8], [-24.4, -15], [-20.6, -22.4]] }];
// El camino de vuelta a la nave, y dónde salen los lobos
const CASA7 = [[-21, -24], [-24.6, -10], [-18, 9], [-9, 22], [1, 32], [-3.5, 38.5]], MANADAS = [{ z: -7, n: 2, de: [[-20, 9], [-15.5, 7], [-26, -1]] }, { z: 13, n: 3, de: [[-4, 24], [-8, 26], [-14, 4], [-20, 5]] }, { z: 28.5, n: 3, de: [[14, 33], [18, 31.5], [-12, 19], [-7, 20]] }];

// ------------------------------------------------------------------ huellas de pezuña hundida, que un momento relucen hacia donde iba
const VERT = 'attribute float aU; varying vec2 vP; varying float vU; varying float vD; void main(){ vP=position.xz; vU=aU; vec4 q=modelViewMatrix*instanceMatrix*vec4(position,1.); vD=-q.z; gl_Position=projectionMatrix*q; }';
const FRAG = 'varying vec2 vP; varying float vU,vD; uniform float uT,uA; void main(){ vec2 p=vec2(abs(vP.x),vP.y); float d=length((p-vec2(.034,.006))/vec2(.027,.070)),a=1.-smoothstep(.72,1.,d),b=(1.-smoothstep(.9,1.25,length((p-vec2(.034,.004))/vec2(.036,.082))))*(1.-a); if(a+b<.02) discard; float o=mod(vU-uT*7.,12.),k=1.-smoothstep(0.,4.6,o); vec3 c=mix(vec3(.040,.028,.019),vec3(.30,.24,.16),b*.7)+vec3(1.9,1.25,.45)*k*(.25+.75*a); gl_FragColor=vec4(c,clamp((a*.88+b*.4)*(1.+.3*k),0.,1.)*uA*(1.-smoothstep(20.,34.,vD))); }';
class Rastro {
  constructor(J, L, tam = 1.7) {
    this.J = J; const P = []; let u = 0; for (let i = 1; i < L.length; i++) { const [ax, az_] = L[i - 1], [bx, bz] = L[i], d = hyp(bx - ax, bz - az_), g = Math.atan2(bx - ax, bz - az_); for (let s = 0; s < d; s += 0.62) { const k = s / d, l = (Math.round(u / 0.62) % 2 ? 1 : -1) * 0.13; P.push([mezcla(ax, bx, k) + Math.cos(g) * l + 0.35 * Math.sin((u + s) * 0.5), mezcla(az_, bz, k) - Math.sin(g) * l, g + az(0.25), u + s]); } u += d; } this.largo = u;
    const ge = new THREE.PlaneGeometry(0.16, 0.18); ge.rotateX(-PI / 2); ge.setAttribute('aU', new THREE.InstancedBufferAttribute(new Float32Array(P.map((p) => p[3])), 1)); this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: { uT: { value: 0 }, uA: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG });
    const m = this.m = new THREE.InstancedMesh(ge, this.mat, P.length), y = (x, z) => J.col.altura(x, z); P.forEach(([x, z, g], i) => { const h = y(x, z), nx = y(x - 0.2, z) - y(x + 0.2, z), nz = y(x, z - 0.2) - y(x, z + 0.2); _v.set(nx, 0.4, nz).normalize(); _q.setFromUnitVectors(_p.set(0, 1, 0), _v).multiply(new THREE.Quaternion().setFromEuler(_e.set(0, g, 0))); m.setMatrixAt(i, _m.compose(_p.set(x, h + 0.028, z), _q, _s.setScalar(tam))); }); m.frustumCulled = false; m.renderOrder = 2; J.M.escena.add(m); this.A = 1;
  }
  paso(dt) { const u = this.mat.uniforms; u.uT.value += dt; u.uA.value = acerca(u.uA.value, this.A, 1.6, dt); }
  quita() { this.m.removeFromParent(); this.m.geometry.dispose(); this.mat.dispose(); this.m.dispose(); }
}
const mate = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
// Un retoño partido a la altura de la cuerna
function rama(J, x, z) {
  const g = new THREE.Group(), y = J.col.altura(x, z), mt = mate(0x5b4632), mc = mate(0xcfae76), mh = new THREE.MeshStandardMaterial({ color: 0x5d7a35, roughness: 0.8, side: THREE.DoubleSide }), cil = (l, a, b, m) => { const q = new THREE.CylinderGeometry(b, a, l, 8); q.translate(0, l / 2, 0); const o = new THREE.Mesh(q, m); o.castShadow = true; return o; }; const t = cil(1.72, 0.045, 0.032, mt); t.rotation.set(0.06, 0, -0.05); g.add(t); const as = cil(0.10, 0.030, 0.004, mc); as.position.set(0.085, 1.71, 0.10); as.rotation.z = -0.2; g.add(as);
  const c = new THREE.Group(); c.position.set(0.10, 1.70, 0.11); c.rotation.set(1.95, 0.7, 0.2); c.add(cil(1.5, 0.030, 0.012, mt)); for (let i = 0; i < 6; i++) { const r = cil(0.55 - i * 0.05, 0.010, 0.004, mt); r.position.y = 0.35 + i * 0.20; r.rotation.set(0.9, i * 2.4, 0); c.add(r); }
  const n = 90, h = new THREE.InstancedMesh(new THREE.CircleGeometry(0.052, 6).scale(0.62, 1.25, 1), mh, n); for (let i = 0; i < n; i++) { const a = i * 2.4, u = 0.3 + 1.2 * (i / n), r = (0.10 + 0.30 * Math.random()) * (1.15 - u * 0.4); h.setMatrixAt(i, _m.compose(_p.set(Math.cos(a) * r, u, Math.sin(a) * r), _q.setFromEuler(_e.set(az(3), az(6), az(3))), _s.setScalar(0.8 + Math.random() * 0.7))); } h.castShadow = true; c.add(h); g.add(c); g.position.set(x, y, z); g.rotation.y = 0.8; J.M.escena.add(g);
  return { g, quita() { g.removeFromParent(); g.traverse((o) => { o.geometry?.dispose(); }); h.dispose(); for (const m of [mt, mc, mh]) m.dispose(); } };
}
// Charco de barro con la pisada honda: una estampa de bordes blandos pintada en un lienzo
let LODO = null;
function lodo() {
  if (LODO) return LODO; const n = 256, c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = n; const I = k.createImageData(n, n), D = I.data, H = new Float32Array(n * n), ru = (x, y) => Math.sin(x * 3.1 + Math.sin(y * 2.3)) * 0.5 + Math.sin(y * 4.7 + x * 1.9 + 1) * 0.3 + Math.sin(x * 11 - y * 9) * 0.12 + Math.sin(x * 23 + y * 27) * 0.06, pata = (x, y, cx, cy, g, e) => { const s = Math.sin(g), q = Math.cos(g), u = ((x - cx) * q + (y - cy) * s) / e, v = (-(x - cx) * s + (y - cy) * q) / e, d = Math.hypot((Math.abs(u) - 0.105) / (0.078 * (1 - 0.25 * v)), v / 0.235); return suave(1, 0.55, d) - 0.55 * suave(1.7, 1.05, d) * (d > 1 ? 1 : 0); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n * 2 - 1, y = j / n * 2 - 1; H[j * n + i] = 0.10 * ru(x * 2.2, y * 2.2) - 0.75 * pata(x, y, 0.02, -0.02, 0.35, 1.25) - 0.4 * pata(x, y, -0.42, 0.36, 0.5, 0.8); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n * 2 - 1, y = j / n * 2 - 1, q = j * n + i, h = H[q], dx = H[j * n + Math.min(n - 1, i + 2)] - H[j * n + Math.max(0, i - 2)], dy = H[Math.min(n - 1, j + 2) * n + i] - H[Math.max(0, j - 2) * n + i], l = limita(0.60 + dx * 1.5 + dy * 1.1, 0.10, 1.5), r = Math.hypot(x, y) * (1 + 0.24 * Math.sin(Math.atan2(y, x) * 3 + 1) + 0.12 * Math.sin(Math.atan2(y, x) * 7)), ag = h < -0.42 ? 1 : 0; D[q * 4] = (ag ? 58 : 92 + 40 * h) * l + (ag ? 34 : 0); D[q * 4 + 1] = (ag ? 52 : 66 + 30 * h) * l + (ag ? 38 : 0); D[q * 4 + 2] = (ag ? 46 : 42 + 20 * h) * l + (ag ? 42 : 0); D[q * 4 + 3] = 255 * suave(0.98, 0.62, r + 0.12 * ru(x * 5, y * 5)); }
  k.putImageData(I, 0, 0); LODO = new THREE.CanvasTexture(c); LODO.colorSpace = THREE.SRGBColorSpace; LODO.anisotropy = 4; return LODO;
}
function charco(J, x, z, g = 0) { const N = 14, L = 0.95, ge = new THREE.PlaneGeometry(L * 2, L * 2, N, N); ge.rotateX(-PI / 2); ge.rotateY(g); const P = ge.attributes.position, y0 = J.col.altura(x, z); for (let i = 0; i < P.count; i++) P.setY(i, J.col.altura(x + P.getX(i), z + P.getZ(i)) - y0 + 0.055); ge.computeVertexNormals(); const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ map: lodo(), roughness: 0.42, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 })); m.position.set(x, y0, z); m.receiveShadow = true; m.renderOrder = 1; J.M.escena.add(m); return { g: m, quita() { m.removeFromParent(); ge.dispose(); m.material.dispose(); } }; }
// Una mata de mimbre: varas largas y flexibles que salen de una cepa. Al cortarla quedan los tocones
function mimbre(J, x, z) {
  const g = new THREE.Group(), y = J.col.altura(x, z), mt = mate(0x8a7a34, 0.6), mh = new THREE.MeshStandardMaterial({ color: 0x8fa253, roughness: 0.75, side: THREE.DoubleSide }), N = 22, varas = new THREE.Group(), HJ = []; const mb = mate(0x4c3b28), cepa = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8).scale(1, 0.7, 1), mb); cepa.position.y = 0.05; cepa.castShadow = true; g.add(cepa);
  for (let i = 0; i < N; i++) { const a = i * 2.4 + az(0.4), r = 0.05 + 0.11 * Math.random(), l = 1.5 + Math.random() * 0.9, ab = 0.35 + 0.5 * Math.random(), P = (u) => new THREE.Vector3(Math.cos(a) * (r + ab * u * u), 0.10 + l * u * (1 - 0.18 * u), Math.sin(a) * (r + ab * u * u)); const c = new THREE.CatmullRomCurve3([P(0), P(0.35), P(0.7), P(1)]), m = new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.0085, 5), mt); m.castShadow = true; varas.add(m); const k = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.14, 5), mt); k.position.copy(P(0)).add(_v.set(0, 0.05, 0)); g.add(k); for (let j = 0; j < 20; j++) { const u = 0.26 + 0.74 * j / 20; HJ.push([P(u), a + (j % 2 ? 1.2 : -1.2)]); } }
  const h = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.012, 0.095).translate(0, 0.046, 0), mh, HJ.length); HJ.forEach(([p, a], i) => h.setMatrixAt(i, _m.compose(p, _q.setFromEuler(_e.set(0.9, a, az(0.6), 'YXZ')), _s.setScalar(0.8 + Math.random() * 0.6)))); varas.add(h); g.add(varas); g.position.set(x, y, z); J.M.escena.add(g); return { g, varas, x, z, y, quita() { g.removeFromParent(); g.traverse((o) => o.geometry?.dispose()); h.dispose(); for (const m of [mt, mh, mb]) m.dispose(); } };
}

export class Caceria extends Etapa {
  constructor(S) { super(S); this.vi = 0; this.vm = 0; this.tV = 8; this.carne = 1; this.w = 0; this.enc = 0; this.i = 0; this.tm = 0; this.sitio = 0; this.pelea = 0; }
  donde(h, p) { return p > 2 ? [-20, -18, PI] : p > 1 ? [-24.6, -7.4, 2.95] : p > 0 ? [35, 3.6, -2.7] : [-3.2, 42.4, 2.6]; }
  lugares() { return []; }
  ini(h, p) {
    const { J, S } = this, ju = J.jug; ju.flechas = Math.max(ju.flechas, 12); this.carne = h?.c ?? 1; this.w = h?.w || 0;
    // los que quedan, tirados junto al fuego
    for (const [m, x, z, g, po] of [['griego', -8.9, 41.8, 1.2, 'duerme'], ['griegoB', -7.6, 43.4, 2.6, 'sentado'], ['griego', -4.2, 38.9, -0.8, 'sentado'], ['griegoB', 11.6, 40.8, -1.6, 'duerme'], ['griego', 8.2, 41.6, 2.4, 'sentado']].slice(0, J.cal.rango < 1 ? 3 : 5)) S.fig(m, { x, z, g, pose: po, armas: '' });
    if (p < 3) { ju.arma = 'lanza'; ju.antes = 'espada'; J.brazos.arma = 'lanza'; }
    if (p === 0) { J.hud.dialogo([['Euríloco', 'Tercer día. Nadie se levanta.', 2.2], ['Odiseo', 'Quedaos junto al fuego. Voy a ver dónde estamos.', 2.6]]); J.hud.pista('otero', true); }
    if (p === 1) { this.i = h?.i || 0; this.pista(); J.hud.pista('rastro', true); } if (p === 2) { this.sitio = h?.s || 0; this.rastro = this.mia(new Rastro(J, HILO[3])); this.ciervo(); }
    if (p > 2) { const c = h.c7 || [-20.6, -22.4, 0.4]; this.cuerpo(c, h?.q || 0); if (p > 3) this.echa(true); else this.matas(); }
  }
  // ------------------------------------------------------------ el otero
  otea(dt) {
    const { J, ju } = this, d = hyp(ju.p.x - OTERO.x, ju.p.z - OTERO.z); if (d > 4.6) { this.tm = 0; return; } if (!this.alto) { this.alto = true; this.S.texto(); } const a = Math.abs(difAng(ju.g, Math.atan2(0 - ju.p.x, -110 - ju.p.z))); this.tm = a < 0.30 && Math.abs(ju.cab) < 0.4 ? this.tm + dt : Math.max(0, this.tm - dt); if (this.tm > 1.1) { this.S.di('humo', ['Odiseo', 'Humo. Entre encinas, tierra adentro.', 2.4], ['Odiseo', 'Ahí vive alguien. Pero primero, que coman los míos.', 2.8]); J.son.toca('energia', { vol: 0.35 }); this.logra('el humo', { p: 1 }); this.pista(); this.pasa(1); J.hud.pista('rastro', true); }
  }
  // ------------------------------------------------------------ el rastro
  pista() { const { J } = this; this.senal?.quita(); this.rastro?.quita(); const o = PISTA7[this.i]; this.cosas = this.cosas.filter((q) => q !== this.senal && q !== this.rastro); this.rastro = this.mia(new Rastro(J, HILO[this.i])); this.senal = o ? this.mia((o.t === 'rama' ? rama : charco)(J, o.x, o.z, o.g)) : null; }
  lee() { const { J, S } = this, o = PISTA7[this.i]; S.di('p' + this.i, ['Odiseo', ...o.d]); J.gloria(10, 'Rastro'); this.i++; if (this.i < 3) { this.pista(); this.logra('el rastro', { p: 1, i: this.i, en: [this.ju.p.x, this.ju.p.z], g: this.ju.g }); S.interactua(); S.texto(); return; } this.senal.quita(); this.cosas = this.cosas.filter((q) => q !== this.senal); this.senal = null; this.rastro.A = 0.5; this.rastro = this.mia(new Rastro(J, HILO[3])); this.logra('el ciervo, a la vista', { p: 2 }); this.ciervo(); this.pasa(2); J.hud.pista('viento7', true); }
  // ------------------------------------------------------------ el ciervo
  ciervo() {
    const { J, S } = this, q = SITIOS[this.sitio]; const [c] = S.nace([{ tipo: 'ciervo', x: q.x, z: q.z, g: q.g, clave: 'c', viento: () => this.vie(), fino: J.dif.vista ?? 1 }]); this.c = c; c.op.escapa = () => { const r = SITIOS[this.sitio].r; this.sitio = (this.sitio + 1) % SITIOS.length; return r; };
    c.op.huye = () => { this.huidas = (this.huidas || 0) + 1; this.rastro?.quita(); this.cosas = this.cosas.filter((o) => o !== this.rastro); this.rastro = this.mia(new Rastro(J, [[c.p.x, c.p.z], ...c.senda])); J.hud.aviso('Se ha ido', 1.8); S.di('ido' + this.huidas, ['Odiseo', ['Me ha olido. Hay que venirle con el viento en la cara.', 'Otra vez. Sin prisa.', 'Quieto cuando levante la cabeza.'][(this.huidas - 1) % 3], 2.6]); this.base(); S.texto(); this.quieto_ = false; }; c.op.quieto = () => { this.quieto_ = true; S.texto(); }; this.base();
  }
  // El viento rola: un rato sopla de él hacia quien viene por el camino, y un rato al revés
  base() { const q = SITIOS[this.sitio]; this.vb = Math.atan2(q.de[0] - q.x, q.de[1] - q.z); this.malo = false; this.vm = this.vb + 0.25; this.vi = this.vm; this.tV = 11; }
  vie() { return { x: Math.sin(this.vi), z: Math.cos(this.vi) }; }
  sopla(dt) {
    const { J } = this, p = this.ju.p; if ((this.tV -= dt) <= 0) { this.malo = !this.malo; this.vm = this.vb + (this.malo ? PI + az(0.9) : az(0.7)); this.tV = this.malo ? 5.5 + Math.random() * 2 : 10 + Math.random() * 4; J.son.toca('hojas', { vol: 0.5, tono: 0.7 }); } this.vi += difAng(this.vi, this.vm) * Math.min(1, dt * 1.1); const s = Math.sin(this.vi), c = Math.cos(this.vi);
    if (Math.random() < dt * 9) { const x = p.x + az(16) - s * 5, z = p.z + az(16) - c * 5, y = J.col.altura(x, z) + 0.4 + Math.random() * 2.4, v = 2.2 + Math.random() * 1.6; J.fx.una(x, y, z, s * v + az(0.5), az(0.5), c * v + az(0.5), 2.6 + Math.random(), 0.016 + Math.random() * 0.018, 0.30, 0.30, 0.09, 0.9, 0.12); }
  }
  caza(dt) {
    const { J, c } = this, ju = this.ju; if (!c) return; for (const f of J.flechas.l) if (f.n === 'lanza' && f.e === 2 && !f.gu && f.t < 0.1 && c.vivo && hyp(f.p.x - c.p.x, f.p.z - c.p.z) < 14) c.espanta(); if (c.vivo && ju.arma !== 'lanza' && ju.at?.d.tiro !== true && !this.avL && J.t > 4 && this.tP > 3) { this.avL = true; }
  }
  alCaer(g) {
    if (g !== this.c) return; const { J, S } = this, k = J.cuenta; k.ciervo = (k.lanzas || 0) - (this.l0 || 0) <= 1 && !this.huidas && g.lanza7 !== false ? 1 : 2; J.frena(0.5); J.gloria(60, 'El gran ciervo'); S.di('cae', ['Odiseo', 'En mitad del lomo.', 1.8], ['Odiseo', 'Perdona, hermano. Son días de hambre.', 2.4]); J.luego(1.7, () => { if (S.et !== this) return; const q = this.c, l = J.guardias, i = l.indexOf(q); if (i >= 0) l.splice(i, 1); const n = J.cuerpos.indexOf(q); if (n >= 0) J.cuerpos.splice(n, 1); this.enlaza(q); this.matas(); this.logra('el ciervo', { p: 3, c7: [q.p.x, q.p.z, q.g, q.cu.lado], en: [this.ju.p.x, this.ju.p.z], g: this.ju.g }); this.pasa(3); });
  }
  // ------------------------------------------------------------ el cuerpo, los mimbres y la cuerda
  enlaza(q) { this.b = q; this.mia({ quita: () => { if (!q.quitado) q.quita(); } }); q.t = Math.max(q.t, 0); this.est = 'suelo'; this.lz = J_lanza(this.J, q); }
  cuerpo([x, z, g, lado = 1], q) { const { S, J } = this, [c] = S.nace([{ tipo: 'ciervo', x, z, g }]); J.guardias.splice(J.guardias.indexOf(c), 1); c.estado = 'muerto'; c.vida = 0; c.golpeo = true; c.cu.cae(lado); c.cu.caido = 1; c.cu.tCae = 5; c.per.u.uSangre.value = 0.5; for (let i = 0; i < 4; i++) c.cu.paso(0.05, 0, 0); c.t = 1; c.asienta(1); this.c = c; this.enlaza(c); this.q = q; }
  matas() {
    const { J } = this, b = this.b.p; this.q ||= 0; this.mata = []; const n = J.nav; let g = 0.4; for (let i = 0; i < 40 && this.mata.length < 2; i++) { g += 2.0; const r = 3.4 + i * 0.12, x = b.x + Math.sin(g) * r, z = b.z + Math.cos(g) * r, k = n.i(x, z); if (k < 0 || !n.lib[k] || enRegato(x, z) < 0.35 || this.mata.some((m) => hyp(m.x - x, m.z - z) < 2.6)) continue; this.mata.push(this.mia(mimbre(J, x, z))); } this.mata.forEach((m, i) => { if (this.q > i + 1) m.varas.visible = false; });
  }
  // Punto del cuerpo tendido, en el mundo
  en(h, x, y, z) { const { cu } = this.b; cu.sobre(h, x, y, z, _v).applyMatrix4(cu.raiz.matrixWorld); return { x: _v.x, y: _v.y, z: _v.z }; }
  usables() {
    const { J, S } = this, p = S.paso_, U = [], ju = this.ju; if (p === 1) { const o = PISTA7[this.i]; if (o) { const y = J.col.altura(o.x, o.z), P = o.t === 'rama' ? { x: o.x + 0.10, y: y + 1.62, z: o.z + 0.12 } : { x: o.x, y: y + 0.03, z: o.z }; U.push({ x: o.x, y: y + 0.8, z: o.z, r: 2.1, texto: o.t === 'rama' ? 'Mirar la rama rota' : 'Tocar la huella', mant: 1.5, cola: 0.35, ok: () => true, faena: { tipo: 'palpa', baja: () => (o.t === 'rama' ? 0.1 : 0.72), pie: true, punto: () => P, mira: () => P }, haz: () => this.lee() }); } }
    if (p === 3 && this.b) {
      const b = this.b, q = this.q, c = this.en(1, 0, 0.88, 0.05), M = this.mata[q === 1 ? 0 : 1], pie = { x: c.x, y: c.y + 0.2, z: c.z };
      if (q === 0) U.push({ x: b.p.x, y: b.p.y + 0.5, z: b.p.z, r: 2.4, texto: 'Arrancar la lanza', mant: 1.7, cola: 0.35, ok: () => true, faena: { tipo: 'agarra', max: 0.52, baja: () => 0.75 * limita(1 - (this.asta(0.6).y - ju.p.y) / 1.0), mira: () => this.asta(0.42), manos: (k) => { const t = 0.42 * tirones(limita(k * 1.25), 3); return [xyz(this.asta(0.42 + t)), xyz(this.asta(0.80 + t))]; }, eje: () => { const e = this.ejeL(); return [e, e]; } }, mientras: (k) => { this.tiraL = 0.42 * tirones(limita(k * 1.25), 3); this.ponL(); if (Math.random() < 0.10) J.son.toca('carne', { vol: 0.25, tono: 0.7 }); }, haz: () => { this.q = 1; this.quitaL(); J.son.toca('carne', { vol: 0.7, tono: 0.8 }); J.son.toca('grunido', { vol: 0.35 }); J.hud.aviso('Clavas la lanza a un lado', 1.6); S.di('mim', ['Odiseo', 'Es enorme. Haré una cuerda con mimbres.', 2.4]); S.interactua(); S.texto(); } });
      if ((q === 1 || q === 2) && M) { const P = () => ({ x: M.x + 0.02, y: M.y + 0.34, z: M.z, tx: 0, ty: 1, tz: 0 }); U.push({ x: M.x, y: M.y + 0.6, z: M.z, r: 1.9, texto: 'Cortar mimbres', mant: 1.7, cola: 0.35, ok: () => true, faena: { tipo: 'corta', baja: () => 0.62, punto: P, mira: P, izq: () => ({ p: { x: M.x, y: M.y + 0.62, z: M.z }, e: [0, 1, 0] }) }, mientras: (k, dt) => { M.varas.rotation.z = 0.05 * Math.sin(this.t * 23); if (Math.random() < dt * 14) hebras(J, P(), 2, 1.2); if (Math.random() < dt * 5) J.son.toca('crujido', { vol: 0.25, tono: 1.7 }); }, haz: () => { M.varas.visible = false; J.son.toca('hojas', { vol: 0.7, tono: 1.3 }); this.q++; S.interactua(); S.texto(); } }); }
      if (q === 3) { const P = () => this.nudo(); U.push({ x: b.p.x, y: b.p.y + 0.5, z: b.p.z, r: 2.5, texto: 'Trenzar la cuerda y atarle las patas', mant: 3.2, cola: 0.4, guarda: true, ok: () => true, faena: { tipo: 'ata', baja: () => 0.66, punto: P, mira: P }, mientras: (k, dt) => { this.junta = k; if (Math.random() < dt * 5) J.son.toca('cuerda', { vol: 0.35, tono: 1.1 }); if (k > 0.8 && Math.random() < dt * 6) J.son.toca('crujido', { vol: 0.2, tono: 1.5 }); }, haz: () => { this.q = 4; this.junta = 1; this.lia(); J.son.toca('cuerda', { vol: 0.7, tono: 0.8 }); S.interactua(); S.texto(); this.logra('atado', { p: 3, q: 4, c7: [b.p.x, b.p.z, b.g, b.cu.lado], en: [ju.p.x, ju.p.z], g: ju.g }); } }); }
      if (q === 4) U.push(this.uCarga()); void pie;
    }
    if (p === 4) { if (this.est === 'suelo') U.push(this.uCarga()); else { const F = { get x() { return ju.p.x; }, get z() { return ju.p.z; }, get y() { return ju.p.y + 1; } }; U.push({ x: FUEGO[0] + 1.6, y: ju.p.y + 1, z: FUEGO[1] - 1.2, r: 3.4, texto: 'Dejar el ciervo junto al fuego', mant: 0.9, ok: () => this.est === 'espalda' && this.enc >= 1, haz: () => this.llega() }, Object.defineProperties({ r: 1.5, texto: 'Soltar el ciervo', mant: 0.55, ok: () => (S.vivos('l') > 0 || this.tP < 5) && this.est === 'espalda' && this.enc >= 1 && hyp(ju.p.x - FUEGO[0] - 1.6, ju.p.z - FUEGO[1] + 1.2) > 3.5, haz: () => this.suelta() }, Object.getOwnPropertyDescriptors(F))); } }
    return U;
  }
  uCarga() { const b = this.b; return { get x() { return b.p.x; }, get z() { return b.p.z; }, get y() { return b.p.y + 0.5; }, r: 2.5, texto: 'Echártelo a la espalda', mant: 1.5, cola: 0, ok: () => this.est === 'suelo', faena: { tipo: 'agarra', max: 0.56, baja: (p) => 0.75 * (1 - suave(0.35, 1, p)), mira: () => ({ x: b.p.x, y: b.p.y + 0.4, z: b.p.z }), manos: () => { const a = this.en(1, 0, 0.62, 0.20), c = this.en(0, 0, 0.62, -0.30); return this.ladoDe(a, c); }, eje: () => { const s = Math.sin(this.ju.g), c = Math.cos(this.ju.g); return [[-c, 0.2, s], [c, 0.2, -s]]; } }, mientras: (k) => { this.alza = k; }, suelta: () => { this.alza = 0; }, haz: () => { this.J.son.toca('grunido', { vol: 0.6, tono: 0.85 }); this.echa(false); } }; }
  ladoDe(a, c) { const s = Math.sin(this.ju.g), k = Math.cos(this.ju.g), l = (q) => -(q.x - this.ju.p.x) * k + (q.z - this.ju.p.z) * s; return l(a) < l(c) ? [xyz(a), xyz(c)] : [xyz(c), xyz(a)]; }
  // ------------------------------------------------------------ la lanza clavada en el lomo
  asta(l) { const q = this.lz; if (!q) { const b = this.b.p; return { x: b.x, y: b.y + 0.6, z: b.z }; } return { x: q.p.x - q.d.x * (l - 0.55), y: q.p.y - q.d.y * (l - 0.55), z: q.p.z - q.d.z * (l - 0.55) }; }
  ejeL() { const d = this.lz?.d || { x: 0, y: -1, z: 0 }; return [-d.x, -d.y, -d.z]; }
  ponL() { const q = this.lz; if (!q?.f) return; const t = this.tiraL || 0; q.f.m.position.set(q.p0.x - q.d.x * t, q.p0.y - q.d.y * t, q.p0.z - q.d.z * t); q.p.x = q.p0.x - q.d.x * t; q.p.y = q.p0.y - q.d.y * t; q.p.z = q.p0.z - q.d.z * t; }
  quitaL() { const { J, lz } = this, f = lz?.f; if (!f) return; const x = this.b.p.x + 1.2 * Math.sin(this.ju.g + 1.7), z = this.b.p.z + 1.2 * Math.cos(this.ju.g + 1.7), y = J.col.altura(x, z); f.gu = null; f.de = J.jug; f.m.matrixAutoUpdate = true; f.v.set(0.10, -1, 0.06); f.p.set(x, y + 0.62, z); J.flechas.orienta(f); f.e = 2; J.son.toca('flecha_clava', { x, y, z, vol: 0.7 }); }
  // ------------------------------------------------------------ las patas atadas
  nudo() { const a = this.en(10, 0.074, 0.12, 0.222), b = this.en(14, -0.074, 0.12, 0.222), c = this.en(18, 0.09, 0.12, -0.47), d = this.en(22, -0.09, 0.12, -0.47); return { x: (a.x + b.x + c.x + d.x) / 4, y: (a.y + b.y + c.y + d.y) / 4, z: (a.z + b.z + c.z + d.z) / 4 }; }
  lia() {
    if (this.cu_) return; const g = this.cu_ = new THREE.Group(), mt = mate(0x8f8040, 0.75), to = (r, y, a, k = 0.011) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, k, 7, 22), mt); m.rotation.set(PI / 2 + a, 0, 0); m.position.y = y; m.scale.set(1.25, 0.85, 1); m.castShadow = true; g.add(m); }; for (let i = 0; i < 5; i++) to(0.058 + 0.004 * (i % 2), (i - 2) * 0.019, (i % 2 ? 0.16 : -0.12)); for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0, 0, 0.055], [0.03 * s, 0.02, 0.085], [0.06 * s, -0.04, 0.09], [0.07 * s, -0.11, 0.07]].map((q) => new THREE.Vector3(...q))), m = new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.009, 6), mt); m.castShadow = true; g.add(m); } this.J.M.escena.add(g); this.mia({ quita: () => { g.removeFromParent(); g.traverse((o) => o.geometry?.dispose()); mt.dispose(); } });
  }
  // La cuerda cinche las cuatro cañas, a un palmo de las pezuñas
  cinche() { const a = this.nudo(), b = [[9, 0.092, 0.375, 0.235], [13, -0.092, 0.375, 0.235], [17, 0.092, 0.395, -0.51], [21, -0.092, 0.395, -0.51]].map((q) => this.en(...q)); _p.set(0, 0, 0); for (const q of b) _p.add(_v.set(q.x, q.y, q.z)); _p.multiplyScalar(0.25); _v.set(a.x, a.y, a.z).lerp(_p, 0.25); this.cu_.position.copy(_v); _p.sub(_s.set(a.x, a.y, a.z)).normalize(); this.cu_.quaternion.setFromUnitVectors(_s.set(0, 1, 0), _p); }
  // ------------------------------------------------------------ a la espalda
  echa(ya) {
    const { J, S } = this, ju = this.ju; this.est = 'espalda'; this.enc = ya ? 1 : 0; this.alza = 0; this.desde = { x: this.b.p.x, y: this.b.p.y, z: this.b.p.z, g: this.b.g }; this.lia(); if (ju.arma !== 'espada') { ju.arma = 'espada'; J.brazos.arma = 'espada'; } for (const f of J.flechas.l) if (f.n === 'lanza' && f.e) J.flechas.recoge(f); J.lastre = 0.62; ju.agachado = false; document.body.classList.add('bogando', 'despierta'); this.tBar = 0;
    if (S.paso_ < 4) { this.logra('a la espalda', this.guarda_()); this.pasa(4); J.hud.pista('carga7', true); S.di('pesa', ['Odiseo', 'Arriba. No es un ciervo, es un buey con cuernos.', 2.6]); } else { S.interactua(); S.texto(); }
  }
  guarda_() { const ju = this.ju; return { p: 4, w: this.w, c: +this.carne.toFixed(2), en: [+ju.p.x.toFixed(1), +ju.p.z.toFixed(1)], g: +ju.g.toFixed(2), c7: [ju.p.x, ju.p.z, ju.g] }; }
  suelta(golpe) {
    const { J, S } = this, ju = this.ju, b = this.b, s = Math.sin(ju.g), c = Math.cos(ju.g); this.est = 'suelo'; J.lastre = 0; S.porte = null; document.body.classList.remove('bogando', 'despierta'); J.cuenta.suelto = (J.cuenta.suelto || 0) + 1; const k = J.nav.cerca(ju.p.x + s * 0.9, ju.p.z + c * 0.9, ju.p.y, 2), [x, z] = k >= 0 ? J.nav.xz(k) : [ju.p.x, ju.p.z]; b.p.x = x; b.p.z = z; b.g = ju.g + PI / 2; b.p.y = J.col.altura(x, z); this.cae_ = 0.35; b.cu.accion = null; b.coloca(); J.son.toca('cuerpo', { vol: 1, tono: 0.7 }); J.fx.polvo(x, b.p.y, z, 12, 1.2); void golpe; S.interactua(); S.texto();
  }
  // El cuerpo cruzado sobre los hombros: la cabeza y la cuerna caen por delante, a la izquierda
  lomo(dt) {
    const { J, S, b } = this, ju = this.ju, M = J.brazos.faena; this.enc = Math.min(1, this.enc + dt * 1.6); const e = suave(0, 1, this.enc), g = ju.g, s = Math.sin(g), c = Math.cos(g), bo = ju.bob || 0, w = ju.fase * PI; J.cam.updateMatrixWorld(true);
    const K = this.K || LOMO, x = ju.p.x + s * K.ad - c * K.la, z = ju.p.z + c * K.ad + s * K.la, y = ju.ojos() + K.al - 0.020 * bo * Math.abs(Math.cos(w - 0.5)), r = b.cu.raiz, tx = mezcla(this.desde.x, x, e), ty = mezcla(this.desde.y, y, e) + 0.35 * Math.sin(e * PI), tz = mezcla(this.desde.z, z, e); b.cu.hombros(dt, bo, w); b.p.x = ju.p.x; b.p.z = ju.p.z; b.p.y = ju.p.y; b.lejania?.();
    r.rotation.order = 'YXZ'; r.rotation.set(K.rx + 0.05 * bo * Math.sin(w), g + K.ry, K.rz + 0.03 * bo * Math.cos(w)); r.position.set(0, 0, 0); r.updateMatrix(); _v.set(...K.c).multiplyScalar(b.tam).applyEuler(r.rotation); r.position.set(tx - _v.x, ty - _v.y, tz - _v.z); r.updateMatrixWorld(true);
    if (this.enc > 0.35) S.porte = this.P ||= { f: { tipo: 'carga', ocupa: true, en: () => limita((this.enc - 0.35) / 0.6), barre: () => (this.tBar > 0 ? 1 - this.tBar / 0.55 : null), patas: () => this.nudo(), avance: () => 0 }, p: 0, t: 0, fin: 0 }; void M;
  }
  // La lanza de tranca: un barrido que aparta a los que tenga delante
  barre(dt) {
    const { J } = this, ju = this.ju; this.tBar -= dt; if (this.tBar <= 0 && this.enc >= 1 && J.ent.pulsa('atacar') && ju.res > 8 && !J.bloqueo) { this.tBar = 0.55; this.dioB = false; ju.gasta(13); J.son.toca('silbido', { vol: 0.8, tono: 0.7 }); J.son.toca('grunido', { vol: 0.25, tono: 0.95 }); }
    if (this.tBar > 0 && this.tBar < 0.36 && !this.dioB) { this.dioB = true; let n = 0; for (const g of J.guardias) { if (!g.vivo || g.clave !== 'l') continue; const d = hyp(g.p.x - ju.p.x, g.p.z - ju.p.z); if (d > 3.3 || Math.abs(difAng(ju.g, Math.atan2(g.p.x - ju.p.x, g.p.z - ju.p.z))) > 1.25) continue; g.aparta(ju.p.x, ju.p.z, 8.5, 15); n++; } if (n) { J.son.toca('cuerpo', { vol: 0.9, tono: 1.1 }); ju.tiembla(0.03); J.hud.marca(false); } }
  }
  // ------------------------------------------------------------ los lobos
  manada(i) { const { J, S } = this, m = MANADAS[i], n = Math.max(2, m.n - (J.cal.rango < 1 && m.n > 2 ? 1 : 0)), ju = this.ju, D = m.de.map((q) => [...q, hyp(q[0] - ju.p.x, q[1] - ju.p.z)]).filter((q) => q[2] > 6).slice(0, n); const l = S.nace(D.map(([x, z], k) => ({ tipo: 'lobo', x, z, g: Math.atan2(ju.p.x - x, ju.p.z - z), clave: 'l', capa: i * 3 + k, presa: (o) => this.presa(o), muerde: () => this.muerden(0.045) }))); l.forEach((o, k) => { o.cd = 1.5 + k * 1.1; }); J.son.toca('aullido', { x: l[0]?.p.x, y: 2, z: l[0]?.p.z, vol: 1, ref: 14, max: 160 }); if (l[0]) l[0].cu.haz('aulla'); J.son.estado('combate'); this.pelea = 1; S.di('lob' + i, ['Odiseo', ['Lobos. Han olido la sangre.', 'Más. Me cortan el paso.', '¡Los de la nave! ¡Fuego! ¡Traed fuego!'][i], 2.2]); if (i === 0) J.hud.pista('manada', true); S.texto(); }
  presa(o) { if (this.est !== 'suelo' || this.S.paso_ < 4) return null; const l = this.J.guardias.filter((g) => g.vivo && g.clave === 'l'), i = l.indexOf(o); return i % 2 === 0 || l.length === 1 ? { x: this.b.p.x, y: this.b.p.y, z: this.b.p.z } : null; }
  muerden(k) { const { J } = this; this.carne = Math.max(0, this.carne - k * (J.dif.dano || 1)); if (this.carne <= 0 && this.ju.vivo) { J.finDe = 'Los lobos se han llevado el ciervo'; this.ju.tInv = 0; this.ju.bloquea = false; this.ju.hiere(999, null, 'caida'); } }
  vuelta(dt) {
    const { J, S, b } = this, ju = this.ju, n = S.vivos('l'); if (this.est === 'espalda') { this.lomo(dt); this.barre(dt); const v = this.vidA ?? ju.vida; if (ju.vida < v - 3 && n) { this.muerden(0.03); ju.tiembla(0.05); } this.vidA = ju.vida; } else { this.vidA = ju.vida; this.tiende(dt); }
    const m = MANADAS[this.w]; if (m && ju.p.z > m.z && this.enc >= 1) { this.w++; this.logra('los lobos', this.guarda_()); this.manada(this.w - 1); } if (this.pelea && !n) { this.pelea = 0; J.son.estado('sigilo'); if (S.paso_ === 4) this.logra('sin lobos', this.guarda_()); }
    if (ju.p.z > 36.5 && n) for (const g of J.guardias) if (g.vivo && g.clave === 'l' && g.estado === 'combate') this.fuga(g); void b;
  }
  // Al fuego no se acercan
  fuga(g) { const s = [[20, 31], [-12, 18]].sort((a, b) => hyp(a[0] - g.p.x, a[1] - g.p.z) - hyp(b[0] - g.p.x, b[1] - g.p.z))[0]; g.estado = 'guion'; g.clave = 'x'; g.cu.accion = null; let t = 0; g.control = (o, dt) => { t += dt; o.anda(s[0], s[1], 6.4, dt, 1.0, null); if (t > 4.5) { o.quita(); const l = this.J.guardias, i = l.indexOf(o); if (i >= 0) this.J.luego(0, () => { const k = this.J.guardias.indexOf(o); if (k >= 0) this.J.guardias.splice(k, 1); }); o.control = null; } }; this.J.hud.aviso('El fuego los espanta', 1.8); }
  tiende(dt) { const b = this.b; if (!b) return; if (this.cae_ > 0) { this.cae_ -= dt; } b.cu.paso(dt, 0, 0); const h = this.J.col.altura(b.p.x, b.p.z); b.p.y = acerca(b.p.y, h, 12, dt); b.cu.raiz.rotation.order = 'YXZ'; b.cu.raiz.rotation.set(b.in || 0, b.g, 0); b.cu.raiz.position.set(b.p.x, b.p.y + (this.alza ? 0.55 * suave(0.3, 1, this.alza) : 0), b.p.z); }
  llega() { const { J, S } = this; if (this.fin_) return; this.fin_ = true; J.cuenta.entero = J.cuenta.suelto ? 0 : 1; J.cuenta.carne = this.carne; J.gloria(80, 'El ciervo, en la nave'); S.di('fin', ['Odiseo', 'Arriba todos. Hoy se come.', 2]); this.suelta(); J.cuenta.suelto--; J.luego(1.4, () => S.et === this && S.acaba()); }
  oleaje() { return undefined; }

  paso(dt) {
    const { J, S } = this, p = S.paso_; this.rastro?.paso(dt); if (p === 0) this.otea(dt); if (p === 1 || p === 2) this.sopla(dt); if (p === 2) this.caza(dt); if (this.l0 === undefined && p === 2) this.l0 = J.cuenta.lanzas || 0; if (p === 3 && this.b) { this.tiende(dt); } if (p === 4) this.vuelta(dt);
    if (this.b) this.b.cu.atado = this.q > 3 || p === 4 ? 1 : suave(0.55, 0.95, this.junta || 0); if (this.cu_ && this.b) this.cinche();
  }
  texto(E) {
    const p = this.S.paso_, n = this.S.vivos('l'); if (p === 0) E(this.alto ? 'Mira a tu alrededor' : 'Sube al otero', this.alto ? 'Busca señales de gente' : 'La cuesta sale de la playa, a la derecha'); else if (p === 1) E('Sigue el rastro', `Señales: ${this.i} de 3`); else if (p === 2) E(this.c?.modo === 'huye' || this.quieto_ === false ? 'Sigue sus huellas' : 'Acércate contra el viento', 'Mantén atacar para levantar la lanza, y suelta');
    else if (p === 3) E(['Recupera la lanza', 'Corta mimbres junto al agua', 'Corta mimbres junto al agua', 'Trenza la cuerda y átale las patas', 'Échate el ciervo a la espalda'][this.q || 0], this.q === 1 || this.q === 2 ? `Mimbres: ${this.q - 1} de 2` : ''); else if (p === 4) E(this.est === 'suelo' ? (n ? 'Aparta a los lobos de la carne' : 'Échate el ciervo a la espalda') : 'Lleva el ciervo a la nave', n ? 'Atacar: barrer con la lanza' : '');
  }
  marcas(l, m) {
    const p = this.S.paso_, ju = this.ju; if (p === 0) { if (this.alto) l.push({ x: 0, y: CASA + 15, z: -110, color: '#e08a3c' }); else m(...(ju.p.z > 30 && ju.p.x < 12 ? [14, 33] : ju.p.x < 28 ? [30, 22] : [OTERO.x, OTERO.z]), 2.2); } if (p === 1) { const o = PISTA7[this.i]; if (o) m(o.x, o.z, 1.6); } if (p === 2 && this.c && this.c.vivo) l.push({ x: this.c.p.x, y: this.c.p.y + 2.3, z: this.c.p.z, color: '#e08a3c' });
    if (p === 2 && ju.arma !== 'lanza') { const f = this.J.flechas.l.find((q) => q.n === 'lanza' && q.e === 2 && !q.de); if (f) l.push({ x: f.p.x, y: f.p.y + 1, z: f.p.z, color: '#d8c07a' }); }
    if (p === 3 && this.b) { const M = this.mata[this.q === 1 ? 0 : 1]; if ((this.q === 1 || this.q === 2) && M) l.push({ x: M.x, y: M.y + 2.2, z: M.z }); else l.push({ x: this.b.p.x, y: this.b.p.y + 1.4, z: this.b.p.z }); }
    if (p === 4) { if (this.est === 'suelo') l.push({ x: this.b.p.x, y: this.b.p.y + 1.4, z: this.b.p.z }); else { let i = 0; while (i < CASA7.length - 1 && ju.p.z > CASA7[i][1] - 3) i++; m(...CASA7[i], 2); } this.S.enemigos(l, 'l'); }
  }
  medidor() {
    const p = this.S.paso_, ju = this.ju; if (p === 2 && this.c?.vivo && this.c.modo !== 'huye') { const c = this.c, dx = c.p.x - ju.p.x, dz = c.p.z - ju.p.z, d = hyp(dx, dz) || 1, v = this.vie(), k = (v.x * dx + v.z * dz) / d, a = -difAng(ju.g, Math.atan2(v.x, v.z)); const l = [{ tipo: 'soplo', a, v: k > 0.15 ? (d < 24 ? 0.5 + 0.5 * k : 0.3) : 0, dia: k > 0.15 ? (d < 24 ? 'Le llevas tu olor' : 'El viento va hacia él') : 'El viento te da en la cara' }]; if (d < 34 || c.alerta > 0.05) l.push({ tipo: 'ojo', x: c.p.x, y: c.p.y + 2.5, z: c.p.z, v: c.alerta, alerta: c.alerta > 0.35, abre: c.arriba || c.alerta > 0.35 ? 1 : 0.35 }); return l; }
    if (p === 4 && (this.w > 0 || this.carne < 1)) return { tipo: 'barra', fig: 'ciervo', v: this.carne }; return null;
  }
}
// Cómo se lleva: dónde cae el pecho del animal respecto a los ojos, y cómo le cuelga el cuello
const LOMO = { ad: -0.03, la: 0, al: -0.17, rx: 0, ry: PI / 2, rz: -1.36, c: [0, 0.62, -0.06] };
const xyz = (p) => [p.x, p.y, p.z];
// La lanza que lo mató, si sigue clavada
function J_lanza(J, q) { const f = J.flechas.l.find((o) => o.n === 'lanza' && o.e === 2 && o.gu === q); let d = { x: 0.35, y: -0.88, z: 0.25 }, p; if (f) { f.m.updateMatrixWorld(true); _v.setFromMatrixColumn(f.m.matrixWorld, 2).normalize(); d = { x: _v.x, y: _v.y, z: _v.z }; p = { x: f.p.x, y: f.p.y, z: f.p.z }; _q.setFromUnitVectors(_p.set(0, 0, 1), _v); f.gu = null; f.sop = null; f.de = J.jug; f.m.matrixAutoUpdate = true; f.m.quaternion.copy(_q); f.m.position.copy(f.p); return { f, d, p, p0: { ...p } }; } const o = J.flechas.dispara('lanza', q.p.x - d.x * 0.7, q.p.y + 0.95, q.p.z - d.z * 0.7, d.x, d.y, d.z, 1, 0, J.jug); o.e = 2; o.t = 0; J.flechas.orienta(o); return { f: o, d, p: { x: o.p.x, y: o.p.y, z: o.p.z }, p0: { x: o.p.x, y: o.p.y, z: o.p.z } }; }
