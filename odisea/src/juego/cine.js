// Cinemáticas en tiempo real: planos con cámara, luz, sonido y subtítulos.
import * as THREE from '../../vendor/three.min.js';
import { Figurante } from './figurante.js';
import { CABALLO } from '../mundo/mundo.js';
import { mezcla, suave, limita, azar, ruido1, TAU } from '../nucleo/mates.js';
const _t = new THREE.Vector3();
const mano = (cam, t, f = 1) => { cam.rotateX((ruido1(t * 0.9) - 0.5) * 0.010 * f); cam.rotateY((ruido1(t * 0.8 + 40) - 0.5) * 0.012 * f); cam.rotateZ((ruido1(t * 0.7 + 80) - 0.5) * 0.008 * f); };
export class Cine {
  constructor(J) { this.J = J; this.activa = false; }
  empieza(planos, alFin) { const { J } = this; this.planos = planos; this.i = -1; this.alFin = alFin; this.activa = true; J.bloqueo = true; this.fov = J.cam.fov; J.hud.cine(true); this.sig(); }
  sig() { const p = this.planos[this.i]; p?.fin?.(); this.i++; const n = this.planos[this.i]; if (!n) { this.activa = false; this.J.bloqueo = false; this.J.saltable = false; this.J.hud.cine(false); this.J.cam.fov = this.J.fov; const f = this.alFin; this.alFin = null; f?.(); return; } this.t = 0; n.ini?.(); }
  salta() { if (!this.activa) return; const { J } = this; for (let k = this.i; k < this.planos.length; k++) { const p = this.planos[k]; if (k > this.i) p.siempre?.(); p.fin?.(); } this.i = this.planos.length; this.activa = false; J.bloqueo = false; J.saltable = false; J.hud.cine(false); J.hud.tSub = 0.01; J.hud.colaSub = []; J.hud.tRot = 0.01; J.cam.fov = J.fov; const f = this.alFin; this.alFin = null; f?.(); }
  paso(dt) { if (!this.activa) return; const p = this.planos[this.i]; this.t += dt; const u = limita(this.t / p.dur); const f = p.fundido ?? 0.45; this.J.fundido = Math.max(1 - limita(this.t / (p.entra ?? f)), p.sale === 0 ? 0 : 1 - limita((p.dur - this.t) / (p.sale ?? f))); p.paso?.(this.t, u, dt); if (this.t >= p.dur) this.sig(); }
}
// Cámara: coloca en c mirando a o, con el campo de visión dado
// En pantallas verticales se abre el ángulo para conservar el ancho del encuadre
const abre = (J, f) => (J.cam.aspect > 1.5 ? f : Math.min(125, 2 * Math.atan(Math.tan(f * Math.PI / 360) * 1.6 / J.cam.aspect) * 180 / Math.PI));
const mira = (J, c, o, fov) => { const k = J.cam; k.position.set(...c); k.up.set(0, 1, 0); k.lookAt(_t.set(...o)); if (fov) k.fov = abre(J, fov); k.updateProjectionMatrix(); };
const L3 = (a, b, t) => a.map((v, i) => mezcla(v, b[i], t));

// ------------------------------------------------------------------ prólogo: del amanecer en la playa a la noche en la plaza
export function prologo(J) {
  const { M, son, hud } = J, cab = M.caballo, cielo = M.cielo, R = azar(8); let G = []; const relleno = { x: 0, y: 0, z: 0, f: 1, c: [1, 0.8, 0.6], dia: true, on: true }; const limpia = () => { G.forEach((g) => g.quita()); G = []; const i = J.lucesDin.indexOf(relleno); if (i >= 0) J.lucesDin.splice(i, 1); J.haces.pon(cielo, 0); };
  const rellena = (f, c) => { relleno.x = cab.position.x - 0.45; relleno.y = cab.position.y + 6.55; relleno.z = cab.position.z - 0.1; relleno.f = f; relleno.c = c; }; const pon = (m, op) => { const f = new Figurante(J, m, op); G.push(f); return f; };
  const dia = (mom) => { J.noche = false; M.uHorno.value = 0; cielo.pon(mom); M.fuego.ver(false); };
  const comp = (ini = 'sentado') => { // los compañeros, dentro del caballo
    const Y = 4.40, d = pon('diomedes', { x: 0.98, y: Y, z: -0.55, g: -Math.PI / 2 - 0.25, pose: ini, padre: cab, armas: 'e', sombra: true }), e = pon('epeo', { x: 1.0, y: Y, z: 1.55, g: -Math.PI / 2 - 0.1, pose: 'sentado', padre: cab }), n = pon('neoptolemo', { x: -1.0, y: Y, z: -1.55, g: Math.PI / 2 + 0.35, pose: 'sentadoArma', padre: cab, armas: 'e' }); const od = { x: -0.86, y: 5.56, z: 1.15 }; d.ani.foco = od; e.ani.foco = { x: 0.2, y: 5.1, z: 0.2 }; n.ani.foco = { x: 0.9, y: 5.5, z: -0.2 }; G.d = d; G.e = e; G.n = n; J.lucesDin.push(relleno); };
  const dentro = (t, u, meneo, yaw, pitch, fov = 62) => { // la mirada de Odiseo, sentado en el banco
    const k = J.cam, z = CABALLO.z; void z; const s = meneo; k.position.set(cab.position.x - 0.86 + Math.sin(t * 1.9) * 0.012 * s, cab.position.y + 5.60 + (Math.abs(Math.sin(t * 2.6)) * 0.022 + (ruido1(t * 7) - 0.5) * 0.014) * s, cab.position.z + 1.15 + Math.sin(t * 1.3) * 0.016 * s); k.rotation.set(pitch + (ruido1(t * 3.1) - 0.5) * 0.030 * s, yaw + (ruido1(t * 2.3 + 9) - 0.5) * 0.034 * s, Math.sin(t * 1.9) * 0.014 * s, 'YXZ'); k.fov = abre(J, fov); k.updateProjectionMatrix(); };
  const cruje = { t: 0 }; const quejas = (t, cada = 1.1, vol = 0.5) => { if (t > cruje.t) { cruje.t = t + cada * R.entre(0.6, 1.5); son.toca('crujido', { vol: vol * R.entre(0.5, 1), tono: R.entre(0.6, 1.1) }); } };
  const rota = (dt, v) => { J.balanceo = (J.balanceo || 0) + dt; cab.rotation.z = Math.sin(J.balanceo * 1.7) * 0.0045 * v; cab.rotation.x = Math.sin(J.balanceo * 2.3) * 0.003 * v; };
  const quieto = () => { cab.position.set(CABALLO.x, 0, CABALLO.z); cab.rotation.set(0, 0, 0); };
  const final = () => { limpia(); quieto(); J.noche = true; M.uHorno.value = 1; cielo.pon('noche'); M.fuego.ver(true); cielo.radioSombra(J.cal.radioSombra); M.flota.visible = true; for (const k of ['multitud', 'ruedas']) son.bucle(k, 0); J.brazos.sentado = 0; J.adentro = null; };
  J.saltable = true;
  return [
    { // 1. la playa, al alba
      dur: 6.6, entra: 1.6, ini() { dia('alba'); cielo.radioSombra(26); M.flota.visible = false; hojas(J, 0); const zc = 126; cab.position.set(0, M.altura(0, zc) - 0.05, zc); J.hojaPlaya = zc; son.estado('viaje'); son.bucle('mar', 0.75); son.bucle('viento', 0.6); son.bucle('grillos', 0); hud.rotulo('Costa de Troya', 'Décimo año de guerra', 4.2);
        for (const [x, z, g, m, a, po] of [[-4.6, 118.5, 0.7, 'guardia', 'ls', 'lanza'], [-6.1, 119.6, 1.0, 'aldeano', '', 'libre'], [5.4, 121.5, -0.9, 'guardia2', 'es', 'espada'], [3.6, 116.9, -0.2, 'aldeano2', '', 'libre'], [-3.2, 116.4, 0.35, 'aldeano', '', 'libre'], [7.2, 124.0, -1.3, 'aldeano', '', 'libre']]) pon(m, { x, y: M.altura(x, z), z, g, armas: a, pose: po, control: (f) => { f.ani.miradaV = -0.32; } }); },
      paso(t, u) { const e = suave(0, 1, u), c = L3([13.5, M.altura(13.5, 101) + 1.15, 101], [9.5, M.altura(9.5, 104) + 1.5, 104.5], e); mira(J, c, L3([1.5, cab.position.y + 5.0, 126], [0, cab.position.y + 5.7, 126], e), 44); mano(J.cam, t, 0.7); if (t > 2.6 && !this.a) { this.a = 1; hud.dialogo([['Odiseo', 'Diez años de asedio. Esta mañana, la playa amaneció vacía.', 3.6]]); } }, fin: limpia, siempre() { } },
    { // 2. dentro del vientre, en marcha
      dur: 8.2, ini() { dia('tarde'); cielo.radioSombra(5); const z = 70; cab.position.set(0, M.altura(0, z) + 0.1, z); comp(); J.adentro = cab; J.brazos.sentado = 1; son.bucle('ruedas', 0.8); son.bucle('mar', 0.12); son.bucle('viento', 0.25); son.bucle('multitud', 0.10); hud.dialogo([['Odiseo', 'Solo dejamos un regalo.', 2.3], ['Neoptólemo', '¿Y si deciden quemarlo?', 2.3], ['Odiseo', 'Entonces arderemos en silencio.', 2.9]]); cruje.t = 0; },
      paso(t, u, dt) { cab.position.z -= dt * 1.5; cab.position.y = M.altura(0, cab.position.z) + 0.1 + Math.sin(t * 2.6) * 0.012; rota(dt, 1.6); quejas(t); if (t > 4.6 && !this.s) { this.s = 1; G.d.ani.postura('silencio'); } if (Math.random() < dt * 1.6) son.toca('paso_madera', { vol: 0.35, tono: 0.5 }); rellena(1.5, [1, 0.82, 0.62]); J.haces.pon(cielo, 1); const e = suave(0.36, 0.74, u); dentro(t, u, 1, mezcla(-0.16, -0.86, e), mezcla(-0.03, -0.055, e), mezcla(62, 40, e)); }, fin: limpia, siempre() { } },
    { // 3. cruza la puerta tirado por los troyanos
      dur: 6.4, ini() { dia('tarde'); cielo.radioSombra(24); J.adentro = null; J.brazos.sentado = 0; hojas(J, 1.5); cab.position.set(0, 0, 3.4); son.bucle('multitud', 0.85); son.bucle('ruedas', 0.7); son.estado('viaje'); hud.dialogo([['Troyano', '¡Tirad! ¡A la plaza, para Atenea!', 2.6]]);
        for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, z = -2.4 - Math.floor(i / 2) * 1.55; pon(['aldeano', 'aldeano2', 'guardia', 'aldeano', 'aldeano2'][i % 5], { x: s * (0.95 + R() * 0.25), y: 0, z, g: Math.PI, pose: 'tira', control: (f) => { f.vz = -1.35 - 0.35 * Math.sin(J.t * 2.4 + 0.3); f.vx = 0; }, lejos: i > 5 && J.cal.lodCerca < 10 }); }
        for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, z = -10.4 - Math.floor(i / 2) * 2.0; const x = s * R.entre(3.4, 5.4); pon(i % 3 ? (i % 2 ? 'aldeano' : 'aldeano2') : 'guardia2', { x, y: 0, z, g: Math.atan2(-x * 0.8, 4 - z) + R.entre(-0.2, 0.2), pose: i % 4 === 3 ? 'libre' : 'vitorea', lejos: J.cal.lodCerca < 10, control: (f) => { f.p.y = Math.max(0, Math.sin(J.t * 5 + i) * 0.10) * (i % 4 === 3 ? 0 : 1); } }); } },
      paso(t, u, dt) { cab.position.z -= dt * (1.35 + 0.35 * Math.sin(J.t * 2.4)); rota(dt, 1.2); quejas(t, 0.8); const e = suave(0, 1, u); mira(J, L3([2.7, 0.75, -21.0], [2.1, 1.0, -19.8], e), L3([-0.2, 4.4, -2], [0, 5.6, -5], e), mezcla(40, 47, e)); mano(J.cam, t, 1); }, fin: limpia, siempre() { } },
    { // 4. en la plaza: se apagan los cantos y cae la noche
      dur: 9.6, sale: 0.7, ini() { quieto(); hojas(J, 0); comp(); J.adentro = cab; J.brazos.sentado = 1; cielo.radioSombra(5); J.noche = false; M.fuego.ver(true); J.lampara(true); son.bucle('ruedas', 0); son.bucle('mar', 0); hud.dialogo([['Epeo', 'Ya no cantan.', 2.6], ['Odiseo', 'Esperad. Que muera la última hoguera.', 3.4], ['Odiseo', 'Ahora.', 1.8]]); },
      paso(t, u) { const n = suave(0.12, 0.80, u); cielo.mezcla('ocaso', 'noche', n); M.uHorno.value = suave(0.25, 0.85, u); J.noche = u > 0.45; son.bucle('multitud', 0.42 * (1 - suave(0, 0.52, u))); son.bucle('grillos', 0.8 * suave(0.45, 0.9, u)); son.bucle('viento', 0.22); if (u > 0.4) son.estado('nada'); quejas(t, 2.6, 0.25); if (t > 6.4 && !this.s) { this.s = 1; G.d.ani.postura('sentadoArma'); } rellena(mezcla(1.6, 0.45, n), [1, mezcla(0.5, 0.7, n), mezcla(0.24, 1.1, n)]); J.haces.pon(cielo, mezcla(1.3, 0.8, n)); dentro(t, u, 0.16, mezcla(-0.30, -0.90, suave(0.08, 0.55, u)), mezcla(-0.05, -0.60, suave(0.70, 0.95, u)), mezcla(56, 48, suave(0, 0.6, u))); }, fin: final, siempre() { } },
  ];
}
export function hojas(J, a) { J.puerta = a; for (const h of J.M.hojas) { h.g.rotation.y = -h.s * a; h.col.activa = a < 0.35; } }

// ------------------------------------------------------------------ la señal
export function senal(J) {
  const { M, son, hud } = J, S = M.T.zonas.senal, F = M.faroles; const enc = (n) => F.forEach((f, i) => { f.luz.on = [4, 3, 5, 2, 6, 1, 7, 0, 8].indexOf(i) < n; });
  J.saltable = true;
  return [
    { dur: 4.2, ini() { son.toca('encender', { vol: 1 }); son.estado('gloria'); J.horno.enciende(S.luz, true); J.sombraFuego = 1; }, paso(t, u) { const e = suave(0, 1, u); mira(J, L3([13.5, 13.4, -13.5], [15.5, 15.4, -9.5], e), [7, 13.4, -1.2], 48); mano(J.cam, t, 0.8); }, siempre() { }, fin() { } },
    { dur: 5.4, ini() { hud.dialogo([['Odiseo', 'Miradla bien, Agamenón.', 2.4], ['', 'En el mar, uno a uno, se encienden los faroles.', 2.8]]); son.bucle('mar', 0.5); }, paso(t, u) { mira(J, L3([11.4, 14.9, -8.6], [10.7, 14.4, -7.0], suave(0, 1, u)), [30, 1, 330], 36); enc(Math.floor(limita((t - 1.1) / 3.2) * 9.01)); mano(J.cam, t, 0.5); }, siempre() { }, fin() { enc(9); son.bucle('mar', 0.08); } },
    { dur: 3.4, ini() { son.toca('cuerno', { vol: 0.9 }); hud.dialogo([['Centinela', '¡La torre! ¡Han encendido la torre!', 2.8]]); son.estado('tension'); }, paso(t, u) { mira(J, L3([-9.5, 2.0, -24.5], [-8.6, 1.7, -22.5], suave(0, 1, u)), [3.5, 7.8, -4], 50); mano(J.cam, t, 1.6); }, siempre() { }, fin() { } },
  ];
}
// ------------------------------------------------------------------ la caída de Troya
export function asalto(J) {
  const { M, son, hud } = J, G = [], R = azar(31); const corre = (n, lejos) => { for (let i = 0; i < n; i++) { const f = i === 0 ? 'diomedes' : i === 1 ? 'neoptolemo' : 'griego', col = (i % 4) - 1.5, fi = Math.floor(i / 4), x = col * 1.35 + R.entre(-0.25, 0.25), z = 6 + fi * 2.1 + R.entre(-0.5, 0.5), v = R.entre(4.6, 5.3); G.push(new Figurante(J, f, { x, y: M.altura(x, z), z, g: Math.PI, armas: i % 3 === 0 ? 'et' : i % 3 === 1 ? 'ls' : 'es', alumbra: i === 3 || i === 6, pose: i % 3 === 0 ? 'tea' : i % 3 === 1 ? 'lanza' : 'espada', lejos: i > lejos, control: (q) => { q.vz = -v; q.vx = Math.sin(J.t * 1.3 + i) * 0.22 + (q.p.z < -15 ? col * 0.55 : 0); q.p.y = M.altura(q.p.x, q.p.z); if (q.p.z < -42) q.p.z += 50; } })); } };
  return [
    { dur: 5.6, ini() { son.estado('gloria'); son.bucle('puerta', 0.9); for (const g of J.guardias) if (g.estado !== 'muerto') g.per.raiz.visible = false; }, paso(t, u) { hojas(J, mezcla(J.puertaIni ?? 0.5, 1.52, suave(0.02, 0.95, u))); mira(J, L3([-1.6, 1.2, -15.5], [-0.8, 1.5, -13.4], suave(0, 1, u)), L3([0, 3.6, 0], [0, 2.6, 4], u), 54); mano(J.cam, t, 1.4); if (u > 0.55 && !G.length) corre(J.cal.lodCerca < 6 ? 12 : 18, 5); }, fin() { son.bucle('puerta', 0); }, siempre() { } },
    { dur: 7.2, ini() { son.bucle('multitud', 0.9); son.toca('cuerno', { vol: 0.8 }); if (!G.length) corre(12, 5); hud.dialogo([['Diomedes', '¡Por los caídos! ¡Adentro!', 2.6], ['Odiseo', 'Diez años para llegar a esta puerta. Una noche para cruzarla.', 4]]); M.T.zonas.incendios.forEach((a, i) => J.luego(0.3 + i * 0.42, () => J.horno.enciende(a.luz, true))); }, paso(t, u) { const e = suave(0, 1, u); mira(J, L3([-3.4, 1.35, -24.5], [-4.2, 2.6, -29.5], e), L3([0.6, 1.9, -6], [0.4, 1.9, -12], e), 50); mano(J.cam, t, 1.8); }, fin() { }, siempre() { M.T.zonas.incendios.forEach((a) => J.horno.enciende(a.luz, true)); } },
    { dur: 7.6, sale: 1.6, ini() { son.bucle('fuego', 0.8); hud.dialogo([['Odiseo', 'Troya ha caído. Ahora solo queda volver a casa.', 4.6]]); }, paso(t, u) { const e = suave(0, 1, u); mira(J, L3([15, 16, 9], [22, 27, 20], e), L3([0, 5, -34], [0, 3, -48], e), 52); mano(J.cam, t, 0.6); son.bucle('multitud', mezcla(0.9, 0.35, u)); }, fin() { }, siempre() { } },
  ];
}
void TAU;
