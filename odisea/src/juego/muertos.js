// El canto octavo: el país de los muertos. La niebla de los cimerios, el hoyo, los que quedaron en Troya, la cuesta de Sísifo y la vuelta sin mirar atrás.
// Cada misión es una pieza aparte; aquí va lo que comparten: los cielos, las hogueras, las copas de sangre, los dos hombres y las escenas.
import { Vientos } from './vientos.js';
import { Brumas } from './brumas.js';
import { Hoyo } from './hoyo.js';
import { Sangre } from './sangre.js';
import { Sisifo } from './sisifo.js';
import { Gorgona } from './gorgona.js';
import { dosRios, adivino, condenados, griterio, amanece } from './cine8.js';
import { cerco } from '../mundo/erebo.js';
import { roca } from '../mundo/ciudadela.js';
import { limita, acerca } from '../nucleo/mates.js';

const TITULO = { 34: ['La tierra sin sol', 'Canto octavo'], 35: ['El hoyo', 'Una espada y un codo de tierra'], 36: ['Los que dejaste en Troya', 'Dales de beber'], 37: ['La cuesta de Sísifo', 'El prado de los asfódelos'], 38: ['No mires atrás', 'La nave, al otro lado del bosque'] };
const ETAPAS = { 34: Brumas, 35: Hoyo, 36: Sangre, 37: Sisifo, 38: Gorgona }, CIELO = { 34: 'cimeria', 35: 'erebo', 36: 'erebo', 37: 'asfodelo', 38: 'gorgona' }, ULTIMA = 38, ESCENA = { 35: dosRios, 36: adivino, 37: condenados, 38: griterio, 39: amanece };
// Cuánta gente hay entre la niebla en cada misión: al otro lado de los ríos, en el prado y entre los árboles
const TURBA = { 34: [0, 0, 0.15], 35: [0.7, 0, 0.35], 36: [1, 0, 0.5], 37: [0.6, 1, 0.3], 38: [1, 1, 1] };

export class Muertos extends Vientos {
  get activa() { return this.fase >= 34; }
  get titulos() { return TITULO; }
  get etapas() { return ETAPAS; }
  get ultima() { return ULTIMA; }
  escena(f) { return ESCENA[f]; }
  sitio() { }
  alta() { }
  sale() { cerco.f = null; this.J.lastre = 0; this.J.jug.tea = false; super.sale(); }
  limpia() { cerco.f = null; this.J.lastre = 0; this.J.jug.tea = false; super.limpia(); this.fogatas?.forEach((f) => f.quita()); this.fogatas = null; document.body.classList.remove('despierta'); }
  decora(f, h = null) {
    const { J } = this, M = this.mundo; this.fase = f; this.entra(f === 38 && h?.p >= 5 ? 'rosada' : CIELO[f] || 'erebo'); this.isla = 0; J.cuerno = false; M.propia.g.velas.visible = false; M.propia.g.remos.visible = false; M.propia.g.visible = true; M.propia.g.position.set(M.propia.x, M.propia.y, M.propia.z);
    const [r, p, b] = TURBA[f] || [0, 0, 0], T = M.turba; T.rio.material.uniforms.uGana.value = r; T.prado.material.uniforms.uGana.value = p; T.bosque.material.uniforms.uGana.value = b; for (const q of Object.values(T)) { q.material.uniforms.uGrito.value = 0; q.visible = q.material.uniforms.uGana.value > 0; } this.hoyo(f > 34 ? (f === 35 ? 0 : 1) : 0, f > 35 ? 1 : 0); this.porton(f > 37 ? 1 : 0);
  }
  // El portón del Hades: cerrado hasta que se sale por él
  porton(k) { const P = this.mundo.porton; P.pon(k); P.tranca.pon(0, 0, k); P.tranca.pon(1, 0, k); this.J.nav.repasa(P.x - 3.5, P.x + 3.5, P.z - 3.5, P.z + 3.5, 0); }
  // El hoyo de un codo: cuánto está cavado y cuánta sangre tiene
  hoyo(k, s = 0) { const g = this.mundo.foso.g, m = g.children[0]; g.visible = k > 0.02; const e = 0.35 + 0.65 * k; m.scale.set(e, 1, e); m.material.color.setRGB(0.30 + 0.70 * s, 0.55 + 0.45 * s, 0.55 + 0.45 * s); m.material.roughness = 0.75 - 0.53 * s; }
  ambiente() { const { J } = this; J.ambiente(); J.son.bucle('grillos', 0); J.son.bucle('selva', 0); J.son.bucle('multitud', 0); }
  oleaje(p) { return this.et?.oleaje?.(p) ?? limita(0.04 + (p.z - 14) * 0.012, 0.01, 0.5); }
  // Los dos que sujetan las víctimas en la obra: Perimedes y Euríloco
  hombres(x, z, g) { const T = this.J.tropa; T.tope = 2; T.recluta('peltasta', x - 1.6, z + 1); T.recluta('hoplita', x + 1.6, z + 1); T.coloca(x, z, g); return T.l; }
  // Un montón de leña que se enciende con la tea; da luz, y a los cimerios les hace daño
  hoguera(x, z, on = false) {
    const { J } = this, M = this.mundo, y = M.altura(x, z), g = M.pieza(x, y, z, (C) => { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.1 * Math.sin(i * 5); roca(C, 'roca', Math.cos(a) * 0.70, 0, Math.sin(a) * 0.70, 0.18, { grano: 0.3, hunde: 0.4, sem: i + x, tinte: [0.42, 0.42, 0.45] }); } for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.34; C.viga('madera', [Math.cos(a) * r, 0.02, Math.sin(a) * r], [-Math.cos(a) * 0.10, 0.62 + 0.05 * (i % 3), -Math.sin(a) * 0.10], 0.045, { tinte: [0.42, 0.36, 0.32] }); } });
    const c = J.col.caja(x, z, 0.62, 0.62, y - 0.3, y + 0.45, 0, { son: 'madera' }), F = { x, y: y + 0.42, z, tam: 1.5, tipo: 'hoguera', luz: { on }, enc: on ? 1 : 0 }, L = { x, y: y + 1.5, z, f: 0, on: true, dia: true }; J.M.fuego.lista.push(F); J.M.fuego.refresca(); J.lucesDin.push(L);
    const o = { x, y, z, on, L, enciende() { if (this.on) return; this.on = F.luz.on = true; J.son.toca('encender', { x, y: y + 0.6, z, vol: 1, ref: 8 }); for (let i = 0; i < 40; i++) J.fx.una(x + (Math.random() - 0.5) * 0.6, y + 0.4, z + (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 1.6, 1.6 + Math.random() * 2.4, (Math.random() - 0.5) * 1.6, 0.8 + Math.random() * 0.8, 0.014 + Math.random() * 0.02, 2.8, 1.1, 0.25, 0.9, -0.3); }, paso(dt) { L.f = acerca(L.f, this.on ? 17 : 0, 3, dt); }, quita() { const l = J.M.fuego.lista, i = l.indexOf(F); if (i >= 0) l.splice(i, 1); J.M.fuego.refresca(); const k = J.lucesDin.indexOf(L); if (k >= 0) J.lucesDin.splice(k, 1); c.activa = false; g.removeFromParent(); g.traverse((m) => m.geometry?.dispose()); } };
    if (on) L.f = 17; (this.fogatas ||= []).push(o); return o;
  }
  // Una escena breve dentro de la misión: al acabar se sigue donde se estaba
  breve(c, luego) { const { J } = this, e = this.et; J.ent.enJuego = false; this.g.usables = []; this.porte = this.accion = null; J.usando = false; J.hud.objetivo('', ''); this.dispersa(); J.cine.empieza(c(J, this), () => { if (this.et !== e) return; J.entraJuego(); this.interactua(); luego?.(); this.texto(); }); }
  // Las sombras que queden se vuelven a la niebla
  dispersa() { for (const g of [...this.J.guardias]) if (g.etereo && g.seVa && !g.manso) { g.humo?.(10); g.seVa(); } else if (g.carne && g.vivo) g.recibe(999, this.J.jug.p.x, this.J.jug.p.z, { de: this.J.tropa.l[0] || g, cab: true }); }
  // Sombras que salen de la niebla alrededor de un punto. op: lo que hacen al beber, al irse…
  sombras(n, x, z, op = {}, r0 = 10, r1 = 12.6) { const l = []; for (let i = 0; i < n; i++) { const [X, Z] = this.puesto(x, z, r0, r1, 7); l.push({ tipo: Math.random() < 0.5 ? 'sombraL' : 'sombraE', x: X, z: Z, g: Math.atan2(x - X, z - Z), clave: 's', estado: 'combate', ...op }); } const r = this.nace(l); for (const g of r) { g.estado = 'combate'; g.bl = this.J.jug; } return r; }
  // Una fila que cierra el camino de lado a lado. d: hacia dónde se camina
  fila(n, x, z, dx, dz, ancho, op = {}) { const l = [], az = (k) => (Math.random() - 0.5) * k; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * ancho / n + az(0.4), a = az(1); l.push({ tipo: i % 2 ? 'sombraL' : 'sombraE', x: x - dz * o + dx * a, z: z + dx * o + dz * a, g: Math.atan2(-dx, -dz), clave: 's', estado: 'combate', arrojo: 1, tarda: 0, reta: () => true, ...op }); } const r = this.nace(l); for (const g of r) { g.estado = 'combate'; g.bl = this.J.jug; } return r; }
  // Pasar rozándolas no vale: agarran, y no sueltan hasta que se las corta, se las aparta con el escudo o pasa un buen rato. Devuelve cuánto (0 a 1)
  agarran(dt) { const { J } = this, p = J.jug.p; let n = 0; for (const g of J.guardias) { if (!g.etereo || !g.corta || !g.vivo || g.rota || g.manso || g.pre < 0.5) continue; g.sue = (g.sue || 0) - dt; const c = Math.hypot(g.p.x - p.x, g.p.z - p.z) < (g.ase ? 1.95 : 1.45) && g.sue <= 0 && g.ani.enCurso !== 'aturdido'; if (!c) { g.ase = 0; continue; } n++; g.ase = (g.ase || 0) + dt; if (g.ase > 3.4) { g.ase = 0; g.sue = 1.6; } } const q = n ? 1 : 0, v = this.ag || 0; this.ag = v + Math.max(-3.5 * dt, Math.min(6 * dt, q - v)); if (n && !this.agA) { this.agA = true; J.son.toca('aliento', { vol: 0.9, tono: 0.55 }); if (!this.agV) { this.agV = true; J.hud.aviso('¡Te agarran! Córtalas', 1.8); } } else if (!n && this.ag < 0.1) this.agA = false; return this.ag; }
  // Un sitio del que se pueda venir: a tal distancia de un punto, con suelo y sin salir encima de Odiseo
  puesto(x, z, r0, r1, lejos = 8) { const { J } = this, { nav } = J, ju = J.jug.p; let m = null, mc = -1; for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, r = r0 + Math.random() * (r1 - r0), k = nav.cerca(x + Math.sin(a) * r, z + Math.cos(a) * r, null, 2.5); if (k < 0) continue; const [X, Z] = nav.xz(k), d = Math.hypot(X - ju.x, Z - ju.z), c = Math.min(d, lejos + 4) + Math.random() * 3 - Math.abs(Math.hypot(X - x, Z - z) - r) * 0.6; if (d > lejos * 0.7 && c > mc) { mc = c; m = [X, Z]; } } return m || [x, z]; }
  // Los párpados de siempre; y, si se mira atrás, la piedra
  velo(c, w, h) { super.velo(c, w, h); this.et?.velo?.(c, w, h); }
  // La llama de la tea se coloca cuando los brazos ya están en su sitio
  trasBrazos() { this.et?.trasBrazos?.(); }
  paso(dt) { this.fogatas?.forEach((f) => f.paso(dt)); super.paso(dt); }
}
