// Lo que comparten las batallas que se libran fuera de Troya: poner enemigos en su sitio, contar los que quedan,
// guardar hitos, botar una nave y las manos en cada empujón.
import * as THREE from '../../vendor/three.min.js';
import { Guardia } from './guardia.js';
import { Comandante } from './comandante.js';
import { Hechizado, Leteo } from './loteros.js';
import { Fiera } from './jabali.js';
import { Perro } from './rebano.js';
import { Lestrigon, Antifates, Muchacha } from './lestrigon.js';
import { Maga } from './maga.js';
import { Eolida } from './eolidas.js';
import { Bravo, Venado, Cerdo } from './manada.js';
import { Osa } from './osa.js';
import { Cerbero } from './cerbero.js';
import { Sombra, Doliente, Cimerio, Ayax, Orion, FieraSombra } from './sombras.js';
import { Roedor, Despensero } from './despensero.js';
import { Cedro } from './cedro.js';
import { retiraCuerpos } from './guerra.js';
import { mezcla, suave } from '../nucleo/mates.js';
import { NIVEL } from '../mundo/ismaro.js';
import { L2, popa } from '../mundo/nave.js';

const QUIENES = { eufemo: Comandante, leteo: Leteo, hechizado: Hechizado, jabali: Fiera, macho: Fiera, mastin: Perro, lestrigon: Lestrigon, antifates: Antifates, muchacha: Muchacha, eolidaE: Eolida, eolidaL: Eolida, lobo: Bravo, leon: Bravo, ciervo: Venado, cerdo: Cerdo, circe: Maga, sombraL: Sombra, sombraE: Sombra, elpenorS: Doliente, anticleaS: Doliente, cimerioK: Cimerio, cimerioL: Cimerio, ayax: Ayax, orion: Orion, loboS: FieraSombra, leonS: FieraSombra, rata: Roedor, despensero: Despensero, osa: Osa, cerbero: Cerbero, cedro: Cedro, cedroL: Cedro, cipres: Cedro }, _v = new THREE.Vector3();
export class Batalla {
  y(x, z) { return this.J.M.altura(x, z); }
  cielo(mom) { const { J } = this, { M } = J, n = mom === 'noche'; J.noche = n; M.uHorno.value = n ? 1 : 0; M.cielo.pon(mom); if (mom === 'tarde') M.cielo.exposicion *= 1.28; M.cielo.radioSombra(J.cal.radioSombra); }
  // Una nave en la arena (u = 0) o ya a flote (u = 1)
  nave(n, u) {
    const { J } = this, z = mezcla(n.z, this.agua, u), dz = z - n.z; n.u = u; n.b.g.position.set(n.x, mezcla(n.y, NIVEL - 0.42, suave(0.25, 1, u)) + (u >= 1 ? Math.sin(J.t * 1.1) * 0.05 : 0), z); n.b.g.rotation.x = mezcla(0.052, 0, suave(0.2, 0.9, u)); if (Math.abs(dz - (n.dc ?? 0)) > 0.3 || (u === 0 && n.dc)) { const a = n.z + (n.dc ?? 0), b = z; n.dc = dz; n.b.col.forEach((c, i) => J.col.mueve(c, n.cx[i][0], n.cx[i][1] + dz)); J.nav.repasa(n.x - 3, n.x + 3, Math.min(a, b) - L2 - 1.5, Math.max(a, b) + L2 + 1.5, this.isla || 0); }
  }
  suelo(x, z) { const { nav } = this.J, k = nav.cerca(x, z, null, 3); return z < -22 && k >= 0 ? nav.h[k] : this.y(x, z); }
  // Un hito dentro de la fase: v = quiénes quedan en pie de los que había al empezar
  logra(n, h) { const { J } = this, v = J.guardias.filter((g) => g.vivo && g.op.i !== undefined).map((g) => g.op.i); J.logra({ n, v, ...h }); }
  quedan(l, h) { return l.map((o, i) => ({ ...o, i })).filter((o) => !h?.v || h.v.includes(o.i)); }
  barre() { const { J } = this; for (const g of [...J.guardias]) if (g.vivo && g.estado !== 'guion') g.recibe(999, J.jug.p.x, J.jug.p.z, { de: J.tropa.l[0] || g, cab: true }); }
  nace(l) {
    const { J } = this, r = []; for (const o of l) { const C = QUIENES[o.tipo] || Guardia; let h = o.y; if (h === undefined) { const k = J.nav.cerca(o.x, o.z, o.h ?? null, 7); if (k >= 0) { [o.x, o.z] = J.nav.xz(k); h = J.nav.h[k]; } } const g = new C(J, { g: 0, ...o }); g.clave = o.clave; g.p.y = g.sueloEn(o.x, o.z, (h ?? 0) + 0.2); g.coloca(); J.guardias.push(g); r.push(g); if (o.meta) { [g.op.x, g.op.z] = o.meta; g.op.radio = o.radio ?? 10; } } return r;
  }
  vivos(c) { let n = 0; for (const g of this.J.guardias) if (g.vivo && (c === undefined || g.clave === c)) n++; return n; }
  baja(a, b) { return this.J.cal.rango < 1 ? a : b; }
  cuerno(x, z, tono = 0.8) { this.J.son.toca('cuerno', { x, y: 6, z, vol: 1, ref: 24, max: 220, tono }); }
  empellon(v) { this.fE = v ? 0.5 - 0.5 * Math.cos(this.J.t * 5.2) : 0; return this.fE; }
  aPopa(n) { const { J } = this, ju = J.jug; let s = 0; const lado = () => (s ||= ju.p.x < n.x ? -1 : 1), en = (x) => { const y = ju.p.y + 1.30 - n.b.g.position.y - 0.42, p = popa(x, y), v = n.b.g.localToWorld(_v.set(p[0], p[1], p[2] - 0.03)); return [v.x, v.y, v.z]; }; return { tipo: 'empuja', pie: true, fuerza: () => this.empellon(1), sitio: () => ({ x: n.x + lado() * 0.42, z: n.b.g.position.z - L2 - 0.40 }), mira: () => ({ x: ju.p.x, y: ju.p.y + 1.30, z: n.b.g.position.z - L2 + 0.9 }), manos: () => { const a = en(lado() * 0.20), b = en(lado() * 0.62); return lado() > 0 ? [b, a] : [a, b]; }, avance: () => 0.10 + 0.12 * (this.fE || 0) }; }
  // Sin flechas del todo no se deja a nadie; y los caídos que ya no se ven se retiran
  reserva(dt) {
    const { J } = this; if (J.jug.flechas <= 0) { this.tFle += dt; if (this.tFle > 6) { this.tFle = 0; J.jug.flechas = 6; J.son.toca('cuerda', { vol: 0.5 }); const a = J.tropa.arqueros[0]; J.hud.aviso(a ? a.nombre + ' te pasa seis flechas' : 'Te quedaban seis flechas en la aljaba de reserva', 2); } } else this.tFle = 0; retiraCuerpos(J, this.baja(7, 11));
  }
}
