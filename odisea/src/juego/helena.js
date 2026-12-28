// Las voces de Helena (Odisea, IV, 274-289). Con los griegos ya dentro del caballo, ella da tres vueltas alrededor y llama a
// cada uno con la voz de su mujer. Diomedes quiere salir, Neoptólemo no suelta la espada y Anticlo va a contestar: Odiseo
// los sujeta y le tapa la boca. Entre voz y voz, Deífobo tantea la madera con la lanza.
import * as THREE from '../../vendor/three.min.js';
import { Figurante } from './figurante.js';
import { geoArma } from '../personajes/armas.js';
import { HUESOS } from '../personajes/esqueleto.js';
import { CABALLO } from '../mundo/mundo.js';
import { limita, mezcla, suave, acerca, difAng } from '../nucleo/mates.js';

const PI = Math.PI, Y = 4.40, CAB = HUESOS.indexOf('cabeza'), BRI = HUESOS.indexOf('brazoI'), BRD = HUESOS.indexOf('brazoD'), PUNTA = 1.42, az = (a) => (Math.random() - 0.5) * 2 * a;
const _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3();
// Cada voz: por dónde anda la antorcha, qué se oye y a quién llama: [quién, a los cuántos segundos, cuánto sube por segundo, cuánto hay que sujetarlo]
const VUELTAS = [
  { a: 1.75, di: [['La voz de Egialea', 'Diomedes… Soy yo, tu mujer. He cruzado el mar para buscarte.', 3.6], ['Odiseo', 'Es Helena, que las imita. ¡Quietos!', 2.4]], l: [['diomedes', 1.8, 0.145, 2.2]] },
  { a: 4.35, di: [['La voz de Deidamía', 'Neoptólemo, hijo mío. ¿No vas a abrirle a tu madre?', 3.4], ['La voz de Egialea', 'Diomedes, ¿ya no me quieres?', 2.6]], l: [['neoptolemo', 1.6, 0.150, 2.2], ['diomedes', 5.0, 0.125, 1.5]] },
  { lanzas: 3, di: [['Deífobo', 'Basta de voces. Si hay alguien, el bronce lo encontrará.', 3.0]] },
  { a: 5.10, di: [['La voz de su mujer', 'Anticlo… Anticlo. Tengo frío aquí fuera.', 3.2], ['La voz de su mujer', 'Dime solo una palabra, y me iré tranquila.', 3.2], ['La voz de su mujer', 'Anticlo, ¿es que no estás ahí?', 3.0]], l: [['anticlo', 1.4, 0.185, 5.0], ['neoptolemo', 5.4, 0.085, 1.6]] },
];
const NOMBRE = { diomedes: 'Diomedes', neoptolemo: 'Neoptólemo', anticlo: 'Anticlo' };

export class Helena {
  constructor(G) {
    this.G = G; this.J = G.J; this.i = -1; this.t = 0; this.tE = 6.4; this.sos = 0; this.an = 0.4; this.anM = 0.9; this.hom = []; this.lan = null; this.activa = true;
    this.anticlo = new Figurante(this.J, 'anticlo', { x: -1.0, y: Y, z: 1.05, g: PI / 2 + 0.25, pose: 'sentado', armas: '', padre: this.J.M.caballo }); this.anticlo.dentro = true; G.aliados.push(this.anticlo);
    for (const [k, f] of [['diomedes', G.aliados[0]], ['neoptolemo', G.aliados[2]], ['anticlo', this.anticlo]]) this.hom.push({ k, f, nom: NOMBRE[k], x: f.p.x, z: f.p.z, g: f.g, pose: f.ani.nomPos, v: 0, sube: 0, suj: 0, pie: 0, l: null });
    this.fuego = { x: 0, y: 4.7, z: 0, tam: 0.5, tipo: 'mano', luz: { on: true }, enc: 1 }; this.luz = { x: 0, y: 4.9, z: 0, f: 2.2, c: [1, 0.62, 0.30], on: true }; this.J.M.fuego.lista.push(this.fuego); this.J.M.fuego.refresca(); this.J.lucesDin.push(this.luz); this.reflejo = { x: 0.1, y: 5.55, z: CABALLO.z + 0.2, f: 0.9, c: [1, 0.72, 0.44], on: true }; this.J.lucesDin.push(this.reflejo); this.mueveLuz(0);
    this.J.hud.dialogo([['Deífobo', 'Una ofrenda, dicen. ¿Y si viene llena de aqueos?', 2.9], ['Helena', 'Déjame a mí. Conozco la voz de todas sus mujeres.', 3.2]]);
  }
  quita() { const { J } = this, l = J.M.fuego.lista, i = l.indexOf(this.fuego), j = J.lucesDin.indexOf(this.luz); if (i >= 0) { l.splice(i, 1); J.M.fuego.refresca(); } if (j >= 0) J.lucesDin.splice(j, 1); const k = J.lucesDin.indexOf(this.reflejo); if (k >= 0) J.lucesDin.splice(k, 1); this.quitaLanza(); this.activa = false; }
  quitaLanza() { if (this.lan) { this.lan.m.removeFromParent(); this.lan = null; } }
  // ------------------------------------------------------------ sitios del cuerpo, en el mundo
  punto(f, h, dx = 0, dy = 0, dz = 0) { const m = f.per.esq.huesos[h].matrix.elements, s = Math.sin(f.g), c = Math.cos(f.g), X = m[12] + m[0] * dx + m[4] * dy + m[8] * dz, V = m[13] + m[1] * dx + m[5] * dy + m[9] * dz, Z = m[14] + m[2] * dx + m[6] * dy + m[10] * dz; return { x: CABALLO.x + f.p.x + X * c + Z * s, y: f.p.y + V, z: CABALLO.z + f.p.z - X * s + Z * c }; }
  // La antorcha de fuera: se ve por las rendijas y su luz va pasando de tabla en tabla
  mueveLuz(dt) {
    const { J } = this, a0 = this.an; this.an = acerca(this.an, this.anM, 1.1, dt); const x = Math.sin(this.an) * 2.5, z = CABALLO.z + Math.cos(this.an) * 4.3, F = this.fuego, y = 4.7 + 0.08 * Math.sin(J.t * 2.3); F.x = x; F.y = y; F.z = z; J.M.fuego.mueve?.(F); const u = this.an * 19, r = 0.55 + 0.45 * Math.max(0, Math.sin(u)) * (0.7 + 0.3 * Math.sin(u * 2.7)); this.luz.x = x * 0.80; this.luz.y = y + 0.1; this.luz.z = CABALLO.z + Math.cos(this.an) * 3.4; this.luz.f = 2.4 * r; const L = this.lan; if (L) { this.luz.x = L.s * 1.25; this.luz.y = L.y + 0.25; this.luz.z = CABALLO.z + L.z; this.luz.f = 1.5 + 0.5 * Math.sin(J.t * 17); } if (J.lampL) J.lampL.f = acerca(J.lampL.f, 3.4, 1.5, dt);
    this.paN = (this.paN || 0) + Math.abs(this.an - a0) * 4; if (this.paN > 0.62) { this.paN = 0; J.son.toca('paso_piedra', { x, y: 0.2, z, vol: 0.55, tono: 0.95 + az(0.08), ref: 4, max: 24 }); }
  }
  // ------------------------------------------------------------
  sigue() {
    const { J } = this; this.i++; this.t = 0; const V = VUELTAS[this.i]; if (!V) return this.fin(); if (V.di) J.hud.dialogo(V.di); for (const m of this.hom) { m.l = null; m.calmo = true; }
    if (V.lanzas) { this.nL = J.dif.vista < 1 ? 2 : V.lanzas; this.tL = 2.6; } else { this.anM += ((V.a - this.anM) % (PI * 2) + PI * 2) % (PI * 2); for (const [k, en, r, d] of V.l) { const m = this.hom.find((q) => q.k === k); m.l = { en, r: r * (J.dif.ritmo || 1), d }; m.calmo = false; m.u = null; } } this.G.interactua(); this.G.texto();
  }
  paso(dt) {
    const { J } = this, ju = J.jug; this.t += dt; this.mueveLuz(dt); if (this.t > 1.2 && this.i < 1) J.hud.pista('voces1'); if (this.i < 0) { if (this.t >= this.tE) this.sigue(); } else {
      const V = VUELTAS[this.i]; if (V.lanzas) this.pincha(dt); else { if (this.lan) this.pincha(dt); if (this.t > 2 && this.hom.every((m) => m.calmo) && !this.lan && J.hud.resta() < 0.3) { if ((this.tE = (this.tE || 0) - dt) < 0) { this.tE = 0.9; this.sigue(); if (!this.activa) return; } } else this.tE = 0.9; }
    }
    let peor = 0; for (const m of this.hom) { this.hombre(m, dt); if (!m.calmo) peor = Math.max(peor, m.v); } if (peor > 0.45) { this.tLat = (this.tLat || 0) - dt; if (this.tLat <= 0) { this.tLat = 1.05 - 0.6 * peor; J.son.toca('latido', { vol: 0.35 + 0.5 * peor }); } } if (!ju.vivo) this.J.hud.fijas?.delete('voces1'); this.tTx = (this.tTx || 0) - dt; if (this.tTx <= 0) { this.tTx = 0.3; this.G.texto(); }
  }
  // Se levanta según le tira la voz; sujeto, vuelve al banco
  hombre(m, dt) {
    const { J } = this, f = m.f, l = m.l; m.suj = Math.max(0, m.suj - dt); if (l && !m.calmo && this.t > l.en) { if (!m.vio) { m.vio = true; this.G.texto(); J.son.toca('aliento', { ...this.punto(f, CAB), vol: 0.7, tono: 1.1 }); } if (m.suj <= 0 && !this.lan) m.v = Math.min(1, m.v + l.r * dt); if (m.v >= 1) this.grita(m); } if (m.calmo) { m.v = Math.max(0, m.v - dt * 0.8); m.vio = false; }
    const arriba = m.v > (m.arr ? 0.16 : 0.26); if (arriba !== !!m.arr) { m.arr = arriba; f.ani.postura(arriba ? (m.k === 'neoptolemo' ? 'espada' : 'libre') : m.pose); J.son.toca('crujido', { ...this.punto(f, 0), vol: 0.35, tono: 1.2 }); } m.pie = acerca(m.pie, m.arr ? 1 : 0, 5, dt); const s = Math.sign(m.x), q = m.suj > 0 ? 1 : 0, te = m.v * m.v * (q ? 0.012 : 0.005);
    f.p.x = mezcla(m.x, s * 0.72, m.pie) + te * Math.sin(J.t * 27 + m.z); f.p.z = m.z + te * Math.sin(J.t * 21); f.p.y = Y + 0.002; const ju = J.jug, px = ju.p.x - CABALLO.x, pz = ju.p.z - CABALLO.z; f.g = mezcla(m.g, -s * PI / 2 + limita(difAng(-s * PI / 2, Math.atan2(px - f.p.x, pz - f.p.z)), -0.7, 0.7), m.pie); f.ani.foco = m.arr ? { x: px, y: ju.ojos() - 0.05, z: pz } : null; if (m.v > 0.35 && (m.tH = (m.tH || 0) - dt) <= 0) { m.tH = 1.4; f.ani.habla(0.5 + m.v * 0.5); if (q) { f.ani.impulso?.(az(0.5), az(0.5), 0.2); J.son.toca('grunido', { ...this.punto(f, CAB), vol: 0.25, tono: 1.25 }); } }
  }
  grita(m) {
    const { J } = this; this.sos++; m.v = 0.42; J.hud.subtitulo(m.nom, m.k === 'neoptolemo' ? '¡Abrid! ¡Dejadme sal…!' : '¡Estoy aq…!', 1.6); m.f.ani.habla(0.6); J.son.toca('alerta', { vol: 0.7 }); J.cuenta.callados = false; this.fallo = true; if (this.sos >= 3) { J.luego(1.0, () => { if (!J.jug.vivo || !this.activa) return; J.hud.dialogo([['Deífobo', '¡Hay hombres dentro! ¡Traed fuego!', 2.6]]); J.jug.tInv = 0; J.jug.bloquea = false; J.jug.hiere(999, null, 'fuego'); }); return; }
    J.hud.aviso(this.sos === 1 ? 'Lo han oído. Otra vez y sospecharán' : 'Un grito más y estáis perdidos', 2.4); this.nL = 1; this.nace();
  }
  // ------------------------------------------------------------ la lanza: asoma la punta por una rendija, tantea y entra de golpe
  nace() {
    const { J } = this, ju = J.jug, s = Math.random() < 0.5 ? -1 : 1, z = limita(ju.p.z - CABALLO.z + az(0.12), -2.1, 2.1); this.quitaLanza(); const m = new THREE.Mesh(geoArma('lanza'), this.anticlo.per.mat); m.matrixAutoUpdate = false; m.frustumCulled = false; J.M.escena.add(m); this.lan = { m, s, z, t: 0, y: Y + 1.22 + az(0.06), d: 1.25 / (J.dif.ritmo || 1), e: 0 }; this.anM = this.an + (((s > 0 ? PI / 2 : PI * 1.5) - this.an) % (PI * 2) + PI * 3) % (PI * 2) - PI; J.son.toca('crujido', { x: s * 1.4, y: Y + 1.2, z: CABALLO.z + z, vol: 0.9, tono: 1.25 }); J.hud.fija('lanza1'); this.posa(0);
  }
  posa(e) { // e: cuánto entra la punta
    const L = this.lan, X = CABALLO.x + L.s * (1.56 - e), k = L.e === 0 ? 1 : 0; _z.set(-L.s, -0.03 + 0.05 * k * Math.sin(L.t * 9), 0.06 * k * Math.sin(L.t * 6.3)).normalize(); _x.set(0, 1, 0).cross(_z).normalize(); _y.crossVectors(_z, _x); _x.multiplyScalar(1.5); _y.multiplyScalar(1.5); L.m.matrix.makeBasis(_x, _y, _z).setPosition(X - _z.x * PUNTA, L.y - _z.y * PUNTA, CABALLO.z + L.z - _z.z * PUNTA); L.m.matrixWorldNeedsUpdate = true;
  }
  pincha(dt) {
    const { J } = this, L = this.lan; if (!L) { this.tL -= dt; if (this.tL <= 0) { if (this.nL > 0) { this.nL--; this.nace(); } else if (VUELTAS[this.i]?.lanzas) this.sigue(); } return; } L.t += dt; const W = CABALLO.z + L.z, P = { x: L.s * 1.4, y: L.y, z: W };
    if (L.e === 0) { this.posa(0.10 + 0.05 * suave(0, 0.5, L.t) + 0.02 * Math.sin(L.t * 11)); if (Math.random() < dt * 5) J.fx.chispas(P.x - L.s * 0.10, P.y, P.z, -L.s, 0, 0, 3); if (Math.random() < dt * 14) J.fx.una(P.x, P.y, P.z, -L.s * 0.3, -0.2, az(0.3), 0.7, 0.012, 0.5, 0.38, 0.24, 0.8, 1.5); if (L.t >= L.d) { L.e = 1; L.t = 0; J.son.toca('flecha_clava', { ...P, vol: 1, tono: 0.7 }); J.son.toca('crujido', { ...P, vol: 0.9, tono: 0.8 }); for (let i = 0; i < 16; i++) J.fx.una(P.x, P.y + az(0.06), P.z + az(0.08), -L.s * (1 + Math.random() * 2.4), az(0.9), az(0.9), 0.7 + Math.random() * 0.4, 0.010 + Math.random() * 0.016, 0.52, 0.38, 0.22, 0.95, 5); } return; }
    if (L.e === 1) { const e = 0.15 + 1.75 * suave(0, 0.10, L.t); this.posa(e); if (!L.dio && L.t > 0.05) { L.dio = true; const ju = J.jug, alto = ju.agachado ? 1.05 : 1.75; if (ju.vivo && Math.abs(ju.p.z - W) < 0.36 && L.y - ju.p.y < alto) { ju.bloquea = false; ju.hiere(24, { x: L.s * 2, z: W }, 'lanza'); this.fallo = true; } else { ju.tiembla(0.03); J.gloria(6, 'Ni un ruido'); } } if (L.t > 0.55) { L.e = 2; L.t = 0; J.son.toca('crujido', { ...P, vol: 0.5, tono: 1.1 }); } return; }
    this.posa(1.90 * (1 - suave(0, 0.35, L.t))); if (L.t > 0.4) { this.quitaLanza(); this.tL = 0.75; if (this.nL <= 0) J.hud.hecho('lanza1'); }
  }
  fin() {
    const { J } = this; if (!this.fallo) { J.cuenta.callados = true; J.gloria(40, 'Nadie ha contestado'); } J.hud.fijas.delete('voces1'); J.hud.dialogo([['Helena', 'Nadie. Solo madera y viento.', 2.6], ['Deífobo', 'Entonces a dormir. Esta noche, Troya descansa.', 3.0]]); this.anM = this.an + 0.8; this.ido = 0; for (const m of this.hom) m.calmo = true; this.cierra = true; this.activa = false; this.G.trasHelena();
  }
  // La antorcha se aleja mientras ya se quita la tranca
  marcha(dt) { this.ido += dt; for (const m of this.hom) this.hombre(m, dt); const u = suave(0.5, 7, this.ido), F = this.fuego; F.x = Math.sin(this.an) * (2.5 + 14 * u); F.y = mezcla(4.7, 2.0, limita(u * 3)); this.J.M.fuego.mueve?.(F); this.luz.f = 2.2 * (1 - limita(u * 2.5)); this.luz.on = this.luz.f > 0.05; if (this.ido > 7) { this.quita(); this.cierra = false; } }

  // ------------------------------------------------------------ lo que se puede hacer, lo que se lee y lo que se señala
  usables() {
    return this.hom.map((m) => { const H = this, f = m.f, ant = m.k === 'anticlo', s = Math.sign(m.x), cara = () => H.punto(f, CAB, 0, 0.055, 0.105); return { get x() { return CABALLO.x + f.p.x; }, y: Y + 1, get z() { return CABALLO.z + f.p.z; }, r: 1.7, texto: ant ? 'Taparle la boca a Anticlo' : `Sujetar a ${m.nom}`, get mant() { return m.l?.d || 2; }, cola: 0.3, guarda: true, ok: () => H.activa && !!m.l && !m.calmo && m.vio && !H.lan, empieza: () => { H.J.son.toca('blando', { ...cara(), vol: 0.45, tono: 1.2 }); },
      faena: { tipo: ant ? 'calla' : 'empuja', sitio: () => ({ x: CABALLO.x + f.p.x - s * 0.62, z: CABALLO.z + f.p.z }), mira: () => (ant ? cara() : H.punto(f, CAB, 0, -0.16, 0.06)), punto: cara, nuca: () => H.punto(f, s < 0 ? BRD : BRI, 0, 0.02, 0.05), tira: () => 0.4 + m.v, fuerza: () => 0.35 + 0.3 * Math.sin(H.J.t * 9), manos: () => { const a = H.punto(f, BRD, 0, 0.0, 0.07), b = H.punto(f, BRI, 0, 0.0, 0.07); return [a, b]; } },
      mientras: (p, dt) => { m.suj = 0.25; m.v = Math.max(0.05, m.v - dt * (ant ? 0.13 : 0.30)); if (Math.random() < dt * 5) H.J.jug.tiembla(0.006 + 0.012 * m.v); }, haz: () => { m.calmo = true; m.v = Math.min(m.v, 0.2); H.J.son.toca('aliento', { ...cara(), vol: 0.5, tono: 0.9 }); H.J.hud.hecho('voces1'); H.G.texto(); } }; });
  }
  medidor() { const m = this.hom.filter((q) => !q.calmo && q.vio).sort((a, b) => b.v - a.v)[0]; if (!m || this.lan) return null; return { tipo: 'barra', fig: 'boca', v: m.v, color: m.v > 0.66 ? '#ff5a3a' : m.v > 0.36 ? '#e08a3c' : '#e8dcc0', dia: m.suj > 0 ? `${m.nom} forcejea` : `${m.nom} va a contestar`, dy: this.J.ent.modo === 'tactil' ? -92 : 0 }; }
  texto(h) { const l = this.hom.filter((q) => !q.calmo && q.vio).sort((a, b) => b.v - a.v); h.objetivo('Que nadie conteste', this.lan || VUELTAS[this.i]?.lanzas ? 'Apártate de la punta de bronce' : l.length ? (l[0].k === 'anticlo' ? 'Tápale la boca a Anticlo' : `Sujeta a ${l.map((q) => q.nom).join(' y a ')}`) : 'Helena ronda el caballo'); }
  marcas() { const L = this.lan; if (L && L.e < 2) return [{ x: L.s * 1.38, y: L.y + 0.16, z: CABALLO.z + L.z, color: '#ff5a3a', cerca: true, sec: true }]; return this.hom.filter((m) => !m.calmo && m.vio).map((m) => { const c = this.punto(m.f, CAB); return { x: c.x, y: c.y + 0.30, z: c.z, color: m.v > 0.6 ? '#ff5a3a' : '#e08a3c', cerca: true, sec: true }; }); }
}
