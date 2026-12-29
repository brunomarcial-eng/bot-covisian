// El canto décimo: la isla de Calipso. Siete años quieto, tres intentos de irse, un hacha, una balsa y la ola de Poseidón.
// Cada misión es una pieza aparte; aquí va lo que comparten: los dos sitios, los cielos, los párpados, los árboles que se talan y el mochuelo de Atenea.
import { Vientos } from './vientos.js';
import { Fuga } from './fuga10.js';
import { Hachero } from './tala10.js';
import { Astillero } from './balsa10.js';
import { Osa10 } from './osa10.js';
import { Zozobra } from './zozobra.js';
import { mensajero, clavijas, partida, ojeriza, orilla } from './cine10.js';
import { libre } from '../mundo/telepilo.js';
import { cerco, balsa } from '../mundo/ogigia.js';

const TITULO = { 44: ['Siete años', 'Canto décimo'], 45: ['El hacha', 'Para hacer una balsa'], 46: ['La balsa', 'La última noche'], 47: ['La Osa a la izquierda', 'Diecisiete días'], 48: ['La ola de Poseidón', 'Agárrate'] };
const ETAPAS = { 44: Fuga, 45: Hachero, 46: Astillero, 47: Osa10, 48: Zozobra }, SITIO = { 44: 'isla', 45: 'isla', 46: 'isla', 47: 'mar', 48: 'mar' }, CIELO = { 44: 'plenilunio', 45: 'ogigia', 46: 'ocaso', 47: 'nocturna', 48: 'galerna' }, ESCENA = { 45: mensajero, 46: clavijas, 47: partida, 48: ojeriza, 49: orilla };
const NOCHE = new Set(['nocturna', 'plenilunio']);
export class Ninfa extends Vientos {
  get activa() { return this.fase >= 44; }
  get titulos() { return TITULO; }
  get etapas() { return ETAPAS; }
  get ultima() { return 48; }
  escena(f) { return ESCENA[f]; }
  cielo(mom) { super.cielo(mom); const { J } = this, n = NOCHE.has(mom), M = this.mundo; J.noche = n; M.uHorno.value = n || mom === 'ocaso' ? 1 : 0; J.fx.dia = !n; M.haces.pon(M.cielo, mom === 'ogigia' ? 1 : mom === 'plenilunio' ? 0.4 : 0); }
  sitio(n) { const { J } = this, M = this.mundo; M.aSitio(n); J.nav = M.nav = M.navs[n]; libre.pasillo = 0; libre.borde = false; }
  decora(f, h = null) { this.fase = f; this.entra(f === 46 && h?.p > 2 ? 'plenilunio' : CIELO[f]); this.sitio(SITIO[f]); this.isla = 0; this.J.cuerno = false; cerco.f = null; balsa.modo = 0; const M = this.mundo; M.fogatas(f === 46); this.J.jug.hacha = f > 44; this.arboles(f); this.alta(f); M.enArena.g.visible = false; M.enArena.col.activa = false; }
  // Los tres árboles: en pie hasta que se talan
  arboles(f, caidos = f > 45 ? 3 : 0) { const M = this.mundo; for (const a of M.talables) { const en = a.i >= caidos; a.g.visible = en; a.g.rotation.set(0, 0, 0); a.g.position.set(a.x, a.y + a.pie, a.z); a.c.activa = en; } }
  // La mar y la balsa
  alta(f) { const M = this.mundo, O = M.oceano, mal = f === 48; O.exC = O.exB = 0; O.meta = O.amp = mal ? 1.6 : 0.42; O.metaF = O.furia = mal ? 1 : 0; O.vel = mal ? 2 : 3; O.u.uEstela.value = 0; M.enAgua.ver({ troncos: true, suelo: 1, mimbre: 1, palo: 1, vela: 1, timon: 1, ajuar: 1 }).g.visible = true; M.madero.visible = false; M.feacia.g.visible = M.feacia.lejos.visible = false; }
  sale() { cerco.f = null; balsa.modo = 0; this.J.lastre = 0; this.J.jug.hacha = false; super.sale(); }
  limpia() { cerco.f = null; this.J.lastre = 0; super.limpia(); }
  ambiente() { const { J } = this, f = this.fase; J.ambiente(); J.son.bucle('grillos', f === 44 || f === 46 ? 0.5 : 0); J.son.bucle('selva', f === 45 ? 0.35 : f === 44 ? 0.12 : 0); J.son.bucle('multitud', 0); }
  oleaje(p) { return this.et?.oleaje?.(p) ?? (p.x < -750 ? 0.45 : 0.06 + 0.24 * Math.min(1, Math.max(0, (p.z + 6) / 40))); }
  espadazo(n, d) { return this.et?.espadazo?.(n, d); }
  velo(c, w, h) { super.velo(c, w, h); if (!this.J.cine.activa) this.et?.velo?.(c, w, h); }
  trasBrazos() { this.et?.trasBrazos?.(); }
}
