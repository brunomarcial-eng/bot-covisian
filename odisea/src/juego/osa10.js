// «La Osa a la izquierda» (V, 270-281). Diecisiete días sin dormir, con el timón en la mano: la Osa, a la izquierda; si se nubla, detrás del mochuelo;
// y si el sueño pesa, agua en la cara. Al final, una tierra como un escudo tendido en el mar. Y alguien que vuelve de Etiopía y lo ve.
//  pasos: 0 la Osa · 1 las nubes y el mochuelo · 2 el sueño y las olas cruzadas · 3 la tierra
import { Etapa, az } from './etapa.js';
import { Buho } from '../personajes/buho.js';
import { Olaza } from '../graficos/olaza.js';
import { Timon10, OsaMayor, giraCielo, TIM } from './mar10.js';
import { XM, CUBIERTA } from '../mundo/ogigia.js';
import { limita, mezcla, suave, acerca } from '../nucleo/mates.js';

const IZQ = 0.68, AN = 0.21, DURA = [17, 19, 24, 11], DIA = [1, 6, 11, 18], rnd = Math.random; // dónde tiene que quedar la Osa, cuánto se perdona y lo que dura cada tramo si no se pierde el rumbo
export class Osa10 extends Etapa {
  donde() { return [XM + TIM[0], TIM[1], 0]; }
  oleaje() { return 0.45; }
  ini(h, p) {
    const { J, S, M } = this, O = this.O = M.oceano; this.casco = J.cuenta.casco10 ?? 0.85; this.e = p === 0 ? 0.45 : 0; this.w = 0; this.av = 0; this.fu = 0; this.nube = p === 1 ? 1 : 0; this.sue = 0; this.olas = []; this.tO = 7; this.tim = this.mia(new Timon10(this)); this.osa = this.mia(new OsaMayor(M)); this.bu = this.mia(new Buho(M.escena, 'blanco', 1.5)); this.bu.brillo = 1.6; this.bu.p.set(XM, 4.86, 0.87); this.bx = { x: 0, y: 4.86, z: 0.87 }; this.tU = 4; O.vel = 3.4; this.nub0 = 0.40; J.ent.mx = 0; this.tim.coge(); this.tramo(p, true);
  }
  fin() { super.fin(); const { M, S } = this; if (!this.O) return; for (const o of this.olas) o.quita(); this.olas = []; this.O.exC = this.O.exB = 0; giraCielo(M, 0); M.feacia.lejos.visible = false; M.feacia.lejos.position.set(0, 0, 0); M.feacia.lejos.rotation.y = 0; S.guino = 0; S.accion = null; if (this.J.jug.modo === 'guion') this.J.jug.modo = 'pie'; }
  tramo(p, ya = false) {
    const { J, S, M } = this; this.av = 0; this.fu = 0; if (!ya) S.pasa(p); J.hud.aviso(['Primera noche', 'Sexta noche', 'Undécima noche', 'Día dieciocho'][p], 2.2);
    if (p === 0) { J.hud.pista('osa10'); J.hud.dialogo([['Odiseo', 'La Osa, siempre a la izquierda. Eso dijo ella.', 2.6]]); }
    if (p === 1) { this.e *= 0.4; S.di('nub', ['Odiseo', 'Se cierra. No veo ni una estrella.', 2.2]); J.luego(1.8, () => { if (!this.va) return; this.ulula(); J.hud.pista('nubes10', true); }); }
    if (p === 2) { this.sue = 0.10; S.di('sue', ['Odiseo', 'Si cierro los ojos, no los abro.', 2.4]); J.luego(2.6, () => this.va && J.hud.pista('sueno10', true)); }
    if (p === 3) { S.cielo('alba'); M.escena.fog.density = 0.0021; M.feacia.lejos.visible = true; this.sue = 0; S.guino = 0; J.son.estado('gloria'); J.luego(1.6, () => this.va && S.di('tie', ['Odiseo', 'Tierra. Como un escudo puesto en el agua.', 2.8])); }
  }
  ulula(t = 1.08) { const p = this.bu.p; this.J.son.toca('mochuelo', { x: p.x, y: p.y, z: p.z, vol: 1.1, tono: t, ref: 12 }); }
  // El rumbo: el timón empuja, la mar y el viento desvían; una balsa maltrecha obedece peor
  gobierna(dt) {
    const { J, S } = this, p = S.paso_, r = J.dif.ritmo || 1, t = this.t, peor = 1 + 0.7 * (1 - this.casco), k = [0.17, 0.23, 0.25, 0.14][p] * r * peor; const der = k * (Math.sin(t * 0.43) * 0.9 + Math.sin(t * 0.97 + 1.3) * 0.55 + (p === 2 ? 0.4 * Math.sin(t * 0.31 + 2) : 0)); this.w = acerca(this.w, 0.52 * this.tim.tim * (this.dorm > 0 ? 0 : 1) + der, 2.6, dt); this.e = limita(this.e + this.w * dt, -1.45, 1.45);
    const f = Math.abs(this.e), ok = this.ok = f < AN; this.av = Math.min(1, this.av + dt / DURA[p] * (ok ? 1 : f < 0.45 ? 0.45 : 0)); this.fu = ok ? Math.max(0, this.fu - dt * 2) : this.fu + dt * suave(AN, 0.6, f); if (ok && !this.bien && this.t > 1) { this.bien = true; if (p === 0) J.hud.hecho?.('osa10'); }
    if (this.fu > 4.5) { this.fu = 2; this.perd = (this.perd || 0) + 1; J.cuenta.osaMal = (J.cuenta.osaMal || 0) + 1; J.hud.aviso(p === 1 ? 'Sigue al mochuelo' : 'Busca la Osa', 1.8); this.ulula(1.2); this.golpe(0.5, 5); }
  }
  // La mar que entra de lado
  golpe(k, d) { const { J } = this, ju = this.ju, s = this.e > 0 ? 1 : -1; this.O.exB += 0.10 * s * k; for (let i = 0; i < 90 * k + 14; i++) J.fx.una(XM + s * (1.5 + rnd()), 0.8 + rnd(), ju.p.z + az(4), -s * (2 + rnd() * 5), 1.5 + rnd() * 3.5, az(2), 0.7 + rnd() * 0.5, 0.007 + rnd() ** 2 * 0.021, 0.55, 0.63, 0.71, 0.6, 9.8); J.son.toca('chapoteo', { vol: 0.9, tono: 0.5 }); ju.tiembla(0.10 * k + 0.03); if (d) { ju.tInv = 0; ju.hiere(d * (J.dif.dano || 1), null, 'ola'); if (!ju.vivo) J.finDe = 'La mar te ha barrido de la balsa'; } }
  // Olas cruzadas: un momento de proa a ellas, y otra vez al rumbo
  cruzadas(dt) {
    const { J, O } = this; if ((this.tO -= dt) < 0 && !this.olas.length && this.av < 0.86) { this.tO = 8.5; const o = new Olaza(O, { H: 2.7, v: 10.5, suave: 0.8 }); this.lad = this.lad === 1 ? -1 : 1; o.a0 = 0.62 * this.lad; o.R = 58; this.olas.push(o); J.son.toca('derrumbe', { vol: 0.5, tono: 0.6 }); J.hud.aviso('¡Ola cruzada! Dale la proa', 1.6); J.hud.pista('cruz10', true); }
    let c = 0, b = 0; for (const o of [...this.olas]) { o.a = o.a0 + this.e; o.paso(dt); if (o.R < 1.6 && !o.dada) { o.dada = true; const f = Math.abs(o.a); if (f < 0.34) { J.gloria(12, 'De proa'); this.golpe(0.4, 0); } else { this.golpe(1, 13); J.hud.aviso('¡De costado!', 1.2); this.w -= 0.5 * Math.sign(o.a); } } if (!o.viva) { this.olas.splice(this.olas.indexOf(o), 1); o.quita(); continue; } const f = o.pendiente(); c += Math.cos(o.a) * f; b += Math.sin(o.a) * f; } O.exC = limita(c, -0.34, 0.34); O.exB = limita(b, -0.28, 0.28);
  }
  get ola() { const o = this.olas[0]; return o && !o.dada ? o : null; }
  // El sueño: los párpados bajan solos; agua de mar en la cara, y otro rato
  suenyo(dt) {
    const { J, S } = this, ju = this.ju; if (this.dorm > 0) { this.dorm -= dt; S.guino = acerca(S.guino, 1, 8, dt); if (this.dorm <= 0) { this.sue = 0.15; this.e += (this.e >= 0 ? 1 : -1) * 0.55; J.hud.aviso('¡Te has dormido!', 1.4); this.golpe(1, 9); this.ulula(1.3); } return; }
    this.sue += dt * 0.105 * (J.dif.ritmo || 1); const pa = Math.pow(Math.max(0, Math.sin(this.t * 1.1 + 0.8 * Math.sin(this.t * 0.4))), 12) * suave(0.35, 0.8, this.sue); S.guino = acerca(S.guino, limita(suave(0.40, 1.05, this.sue) * 0.86 + pa * 0.6), 6, dt); ju.cab = acerca(ju.cab, ju.cab - 0.5 * suave(0.6, 1, this.sue), 0.5, dt); S.accion = this.sue > 0.30 ? { texto: 'Agua en la cara' } : null;
    if (S.accion && J.ent.pulsa('usar') && !J.bloqueo) { const antes = this.sue; this.sue = 0; S.accion = null; S.guino *= 0.3; J.son.toca('chapoteo', { vol: 0.9, tono: 1.3 }); J.son.toca('aliento', { vol: 0.6 }); const c = J.cam.position, s = Math.sin(ju.g), k = Math.cos(ju.g); for (let i = 0; i < 34; i++) J.fx.una(c.x + s * 0.45 + az(0.5), c.y - 0.1 + az(0.35), c.z + k * 0.45 + az(0.5), az(1.2), 0.3 - rnd() * 1.4, az(1.2), 0.6, 0.006 + rnd() * 0.014, 0.75, 0.84, 0.92, 0.8, 9.8); ju.cab = Math.max(ju.cab, -0.05); if (antes > 0.62) J.gloria(4, 'Despierto'); J.hud.hecho?.('sueno10'); } if (this.sue > 1.15) { this.dorm = 1.1; S.accion = null; }
  }
  // El mochuelo: en la verga; cuando se nubla, delante, por donde hay que ir
  guia(dt) {
    const { J, bu: b, bx } = this, p = this.S.paso_, t = this.t, va = p === 1 || p === 2 && this.nube > 0.6, a = this.e; let X = 0.02, Y = 4.86, Z = 0.87; if (va) { X = Math.sin(a) * 5.9 + 0.35 * Math.sin(t * 0.9); Y = 2.55 + 0.25 * Math.sin(t * 1.7); Z = Math.cos(a) * 5.9; } if (this.ido) { this.tI = (this.tI || 0) + dt; X = Math.sin(a) * (4 + this.tI * 9) + 2; Y = 4 + this.tI * 1.6; Z = Math.cos(a) * (4 + this.tI * 9); }
    const d = Math.hypot(X - bx.x, Y - bx.y, Z - bx.z), v = va || this.ido ? 2.2 : 3; bx.x = acerca(bx.x, X, v, dt); bx.y = acerca(bx.y, Y, v, dt); bx.z = acerca(bx.z, Z, v, dt); const vu = va || this.ido || d > 0.25; b.vuela = vu; b.vigor = vu ? 0.7 : 0; b.p.set(XM + bx.x, bx.y, bx.z); const g = va || this.ido ? a : d > 0.25 ? Math.atan2(X - bx.x, Z - bx.z) : Math.PI; this.gB = (this.gB ?? g) + (Math.atan2(Math.sin(g - (this.gB ?? g)), Math.cos(g - (this.gB ?? g)))) * Math.min(1, dt * 4); b.raiz.rotation.y = this.gB; b.brillo = acerca(b.brillo, va ? 4.5 : 1.6, 2, dt); b.mat.emissiveIntensity = acerca(b.mat.emissiveIntensity, va ? 0.30 : 0.13, 2, dt); /* entre nubes da algo de luz propia: es quien es */ b.paso(dt); if ((this.tU -= dt) < 0) { this.tU = va ? 3.4 : 9; this.ulula(); }
  }
  paso(dt) {
    const { J, S, M, O } = this, p = S.paso_; if (!this.va) { this.tim.paso(dt, false); O.paso(dt); return; } this.tim.paso(dt, !(this.dorm > 0)); this.gobierna(dt); if (p === 2) { this.suenyo(dt); this.cruzadas(dt); } else { O.exB = acerca(O.exB, 0, 1.5, dt); O.exC = acerca(O.exC, 0, 1.5, dt); } this.guia(dt);
    const meta = p === 1 ? 1 : p === 2 ? suave(0.34, 0.44, this.av) * suave(0.72, 0.62, this.av) : 0; this.nube = acerca(this.nube, meta, 1.2, dt); if (p < 3) M.cielo.u.uNub.value = mezcla(0.40, 2.6, this.nube); this.osa.pon(IZQ + this.e, this.ok ? 1 : 0, p === 3 ? 0 : suave(0.75, 0.1, this.nube), dt); giraCielo(M, this.e); O.paso(dt, 0.05 * this.tim.tim, this.tim.tim * 1.2); J.son.bucle('viento', 0.35 + 0.25 * this.nube);
    if (p === 3) { const L = M.feacia.lejos, R = mezcla(430, 330, this.av); L.position.set(XM + Math.sin(this.e) * R, 0, Math.cos(this.e) * R); L.rotation.y = this.e; this.ojeriza(dt); }
    const dia = Math.min(17, Math.floor(mezcla(DIA[p], DIA[p + 1] ?? 18, this.av))); if (dia !== this.dia) { this.dia = dia; S.texto(); }
    if (this.av >= 1 && !this.fin_) { if (p < 2) { this.logra(['la primera noche', 'las nubes'][p], { p: p + 1 }); J.fundido = 1; this.tramo(p + 1); } else if (p === 2) { this.logra('diecisiete días', { p: 3 }); for (const o of this.olas) o.quita(); this.olas = []; J.fundido = 1; S.accion = null; this.tramo(3); if (!J.cuenta.osaMal) { J.cuenta.osa10 = 1; J.gloria(40, 'Sin perder la Osa'); } } else { this.fin_ = true; S.acaba(); } }
  }
  // Ya se ve la tierra; y entonces el mochuelo se va, y el aire cambia
  ojeriza(dt) { const { J, S, M } = this, u = this.av; if (u > 0.50 && !this.ido) { this.ido = true; this.ulula(0.8); J.son.estado('tension'); S.di('ido', ['Odiseo', '¿Adónde vas?', 1.6]); } if (this.ido) { this.osc = Math.min(1, (this.osc || 0) + dt / 4.5); const k = this.osc, c = M.cielo.u; c.uNub.value = mezcla(0.75, 2.2, k); J.son.bucle('viento', 0.35 + 0.6 * k); this.O.meta = mezcla(0.42, 1.1, k); this.O.metaF = 0.6 * k; if (k > 0.55 && !this.tr) { this.tr = true; J.son.toca('derrumbe', { vol: 0.8, tono: 0.35 }); } } }
  texto(E) { const p = this.S.paso_, d = `Día ${this.dia || DIA[p]} de 17`; if (p === 0) E('Lleva la Osa a la izquierda', d); else if (p === 1) E('Sigue al mochuelo', d); else if (p === 2) E('No te duermas', d); else E('Pon la proa a la tierra', 'Día dieciocho'); }
  marcas() { }
  medidor() {
    const p = this.S.paso_, o = this.ola; if (this.fin_) return null; if (o && o.R < 46) return { tipo: 'proa', a: -o.a, an: 0.34, ok: Math.abs(o.a) < 0.34, t: 1 - limita(o.R / 58) }; const va = p === 1 || p === 2 && this.nube > 0.6; return { tipo: 'osa', a: p === 3 || va ? this.e : IZQ + this.e, a0: p === 3 || va ? 0 : IZQ, an: AN, ok: this.ok, fig: p === 3 ? 'tierra' : va ? 'buho' : 'osa', v: this.av };
  }
}
