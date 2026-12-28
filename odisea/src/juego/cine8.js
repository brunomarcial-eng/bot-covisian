// Cinemáticas del canto octavo: la orilla sin sol, la peña de los dos ríos, Tiresias, los que quedaron en Troya, los condenados, el grito
// y la isla otra vez, con un remo clavado sobre una tumba. Las de la sangre son breves: se entra y se sale sin dejar la misión.
import { Figurante } from './figurante.js';
import { mira, mano, L3 } from './cine.js';
import { pule, oculta } from './cine3.js';
import { Res } from './rebano.js';
import { creaPena, REMO } from './pena.js';
import { POSTURAS } from '../personajes/animacion.js';
import { pose } from '../personajes/esqueleto.js';
import { ensombrece } from '../personajes/sombra.js';
import { suave, mezcla, acerca, acercaAng } from '../nucleo/mates.js';
import { NIVEL, FOSO, PENA } from '../mundo/erebo.js';

const PI = Math.PI, az = (k) => (Math.random() - 0.5) * k, e01 = (u) => suave(0, 1, u);
// Beber de una copa, de pie; y empujar una peña con las dos manos y el hombro
POSTURAS.apura = pose({ er: [-0.02, 0, 0], pr: [-0.05, 0, 0], kr: [-0.10, 0, 0], hr: [-0.24, 0, 0], md: [-0.015, 0.105, 0.265], wd: [0.10, 0.62, -0.62], pd: [-0.9, -0.55, 0.1], mi: [0.045, 0.085, 0.285], wi: [-0.45, 0.80, 0.1], pi: [0.9, -0.6, 0.1] });
POSTURAS.empujaPena = pose({ cad: [0, -0.16, 0.02], cr: [0.36, 0, 0], er: [0.34, 0, 0], pr: [0.26, 0, 0], kr: [-0.20, 0, 0], hr: [-0.24, 0, 0], ti: [0.13, 0.085, 0.24], td: [-0.13, 0.12, -0.56], md: [-0.26, 0.10, 0.50], wd: [-0.35, 0.92, 0.1], pd: [-0.8, -0.6, 0], mi: [0.26, 0.10, 0.50], wi: [0.35, 0.92, 0.1], pi: [0.8, -0.6, 0] });

// El reparto. breve: dentro de una misión, sin desmontar lo que hay
const reparto = (J, S, breve = false) => {
  let G = [], C = []; oculta(J, true); if (!breve) { S.limpia(); S.barre(); } J.saltable = true; const R = {
    pon: (m, o) => { const f = new Figurante(J, m, { y: S.suelo(o.x, o.z), ...o }); if (o.mira) f.ani.foco = { x: o.mira[0], y: o.mira[1], z: o.mira[2] }; G.push(f); return f; },
    // Un muerto: vida 0 es sombra y 1 carne
    alma: (m, o) => { const f = R.pon(m, o); f.som = ensombrece(f.per, { vida: o.vida ?? 0, presencia: o.pre ?? 1 }); f.som.pon({ vida: o.vida ?? 0, presencia: o.pre ?? 1, pie: f.p.y }); return f; },
    mia: (o) => { C.push(o); return o; },
    quita: () => { G.forEach((g) => { g.som?.quita(); g.quita(); }); G = []; C.forEach((q) => q.quita()); C = []; } }; return R;
};
const luz = (J, x, y, z, f, c = [1, 0.80, 0.60]) => { const l = { x, y, z, f, c, on: true, dia: true }; J.lucesDin.push(l); return l; }, apaga = (J, l) => { const i = J.lucesDin.indexOf(l); if (i >= 0) J.lucesDin.splice(i, 1); };
const camina = (S, f, l, v = 1.2, fin) => { let k = 0; f.control = (o, dt) => { const q = l[k]; if (!q) { o.vx = acerca(o.vx, 0, 6, dt); o.vz = acerca(o.vz, 0, 6, dt); if (fin) { const g = fin; fin = null; g(o); } return; } const dx = q[0] - o.p.x, dz = q[1] - o.p.z, d = Math.hypot(dx, dz); if (d < 0.3) { k++; return; } o.vx = acerca(o.vx, dx / d * v, 5, dt); o.vz = acerca(o.vz, dz / d * v, 5, dt); o.g = acercaAng(o.g, Math.atan2(dx, dz), 5, dt); o.p.y = acerca(o.p.y, S.suelo(o.p.x, o.p.z), 10, dt); }; return f; };
// Un punto dicho desde alguien: a, a su izquierda; y, sobre sus pies; b, por delante
const desde = (f, a, y, b) => { const s = Math.sin(f.g), k = Math.cos(f.g); return [f.p.x + s * b + k * a, f.p.y + y, f.p.z + k * b - s * a]; };
// Un primer plano de quien ya está en escena. q: () => quién
const cara = (J, q, { dur, dice, de = [-0.52, 1.56, 1.42], a = [-0.38, 1.60, 1.16], alza = 1.56, corre = 0, fov = 34, luz: L = [0.8, 1.9, 1.0], f = 2.6, c = [1, 0.78, 0.54], foco, vivo = 0.5, ini, paso, fin, siempre, entra, sale }) => ({ dur, ...(entra !== undefined ? { entra } : {}), ...(sale !== undefined ? { sale } : {}), ini() { ini?.call(this); this.l = luz(J, 0, 0, 0, f, c); if (dice) J.hud.dialogo(dice); }, paso(t, u, dt) { const o = q(); paso?.call(this, t, u, dt); [this.l.x, this.l.y, this.l.z] = desde(o, ...L); if (foco) { const p = foco(); o.ani.foco = { x: p[0], y: p[1], z: p[2] }; } mira(J, desde(o, ...L3(de, a, e01(u))), desde(o, corre, alza, 0), fov); mano(J.cam, t, vivo); }, fin() { apaga(J, this.l); fin?.call(this); }, siempre() { siempre?.call(this); } });
const aflote = (J, x, z, giro, t, vela) => { const g = J.M.propia.g; g.position.set(x, NIVEL - 0.58 + 0.07 * Math.sin(t * 0.9), z); g.rotation.set(Math.sin(t * 0.8) * 0.018, giro, Math.sin(t * 0.65) * 0.03, 'YXZ'); g.velas.visible = !!vela; g.remos.visible = !vela; const u = t / 1.7 % 1; g.remos.rotation.x = -0.07 * Math.cos(u * 2 * PI); g.remos.position.z = 0.55 * Math.sin(u * 2 * PI); };
const varada = (J) => { const n = J.M.barcas[0], g = n.g; g.position.set(n.x, n.y, n.z); g.rotation.set(0.055, n.giro, 0, 'YXZ'); g.velas.visible = false; g.remos.visible = false; g.remos.rotation.x = 0; g.remos.position.z = 0; };
const turba = (J, r, p, b) => { const T = J.M.turba; [[T.rio, r], [T.prado, p], [T.bosque, b]].forEach(([q, k]) => { q.material.uniforms.uGana.value = k; q.visible = k > 0; }); };

// ------------------------------------------------------------------ la orilla sin sol
export function brumal(J, S) {
  const { son, hud } = J, R = reparto(J, S), fin = () => { R.quita(); varada(J); oculta(J, false); }, y0 = S.suelo(0, 44); let o = null;
  return pule([
    { dur: 8.4, entra: 1.8, ini() { S.cielo('cimeria'); son.estado('viaje'); son.bucle('mar', 0.5); son.bucle('viento', 0.4); hud.rotulo('El país de los muertos', 'Canto octavo', 4.6); hud.dialogo([['', 'El viento de Circe los llevó un día entero. Al caer el sol llegaron al borde del Océano.', 6]]); }, paso(t, u) { aflote(J, mezcla(8, 3, u), mezcla(118, 92, u), PI + 0.05, t * 0.7, true); mira(J, L3([19, NIVEL + 2.9, 78], [14, NIVEL + 2.5, 71], e01(u)), L3([6, NIVEL + 4.8, 108], [3, NIVEL + 4.2, 88], u), 44); mano(J.cam, t, 0.8); }, fin: () => varada(J), siempre: fin },
    { dur: 8.0, entra: 0.9, ini() { son.bucle('mar', 0.4); o = R.pon('odiseo', { x: -1.2, z: 43.0, g: PI, armas: 't', pose: 'tea', alumbra: true }); const e = R.pon('griegoB', { x: 1.1, z: 44.4, g: PI, armas: 'l', pose: 'lanza' }), p = R.pon('perimedes', { x: -3.3, z: 44.8, g: PI, armas: 'l', pose: 'lanza' }), r = R.mia(new Res(J, { x: 0.0, z: 45.8, g: PI, tam: 1.12, capa: 4 })), v = R.mia(new Res(J, { x: -2.0, z: 46.6, g: PI, tam: 0.98, capa: 2 })); this.r = [r, v]; camina(S, o, [[-1.6, 34]], 0.9); camina(S, e, [[0.9, 36]], 0.85); camina(S, p, [[-3.6, 36.4]], 0.85); r.sigue(o.p, 0.9); v.sigue(p.p, 0.9); hud.dialogo([['', 'Allí viven los cimerios, envueltos en niebla. El sol no los mira nunca, ni al salir ni al ponerse.', 6.8]]); }, paso(t, u, dt) { this.r.forEach((q) => q.paso(dt)); mira(J, L3([-4.4, y0 + 1.5, 35.6], [-3.9, y0 + 1.7, 33.4], e01(u)), L3([-1.4, y0 + 1.25, 43.5], [-1.5, y0 + 1.35, 39.5], u), 48); mano(J.cam, t, 0.9); }, siempre: fin },
    cara(J, () => o, { dur: 6.6, sale: 0.6, dice: [['Odiseo', 'No soltéis a los animales.', 1.9], ['Odiseo', 'Y que no se apague esta tea. Aquí no hay otra luz.', 3.2]], de: [-0.78, 1.52, 1.50], a: [-0.60, 1.57, 1.22], luz: [0.5, 2.0, 0.6], f: 2.6, c: [1, 0.62, 0.34], vivo: 0.7, ini() { o.control = null; o.vx = o.vz = 0; o.ani.foco = null; }, fin, siempre: fin }),
  ]);
}
// ------------------------------------------------------------------ la peña de los dos ríos
export function dosRios(J, S) {
  const { son, hud } = J, R = reparto(J, S), fin = () => { R.quita(); oculta(J, false); }, y0 = S.suelo(0, -26); let o = null;
  return pule([
    { dur: 8.4, entra: 1.0, ini() { S.cielo('erebo'); S.hoyo(0); turba(J, 0.7, 0, 0.35); son.estado('tension'); son.bucle('viento', 0.5); son.bucle('mar', 0.2); hud.dialogo([['', 'Una peña, y a su pie dos ríos que se juntan con estruendo. Circe les había dicho que fuera allí.', 7]]); }, paso(t, u) { mira(J, L3([9, y0 + 7.4, -21], [4.6, y0 + 3.4, -24], e01(u)), L3([PENA.x - 5, y0 + 4.5, PENA.z], [PENA.x, y0 + 2.2, PENA.z + 4], u), 50); mano(J.cam, t, 0.6); }, siempre: fin },
    { dur: 6.4, ini() { o = R.pon('odiseo', { x: 0.2, z: -28.0, g: PI, armas: 'e', pose: 'espada', mira: [0, y0 + 0.4, -31] }); const e = R.pon('griegoB', { x: -1.7, z: -26.2, g: 2.3, armas: 'l', pose: 'lanza' }), p = R.pon('perimedes', { x: -3.6, z: -26.0, g: 2.4, armas: 'l', pose: 'lanza' }); e.ani.foco = { x: 0.2, y: y0 + 1.6, z: -28 }; p.ani.foco = e.ani.foco; this.r = [R.mia(new Res(J, { x: -3.6, z: -27.4, g: 1.6, tam: 1.12, capa: 4 })), R.mia(new Res(J, { x: -4.6, z: -28.6, g: 1.1, tam: 0.98, capa: 2 }))]; this.r.forEach((q) => { q.estado = 'atado'; }); hud.dialogo([['Euríloco', '¿Y si vienen todos, Odiseo?', 2.2]]); }, paso(t, u, dt) { this.r.forEach((q) => q.paso(dt)); mira(J, L3([2.6, y0 + 1.25, -31.4], [2.1, y0 + 1.35, -31.0], e01(u)), [-1.1, y0 + 1.25, -27.2], 46); mano(J.cam, t, 0.6); }, siempre: fin },
    cara(J, () => o, { dur: 5.8, sale: 0.6, dice: [['Odiseo', 'Vendrán todos.', 1.5], ['Odiseo', 'Pero solo beberá quien yo diga.', 2.4]], de: [0.60, 1.50, 1.42], a: [0.46, 1.56, 1.16], luz: [-0.7, 1.8, 1.0], c: [0.70, 0.95, 1.0], f: 2.0, foco: () => [0.4, y0 + 1.7, -44], fin, siempre: fin }),
  ]);
}
// ------------------------------------------------------------------ Tiresias
export function adivino(J, S) {
  const { son, hud } = J, R = reparto(J, S), y0 = S.suelo(0, -29), fin = () => { R.quita(); oculta(J, false); }; let o = null, T = null;
  return pule([
    { dur: 8.6, entra: 0.9, ini() { S.cielo('erebo'); S.hoyo(1, 1); S.hoguera(5.4, -35.2, true); turba(J, 1, 0, 0.5); son.estado('sigilo'); son.bucle('viento', 0.35); o = R.pon('odiseo', { x: 0.3, z: -28.2, g: PI, armas: 'e', pose: 'espada' }); T = R.alma('tiresias', { x: -1.8, z: -39.6, g: 0.2, armas: 'b', pose: 'libre' }); o.ani.foco = T.p; camina(S, T, [[-0.1, -31.9]], 1.05, (f) => { f.ani.foco = { x: 0.3, y: y0 + 1.6, z: -28.2 }; }); hud.dialogo([['', 'Llegó por fin el alma de Tiresias, el ciego, con su bastón de oro.', 4.4], ['Tiresias', 'Hijo de Laertes. ¿Por qué dejas la luz del sol, para ver a los muertos?', 4]]); }, paso(t, u) { mira(J, L3([1.5, y0 + 1.75, -25.7], [1.15, y0 + 1.70, -26.3], e01(u)), [mezcla(-1.1, -0.2, u), y0 + 1.25, mezcla(-36, -32, u)], mezcla(46, 38, u)); mano(J.cam, t, 0.6); }, siempre: fin },
    cara(J, () => T, { dur: 4.8, dice: [['Tiresias', 'Aparta la espada. Déjame beber, y te diré la verdad.', 3.8]], c: [0.72, 0.95, 1.0], f: 2.2, alza: 1.60, siempre: fin }),
    { dur: 5.0, ini() { o.ani.postura('libre'); T.p.z = -31.2; T.p.x = 0; T.g = 0; T.control = null; T.vx = T.vz = 0; T.ani.foco = null; T.ani.postura('bebe'); this.l = luz(J, 0.8, y0 + 1.5, -29.6, 2.0, [1, 0.5, 0.36]); hud.dialogo([['', 'Bebió la sangre negra.', 2.2]]); }, paso(t, u, dt) { T.som.pon({ vida: 0.85 * suave(1.4, 3.8, t) }); if (t > 0.6 && !this.a) { this.a = 1; son.toca('trago', { x: 0, y: y0, z: -30.8, vol: 0.7, tono: 0.7 }); } if (Math.random() < dt * 24 * suave(1, 3, t)) J.fx.una(az(0.7), y0 + 0.3 + Math.random() * 1.0, -31.2 + az(0.6), az(0.2), 0.5, az(0.2), 1.2, 0.05, 0.30, 0.06, 0.05, 0.35, -0.1); mira(J, L3([-1.55, y0 + 0.55, -29.7], [-1.30, y0 + 0.75, -29.6], e01(u)), [0, y0 + 0.72, -31.0], 40); mano(J.cam, t, 0.5); }, fin() { apaga(J, this.l); }, siempre: fin },
    cara(J, () => T, { dur: 9.4, dice: [['Tiresias', 'El dios del mar no te perdona lo de su hijo ciego.', 3.6], ['Tiresias', 'Aun así llegaréis a casa, si en la isla del Sol no tocáis sus vacas.', 5]], ini() { T.ani.postura('libre'); T.som.pon({ vida: 0.9 }); for (let i = 0; i < 24; i++) T.ani.paso(0.05); }, de: [0.56, 1.56, 1.46], a: [0.40, 1.60, 1.14], luz: [-0.8, 1.9, 1.0], alza: 1.60, siempre: fin }),
    cara(J, () => T, { dur: 7.6, dice: [['Tiresias', 'Si las tocáis, llegarás tarde y solo, en nave ajena. Y habrá otros comiéndose tu pan.', 6.4]], de: [-0.34, 1.60, 1.10], a: [-0.24, 1.62, 0.92], fov: 32, alza: 1.60, siempre: fin }),
    cara(J, () => o, { dur: 6.8, sale: 0.7, dice: [['Odiseo', 'Mi madre está ahí. Y no me mira.', 2.8], ['Tiresias', 'Dale sangre. A quien dejes beber, te hablará.', 3.4]], de: [0.52, 1.52, 1.40], a: [0.40, 1.58, 1.14], luz: [-0.6, 1.8, 1.1], c: [1, 0.66, 0.42], foco: () => [-7.4, y0 + 1.3, -26.2], fin, siempre: fin }),
  ]);
}
// ------------------------------------------------------------------ los que quedaron en Troya. Quien bebe recobra el color, y habla
const trago = (J, S, m, { x, z, armas = 'c', sec = 'libre', talla = 1 }, planos) => {
  const R = reparto(J, S, true), g = Math.atan2(FOSO.x - x, FOSO.z - z), ctx = { R, J, S, o: null, q: null }, fin = () => { if (ctx.l) { apaga(J, ctx.l); ctx.l = null; } R.quita(); oculta(J, false); }; ctx.fin = fin;
  const primero = { dur: 5.2, entra: 0.5, ini() { J.son.estado('sigilo'); const q = ctx.q = R.alma(m, { x, z, g, armas, pose: 'apura', talla }), o = ctx.o = R.pon('odiseo', { x: x + Math.sin(g) * 1.30, z: z + Math.cos(g) * 1.30, g: g + PI, pose: 'libre' }); o.ani.foco = { x: q.p.x, y: q.p.y + 1.55, z: q.p.z }; ctx.l = luz(J, ...desde(q, 0.9, 1.8, 1.0), 0.6, [1, 0.70, 0.46]); J.son.toca('trago', { x, y: q.p.y + 1.4, z, vol: 0.7, tono: 0.8 }); }, paso(t, u, dt) { const { q, o } = ctx, v = suave(0.9, 3.0, t); q.som.pon({ vida: v }); ctx.l.f = 0.6 + 2.2 * v; if (Math.random() < dt * 26 * v * (1 - suave(3.4, 4.4, t))) J.fx.una(x + az(0.6), q.p.y + 0.3 + Math.random() * 1.4, z + az(0.6), az(0.2), 0.5, az(0.2), 1.2, 0.05, 0.26, 0.07, 0.05, 0.30, -0.1); if (t > 2.7 && !this.a) { this.a = 1; q.ani.postura(sec); q.ani.foco = { x: o.p.x, y: o.p.y + 1.6, z: o.p.z }; J.son.toca('aliento', { x, y: q.p.y + 1.5, z, vol: 0.8, tono: 0.9 }); } mira(J, desde(q, ...L3([-0.80, 1.58, 1.95], [-0.62, 1.60, 1.62], e01(u))), desde(q, 0.02, 1.44, 0.1), 40); mano(J.cam, t, 0.5); }, siempre: fin };
  const l = [primero, ...planos.map(([quien, dur, dice, op = {}], i) => cara(J, () => ctx[quien], { dur, dice, ...(quien === 'q' ? { de: [i % 2 ? 0.50 : -0.50, 1.52, 1.40], a: [i % 2 ? 0.38 : -0.38, 1.56, 1.14], luz: [i % 2 ? -0.8 : 0.8, 1.9, 1.0] } : { de: [0.52, 1.52, 1.40], a: [0.40, 1.58, 1.14], luz: [-0.6, 1.8, 1.1], c: [1, 0.66, 0.42] }), ini() { if (ctx.l) { apaga(J, ctx.l); ctx.l = null; } ctx.q.som.pon({ vida: 1 }); }, siempre: fin, ...op }))]; const u = l[l.length - 1], f0 = u.fin; u.fin = function () { f0.call(this); fin(); }; u.sale = 0.5; return pule(l);
};
export const bebeMadre = (J, S) => trago(J, S, 'anticlea', { x: -7.4, z: -26.2, sec: 'dama' }, [
  ['q', 5.4, [['Anticlea', '¡Hijo mío! ¿Cómo has bajado vivo a esta oscuridad?', 4.2]], { alza: 1.46, de: [-0.46, 1.46, 1.34], a: [-0.34, 1.50, 1.08] }],
  ['o', 5.8, [['Odiseo', 'Madre. ¿Qué te mató? ¿Cómo está mi casa?', 4.4]]],
  ['q', 9.4, [['Anticlea', 'Penélope te espera, y llora de día y de noche. Tu padre duerme en el suelo, entre la ceniza.', 7.6]], { alza: 1.46, de: [0.46, 1.46, 1.34], a: [0.34, 1.50, 1.08] }],
  ['q', 7.0, [['Anticlea', 'A mí no me mató la enfermedad, Odiseo. Fue echarte de menos.', 5.4]], { alza: 1.47, de: [-0.28, 1.48, 1.02], a: [-0.20, 1.50, 0.88], fov: 32 }]]);
export const bebeAquiles = (J, S) => trago(J, S, 'aquiles', { x: 7.8, z: -32.6 }, [
  ['q', 4.8, [['Aquiles', '¿Cómo te has atrevido a bajar aquí?', 3]]],
  ['o', 5.6, [['Odiseo', 'Nadie fue más feliz que tú, Aquiles. Y aquí reinas entre los muertos.', 4.8]]],
  ['q', 8.2, [['Aquiles', 'No me hables bien de la muerte. Antes serviría a un labrador pobre, y estaría vivo.', 6.4]]],
  ['o', 6.8, [['Odiseo', 'Tu hijo entró conmigo en el caballo. Fue el único que no tembló.', 5]]],
  ['q', 7.4, [['Aquiles', 'Eso me basta.', 1.6], ['Aquiles', 'Orión caza en el prado. De sus fieras me encargo yo.', 4]], { de: [-0.30, 1.56, 1.08], a: [-0.22, 1.58, 0.92], fov: 32 }]]);
export const bebeAgamenon = (J, S) => trago(J, S, 'agamenon', { x: -5.6, z: -37.4 }, [
  ['o', 4.8, [['Odiseo', 'Rey Agamenón… ¿Fue el mar?', 3]]],
  ['q', 9.6, [['Agamenón', 'No fue el mar. Fue en una mesa puesta para mí, entre las copas. Egisto, y mi propia mujer.', 7.6]]],
  ['q', 8.6, [['Agamenón', 'Cuando llegues a tu casa, llega callado. Que nadie sepa que has vuelto.', 6.4]], { de: [0.30, 1.56, 1.08], a: [0.22, 1.58, 0.92], fov: 32 }],
  ['q', 5.6, [['Agamenón', 'Mis hombres te guardarán la orilla.', 3]]]]);
// ------------------------------------------------------------------ los condenados
export function condenados(J, S) {
  const { son, hud } = J, R = reparto(J, S), fin = () => { R.quita(); oculta(J, false); }, y0 = S.suelo(0, -30); let o = null;
  return pule([
    { dur: 7.4, entra: 0.8, ini() { S.cielo('erebo'); S.hoyo(1, 1); S.hoguera(5.4, -35.2, true); turba(J, 1, 0, 0.5); son.estado('sigilo'); const a = this.a = R.alma('ayax', { x: -4.2, z: -36.2, g: PI + 0.5, armas: 'e', pose: 'espada', talla: 1.12 }); camina(S, a, [[-10.4, -41.5]], 1.0); hud.dialogo([['', 'Áyax no contestó. Se volvió con los otros muertos, hacia la oscuridad.', 5.6]]); }, paso(t, u) { this.a.som.pon({ presencia: 1 - suave(5.0, 7.0, t) }); mira(J, L3([0.4, y0 + 1.6, -30.8], [-0.4, y0 + 1.6, -31.8], e01(u)), [this.a.p.x, y0 + 1.35, this.a.p.z], 40); mano(J.cam, t, 0.6); }, siempre: fin },
    { dur: 9.4, ini() { o = R.pon('odiseo', { x: 0.6, z: -26.4, g: 0.4, armas: 'e', pose: 'libre' }); const e = this.e = R.pon('griegoB', { x: 1.5, z: -24.6, g: PI + 0.4, armas: 'l', pose: 'lanza' }), p = R.pon('perimedes', { x: 3.0, z: -25.6, g: -2.0, armas: 'l', pose: 'lanza' }); for (const q of [e, p]) q.ani.foco = { x: 0.6, y: y0 + 1.6, z: -26.4 }; o.ani.foco = { x: 1.5, y: y0 + 1.6, z: -24.6 }; this.l = luz(J, 2.4, y0 + 2.1, -27.4, 2.6, [1, 0.70, 0.44]); hud.dialogo([['Euríloco', 'Ya tienes tus respuestas. Vámonos.', 2.4], ['Odiseo', 'Id por el bosque y preparad la nave. Yo quiero ver a los de antes.', 4.8]]); }, paso(t, u) { mira(J, L3([-1.0, y0 + 1.6, -24.0], [-0.7, y0 + 1.6, -24.2], e01(u)), L3([1.3, y0 + 1.45, -25.0], [0.8, y0 + 1.5, -26.0], suave(0.25, 0.40, u)), 42); mano(J.cam, t, 0.6); }, fin() { apaga(J, this.l); }, siempre: fin },
    { dur: 9.6, entra: 0.8, ini() { S.cielo('asfodelo'); turba(J, 0.4, 1, 0); const s = this.s = R.alma('sisifo', { x: 37.6, z: -57.5, g: 0.02, pose: 'empujaPena', vida: 0.35 }); this.p = R.mia(creaPena(J)); s.control = (f, dt) => { const v = this.va ? 0 : 0.42; f.vz = acerca(f.vz, v, 4, dt); f.p.y = J.M.altura(f.p.x, f.p.z); }; this.p.pon(37.7, -55.6); hud.dialogo([['', 'Al otro lado del río cumplían su pena los hombres de otro tiempo. Sísifo empujaba una peña cuesta arriba. Y casi en la cima, siempre, se le volvía.', 9]]); }, paso(t, u, dt) { if (!this.va) this.p.rueda(this.s.p.x + 0.05, this.s.p.z + 1.88, dt); else { this.v = (this.v || 0) + dt * 2.6; this.p.rueda(this.p.x + dt * 0.9, this.p.z - this.v * dt, dt); } if (t > 6.6 && !this.va) { this.va = 1; this.s.ani.postura('vencido'); son.toca('pisoton', { x: 37, y: 14, z: -56, vol: 0.9, tono: 0.7 }); } const y = J.M.altura(37.6, -56); mira(J, L3([31.2, y + 1.3, -50.4], [31.8, y + 1.9, -51.4], e01(u)), [37.4, y + 1.3, mezcla(-56.6, -55.0, u)], 44); mano(J.cam, t, 0.6); }, siempre: fin },
    { dur: 6.4, sale: 0.8, ini() { this.o = R.alma('orion', { x: -8.0, z: -92.0, g: 0.5, armas: 'k', pose: 'libre', talla: 1.9 }); camina(S, this.o, [[1.0, -82]], 1.3); son.toca('gruno', { x: -4, y: 4, z: -88, vol: 0.6, tono: 0.5 }); hud.dialogo([['', 'Y Orión seguía cazando, muertas, las fieras que mató en vida.', 4.8]]); }, paso(t, u) { const y = J.M.altura(1, -76); mira(J, L3([3.6, y + 0.8, -76.4], [3.2, y + 1.0, -76.0], e01(u)), [this.o.p.x, y + 2.5, this.o.p.z], 46); mano(J.cam, t, 0.7); }, fin, siempre: fin },
  ]);
}
// ------------------------------------------------------------------ el grito
export function griterio(J, S) {
  const { son, hud } = J, R = reparto(J, S), fin = () => { R.quita(); oculta(J, false); }, y0 = S.suelo(5, -3); let o = null;
  return pule([
    { dur: 7.0, entra: 0.7, ini() { S.cielo('erebo'); turba(J, 1, 1, 1); son.estado('tension'); son.bucle('viento', 0.9); son.toca('aliento', { vol: 1, tono: 0.4 }); son.toca('llamada', { vol: 0.8, tono: 0.35 }); for (let i = 0; i < (J.cal.rango < 1 ? 8 : 14); i++) { const a = -2.6 + i * 0.4 + az(0.2), r = 9 + Math.random() * 6, x = 3 + Math.sin(a) * r, z = -14 + Math.cos(a) * r * 0.5; const f = R.alma(i % 2 ? 'sombraL' : 'sombraM', { x, z, g: Math.atan2(5 - x, 0 - z), armas: i % 3 ? '' : 'l', pose: i % 3 ? 'libre' : 'lanza' }); camina(S, f, [[5 + az(5), -4 + az(3)]], 1.3 + Math.random() * 0.5); } hud.dialogo([['', 'Entonces acudieron todos, a millares, con un grito que no era de este mundo.', 5.6]]); }, paso(t, u) { mira(J, L3([6.6, y0 + 2.6, 1.0], [6.2, y0 + 1.8, 0.4], e01(u)), [3.2, y0 + 1.0, -12], 52); mano(J.cam, t, 1.2); }, siempre: fin },
    { dur: 7.2, ini() { S.cielo('gorgona'); son.toca('energia', { vol: 1, tono: 0.35 }); hud.dialogo([['', 'Y temió que la reina de abajo les mandara la cabeza de la Gorgona, que con solo mirarla mata.', 6.2]]); }, paso(t, u) { mira(J, L3([4.6, y0 + 2.0, 2.2], [5.0, y0 + 2.2, 3.2], e01(u)), [1.6, y0 + 4.6, -40], mezcla(44, 38, u)); mano(J.cam, t, 1.4); }, siempre: fin },
    { dur: 5.4, sale: 0.4, ini() { R.quita(); oculta(J, true); o = R.pon('odiseo', { x: 5, z: -2.6, g: -0.3, armas: 'e', pose: 'espada' }); this.l = luz(J, 4.0, y0 + 2.2, -4.6, 6, [0.36, 1.5, 0.62]); hud.dialogo([['Odiseo', 'A la nave. Y no mires atrás.', 3]]); }, paso(t, u) { this.l.f = 5 + 3 * Math.sin(t * 7) * Math.sin(t * 3.1); mira(J, desde(o, ...L3([-0.62, 1.50, 1.40], [-0.46, 1.56, 1.14], e01(u))), desde(o, 0, 1.58, 0), 34); mano(J.cam, t, 1.0); }, fin() { apaga(J, this.l); fin(); }, siempre: fin },
  ]);
}
// ------------------------------------------------------------------ de vuelta en la isla, antes del alba. Va dentro de la misión: no la desmonta
export function tornan(J, S) {
  const { son, hud } = J, R = reparto(J, S, true), fin = () => { R.quita(); varada(J); oculta(J, false); };
  return pule([
    { dur: 8.8, entra: 1.0, ini() { S.cielo('rosada'); turba(J, 0, 0, 0); son.estado('viaje'); son.bucle('mar', 0.5); son.bucle('viento', 0.3); hud.dialogo([['', 'La corriente del Océano los devolvió a la isla de Circe antes de que amaneciera.', 5.6]]); }, paso(t, u) { aflote(J, mezcla(7, 2, u), mezcla(112, 84, u), PI + 0.05, t * 0.7, true); mira(J, L3([17, NIVEL + 2.6, 76], [13, NIVEL + 2.2, 70], e01(u)), L3([5, NIVEL + 4.6, 104], [2, NIVEL + 4.0, 82], u), 44); mano(J.cam, t, 0.7); }, siempre: fin },
    { dur: 6.2, sale: 0.8, ini() { varada(J); const o = this.o = R.pon('odiseo', { x: -4.4, z: 43.6, g: -PI / 2 + 0.1, armas: 't', pose: 'tea', alumbra: true }), e = R.pon('griegoB', { x: -2.6, z: 44.9, g: -PI / 2, pose: 'libre' }); camina(S, o, [[-9.0, 43.0]], 0.9); camina(S, e, [[-7.4, 44.4]], 0.85); hud.dialogo([['Odiseo', 'Nadie duerme todavía. Falta enterrar a uno.', 3.6]]); }, paso(t, u) { const y = S.suelo(-6, 43); mira(J, L3([-9.6, y + 1.5, 40.6], [-10.6, y + 1.55, 40.9], e01(u)), [this.o.p.x, y + 1.35, this.o.p.z], 42); mano(J.cam, t, 0.6); }, fin, siempre: fin },
  ]);
}
// ------------------------------------------------------------------ un remo sobre la tumba, y una diosa en la playa
export const TUMBA = { x: -12.5, z: 42.5 };
export function amanece(J, S) {
  const { son, hud } = J, R = reparto(J, S), fin = () => { R.quita(); varada(J); oculta(J, false); }, y0 = S.suelo(TUMBA.x + 4, TUMBA.z), C = [-3.4, 41.2], O = [-4.9, 42.3]; let c = null, o = null;
  const tumba = () => { R.mia(REMO(J, TUMBA.x, TUMBA.z, 1)); };
  return pule([
    { dur: 8.6, entra: 1.2, ini() { S.cielo('rosada'); turba(J, 0, 0, 0); son.estado('gloria'); son.bucle('mar', 0.4); son.bucle('viento', 0.15); tumba(); [[2.6, 1.6, 'griegoB', -0.4], [3.4, 0.1, 'odiseo', 0], [2.7, -1.5, 'perimedes', 0.4]].forEach(([a, b, m]) => R.pon(m, { x: TUMBA.x + a, z: TUMBA.z + b, g: Math.atan2(-a, -b), pose: 'libre', mira: [TUMBA.x, y0 + 1.1, TUMBA.z] })); hud.dialogo([['', 'Ardió Elpénor con sus armas. Y sobre la tumba quedó en pie su remo, el que movía cuando estaba vivo.', 7.2]]); }, paso(t, u) { mira(J, L3([TUMBA.x + 5.4, y0 + 1.0, TUMBA.z - 4.6], [TUMBA.x + 4.6, y0 + 1.5, TUMBA.z - 5.2], e01(u)), [TUMBA.x + 0.4, y0 + 1.7, TUMBA.z + 0.2], 44); mano(J.cam, t, 0.5); }, siempre: fin },
    { dur: 9.2, ini() { R.quita(); oculta(J, true); tumba(); c = R.pon('circe', { x: C[0], z: C[1], g: Math.atan2(O[0] - C[0], O[1] - C[1]), pose: 'libre' }); o = R.pon('odiseo', { x: O[0], z: O[1], g: Math.atan2(C[0] - O[0], C[1] - O[1]), pose: 'libre' }); c.ani.foco = { x: O[0], y: y0 + 1.6, z: O[1] }; o.ani.foco = { x: C[0], y: y0 + 1.6, z: C[1] }; hud.dialogo([['Circe', 'Habéis bajado vivos a la casa de Hades. Moriréis dos veces, cuando a los demás les basta con una.', 7.8]]); }, paso(t, u) { mira(J, desde(o, ...L3([-0.62, 1.72, -0.95], [-0.52, 1.70, -0.72], e01(u))), desde(c, 0, 1.46, 0), 38); mano(J.cam, t, 0.5); }, siempre: fin },
    cara(J, () => c, { dur: 5.8, dice: [['Circe', 'Hoy, comed. Mañana te diré a quién vas a oír cantar.', 4.4]], de: [0.50, 1.50, 1.42], a: [0.38, 1.54, 1.14], alza: 1.50, luz: [-0.8, 1.8, 1.0], c: [1, 0.82, 0.66], f: 1.8, siempre: fin }),
    cara(J, () => o, { dur: 6.0, dice: [['Odiseo', 'Vengo de hablar con los muertos. ¿Qué daño puede hacerme una canción?', 4.8]], de: [-0.52, 1.52, 1.40], a: [-0.40, 1.58, 1.14], luz: [0.8, 1.8, 1.0], c: [1, 0.82, 0.66], f: 1.8, siempre: fin }),
    { dur: 8.4, entra: 0.8, sale: 1.8, ini() { R.quita(); tumba(); hud.dialogo([['', 'Se hicieron a la mar con la primera luz. Lejos, en una isla blanca de huesos, alguien cantaba.', 6.8]]); }, paso(t, u) { aflote(J, mezcla(2, -5, u), 72 + t * 2.6, 0.04, t, true); mira(J, L3([TUMBA.x - 3.0, y0 + 1.5, TUMBA.z - 4.2], [TUMBA.x - 2.7, y0 + 2.1, TUMBA.z - 4.4], e01(u)), L3([TUMBA.x + 2.0, y0 + 1.5, TUMBA.z + 4], [-3, 1.6, 90], suave(0.1, 0.7, u)), 46); mano(J.cam, t, 0.6); }, fin, siempre: fin },
  ]);
}
