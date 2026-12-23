// Arranque y bucle del juego: une mundo, jugador, guardia, guion, imagen y sonido.
import * as THREE from '../vendor/three.min.js';
import { Pantalla } from './nucleo/pantalla.js';
import { creaMundo } from './mundo/mundo.js';
import { creaIsmaro, baseNav } from './mundo/ismaro.js';
import { creaLoto } from './mundo/loto.js';
import { Imagen, CALIDADES } from './graficos/imagen.js';
import { uMundo } from './graficos/materiales.js';
import { cargaPiezas, uGlobal } from './personajes/modelo.js';
import { cargaJabalies } from './personajes/jabali.js';
import { cargaCorceles } from './personajes/corcel.js';
import { Entrada } from './nucleo/entrada.js';
import { Sonido } from './nucleo/sonido.js';
import { Voces, QUIEN } from './nucleo/voces.js';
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
import { Tropa } from './juego/tropa.js';
import { Ordenes } from './juego/ordenes.js';
import { arenga } from './juego/cine.js';
import { desembarco } from './juego/cine3.js';
import { Carro } from './juego/carro.js';
import { Haces } from './graficos/haces.js';
import { uBlason } from './graficos/blasones.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search);
const guarda = { lee(k, d) { try { return JSON.parse(localStorage.getItem('odisea.' + k)) ?? d; } catch { return d; } }, pon(k, v) { try { localStorage.setItem('odisea.' + k, JSON.stringify(v)); } catch { /* sin almacenamiento: se juega igual */ } } };
const op = { calidad: 'auto', sens: 1, volumen: 1, voces: true, invertir: false, dificultad: 'guerra', ...guarda.lee('opciones', {}) };
const DIF = { relato: { vista: 0.68, ritmo: 0.86, dano: 0.55, punteria: 1.7, tropa: 1.35 }, guerra: { vista: 1, ritmo: 1, dano: 1, punteria: 1, tropa: 1 } };
const tactil0 = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window && !matchMedia('(pointer:fine)').matches;
function calidadAuto() { const n = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4; if (tactil0) return /iPhone|iPad|Macintosh/.test(navigator.userAgent) || (n >= 8 && m >= 6) ? 'media' : 'baja'; return n >= 8 && m >= 8 ? 'alta' : n >= 4 ? 'media' : 'baja'; }

class Juego {
  constructor(lienzo) {
    this.lienzo = lienzo; this.calN = Q.get('cal') || (op.calidad === 'auto' ? calidadAuto() : op.calidad); this.cal = { ...CALIDADES[this.calN] }; uBlason.tam = this.cal.tex / 2; this.dif = DIF[op.dificultad] || DIF.guerra;
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('prueba') }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.info.autoReset = false;
    this.cam = new THREE.PerspectiveCamera(66, 1, 0.05, 1400); this.fov = 66; this.t = 0; this.guardias = []; this.carros = []; this.cuerpos = []; this.figurantes = []; this.lucesDin = []; this._luz = {}; this.bloqueo = true; this.pausado = false; this.fundido = 0; this.noche = true; this.tFreno = 0; this.usoP = 0; this.tension = 0; this.exp = 1.5; this.puerta = 0; this.cupoRuta = 2; this.citas = []; this.turnos = []; this.escenaMenu = true; this.batalla = false; this.turnosT = new Set(); this.cuentaNueva();
  }
  cuentaNueva() { this.cuenta = { flechas: 0, paradas: 0, dano: 0, golpes: 0, esquivas: 0, sigilo: 0, aereos: 0, bajas: 0, alarmas: 0, muertes: 0, salto: false, ordenes: 0, perdidos: 0, t: 0 }; }
  async carga(avisa) {
    await cargaPiezas(); const M = this.M = await creaMundo(this.r, this.cal, (p, t) => avisa(p * 0.86, t)); M.uHorno = uMundo.uHorno; this.col = M.col; this.horno = M.horno; this.cielo = M.cielo; avisa(0.88, 'Despertando a la guardia'); await new Promise((r) => setTimeout(r));
    this.nav = new Nav(M.col); this.avisa = null; for (const h of M.hojas) h.col.activa = true; for (const c of M.vientre.cajas) c.activa = false; M.vientre.tapa.activa = false; this.nav.construye(); M.nav = this.nav; this.mundos = { 1: M }; this.ent = new Entrada(this.lienzo); this.son = new Sonido(); this.voces = new Voces(this.son); this.voces.permiso = () => !!this.cine?.activa; this.hud = new Interfaz(this); this.jug = new Jugador(this); this.brazos = new Brazos(this); this.flechas = new Proyectiles(this, M.escena); this.fx = new Efectos(M.escena); this.haces = new Haces(M.caballo); this.im = new Imagen(this.r, this.cal); this.cine = new Cine(this); this.tropa = new Tropa(this); this.ordenes = new Ordenes(this, M.escena); this.guion = new Guion(this); this.guion.guerra.sale();
    if (!Q.has('mudo')) await this.son.fabrica((p) => avisa(0.89 + 0.10 * p, 'Afinando la lira')); this.tamano(); this.menuEscena(); avisa(1, 'Listo');
  }
  // ------------------------------------------------------------ escenarios
  // Cada isla se levanta la primera vez que hace falta. Troya se queda siempre; de las islas, solo una a la vez en memoria
  suelta(n) { const M = this.mundos[n]; if (!M) return; if (this.M === M) this.usaMundo(1); delete this.mundos[n]; if (n === 3) this.guion.saqueo = null; else this.guion.loto = null; M.raiz.removeFromParent(); M.raiz.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
  async levanta(n, avisa = () => {}) {
    if (n < 3 || this.mundos[n]) return; this.suelta(n === 3 ? 4 : 3); if (n === 3) return this.levantaIsmaro(avisa);
    await cargaJabalies(); const M = await creaLoto(this.mundos[1], this.r, this.cal, avisa), nav = new Nav(M.col, -46, 46, -123, 60, 0.5, M.bases); avisa(0.96, 'Contando a los hombres'); await new Promise((r) => setTimeout(r)); nav.construye(); M.nav = nav; M.raiz.visible = false; this.mundos[4] = M;
  }
  async levantaIsmaro(avisa) { await cargaCorceles(); const M = await creaIsmaro(this.mundos[1], this.r, this.cal, avisa), nav = new Nav(M.col, -46, 46, -79, 60, 0.5, baseNav); avisa(0.96, 'Formando a los hombres'); await new Promise((r) => setTimeout(r)); for (const h of M.hojas) h.col.activa = false; nav.construye(); for (const h of M.hojas) h.col.activa = true; nav.repasa(-3, 3, -21, -18.5); M.nav = nav; M.raiz.visible = false; this.mundos[3] = M; }
  usaMundo(n) { const M = this.mundos[n]; if (this.M === M) return; this.guion.borra(); this.guion.guerra.sale(); const V = this.M; V.raiz.visible = false; V.raiz.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); this.M = M; M.raiz.visible = true; this.col = M.col; this.horno = M.horno; this.nav = M.nav; this.cielo.mar = M.mar; M.fuego.pon(M.llamas); if (this.cielo.actual) this.cielo.aplica(this.cielo.actual); }
  // Si se llega andando hasta los pies de alguien, aunque esté más alto (terrazas y cuestas de Ísmaro)
  alcanzable(g) { const { nav } = this; if (!g || this.M.n < 3) return false; const k = nav.i(g.p.x, g.p.z); return k >= 0 && !!nav.lib[k] && Math.abs(nav.h[k] - g.p.y) < 0.9; }
  tamano() { const w = innerWidth, h = innerHeight; this.im.tamano(w, h); this.hud.tamano(w, h); this.cam.aspect = w / h; this.fov = w < h ? 80 : 66; if (!this.cine.activa) this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); this.fx.u.uAlto.value = this.im.H; this.M.fuego.chispas.material.uniforms.uAlto.value = this.im.H; this.M.ceniza.paso(0, this.im.H); }
  menuEscena() { this.usaMundo(1); this.escenaMenu = true; this.bloqueo = true; this.guion.borra(); this.guion.guerra.sale(); this.guion.fase = -1; this.guion.luces(); this.noche = true; uMundo.uHorno.value = 1; this.cielo.pon('noche'); this.cielo.radioSombra(this.cal.radioSombra); this.M.caballo.position.set(0, 0, -61); this.M.caballo.rotation.set(0, 0, 0); this.brazos.sentado = 0; this.adentro = null; this.dentro = false; this.jug.nuevo(); this.jug.coloca(-9, 0, -44, Math.PI * 0.94); for (const o of [{ tipo: 'guardia', x: 1.9, z: -50.6, g: 0.55 }, { tipo: 'espada', x: 5.4, z: -48.4, g: -2.2 }]) { const g = new Guardia(this, o); g.estado = 'guion'; this.guardias.push(g); } this.son.estado('menu'); this.ambiente(); this.fundido = 0; }
  ambiente() { const s = this.son; s.bucle('viento', 0.26); s.bucle('grillos', 0.55); s.bucle('mar', 0.07); s.bucle('multitud', 0); s.bucle('ruedas', 0); s.bucle('puerta', 0); s.bucle('fuego', 0); }

  // ------------------------------------------------------------ partida
  // Quien habla en los subtítulos mueve la boca, si está en escena
  duraVoz(q, t) { return this.voces.dura(QUIEN[q], t) || 0; }
  dicen(q, t) {
    const cine = this.cine.activa, m = { Odiseo: 'odiseo', Diomedes: 'diomedes', Epeo: 'epeo', 'Neoptólemo': 'neoptolemo', Troyano: 'aldeano', 'Deífobo': 'comandante', Menelao: 'menelao', Eufemo: 'eufemo', 'Marón': 'maron', Cautivo: 'cautivo', 'Euríloco': 'griegoB', Polites: 'griegoB' }[q], V = this.voces; let h = null, v = QUIEN[q];
    if (this.batalla && !cine) h = this.tropa.l.find((g) => g.nombre === q) || ((q === 'Deífobo' || q === 'Eufemo') && this.jefe) || null; if (!h && !cine && q === 'Capitán') h = this.jefe; const op = { tipo: 'dialogo', eco: this.adentro ? 0.25 : 0.5 }; if (h) { if (h.voz) v = h.voz; if (!this.cine.activa) Object.assign(op, h.cabeza(), { ref: 9, max: 90 }); }
    const d = V.di(v, t, op), s = d || Math.min(3, 0.3 + t.length * 0.055), b = d ? V.boca(v, t) : null; if (h) h.ani.habla(s, b); else if (m) { const c = this.cam.position, L = this.figurantes.filter((f) => f.per.nombre === m).sort((x, y) => Math.hypot(x.p.x - c.x, x.p.z - c.z) - Math.hypot(y.p.x - c.x, y.p.z - c.z)); L[0]?.ani.habla(s, b); } return d;
  }
  // Ísmaro se carga la primera vez que se pisa; mientras, la pantalla de carga
  // Prepara en la tarjeta gráfica todo lo que saldrá en el canto (también los carros) mientras se ve la pantalla de carga: así no hay tirones en plena batalla
  async calienta() {
    const M = this.M, c = this.cam, r = this.r; try {
      const w = (M.tibio ||= new Carro(M.raiz, this.col, { capas: ['negro', 'tordo'] })); w.pon(2, 14, 0.5); w.ver(true); c.position.set(0, 3.2, 27); c.up.set(0, 1, 0); c.lookAt(0, 1, 0); c.updateMatrixWorld();
      if (r.compileAsync) { r.setRenderTarget(this.im.rt); const p = r.compileAsync(M.escena, c); r.setRenderTarget(null); await Promise.race([p.catch(() => {}), new Promise((z) => setTimeout(z, 15000))]); }
      this.dibuja(); w.ver(false); // el carro se queda guardado, invisible, para que sus materiales sigan listos
    } catch (e) { console.warn('calienta', e); r.setRenderTarget(null); M.tibio?.ver(false); }
  }
  async viaja() {
    if (this.mundos[3]) { this.usaMundo(3); return true; } const c = $('carga'), b = c.querySelector('i span'), t = c.querySelector('small'); b.style.width = '0%'; t.textContent = 'Rumbo a Ísmaro'; { const f = c.querySelector('p, b, h1, h2, blockquote'); if (f) f.innerHTML = 'Vencer es una cosa.<br>Marcharse a tiempo, otra.'; } c.classList.remove('fuera'); this.pausado = this.viajando = true; await new Promise((r) => setTimeout(r, 60));
    try { await this.levanta(3, (p, q) => { b.style.width = Math.round(p * 100) + '%'; if (q) t.textContent = q; }); } catch (e) { console.error(e); t.textContent = 'No se ha podido cargar Ísmaro: ' + (e?.message || e) + '. Vuelve a cargar la página; tu avance está guardado.'; return false; }
    this.usaMundo(3); b.style.width = '98%'; t.textContent = 'Enganchando los caballos'; await new Promise((r) => setTimeout(r, 30)); await this.calienta();
    this.pausado = this.viajando = false; if (!document.hidden) this.son.ctx?.resume?.(); c.classList.add('fuera'); return true;
  }
  async empieza(fase) {
    this.fasePunto = Math.max(0, fase); this.hito = null; if (fase < 9) { this.usaMundo(1); this.arranca(fase); return true; } if (this.viajando || !await this.viaja()) return false;
    if (fase > 9) { this.arranca(fase); return true; } this.escenaMenu = false; this.pausado = false; this.arma0 = null; this.cuentaNueva(); this.hud.vistas.clear(); this.guion.borra(); this.guion.fase = -1; const S = this.guion.guerra; S.decora(9); this.brazos.per.raiz.visible = true; this.punto(9, { cine: 1 }); this.ent.enJuego = false; this.cine.empieza(desembarco(this, S), () => { this.punto(9); this.guion.prepara(9); this.hud.rotulo(NOMBRES[9], 'Canto tercero', 3.8); this.entraJuego(); }); return true;
  }
  arranca(fase) { this.escenaMenu = false; this.pausado = false; this.arma0 = null; if (fase <= 0) { this.cuentaNueva(); this.hud.vistas.clear(); this.guion.borra(); this.guion.guerra.sale(); this.guion.luces(); this.guion.fase = -1; this.brazos.per.raiz.visible = true; this.punto(0, { cine: 1 }); this.cine.empieza(prologo(this), () => { this.punto(0); this.guion.prepara(0); this.hud.rotulo('El vientre del caballo', 'Canto primero', 3.6); this.entraJuego(); }); this.ent.enJuego = false; } else if (fase === 4) { this.cuentaNueva(); this.hud.vistas.clear(); this.guion.borra(); this.guion.fase = -1; this.guion.guerra.entra(); this.guion.guerra.luces(4); this.brazos.per.raiz.visible = true; this.punto(4, { cine: 1 }); this.ent.enJuego = false; this.cine.empieza(arenga(this), () => { this.punto(4); this.guion.prepara(4); this.hud.rotulo(NOMBRES[4], 'Canto segundo', 3.8); this.entraJuego(); }); } else { this.guion.prepara(fase); if (this.cine.activa) return; this.bloqueo = false; this.hud.cine(false); this.hud.rotulo(NOMBRES[fase], fase === 1 ? 'Troya, medianoche' : fase > 8 ? 'Canto tercero' : fase > 4 ? 'Canto segundo' : 'La noche avanza', 3); this.entraJuego(); } }
  entraJuego() { this.ent.enJuego = true; this.ent.suelta(); this.fundido = 1; this.tEntra = 0; if (this.ent.modo !== 'tactil') this.ent.captura(); }
  // ------------------------------------------------------------ autoguardado
  // El punto es la fase y, dentro de ella, el último hito (h) con lo justo para rehacer el mundo: h.n, su nombre;
  // h.fl y h.vi, flechas y vino que se tenían; h.cine, una cinemática por ver (1: la que abre el canto). f = -1: nada que continuar
  punto(f, h = null) { const k = JSON.stringify([f, h]), nuevo = k !== this.kPunto; this.kPunto = k; this.fasePunto = f; this.hito = h; this.anota(); if (nuevo && f >= 0) this.hud.guardado(); }
  logra(h) { const j = this.jug; if (j.vivo) this.punto(this.guion.fase, { fl: j.flechas, vi: j.vino, ...h }); }
  anota() { guarda.pon('punto', this.fasePunto >= 0 ? { f: this.fasePunto, h: this.hito, c: this.cuenta } : null); }
  hitoDe(f) { return this.fasePunto === f && this.hito && this.hito.cine !== 1 ? this.hito : null; }
  repone(h) { const j = this.jug; if (h) { j.flechas = Math.max(j.flechas, h.fl || 0); j.vino = Math.max(j.vino, h.vi || 0); } }
  // Desde la portada: al último punto guardado, sin volver a ver lo ya visto
  async continua() {
    const p = guarda.lee('punto', null), f = p?.f ?? 0, h = p?.h || null; if (!p || h?.cine === 1) return this.empieza(f);
    if (f < 9) this.usaMundo(1); else if (this.viajando || !await this.viaja()) return false; this.escenaMenu = false; this.pausado = false; this.arma0 = null; this.cuentaNueva(); if (p.c) Object.assign(this.cuenta, p.c); this.brazos.per.raiz.visible = true; this.fasePunto = f; this.hito = h; this.kPunto = JSON.stringify([f, h]);
    this.guion.prepara(f); if (this.cine.activa) return true; this.bloqueo = false; this.hud.cine(false); this.hud.rotulo(NOMBRES[f], h?.n ? h.n[0].toUpperCase() + h.n.slice(1) : `Canto ${f > 8 ? 'tercero' : f > 3 ? 'segundo' : 'primero'}`, 3); this.entraJuego(); return true;
  }
  alMorir() { this.cuenta.muertes++; this.anota(); $('fin-p').textContent = 'Vuelves a: ' + nombrePunto(this.fasePunto, this.hito); this.son.estado('nada'); this.son.toca('alerta', { vol: 0.5, tono: 0.6 }); this.ent.libera(); this.luego(1.5, () => { if (!this.jug.vivo) { $('fin').hidden = false; void $('fin').offsetWidth; $('fin').classList.add('on'); $('reintenta').focus({ preventScroll: true }); } }); }
  reintenta() { $('fin').classList.remove('on'); setTimeout(() => { if (this.jug.vivo) $('fin').hidden = true; }, 400); this.arma0 = this.jug.arma; this.guion.prepara(Math.max(0, this.fasePunto || 0)); if (this.cine.activa) return; this.bloqueo = false; this.entraJuego(); }
  victoria() { this.ent.enJuego = false; this.ent.libera(); this.bloqueo = true; this.fundido = 1; muestraVictoria(this); }
  pausa(si) { if (this.pausado === si || this.escenaMenu) return; if (si && !this.jug.vivo) return; this.pausado = si; this.ent.enJuego = !si && !this.cine.activa; this.ent.suelta(); this.marcaJuego(); if (si) { this.ent.libera(); this.son.ctx?.suspend?.(); abre('pausa'); } else { this.son.ctx?.resume?.(); cierra(); if (!this.cine.activa) this.ent.captura(); } }

  marcaJuego() { const si = !this.escenaMenu && !this.pausado && !this.bloqueo && this.jug.vivo; if (si !== this._juega) { this._juega = si; document.body.classList.toggle('juega', si); } }
  // ------------------------------------------------------------ servicios para las demás piezas
  luego(s, f) { this.citas.push({ t: s, f, cine: this.cine.activa }); } // como setTimeout, pero en tiempo de juego: respeta la pausa, espera a que acabe la cinemática y se anula al reintentar
  ruido(x, y, z, r, tipo) { if (this.dentro) return; for (const g of this.guardias) g.oye(x, y, z, r, tipo); }
  frena(s) { this.tFreno = Math.max(this.tFreno, s); }
  objetivo(ju, alc, arco) { let m = null; for (const g of this.guardias) { if (g.estado === 'muerto' || (g.estado === 'guion' && !g.atacable) || Math.abs(g.p.y - ju.p.y) > 1.6) continue; const dx = g.p.x - ju.p.x, dz = g.p.z - ju.p.z, d = Math.hypot(dx, dz), ang = Math.atan2(dx, dz); if (d > alc || Math.abs(difAng(ju.g, ang)) > arco) continue; if (!m || d < m.d) m = { g, d, ang }; } return m; }
  fichas(g) { return g.k.jefe || g.bando === 'g' || this.turnos.includes(g) || this.turnosT.has(g); }
  empujaGuardias(p, r) { for (const g of this.guardias) { if (g.estado === 'muerto' || g.estado === 'preso' || Math.abs(g.p.y - p.y) > 1.5) continue; for (const o of g.bultos?.() || [g.p]) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), q = r + (o.r ?? 0.34); if (d < q && d > 1e-3) { p.x += dx / d * (q - d); p.z += dz / d * (q - d); } } } if (this.batalla) for (const g of this.tropa.l) { if (!g.vivo || Math.abs(g.p.y - p.y) > 1.5) continue; const dx = g.p.x - p.x, dz = g.p.z - p.z, d = Math.hypot(dx, dz), q = r + 0.42; if (d < q && d > 1e-3) { g.vx += dx / d * (q - d) * 9; g.vz += dz / d * (q - d) * 9; } } }
  apaga(a) { if (!a.luz.on) return; this.horno.enciende(a.luz, false); this.son.toca('apagar', { x: a.x, y: a.y, z: a.z, vol: 0.9 }); this.ruido(a.x, a.y, a.z, 4.5); this.cuenta.fuegos = (this.cuenta.fuegos || 0) + 1; }
  alDescubrir() { this.cuenta.alarmas++; this.son.toca('alerta', { vol: 0.7 }); this.hud.aviso('Te han descubierto'); this.hud.pista('combate'); this.hud.pista('esquiva'); this.hud.pista('punal'); }
  alCuerpo() { this.son.toca('alerta', { vol: 0.4, tono: 0.8 }); this.hud.aviso('Han encontrado un cuerpo'); }
  alCaer(g, o) { if (g.bando === 'g') return; if (o.de) this.cuenta.ayudas = (this.cuenta.ayudas || 0) + 1; else { this.cuenta.bajas++; if (this.batalla) this.tropa.anima(0.07); } if (this.batalla && !this.cine.activa && Math.random() < 0.45) { const c = Math.random() < 0.35 && this.guardias.find((q) => q !== g && q.vivo && q.estado === 'combate' && Math.hypot(q.p.x - g.p.x, q.p.z - g.p.z) < 9); this.luego(0.45, () => (c && c.vivo ? c.di('baja') : this.tropa.dice(o.de ? 'mata' : 'bien'))); } if (o.sigilo) { this.cuenta.sigilo++; if (o.aereo) this.cuenta.aereos++; } this.guion.alCaer(g); }
  refuerzos(q) { const ju = this.jug, l = [[-14.4, -24], [14.4, -32], [0, -77], [-17.5, -77], [0.5, -39], [18, -9.2], [-14.5, -40]].map(([x, z]) => ({ x, z, d: Math.hypot(x - ju.p.x, z - ju.p.z) })).filter((c) => c.d > 16 && !this.col.libre(ju.p.x, ju.ojos(), ju.p.z, c.x, 1.5, c.z)).sort((a, b) => a.d - b.d); const c = l[0] || { x: 0, z: -77 }; this.hud.aviso('Acuden refuerzos'); for (const [i, t] of ['guardia', 'espada'].entries()) { const g = new Guardia(this, { tipo: t, x: c.x + i * 0.9, z: c.z }); this.guardias.push(g); g.alerta(false); } void q; }
  logro(k) { this.cuenta[k] = true; }
  lampara(si) { const l = this.M.fuego.lista; if (si && !this.lamp) { this.lamp = { x: -1.02, y: 4.93, z: -61.35, tam: 0.085, tipo: 'mano', halo: 1.1, luz: { on: true }, enc: 1 }; this.lampL = { x: -0.86, y: 5.08, z: -61.32, f: 1.7, on: true }; l.push(this.lamp); this.lucesDin.push(this.lampL); } else if (!si && this.lamp) { l.splice(l.indexOf(this.lamp), 1); const i = this.lucesDin.indexOf(this.lampL); if (i >= 0) this.lucesDin.splice(i, 1); this.lamp = null; } this.M.fuego.refresca(); }

  // ------------------------------------------------------------ interacción
  sofoco(a) { return { tipo: 'sofoca', punto: () => ({ x: a.x, y: a.y - 0.05, z: a.z }), mira: () => ({ x: a.x, y: a.y - 0.12, z: a.z }), sitio: () => { const p = this.jug.p, dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz) || 1; return d < 0.8 ? p : { x: a.x + dx / d * 0.75, z: a.z + dz / d * 0.75 }; } }; }
  // Termina la faena en curso, pero las manos rematan el gesto antes de volver al arma
  cola(T) { const u = this.uso; if (!u?.faena) return; this.colaF = { f: u.faena, t: 0, t0: u.t, T }; this.uso = null; this.usoP = 0; this.usoHecho = true; }
  interactua(dt) {
    const E = this.ent, ju = this.jug, p = ju.p; this.accionRemate = null; this.usando = false; this.enFaena = null; const C = this.colaF; if (C) { C.t += dt; if (C.t >= C.T || ju.at || ju.tirando || ju.tCura > 0 || ju.modo !== 'pie' || this.bloqueo) this.colaF = null; else { this.enFaena = { f: C.f, p: 1, t: C.t0 + C.t, fin: C.t / C.T }; C.f.cola?.(C.t / C.T, dt); } if (!this.colaF) C.f.acaba?.(); } const suelta = () => { const u = this.uso; if (u) { u.suelta?.(); if (!u.guarda) u.t = 0; } this.uso = null; this.usoP = 0; };
    if (!E.mantiene('usar')) this.usoHecho = false; // tras un golpe se sigue sin tener que volver a pulsar; al acabar, sí
    if (this.bloqueo || !ju.vivo) { if (this.uso) suelta(); this.accion = null; return; }
    if (this.uso) { const u = this.uso; if (!E.mantiene('usar') || ju.tHerido > 0.28 || (ju.modo !== 'pie' && ju.modo !== 'guion')) { suelta(); } else { if (!u.t) u.t = 0; u.t += dt; this.usoP = limita(u.t / u.mant); this.usando = true; this.accion = u; this.enFaena = u.faena ? { f: u.faena, p: this.usoP, t: u.t, fin: 0 } : null; u.mientras?.(this.usoP, dt, u); if (u.t >= u.mant && this.uso === u) { if (u.cola) this.cola(u.cola); u.t = 0; this.uso = null; this.usoP = 0; this.usoHecho = true; u.haz(); } return; } }
    this.accion = null; if (ju.modo !== 'pie') { if (ju.modo === 'cuerda') this.accion = { texto: 'Bajar' }; else if (ju.modo === 'escala') this.accion = { texto: 'Soltarse' }; return; } let m = null, mp = -1; const s = Math.sin(ju.g), k = Math.cos(ju.g); const pon = (a, pr) => { if (pr > mp) { m = a; mp = pr; } };
    for (const g of this.guardias) { // remates
      if (['muerto', 'preso', 'guion'].includes(g.estado)) continue; const dx = g.p.x - p.x, dz = g.p.z - p.z, d = Math.hypot(dx, dz), dy = p.y - g.p.y, fr = Math.abs(difAng(ju.g, Math.atan2(dx, dz)));
      if (g.vendido > 0 && d < 2.4 && Math.abs(dy) < 1 && fr < 1.1) { pon(this.accionRemate = { texto: 'Rematar', haz: () => ju.remata(g, 'frontal') }, 100); continue; }
      if (dy > 1.3 && dy < 8 && d < 2.7 && (fr < 1.2 || d < 0.8) && this.col.libre(p.x, p.y + 1.2, p.z, g.p.x, g.p.y + 1.9, g.p.z)) { pon(this.accionRemate = { texto: 'Caer sobre él', haz: () => ju.remata(g, 'aereo') }, 90 - d); continue; }
      if ((g.estado === 'combate' && !(this.batalla && g.bl !== ju && !g.k.jefe)) || d > 1.75 || Math.abs(dy) > 1 || fr > 1.05) continue; if (g.estado !== 'duerme' && Math.abs(difAng(g.g, Math.atan2(-dx, -dz))) < 1.6) continue; pon(this.accionRemate = { texto: 'Eliminar en silencio', haz: () => ju.remata(g, 'espalda') }, 95 - d);
    }
    for (const u of this.guion.usables) { if (!u.ok()) continue; const dx = u.x - p.x, dz = u.z - p.z, d = Math.hypot(dx, dz); if (d > u.r || Math.abs(u.y - p.y - 1) > 2.2) continue; if (d > 0.9 && Math.abs(difAng(ju.g, Math.atan2(dx, dz))) > 1.35) continue; const tr = u.traba?.(); pon(tr ? { texto: tr } : u, 60 - d); }
    if (ju.suelo) for (const e of this.M.T.escalas) { const S = Math.sin(e.giro), K = Math.cos(e.giro); if (Math.abs(p.y - e.y0) < 1.3 && Math.hypot(e.x - p.x, e.z - p.z) < 1.0) pon({ texto: 'Subir', haz: () => ju.subeEscala(e, false) }, 30); else if (Math.abs(p.y - e.y1) < 1 && Math.hypot(e.x - S * 1.1 - p.x, e.z - K * 1.1 - p.z) < 1.35) pon({ texto: 'Bajar', haz: () => ju.subeEscala(e, true) }, 30); }
    for (const a of this.M.T.antorchas) if (a.apagable && a.luz.on) { const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); if (d < 1.75 && Math.abs(a.y - p.y - 1.4) < 1.6 && (dx * s + dz * k) / (d || 1) > 0.35) pon({ texto: 'Apagar ' + (a.nombre || 'fuego'), mant: 0.7, cola: 0.3, ok: () => true, haz: () => this.apaga(a), a, faena: this.sofoco(a) }, 20 - d); }
    if (m && this.accionV && m.a && this.accionV.a === m.a) m = this.accionV; this.accionV = m; this.accion = m; if (m?.haz && (E.pulsa('usar') || (m.mant && !this.usoHecho && ju.tHerido <= 0 && E.mantiene('usar')))) { if (m.mant) { this.uso = m; m.empieza?.(); } else { this.usoHecho = true; m.haz(); } }
  }

  // ------------------------------------------------------------ un paso de simulación
  avanza(dtr) {
    const E = this.ent, ju = this.jug, M = this.M, giro = E.lee(dtr); this.rueda = giro.rueda; if (E.pulsa('sonido')) { this.son.calla(!this.son.silencio); this.hud.aviso(this.son.silencio ? 'Sonido apagado' : 'Sonido encendido'); } if (E.pulsa('pausa') && !this.escenaMenu && ju.vivo) { this.pausa(true); return; }
    this.tFreno -= dtr; const dt = dtr * (this.tFreno > 0 ? 0.06 : !ju.vivo ? 0.35 : 1); this.t += dt; this.dtr = dtr; uGlobal.uTiempo.value = this.t; uGlobal.uBorde.value = this.noche && !this.adentro ? 1 : 0; uGlobal.uRelleno.value = this.noche ? 3.1 : 1; this.cupoRuta = 2;
    if (this.citas.length) { const v = []; for (const c of this.citas) if ((c.cine || !this.cine.activa) && (c.t -= dtr) <= 0) v.push(c); if (v.length) { this.citas = this.citas.filter((c) => c.t > 0); for (const c of v) c.f(); } }
    if (!this.bloqueo) this.cuenta.t += dtr; this.fundido = this.cine.activa ? this.fundido : acerca(this.fundido, 0, 2.6, dtr); if (this.cine.activa) this.cine.paso(dtr);
    if (!this.escenaMenu && !this.cine.activa && this.guion.fase >= 0) this.guion.paso(dt);
    if (!this.cine.activa && !this.escenaMenu) { if (this.batalla) this.manda(E, ju); this.interactua(dt); ju.paso(dt, giro); }
    const comb = []; let det = 0, sos = false; for (const g of this.guardias) { if (g.estado === 'combate') { comb.push(g); g._d = Math.hypot(g.p.x - ju.p.x, g.p.z - ju.p.z); } else if (g.estado !== 'muerto' && g.estado !== 'guion') { det = Math.max(det, g.det); if (g.estado === 'investiga' || g.estado === 'busca' || g.estado === 'sospecha') sos = true; } } this.turnos = comb.filter((g) => !g.k.lejos && !g.k.jefe && (!this.batalla || g.bl === ju)).sort((a, b) => a._d - b._d).slice(0, this.jefe && this.jefe.estado !== 'muerto' ? 1 : 2); this.tension = Math.max(det, comb.length ? 1 : 0);
    if (!this.cine.activa) for (const g of [...this.guardias]) g.paso(dt); else for (const g of this.guardias) if (g.estado === 'muerto') g.paso(dt); if (this.batalla) { if (this.cine.activa) for (const g of this.tropa.l) g.posa(dt); else { this.reparteTurnos(comb); this.tropa.paso(dt); this.ordenes.paso(dt); } } for (const f of [...this.figurantes]) f.paso(dt); this.flechas.paso(dt); this.fx.paso(dt); M.fuego.paso(dtr); M.ceniza.paso(dtr);
    if (!this.cine.activa) { if (this.escenaMenu) this.camaraMenu(); else this.camara(dtr); }
    if (this.brazos.sentado) this.pegaAlCaballo(); this.brazos.visible = !this.escenaMenu && ju.vivo && (!this.cine.activa || !!this.brazos.sentado) && !(this.cine.activa && !this.adentro); if (this.brazos.visible) { this.brazos.paso(dt); this.luzBrazos(dt); }
    // luces móviles más próximas
    const c = this.cam.position, L = this.lucesDin.filter((l) => l.on !== false && (this.noche || l.dia)).map((l) => [l, (l.x - c.x) ** 2 + (l.y - c.y) ** 2 + (l.z - c.z) ** 2]).sort((a, b) => a[1] - b[1]); for (let i = 0; i < 3; i++) { const l = L[i]?.[0], C = uMundo.uDinC.value[i]; if (l) { const f = l.f * (0.9 + 0.1 * Math.sin(this.t * 11 + i * 2) * Math.sin(this.t * 7.3)); uMundo.uDinP.value[i].set(l.x, l.y, l.z); l.c ? C.set(f * l.c[0], f * l.c[1], f * l.c[2]) : C.set(f, f * 0.5, f * 0.185); } else C.set(0, 0, 0); }
    // la flota cabecea
    if (M.flota.visible) for (const n of M.flota.children) { const f = n.userData.f; n.position.y = n.userData.y + Math.sin(this.t * 0.7 + f) * 0.35; n.rotation.z = Math.sin(this.t * 0.55 + f) * 0.05; }
    this.sonidos(comb.length, sos || det > 0.36, dtr); if (!this.escenaMenu) this.hud.paso(dtr); this.marcaJuego();
  }
  // Con el botón de mando encendido, el toque o el disparo son una orden, no un golpe
  manda(E, ju) { const t = E.toque; E.toque = null; if (this.bloqueo || !ju.vivo) return; if (t && this.ordenes.da(t.x, t.y)) this.cuenta.ordenes++; if (this.ordenes.apunta && E.modo !== 'tactil' && E.pulsa('atacar')) { if (this.ordenes.da(innerWidth / 2, innerHeight / 2)) this.cuenta.ordenes++; E.traga = 'atacar'; E.act.atacar = false; } }
  // Contra cada griego atacan a la vez dos como mucho
  reparteTurnos(comb) { const s = this.turnosT; s.clear(); const n = new Map(); for (const g of comb.filter((q) => q.bl && q.bl !== this.jug && !q.k.lejos).map((q) => [q, Math.hypot(q.bl.p.x - q.p.x, q.bl.p.z - q.p.z)]).sort((a, b) => a[1] - b[1])) { const c = n.get(g[0].bl) || 0; if (c < 2) { s.add(g[0]); n.set(g[0].bl, c + 1); } } }
  luzBrazos(dt) { const b = this.brazos; if (!b.guardaLuz) b.guardaLuz = { per: b.per, p: b.p }; b.guardaLuz.p = this.adentro ? { x: this.cam.position.x, y: -50, z: 0 } : b.p; iluminaB(this, b.guardaLuz, dt); }
  pegaAlCaballo() { this.jug.balX = 0; this.jug.balY = 0; }
  camaraMenu() { const t = performance.now() / 1000, k = this.cam; k.position.set(-3.4 + Math.sin(t * 0.07) * 0.8, 1.15 + Math.sin(t * 0.09) * 0.15, -45.2 + Math.cos(t * 0.05) * 0.4); k.lookAt(this.cam.aspect > 1 ? -4.9 : 0.2, 5.0, -61); k.fov = this.cam.aspect > 1 ? 50 : 72; k.updateProjectionMatrix(); }
  camara(dt) {
    const ju = this.jug, k = this.cam, b = ju.bob, f = ju.fase * Math.PI, tr = ju.temblor, r = this.t * 31; k.position.set(ju.p.x + Math.sin(ju.g) * (ju.lean || 0) - Math.cos(ju.g) * Math.sin(f) * 0.022 * b, ju.ojos() - Math.abs(Math.cos(f)) * 0.040 * b + ju.empujon * 0.7, ju.p.z + Math.cos(ju.g) * (ju.lean || 0) + Math.sin(ju.g) * Math.sin(f) * 0.022 * b); k.rotation.set(ju.cab + (ruido1(r) - 0.5) * tr + ju.empujon * 0.15, ju.g + Math.PI + (ruido1(r + 50) - 0.5) * tr, ju.ladeo + Math.sin(f) * 0.0035 * b + (ruido1(r + 90) - 0.5) * tr * 0.6, 'YXZ'); const obj = this.fov + (ju.sprint ? 6 : 0) + (ju.esq ? 4 : 0) - ju.foco * 17; k.fov = acerca(k.fov, obj, 8, dt); k.updateProjectionMatrix();
  }
  sonidos(comb, tenso, dt) {
    const s = this.son, c = this.cam, e = c.matrixWorld.elements; s.oido(c.position.x, c.position.y, c.position.z, -e[8], -e[9], -e[10]); if (this.cine.activa || this.escenaMenu || !this.jug.vivo) return; this.tComb = comb ? 3.5 : (this.tComb || 0) - dt; s.estado(this.guion.fase === 0 ? 'nada' : this.tComb > 0 ? 'combate' : tenso ? 'tension' : 'sigilo');
    this.tAmb = (this.tAmb || 0) - dt; if (this.tAmb <= 0) { this.tAmb = 0.3; let f = 0; const p = c.position; for (const a of this.M.fuego.lista) if (a.luz.on) { const d = (a.x - p.x) ** 2 + (a.y - p.y) ** 2 + (a.z - p.z) ** 2; f += a.tam * 0.9 / (1 + d * 0.13); } s.bucle('fuego', limita(f, 0, 0.9)); s.bucle('viento', this.dentro ? 0.12 : 0.22 + limita(p.y * 0.035, 0, 0.35)); s.bucle('grillos', this.batalla ? 0 : this.tComb > 0 ? 0.12 : 0.5); if (this.batalla) s.bucle('multitud', this.M.n === 3 ? (this.guion.fase > 11 ? 0.36 : 0.16) : 0.42); s.bucle('mar', this.M.n === 3 ? limita(0.12 + (p.z + 10) * 0.007, 0.05, 0.6) : limita(0.05 + (p.y - 3) * 0.03 + (p.z + 20) * 0.004, 0.03, 0.4)); }
    const v = this.jug.vida; if (v < 32) { this.tLat = (this.tLat || 0) - dt; if (this.tLat <= 0) { this.tLat = 0.55 + v * 0.012; s.toca('latido', { vol: 0.75, var: 0 }); s.toca('latido', { vol: 0.5, en: 0.17, tono: 0.9, var: 0 }); } } if (this.jug.res < 18 && !this.jug.jadeo) { this.jug.jadeo = true; s.toca('aliento', { vol: 0.7, tono: 1.25 }); } if (this.jug.res > 60) this.jug.jadeo = false;
  }
  dibuja() {
    const u = this.im.u, ju = this.jug, c = this.cam, cada = this.cal.sombraCada || 1; if (cada > 1) { this.r.shadowMap.autoUpdate = false; this.r.shadowMap.needsUpdate = (this.nCuadro = (this.nCuadro || 0) + 1) % cada === 0 || this.cine.activa; } if (!this.cine.activa) { const den = this.dentro && !this.escenaMenu; this.cielo.radioSombra(den ? 5 : this.cal.radioSombra); this.haces.pon(this.cielo, den ? 0.9 : 0); } c.updateMatrixWorld(); const e = c.matrixWorld.elements, q = this.cielo.radio * 0.42; if (this.adentro) this.cielo.sigue(this.adentro.position.x, this.adentro.position.y + 5.4, this.adentro.position.z); else this.cielo.sigue(c.position.x - e[8] * q, c.position.y - (this.cine.activa ? 0 : 1), c.position.z - e[10] * q); this.M.mar.visible = this.adentro ? false : true;
    let ex = this.cielo.exposicion; if (this.adentro) ex *= 1.75; else if (this.dentro && !this.escenaMenu) ex *= 1.75; else if (!this.cine.activa && !this.escenaMenu) ex *= this.batalla ? mezcla(1.42, 1.0, suave(0.10, 0.6, ju.vis)) : mezcla(1.28, 0.94, suave(0.15, 0.7, ju.vis)); this.exp = acerca(this.exp, ex, this.cine.activa ? 30 : 2.2, this.dtr || 0.016); u.uExp.value = this.exp; u.uFundido.value = limita(this.fundido); u.uDano.value = this.escenaMenu || this.cine.activa ? 0 : limita(ju.dano + (ju.vida < 30 ? 0.25 : 0)); u.uFoco.value = this.cine.activa ? 0 : ju.foco * 0.7; u.uSat.value = this.cine.activa || this.escenaMenu ? 1 : !ju.vivo ? 0.25 : mezcla(0.45, 1, limita(ju.vida / 38)); this.im.dibuja(this.M.escena, c, this.brazos.visible ? this.brazos : null, this.t);
  }
}
import { iluminaPersonaje as iluminaB } from './juego/guardia.js';

// ---------------------------------------------------------------- menús
let J, vuelve = 'portada';
const capas = ['portada', 'pausa', 'opciones', 'controles', 'victoria'];
function abre(n) { document.body.classList.add('en-menu'); for (const c of capas) $(c).hidden = c !== n; if (n === 'portada' || n === 'pausa') vuelve = n; if (n === 'opciones') pintaOpciones(); if (n === 'controles') pintaControles(); $(n).querySelector('button.pral, .lista button')?.focus({ preventScroll: true }); }
function cierra() { document.body.classList.remove('en-menu'); for (const c of capas) $(c).hidden = true; document.activeElement?.blur?.(); }
function pintaOpciones() { for (const b of $('opciones').querySelectorAll('[data-op]')) b.setAttribute('aria-pressed', String(op[b.dataset.op]) === b.dataset.v); $('o-sens').value = op.sens; $('o-vol').value = op.volumen; $('o-nota').textContent = J && op.calidad !== J.calPedida ? 'La calidad nueva se aplica al volver a cargar la página.' : ''; }
function pintaControles() { const m = J.ent.modo || (tactil0 ? 'tactil' : 'teclado'); const L = m === 'tactil' ? [['Palanca', 'Moverse; a fondo hacia delante, correr'], ['Arrastrar', 'Mirar, en la mitad derecha'], ['Espada', 'Atacar; mantener carga el tajo o tensa el arco'], ['Escudo', 'Bloquear; con el arco, apuntar. Con el escudo en alto, atacar da un empujón'], ['Flecha lateral', 'Esquivar'], ['Salto', 'Saltar y trepar'], ['Agacharse', 'Ir en sigilo'], ['Puñal', 'Puñalada rápida o eliminar en silencio'], ['Arco o espada, arriba', 'Cambiar de arma al instante'], ['Odre', 'Beber vino'], ['Ondas', 'Silbar a un guardia; en la batalla, mandar: se enciende y tocas dónde. Otro toque y vuelven contigo']] : m === 'mando' ? [['Palancas', 'Moverse y mirar'], ['L3', 'Correr'], ['R3', 'Agacharse'], ['A', 'Saltar y trepar'], ['B', 'Esquivar'], ['X', 'Usar'], ['RT', 'Atacar; mantener carga el tajo o tensa el arco'], ['LT', 'Bloquear o apuntar; con escudo, LT y RT dan un empujón'], ['RB', 'Puñal: golpe rápido o eliminar en silencio'], ['Y', 'Alternar espada y arco'], ['LB', 'Beber vino'], ['↓', 'Silbar a un guardia; en la batalla, mandar: se enciende, apuntas y RT ordena']] : [['W A S D', 'Moverse'], ['Ratón', 'Mirar'], ['Mayús', 'Correr'], ['C', 'Agacharse'], ['Espacio', 'Saltar y trepar'], ['Q', 'Esquivar'], ['E', 'Usar'], ['Clic', 'Atacar; mantener carga el tajo o tensa el arco'], ['Clic derecho', 'Bloquear o apuntar; con escudo, añade un clic para dar un empujón'], ['F', 'Puñal: golpe rápido o eliminar en silencio'], ['Rueda o Tab', 'Alternar espada y arco (1 y 2, directo)'], ['R', 'Beber vino'], ['G', 'Silbar a un guardia; en la batalla, mandar: se enciende, apuntas y un clic ordena. Otra vez G y vuelven'], ['M', 'Quitar el sonido'], ['Esc', 'Pausa']]; $('teclas').replaceChildren(...L.flatMap(([a, b]) => { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; return [x, y]; })); }
function muestraVictoria(j) {
  const c = j.cuenta, m = Math.floor(c.t / 60), s = Math.floor(c.t % 60), tres = j.M.n === 3, dos = j.batalla && !tres, t = `${m} min ${String(s).padStart(2, '0')} s`; $('v-tit').textContent = tres ? 'Seis bancos vacíos' : dos ? 'Troya ha caído' : 'Las puertas están abiertas'; $('v-canto').textContent = `Fin del canto ${tres ? 'tercero' : dos ? 'segundo' : 'primero'}`; $('b-canto').hidden = tres; $('b-canto').textContent = `Seguir con el canto ${dos ? 'tercero' : 'segundo'}`; $('b-canto').classList.toggle('pral', !tres); $('b-portada').classList.toggle('pral', tres);
  $('v-datos').replaceChildren(...(tres ? [['Tiempo', t], ['Cícones abatidos por ti', c.bajas], ['Por tus hombres', c.ayudas || 0], ['Carros detenidos', c.carros || 0], ['Naves salvadas', `${3 - (c.naves || 0)} de 3`], ['Hombres perdidos', c.perdidos], ['Caídas', c.muertes]] : dos ? [['Tiempo', t], ['Troyanos abatidos por ti', c.bajas], ['Por tus hombres', c.ayudas || 0], ['Órdenes dadas', c.ordenes], ['Golpes desviados', c.paradas], ['Hombres perdidos', c.perdidos], ['Caídas', c.muertes]] : [['Tiempo', t], ['Troyanos abatidos', c.bajas], ['En silencio', c.sigilo], ['Golpes desviados', c.paradas], ['Flechas disparadas', c.flechas], ['Veces descubierto', c.alarmas], ['Caídas', c.muertes]]).flatMap(([a, b]) => { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; return [x, y]; }));
  $('v-retos').replaceChildren(...(tres ? [['No pierdas a ningún hombre', !c.perdidos], ['Que no arda del todo ninguna nave', !c.naves], ['Detén tres carros', (c.carros || 0) >= 3], ['Que no te atropelle ningún carro', !c.atropellos], ['Termina sin caer', c.muertes === 0]] : dos ? [['No pierdas a ningún hombre', !c.perdidos], ['Que no caiga ningún estandarte', !c.estandartes], ['Desvía diez golpes', c.paradas >= 10], ['Derriba a cinco con el escudo', (c.escudazos || 0) >= 5], ['Termina sin caer', c.muertes === 0]] : [['Que nadie te descubra antes de la señal', c.sinAlarma], ['Elimina a seis guardias en silencio', c.sigilo >= 6], ['Cae desde lo alto sobre un guardia', c.aereos > 0], ['Salta desde la torre al carro de paja', c.salto], ['Termina sin caer', c.muertes === 0]]).map(([q, ok]) => { const d = document.createElement('div'); d.className = ok ? 'si' : 'no'; d.textContent = q; return d; })); abre('victoria');
}
const guardaOp = () => { guarda.pon('opciones', op); if (!J) return; J.ent.sens = op.sens; J.ent.invertir = op.invertir === true || op.invertir === 'true'; J.dif = DIF[op.dificultad]; J.son.nivel(op.volumen); J.voces.on = op.voces !== false; if (!J.voces.on) J.voces.calla(); };
// Con el móvil en vertical la partida espera; al volver a horizontal, sigue sola.
const vertical = matchMedia('(orientation:portrait) and (max-width:640px)');
function giro() { const v = vertical.matches && !J.escenaMenu && !J.enVertical && (tactil0 || J.ent.modo === 'tactil'); if (!v && $('girar').hidden) return; $('girar').hidden = !v; if (v && !J.pausado) { J.pausado = J.girado = true; J.ent.suelta(); J.son.ctx?.suspend?.(); } else if (!v && J.girado) { J.girado = false; J.pausado = false; J.son.ctx?.resume?.(); } }
function ajusta() { J.tamano(); giro(); if (J.pausado) J.dibuja(); }
function menus() {
  const pantalla = () => J.pantalla.vuelve(), c = (id, f) => $(id).addEventListener('click', (e) => { e.preventDefault(); J.son.arranca(); guardaOp(); pantalla(); f(); giro(); });
  J.pantalla = new Pantalla($('pantalla'), { quiere: guarda.lee('pantalla', tactil0), guarda: (v) => guarda.pon('pantalla', v), alCambiar: () => { ajusta(); setTimeout(ajusta, 120); setTimeout(ajusta, 500); } }); Object.defineProperty(J.pantalla, 'tactil', { get: () => tactil0 || J.ent.modo === 'tactil' });
  $('b-gira').hidden = !J.pantalla.puede; c('b-gira', () => { J.pantalla.pon(true); J.pantalla.entra(); }); $('b-vertical').addEventListener('click', () => { J.enVertical = true; giro(); });
  c('b-nueva', () => { cierra(); $('saltar').hidden = false; J.empieza(0); }); c('b-canto2', () => { cierra(); $('saltar').hidden = false; J.empieza(4); }); c('b-canto3', () => { cierra(); $('saltar').hidden = false; J.empieza(9); }); c('b-canto', () => { cierra(); J.empieza(J.batalla ? 9 : 4); }); c('b-sigue', () => { cierra(); $('saltar').hidden = false; J.continua(); }); for (const q of document.querySelectorAll('[data-abre]')) q.addEventListener('click', () => abre(q.dataset.abre)); for (const q of document.querySelectorAll('[data-atras]')) q.addEventListener('click', () => abre(vuelve));
  c('b-seguir', () => J.pausa(false)); c('b-punto', () => { J.pausado = false; J.son.ctx?.resume?.(); if (J.cine.activa) { cierra(); return; } cierra(); J.reintenta(); }); c('b-salir', () => { J.pausado = false; J.son.ctx?.resume?.(); if (J.cine.activa) { J.cine.alFin = null; J.cine.salta(); } J.hud.cine(false); J.menuEscena(); $('hud').hidden = true; actualizaPortada(); abre('portada'); }); c('reintenta', () => J.reintenta()); c('b-otra', () => { cierra(); J.empieza(J.M.n === 3 ? 9 : J.batalla ? 4 : 0); }); c('b-portada', () => { J.menuEscena(); $('hud').hidden = true; actualizaPortada(); abre('portada'); }); c('saltar', () => J.cine.salta());
  $('opciones').addEventListener('click', (e) => { const b = e.target.closest('[data-op]'); if (b) { const v = b.dataset.v; op[b.dataset.op] = v === 'true' ? true : v === 'false' ? false : v; guardaOp(); pintaOpciones(); } }); $('o-sens').addEventListener('input', (e) => { op.sens = +e.target.value; guardaOp(); }); $('o-vol').addEventListener('input', (e) => { op.volumen = +e.target.value; guardaOp(); });
}
const nombrePunto = (f, h) => NOMBRES[f] + (h?.n ? ' · ' + h.n : '');
function actualizaPortada() { const p = guarda.lee('punto', null), h = p && p.f >= 0 && NOMBRES[p.f]; $('b-sigue').hidden = !h; $('b-sigue').classList.toggle('pral', !!h); $('b-nueva').classList.toggle('pral', !h); if (h) $('b-sigue').textContent = 'Continuar: ' + nombrePunto(p.f, p.h); }

async function arranca() {
  const barra = $('carga').querySelector('i span'), txt = $('carga').querySelector('small'); const prueba = document.createElement('canvas').getContext('webgl2'); if (!prueba) { txt.textContent = 'Este navegador no puede mostrar gráficos 3D (WebGL 2). Prueba con uno más reciente.'; return; } prueba.getExtension('WEBGL_lose_context')?.loseContext();
  for (const f of ['400 15px Neo', '700 14px Neo']) document.fonts?.load(f).catch(() => {}); // las usa el lienzo de la interfaz
  J = new Juego($('lienzo')); J.calPedida = op.calidad; await J.carga((p, t) => { barra.style.width = Math.round(p * 100) + '%'; if (t) txt.textContent = t; }); guardaOp(); menus(); J.ent.montaTactil($('tactil')); J.ent.alCambiar = (m) => { document.body.classList.toggle('tactil', m === 'tactil'); $('tactil').hidden = m !== 'tactil'; if (J.hud.tPis > 1) J.hud.ensena(J.hud.pid); }; if (tactil0) J.ent.usa('tactil'); J.ent.alSoltar = () => { if (!J.pausado && !J.cine.activa) J.pausa(true); };
  addEventListener('resize', ajusta); addEventListener('orientationchange', () => setTimeout(ajusta, 250)); vertical.addEventListener?.('change', giro); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!J.escenaMenu && !J.pausado && J.jug.vivo) J.pausa(true); else J.son.ctx?.suspend?.(); } else if (!J.pausado) J.son.ctx?.resume?.(); }); addEventListener('keydown', (e) => { if (J.cine.activa && J.saltable && !J.pausado && (e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); J.cine.salta(); } else if (J.pausado && !J.viajando && e.code === 'Escape' && !e.repeat) { if ($('pausa').hidden) abre('pausa'); else J.pausa(false); } });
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
window.lista = arranca().then(() => { if (!Q.has('mudo')) setTimeout(() => J.voces.carga(), 250); return 'ok'; }).catch((e) => { console.error(e); $('carga').querySelector('small').textContent = 'No se ha podido cargar el juego: ' + (e?.message || e); return 'error ' + (e?.stack || e); });
