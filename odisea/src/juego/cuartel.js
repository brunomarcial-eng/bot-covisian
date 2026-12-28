// El cuartel de la muralla (canto primero). La guardia que duerme junto a la escalera saldría en cuanto cruja la puerta de la
// ciudad. Hay una viga de obra a la vuelta de la esquina: Odiseo se la lleva entre ronda y ronda y apuntala la puerta por
// fuera. Con las dos manos en la viga no se pelea. Se puede pasar de largo, y entonces en las Puertas Esceas salen todos.
import * as THREE from '../../vendor/three.min.js';
import { Constructor } from '../mundo/constructor.js';
import { limita, mezcla, suave, acerca } from '../nucleo/mates.js';

const PI = Math.PI, LARGO = 2.45, hyp = Math.hypot;
const PUERTA = { x: 20, z: -11 }, CAB = [20.04, 1.84, -10.83], PIE = [20.00, 0.04, -9.17]; // la viga puesta: cabeza contra la puerta, pie en tierra
const SUELO = [[13.95, 0.09, -20.35], [11.62, 0.09, -21.05]]; // tirada en el patio, a la luz del brasero
const VOCES = [[['Voz en el cuartel', '¿No te toca a ti la ronda?', 2.4], ['Otra voz', 'Esta noche no hay ronda. Esta noche se bebe.', 3.0]]];
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _d = V(), _o = V(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4();
const L3 = (a, b, u, s) => s.set(mezcla(a.x, b.x, u), mezcla(a.y, b.y, u), mezcla(a.z, b.z, u));

export class Cuartel {
  // p: 0 la viga en el suelo, 1 en brazos, 2 la puerta apuntalada
  constructor(G) {
    this.G = G; this.J = G.J; const { J } = this; this.t = 0; this.luzT = 0; this.golpe = 0; this.vib = 0; this.A = V(); this.B = V(); this.activa = true; this.S = J.M.cuartel ||= this.piezas();
    J.M.raiz.add(this.S.g); this.p = J.cuenta.cuartel || J.cuenta.desde === 3 ? 2 : 0; this.sitio(this.p ? [CAB, PIE] : SUELO); if (this.p) this.traba(true);
  }
  // La viga y las armas de la guardia arrimadas a la pared: se hacen una vez
  piezas() {
    const { J } = this, g = new THREE.Group(), C = new Constructor({ caja() {} }), v = new THREE.Group(); C.caja('madera', 0, 0, 0, 0.17, LARGO, 0.15, { r: 0.022, veta: 1, base: true, sub: 0.5, tinte: [0.78, 0.68, 0.56] }); for (const y of [0.26, LARGO - 0.30]) for (let i = -1; i < 2; i++) C.caja('soga', 0, y + i * 0.026, 0, 0.192, 0.026, 0.172, { r: 0.012, base: true, tinte: [0.8, 0.7, 0.55] });
    for (const [k, q] of Object.entries(C.termina())) { const m = new THREE.Mesh(q, J.M.mats[k]); m.castShadow = m.receiveShadow = true; v.add(m); } g.add(v); const velo = new THREE.Mesh(new THREE.BoxGeometry(0.16, LARGO, 0.14).translate(0, LARGO / 2, 0), new THREE.MeshBasicMaterial({ colorWrite: false })); velo.renderOrder = -5; velo.matrixAutoUpdate = false; velo.frustumCulled = false; return { g, v, velo };
  }
  quita() { const { J, S } = this; this.traba(false); S.g.removeFromParent(); S.velo.removeFromParent(); if (J.guion.guerra.porte === this.carga) J.guion.guerra.porte = null; this.lastre(0); J.son.bucle?.('multitud', 0); this.activa = false; }
  traba(si) { const { J } = this; if (si && !this.caja) this.caja = J.col.caja(20.07, -10.15, 0.12, 0.62, 0, 1.3, 0, { vista: false }); if (this.caja) { this.caja.activa = si; J.nav.repasa(18.6, 21.6, -11.4, -8.2); } }
  lastre(v) { if (this.J.lastre !== v && (v || this.puse)) { this.J.lastre = v; this.puse = !!v; } }
  sitio([a, b]) { this.A.set(...a); this.B.set(...b); this.coloca(); }
  // Los extremos mandan: A, la cabeza; B, el pie
  coloca() { const v = this.S.v; _d.copy(this.A).sub(this.B).normalize(); v.position.copy(this.B); v.quaternion.copy(_q.setFromUnitVectors(_y, _d)); }
  en(u, s) { return L3(this.B, this.A, u, s); }
  // La luz de las antorchas, a ojo: la que llega al medio de la viga
  alumbra(dt) {
    if ((this.luzT -= dt) > 0) return; this.luzT = 0.12; const { J } = this; this.en(0.55, _a); const l = J.horno.en(_a.x, _a.y + 0.25, _a.z, this.l_ ||= {}); let r = 0, g = 0, b = 0, x = 0, y = 0.4, z = 0; for (const [L, f] of [[l.a, l.fa], [l.b, l.fb]]) if (L) { r += L.r * f; g += L.g * f; b += L.b * f; const d = hyp(L.x - _a.x, L.y - _a.y, L.z - _a.z) || 1; x += (L.x - _a.x) / d * f; y += (L.y - _a.y) / d * f; z += (L.z - _a.z) / d * f; }
    const n = hyp(x, y, z) || 1, c = [r, g, b].map((q) => Math.min(255, Math.sqrt(Math.max(0, q) / 12) * 255)), k = [x / n, y / n, z / n].map((q) => 127.5 + 90 * q); for (const m of this.S.v.children) { const q = m.geometry.attributes, A = q.aLuz.array, D = q.aDir.array; for (let i = 0; i < A.length; i += 4) { A[i] = c[0]; A[i + 1] = c[1]; A[i + 2] = c[2]; A[i + 3] = 235; D[i] = k[0]; D[i + 1] = k[1]; D[i + 2] = k[2]; } q.aLuz.needsUpdate = q.aDir.needsUpdate = true; }
  }

  // ------------------------------------------------------------ en brazos: bajo el brazo derecho, con la punta por delante
  llevada(A, B) {
    const { J } = this, ju = J.jug, b = ju.bob || 0, f = ju.fase * PI, s = Math.sin(ju.g), c = Math.cos(ju.g), ojo = J.cam.position, lado = -0.20, y = ojo.y - 0.42 - 0.014 * b * Math.abs(Math.cos(f)), P = (d, h, k) => k.set(ojo.x + s * d + c * lado, y + h + 0.010 * b * Math.sin(f), ojo.z + c * d - s * lado), q = 0.05 + this.peso; P(1.52, 0.10 - q, A); P(-0.90, -0.20 + q * 0.6, B);
  }
  // Las manos, por debajo de la madera. Al levantarla, la derecha cambia de agarre: de coger de frente a llevarla bajo el brazo
  manos() {
    const k = this.junta ?? 1; _d.copy(this.A).sub(this.B).normalize(); _o.set(0, -1, 0).addScaledVector(_d, _d.y).normalize(); const e = this.en(mezcla(0.63, 0.80, k), _a).addScaledVector(_o, 0.085); e.x -= Math.cos(this.J.jug.g) * 0.03 * k; e.z += Math.sin(this.J.jug.g) * 0.03 * k; const f = this.en(mezcla(0.37, 0.58, k), _b).addScaledVector(_o, 0.085); return [[e.x, e.y, e.z], [f.x, f.y, f.z]];
  }
  eje() { const g = this.J.jug.g, k = mezcla(-1, 1, suave(0.2, 0.8, this.junta ?? 1)), q = 1 - Math.abs(k); _d.copy(this.A).sub(this.B).normalize(); _o.copy(_d).multiplyScalar(k); _o.x -= Math.cos(g) * q; _o.z += Math.sin(g) * q; _o.normalize(); return [[_d.x, _d.y, _d.z], [_o.x, _o.y, _o.z]]; }
  // La viga tapa las manos donde toca: la misma pieza, solo en profundidad, en la capa de los brazos
  sombrea() {
    const { J } = this, B = J.brazos, c = J.cam, m = this.S.velo, si = this.p === 1 || (!!J.uso && /viga|Apunt/.test(J.uso.texto)); if (m.parent !== B.escena) B.escena.add(m); m.visible = si; if (!si) return; const k = Math.tan(B.camara.fov * PI / 360) / Math.tan(c.fov * PI / 360); c.updateMatrixWorld(); this.S.v.updateMatrix(); _m.makeScale(k, k, 1); m.matrix.copy(c.matrixWorld).multiply(_m).multiply(_m2.copy(c.matrixWorld).invert()).multiply(this.S.v.matrix); m.matrixWorldNeedsUpdate = true;
  }
  coge() {
    const { J, G } = this, T0 = J.t; this.p = 1; this.t = 0; this.peso = 0.10; this.junta = 1; this.carga = { f: { tipo: 'agarra', gesto: 'abarca', ocupa: true, max: 0.60, manos: () => this.manos(), eje: () => this.eje() }, get t() { return J.t - T0; }, p: 1, fin: 0 }; G.guerra.porte = this.carga; this.lastre(0.62); J.son.toca('bulto', { vol: 0.35, tono: 1.2 }); J.hud.pista('viga'); G.interactua(); G.texto();
    if (!this.dijo) { this.dijo = true; J.luego(0.6, () => { if (this.activa && this.p === 1) J.hud.subtitulo('Odiseo', 'Con esto en la puerta, de ahí no sale nadie.', 2.8); }); }
  }
  // Se deja caer: con el botón de atacar, o si te hieren. Hace ruido
  tira() {
    const { J, G } = this, ju = J.jug, s = Math.sin(ju.g), c = Math.cos(ju.g), x = ju.p.x + s * 0.55, z = ju.p.z + c * 0.55; this.p = 0; G.guerra.porte = null; this.lastre(0); this.cae = { t: 0, a: this.A.clone(), b: this.B.clone(), x: V().set(x + c * 1.15, 0.09, z - s * 1.15), y: V().set(x - c * 1.15, 0.09, z + s * 1.15) };
    const k = this.cae; for (const q of [k.x, k.y]) { const i = J.nav.cerca?.(q.x, q.z, 0); if (i >= 0 && !J.nav.lib[J.nav.i(q.x, q.z)]) { const [X, Z] = J.nav.xz(i); q.x = X; q.z = Z; } } _d.copy(k.x).sub(k.y); const l = _d.length() || 1; _d.multiplyScalar(LARGO / l); k.x.copy(k.y).add(_d); G.interactua(); G.texto();
  }
  usables(U) {
    const { J } = this, m = () => this.en(0.5, _a);
    if (this.p === 0) { const c = this; U.push({ get x() { return m().x; }, y: 1, get z() { return m().z; }, r: 2.0, texto: 'Coger la viga', mant: 1.3, faena: { tipo: 'agarra', gesto: 'abarca', max: 0.66, baja: (p) => 0.98 * (1 - suave(0.35, 1, p)), mira: () => { m(); return { x: _a.x, y: _a.y, z: _a.z }; }, sitio: () => c.junto(), manos: () => c.manos(), eje: () => c.eje() }, ok: () => this.p === 0 && !this.cae && J.jug.p.y < 1.5 && !this.riña(), empieza: () => { const ju = J.jug, m0 = this.en(0.5, _a), s = Math.atan2(m0.x - ju.p.x, m0.z - ju.p.z); if ((this.A.x - this.B.x) * Math.cos(s) - (this.A.z - this.B.z) * Math.sin(s) < 0) { _b.copy(this.A); this.A.copy(this.B); this.B.copy(_b); this.coloca(); } this.a0 = this.A.clone(); this.b0 = this.B.clone(); this.peso = 0.10; }, mientras: (p) => this.alza(suave(0.35, 1, p)), suelta: () => { if (this.p === 0 && this.a0) { this.A.copy(this.a0); this.B.copy(this.b0); this.coloca(); } }, haz: () => this.coge() }); }
    if (this.p === 1) U.push({ x: PUERTA.x, y: 1, z: -9.9, r: 2.5, texto: 'Apuntalar la puerta', mant: 3.4, guarda: true, cola: 0.4, faena: { tipo: 'agarra', gesto: 'abarca', max: 0.58, baja: (p) => 0.30 * suave(0.1, 0.5, p), avance: () => 0.07 * this.empuje, mira: () => ({ x: 19.98, y: 1.12, z: -10.25 }), sitio: () => ({ x: 19.36, z: -9.42 }), manos: () => this.manos(), eje: () => this.eje() }, ok: () => this.p === 1 && J.jug.p.y < 1.5, traba: () => (this.riña() ? 'Te están viendo' : null), empieza: () => { this.G.guerra.porte = null; this.llevada(this.a0 = V(), this.b0 = V()); this.nG = 0; this.empuje = 0; }, mientras: (p) => this.apuntala(p), suelta: () => { if (this.p === 1) this.G.guerra.porte = this.carga; }, haz: () => this.puesta() });
  }
  junto() { const ju = this.J.jug; this.en(0.5, _a); _d.copy(this.A).sub(this.B); const l = hyp(_d.x, _d.z) || 1, nx = _d.z / l, nz = -_d.x / l, s = (ju.p.x - _a.x) * nx + (ju.p.z - _a.z) * nz >= 0 ? 1 : -1; return { x: _a.x + nx * s * 0.46, z: _a.z + nz * s * 0.46 }; }
  riña() { return this.J.guardias.some((g) => g.estado === 'combate'); }
  alza(u) { this.junta = u; this.llevada(_a, _b); this.A.lerpVectors(this.a0, _a, u); this.B.lerpVectors(this.b0, _b, u); this.coloca(); }
  // Primero la cabeza contra la hoja, luego el pie a tierra y dos empujones con el hombro
  apuntala(p) {
    const { J } = this, u = suave(0.02, 0.34, p), w = suave(0.16, 0.44, p), k = p < 0.5 ? 0 : p < 0.72 ? suave(0.52, 0.60, p) * 0.5 : 0.5 + 0.5 * suave(0.76, 0.84, p); this.empuje = p < 0.5 ? 0 : Math.max(Math.sin(limita((p - 0.50) / 0.18) * PI), Math.sin(limita((p - 0.74) / 0.18) * PI));
    _a.set(CAB[0], CAB[1] + 0.16 * (1 - k), CAB[2] + 0.03 * (1 - k)); _b.set(PIE[0], PIE[1] + 0.05 * (1 - k), PIE[2] + 0.17 * (1 - k)); _d.copy(_a).sub(_b).normalize(); _a.copy(_b).addScaledVector(_d, LARGO); this.A.lerpVectors(this.a0, _a, u); this.B.lerpVectors(this.b0, _b, w); this.A.y += 0.12 * Math.sin(PI * u); this.coloca();
    const n = p > 0.84 ? 3 : p > 0.60 ? 2 : p > 0.40 ? 1 : 0; if (n > this.nG) { this.nG = n; J.son.toca(n === 1 ? 'paso_madera' : 'bulto', { x: 20, y: 1, z: -10.8, vol: n === 1 ? 0.5 : 0.7, tono: n === 1 ? 0.7 : 0.9 }); J.son.toca('crujido', { x: 20, y: 1.4, z: -10.8, vol: 0.4, tono: 0.8 + 0.1 * n }); J.ruido(20, 1, -10, n === 1 ? 3 : 4.6); if (n > 1) { J.fx.polvo(PIE[0], 0.05, PIE[2], 6, 0.5); J.jug.tiembla?.(0.03); } }
  }
  puesta() {
    const { J, G } = this, ju = J.jug; this.p = 2; this.t = 0; G.guerra.porte = null; this.lastre(0); this.sitio([CAB, PIE]); this.traba(true); if (hyp(ju.p.x - 20.07, ju.p.z + 10.15) < 0.6) ju.p.x = 19.36; J.cuenta.cuartel = true; J.gloria(40, 'La guardia, encerrada'); J.logra({ m: G.caidos(), pos: [ju.p.x, 0, ju.p.z, ju.g], n: 'el cuartel, atrancado' }); G.interactua(); G.texto();
    J.luego(0.9, () => { if (this.activa) J.hud.dialogo([['Voz en el cuartel', '¿Habéis oído eso?', 1.9], ['Otra voz', 'El viento. Llena la copa.', 2.2]]); });
  }
  // ------------------------------------------------------------ en las Puertas Esceas: los de dentro quieren salir
  aporrea() { if (this.p !== 2 || this.golpe) return; this.golpe = 1.4; this.J.hud.subtitulo('Voz en el cuartel', '¡Nos han atrancado la puerta! ¡Empujad, empujad!', 2.8); }
  paso(dt) {
    const { J } = this, ju = J.jug; this.t += dt; this.alumbra(dt); this.sombrea(); this.peso = acerca(this.peso || 0, 0, 3, dt);
    if (this.cae) { const k = this.cae, a = k.t / 0.42; k.t += dt; const u = limita(k.t / 0.42), e = u * u; this.A.lerpVectors(k.a, k.x, e); this.B.lerpVectors(k.b, k.y, e); this.coloca(); if (u >= 1 && a < 1) { J.son.toca('bulto', { vol: 0.8, tono: 0.9 }); J.son.toca('paso_madera', { vol: 0.8, tono: 0.6 }); J.ruido(this.A.x, 0.5, this.A.z, 9); J.fx.polvo(this.B.x, 0.1, this.B.z, 6, 0.5); this.cae = null; } return; }
    if (this.p === 1 && this.G.guerra.porte === this.carga) { this.llevada(this.A, this.B); this.coloca(); this.lastre(0.62); if (ju.vivo && !J.uso && (J.ent.pulsa('atacar') || ju.tHerido > 0.2 || this.riña())) this.tira(); }
    if (this.p < 2 && !this.oyo && ju.p.y < 2 && hyp(ju.p.x - PUERTA.x, ju.p.z - PUERTA.z) < 5.5 && !this.riña()) { this.oyo = true; J.hud.dialogo(VOCES[0]); }
    if (this.golpe > 0 && this.G.fase === 3) { if ((this.golpe -= dt) <= 0) { this.golpe = 1.1 + Math.random() * 1.9; this.vib = 1; J.son.toca('bulto', { x: 20, y: 1.2, z: -11, vol: 1, tono: 0.75 + Math.random() * 0.2, ref: 14, max: 90 }); if (Math.random() < 0.5) J.son.toca('crujido', { x: 20, y: 1.2, z: -11, vol: 0.7, tono: 0.7, ref: 10, max: 60 }); if (hyp(ju.p.x - 20, ju.p.z + 11) < 26) J.fx.polvo(20, 1.9, -10.8, 5, 0.6); } if (this.vib > 0) { this.vib = Math.max(0, this.vib - dt * 3.2); const q = 0.028 * this.vib * Math.sin(this.vib * 26); this.A.set(CAB[0], CAB[1] + q * 0.6, CAB[2] + Math.abs(q)); this.B.set(...PIE); this.coloca(); } }
  }
  get pide() { return this.p < 2; }
  texto(h) { if (this.p === 0) h.objetivo('Atranca el cuartel', this.dijo ? 'Recoge la viga' : 'Junto a la muralla duerme la guardia: coge la viga'); else h.objetivo('Atranca el cuartel', 'Apuntala la puerta sin que te oigan'); }
  marca(l) { if (this.p === 0) { this.en(0.5, _a); l.push({ x: _a.x, y: _a.y + 0.9, z: _a.z }); } else l.push({ x: PUERTA.x, y: 2.5, z: PUERTA.z + 0.3 }); }
}
