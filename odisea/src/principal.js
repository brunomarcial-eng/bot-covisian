// Arranque y bucle del juego: une mundo, jugador, guardia, guion, imagen y sonido.
import * as THREE from '../vendor/three.min.js';
import { creaMundo } from './mundo/mundo.js';
import { Imagen, CALIDADES } from './graficos/imagen.js';
import { uMundo } from './graficos/materiales.js';
import { cargaPiezas, uGlobal } from './personajes/modelo.js';
import { Entrada } from './nucleo/entrada.js';
import { Sonido } from './nucleo/sonido.js';
import { limita, mezcla, acerca, difAng, suave, ruido1 } from './nucleo/mates.js';
import { Nav } from './juego/nav.js';
import { Jugador } from './juego/jugador.js';
import { Brazos } from './juego/brazos.js';
import { Proyectiles } from './juego/flechas.js';
import { Efectos } from './juego/efectos.js';
import { Interfaz } from './juego/interfaz.js';
import { Cine } from './juego/cine.js';
import { Guion, prologo, NOMBRES } from './juego/guion.js';
import { Guardia } from './juego/guardia.js';
import { Haces } from './graficos/haces.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search);
const guarda = { lee(k, d) { try { return JSON.parse(localStorage.getItem('odisea.' + k)) ?? d; } catch { return d; } }, pon(k, v) { try { localStorage.setItem('odisea.' + k, JSON.stringify(v)); } catch { /* sin almacenamiento: se juega igual */ } } };
const op = { calidad: 'auto', sens: 1, volumen: 1, invertir: false, dificultad: 'guerra', ...guarda.lee('opciones', {}) };
const DIF = { relato: { vista: 0.68, ritmo: 0.86, dano: 0.55, punteria: 1.7 }, guerra: { vista: 1, ritmo: 1, dano: 1, punteria: 1 } };
const tactil0 = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window && !matchMedia('(pointer:fine)').matches;
function calidadAuto() { const n = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4; if (tactil0) return /iPhone|iPad|Macintosh/.test(navigator.userAgent) || (n >= 8 && m >= 6) ? 'media' : 'baja'; return n >= 8 && m >= 8 ? 'alta' : n >= 4 ? 'media' : 'baja'; }

class Juego {
  constructor(lienzo) {
    this.lienzo = lienzo; this.calN = Q.get('cal') || (op.calidad === 'auto' ? calidadAuto() : op.calidad); this.cal = { ...CALIDADES[this.calN] }; this.dif = DIF[op.dificultad] || DIF.guerra;
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('prueba') }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.info.autoReset = false;
    this.cam = new THREE.PerspectiveCamera(66, 1, 0.05, 1400); this.fov = 66; this.t = 0; this.guardias = []; this.cuerpos = []; this.figurantes = []; this.lucesDin = []; this._luz = {}; this.bloqueo = true; this.pausado = false; this.fundido = 0; this.noche = true; this.tFreno = 0; this.usoP = 0; this.tension = 0; this.exp = 1.5; this.puerta = 0; this.cupoRuta = 2; this.citas = []; this.turnos = []; this.escenaMenu = true; this.cuentaNueva();
  }
  cuentaNueva() { this.cuenta = { flechas: 0, paradas: 0, dano: 0, golpes: 0, esquivas: 0, sigilo: 0, aereos: 0, bajas: 0, alarmas: 0, muertes: 0, salto: false, t: 0 }; }
  async carga(avisa) {
    await cargaPiezas(); const M = this.M = await creaMundo(this.r, this.cal, (p, t) => avisa(p * 0.86, t)); M.uHorno = uMundo.uHorno; this.col = M.col; this.horno = M.horno; this.cielo = M.cielo; avisa(0.88, 'Despertando a la guardia'); await new Promise((r) => setTimeout(r));
    this.nav = new Nav(M.col); for (const h of M.hojas) h.col.activa = true; for (const c of M.vientre.cajas) c.activa = false; M.vientre.tapa.activa = false; this.nav.construye(); this.ent = new Entrada(this.lienzo); this.son = new Sonido(); this.hud = new Interfaz(this); this.jug = new Jugador(this); this.brazos = new Brazos(this); this.flechas = new Proyectiles(this, M.escena); this.fx = new Efectos(M.escena); this.haces = new Haces(M.caballo); this.im = new Imagen(this.r, this.cal); this.cine = new Cine(this); this.guion = new Guion(this);
    if (!Q.has('mudo')) await this.son.fabrica((p) => avisa(0.89 + 0.10 * p, 'Afinando la lira')); this.tamano(); this.menuEscena(); avisa(1, 'Listo');
  }
  tamano() { const w = innerWidth, h = innerHeight; this.im.tamano(w, h); this.hud.tamano(w, h); this.cam.aspect = w / h; this.fov = w < h ? 80 : 66; if (!this.cine.activa) this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); this.fx.u.uAlto.value = this.im.H; this.M.fuego.chispas.material.uniforms.uAlto.value = this.im.H; }
  menuEscena() { this.escenaMenu = true; this.bloqueo = true; this.guion.borra(); this.guion.luces(); this.noche = true; uMundo.uHorno.value = 1; this.cielo.pon('noche'); this.cielo.radioSombra(this.cal.radioSombra); this.M.caballo.position.set(0, 0, -61); this.M.caballo.rotation.set(0, 0, 0); this.brazos.sentado = 0; this.adentro = null; this.dentro = false; this.jug.nuevo(); this.jug.coloca(-9, 0, -44, Math.PI * 0.94); for (const o of [{ tipo: 'guardia', x: 1.9, z: -50.6, g: 0.55 }, { tipo: 'espada', x: 5.4, z: -48.4, g: -2.2 }]) { const g = new Guardia(this, o); g.estado = 'guion'; this.guardias.push(g); } this.son.estado('menu'); this.ambiente(); this.fundido = 0; }
  ambiente() { const s = this.son; s.bucle('viento', 0.26); s.bucle('grillos', 0.55); s.bucle('mar', 0.07); s.bucle('multitud', 0); s.bucle('ruedas', 0); s.bucle('puerta', 0); s.bucle('fuego', 0); }

  // ------------------------------------------------------------ partida
  // Quien habla en los subtítulos mueve la boca, si está en escena
  dicen(q, t) { const m = { Diomedes: 'diomedes', Epeo: 'epeo', 'Neoptólemo': 'neoptolemo', Troyano: 'aldeano' }[q], s = Math.min(3, 0.3 + t.length * 0.055); if (q === 'Capitán') { this.jefe?.ani.habla(s); return; } if (m) for (const f of this.figurantes) if (f.per.nombre === m) f.ani.habla(s); }
  empieza(fase) { this.escenaMenu = false; this.pausado = false; this.arma0 = null; if (fase <= 0) { this.cuentaNueva(); this.hud.vistas.clear(); this.guion.borra(); this.guion.luces(); this.guion.fase = -1; this.brazos.per.raiz.visible = true; this.cine.empieza(prologo(this), () => { this.punto(0); this.guion.prepara(0); this.hud.rotulo('El vientre del caballo', 'Canto primero', 3.6); this.entraJuego(); }); this.ent.enJuego = false; } else { this.guion.prepara(fase); this.bloqueo = false; this.hud.cine(false); this.hud.rotulo(NOMBRES[fase], fase === 1 ? 'Troya, medianoche' : 'La noche avanza', 3); this.entraJuego(); } }
  entraJuego() { this.ent.enJuego = true; this.ent.suelta(); this.fundido = 1; this.tEntra = 0; if (this.ent.modo !== 'tactil') this.ent.captura(); }
  punto(f) { this.fasePunto = f; if (f > 0) guarda.pon('punto', { f, c: this.cuenta }); if (f === -1) guarda.pon('punto', null); }
  alMorir() { this.cuenta.muertes++; if (this.fasePunto > 0) guarda.pon('punto', { f: this.fasePunto, c: this.cuenta }); this.son.estado('nada'); this.son.toca('alerta', { vol: 0.5, tono: 0.6 }); this.ent.libera(); this.luego(1.5, () => { if (!this.jug.vivo) { $('fin').hidden = false; void $('fin').offsetWidth; $('fin').classList.add('on'); $('reintenta').focus({ preventScroll: true }); } }); }
  reintenta() { $('fin').classList.remove('on'); setTimeout(() => { if (this.jug.vivo) $('fin').hidden = true; }, 400); this.arma0 = this.jug.arma; this.guion.prepara(Math.max(0, this.fasePunto || 0)); this.bloqueo = false; this.entraJuego(); }
  victoria() { this.ent.enJuego = false; this.ent.libera(); this.bloqueo = true; this.fundido = 1; muestraVictoria(this); }
  pausa(si) { if (this.pausado === si || this.escenaMenu) return; if (si && !this.jug.vivo) return; this.pausado = si; this.ent.enJuego = !si && !this.cine.activa; this.ent.suelta(); this.marcaJuego(); if (si) { this.ent.libera(); this.son.ctx?.suspend?.(); abre('pausa'); } else { this.son.ctx?.resume?.(); cierra(); if (!this.cine.activa) this.ent.captura(); } }

  marcaJuego() { const si = !this.escenaMenu && !this.pausado && !this.bloqueo && this.jug.vivo; if (si !== this._juega) { this._juega = si; document.body.classList.toggle('juega', si); } }
  // ------------------------------------------------------------ servicios para las demás piezas
  luego(s, f) { this.citas.push({ t: s, f }); } // como setTimeout, pero en tiempo de juego: respeta la pausa y se anula al reintentar
  ruido(x, y, z, r, tipo) { if (this.dentro) return; for (const g of this.guardias) g.oye(x, y, z, r, tipo); }
  frena(s) { this.tFreno = Math.max(this.tFreno, s); }
  objetivo(ju, alc, arco) { let m = null; for (const g of this.guardias) { if (g.estado === 'muerto' || g.estado === 'guion' || Math.abs(g.p.y - ju.p.y) > 1.6) continue; const dx = g.p.x - ju.p.x, dz = g.p.z - ju.p.z, d = Math.hypot(dx, dz), ang = Math.atan2(dx, dz); if (d > alc || Math.abs(difAng(ju.g, ang)) > arco) continue; if (!m || d < m.d) m = { g, d, ang }; } return m; }
  fichas(g) { return g.k.jefe || this.turnos.includes(g); }
  empujaGuardias(p, r) { for (const g of this.guardias) { if (g.estado === 'muerto' || g.estado === 'preso' || Math.abs(g.p.y - p.y) > 1.5) continue; const dx = p.x - g.p.x, dz = p.z - g.p.z, d = Math.hypot(dx, dz), q = r + 0.34; if (d < q && d > 1e-3) { p.x += dx / d * (q - d); p.z += dz / d * (q - d); } } }
  apaga(a) { if (!a.luz.on) return; this.horno.enciende(a.luz, false); this.son.toca('apagar', { x: a.x, y: a.y, z: a.z, vol: 0.9 }); this.ruido(a.x, a.y, a.z, 4.5); this.cuenta.fuegos = (this.cuenta.fuegos || 0) + 1; }
  alDescubrir() { this.cuenta.alarmas++; this.son.toca('alerta', { vol: 0.7 }); this.hud.aviso('Te han descubierto'); this.hud.pista('combate'); this.hud.pista('esquiva'); this.hud.pista('punal'); }
  alCuerpo() { this.son.toca('alerta', { vol: 0.4, tono: 0.8 }); this.hud.aviso('Han encontrado un cuerpo'); }
  alCaer(g, o) { this.cuenta.bajas++; if (o.sigilo) { this.cuenta.sigilo++; if (o.aereo) this.cuenta.aereos++; } this.guion.alCaer(g); }
  refuerzos(q) { const ju = this.jug, l = [[-14.4, -24], [14.4, -32], [0, -77], [-17.5, -77], [0.5, -39], [18, -9.2], [-14.5, -40]].map(([x, z]) => ({ x, z, d: Math.hypot(x - ju.p.x, z - ju.p.z) })).filter((c) => c.d > 16 && !this.col.libre(ju.p.x, ju.ojos(), ju.p.z, c.x, 1.5, c.z)).sort((a, b) => a.d - b.d); const c = l[0] || { x: 0, z: -77 }; this.hud.aviso('Acuden refuerzos'); for (const [i, t] of ['guardia', 'espada'].entries()) { const g = new Guardia(this, { tipo: t, x: c.x + i * 0.9, z: c.z }); this.guardias.push(g); g.alerta(false); } void q; }
  logro(k) { this.cuenta[k] = true; }
  lampara(si) { const l = this.M.fuego.lista; if (si && !this.lamp) { this.lamp = { x: -1.02, y: 4.93, z: -61.35, tam: 0.085, tipo: 'mano', halo: 1.1, luz: { on: true }, enc: 1 }; this.lampL = { x: -0.86, y: 5.08, z: -61.32, f: 1.7, on: true }; l.push(this.lamp); this.lucesDin.push(this.lampL); } else if (!si && this.lamp) { l.splice(l.indexOf(this.lamp), 1); const i = this.lucesDin.indexOf(this.lampL); if (i >= 0) this.lucesDin.splice(i, 1); this.lamp = null; } this.M.fuego.refresca(); }

  // ------------------------------------------------------------ interacción
  interactua(dt) {
    const E = this.ent, ju = this.jug, p = ju.p; this.accionRemate = null; this.usando = false; const suelta = () => { const u = this.uso; if (u) { u.suelta?.(); if (!u.guarda) u.t = 0; } this.uso = null; this.usoP = 0; };
    if (this.bloqueo || !ju.vivo) { if (this.uso) suelta(); this.accion = null; return; }
    if (this.uso) { const u = this.uso; if (!E.mantiene('usar') || ju.tHerido > 0.28 || (ju.modo !== 'pie' && ju.modo !== 'guion')) { suelta(); } else { if (!u.t) u.t = 0; u.t += dt; this.usoP = limita(u.t / u.mant); this.usando = true; this.accion = u; u.mientras?.(this.usoP, dt); if (u.t >= u.mant) { u.t = 0; this.uso = null; this.usoP = 0; u.haz(); } return; } }
    this.accion = null; if (ju.modo !== 'pie') { if (ju.modo === 'cuerda') this.accion = { texto: 'Bajar' }; else if (ju.modo === 'escala') this.accion = { texto: 'Soltarse' }; return; } let m = null, mp = -1; const s = Math.sin(ju.g), k = Math.cos(ju.g); const pon = (a, pr) => { if (pr > mp) { m = a; mp = pr; } };
    for (const g of this.guardias) { // remates
      if (['muerto', 'preso', 'guion'].includes(g.estado)) continue; const dx = g.p.x - p.x, dz = g.p.z - p.z, d = Math.hypot(dx, dz), dy = p.y - g.p.y, fr = Math.abs(difAng(ju.g, Math.atan2(dx, dz)));
      if (g.vendido > 0 && d < 2.4 && Math.abs(dy) < 1 && fr < 1.1) { pon(this.accionRemate = { texto: 'Rematar', haz: () => ju.remata(g, 'frontal') }, 100); continue; }
      if (dy > 1.3 && dy < 8 && d < 2.7 && (fr < 1.2 || d < 0.8) && this.col.libre(p.x, p.y + 1.2, p.z, g.p.x, g.p.y + 1.9, g.p.z)) { pon(this.accionRemate = { texto: 'Caer sobre él', haz: () => ju.remata(g, 'aereo') }, 90 - d); continue; }
      if (g.estado === 'combate' || d > 1.75 || Math.abs(dy) > 1 || fr > 1.05) continue; if (g.estado !== 'duerme' && Math.abs(difAng(g.g, Math.atan2(-dx, -dz))) < 1.6) continue; pon(this.accionRemate = { texto: 'Eliminar en silencio', haz: () => ju.remata(g, 'espalda') }, 95 - d);
    }
    for (const u of this.guion.usables) { if (!u.ok()) continue; const dx = u.x - p.x, dz = u.z - p.z, d = Math.hypot(dx, dz); if (d > u.r || Math.abs(u.y - p.y - 1) > 2.2) continue; if (d > 0.9 && Math.abs(difAng(ju.g, Math.atan2(dx, dz))) > 1.35) continue; const tr = u.traba?.(); pon(tr ? { texto: tr } : u, 60 - d); }
    if (ju.suelo) for (const e of this.M.T.escalas) { const S = Math.sin(e.giro), K = Math.cos(e.giro); if (Math.abs(p.y - e.y0) < 1.3 && Math.hypot(e.x - p.x, e.z - p.z) < 1.0) pon({ texto: 'Subir', haz: () => ju.subeEscala(e, false) }, 30); else if (Math.abs(p.y - e.y1) < 1 && Math.hypot(e.x - S * 1.1 - p.x, e.z - K * 1.1 - p.z) < 1.35) pon({ texto: 'Bajar', haz: () => ju.subeEscala(e, true) }, 30); }
    for (const a of this.M.T.antorchas) if (a.apagable && a.luz.on) { const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); if (d < 1.75 && Math.abs(a.y - p.y - 1.4) < 1.6 && (dx * s + dz * k) / (d || 1) > 0.35) pon({ texto: 'Apagar ' + (a.nombre || 'fuego'), mant: 0.45, ok: () => true, haz: () => this.apaga(a), a }, 20 - d); }
    if (m && this.accionV && m.a && this.accionV.a === m.a) m = this.accionV; this.accionV = m; this.accion = m; if (m?.haz && E.pulsa('usar')) { if (m.mant) { this.uso = m; m.empieza?.(); } else m.haz(); }
  }

  // ------------------------------------------------------------ un paso de simulación
  avanza(dtr) {
    const E = this.ent, ju = this.jug, M = this.M, giro = E.lee(dtr); this.rueda = giro.rueda; if (E.pulsa('sonido')) { this.son.calla(!this.son.silencio); this.hud.aviso(this.son.silencio ? 'Sonido apagado' : 'Sonido encendido'); } if (E.pulsa('pausa') && !this.escenaMenu && ju.vivo) { this.pausa(true); return; }
    this.tFreno -= dtr; const dt = dtr * (this.tFreno > 0 ? 0.06 : !ju.vivo ? 0.35 : 1); this.t += dt; this.dtr = dtr; uGlobal.uTiempo.value = this.t; uGlobal.uBorde.value = this.noche && !this.adentro ? 1 : 0; uGlobal.uRelleno.value = this.noche ? 2.5 : 1; this.cupoRuta = 2;
    if (this.citas.length) { const v = []; for (const c of this.citas) if ((c.t -= dtr) <= 0) v.push(c); if (v.length) { this.citas = this.citas.filter((c) => c.t > 0); for (const c of v) c.f(); } }
    if (!this.bloqueo) this.cuenta.t += dtr; this.fundido = this.cine.activa ? this.fundido : acerca(this.fundido, 0, 2.6, dtr); if (this.cine.activa) this.cine.paso(dtr);
    if (!this.escenaMenu && !this.cine.activa && this.guion.fase >= 0) this.guion.paso(dt);
    if (!this.cine.activa && !this.escenaMenu) { this.interactua(dt); ju.paso(dt, giro); }
    const comb = []; let det = 0, sos = false; for (const g of this.guardias) { if (g.estado === 'combate') { comb.push(g); g._d = Math.hypot(g.p.x - ju.p.x, g.p.z - ju.p.z); } else if (g.estado !== 'muerto' && g.estado !== 'guion') { det = Math.max(det, g.det); if (g.estado === 'investiga' || g.estado === 'busca' || g.estado === 'sospecha') sos = true; } } this.turnos = comb.filter((g) => !g.k.lejos && !g.k.jefe).sort((a, b) => a._d - b._d).slice(0, this.jefe && this.jefe.estado !== 'muerto' ? 1 : 2); this.tension = Math.max(det, comb.length ? 1 : 0);
    if (!this.cine.activa) for (const g of [...this.guardias]) g.paso(dt); else for (const g of this.guardias) if (g.estado === 'muerto') g.paso(dt); for (const f of [...this.figurantes]) f.paso(dt); this.flechas.paso(dt); this.fx.paso(dt); M.fuego.paso(dtr);
    if (!this.cine.activa) { if (this.escenaMenu) this.camaraMenu(); else this.camara(dtr); }
    if (this.brazos.sentado) this.pegaAlCaballo(); this.brazos.visible = !this.escenaMenu && ju.vivo && (!this.cine.activa || !!this.brazos.sentado) && !(this.cine.activa && !this.adentro); if (this.brazos.visible) { this.brazos.paso(dt); this.luzBrazos(dt); }
    // luces móviles más próximas
    const c = this.cam.position, L = this.lucesDin.filter((l) => l.on !== false && (this.noche || l.dia)).map((l) => [l, (l.x - c.x) ** 2 + (l.y - c.y) ** 2 + (l.z - c.z) ** 2]).sort((a, b) => a[1] - b[1]); for (let i = 0; i < 3; i++) { const l = L[i]?.[0], C = uMundo.uDinC.value[i]; if (l) { const f = l.f * (0.9 + 0.1 * Math.sin(this.t * 11 + i * 2) * Math.sin(this.t * 7.3)); uMundo.uDinP.value[i].set(l.x, l.y, l.z); l.c ? C.set(f * l.c[0], f * l.c[1], f * l.c[2]) : C.set(f, f * 0.5, f * 0.185); } else C.set(0, 0, 0); }
    // la flota cabecea
    if (M.flota.visible) for (const n of M.flota.children) { const f = n.userData.f; n.position.y = -7.7 + Math.sin(this.t * 0.7 + f) * 0.35; n.rotation.z = Math.sin(this.t * 0.55 + f) * 0.05; }
    this.sonidos(comb.length, sos || det > 0.36, dtr); if (!this.escenaMenu) this.hud.paso(dtr); this.marcaJuego();
  }
  luzBrazos(dt) { const b = this.brazos; if (!b.guardaLuz) b.guardaLuz = { per: b.per, p: b.p }; b.guardaLuz.p = this.adentro ? { x: this.cam.position.x, y: -50, z: 0 } : b.p; iluminaB(this, b.guardaLuz, dt); }
  pegaAlCaballo() { this.jug.balX = 0; this.jug.balY = 0; }
  camaraMenu() { const t = performance.now() / 1000, k = this.cam; k.position.set(-3.4 + Math.sin(t * 0.07) * 0.8, 1.15 + Math.sin(t * 0.09) * 0.15, -45.2 + Math.cos(t * 0.05) * 0.4); k.lookAt(this.cam.aspect > 1 ? -4.9 : 0.2, 5.0, -61); k.fov = this.cam.aspect > 1 ? 50 : 72; k.updateProjectionMatrix(); }
  camara(dt) {
    const ju = this.jug, k = this.cam, b = ju.bob, f = ju.fase * Math.PI, tr = ju.temblor, r = this.t * 31; k.position.set(ju.p.x - Math.cos(ju.g) * Math.sin(f) * 0.022 * b, ju.ojos() - Math.abs(Math.cos(f)) * 0.040 * b + ju.empujon * 0.7, ju.p.z + Math.sin(ju.g) * Math.sin(f) * 0.022 * b); k.rotation.set(ju.cab + (ruido1(r) - 0.5) * tr + ju.empujon * 0.15, ju.g + Math.PI + (ruido1(r + 50) - 0.5) * tr, ju.ladeo + Math.sin(f) * 0.0035 * b + (ruido1(r + 90) - 0.5) * tr * 0.6, 'YXZ'); const obj = this.fov + (ju.sprint ? 6 : 0) + (ju.esq ? 4 : 0) - ju.foco * 17; k.fov = acerca(k.fov, obj, 8, dt); k.updateProjectionMatrix();
  }
  sonidos(comb, tenso, dt) {
    const s = this.son, c = this.cam, e = c.matrixWorld.elements; s.oido(c.position.x, c.position.y, c.position.z, -e[8], -e[9], -e[10]); if (this.cine.activa || this.escenaMenu || !this.jug.vivo) return; this.tComb = comb ? 3.5 : (this.tComb || 0) - dt; s.estado(this.guion.fase === 0 ? 'nada' : this.tComb > 0 ? 'combate' : tenso ? 'tension' : 'sigilo');
    this.tAmb = (this.tAmb || 0) - dt; if (this.tAmb <= 0) { this.tAmb = 0.3; let f = 0; const p = c.position; for (const a of this.M.fuego.lista) if (a.luz.on) { const d = (a.x - p.x) ** 2 + (a.y - p.y) ** 2 + (a.z - p.z) ** 2; f += a.tam * 0.9 / (1 + d * 0.13); } s.bucle('fuego', limita(f, 0, 0.9)); s.bucle('viento', this.dentro ? 0.12 : 0.22 + limita(p.y * 0.035, 0, 0.35)); s.bucle('grillos', this.tComb > 0 ? 0.12 : 0.5); s.bucle('mar', limita(0.05 + (p.y - 3) * 0.03 + (p.z + 20) * 0.004, 0.03, 0.4)); }
    const v = this.jug.vida; if (v < 32) { this.tLat = (this.tLat || 0) - dt; if (this.tLat <= 0) { this.tLat = 0.55 + v * 0.012; s.toca('latido', { vol: 0.75, var: 0 }); s.toca('latido', { vol: 0.5, en: 0.17, tono: 0.9, var: 0 }); } } if (this.jug.res < 18 && !this.jug.jadeo) { this.jug.jadeo = true; s.toca('aliento', { vol: 0.7, tono: 1.25 }); } if (this.jug.res > 60) this.jug.jadeo = false;
  }
  dibuja() {
    const u = this.im.u, ju = this.jug, c = this.cam, cada = this.cal.sombraCada || 1; if (cada > 1) { this.r.shadowMap.autoUpdate = false; this.r.shadowMap.needsUpdate = (this.nCuadro = (this.nCuadro || 0) + 1) % cada === 0 || this.cine.activa; } if (!this.cine.activa) { const den = this.dentro && !this.escenaMenu; this.cielo.radioSombra(den ? 5 : this.cal.radioSombra); this.haces.pon(this.cielo, den ? 0.9 : 0); } c.updateMatrixWorld(); const e = c.matrixWorld.elements, q = this.cielo.radio * 0.42; if (this.adentro) this.cielo.sigue(this.adentro.position.x, this.adentro.position.y + 5.4, this.adentro.position.z); else this.cielo.sigue(c.position.x - e[8] * q, c.position.y - (this.cine.activa ? 0 : 1), c.position.z - e[10] * q); this.M.mar.visible = this.adentro ? false : true;
    let ex = this.cielo.exposicion; if (this.adentro) ex *= 1.75; else if (this.dentro && !this.escenaMenu) ex *= 1.75; else if (!this.cine.activa && !this.escenaMenu) ex *= mezcla(1.28, 0.94, suave(0.15, 0.7, ju.vis)); this.exp = acerca(this.exp, ex, this.cine.activa ? 30 : 2.2, this.dtr || 0.016); u.uExp.value = this.exp; u.uFundido.value = limita(this.fundido); u.uDano.value = this.escenaMenu || this.cine.activa ? 0 : limita(ju.dano + (ju.vida < 30 ? 0.25 : 0)); u.uFoco.value = this.cine.activa ? 0 : ju.foco * 0.7; u.uSat.value = this.cine.activa || this.escenaMenu ? 1 : !ju.vivo ? 0.25 : mezcla(0.45, 1, limita(ju.vida / 38)); this.im.dibuja(this.M.escena, c, this.brazos.visible ? this.brazos : null, this.t);
  }
}
import { iluminaPersonaje as iluminaB } from './juego/guardia.js';

// ---------------------------------------------------------------- menús
let J, vuelve = 'portada';
const capas = ['portada', 'pausa', 'opciones', 'controles', 'victoria'];
function abre(n) { for (const c of capas) $(c).hidden = c !== n; if (n === 'portada' || n === 'pausa') vuelve = n; if (n === 'opciones') pintaOpciones(); if (n === 'controles') pintaControles(); $(n).querySelector('button.pral, .lista button')?.focus({ preventScroll: true }); }
function cierra() { for (const c of capas) $(c).hidden = true; document.activeElement?.blur?.(); }
function pintaOpciones() { for (const b of $('opciones').querySelectorAll('[data-op]')) b.setAttribute('aria-pressed', String(op[b.dataset.op]) === b.dataset.v); $('o-sens').value = op.sens; $('o-vol').value = op.volumen; $('o-nota').textContent = J && op.calidad !== J.calPedida ? 'La calidad nueva se aplica al volver a cargar la página.' : ''; }
function pintaControles() { const m = J.ent.modo || (tactil0 ? 'tactil' : 'teclado'); const L = m === 'tactil' ? [['Palanca', 'Moverse; a fondo hacia delante, correr'], ['Arrastrar', 'Mirar, en la mitad derecha'], ['Espada', 'Atacar; mantener carga el tajo o tensa el arco'], ['Escudo', 'Bloquear; con el arco, apuntar'], ['Flecha lateral', 'Esquivar'], ['Salto', 'Saltar y trepar'], ['Agacharse', 'Ir en sigilo'], ['Puñal', 'Puñalada rápida o eliminar en silencio'], ['Arco o espada, arriba', 'Cambiar de arma al instante'], ['Odre', 'Beber vino'], ['Ondas', 'Silbar para atraer a un guardia']] : m === 'mando' ? [['Palancas', 'Moverse y mirar'], ['L3', 'Correr'], ['R3', 'Agacharse'], ['A', 'Saltar y trepar'], ['B', 'Esquivar'], ['X', 'Usar'], ['RT', 'Atacar; mantener carga el tajo o tensa el arco'], ['LT', 'Bloquear o apuntar'], ['RB', 'Puñal: golpe rápido o eliminar en silencio'], ['Y', 'Alternar espada y arco'], ['LB', 'Beber vino'], ['↓', 'Silbar']] : [['W A S D', 'Moverse'], ['Ratón', 'Mirar'], ['Mayús', 'Correr'], ['C', 'Agacharse'], ['Espacio', 'Saltar y trepar'], ['Q', 'Esquivar'], ['E', 'Usar'], ['Clic', 'Atacar; mantener carga el tajo o tensa el arco'], ['Clic derecho', 'Bloquear o apuntar'], ['F', 'Puñal: golpe rápido o eliminar en silencio'], ['Rueda o Tab', 'Alternar espada y arco (1 y 2, directo)'], ['R', 'Beber vino'], ['G', 'Silbar para atraer a un guardia'], ['M', 'Quitar el sonido'], ['Esc', 'Pausa']]; $('teclas').replaceChildren(...L.flatMap(([a, b]) => { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; return [x, y]; })); }
function muestraVictoria(j) { const c = j.cuenta, m = Math.floor(c.t / 60), s = Math.floor(c.t % 60); $('v-datos').replaceChildren(...[['Tiempo', `${m} min ${String(s).padStart(2, '0')} s`], ['Troyanos abatidos', c.bajas], ['En silencio', c.sigilo], ['Golpes desviados', c.paradas], ['Flechas disparadas', c.flechas], ['Veces descubierto', c.alarmas], ['Caídas', c.muertes]].flatMap(([a, b]) => { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; return [x, y]; })); $('v-retos').replaceChildren(...[['Que nadie te descubra antes de la señal', c.sinAlarma], ['Elimina a seis guardias en silencio', c.sigilo >= 6], ['Cae desde lo alto sobre un guardia', c.aereos > 0], ['Salta desde la torre al carro de paja', c.salto], ['Termina sin caer', c.muertes === 0]].map(([t, ok]) => { const d = document.createElement('div'); d.className = ok ? 'si' : 'no'; d.textContent = t; return d; })); abre('victoria'); }
const guardaOp = () => { guarda.pon('opciones', op); if (!J) return; J.ent.sens = op.sens; J.ent.invertir = op.invertir === true || op.invertir === 'true'; J.dif = DIF[op.dificultad]; J.son.nivel(op.volumen); };
function menus() {
  const c = (id, f) => $(id).addEventListener('click', (e) => { e.preventDefault(); J.son.arranca(); guardaOp(); f(); });
  const gira = $('girar'); gira.addEventListener('click', () => gira.classList.remove('puede'));
  const pantalla = () => { if (J.ent.modo === 'tactil' || tactil0) { gira.classList.add('puede'); const d = document.documentElement; try { d.requestFullscreen?.({ navigationUI: 'hide' })?.then?.(() => screen.orientation?.lock?.('landscape')?.catch?.(() => {}))?.catch?.(() => {}); } catch { /* no disponible */ } } };
  c('b-nueva', () => { pantalla(); cierra(); $('saltar').hidden = false; J.empieza(0); }); c('b-sigue', () => { pantalla(); const p = guarda.lee('punto', null); cierra(); if (p?.c) Object.assign(J.cuenta, p.c); J.fasePunto = p?.f || 1; J.empieza(p?.f || 1); }); for (const q of document.querySelectorAll('[data-abre]')) q.addEventListener('click', () => abre(q.dataset.abre)); for (const q of document.querySelectorAll('[data-atras]')) q.addEventListener('click', () => abre(vuelve));
  c('b-seguir', () => J.pausa(false)); c('b-punto', () => { J.pausado = false; J.son.ctx?.resume?.(); if (J.cine.activa) { cierra(); return; } cierra(); J.reintenta(); }); c('b-salir', () => { J.pausado = false; J.son.ctx?.resume?.(); if (J.cine.activa) { J.cine.alFin = null; J.cine.salta(); } J.hud.cine(false); J.menuEscena(); $('hud').hidden = true; actualizaPortada(); abre('portada'); }); c('reintenta', () => J.reintenta()); c('b-otra', () => { cierra(); J.empieza(0); }); c('b-portada', () => { J.menuEscena(); $('hud').hidden = true; actualizaPortada(); abre('portada'); }); c('saltar', () => J.cine.salta());
  $('opciones').addEventListener('click', (e) => { const b = e.target.closest('[data-op]'); if (b) { const v = b.dataset.v; op[b.dataset.op] = v === 'true' ? true : v === 'false' ? false : v; guardaOp(); pintaOpciones(); } }); $('o-sens').addEventListener('input', (e) => { op.sens = +e.target.value; guardaOp(); }); $('o-vol').addEventListener('input', (e) => { op.volumen = +e.target.value; guardaOp(); });
}
function actualizaPortada() { const p = guarda.lee('punto', null), h = p && p.f > 0; $('b-sigue').hidden = !h; $('b-sigue').classList.toggle('pral', !!h); $('b-nueva').classList.toggle('pral', !h); $('b-nueva').textContent = h ? 'Empezar de nuevo' : 'Empezar'; if (h) $('b-sigue').textContent = 'Continuar: ' + NOMBRES[p.f]; }

async function arranca() {
  const barra = $('carga').querySelector('i span'), txt = $('carga').querySelector('small'); const prueba = document.createElement('canvas').getContext('webgl2'); if (!prueba) { txt.textContent = 'Este navegador no puede mostrar gráficos 3D (WebGL 2). Prueba con uno más reciente.'; return; } prueba.getExtension('WEBGL_lose_context')?.loseContext();
  J = new Juego($('lienzo')); J.calPedida = op.calidad; await J.carga((p, t) => { barra.style.width = Math.round(p * 100) + '%'; if (t) txt.textContent = t; }); guardaOp(); menus(); J.ent.montaTactil($('tactil')); J.ent.alCambiar = (m) => { document.body.classList.toggle('tactil', m === 'tactil'); $('tactil').hidden = m !== 'tactil'; if (J.hud.tPis > 1) J.hud.ensena(J.hud.pid); }; if (tactil0) J.ent.usa('tactil'); J.ent.alSoltar = () => { if (!J.pausado && !J.cine.activa) J.pausa(true); };
  addEventListener('resize', () => J.tamano()); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!J.escenaMenu && !J.pausado && J.jug.vivo) J.pausa(true); else J.son.ctx?.suspend?.(); } else if (!J.pausado) J.son.ctx?.resume?.(); }); addEventListener('keydown', (e) => { if (J.cine.activa && J.saltable && !J.pausado && (e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); J.cine.salta(); } else if (J.pausado && e.code === 'Escape' && !e.repeat) { if ($('pausa').hidden) abre('pausa'); else J.pausa(false); } });
  J.lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('carga').classList.remove('fuera'); txt.textContent = 'El dispositivo ha liberado la memoria gráfica. Vuelve a cargar la página; tu avance está guardado.'; });
  actualizaPortada(); J.avanza(0.016); J.dibuja(); abre('portada'); $('carga').classList.add('fuera');
  if (Q.has('prueba')) window.__odisea = { J, THREE, op, abre, cierra, avanza(s, h = 1 / 30) { for (let t = 0; t < s; t += h) J.avanza(h); }, foto() { J.dibuja(); } }; if (Q.has('quieto')) return;
  // bucle, con resolución que se adapta a lo que da el dispositivo
  // Baja la definición de la escena si no llega a los cuadros, la recupera en cuanto puede y, si bajar no ayuda, la devuelve.
  let ant = performance.now(), cuenta = 0, L = [], bien = 0, espera = 4, ult = null, antes = 0, veda = 0; const pon = (e) => { J.im.escala = Math.max(0.6, Math.min(1, e)); J.tamano(); L = []; };
  const mide = () => { L.sort((a, b) => a - b); const m = L[L.length >> 1], e = J.im.escala; L = []; veda--; if (m > 20.5) { bien = 0; if (ult?.a === 'sube') { espera = Math.min(60, espera * 2); pon(ult.e); ult = null; } else if (ult?.a === 'baja' && ult.n > 1 && m > antes * 0.93) { pon(ult.e0); ult = null; veda = 30; } else if (e > 0.6 && veda <= 0) { ult = { a: 'baja', n: (ult?.n || 0) + 1, e0: ult?.e0 || e }; if (ult.n === 1) antes = m; pon(e * (m > 34 ? 0.76 : 0.87)); } } else { if (ult && ++bien > 2) ult = null; if (!ult && m < 18.2 && e < 1 && ++bien > espera) { bien = 0; ult = { a: 'sube', e }; pon(e * 1.12); } } };
  const cuadro = (ts) => {
    requestAnimationFrame(cuadro); let dt = (ts - ant) / 1000; ant = ts; if (dt <= 0) return; if (dt < 0.25 && !J.pausado) L.push(dt * 1000); dt = Math.min(dt, 0.05); $('hud').hidden = J.escenaMenu || (J.bloqueo && !J.cine.activa); if (!J.pausado) J.avanza(dt); if (!J.pausado || cuenta % 6 === 0) J.dibuja();
    if (++cuenta > 90 && L.length >= 45) mide();
  }; requestAnimationFrame(cuadro);
}
window.lista = arranca().then(() => 'ok').catch((e) => { console.error(e); $('carga').querySelector('small').textContent = 'No se ha podido cargar el juego: ' + (e?.message || e); return 'error ' + (e?.stack || e); });
