// El canto séptimo: la isla de Eea. El gran ciervo, el bosque de las fieras, la flor de los dioses, la copa de Circe y los que eran hombres.
// Cada misión es una pieza aparte; aquí va lo que comparten, sobre lo que ya sabe el canto sexto.
import { Vientos } from './vientos.js';
import { Caceria } from './caceria.js';
import { Embrujo } from './embrujo.js';
import { Moly } from './moly.js';
import { Copa } from './copa.js';
import { Pocilgas } from './pocilgas.js';
import { suertes, mensajero, umbral, juramento, unAño } from './cine7.js';
import { Cancion } from '../nucleo/canto.js';
import { cerco } from '../mundo/eea.js';
import { limita } from '../nucleo/mates.js';

const TITULO = { 29: ['El gran ciervo', 'Canto séptimo'], 30: ['Mientras ella canta', 'El bosque de las fieras'], 31: ['La flor de los dioses', 'Raíz negra, flor blanca'], 32: ['La copa de oro', 'La casa de Circe'], 33: ['Los que eran hombres', 'Las pocilgas'] };
const ETAPAS = { 29: Caceria, 30: Embrujo, 31: Moly, 32: Copa, 33: Pocilgas }, CIELO = { 29: 'eea', 30: 'hechizo', 31: 'hechizo', 32: 'hechizo', 33: 'eea' }, ULTIMA = 33;
const ESCENA = { 30: suertes, 31: mensajero, 32: umbral, 33: juramento, 34: unAño };

export class Hechizo extends Vientos {
  get activa() { return this.fase >= 29; }
  get titulos() { return TITULO; }
  suelo(x, z) { return super.suelo(x, z); }
  sitio() { }
  alta() { }
  // La canción de Circe, que sale de su telar. fuerza: cuánto llega
  cancion(si, fuerza = 1) { const { J } = this, s = J.son; if (!s.listo) { this.porCantar = si ? fuerza : 0; return; } if (!this.voz7) { if (!si) return; const t = this.mundo.casa.telar; this.voz7 = new Cancion(s.ctx, s.fRes, s.rev, { x: t.x, y: 9, z: t.z, ref: 17, cae: 0.5 }); } this.voz7.fuerza(0.62 * fuerza); this.voz7.canta(si); }
  callada() { this.porCantar = 0; this.voz7?.quita(); this.voz7 = null; }
  paso(dt) { if (this.porCantar && this.J.son.listo) { const f = this.porCantar; this.porCantar = 0; this.cancion(true, f); } this.voz7?.paso(); super.paso(dt); }
  sale() { cerco.f = null; this.J.lastre = 0; super.sale(); }
  limpia() { this.callada(); cerco.f = null; this.J.lastre = 0; super.limpia(); document.body.classList.remove('despierta'); }
  // La isla como tiene que estar al empezar la misión f, también para las escenas
  decora(f, h = null) {
    const { J } = this, M = this.mundo, { casa, corral, T } = M; this.fase = f; this.entra(CIELO[f] || 'eea'); this.isla = 0; J.cuerno = false; void h; casa.abre(f > 31 ? 0 : 0); corral.cancela.pon(0); corral.puertas.forEach((q) => q.pon(0)); casa.braseros.forEach((b) => J.horno.enciende(b.luz, true)); if (T.zonas.fogata) J.horno.enciende(T.zonas.fogata.luz, true); if (T.zonas.fogata2) J.horno.enciende(T.zonas.fogata2.luz, f > 29); M.propia.g.velas.visible = false; M.propia.g.remos.visible = false; M.rodal.g.visible = false;
  }
  ambiente() { const { J } = this; J.ambiente(); J.son.bucle('grillos', 0); J.son.bucle('selva', 0.35); J.son.bucle('multitud', 0); }
  oleaje(p) { return this.et?.oleaje?.(p) ?? limita(0.06 + (p.z - 6) * 0.012, 0.02, 0.6); }
  get etapas() { return ETAPAS; }
  escena(f) { return ESCENA[f]; }
  // Una escena corta en mitad de una misión: al acabar se sigue desde el último hito, que ya está guardado
  enlaza(c) { const { J } = this, f = this.fase, e = this.et; J.ent.enJuego = false; this.g.usables = []; this.porte = this.accion = null; J.usando = false; J.hud.objetivo('', ''); this.et = null; e?.fin(); J.cine.empieza(c(J, this), () => { J.guion.borra(); this.prepara(f); J.entraJuego(); }); }
  get ultima() { return ULTIMA; }
}
