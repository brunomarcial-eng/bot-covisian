// El jugador: movimiento, trepa, escaleras, cuerda, resistencia, armas y daño.
import { limita, mezcla, suave, acerca, acercaAng, difAng, TAU } from '../nucleo/mates.js';
import { Vado } from './vado.js';
import { ACCIONES } from '../personajes/animacion.js';
import { ATAQUES_H, CAM_H, DE_ESPADA } from './hacha.js';

const CICLOPE = { cicPiso: 1, cicMazo: 1, cicBarre: 1, cicCoge: 1 }; // lo que no para ningún escudo de hombre
const NADA = { x: 1e4, z: 1e4, r: 0 };
const R = 0.28, G = 17, OJO = 1.63, OJO_AG = 1.02;
export const ATAQUES = {
  tajo: { dur: 0.56, golpe: 0.24, enlaza: 0.40, alcance: 2.35, arco: 0.95, dano: 26, res: 12, lado: 0.55, sig: 'reves' },
  // La secuencia es siempre la misma: tajo en diagonal, gancho que rodea el escudo y estocada a fondo
  reves: { dur: 0.62, golpe: 0.27, enlaza: 0.44, alcance: 2.35, arco: 1.05, dano: 28, res: 12, rodea: true, lado: -0.95, sig: 'estocada' },
  estocada: { dur: 0.80, golpe: 0.30, enlaza: 0.66, alcance: 3.0, arco: 0.42, dano: 46, res: 15, punta: true, sig: 'tajo' },
  mazazo: { dur: 0.80, golpe: 0.20, enlaza: 0.62, alcance: 2.55, arco: 0.7, dano: 50, res: 27, pesado: true, sig: 'tajo' },
  escudazo: { dur: 0.58, golpe: 0.17, enlaza: 0.36, alcance: 2.0, arco: 0.9, dano: 9, res: 17, escudazo: true, sig: 'tajo' },
  // Mantener hasta llenar el círculo: las dos manos en la empuñadura y todo el cuerpo detrás
  brutal: { dur: 1.12, golpe: 0.27, enlaza: 0.92, alcance: 3.0, arco: 0.95, dano: 135, res: 30, pesado: true, brutal: true, sig: 'tajo' },
  // con la lanza: de cerca pincha; levantada, se arroja
  pica: { dur: 0.62, golpe: 0.19, enlaza: 0.50, alcance: 3.2, arco: 0.40, dano: 42, res: 14, punta: true, sig: 'pica' },
  lanzazo: { dur: 0.50, golpe: 0.08, enlaza: 0.45, alcance: 0, arco: 0, dano: 0, res: 14, tiro: true, sig: 'tajo' },
  // con el arco y el enemigo encima: un golpe con la propia pala, que apenas hiere pero lo aparta
  arcazo: { dur: 0.52, golpe: 0.17, enlaza: 0.40, alcance: 2.0, arco: 0.95, dano: 7, res: 12, arcazo: true, sig: 'arcazo' },
  ...ATAQUES_H,
};
// Cómo acompaña la cabeza cada golpe: [segundo, giro, alza, ladeo, avanza, baja]
const CAM = {
  tajo: [[0, 0, 0, 0, 0, 0], [0.15, -0.035, 0.030, -0.030, -0.03, 0], [0.29, 0.050, -0.050, 0.050, 0.07, 0.02], [0.56, 0, 0, 0, 0, 0]],
  reves: [[0, 0.02, -0.01, 0.01, 0, 0], [0.16, 0.085, 0.005, 0.045, -0.02, 0.03], [0.32, -0.080, -0.005, -0.060, 0.10, 0.04], [0.62, 0, 0, 0, 0, 0]],
  estocada: [[0, 0, 0, 0, 0, 0], [0.19, -0.030, 0.010, -0.015, -0.12, 0.10], [0.31, 0.010, -0.012, 0.010, 0.30, 0.17], [0.46, 0.008, -0.010, 0.008, 0.26, 0.16], [0.80, 0, 0, 0, 0, 0]],
  mazazo: [[0, 0, 0.03, 0, -0.03, 0], [0.12, 0, 0.055, 0, -0.04, 0], [0.24, 0, -0.080, 0, 0.12, 0.08], [0.80, 0, 0, 0, 0, 0]],
  brutal: [[0, 0, 0.05, 0, -0.05, -0.02], [0.13, 0.01, 0.10, 0.02, -0.09, -0.05], [0.28, 0, -0.17, -0.015, 0.30, 0.24], [0.52, 0, -0.14, -0.01, 0.26, 0.22], [1.12, 0, 0, 0, 0, 0]],
  pica: [[0, 0, 0, 0, 0, 0], [0.10, -0.02, 0, -0.01, -0.06, 0.03], [0.21, 0.01, -0.01, 0.01, 0.20, 0.08], [0.62, 0, 0, 0, 0, 0]],
  arcazo: [[0, 0, 0, 0, 0, 0], [0.10, 0.050, 0.010, 0.030, -0.05, 0], [0.21, -0.065, -0.020, -0.045, 0.13, 0.05], [0.52, 0, 0, 0, 0, 0]],
  lanzazo: [[0, -0.03, 0.02, -0.02, -0.05, 0], [0.12, 0.03, -0.035, 0.03, 0.14, 0.03], [0.50, 0, 0, 0, 0, 0]],
  patada: [[0, 0, 0, 0, 0, 0], [0.18, 0.030, 0.050, 0.045, -0.13, 0.05], [0.26, -0.010, -0.045, -0.030, 0.10, 0.07], [0.34, -0.005, -0.020, -0.020, 0.06, 0.06], [0.66, 0, 0, 0, 0, 0]],
  ...CAM_H,
};
export const LLENO = 1.15; // segundos de carga para el golpe brutal
export class Jugador {
  constructor(J) { this.J = J; this.p = { x: 0, y: 0, z: 0 }; this.v = { x: 0, y: 0, z: 0 }; this.nuevo(); }
  nuevo() { Object.assign(this, { g: Math.PI, cab: 0, modo: 'pie', vida: 100, res: 100, tRes: 0, vino: 3, flechas: 12, arma: 'espada', cola: null, tRueda: 0, tPide: 0, vuelve: false, agachado: false, ojo: OJO, suelo: true, tAire: 0, caida: 0, vis: 0.2, luz: 0, fase: 0, bob: 0, temblor: 0, ladeo: 0, empujon: 0, tInv: 0, tAt: 0, at: null, carga: 0, bloquea: false, tBloq: 9, tension: 0, tirando: false, tCura: 0, tHerido: 0, dano: 0, esq: null, tEsq: 0, balX: 0, balY: 0, foco: 0, tCambio: 0, planta: false, tPla: 0, alza: 0, tAlza: 0, antes: 'espada', zoom: 0, lleno: false, quemado: 0, tQueja: 0, tCad: 0, sigC: null, cam: [0, 0, 0, 0, 0], clavaX: 0, clavaY: 0, cooldownSalto: 0, sprint: false, silb: 0, escudo: false, tEsc: 0, hacha: !!this.prefH && this.conHacha, par: false, otra: 0, tPasa: 0 }); this.v.x = this.v.y = this.v.z = 0; }
  coloca(x, y, z, g, cab = 0) { this.p.x = x; this.p.y = y; this.p.z = z; this.g = g; this.cab = cab; this.v.x = this.v.y = this.v.z = 0; this.suelo = true; this.modo = 'pie'; this.at = null; this.esq = null; this.caida = y; }
  get vivo() { return this.modo !== 'muerto'; }
  // La vista acompaña el golpe
  gestoCam(dt) { const a = this.at || this.J.patada?.gesto, L = a && CAM[a.n], c = this.cam; for (let k = 0; k < 5; k++) { let q = 0; if (L) { let i = 0; while (i < L.length - 2 && a.t > L[i + 1][0]) i++; const u = suave(L[i][0], L[i + 1][0], a.t); q = mezcla(L[i][k + 1], L[i + 1][k + 1], u); } c[k] = acerca(c[k], q, L ? 30 : 12, dt); } }
  // El fuego quema: mientras se esté dentro de una llama se va la vida, y se corta al salir
  quema(dt) {
    const { J } = this, p = this.p; if (!this.vivo || J.bloqueo) return; this.tQueja -= dt; const f = this.modo === 'remate' ? null : J.M.fuego.toca(p, this.alto, 0.17); this.quemado = limita(this.quemado + (f ? dt * 5 : -dt * 3)); if (!f || this.esq) return;
    this.vida -= (f.tam > 1.05 ? 17 : 11) * (0.35 + 0.65 * this.quemado) * (J.dif.dano < 1 ? 0.8 : 1) * dt; J.cuenta.dano += 11 * dt; this.dano = Math.max(this.dano, 0.40 + 0.25 * this.quemado); this.tiembla(0.018); this.tHerido = Math.max(this.tHerido, 0.05); if (Math.random() < dt * 40) J.fx.chispas(p.x + (Math.random() - 0.5) * 0.5, p.y + 0.4 + Math.random() * 0.9, p.z + (Math.random() - 0.5) * 0.5, 0, 0.7, 0, 2);
    if (this.tQueja <= 0) { this.tQueja = 0.75; J.son.toca('apagar', { vol: 0.55, tono: 1.35 }); J.son.toca('grunido', { vol: 0.4, tono: 1.05 }); J.hud.pista('quemas'); } if (this.vida <= 0) { J.finDe = 'El fuego te ha alcanzado'; this.fin('golpe'); }
  }
  get alto() { return this.agachado ? 1.12 : 1.74; }
  ojos() { return this.p.y + this.ojo; }
  tiembla(q) { this.temblor = Math.max(this.temblor, q); }
  gasta(n) { this.res = Math.max(0, this.res - n * this.J.don.aliento); this.tRes = 0.75; }

  paso(dt, giro) {
    const { J } = this, E = J.ent, p = this.p, v = this.v, manda = this.modo === 'pie' && !J.bloqueo;
    // mirar
    const lento = this.modo === 'remate' ? 0 : this.tirando ? mezcla(1, 0.55, this.tension) * mezcla(1, 0.6, this.zoom) : 1;
    if (this.modo !== 'muerto' && !J.bloqueo) { this.g -= giro.dx * lento; this.cab = limita(this.cab - giro.dy * lento, -1.42, 1.42); }
    this.balX = acerca(this.balX, giro.dx * lento / Math.max(dt, 1e-3), 10, dt); this.balY = acerca(this.balY, giro.dy * lento / Math.max(dt, 1e-3), 10, dt);
    // relojes
    this.tInv -= dt; this.tCambio -= dt; this.tPasa = Math.max(0, this.tPasa - dt); this.tRueda -= dt; this.tPide -= dt; this.tCad -= dt; this.tHerido -= dt; this.gestoCam(dt); this.quema(dt); if (this.modo === 'muerto') return; this.cooldownSalto -= dt; this.silb -= dt; this.dano = acerca(this.dano, 0, 1.7, dt); this.temblor = acerca(this.temblor, 0, 9, dt); this.empujon = acerca(this.empujon, 0, 8, dt); this.tRes -= dt;
    if (this.tRes <= 0) this.res = Math.min(100, this.res + (this.bloquea ? 12 : 30) * dt);
    if (this.modo === 'muerto') { this.ojo = acerca(this.ojo, 0.28, 3.2, dt); this.ladeo = acerca(this.ladeo, 1.25, 3, dt); this.gravedad(dt); return; }
    if (this.modo === 'trepa') return this.pasoTrepa(dt);
    if (this.modo === 'escala') return this.pasoEscala(dt, E);
    if (this.modo === 'cuerda') return this.pasoCuerda(dt, E);
    if (this.modo === 'remate') return this.pasoRemate(dt);
    if (this.modo === 'cogido') return this.pasoCogido(dt, E);
    if (this.modo === 'guion') { this.ojo = acerca(this.ojo, OJO - (J.enFaena?.f.agacha?.() || 0), 6, dt); this.ladeo = acerca(this.ladeo, 0, 6, dt); return; }
    // ---------------------------------------------------------------- a pie
    const fa = J.uso?.faena || J.patada?.f; let mx = manda && !fa ? E.mx : 0, my = manda && !fa ? E.my : 0; const emp = Math.hypot(mx, my);
    if (manda && !fa && !J.enFaena?.f.ocupa) this.armas(dt, E); this.lean = acerca(this.lean || 0, J.enFaena?.f?.avance ? J.enFaena.f.avance() : 0, 12, dt);
    if (manda && !J.lastre && E.pulsa('agachar')) { if (this.agachado) { if (!J.col.ocupado(p.x, p.z, R * 0.8, p.y + 1.2, p.y + 1.72)) this.agachado = false; } else this.agachado = true; J.son.toca('cuerda', { vol: 0.12, tono: 0.7 }); }
    const quiere = E.mantiene('correr') && my > 0.35 && emp > 0.5 && this.res > (this.sprint ? 1 : 14) && !this.tirando && !this.alza && !(this.carga > 0.3) && !this.bloquea && !this.at && this.tCura <= 0; if (quiere && this.agachado && !J.col.ocupado(p.x, p.z, R * 0.8, p.y + 1.2, p.y + 1.72)) this.agachado = false; const H = this.hondo = J.vado.hondo(p); this.sprint = quiere && !this.agachado && H < 0.3; if (this.sprint) { this.res = Math.max(0, this.res - 10.5 * J.don.aliento * dt); this.tRes = 0.55; }
    let vel = this.sprint ? 5.9 : this.agachado ? 1.75 : 3.25; if (this.tirando) vel *= 0.5; if (this.planta) vel *= 0.12; else if (this.bloquea) vel *= 0.55; if (this.alza > 0 || this.carga > 0.3) vel *= 0.6; if (this.at) vel *= this.at.d.pesado ? 0.35 : 0.6; if (this.tCura > 0) vel *= 0.45; if (this.tHerido > 0) vel *= 0.6; if (my < 0) vel *= 0.82; if (J.lastre) vel *= J.lastre; if (H > 0.05) { vel *= Vado.freno(H); if (H > 0.25 && this.modo !== 'guion' && J.guion.fase < 44) J.hud.pista('vado'); }
    const s = Math.sin(this.g), k = Math.cos(this.g); let wx = (s * my - k * mx) * vel, wz = (k * my + s * mx) * vel;
    // esquiva
    this.riesgo(dt, manda); if (manda && !J.lastre && (E.pulsa('esquivar') || (this.tRie > 0 && E.pulsa('saltar'))) && !this.esq && this.res > 8 && this.suelo && this.tCura <= 0) { const q = emp > 0.2 ? { x: (s * my - k * mx) / emp, z: (k * my + s * mx) / emp } : { x: -s, z: -k }; this.esq = q; this.tEsq = 0.36; this.tInv = 0.30; this.gasta(20); this.at = null; this.carga = this.alza = 0; this.tirando = false; this.tension = 0; this.ladoEsq = emp > 0.2 ? mx : 0; J.son.toca('silbido', { vol: 0.35, tono: 0.65 }); J.ruido(p.x, p.y, p.z, 5); }
    if (this.esq) { this.tEsq -= dt; const f = 8.6 * suave(-0.02, 0.22, this.tEsq) * Vado.freno(H); v.x = this.esq.x * f; v.z = this.esq.z * f; if (this.tEsq <= 0) this.esq = null; }
    else if (this.suelo) { const a = 1 - Math.exp(-(emp > 0.05 ? 12 : 14) * dt); v.x += (wx - v.x) * a; v.z += (wz - v.z) * a; } else { v.x += (wx - v.x) * Math.min(1, 2.2 * dt); v.z += (wz - v.z) * Math.min(1, 2.2 * dt); }
    if (fa) this.arrima(fa, dt);
    // impulso de los golpes hacia delante
    if (this.at && this.at.t < this.at.d.golpe + 0.05 && this.suelo) { const corto = this.at.d.arcazo ? 1.5 : 1.2, fondo = this.at.d.punta && this.at.t > 0.13 && !(this.at.cerca && this.at.cerca < 1.35), f = Math.max(fondo ? 4.4 : 0, this.at.cerca > corto + 0.15 ? Math.min(3.9, (this.at.cerca - corto) * 6) : 0); v.x += (s * f - v.x) * Math.min(1, 14 * dt); v.z += (k * f - v.z) * Math.min(1, 14 * dt); }
    // saltar o trepar
    if (manda && !J.lastre && E.mantiene('saltar') && this.cooldownSalto <= 0 && !this.esq) { const rep = this.repisa(); if (rep && (E.pulsa('saltar') || !this.suelo)) { this.trepa(rep.x, rep.y, rep.z); return; } if (E.pulsa('saltar') && (this.suelo || this.tAire < 0.14) && v.y <= 0.5) { if (this.agachado) { this.agachado = false; } v.y = 5.5 * (1 - 0.3 * suave(0.2, 0.6, H)); if (H > 0.1) J.vado.pisa(p, H, 1, true); this.suelo = false; this.tAire = 1; this.cooldownSalto = 0.12; this.gasta(4); J.son.toca('cuerda', { vol: 0.2, tono: 0.6 }); } }
    if (manda && !J.lastre && this.sprint && this.suelo && !this.esq) { const rep = this.repisa(0.62); if (rep && rep.y - p.y < 1.25 && rep.y - p.y > 0.47) { this.trepa(rep.x, rep.y, rep.z, 1.5); return; } }
    /* del agua a la pasarela: basta con caminar hacia ella */ if (manda && H > 0.12 && emp > 0.45 && this.suelo && !this.esq && !this.at && !fa) { const a = Math.atan2(wx, wz), rep = this.repisa(0.55, a, 0.40) || this.repisa(0.75, a + 0.6, 0.40) || this.repisa(0.75, a - 0.6, 0.40); if (rep && rep.y - p.y < 1.45) { this.trepa(rep.x, rep.y, rep.z, 1.25); return; } }
    this.gravedad(dt);
    // pasos
    const hv = Math.hypot(v.x, v.z); if (this.suelo && hv > 0.4 && !this.esq) { const z = this.sprint ? 1.45 : this.agachado ? 0.62 : H > 0.15 ? 0.70 : 0.86, a = this.fase; this.fase += hv * dt / z; if (Math.floor(a) !== Math.floor(this.fase)) this.pisa(this.sprint ? 1 : this.agachado ? 0.22 : 0.5); this.bob = acerca(this.bob, this.sprint ? 1 : this.agachado ? 0.35 : 0.55, 8, dt); } else this.bob = acerca(this.bob, 0, 8, dt);
    const ladea = (this.esq ? -this.ladoEsq * 0.07 : -mx * 0.012 * (this.sprint ? 2 : 1)) + (H > 0.15 && hv > 0.3 ? 0.020 * Math.sin(this.fase * Math.PI) * suave(0.15, 0.5, H) : 0); this.ladeo = acerca(this.ladeo, ladea, 9, dt);
    this.ojo = acerca(this.ojo, (this.agachado ? OJO_AG : OJO) - (this.esq ? 0.22 : 0) - (this.planta ? 0.44 : 0) - (J.enFaena?.f.baja?.(J.enFaena.p, J.enFaena.fin) || 0), J.enFaena ? 7 : 11, dt); this.foco = acerca(this.foco, this.tirando ? this.tension : this.alza > 0 ? 0.6 * this.alza : this.carga > 0.3 ? 0.45 * suave(0.3, LLENO, this.carga) : 0, 8, dt); this.zoom = acerca(this.zoom, this.tirando ? suave(1.2, 2.6, this.aguante || 0) : 0, this.tirando ? 6 : 3.2, dt); // aguantar el arco tenso acerca la vista

    this.visible(dt, hv);
  }
  // Para una faena se coloca solo donde toca y mira lo que tiene entre manos; la vista sigue respondiendo
  arrima(f, dt) {
    const p = this.p, v = this.v, s = f.sitio?.(), m = f.mira?.(); if (this.agachado && f.pie) this.agachado = false; if (s) { const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz) || 1, q = Math.min(2.6, d * 8); v.x = dx / d * q; v.z = dz / d * q; }
    if (m) { const dx = m.x - p.x, dz = m.z - p.z, d = Math.hypot(dx, dz); this.g = acercaAng(this.g, Math.atan2(dx, dz), 6, dt); this.cab = acerca(this.cab, Math.atan2(m.y - this.ojos(), Math.max(0.3, d)), 6, dt); }
  }
  gravedad(dt) {
    const { J } = this, p = this.p, v = this.v, col = J.col, n = Math.max(1, Math.ceil(Math.hypot(v.x, v.y, v.z) * dt / 0.22)), h = dt / n;
    for (let i = 0; i < n; i++) {
      v.y -= G * h; p.x += v.x * h; p.z += v.z * h; const q = p.x, w = p.z; col.empuja(p, R, this.alto, this.suelo ? 0.46 : 0.2); if (this.modo === 'pie') J.empujaGuardias(p, R);
      const dx = p.x - q, dz = p.z - w, d = Math.hypot(dx, dz); if (d > 1e-4) { const nx = dx / d, nz = dz / d, vn = v.x * nx + v.z * nz; if (vn < 0) { v.x -= nx * vn; v.z -= nz * vn; } }
      const su = col.suelo(p.x, p.z, p.y, 0.16, this.suelo ? 0.46 : 0.24); let y = p.y + v.y * h;
      if (v.y > 0) { const t = col.techo(p.x, p.z, p.y + 0.9, 0.18); if (y + this.alto > t) { y = Math.max(p.y, t - this.alto); v.y = 0; } }
      if (this.suelo && v.y <= 0 && p.y - su < 0.42) { p.y = su < p.y ? Math.max(su, p.y - 6 * h) : Math.min(su, p.y + 5.5 * h); v.y = 0; this.caida = p.y; this.tAire = 0; }
      else if (y <= su) { p.y = su; const cae = this.caida - su; if (!this.suelo) this.aterriza(cae, -v.y); v.y = 0; this.suelo = true; this.caida = su; this.tAire = 0; }
      else { if (this.suelo) { this.suelo = false; this.caida = p.y; } this.tAire += h; p.y = y; if (y > this.caida) this.caida = y; }
    }
  }
  aterriza(cae, vel) {
    const { J } = this, p = this.p, s = J.M.T.salto || NADA; this.tiembla(limita(vel * 0.012, 0, 0.14)); this.empujon = -limita(vel * 0.022, 0, 0.26);
    if (Math.hypot(p.x - s.x, p.z - s.z) < s.r + 0.3 && p.y < 2.2) { J.son.toca('paso_tierra', { vol: 1, tono: 0.55 }); J.son.toca('cuerda', { vol: 0.8, tono: 0.5 }); if (cae > 4) J.logro('salto'); return; }
    this.pisa(limita(0.4 + cae * 0.3, 0, 1.5)); if (cae > 1.2) J.son.toca('cuerpo', { vol: limita(cae * 0.12) }); if (cae > 3.6 && this.modo !== 'muerto') this.hiere((cae - 3.4) * 19, null, 'caida');
  }
  pisa(f) { const { J } = this, p = this.p, H = J.vado.hondo(p); if (H > 0.06) { J.vado.pisa(p, H, limita(f, 0.2, 1.2), true); J.ruido(p.x, p.y, p.z, f < 0.3 ? 3 : 7); return; } const m = this.piso(); J.son.toca('paso_' + m, { vol: 0.1 + f * 0.42, tono: f > 0.8 ? 0.92 : 1.05 }); J.ruido(p.x, p.y, p.z, f < 0.3 ? 1.4 : f < 0.7 ? 5 : 11.5); }
  // De qué es el suelo: madera, tierra o piedra
  piso() { const { J } = this, p = this.p, c = J.col.pisada; return J.dentro ? 'madera' : J.M.pisa ? J.M.pisa(p, c) : p.z > 3 && !c ? 'tierra' : c && c.mat === 'madera' ? 'madera' : c && (c.mat === 'tierra' || c.mat === 'paja') ? 'tierra' : !c && Math.abs(p.x) > 13.6 && p.z > -43 ? 'tierra' : 'piedra'; }
  // Exposición: luz de fuego + luna + postura + velocidad
  visible(dt, hv) {
    const { J } = this; this.tVis = (this.tVis || 0) - dt; if (this.tVis > 0) { this.vis = acerca(this.vis, this.visObj, 7, dt); return; } this.tVis = 0.09; const p = this.p, y = p.y + (this.agachado ? 0.8 : 1.3), l = J.horno.en(p.x, y, p.z, J._luz); let L = l.suma; for (const d of J.lucesDin) if (d.on !== false && d.sigilo) { const q = (d.x - p.x) ** 2 + (d.y - y) ** 2 + (d.z - p.z) ** 2; if (q < 170) L += d.f / (1 + q * 0.55) * (1 - q / 196); }
    const m = J.cielo.dir, lu = J.dentro ? 0 : J.col.libre(p.x, y, p.z, p.x + m.x * 60, y + m.y * 60, p.z + m.z * 60) ? 1 : 0; this.luna = lu; this.luz = L; this.visObj = limita((0.10 + 0.15 * lu + 0.78 * (1 - Math.exp(-L * 1.15))) * (this.agachado ? 0.62 : 1) * (hv > 4 ? 1.35 : hv < 0.3 ? 0.88 : 1), 0.04, 1); this.vis = acerca(this.vis, this.visObj, 7, dt);
  }
  // ---------------------------------------------------------------- trepa
  repisa(alc = 0.85, g = this.g, min = 0.47) {
    const { J } = this, p = this.p, col = J.col, s = Math.sin(g), k = Math.cos(g); let cara = Infinity; for (const h of [0.45, 0.6, 1.1, 1.7, 2.2]) { const t = col.rayo(p.x, p.y + h, p.z, s, 0, k, alc, { vista: false }); if (t < cara) cara = t; } if (cara === Infinity) return null;
    for (const d of [0.16, 0.42, 0.68]) { const x = p.x + s * (cara + d), z = p.z + k * (cara + d), y = col.suelo(x, z, p.y + 2.42, 0.05, 0), dy = y - p.y; if (dy < min || dy > 2.42 || (!this.suelo && dy < 0.15)) continue; if (col.ocupado(x, z, 0.22, y + 0.06, y + 1.1)) continue; if (col.techo(p.x, p.z, p.y + 1.0, 0.15) < y + 0.9) continue; if (col.rayo(p.x, y + 0.5, p.z, s, 0, k, cara + d, { vista: false }) !== Infinity) continue; return { x, y, z }; }
    return null;
  }
  trepa(x, y, z, vel = 1) { const p = this.p, dy = Math.max(0, y - p.y); this.modo = 'trepa'; this.tr = { x0: p.x, y0: p.y, z0: p.z, x, y, z, t: 0, dur: (0.34 + 0.23 * dy) / vel, dy }; this.at = null; this.tirando = false; this.tension = 0; this.bloquea = false; this.gasta(3 + dy * 4); this.J.son.toca('cuerda', { vol: 0.35 }); if (dy > 1.3) this.J.son.toca('grunido', { vol: 0.13, tono: 0.95 }); this.J.ruido(p.x, p.y, p.z, 3.5); }
  pasoTrepa(dt) {
    const q = this.tr, p = this.p; q.t += dt / q.dur; const t = Math.min(1, q.t), a = suave(0, 0.74, t), b = suave(0.42, 1, t); p.x = mezcla(q.x0, q.x, b); p.z = mezcla(q.z0, q.z, b); p.y = mezcla(q.y0, q.y, a) + Math.sin(t * Math.PI) * 0.06; this.ojo = acerca(this.ojo, q.dy > 0.9 ? OJO - 0.35 * Math.sin(t * Math.PI) : OJO - 0.1, 12, dt); this.ladeo = Math.sin(t * Math.PI) * 0.07; this.balY = -1.2 * Math.sin(t * TAU);
    if (t >= 1) { this.modo = 'pie'; this.v.x = this.v.y = this.v.z = 0; this.suelo = true; this.caida = p.y; const s = Math.sin(this.g), k = Math.cos(this.g); if (this.J.ent.my > 0.5) { this.v.x = s * 3; this.v.z = k * 3; } if (this.J.col.ocupado(p.x, p.z, 0.2, p.y + 1.15, p.y + 1.7)) this.agachado = true; this.pisa(0.45); }
  }
  // ---------------------------------------------------------------- escaleras de mano y cuerda
  subeEscala(e, arriba) { this.modo = 'escala'; this.es = e; this.v.x = this.v.y = this.v.z = 0; this.at = null; this.tirando = false; this.agachado = false; this.esY = arriba ? e.y1 - 0.75 : Math.max(this.p.y, e.y0 + 0.1); this.esT = 0; this.gObj = e.giro + Math.PI; this.fase = 0; }
  pasoEscala(dt, E) {
    const e = this.es, p = this.p; this.esT += dt; const my = this.J.bloqueo ? 0 : E.my; this.g = this.esT < 0.4 ? acercaAng(this.g, this.gObj, 9, dt) : this.g + limita(difAng(this.g, this.gObj) * (Math.abs(my) > 0.1 ? 2 : 0) * dt, -0.05, 0.05); p.x = acerca(p.x, e.x, 12, dt); p.z = acerca(p.z, e.z, 12, dt); const vy = my * (E.mantiene('correr') ? 3.2 : 2.1); this.esY += vy * dt; p.y = acerca(p.y, this.esY, 14, dt); const f = this.fase; this.fase += Math.abs(vy) * dt / 0.42; if (Math.floor(f) !== Math.floor(this.fase)) { this.J.son.toca('paso_madera', { vol: 0.28 }); this.J.ruido(p.x, p.y, p.z, 3); } this.ojo = acerca(this.ojo, OJO, 9, dt); this.ladeo = Math.sin(this.fase * Math.PI) * 0.018;
    if (this.esY > e.y1 - 0.55) { const S = Math.sin(e.giro), K = Math.cos(e.giro), x = e.x - S * 1.15, z = e.z - K * 1.15; this.trepa(x, this.J.col.suelo(x, z, e.y1 + 0.5, 0.1, 0.1), z); return; }
    if ((this.esY < e.y0 + 0.02 && my < 0) || (E.pulsa('usar') && this.esT > 0.3) || E.pulsa('saltar')) { this.modo = 'pie'; this.suelo = false; this.caida = p.y; this.cooldownSalto = 0.3; if (E.pulsa('saltar')) { this.v.x = Math.sin(e.giro) * 2.6; this.v.z = Math.cos(e.giro) * 2.6; this.v.y = 2; } }
    this.visible(dt, Math.abs(vy));
  }
  // En el puño del cíclope: se sigue mirando alrededor, y cada toque de atacar le clava la espada en la mano
  cogido(q) { this.modo = 'cogido'; this.co = { q, t: 0, n: 0, tG: 0 }; this.v.x = this.v.y = this.v.z = 0; this.at = null; this.esq = null; this.carga = 0; this.tirando = false; this.tension = 0; this.bloquea = false; this.agachado = false; if (this.arma !== 'espada') this.cambia('espada'); this.tiembla(0.16); this.J.son.toca('grunido', { vol: 0.7, tono: 0.95 }); this.J.hud.pista('cogido', true); }
  pasoCogido(dt, E) {
    const { J } = this, c = this.co, p = this.p, m = c.q.mano(0), k = Math.min(1, c.t * 3); c.t += dt; c.tG -= dt; this.tInv = 0.3; const y = m.y - OJO + 0.42; p.x = acerca(p.x, m.x, 6 + 20 * k, dt); p.y = acerca(p.y, y, 6 + 20 * k, dt); p.z = acerca(p.z, m.z, 6 + 20 * k, dt); this.ojo = acerca(this.ojo, OJO, 8, dt); this.temblor = Math.max(this.temblor, 0.006 + 0.004 * Math.sin(c.t * 9)); this.ladeo = Math.sin(c.t * 2.1) * 0.05; this.caida = p.y;
    if (c.t < 0.9) this.g += limita(difAng(this.g, Math.atan2(c.q.p.x - p.x, c.q.p.z - p.z)), -5 * dt, 5 * dt); if (Math.floor(c.t / 0.8) !== Math.floor((c.t - dt) / 0.8) && c.t > 1) { this.vida = Math.max(6, this.vida - 3 * J.dif.dano); this.dano = 0.5; }
    if (this.at) { this.at.t += dt; if (this.at.t >= this.at.d.dur) this.at = null; } if (J.bloqueo) return;
    if (E.pulsa('atacar') && c.tG <= 0) { c.tG = 0.16; c.n++; this.at = { n: 'tajo', d: ATAQUES.tajo, t: 0.06, hecho: true, otra: false, cerca: 0.8 }; J.son.toca('carne', { vol: 0.9, tono: 0.85 }); J.fx.sangre(p.x + Math.sin(this.g) * 0.5, p.y + 1.15, p.z + Math.cos(this.g) * 0.5, 0, 0.7, 0, 9); this.tiembla(0.03); J.hud.marca(false); J.cuenta.golpes++; if (c.n >= 6) c.q.suelta(); }
  }
  libre(q, como) { const p = this.p, s = Math.sin(q.g), c = Math.cos(q.g), f = como === 'tira' ? 10 : 3; this.modo = 'pie'; this.at = null; this.co = null; this.ladeo = 0; this.suelo = false; this.caida = p.y; this.v.x = s * f; this.v.z = c * f; this.v.y = como === 'tira' ? 3 : 0.5; this.tInv = 0; if (como === 'tira') { this.hiere(24 * this.J.dif.dano, { x: q.p.x, z: q.p.z }, 'romper'); this.J.son.toca('silbido', { vol: 1, tono: 0.5 }); } this.tInv = como === 'tira' ? 0.4 : 1.2; this.caida = Math.min(p.y, q.p.y + 3.2); }
  agarraCuerda(x, z, y0, y1, fin) { this.modo = 'cuerda'; this.cu = { x, z, y0, y1, fin }; this.v.x = this.v.y = this.v.z = 0; this.at = null; this.agachado = false; this.fase = 0; this.tirando = false; }
  pasoCuerda(dt, E) { const c = this.cu, p = this.p, my = this.J.bloqueo ? 0 : E.my, s = Math.sin(this.g), k = Math.cos(this.g); p.x = acerca(p.x, c.x - s * 0.34, 7, dt); p.z = acerca(p.z, c.z - k * 0.34, 7, dt); const vy = E.mantiene('usar') || my < -0.1 || my > 0.1 ? (my > 0.1 ? 0 : -1.45) : 0; if (!c.oy) c.oy = p.y; const f = this.fase; p.y = limita(p.y + (p.y > c.y1 ? -1.9 * dt : vy * dt), c.y0, 99); this.fase += Math.abs(vy) * dt / 0.36; if (Math.floor(f) !== Math.floor(this.fase)) this.J.son.toca('cuerda', { vol: 0.35 }); this.ladeo = Math.sin(this.fase * Math.PI) * 0.03; this.ojo = acerca(this.ojo, OJO, 8, dt); if (p.y <= c.y0 + 0.02) { this.modo = 'pie'; this.suelo = true; this.caida = p.y; this.v.x = this.v.z = 0; this.pisa(0.3); c.fin?.(); } this.visible(dt, 0.5); }
  // ---------------------------------------------------------------- remate silencioso
  remata(gu, tipo) { const p = this.p; this.modo = 'remate'; this.at = null; this.tirando = false; this.tension = 0; this.bloquea = false; this.esq = null; this.tInv = 2; const d = Math.hypot(gu.p.x - p.x, gu.p.z - p.z) || 1, nx = (gu.p.x - p.x) / d, nz = (gu.p.z - p.z) / d; this.re = { gu, tipo, t: 0, x0: p.x, y0: p.y, z0: p.z, g: Math.atan2(nx, nz), nx, nz, hecho: false, dur: tipo === 'aereo' ? 1.05 : tipo === 'frontal' ? 0.85 : 1.15 }; gu.preso(tipo, this.re.g); this.J.son.toca('silbido', { vol: 0.25, tono: 0.7 }); }
  pasoRemate(dt) {
    const r = this.re, gu = r.gu, p = this.p; r.t += dt; const aer = r.tipo === 'aereo', caer = aer ? 0.38 : 0.16, u = limita(r.t / caer), dist = r.tipo === 'frontal' ? gu.hueco?.(r.nx, r.nz) ?? 0.80 : aer ? 0.35 : 0.80; p.x = mezcla(r.x0, gu.p.x - r.nx * dist, suave(0, 1, u)); p.z = mezcla(r.z0, gu.p.z - r.nz * dist, suave(0, 1, u)); p.y = aer ? mezcla(r.y0, gu.p.y, u * u) + Math.sin(u * Math.PI) * 0.35 : mezcla(r.y0, gu.p.y, u);
    this.g = acercaAng(this.g, r.g, 14, dt); const nu = gu.cabeza(), aNu = limita(Math.atan2(nu.y - 0.08 - this.ojos(), Math.max(0.4, Math.hypot(nu.x - p.x, nu.z - p.z))), -0.85, 0.05); this.cab = acerca(this.cab, aer ? -1.05 : r.t < 0.16 ? this.cab : r.tipo === 'frontal' ? aNu : r.t > 0.72 ? Math.min(aNu, -0.62) : aNu, 9, dt); this.ojo = acerca(this.ojo, aer && u >= 1 ? 0.95 : r.tipo !== 'frontal' && r.t > 0.6 ? 1.18 : r.tipo === 'frontal' ? 1.55 : 1.72, 8, dt); this.ladeo = acerca(this.ladeo, 0.05, 6, dt);
    const tg = aer ? caer : r.tipo === 'frontal' ? 0.30 : 0.40; if (!r.hecho && r.t > tg) { r.hecho = true; const J = this.J; J.son.toca('carne', { vol: 0.75 }); J.son.toca('estertor', { vol: aer ? 0.3 : 0.45 }); if (aer) { J.son.toca('cuerpo', { vol: 0.6 }); this.tiembla(0.10); J.ruido(p.x, p.y, p.z, 5); } else J.ruido(p.x, p.y, p.z, 2.6); const h = gu.cabeza(); J.fx.sangre(h.x, h.y - 0.22, h.z, r.nx, 0.3, r.nz, 16); gu.rematado(r.tipo); }
    if (r.t > r.dur) { this.modo = 'pie'; this.suelo = true; this.caida = p.y; this.v.x = this.v.y = this.v.z = 0; if (r.tipo !== 'frontal') this.agachado = true; this.tInv = 0.2; }
  }
  // ---------------------------------------------------------------- armas
  // Dos armas principales, espada y arco, que se alternan con un solo botón. Si el cambio pilla a mitad de un golpe
  // queda en cola y sale en cuanto el golpe termina. El puñal va al cinto y sale solo, con el mismo botón de atacar, para
  // rematar (por la espalda, desde arriba o ante un vencido) y para cortar sogas. Nunca se pelea con él.
  // La lanza se coge de la arena, se arroja o se planta; si se cambia de arma, queda a los pies y se puede recoger
  // Con «par» se llevan dos a la vez: una en cada mano, y al arrojar la primera la otra pasa sola a la derecha
  coge() { if (this.par) { const { J } = this, F = J.flechas; if (this.arma === 'lanza') this.otra = 1; else { this.antes = this.vuelve ? 'arco' : this.arma; this.cambia('lanza'); this.otra = 0; const f = F.lanzaEn(this.p, 2.6); if (f) { F.recoge(f); this.otra = 1; } } J.son.toca('crujido', { vol: 0.25, tono: 1.6 }); J.son.toca('choque', { vol: this.otra ? 0.10 : 0, tono: 1.5 }); J.hud.hecho('lanza9'); J.hud.pista('dos9'); return; }
    if (this.arma !== 'lanza') this.antes = this.vuelve ? 'arco' : this.arma; this.cambia('lanza'); const { J } = this; J.son.toca('crujido', { vol: 0.25, tono: 1.6 }); J.son.toca('cuerda', { vol: 0.3, tono: 0.8 }); J.hud.visto('lanza'); if ((J.carros.length || J.canto !== 6) && !J.guion.guerra?.cua) J.hud.pista('lanza2'); }
  gastaLanza() { if (this.otra) { this.otra = 0; this.tPasa = 0.40; this.alza = 0; this.J.son.toca('cuerda', { vol: 0.22, tono: 0.8 }); return; } this.cambia(this.antes === 'arco' ? 'arco' : 'espada', true); }
  conLanza(dt, E) {
    const { J } = this; if (this.tPasa > 0.12) { if (this.tPide > 0) this.tPide = 0.2; return; } if (this.bloquea && this.suelo) { if (!this.planta) { J.son.toca('cuerpo', { vol: 0.35, tono: 1.5 }); J.fx.polvo(this.p.x, this.p.y, this.p.z, 4, 0.5); } this.planta = true; this.tPla += dt; this.alza = 0; return; }
    if (this.alza > 0) { this.tAlza += dt; this.alza = Math.min(1, this.alza + dt / 0.42); if (!E.mantiene('atacar')) { const t = this.tAlza; this.alza = 0; this.ataca(t > 0.20 ? 'lanzazo' : 'pica'); } return; }
    if ((this.tPide > 0 || E.mantiene('atacar')) && this.res > 4 && !this.esq) { this.tPide = 0; this.alza = 1e-3; this.tAlza = 0; }
  }
  arroja() {
    const { J } = this, p = this.p, vel = 27, o = { x: p.x, y: this.ojos() + 0.02, z: p.z }; let s = Math.sin(this.g) * Math.cos(this.cab), y = Math.sin(this.cab) + 0.012, k = Math.cos(this.g) * Math.cos(this.cab); const m = J.adelanto(o, vel, 9.8, [s, y, k], { tactil: 0.17, mando: 0.13 }[J.ent.modo] || 0.085); if (m) [s, y, k] = m.d;
    J.flechas.dispara('lanza', p.x + s * 0.9 - k * 0.16, o.y + y * 0.9, p.z + k * 0.9 + s * 0.16, s, y, k, vel, 118, null); J.son.toca('silbido', { vol: 0.7, tono: 0.7 }); J.son.toca('grunido', { vol: 0.35, tono: 0.9 }); this.tiembla(0.03); J.cuenta.lanzas = (J.cuenta.lanzas || 0) + 1;
  }
  // Qué lleva en la mano: la espada y el hacha ocupan el mismo sitio y el mismo botón
  get enMano() { return this.vuelve || this.arma === 'arco' ? 'arco' : this.arma === 'espada' && this.hacha ? 'hacha' : this.arma; }
  get conHacha() { return !!this.J.hachaMia; }
  empuna(n) {
    if (n === 'arco') return this.cambia('arco'); const h = n === 'hacha', muda = this.hacha !== h; this.hacha = this.prefH = h; if (muda) this.sigC = null; if (this.arma !== 'espada') return this.cambia('espada'); this.cola = null; this.vuelve = false; if (!muda) return;
    this.at = null; this.carga = 0; this.bloquea = false; this.tCambio = h ? 0.24 : 0.17; this.J.son.toca('silbido', { vol: 0.2, tono: h ? 0.95 : 1.25 }); this.J.son.toca('choque', { vol: 0.05, tono: h ? 1.1 : 1.7 });
  }
  // Donde hace falta el hacha, sale sola: nadie tala con una espada
  pideHacha() { if (this.hacha || !this.conHacha) return; this.cola = 'hacha'; this.J.hud.aviso('Esto pide el hacha', 1.6); }
  cambia(a, gastada = false) { this.cola = null; this.vuelve = false; if (this.arma === a) return; if (this.arma === 'lanza' && !gastada) { this.J.flechas.deja(this.p, this.g); if (this.otra) this.J.flechas.deja({ x: this.p.x + 0.25 * Math.cos(this.g), y: this.p.y, z: this.p.z - 0.25 * Math.sin(this.g) }, this.g + 0.25); } this.otra = 0; this.tPasa = 0; this.planta = false; this.alza = 0; this.arma = a; this.at = null; this.carga = 0; this.tirando = false; this.tension = 0; this.bloquea = false; this.tCambio = 0.17; this.J.son.toca(a === 'arco' ? 'cuerda' : 'silbido', { vol: 0.2, tono: a === 'espada' ? 1.25 : 1.5 }); if (a === 'espada') this.J.son.toca('choque', { vol: 0.05, tono: 1.7 }); }
  // Con el arco en la mano, el escudo lo baja y cubre; al soltarlo, el arco vuelve a las manos
  cubre(E) {
    if (this.arma === 'arco' && E.mantiene('apuntar') && !this.at && !this.esq && this.res > 0) { this.anula = E.mantiene('tiro'); this.cambia('espada'); this.vuelve = true; this.tCambio = 0.04; }
    else if (this.vuelve && !E.mantiene('apuntar') && !this.at && !this.esq) { this.cambia('arco'); this.tPide = 0; }
  }
  armas(dt, E) {
    const { J } = this; if (this.hacha && !this.conHacha) this.hacha = false; let q = E.pulsa('arma1') ? 'espada' : E.pulsa('arma2') ? 'arco' : E.pulsa('arma3') && this.conHacha ? 'hacha' : J.armero.toma(); const gira = J.rueda && this.tRueda <= 0; if (J.rueda) this.tRueda = 0.14; if (gira || (!this.conHacha && E.pulsa('cambiar'))) q = J.armero.sigue(this.vuelve ? 'arco' : this.cola || this.enMano, gira && this.conHacha ? Math.sign(J.rueda) : 1); if (this.vuelve && q) { this.vuelve = q === 'arco'; if (q === 'arco' || !this.conHacha) q = null; } if (E.pulsa('tiro')) { this.anula = false; if (this.arma !== 'arco' || this.vuelve) { if (this.flechas > 0) { q = 'arco'; this.vuelve = false; } else J.hud.aviso('No quedan flechas'); } } if (q) this.cola = q; if (E.pulsa('atacar')) this.tPide = 0.25;
    if (this.cola && this.tCura <= 0 && !(this.at && this.at.t < this.at.d.golpe + 0.03)) this.empuna(this.cola);
    if (J.batalla) { if (E.pulsa('silbar')) J.ordenes.pulsa(); } else if (E.pulsa('silbar') && this.silb <= 0) { this.silb = 2.2; J.son.toca('llamada', { vol: 0.5 }); J.ruido(this.p.x, this.p.y, this.p.z, 15, 'silbido'); }
    // vino
    if (this.tCura > 0) { this.tCura -= dt; if (this.tCura <= 0.45 && !this.curado) { this.curado = true; this.vida = Math.min(100, this.vida + J.don.elixir); J.bebio = J.t; J.son.toca('aliento', { vol: 0.4 }); } return; }
    if (E.pulsa('curar') && this.vino > 0 && (this.vida < 99 || J.olvido > 0.12) && !this.at && !this.esq) { this.vino--; this.tCura = 1.35; this.curado = false; this.tirando = false; this.tension = 0; this.bloquea = false; J.son.toca('trago', { vol: 0.6, en: 0.35 }); return; }
    // el puñal: ante un vencido, por la espalda o desde arriba, el botón de atacar remata, se lleve el arma que se lleve
    if (this.tPide > 0 && J.accionRemate && !this.esq && !(this.at && this.at.t < this.at.d.golpe + 0.05)) { const q = J.accionRemate; this.tPide = 0; this.carga = 0; this.aguante = 0; if (this.arma === 'lanza') { this.cambia('espada'); this.tCambio = 0; } q.haz(); return; }
    if (this.arma === 'arco' && E.modo === 'tactil' && this.tPide > 0 && !this.at && !this.esq) { this.cambia('espada'); this.tPide = 0.3; } // en la pantalla cada arma tiene su botón: tocar la espada la saca y golpea
    this.cubre(E);
    // bloqueo
    const M7 = J.manca; if (M7 && M7[1] > 0 && (E.pulsa('atacar') || this.carga > 0)) { this.tPide = this.carga = 0; J.hud.aviso('Esa mano no agarra', 1); } const b = this.arma !== 'arco' && !(M7 && M7[0] > 0) && E.mantiene('apuntar') && !this.at && !this.esq && this.res > 0 && this.tCambio <= 0.05; if (b && !this.bloquea) this.tBloq = 0; this.bloquea = b; this.tBloq += dt; if (!b || this.arma !== 'lanza') { this.planta = false; this.tPla = 0; }
    this.tCub = b ? 0.3 : (this.tCub || 0) - dt; if ((this.escudo || this.hacha) && this.arma === 'espada' && this.tCub > 0 && !this.at && !this.esq && this.tPide > 0 && (this.tBloq > 0.06 || !b) && this.res > 6) { this.tPide = 0; this.carga = 0; this.ataca('escudazo'); return; }
    if (this.at) { const a = this.at; a.t += dt; if (!a.hecho && a.t >= a.d.golpe) { a.hecho = true; a.d.tiro ? this.arroja() : this.golpea(a.d); } if (this.arma === 'espada') { if (a.t > 0.03 && E.pulsa('atacar')) a.otra = true; if (a.otra && a.t >= a.d.enlaza && this.res > 4) { this.ataca(a.d.sig); return; } } if (this.arma === 'arco') { if (a.t > 0.03 && E.pulsa('atacar')) a.otra = true; if (a.otra && a.t >= a.d.enlaza && this.deCerca()) return; } if (a.t >= a.d.dur) { this.at = null; this.tPide = 0; if (a.d.tiro) this.gastaLanza(); else if (a.n === 'tajo' || a.n === 'reves' || a.n === 'hTajo' || a.n === 'hReves') { this.sigC = a.d.sig; this.tCad = 0.38; } } return; }
    if (this.tCambio > 0.05) return; if (M7 && this.arma === 'arco' && (M7[0] > 0 || M7[1] > 0)) { this.tirando = false; this.tension = 0; return; } if (this.arma === 'arco') return this.arco(dt, E); if (this.arma === 'lanza') return this.conLanza(dt, E);
    // espada: pulsar = tajo; mantener = golpe cargado
    if (this.esq) return;
    if (this.tPide > 0 && !this.carga && this.res > 4) { this.tPide = 0; this.carga = 1e-3; }
    if (this.carga > 0) { const dc = dt * (this.carga > 0.3 ? J.don.furia : 1); this.carga += dc; if (!E.mantiene('atacar')) { const c = this.carga; this.carga = 0; if (c > 0.3) this.J.hud.pista('brutal'); this.ataca(c >= LLENO ? 'brutal' : c > 0.30 ? 'mazazo' : this.tCad > -c && this.sigC ? this.sigC : 'tajo'); } else { if (this.carga > 0.3 && this.carga - dt <= 0.3) J.son.toca('energia', { vol: 0.5 }); this.lleno = this.carga >= LLENO; if (this.lleno) { if (this.carga - dc < LLENO) { J.son.toca('choque', { vol: 0.35, tono: 1.7 }); this.tiembla(0.03); J.fx.chispas(this.p.x + Math.sin(this.g) * 0.4, this.ojos() + 0.32, this.p.z + Math.cos(this.g) * 0.4, 0, 0.5, 0, 12); } this.temblor = Math.max(this.temblor, 0.007); this.res = Math.max(0, this.res - 7 * dt); this.tRes = 0.5; if (this.carga > 4 || this.res <= 8) { this.carga = 0; this.ataca('brutal'); } } } }
  }
  ataca(n) { if (this.hacha && this.arma === 'espada') n = DE_ESPADA[n] || n; const d = ATAQUES[n], { J } = this; this.sigC = null; this.gasta(d.res); this.bloquea = false; const o = J.objetivo(this, d.pesado ? 3.6 : 3.2, 0.75); this.at = { n, d, t: 0, hecho: false, otra: false, cerca: o ? o.d : 0 }; if (o) { const f = J.ent.modo === 'tactil' ? 1 : J.ent.modo === 'mando' ? 0.7 : 0.35; this.g += limita(difAng(this.g, o.ang) * f, -0.6, 0.6); } J.son.toca('silbido', { vol: d.pesado ? 0.6 : 0.4, tono: d.parte ? 0.62 : d.pesado ? 0.75 : d.arcazo ? 0.9 : d.rodea ? 1.22 : d.punta ? 0.85 : 1, en: Math.max(0, d.golpe - 0.13) }); if (d.punta) J.son.toca('grunido', { vol: 0.3, tono: 1.02, en: 0.12 }); if (d.brutal) { J.son.toca('grunido', { vol: 0.6, tono: 0.8 }); J.son.toca('silbido', { vol: 0.6, tono: 0.55, en: 0.06 }); J.hud.visto('brutal'); } else if (d.pesado || d.escudazo || d.arcazo) J.son.toca('grunido', { vol: 0.22, tono: 0.85 }); }
  golpea(d) {
    const { J } = this, p = this.p; let me = false, n = !d.escudazo && !d.arcazo && (d.parte && J.guion.guerra.astilla?.(d) || J.guion.guerra.espadazo?.(this.at?.n, d)) ? 1 : 0; for (const gu of J.guardias) { if (gu.estado === 'muerto' || Math.abs(gu.p.y - p.y) > 1.6) continue; const gp = gu.blanco ? gu.blanco(p) : gu.p, dx = gp.x - p.x, dz = gp.z - p.z, q = Math.hypot(dx, dz); if (q > d.alcance + 0.3) continue; if (Math.abs(difAng(this.g, Math.atan2(dx, dz))) > (q < 1 ? 1.4 : d.arco)) continue; if (!J.col.libre(p.x, p.y + 1.2, p.z, gp.x, gu.p.y + 1.2, gp.z)) continue; gu.recibe(d.dano * J.don.brazo * (d.parte && J.canto !== 10 ? 0.8 : 1) * (gu.estado === 'combate' ? 1 : 2.2), p.x, p.z, { pesado: d.pesado, escudazo: d.escudazo, arcazo: d.arcazo, rodea: d.rodea, punta: d.punta, lado: d.lado, brutal: d.brutal, parte: d.parte }); me ||= !!gu.metal; if (d.brutal && gu.vivo) J.gloria(15); if (d.escudazo) J.cuenta.escudazos = (J.cuenta.escudazos || 0) + 1; if (d.escudazo) J.son.toca('escudo', { vol: 1, tono: 0.8 }); n++; } if (d.arcazo && n) { J.son.toca('crujido', { vol: 0.5, tono: 1.5 }); J.son.toca('cuerda', { vol: 0.4, tono: 0.7 }); J.cuenta.arcazos = (J.cuenta.arcazos || 0) + 1; J.hud.visto('arcazo'); } if (!d.escudazo && !d.arcazo) for (const c of J.carros) { const i = c.caballoEn(p.x, p.z, this.g, d.alcance); if (i >= 0) { c.hiereCaballo(i, d.dano, p.x, p.z); n++; } }
    if (d.brutal) this.retumba(n, n ? me : null); if (n) { J.frena(d.brutal ? 0.22 : d.pesado ? 0.12 : d.punta ? 0.13 : d.escudazo || d.arcazo ? 0.09 : 0.07); this.tiembla(d.brutal ? 0.15 : d.pesado || d.punta ? 0.055 : d.escudazo || d.arcazo ? 0.05 : 0.03); if (J.batalla) J.tropa.anima(0.012); } else { const s = Math.sin(this.g) * Math.cos(this.cab), k = Math.cos(this.g) * Math.cos(this.cab), y = Math.sin(this.cab), L = d.alcance - 0.5; let t = J.col.rayo(p.x, this.ojos(), p.z, s, y, k, L); if (t === Infinity) { t = J.col.rayo(p.x, this.ojos(), p.z, s, y, k, L, { vista: false }); if (t !== Infinity && !J.col.golpe.mat && !J.col.golpe.son && !J.col.golpe.caldero) t = Infinity; } /* mesas, vallas y troncos bajos no tapan la vista, pero la espada da en ellos; los límites del mapa, no */ if (t !== Infinity) { if (d.arcazo) J.son.toca('crujido', { vol: 0.4, tono: 1.4 }); else this.daEn(J.col.golpe, p.x + s * t, this.ojos() + y * t, p.z + k * t, s, k); this.tiembla(0.03); J.ruido(p.x, p.y, p.z, 9); } }
  }
  // El filo da en algo que no es un enemigo: suena y salta según de qué sea
  daEn(b, x, y, z, s, k) {
    const { J } = this, m = b.caldero ? 'bronce' : b.son || b.mat || 'piedra', q = m === 'madera' || m === 'palmera' ? 0 : m === 'paja' || m === 'tela' || m === 'tierra' || m === 'musgo' ? 1 : 2; if (q === 2) { J.son.toca('choque', { vol: m === 'bronce' ? 0.5 : 0.3 }); J.fx.chispas(x, y, z, -s, 0.4, -k, 9); return; }
    J.son.toca(q ? 'blando' : 'hachazo', { vol: q ? 0.6 : 0.8 }); const c = q ? [0.66, 0.54, 0.26] : [0.62, 0.48, 0.28]; for (let i = 0; i < 9; i++) J.fx.una(x, y, z, -s * 1.4 + (Math.random() - 0.5) * 2.4, 0.8 + Math.random() * 1.4, -k * 1.4 + (Math.random() - 0.5) * 2.4, 0.6, 0.010 + Math.random() * 0.016, ...c, 0.95, 9);
  }
  // El golpe brutal sacude el suelo: descompone a los que estén cerca y cuenta más
  // me: ha dado en metal; null: no ha dado en nadie y suena el suelo
  retumba(n, me = null) {
    const { J } = this, p = this.p, x = p.x + Math.sin(this.g) * 1.5, z = p.z + Math.cos(this.g) * 1.5; const su = me === null ? this.piso() : '', du = me || su === 'piedra'; J.son.toca(du ? 'brutal' : 'brutal_sordo', { vol: 1 }); if (du) J.son.toca('choque', { vol: 0.5, tono: 0.6 }); else if (su) J.son.toca(su === 'madera' ? 'hachazo' : 'blando', { vol: 0.9, tono: 0.75 }); J.fx.polvo(x, p.y, z, 16, 1.6); if (du) J.fx.chispas(x, p.y + 0.2, z, 0, 0.9, 0, n ? 22 : 12); this.tiembla(0.09); J.ruido(p.x, p.y, p.z, 14); for (const g of J.guardias) if (g.vivo && !g.montado && !g.k.jefe && g.estado === 'combate' && Math.hypot(g.p.x - x, g.p.z - z) < 2.6 && Math.abs(g.p.y - p.y) < 1.5 && !g.ani?.enCurso) g.ani?.haz?.('herido'); if (n) { J.cuenta.brutales = (J.cuenta.brutales || 0) + 1; if (J.batalla) J.tropa.anima(0.06); }
  }
  arco(dt, E) {
    const { J } = this, tac = E.modo === 'tactil'; if (this.anula && !E.mantiene('tiro')) this.anula = false; const t = !this.anula && (E.mantiene('tiro') || (!tac && E.mantiene('atacar'))); if (this.flechas <= 0) { if (E.pulsa('atacar') || E.pulsa('tiro')) this.deCerca() || J.hud.aviso('No quedan flechas'); this.tirando = false; this.tension = 0; return; } this.tSuelta = (this.tSuelta || 0) - dt; if (this.tSuelta > 0) return;
    if (t && !this.tirando) { this.tirando = true; this.tension = 0; J.son.toca('arco_tensa', { vol: 0.5 }); }
    if (this.tirando) { if (t) { this.tension = Math.min(1, this.tension + dt / 0.62); if (this.tension >= 1) { this.aguante = (this.aguante || 0) + dt; this.res = Math.max(0, this.res - 3.5 * dt); this.tRes = 0.5; } } const suelta = E.deja('tiro') || (!tac && E.deja('atacar')); if (suelta) { if (this.tension > 0.25) this.dispara(); else { this.tirando = false; this.tension = 0; this.deCerca(); } } else if (!t) { this.tirando = false; this.tension = 0; this.aguante = 0; } }
  }
  // En la pantalla no hay botón de esquivar: cuando viene un golpe que hunde el escudo, el de saltar se enciende y esquiva
  riesgo(dt, manda) {
    this.tRie = Math.max(0, (this.tRie || 0) - dt); const { J } = this; if (!manda || J.lastre || J.ent.modo !== 'tactil' || !this.suelo || this.res <= 8 || this.esq) { if (this.esq || !manda) this.tRie = 0; return; } if (this.peligra()) this.tRie = 0.12;
  }
  peligra() {
    if (this.J.guion.guerra?.et?.peligra?.(this)) return true; /* cada misión sabe lo suyo: un rayo, una dentellada */ const { J } = this, p = this.p, viene = (g, gi, l) => { const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz); return d < l && Math.abs(g.y - p.y) < 2.5 && Math.abs(difAng(gi, Math.atan2(dx, dz))) < 0.6; };
    for (const g of J.guardias) {
      if (!g.vivo || g.estado !== 'combate' || (g.bl && g.bl !== this)) continue; if (g.modo === 'embiste') { if (viene(g.p, g.g, 7.5)) return true; continue; }
      const A = g.ani, D = A?.enCurso && ACCIONES[A.enCurso]; if (!D?.golpe || (!D.romper && !CICLOPE[A.enCurso])) continue; const f = D.golpe - A.t; if (f > 0 && f < 0.6 && Math.hypot(g.p.x - p.x, g.p.z - p.z) < (CICLOPE[A.enCurso] ? 7 : (D.alcance || 2.5) + 2)) return true;
    }
    for (const c of J.carros) if (c.estado === 'carga' && viene(c.p, c.carro.g, 11)) return true;
    for (const q of J.M.penas || []) if (q.e === 1 && q.b && q.T - q.t < 0.8 && Math.hypot(q.b.x - p.x, q.b.z - p.z) < 3.4) return true; return false;
  }
  // Un toque con el arco y el enemigo encima: lo aparta de un golpe con el propio arco, y queda sitio para tensar
  deCerca() { const o = this.J.objetivo(this, 2.1, 0.8); if (!o || this.res < 4) return false; this.tirando = false; this.tension = 0; this.ataca('arcazo'); return true; }
  dispara() {
    const { J } = this, f = this.tension, tem = 0.004 + (1 - f) * 0.03 + Math.min(0.02, Math.max(0, (this.aguante || 0) - 6) * 0.008); let g = this.g + (Math.random() - 0.5) * tem, c = this.cab + (Math.random() - 0.5) * tem + 0.004; const s = Math.sin(g) * Math.cos(c), k = Math.cos(g) * Math.cos(c), y = Math.sin(c), p = this.p;
    J.flechas.dispara('flecha', p.x + s * 0.5, this.ojos() - 0.05 + y * 0.5, p.z + k * 0.5, s, y, k, mezcla(20, 52, f), mezcla(18, 48, f), null); this.flechas--; this.tirando = false; this.tension = 0; this.aguante = 0; this.tSuelta = 0.38; J.son.toca('arco_suelta', { vol: 0.6 }); J.son.toca('silbido', { vol: 0.3, tono: 1.6 }); this.tiembla(0.02); J.ruido(p.x, p.y, p.z, 4); J.cuenta.flechas++;
  }
  // ---------------------------------------------------------------- daño
  // Devuelve 'esquiva' | 'parada' | 'bloqueo' | 'golpe'
  hiere(d, de, tipo, quien) {
    const { J } = this; if (this.modo === 'muerto' || J.bloqueo) return 'esquiva'; if (this.arma === 'arco' && de && tipo !== 'caida' && tipo !== 'fuego') J.hud.pista(J.hud.vistas.has('cubre') && J.hud.tPis <= 0 && tipo !== 'proyectil' ? 'arcazo' : 'cubre'); if (tipo !== 'caida' && (this.tInv > 0 || this.modo === 'remate')) return 'esquiva'; const p = this.p;
    if (de && this.bloquea && tipo !== 'caida' && tipo !== 'fuego') { const a = Math.atan2(de.x - p.x, de.z - p.z); const S = this.escudo; if (Math.abs(difAng(this.g, a)) < (S ? 1.35 : 1.15)) { if (S) { this.tEsc = 0.22; J.son.toca('escudo', { vol: tipo === 'proyectil' ? 0.7 : 0.95, tono: tipo === 'proyectil' ? 1.25 : 0.95 }); } if (J.batalla) J.tropa.anima(0.015); const fx = p.x + Math.sin(this.g) * 0.6, fz = p.z + Math.cos(this.g) * 0.6; const bi = !!quien?.k?.animal; /* una bestia contra el escudo no suena a espada */ if (!bi) J.fx.chispas(fx, this.ojos() - 0.1, fz, 0, 0.5, 0, this.tBloq < 0.24 ? 26 : 12); if (this.tBloq < 0.24 && tipo !== 'proyectil') { if (bi) J.son.toca('pellejo', { vol: 0.8, tono: 0.9 }); else J.son.toca('choque', { vol: 0.95, tono: 1.25 }); J.son.toca('escudo', { vol: 0.4 }); J.frena(0.12); this.tiembla(0.05); this.res = Math.min(100, this.res + 18); J.cuenta.paradas++; J.gloria(5); if (J.batalla) J.tropa.anima(0.04); return 'parada'; } this.gasta(d * (tipo === 'romper' ? 1.7 : S ? (tipo === 'proyectil' ? 0.35 : 0.62) : 0.95)); J.son.toca(bi ? 'pellejo' : 'choque', { vol: 0.8 }); this.tiembla(0.06); if (this.res > 0) { if (tipo === 'romper') { this.vida -= d * (S ? 0.1 : 0.25); this.dano = 0.4; } return this.fin('bloqueo'); } d *= 0.6; J.son.toca('escudo', { vol: 0.9, tono: 0.8 }); J.hud.aviso('Guardia rota'); } }
    d *= J.don.piel; this.vida -= d; if (J.batalla && this.vida > 0 && this.vida < 36 && this.vida + d >= 36) J.tropa.dice('rey', null, 0.3); J.cuenta.dano += d; this.dano = Math.min(1, 0.45 + d / 60); this.tHerido = 0.35; this.tCura = this.curado ? this.tCura : 0; this.tension = 0; this.tirando = false; if (!this.at?.d.pesado) this.at = null; this.carga = this.alza = 0; this.tInv = 0.35; this.tiembla(0.09); this.empujon = -0.08; if (de) { J.hud.golpeDe(Math.atan2(de.x - p.x, de.z - p.z)); const a = Math.atan2(p.x - de.x, p.z - de.z); this.v.x += Math.sin(a) * 2.6; this.v.z += Math.cos(a) * 2.6; } J.son.toca('carne', { vol: 0.7 }); J.son.toca('grunido', { vol: 0.45, tono: 0.95 }); return this.fin('golpe');
  }
  fin(r) { if (this.vida <= 0) { this.vida = 0; this.modo = 'muerto'; this.at = null; this.J.alMorir(); } return r; }
}
