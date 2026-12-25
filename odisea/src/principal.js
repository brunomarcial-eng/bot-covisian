// Arranque y bucle del juego: une mundo, jugador, guardia, guion, imagen y sonido.
import * as THREE from '../vendor/three.min.js';
import { Pantalla } from './nucleo/pantalla.js';
import { creaMundo } from './mundo/mundo.js';
import { creaIsmaro, baseNav } from './mundo/ismaro.js';
import { creaLoto } from './mundo/loto.js';
import { creaCiclope } from './mundo/ciclope.js';
import { creaOdre } from './mundo/odre.js';
import { creaCirce } from './mundo/circe.js';
import { cargaFieras } from './personajes/fieras.js';
import { XE, XM } from './mundo/telepilo.js';
import { Imagen, CALIDADES } from './graficos/imagen.js';
import { uMundo } from './graficos/materiales.js';
import { cargaPiezas, uGlobal } from './personajes/modelo.js';
import { cargaJabalies } from './personajes/jabali.js';
import { cargaCiclope } from './personajes/ciclope.js';
import { cargaRebano } from './personajes/rebano.js';
import { cargaSiervos } from './personajes/siervo.js';
import { cargaRopas } from './personajes/ropas.js';
import { cargaRopas7 } from './personajes/ropas7.js';
import { cargaCorceles } from './personajes/corcel.js';
import { Entrada } from './nucleo/entrada.js';
import { Sonido } from './nucleo/sonido.js';
import { Voces, QUIEN } from './nucleo/voces.js';
import { limita, mezcla, acerca, difAng, suave, ruido1 } from './nucleo/mates.js';
import { Nav } from './juego/nav.js';
import { Jugador } from './juego/jugador.js';
import { Brazos } from './juego/brazos.js';
import { Proyectiles, adelanta } from './juego/flechas.js';
import { Efectos } from './juego/efectos.js';
import { Vado } from './juego/vado.js';
import { Interfaz } from './juego/interfaz.js';
import { Cine } from './juego/cine.js';
import { Guion, prologo, NOMBRES, cantoDe, ORDINAL, INICIO } from './juego/guion.js';
import { Guardia } from './juego/guardia.js';
import { Tropa } from './juego/tropa.js';
import { Ordenes } from './juego/ordenes.js';
import { arenga } from './juego/cine.js';
import { desembarco } from './juego/cine3.js';
import { tempestad } from './juego/cine4.js';
import { arribada } from './juego/cine5.js';
import { flotante } from './juego/cine6.js';
import { arribo } from './juego/cine7.js';
import { Lestrigon } from './juego/lestrigon.js';
import { Fiera } from './juego/jabali.js';
import { Bravo, Venado, Cerdo } from './juego/manada.js';
import { Perro, Res } from './juego/rebano.js';
import { Carro } from './juego/carro.js';
import { Haces } from './graficos/haces.js';
import { uBlason } from './graficos/blasones.js';
import { Memoria } from './nucleo/memoria.js';
import { Laureles, RETOS, GLORIA, DONES, TOPE, AQUILES, cuenta, deGloria, topeDe } from './juego/laureles.js';

const $ = (id) => document.getElementById(id), Q = new URLSearchParams(location.search);
const guarda = { lee(k, d) { try { return JSON.parse(localStorage.getItem('odisea.' + k)) ?? d; } catch { return d; } }, pon(k, v) { try { localStorage.setItem('odisea.' + k, JSON.stringify(v)); } catch { /* sin almacenamiento: se juega igual */ } } };
const DIF = { relato: { vista: 0.68, ritmo: 0.86, dano: 0.55, punteria: 1.7, tropa: 1.35 }, guerra: { vista: 1, ritmo: 1, dano: 1, punteria: 1, tropa: 1 } };
const tactil0 = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window && !matchMedia('(pointer:fine)').matches, mano = tactil0 ? 'tactil' : 'raton';
const mem = new Memoria(), op = { calidad: 'auto', sens: 1, volumen: 1, voces: true, invertir: false, dificultad: 'guerra' }, tomaOp = () => { const { t, ...o } = mem.d.op[mano] || {}; void t; Object.assign(op, o); }; tomaOp(); mem.conecta(); const lau = new Laureles(mem);
function calidadAuto() { const n = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4; if (tactil0) return /iPhone|iPad|Macintosh/.test(navigator.userAgent) || (n >= 8 && m >= 6) ? 'media' : 'baja'; return n >= 8 && m >= 8 ? 'alta' : n >= 4 ? 'media' : 'baja'; }

class Juego {
  constructor(lienzo) {
    this.lienzo = lienzo; this.calN = Q.get('cal') || (op.calidad === 'auto' ? calidadAuto() : op.calidad); this.cal = { ...CALIDADES[this.calN] }; uBlason.tam = this.cal.tex / 2; this.dif = DIF[op.dificultad] || DIF.guerra;
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('prueba') }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap; this.r.info.autoReset = false;
    this.cam = new THREE.PerspectiveCamera(66, 1, 0.05, 1400); this.fov = 66; this.t = 0; this.guardias = []; this.carros = []; this.cuerpos = []; this.figurantes = []; this.lucesDin = []; this._luz = {}; this.bloqueo = true; this.pausado = false; this.fundido = 0; this.noche = true; this.tFreno = 0; this.usoP = 0; this.tension = 0; this.exp = 1.5; this.puerta = 0; this.cupoRuta = 2; this.citas = []; this.turnos = []; this.escenaMenu = true; this.batalla = false; this.turnosT = new Set(); this.don = lau.efecto; this.cuentaNueva();
  }
  // desde: por qué misión se empezó. Hay retos que solo valen si se juega el canto entero
  cuentaNueva(desde = 0) { this.hechos = null; this.tReto = 0; this.cuenta = { desde, flechas: 0, paradas: 0, dano: 0, golpes: 0, esquivas: 0, sigilo: 0, aereos: 0, bajas: 0, alarmas: 0, muertes: 0, salto: false, ordenes: 0, perdidos: 0, t: 0 }; }
  async carga(avisa) {
    await cargaPiezas(); const M = this.M = await creaMundo(this.r, this.cal, (p, t) => avisa(p * 0.86, t)); M.uHorno = uMundo.uHorno; this.col = M.col; this.horno = M.horno; this.cielo = M.cielo; avisa(0.88, 'Despertando a la guardia'); await new Promise((r) => setTimeout(r));
    this.nav = new Nav(M.col); this.avisa = null; for (const h of M.hojas) h.col.activa = true; for (const c of M.vientre.cajas) c.activa = false; M.vientre.tapa.activa = false; this.nav.construye(); M.nav = this.nav; this.mundos = { 1: M }; this.ent = new Entrada(this.lienzo); this.son = new Sonido(); this.voces = new Voces(this.son); this.voces.permiso = () => !!this.cine?.activa; this.hud = new Interfaz(this); this.jug = new Jugador(this); this.brazos = new Brazos(this); this.tomaDones(); this.flechas = new Proyectiles(this, M.escena); this.fx = new Efectos(M.escena); this.vado = new Vado(this, M.escena); this.haces = new Haces(M.caballo); this.im = new Imagen(this.r, this.cal); this.cine = new Cine(this); this.tropa = new Tropa(this); this.ordenes = new Ordenes(this, M.escena); this.guion = new Guion(this); this.guion.guerra.sale();
    if (!Q.has('mudo')) await this.son.fabrica((p) => avisa(0.89 + 0.10 * p, 'Afinando la lira')); this.tamano(); this.menuEscena(); avisa(1, 'Listo');
  }
  // ------------------------------------------------------------ escenarios
  // Cada isla se levanta la primera vez que hace falta. Troya se queda siempre; de las islas, solo una a la vez en memoria
  suelta(n) { const M = this.mundos[n]; if (!M) return; if (this.M === M) this.usaMundo(1); delete this.mundos[n]; this.guion[{ 3: 'saqueo', 4: 'loto', 5: 'cueva', 6: 'vientos', 7: 'hechizo' }[n]] = null; M.raiz.removeFromParent(); M.raiz.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
  async levanta(n, avisa = () => {}) {
    if (n < 3 || this.mundos[n]) return; for (const k of [3, 4, 5, 6, 7]) this.suelta(k); if (n === 3) return this.levantaIsmaro(avisa); if (n === 5) return this.levantaCiclope(avisa); if (n === 6) return this.levantaOdre(avisa); if (n === 7) return this.levantaCirce(avisa);
    await cargaJabalies(); const M = await creaLoto(this.mundos[1], this.r, this.cal, avisa), nav = new Nav(M.col, -46, 46, -123, 60, 0.5, M.bases); avisa(0.96, 'Contando a los hombres'); await new Promise((r) => setTimeout(r)); nav.construye(); nav.moja(M.agua); M.nav = nav; M.raiz.visible = false; this.mundos[4] = M;
  }
  async levantaIsmaro(avisa) { await cargaCorceles(); const M = await creaIsmaro(this.mundos[1], this.r, this.cal, avisa), nav = new Nav(M.col, -46, 46, -79, 60, 0.5, baseNav); avisa(0.96, 'Formando a los hombres'); await new Promise((r) => setTimeout(r)); for (const h of M.hojas) h.col.activa = false; nav.construye(); for (const h of M.hojas) h.col.activa = true; nav.repasa(-3, 3, -21, -18.5); M.nav = nav; M.raiz.visible = false; this.mundos[3] = M; }
  async levantaCiclope(avisa) { await Promise.all([cargaCiclope(), cargaRebano(), cargaSiervos()]); const M = await creaCiclope(this.mundos[1], this.r, this.cal, avisa), nav = new Nav(M.col, -32, 32, -70, 56, 0.5, M.bases); avisa(0.96, 'Contando a los hombres'); await new Promise((r) => setTimeout(r)); nav.construye(); M.nav = nav; avisa(0.98, 'Afinando el rugido'); await this.son.ciclope(); M.raiz.visible = false; this.mundos[5] = M; }
  async levantaOdre(avisa) {
    await Promise.all([cargaRopas(), cargaSiervos()]); const M = await creaOdre(this.mundos[1], this.r, this.cal, avisa); avisa(0.94, 'Contando a los hombres'); await new Promise((r) => setTimeout(r));
    M.navs = { puerto: new Nav(M.col, -14, 42, -80, 64, 0.5, M.bases), eolia: new Nav(M.col, XE - 26, XE + 26, -22, 34, 0.5, M.bases), mar: new Nav(M.col, XM - 4, XM + 4, -12, 12, 0.4, M.bases) }; for (const q of Object.values(M.navs)) q.construye(); M.nav = M.navs.eolia; avisa(0.98, 'Afinando el rugido'); await this.son.ciclope(); M.raiz.visible = false; this.mundos[6] = M;
  }
  async levantaCirce(avisa) {
    await Promise.all([cargaFieras(), cargaJabalies(), cargaRebano(true), cargaSiervos(), cargaRopas(), cargaRopas7()]); const M = await creaCirce(this.mundos[1], this.r, this.cal, avisa), nav = new Nav(M.col, -47, 43, -121, 55, 0.5, M.bases); avisa(0.94, 'Contando a los hombres'); await new Promise((r) => setTimeout(r));
    M.casa.abre(1); M.corral.cancela.pon(1); nav.construye(); M.casa.abre(0); M.corral.cancela.pon(0); M.nav = nav; avisa(0.98, 'Escuchando a los lobos'); await this.son.ciclope(); await this.son.fieras(); M.raiz.visible = false; this.mundos[7] = M;
  }
  usaMundo(n) { const M = this.mundos[n]; if (this.M === M) return; this.guion.borra(); this.guion.guerra.sale(); const V = this.M; V.raiz.visible = false; V.raiz.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); this.M = M; M.raiz.visible = true; this.col = M.col; this.horno = M.horno; this.nav = M.nav; this.cielo.mar = M.mar; uMundo.uCueva.value.set(...(M.cueva || [0, 0, 0, 0])); M.fuego.pon(M.llamas); if (this.cielo.actual) this.cielo.aplica(this.cielo.actual); }
  // Si se llega andando hasta los pies de alguien, aunque esté más alto (terrazas y cuestas de Ísmaro)
  alcanzable(g) { const { nav } = this; if (!g || this.M.n < 3) return false; const k = nav.i(g.p.x, g.p.z); return k >= 0 && !!nav.lib[k] && Math.abs(nav.h[k] - g.p.y) < 0.9; }
  tamano() { const w = innerWidth, h = innerHeight; this.im.tamano(w, h); this.hud.tamano(w, h); this.cam.aspect = w / h; this.fov = w < h ? 80 : 66; if (!this.cine.activa) this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); this.fx.u.uAlto.value = this.im.H; this.M.fuego.chispas.material.uniforms.uAlto.value = this.im.H; this.M.ceniza.paso(0, this.im.H); }
  menuEscena() { this.usaMundo(1); this.escenaMenu = true; this.bloqueo = true; this.guion.borra(); this.guion.guerra.sale(); this.guion.fase = -1; this.guion.luces(); this.noche = true; uMundo.uHorno.value = 1; this.cielo.pon('noche'); this.cielo.radioSombra(this.cal.radioSombra); this.M.caballo.position.set(0, 0, -61); this.M.caballo.rotation.set(0, 0, 0); this.brazos.sentado = 0; this.adentro = null; this.dentro = false; this.jug.nuevo(); this.jug.coloca(-9, 0, -44, Math.PI * 0.94); for (const o of [{ tipo: 'guardia', x: 1.9, z: -50.6, g: 0.55 }, { tipo: 'espada', x: 5.4, z: -48.4, g: -2.2 }]) { const g = new Guardia(this, o); g.estado = 'guion'; this.guardias.push(g); } this.son.estado('menu'); this.ambiente(); this.fundido = 0; }
  ambiente() { const s = this.son; s.bucle('viento', 0.26); s.bucle('grillos', 0.55); s.bucle('mar', 0.07); s.bucle('multitud', 0); s.bucle('ruedas', 0); s.bucle('puerta', 0); s.bucle('fuego', 0); }

  // ------------------------------------------------------------ partida
  // Quien habla en los subtítulos mueve la boca, si está en escena
  duraVoz(q, t) { return this.voces.dura(QUIEN[q], t) || 0; }
  dicen(q, t) {
    const cine = this.cine.activa; let m = { Odiseo: 'odiseo', Diomedes: 'diomedes', Epeo: 'epeo', 'Neoptólemo': 'neoptolemo', Troyano: 'aldeano', 'Deífobo': 'comandante', Menelao: 'menelao', Eufemo: 'eufemo', 'Marón': 'maron', Cautivo: 'cautivo', 'Euríloco': 'griegoB', Polites: 'griegoB', 'Elpénor': 'hechizado', Eolo: 'eolo', Heraldo: 'heraldo', Circe: 'circe', Hermes: 'hermes', 'Euríbates': 'euribates', Perimedes: 'perimedes', Macareo: 'vuelto', 'Anfíalo': 'vueltoB' }[q]; const V = this.voces; let h = null, v = QUIEN[q]; if (this.M.n === 7 && (q === 'Polites' || q === 'Elpénor')) m = q === 'Polites' ? 'polites' : 'elpenor';
    if (this.batalla && !cine) h = this.tropa.l.find((g) => g.nombre === q) || ((q === 'Deífobo' || q === 'Eufemo') && this.jefe) || null; if (!h && !cine && q === 'Capitán') h = this.jefe; if (q === 'Polifemo' || q === 'Antífates') h = cine ? this.gigante : this.guion.guerra.pol; const op = { tipo: 'dialogo', eco: this.adentro ? 0.25 : 0.5 }; if (h) { if (h.voz) v = h.voz; if (!this.cine.activa) Object.assign(op, h.cabeza(), { ref: 9, max: 90 }); }
    const d = V.di(v, t, op), s = d || Math.min(3, 0.3 + t.length * 0.055), b = d ? V.boca(v, t) : null; if (h) h.ani.habla(s, b); else if (m) { const c = this.cam.position, L = this.figurantes.filter((f) => f.per.nombre === m).sort((x, y) => Math.hypot(x.p.x - c.x, x.p.z - c.z) - Math.hypot(y.p.x - c.x, y.p.z - c.z)); L[0]?.ani.habla(s, b); } return d;
  }
  // Ísmaro se carga la primera vez que se pisa; mientras, la pantalla de carga
  // Prepara en la tarjeta gráfica todo lo que saldrá en el canto (también los carros) mientras se ve la pantalla de carga: así no hay tirones en plena batalla
  async calienta() {
    const M = this.M, c = this.cam, r = this.r; try {
      const w = (M.tibio ||= M.n === 7 ? jauria(this) : M.n === 6 ? gigantes(this) : M.n === 5 ? majada(this) : M.n === 4 ? bicho(this) : new Carro(M.raiz, this.col, { capas: ['negro', 'tordo'] })); w.pon(2, 14, 0.5); w.ver(true); c.up.set(0, 1, 0); if (M.n === 7) { c.position.set(0, M.altura(0, 37) + 1.8, 37); c.lookAt(-0.5, M.altura(0, 30) + 0.8, 30); } else if (M.n === 6) { c.position.set(24, 17.5, 22); c.lookAt(23, 16.5, 0); } else { c.position.set(0, 3.2, 27); c.lookAt(0, 1, 0); } c.updateMatrixWorld();
      if (r.compileAsync) { r.setRenderTarget(this.im.rt); const p = r.compileAsync(M.escena, c); r.setRenderTarget(null); await Promise.race([p.catch(() => {}), new Promise((z) => setTimeout(z, 15000))]); }
      this.dibuja(); w.ver(false); // el carro se queda guardado, invisible, para que sus materiales sigan listos
    } catch (e) { console.warn('calienta', e); r.setRenderTarget(null); M.tibio?.ver(false); }
  }
  async viaja(n) {
    if (this.mundos[n]) { this.usaMundo(n); return true; } const V = VIAJES[n]; const c = $('carga'), b = c.querySelector('i span'), t = c.querySelector('small'); b.style.width = '0%'; t.textContent = V.rumbo; { const f = c.querySelector('p, b, h1, h2, blockquote'); if (f) f.innerHTML = V.lema; } c.classList.remove('fuera'); this.pausado = this.viajando = true; await new Promise((r) => setTimeout(r, 60));
    try { await this.levanta(n, (p, q) => { b.style.width = Math.round(p * 100) + '%'; if (q) t.textContent = q; }); } catch (e) { console.error(e); t.textContent = `No se ha podido cargar ${V.sitio}: ` + (e?.message || e) + '. Vuelve a cargar la página; tu avance está guardado.'; return false; }
    this.usaMundo(n); b.style.width = '98%'; t.textContent = V.fin; await new Promise((r) => setTimeout(r, 30)); await this.calienta();
    this.pausado = this.viajando = false; if (!document.hidden) this.son.ctx?.resume?.(); c.classList.add('fuera'); return true;
  }
  async empieza(fase) {
    this.fasePunto = Math.max(0, fase); this.hito = null; if (fase < 9) { this.usaMundo(1); this.arranca(fase); return true; } const n = cantoDe(fase); if (this.viajando || !await this.viaja(n)) return false;
    if (fase !== INICIO[n]) { this.arranca(fase); return true; } this.escenaMenu = false; this.pausado = false; this.arma0 = null; this.cuentaNueva(fase); this.hud.vistas.clear(); this.guion.borra(); this.guion.fase = -1; const S = this.guion.guerra; S.decora(fase); this.brazos.per.raiz.visible = true; this.punto(fase, { cine: 1 }); this.ent.enJuego = false; this.cine.empieza((n === 7 ? arribo : n === 6 ? flotante : n === 5 ? arribada : n === 4 ? tempestad : desembarco)(this, S), () => { this.punto(fase); this.guion.prepara(fase); this.hud.rotulo(NOMBRES[fase], 'Canto ' + ORDINAL[n], 3.8); this.entraJuego(); }); return true;
  }
  arranca(fase) { this.escenaMenu = false; this.pausado = false; this.arma0 = null; if (fase <= 0) { this.cuentaNueva(); this.hud.vistas.clear(); this.guion.borra(); this.guion.guerra.sale(); this.guion.luces(); this.guion.fase = -1; this.brazos.per.raiz.visible = true; this.punto(0, { cine: 1 }); this.cine.empieza(prologo(this), () => { this.punto(0); this.guion.prepara(0); this.hud.rotulo('El vientre del caballo', 'Canto primero', 3.6); this.entraJuego(); }); this.ent.enJuego = false; } else if (fase === 4) { this.cuentaNueva(4); this.hud.vistas.clear(); this.guion.borra(); this.guion.fase = -1; this.guion.guerra.entra(); this.guion.guerra.luces(4); this.brazos.per.raiz.visible = true; this.punto(4, { cine: 1 }); this.ent.enJuego = false; this.cine.empieza(arenga(this), () => { this.punto(4); this.guion.prepara(4); this.hud.rotulo(NOMBRES[4], 'Canto segundo', 3.8); this.entraJuego(); }); } else { this.cuentaNueva(fase); this.hud.vistas.clear(); this.punto(fase); this.guion.prepara(fase); if (this.cine.activa) return; this.bloqueo = false; this.hud.cine(false); this.hud.rotulo(NOMBRES[fase], fase === 1 ? 'Troya, medianoche' : fase > 4 ? 'Canto ' + ORDINAL[cantoDe(fase)] : 'La noche avanza', 3); this.entraJuego(); } }
  entraJuego() { this.ent.enJuego = true; this.ent.suelta(); this.fundido = 1; this.tEntra = 0; if (this.ent.modo !== 'tactil') this.ent.captura(); }
  // ------------------------------------------------------------ autoguardado
  // El punto es la fase y, dentro de ella, el último hito (h) con lo justo para rehacer el mundo: h.n, su nombre;
  // h.fl y h.vi, flechas y vino que se tenían; h.cine, una cinemática por ver (1: la que abre el canto). f = -1: nada que continuar
  punto(f, h = null) { const k = JSON.stringify([f, h]), nuevo = k !== this.kPunto, n = this.fasePunto >= 0 ? cantoDe(this.fasePunto) : 0; if (n && (f < 0 || cantoDe(f) > n)) mem.acaba(n); this.kPunto = k; this.fasePunto = f; this.hito = h; this.anota(); if (nuevo && f >= 0) this.hud.guardado(); }
  logra(h) { const j = this.jug; if (j.vivo) this.punto(this.guion.fase, { fl: j.flechas, vi: j.vino, ...h }); }
  anota() { const f = this.fasePunto; if (f >= 0) mem.apunta(cantoDe(f), { f, h: this.hito, c: this.cuenta }); else mem.apunta(0, { f: -1 }); }
  hitoDe(f) { return this.fasePunto === f && this.hito && this.hito.cine !== 1 ? this.hito : null; }
  repone(h) { const j = this.jug; if (h) { j.flechas = Math.max(j.flechas, h.fl || 0); j.vino = Math.max(j.vino, h.vi || 0); } }
  // Desde la portada: al último punto guardado, el de la partida o el de un canto, sin volver a ver lo ya visto
  async continua(n = 0) {
    const p = n ? deCanto(n) : mem.d.punto, f = p?.f >= 0 ? p.f : INICIO[n], h = p?.h || null; if (!(p?.f >= 0) || h?.cine === 1) return this.empieza(f);
    if (f < 9) this.usaMundo(1); else if (this.viajando || !await this.viaja(cantoDe(f))) return false; this.escenaMenu = false; this.pausado = false; this.arma0 = null; this.cuentaNueva(f); if (p.c) Object.assign(this.cuenta, { desde: INICIO[cantoDe(f)] }, p.c); this.brazos.per.raiz.visible = true; this.fasePunto = f; this.hito = h; this.kPunto = JSON.stringify([f, h]); if (n) this.anota();
    this.guion.prepara(f); if (this.cine.activa) return true; this.bloqueo = false; this.hud.cine(false); this.hud.rotulo(NOMBRES[f], h?.n ? h.n[0].toUpperCase() + h.n.slice(1) : `Canto ${ORDINAL[cantoDe(f)]}`, 3); this.entraJuego(); return true;
  }
  alMorir() { this.cuenta.muertes++; this.anota(); $('fin').querySelector('b').textContent = this.finDe || 'Has caído'; this.finDe = null; $('fin-p').textContent = 'Vuelves a: ' + nombrePunto(this.fasePunto, this.hito); this.son.estado('nada'); this.son.toca('alerta', { vol: 0.5, tono: 0.6 }); this.ent.libera(); this.luego(1.5, () => { if (!this.jug.vivo) { $('fin').hidden = false; void $('fin').offsetWidth; $('fin').classList.add('on'); $('reintenta').focus({ preventScroll: true }); } }); }
  reintenta() { $('fin').classList.remove('on'); setTimeout(() => { if (this.jug.vivo) $('fin').hidden = true; }, 400); this.arma0 = this.jug.arma === 'arco' || this.jug.vuelve ? 'arco' : 'espada'; this.guion.prepara(Math.max(0, this.fasePunto || 0)); if (this.cine.activa) return; this.bloqueo = false; this.entraJuego(); }
  victoria() { this.ent.enJuego = false; this.ent.libera(); this.bloqueo = true; this.fundido = 1; muestraVictoria(this); }
  pausa(si) { if (this.pausado === si || this.escenaMenu) return; if (si && !this.jug.vivo) return; this.pausado = si; this.ent.enJuego = !si && !this.cine.activa; this.ent.suelta(); this.marcaJuego(); if (si) { this.ent.libera(); this.son.ctx?.suspend?.(); $('p-nota').textContent = this.fasePunto >= 0 ? 'Guardado en: ' + nombrePunto(this.fasePunto, this.hito) : ''; abre('pausa'); } else { this.son.ctx?.resume?.(); cierra(); if (!this.cine.activa) this.ent.captura(); } }

  marcaJuego() { const si = !this.escenaMenu && !this.pausado && !this.bloqueo && this.jug.vivo; if (si !== this._juega) { this._juega = si; document.body.classList.toggle('juega', si); } }
  // ------------------------------------------------------------ servicios para las demás piezas
  luego(s, f) { this.citas.push({ t: s, f, cine: this.cine.activa }); } // como setTimeout, pero en tiempo de juego: respeta la pausa, espera a que acabe la cinemática y se anula al reintentar
  ruido(x, y, z, r, tipo) { if (this.dentro) return; for (const g of this.guardias) g.oye(x, y, z, r, tipo); }
  frena(s) { this.tFreno = Math.max(this.tFreno, s); }
  // Hacia dónde tirar para dar a un carro en marcha. d0: hacia dónde se mira; max: cuánto se corrige como mucho
  adelanto(o, vel, gr, d0, max) {
    let m = null; for (const c of this.carros) { if (!c.activo) continue; const v = { x: Math.sin(c.carro.g) * c.carro.v, z: Math.cos(c.carro.g) * c.carro.v }; for (const b of c.bultosC()) { if (b.r === 0.30) continue; const q = adelanta(o, b, v, vel, gr), dx = q.x - o.x, dy = q.y - o.y, dz = q.z - o.z, l = Math.hypot(dx, dy, dz); if (l < 1 || l > 46) continue; const d = [dx / l, dy / l, dz / l], a = d0 ? Math.acos(limita(d[0] * d0[0] + d[1] * d0[1] + d[2] * d0[2], -1, 1)) : 0; if (max !== undefined && a > max) continue; const s = a + l * 0.002; if (!m || s < m.s) m = { s, a, d, q, b, c, l }; } } return m;
  }
  objetivo(ju, alc, arco) { let m = null; for (const g of this.guardias) { if (g.estado === 'muerto' || (g.estado === 'guion' && !g.atacable) || Math.abs(g.p.y - ju.p.y) > 1.6) continue; const gp = g.blanco ? g.blanco(ju.p) : g.p, dx = gp.x - ju.p.x, dz = gp.z - ju.p.z, d = Math.hypot(dx, dz), ang = Math.atan2(dx, dz); if (d > alc || Math.abs(difAng(ju.g, ang)) > arco) continue; if (!m || d < m.d) m = { g, d, ang }; } return m; }
  fichas(g) { return g.k.jefe || g.bando === 'g' || this.turnos.includes(g) || this.turnosT.has(g); }
  empujaGuardias(p, r) { for (const g of this.guardias) { if (g.estado === 'muerto' || g.estado === 'preso' || Math.abs(g.p.y - p.y) > 1.5) continue; for (const o of g.apoyos?.() || g.bultos?.() || [g.p]) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), q = r + (o.r ?? 0.34); if (d < q && d > 1e-3) { p.x += dx / d * (q - d); p.z += dz / d * (q - d); } } } if (this.batalla) for (const g of this.tropa.l) { if (!g.vivo || Math.abs(g.p.y - p.y) > 1.5) continue; const dx = g.p.x - p.x, dz = g.p.z - p.z, d = Math.hypot(dx, dz), q = r + 0.42; if (d < q && d > 1e-3) { g.vx += dx / d * (q - d) * 9; g.vz += dz / d * (q - d) * 9; } } }
  apaga(a) { if (!a.luz.on) return; this.horno.enciende(a.luz, false); this.son.toca('apagar', { x: a.x, y: a.y, z: a.z, vol: 0.9 }); this.ruido(a.x, a.y, a.z, 4.5); this.cuenta.fuegos = (this.cuenta.fuegos || 0) + 1; }
  alDescubrir() { this.cuenta.alarmas++; this.son.toca('alerta', { vol: 0.7 }); this.hud.aviso('Te han descubierto'); this.hud.pista('combate'); this.hud.pista('esquiva'); }
  alCuerpo() { this.son.toca('alerta', { vol: 0.4, tono: 0.8 }); this.hud.aviso('Han encontrado un cuerpo'); }
  // En qué canto estamos; el primero y el segundo comparten escenario
  get canto() { return this.M.n > 2 ? this.M.n : this.batalla ? 2 : 1; }
  tomaDones() { this.don = lau.efecto; this.brazos?.dora(this.don.aquiles); }
  // Los retos que consisten en hacer algo se celebran en el momento
  retos(dt) {
    if ((this.tReto -= dt) > 0) return; this.tReto = 0.4; const n = this.canto, c = this.cuenta, ya = lau.de(n)?.r || [], l = RETOS[n].map((q, i) => q.de === 99 && q.ok(c) ? i : -1).filter((i) => i >= 0); if (!this.hechos) this.hechos = new Set(l);
    for (const i of l) if (!this.hechos.has(i)) { this.hechos.add(i); this.gloria(25, 'Reto cumplido'); this.hud.aviso(RETOS[n][i].t + (ya[i] ? '' : ': un laurel'), 3); this.son.toca('choque', { vol: 0.4, tono: 1.6 }); }
    if (c.t > 40 && !guarda.lee('visto.laureles', false)) { guarda.pon('visto.laureles', true); this.hud.pista('laureles'); }
  }
  // La gloria es lo que queda: cuanto mejor la hazaña, más suma
  gloria(n, t = '') { this.cuenta.gloria = (this.cuenta.gloria || 0) + n; this.hud.masGloria(n, t); }
  alCaer(g, o) { if (g.bando === 'g') return; if (o.de) this.cuenta.ayudas = (this.cuenta.ayudas || 0) + 1; else { this.gloria(g.k.jefe ? 150 : o.brutal ? 40 : o.sigilo ? 25 : 10, o.brutal ? 'Golpe brutal' : ''); this.cuenta.bajas++; if (this.batalla) this.tropa.anima(0.07); } if (this.batalla && !this.cine.activa && Math.random() < 0.45) { const c = Math.random() < 0.35 && this.guardias.find((q) => q !== g && q.vivo && q.estado === 'combate' && Math.hypot(q.p.x - g.p.x, q.p.z - g.p.z) < 9); this.luego(0.45, () => (c && c.vivo ? c.di('baja') : this.tropa.dice(o.de ? 'mata' : 'bien'))); } if (o.sigilo) { this.cuenta.sigilo++; if (o.aereo) this.cuenta.aereos++; } this.guion.alCaer(g); }
  refuerzos(q) { const ju = this.jug, l = [[-14.4, -24], [14.4, -32], [0, -77], [-17.5, -77], [0.5, -39], [18, -9.2], [-14.5, -40]].map(([x, z]) => ({ x, z, d: Math.hypot(x - ju.p.x, z - ju.p.z) })).filter((c) => c.d > 16 && !this.col.libre(ju.p.x, ju.ojos(), ju.p.z, c.x, 1.5, c.z)).sort((a, b) => a.d - b.d); const c = l[0] || { x: 0, z: -77 }; this.hud.aviso('Acuden refuerzos'); for (const [i, t] of ['guardia', 'espada'].entries()) { const g = new Guardia(this, { tipo: t, x: c.x + i * 0.9, z: c.z }); this.guardias.push(g); g.alerta(false); } void q; }
  logro(k) { this.cuenta[k] = true; }
  lampara(si) { const l = this.M.fuego.lista; if (si && !this.lamp) { this.lamp = { x: -1.02, y: 4.93, z: -61.35, tam: 0.085, tipo: 'mano', halo: 1.1, luz: { on: true }, enc: 1 }; this.lampL = { x: -0.86, y: 5.08, z: -61.32, f: 1.7, on: true }; l.push(this.lamp); this.lucesDin.push(this.lampL); } else if (!si && this.lamp) { l.splice(l.indexOf(this.lamp), 1); const i = this.lucesDin.indexOf(this.lampL); if (i >= 0) this.lucesDin.splice(i, 1); this.lamp = null; } this.M.fuego.refresca(); }

  // ------------------------------------------------------------ interacción
  sofoco(a) { return { tipo: 'sofoca', punto: () => ({ x: a.x, y: a.y - 0.05, z: a.z }), mira: () => ({ x: a.x, y: a.y - 0.12, z: a.z }), sitio: () => { const p = this.jug.p, dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz) || 1; return d < 0.8 ? p : { x: a.x + dx / d * 0.75, z: a.z + dz / d * 0.75 }; } }; }
  // Termina la faena en curso, pero las manos rematan el gesto antes de volver al arma
  cola(T) { const u = this.uso; if (!u?.faena) return; this.colaF = { f: u.faena, t: 0, t0: u.t, T }; this.uso = null; this.usoP = 0; this.usoHecho = true; }
  interactua(dt) {
    const E = this.ent, ju = this.jug, p = ju.p; this.accionRemate = null; this.usando = false; this.enFaena = this.guion.guerra.porte || null; const C = this.colaF; if (C) { C.t += dt; if (C.t >= C.T || ju.at || ju.tirando || ju.tCura > 0 || ju.modo !== 'pie' || this.bloqueo) this.colaF = null; else { this.enFaena = { f: C.f, p: 1, t: C.t0 + C.t, fin: C.t / C.T }; C.f.cola?.(C.t / C.T, dt); } if (!this.colaF) C.f.acaba?.(); } const suelta = () => { const u = this.uso; if (u) { u.suelta?.(); if (!u.guarda) u.t = 0; } this.uso = null; this.usoP = 0; };
    if (!E.mantiene('usar')) this.usoHecho = false; // tras un golpe se sigue sin tener que volver a pulsar; al acabar, sí
    if (this.bloqueo || !ju.vivo) { if (this.uso) suelta(); this.accion = null; return; }
    if (this.uso) { const u = this.uso; if (!E.mantiene('usar') || ju.tHerido > 0.28 || (ju.modo !== 'pie' && ju.modo !== 'guion')) { suelta(); } else { if (!u.t) u.t = 0; u.t += dt; this.usoP = limita(u.t / u.mant); this.usando = true; this.accion = u; this.enFaena = u.faena ? { f: u.faena, p: this.usoP, t: u.t, fin: 0 } : null; u.mientras?.(this.usoP, dt, u); if (u.t >= u.mant && this.uso === u) { if (u.cola) this.cola(u.cola); u.t = 0; this.uso = null; this.usoP = 0; this.usoHecho = true; u.haz(); } return; } }
    this.accion = null; if (ju.modo !== 'pie') { if (ju.modo === 'cuerda') this.accion = { texto: 'Bajar' }; else if (ju.modo === 'escala') this.accion = { texto: 'Soltarse' }; else if (ju.modo === 'guion') this.accion = this.guion.guerra.accion || null; return; } let m = null, mp = -1; const s = Math.sin(ju.g), k = Math.cos(ju.g); const pon = (a, pr) => { if (pr > mp) { m = a; mp = pr; } };
    for (const g of this.guardias) { // remates
      if (['muerto', 'preso', 'guion'].includes(g.estado) || g.k.gigante) continue; const dx = g.p.x - p.x, dz = g.p.z - p.z, d = Math.hypot(dx, dz), dy = p.y - g.p.y, fr = Math.abs(difAng(ju.g, Math.atan2(dx, dz)));
      if (g.vendido > 0 && d < 2.4 && Math.abs(dy) < 1 && fr < 1.1) { pon(this.accionRemate = { texto: 'Rematar', haz: () => ju.remata(g, 'frontal') }, 100); continue; }
      if (dy > 1.3 && dy < 8 && d < 2.7 && (fr < 1.2 || d < 0.8) && this.col.libre(p.x, p.y + 1.2, p.z, g.p.x, g.p.y + 1.9, g.p.z)) { pon(this.accionRemate = { texto: 'Caer sobre él', haz: () => ju.remata(g, 'aereo') }, 90 - d); continue; }
      if ((g.estado === 'combate' && !(this.batalla && g.bl !== ju && !g.k.jefe)) || d > 1.75 || Math.abs(dy) > 1 || fr > 1.05) continue; if (g.estado !== 'duerme' && Math.abs(difAng(g.g, Math.atan2(-dx, -dz))) < 1.6) continue; pon(this.accionRemate = { texto: 'Eliminar en silencio', haz: () => ju.remata(g, 'espalda') }, 95 - d);
    }
    for (const u of this.guion.usables) { if (!u.ok()) continue; const dx = u.x - p.x, dz = u.z - p.z, d = Math.hypot(dx, dz); if (d > u.r || Math.abs(u.y - p.y - 1) > 2.2) continue; if (d > 0.9 && Math.abs(difAng(ju.g, Math.atan2(dx, dz))) > 1.35) continue; const tr = u.traba?.(); pon(tr ? { texto: tr } : u, 60 - d); }
    if (this.batalla && ju.arma !== 'lanza') { const f = this.flechas.lanzaEn(p); if (f) pon({ texto: f.arpon ? 'Arrancar el arpón' : 'Coger la lanza', haz: () => { this.flechas.recoge(f); ju.coge(); } }, 25); }
    if (ju.suelo) for (const e of this.M.T.escalas) { const S = Math.sin(e.giro), K = Math.cos(e.giro); if (Math.abs(p.y - e.y0) < 1.3 && Math.hypot(e.x - p.x, e.z - p.z) < 1.0) pon({ texto: 'Subir', haz: () => ju.subeEscala(e, false) }, 30); else if (Math.abs(p.y - e.y1) < 1 && Math.hypot(e.x - S * 1.1 - p.x, e.z - K * 1.1 - p.z) < 1.35) pon({ texto: 'Bajar', haz: () => ju.subeEscala(e, true) }, 30); }
    for (const a of this.M.T.antorchas) if (a.apagable && a.luz.on) { const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); if (d < 1.75 && Math.abs(a.y - p.y - 1.4) < 1.6 && (dx * s + dz * k) / (d || 1) > 0.35) pon({ texto: 'Apagar ' + (a.nombre || 'fuego'), mant: 0.7, cola: 0.3, ok: () => true, haz: () => this.apaga(a), a, faena: this.sofoco(a) }, 20 - d); }
    if (m && this.accionV && m.a && this.accionV.a === m.a) m = this.accionV; this.accionV = m; this.accion = m; if (m?.haz && (E.pulsa('usar') || (m.mant && !this.usoHecho && ju.tHerido <= 0 && E.mantiene('usar')))) { if (m.mant) { this.uso = m; m.empieza?.(); } else { this.usoHecho = true; m.haz(); } }
  }

  // ------------------------------------------------------------ un paso de simulación
  avanza(dtr) {
    const E = this.ent, ju = this.jug, M = this.M, giro = E.lee(dtr); this.rueda = giro.rueda; if (E.pulsa('sonido')) { this.son.calla(!this.son.silencio); this.hud.aviso(this.son.silencio ? 'Sonido apagado' : 'Sonido encendido'); } if (E.pulsa('pausa') && !this.escenaMenu && ju.vivo) { this.pausa(true); return; }
    this.tFreno -= dtr; const dt = dtr * (this.tFreno > 0 ? 0.06 : !ju.vivo ? 0.35 : 1); this.t += dt; this.dtr = dtr; uGlobal.uTiempo.value = this.t; uGlobal.uBorde.value = this.noche && !this.adentro ? 1 : 0; uGlobal.uRelleno.value = this.noche ? 3.1 : 1; this.cupoRuta = 2;
    if (this.citas.length) { const v = []; for (const c of this.citas) if ((c.cine || !this.cine.activa) && (c.t -= dtr) <= 0) v.push(c); if (v.length) { this.citas = this.citas.filter((c) => c.t > 0); for (const c of v) c.f(); } }
    if (!this.bloqueo) { this.cuenta.t += dtr; if (!this.escenaMenu && this.guion.fase >= 0) this.retos(dtr); } this.fundido = this.cine.activa ? this.fundido : acerca(this.fundido, 0, 2.6, dtr); if (this.cine.activa) this.cine.paso(dtr);
    if (!this.escenaMenu && !this.cine.activa && this.guion.fase >= 0) this.guion.paso(dt);
    if (!this.cine.activa && !this.escenaMenu) { if (this.batalla) this.manda(E, ju); this.interactua(dt); ju.paso(dt, giro); }
    const comb = []; let det = 0, sos = false; for (const g of this.guardias) { if (g.estado === 'combate') { comb.push(g); g._d = Math.hypot(g.p.x - ju.p.x, g.p.z - ju.p.z); } else if (g.estado !== 'muerto' && g.estado !== 'guion') { det = Math.max(det, g.det); if (g.estado === 'investiga' || g.estado === 'busca' || g.estado === 'sospecha') sos = true; } } this.turnos = comb.filter((g) => !g.k.lejos && !g.k.jefe && (!this.batalla || g.bl === ju)).sort((a, b) => a._d - b._d).slice(0, this.jefe && this.jefe.estado !== 'muerto' ? 1 : 2); this.tension = Math.max(det, comb.length ? 1 : 0);
    if (!this.cine.activa) for (const g of [...this.guardias]) g.paso(dt); else for (const g of this.guardias) if (g.estado === 'muerto') g.paso(dt); if (this.batalla) { if (this.cine.activa) for (const g of this.tropa.l) g.posa(dt); else { this.reparteTurnos(comb); this.tropa.paso(dt); this.ordenes.paso(dt); } } for (const f of [...this.figurantes]) f.paso(dt); this.flechas.paso(dt); this.fx.paso(dt); this.vado.paso(dt); M.fuego.paso(dtr); M.ceniza.paso(dtr);
    if (!this.cine.activa) { if (this.escenaMenu) this.camaraMenu(); else this.camara(dtr); }
    if (this.brazos.sentado) this.pegaAlCaballo(); this.brazos.visible = !this.escenaMenu && ju.vivo && (!this.cine.activa || !!this.brazos.sentado) && !(this.cine.activa && !this.adentro); if (this.brazos.visible) { this.brazos.paso(dt); this.luzBrazos(dt); }
    // luces móviles más próximas
    const c = this.cam.position, L = this.lucesDin.filter((l) => l.on !== false && (this.noche || l.dia || M.interior?.(l) > 0.1)).map((l) => [l, (l.x - c.x) ** 2 + (l.y - c.y) ** 2 + (l.z - c.z) ** 2]).sort((a, b) => a[1] - b[1]); for (let i = 0; i < 3; i++) { const l = L[i]?.[0], C = uMundo.uDinC.value[i]; if (l) { const f = l.f * (0.9 + 0.1 * Math.sin(this.t * 11 + i * 2) * Math.sin(this.t * 7.3)); uMundo.uDinP.value[i].set(l.x, l.y, l.z); l.c ? C.set(f * l.c[0], f * l.c[1], f * l.c[2]) : C.set(f, f * 0.5, f * 0.185); } else C.set(0, 0, 0); }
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
    const ju = this.jug, k = this.cam, b = ju.bob, f = ju.fase * Math.PI, tr = ju.temblor, r = this.t * 31, G = ju.cam, le = (ju.lean || 0) + G[3]; k.position.set(ju.p.x + Math.sin(ju.g) * le - Math.cos(ju.g) * Math.sin(f) * 0.022 * b, ju.ojos() - G[4] - Math.abs(Math.cos(f)) * 0.040 * b + ju.empujon * 0.7, ju.p.z + Math.cos(ju.g) * le + Math.sin(ju.g) * Math.sin(f) * 0.022 * b); k.rotation.set(ju.cab + G[1] + (ruido1(r) - 0.5) * tr + ju.empujon * 0.15, ju.g + G[0] + Math.PI + (ruido1(r + 50) - 0.5) * tr, ju.ladeo + G[2] + Math.sin(f) * 0.0035 * b + (ruido1(r + 90) - 0.5) * tr * 0.6, 'YXZ'); const obj = this.fov + (ju.sprint ? 6 : 0) + (ju.esq ? 4 : 0) - ju.foco * 17 - ju.zoom * 18; k.fov = acerca(k.fov, obj, 8, dt); k.updateProjectionMatrix();
  }
  sonidos(comb, tenso, dt) {
    const s = this.son, c = this.cam, e = c.matrixWorld.elements; s.oido(c.position.x, c.position.y, c.position.z, -e[8], -e[9], -e[10]); if (this.cine.activa || this.escenaMenu || !this.jug.vivo) return; this.tComb = comb ? 3.5 : (this.tComb || 0) - dt; s.estado(this.guion.fase === 0 ? 'nada' : this.tComb > 0 ? 'combate' : tenso ? 'tension' : 'sigilo');
    this.tAmb = (this.tAmb || 0) - dt; if (this.tAmb <= 0) { this.tAmb = 0.3; let f = 0; const p = c.position; for (const a of this.M.fuego.lista) if (a.luz.on) { const d = (a.x - p.x) ** 2 + (a.y - p.y) ** 2 + (a.z - p.z) ** 2; f += a.tam * 0.9 / (1 + d * 0.13); } s.bucle('fuego', limita(f, 0, 0.9)); s.bucle('viento', this.dentro ? 0.12 : 0.22 + limita(p.y * 0.035, 0, 0.35)); s.bucle('grillos', this.batalla ? 0 : this.tComb > 0 ? 0.12 : 0.5); if (this.batalla) s.bucle('multitud', this.M.n > 3 ? 0 : this.M.n === 3 ? (this.guion.fase > 11 ? 0.36 : 0.16) : 0.42); s.bucle('mar', this.M.n > 5 ? this.guion.guerra.oleaje(p) : this.M.n === 5 ? limita(0.03 + (p.z - 4) * 0.012, 0, 0.6) : this.M.n === 4 ? limita(0.05 + (p.z - 8) * 0.013, 0.02, 0.6) : this.M.n === 3 ? limita(0.12 + (p.z + 10) * 0.007, 0.05, 0.6) : limita(0.05 + (p.y - 3) * 0.03 + (p.z + 20) * 0.004, 0.03, 0.4)); }
    const v = this.jug.vida; if (v < 32) { this.tLat = (this.tLat || 0) - dt; if (this.tLat <= 0) { this.tLat = 0.55 + v * 0.012; s.toca('latido', { vol: 0.75, var: 0 }); s.toca('latido', { vol: 0.5, en: 0.17, tono: 0.9, var: 0 }); } } if (this.jug.res < 18 && !this.jug.jadeo) { this.jug.jadeo = true; s.toca('aliento', { vol: 0.7, tono: 1.25 }); } if (this.jug.res > 60) this.jug.jadeo = false;
  }
  dibuja() {
    const u = this.im.u, ju = this.jug, c = this.cam, cada = this.cal.sombraCada || 1; if (cada > 1) { this.r.shadowMap.autoUpdate = false; this.r.shadowMap.needsUpdate = (this.nCuadro = (this.nCuadro || 0) + 1) % cada === 0 || this.cine.activa; } if (!this.cine.activa) { const den = this.dentro && !this.escenaMenu; this.cielo.radioSombra(den ? 5 : this.cal.radioSombra); this.haces.pon(this.cielo, den ? 0.9 : 0); } c.updateMatrixWorld(); const e = c.matrixWorld.elements, q = this.cielo.radio * 0.42; if (this.adentro) this.cielo.sigue(this.adentro.position.x, this.adentro.position.y + 5.4, this.adentro.position.z); else this.cielo.sigue(c.position.x - e[8] * q, c.position.y - (this.cine.activa ? 0 : 1), c.position.z - e[10] * q); this.M.mar.visible = this.adentro ? false : true;
    let ex = this.cielo.exposicion; const kI = this.M.interior ? this.M.interior(c.position) : 0; if (this.M.interior) { const q = this.cielo.actual, f = this.M.escena.fog, o = 1 - 0.92 * kI; f.color.copy(q.nie).multiplyScalar(o); f.density = mezcla(q.den, 0.010, kI); uMundo.uNieblaLuz.value.set(q.nieL.r * o, q.nieL.g * o, q.nieL.b * o); ex *= mezcla(1, 1.45, kI); } if (this.adentro) ex *= 1.75; else if (this.dentro && !this.escenaMenu) ex *= 1.75; else if (!this.cine.activa && !this.escenaMenu) ex *= this.batalla ? mezcla(1.42, 1.0, suave(0.10, 0.6, ju.vis)) : mezcla(1.28, 0.94, suave(0.15, 0.7, ju.vis)); this.exp = acerca(this.exp, ex, this.cine.activa ? 30 : 2.2, this.dtr || 0.016); u.uExp.value = this.exp; u.uFundido.value = limita(this.fundido); u.uDano.value = this.escenaMenu || this.cine.activa ? 0 : limita(ju.dano + (ju.vida < 30 ? 0.25 : 0)); u.uFoco.value = this.cine.activa ? 0 : ju.foco * 0.7; u.uOlvido.value = this.escenaMenu ? 0 : limita(this.olvidoC ?? (this.cine.activa ? 0 : Math.max(this.olvido || 0, this.mareo || 0))); u.uSat.value = this.cine.activa || this.escenaMenu ? 1 : !ju.vivo ? 0.25 : mezcla(0.45, 1, limita(ju.vida / 38)); this.im.dibuja(this.M.escena, c, this.brazos.visible ? this.brazos : null, this.t);
  }
}
import { iluminaPersonaje as iluminaB } from './juego/guardia.js';
// Un jabalí escondido, para que sus materiales estén listos antes de que salga el primero
const bicho = (J) => { const f = new Fiera(J, { tipo: 'jabali', x: 2, z: 14, estado: 'guion' }); return { pon(x, z, g) { f.p.x = x; f.p.z = z; f.g = g; f.coloca(); }, ver(v) { f.cu.raiz.visible = v; } }; };
// Lo mismo para la tierra del cíclope: un mastín, un carnero y un siervo
const majada = (J) => { const p = new Perro(J, { x: 2, z: 14 }), r = new Res(J, { x: 4, z: 14, y: 3, tam: 1.5 }), g = ['siervoK', 'siervoL', 'mayoral'].map((tipo, i) => { const q = new Guardia(J, { tipo, x: i * 1.4 - 2, z: 13, g: 0 }); q.estado = 'guion'; q.coloca(); return q; }); return { pon() { for (const [q, x] of [[p, 1], [r, 4]]) { q.p.x = x; q.p.z = 14; q.p.y = J.M.altura(x, 14); q.coloca(); } }, ver(v) { p.cu.raiz.visible = r.cu.raiz.visible = v; for (const q of g) q.per.raiz.visible = v; } }; };
const VIAJES = { 3: { rumbo: 'Rumbo a Ísmaro', sitio: 'Ísmaro', fin: 'Enganchando los caballos', lema: 'Vencer es una cosa.<br>Marcharse a tiempo, otra.' }, 4: { rumbo: 'Nueve días a la deriva', sitio: 'la isla', fin: 'Buscando agua dulce', lema: 'Hay lugares donde nada duele.<br>De esos es más difícil volver.' }, 5: { rumbo: 'Hacia una costa sin arados', sitio: 'la tierra de los cíclopes', fin: 'Contando el rebaño', lema: 'Entró por curiosidad.<br>Salió sin nombre.' }, 6: { rumbo: 'Rumbo a la isla que flota', sitio: 'la isla de Eolo', fin: 'Tensando la vela', lema: 'Nueve días para llegar.<br>Un sueño para perderlo todo.' }, 7: { rumbo: 'Rumbo a la isla de Eea', sitio: 'la isla de Eea', fin: 'Escuchando el bosque', lema: 'Quien canta en el bosque<br>no siempre llama a casa.' } };
// Y para el sexto: un gigante, un pirata y un hijo de Eolo
const gigantes = (J) => { const l = [new Lestrigon(J, { x: 24, z: 6, s: 0.5 }), ...['pirataE', 'pirataJ', 'eolidaE'].map((tipo, i) => { const q = new Guardia(J, { tipo, x: 22 + i * 1.6, z: 10, g: 0 }); q.estado = 'guion'; q.coloca(); return q; })]; return { pon() { J.M.aSitio('puerto'); for (const q of l) { q.p.y = J.M.altura(q.p.x, q.p.z); q.coloca(); } }, ver(v) { for (const q of l) q.per.raiz.visible = v; } }; };

// Para el séptimo: un lobo, un león, el ciervo y un cerdo
const jauria = (J) => { const l = [['lobo', 0], ['leon', 2], ['ciervo', 4.5]].map(([tipo, x]) => { const q = new (tipo === 'ciervo' ? Venado : Bravo)(J, { tipo, x: x - 2, z: 30, g: 0.8 }); q.estado = 'guion'; q.coloca(); return q; }), c = new Cerdo(J, { x: -4, z: 30, g: 0.4 }); c.estado = 'guion'; l.push(c); return { pon() { for (const q of l) { q.p.y = J.M.altura(q.p.x, q.p.z); q.coloca(); } }, ver(v) { for (const q of l) q.cu.raiz.visible = v; } }; };

// ---------------------------------------------------------------- menús
let J, vuelve = 'portada';
const capas = ['portada', 'misiones', 'pausa', 'opciones', 'controles', 'victoria', 'dones'];
function abre(n) { document.body.classList.add('en-menu'); for (const c of capas) $(c).hidden = c !== n; if (n === 'portada' || n === 'pausa' || n === 'victoria') vuelve = n; if (n === 'dones') pintaDones(); if (n === 'opciones') pintaOpciones(); if (n === 'controles') pintaControles(); $(n).querySelector('button.pral, .lista button')?.focus({ preventScroll: true }); $(n).scrollTop = 0; }
function cierra() { document.body.classList.remove('en-menu'); for (const c of capas) $(c).hidden = true; document.activeElement?.blur?.(); }
function pintaOpciones() { for (const b of $('opciones').querySelectorAll('[data-op]')) b.setAttribute('aria-pressed', String(op[b.dataset.op]) === b.dataset.v); $('o-sens').value = op.sens; $('o-vol').value = op.volumen; $('o-nota').textContent = J && op.calidad !== J.calPedida ? 'La calidad nueva se aplica al volver a cargar la página.' : ''; }
function pintaControles() { const m = J.ent.modo || (tactil0 ? 'tactil' : 'teclado'); const L = m === 'tactil' ? [['Palanca', 'Moverse; a fondo hacia delante, correr'], ['Arrastrar', 'Mirar, en la mitad derecha'], ['Botón grande', 'Tu arma. Un toque golpea; mantener carga el tajo y, con el círculo lleno, golpe brutal. Con el arco, tensa; si aguantas, acerca la vista. Con el enemigo encima, un toque lo aparta'], ['El pequeño, pegado', 'Cambiar entre espada y arco'], ['Puñal', 'Sale solo: por la espalda o ante un vencido, el botón grande se vuelve puñal'], ['Escudo', 'Cubrirse, también con el arco: al soltar, vuelves a él. Cubierto, atacar da un empujón'], ['Flecha lateral', 'Esquivar'], ['Salto', 'Saltar y trepar'], ['Agacharse', 'Ir en sigilo'], ['Frasco, arriba a la derecha', 'Beber elixir: devuelve vida'], ['Ondas', 'Silbar a un guardia; en la batalla, mandar: se enciende y tocas dónde. Otro toque y vuelven contigo']] : m === 'mando' ? [['Palancas', 'Moverse y mirar'], ['L3', 'Correr'], ['R3', 'Agacharse'], ['A', 'Saltar y trepar'], ['B', 'Esquivar'], ['X', 'Usar'], ['RT', 'Atacar. Mantener carga el tajo; con el círculo lleno, golpe brutal. Con el arco, tensa; si aguantas, acerca la vista. Con el enemigo encima, un toque lo aparta'], ['RT con el puñal', 'Sale solo por la espalda o ante un vencido'], ['LT', 'Cubrirse, también con el arco; LT y RT dan un empujón'], ['Y', 'Alternar espada y arco'], ['LB', 'Beber elixir: devuelve vida'], ['↓', 'Silbar a un guardia; en la batalla, mandar: se enciende, apuntas y RT ordena']] : [['W A S D', 'Moverse'], ['Ratón', 'Mirar'], ['Mayús', 'Correr'], ['C', 'Agacharse'], ['Espacio', 'Saltar y trepar'], ['Q', 'Esquivar'], ['E', 'Usar'], ['Clic', 'Atacar. Mantener carga el tajo; con el círculo lleno, golpe brutal. Con el arco, tensa; si aguantas, acerca la vista. Con el enemigo encima, un toque lo aparta'], ['Clic con el puñal', 'Sale solo por la espalda o ante un vencido'], ['Clic derecho', 'Cubrirse, también con el arco: al soltar, vuelves a él. Cubierto, un clic da un empujón'], ['Rueda o Tab', 'Alternar espada y arco (1 y 2, directo)'], ['R', 'Beber elixir: devuelve vida'], ['G', 'Silbar a un guardia; en la batalla, mandar: se enciende, apuntas y un clic ordena. Otra vez G y vuelven'], ['M', 'Quitar el sonido'], ['Esc', 'Pausa']]; $('teclas').replaceChildren(...L.flatMap(([a, b]) => { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; return [x, y]; })); }
// Los retos de un canto con sus laureles: llenos, los ganados; huecos, los que faltan. Con c (la cuenta de esta partida), señala además los que van cumplidos
const HOJA = (() => { let q = ''; for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const a = 24 + i * 31; q += `<ellipse cx="12" cy="3.4" rx="1.75" ry="3.5" transform="rotate(${s * (180 - a)} 12 12) rotate(${s * 38} 12 3.4)"/>`; } return `<svg class="hoja" viewBox="-1 -1 26 26" aria-hidden="true">${q}</svg>`; })();
const nodo = (et, cl, tx) => { const e = document.createElement(et); if (cl) e.className = cl; if (tx !== undefined) e.textContent = tx; return e; };
const plural = (n) => `${n} ${n === 1 ? 'laurel' : 'laureles'}`;
function filasRetos(n, c, r0) {
  const G = lau.de(n), r = r0 || G?.r || [], fila = (t, k, m, si) => { const f = nodo('div', k >= m ? 'si' : 'no'), h = nodo('span', 'hojas'); h.innerHTML = Array.from({ length: m }, (_, i) => HOJA.replace('"hoja"', i < k ? '"hoja on"' : '"hoja"')).join(''); h.setAttribute('role', 'img'); h.setAttribute('aria-label', `${k} de ${m}`); f.append(h, nodo('span', '', t)); if (si) f.append(nodo('i', '', si)); return f; };
  const g = c?.gloria || 0, kg = Math.max(G?.g || 0, c ? deGloria(n, g) : 0), prox = GLORIA[n][kg];
  return [...RETOS[n].map((q, i) => { const m = q.n || 1, a = c ? cuenta(n, q, c) : 0, k = Math.max(r[i] || 0, c && (r0 || q.de === 99) ? a : 0), tarde = c && (c.desde ?? 0) > (q.de ?? INICIO[n]) && k < m; return fila(q.t + (!c && q.de === undefined && k < m ? ' (canto entero)' : ''), k, m, tarde ? (q.de ? 'Solo desde su misión' : 'Solo jugando el canto entero') : ''); }), fila(c ? `Gloria ${g}${prox ? `; con ${prox}, otro laurel` : ''}` : `Gloria: con ${GLORIA[n].join(', ')}`, kg, 3)];
}
const TITULOS = ['', 'Las puertas están abiertas', 'Troya ha caído', 'Seis bancos vacíos', 'El camino de vuelta', 'Mi nombre es Odiseo', 'Una sola nave', 'Un año y un amanecer'];
function muestraVictoria(j) {
  const c = j.cuenta, n = j.canto, nuevos = lau.termina(n, c), t = `${Math.floor(c.t / 60)} min ${String(Math.floor(c.t % 60)).padStart(2, '0')} s`, hay2 = !!INICIO[n + 1]; $('v-tit').textContent = TITULOS[n]; $('v-canto').textContent = `Fin del canto ${ORDINAL[n]}`; $('b-canto').hidden = !hay2; if (hay2) $('b-canto').textContent = `Seguir con el canto ${ORDINAL[n + 1]}`;
  const mios = [n > 3 ? 'Abatidos por ti' : n === 3 ? 'Cícones abatidos por ti' : n === 2 ? 'Troyanos abatidos por ti' : 'Troyanos abatidos', c.bajas], suyos = ['Por tus hombres', c.ayudas || 0], fin = [['Hombres perdidos', c.perdidos], ['Caídas', c.muertes]];
  const D = [['Tiempo', t], mios, ...[[], [['En silencio', c.sigilo], ['Golpes desviados', c.paradas], ['Flechas disparadas', c.flechas], ['Veces descubierto', c.alarmas], fin[1]], [suyos, ['Órdenes dadas', c.ordenes], ['Golpes desviados', c.paradas], ...fin], [suyos, ['Carros detenidos', c.carros || 0], ['Naves salvadas', `${3 - (c.naves || 0)} de 3`], ...fin], [suyos, ['Pebeteros volcados', `${c.pebeteros || 0} de 7`], ['Flores arrancadas a tiempo', c.flores || 0], ['Golpes desviados', c.paradas], ...fin], [suyos, ['Arrancados de su puño', c.arrancados || 0], ['Flechas al ojo', c.ojos || 0], ['Destrozos en la cueva', c.destrozos || 0], ...fin], [suyos, ['Gigantes aplastados por su roca', c.aplastados || 0], ['Náufragos recogidos', c.naufragos || 0], ['Golpes desviados', c.paradas], ...fin], [['Lobos y leones abatidos', c.fieras || 0], ['Hechizos devueltos', c.devueltos || 0], ['Reconocidos', `${Math.min(6, c.nombres || 0)} de 6`], ['Golpes desviados', c.paradas], fin[1]]][n]];
  $('v-datos').replaceChildren(...D.flatMap(([a, b]) => [nodo('dt', '', a), nodo('dd', '', b)])); $('v-retos').replaceChildren(...filasRetos(n, c, lau.de(n).r)); const faltan = topeDe(n) - lau.canto(n);
  $('v-premio').replaceChildren(nodo('b', '', nuevos ? `Has ganado ${plural(nuevos)}` : 'Esta vez no hay laureles nuevos'), nodo('span', '', (lau.alcanza ? `Tienes ${lau.libres} para mejorar a Odiseo. ` : '') + (faltan ? `En este canto te ${faltan === 1 ? 'falta' : 'faltan'} ${faltan}: puedes repetirlo sin perder nada.` : 'No queda ninguno en este canto.'))); pintaVictoria(); abre('victoria');
}
// El botón principal es el que toca: elegir un don si hay con qué, o seguir adelante
function pintaVictoria() { const d = lau.alcanza, s = !$('b-canto').hidden; $('b-elige').hidden = !d; $('b-elige').classList.toggle('pral', d); $('b-canto').classList.toggle('pral', !d); $('b-portada').classList.toggle('pral', !d && !s); }
function pintaDones() {
  const n = J && !J.escenaMenu && J.guion.fase >= 0 && vuelve === 'pausa' ? J.canto : 0; $('d-tot').textContent = lau.ganados ? `${lau.libres === lau.ganados ? '' : `${lau.ganados} ganados. `}Te ${lau.libres === 1 ? 'queda' : 'quedan'} ${plural(lau.libres)} por gastar` : 'Todavía no tienes laureles';
  $('d-dones').replaceChildren(...DONES.map((d) => { const k = lau.grado(d.id), b = nodo('button', k ? 'don on' : 'don'), pide = k + 1 - lau.libres, l = nodo('span', 'grado'); b.type = 'button'; b.disabled = !lau.puede(d.id); for (let i = 0; i < TOPE; i++) l.append(nodo('i', i < k ? 'on' : '')); const c = nodo('b', '', d.n); c.append(l); b.append(c, nodo('span', '', d.t(Math.min(TOPE, k + 1))), nodo('em', '', k >= TOPE ? 'Completo' : pide > 0 ? `Cuesta ${plural(k + 1)}` : `${k ? 'Mejorar' : 'Elegir'} por ${plural(k + 1)}`)); b.addEventListener('click', () => { if (!lau.elige(d.id)) return; J.son.toca('choque', { vol: 0.4, tono: 1.5 }); J.tomaDones(); pintaDones(); [...$('d-dones').children][DONES.indexOf(d)].focus({ preventScroll: true }); }); return b; }));
  $('d-aquiles').textContent = lau.aquiles ? 'Llevas las armas de Aquiles: la espada y el escudo que forjó Hefesto.' : `Al reunir ${AQUILES} laureles, gastados o no, llevarás la espada y el escudo de Aquiles. Vas por ${lau.ganados}.`; $('b-recoge').hidden = !lau.gastados; $('d-canto').hidden = !n; if (n) $('d-retos').replaceChildren(...filasRetos(n, J.cuenta));
}
const guardaOp = (cambia) => { if (cambia) mem.opciones(mano, op); if (!J) return; J.ent.sens = op.sens; J.ent.invertir = op.invertir === true || op.invertir === 'true'; J.dif = DIF[op.dificultad]; J.son.nivel(op.volumen); J.voces.on = op.voces !== false; if (!J.voces.on) J.voces.calla(); };
// Con el móvil en vertical la partida espera; al volver a horizontal, sigue sola.
const vertical = matchMedia('(orientation:portrait) and (max-width:640px)');
function giro() { const v = vertical.matches && !J.escenaMenu && !J.enVertical && (tactil0 || J.ent.modo === 'tactil'); if (!v && $('girar').hidden) return; $('girar').hidden = !v; if (v && !J.pausado) { J.pausado = J.girado = true; J.ent.suelta(); J.son.ctx?.suspend?.(); } else if (!v && J.girado) { J.girado = false; J.pausado = false; J.son.ctx?.resume?.(); } }
function ajusta() { J.tamano(); giro(); if (J.pausado) J.dibuja(); }
function menus() {
  const pantalla = () => J.pantalla.vuelve(), c = (id, f) => $(id).addEventListener('click', (e) => { e.preventDefault(); J.son.arranca(); guardaOp(); pantalla(); f(); giro(); });
  J.pantalla = new Pantalla($('pantalla'), { quiere: guarda.lee('pantalla', tactil0), guarda: (v) => guarda.pon('pantalla', v), alCambiar: () => { ajusta(); setTimeout(ajusta, 120); setTimeout(ajusta, 500); } }); Object.defineProperty(J.pantalla, 'tactil', { get: () => tactil0 || J.ent.modo === 'tactil' });
  $('b-gira').hidden = !J.pantalla.puede; c('b-gira', () => { J.pantalla.pon(true); J.pantalla.entra(); }); $('b-vertical').addEventListener('click', () => { J.enVertical = true; giro(); });
  c('b-nueva', () => { if (mem.d.punto) { abreCanto(1); return; } cierra(); $('saltar').hidden = false; J.empieza(0); }); for (const n of [2, 3, 4, 5, 6, 7]) c('b-canto' + n, () => abreCanto(n)); J.lanza = (e, f) => { e.preventDefault(); J.son.arranca(); guardaOp(); pantalla(); cierra(); $('saltar').hidden = false; f(); giro(); }; c('b-canto', () => { cierra(); J.empieza(INICIO[cantoDe(Math.max(0, J.guion.fase)) + 1] ?? 19); }); c('b-sigue', () => { cierra(); $('saltar').hidden = false; J.continua(); }); for (const q of document.querySelectorAll('[data-abre]')) q.addEventListener('click', () => abre(q.dataset.abre)); for (const q of document.querySelectorAll('[data-atras]')) q.addEventListener('click', () => { if (vuelve === 'victoria') pintaVictoria(); if (vuelve === 'portada') actualizaPortada(); abre(vuelve); }); c('b-recoge', () => { lau.recoge(); J.tomaDones(); pintaDones(); });
  c('b-seguir', () => J.pausa(false)); c('b-punto', () => { J.pausado = false; J.son.ctx?.resume?.(); if (J.cine.activa) { cierra(); return; } cierra(); J.reintenta(); }); c('b-salir', () => { J.pausado = false; J.son.ctx?.resume?.(); if (J.cine.activa) { J.cine.alFin = null; J.cine.salta(); } J.hud.cine(false); J.menuEscena(); $('hud').hidden = true; actualizaPortada(); abre('portada'); }); c('reintenta', () => J.reintenta()); c('b-otra', () => { cierra(); J.empieza(J.M.n > 2 ? INICIO[J.M.n] : J.batalla ? 4 : 0); }); c('b-portada', () => { J.menuEscena(); $('hud').hidden = true; actualizaPortada(); abre('portada'); }); c('saltar', () => J.cine.salta());
  $('opciones').addEventListener('click', (e) => { const b = e.target.closest('[data-op]'); if (b) { const v = b.dataset.v; op[b.dataset.op] = v === 'true' ? true : v === 'false' ? false : v; guardaOp(true); pintaOpciones(); } }); $('o-sens').addEventListener('input', (e) => { op.sens = +e.target.value; guardaOp(true); }); $('o-vol').addEventListener('input', (e) => { op.volumen = +e.target.value; guardaOp(true); });
}
const nombrePunto = (f, h) => NOMBRES[f] + (h?.n ? ' · ' + h.n : '');
const hay = (p) => p?.f >= 0 && !!NOMBRES[p.f], deCanto = (n) => mem.d.cantos[n] || (hay(mem.d.punto) && cantoDe(mem.d.punto.f) === n ? mem.d.punto : null);
function actualizaPortada() { const p = mem.d.punto, h = hay(p); $('b-sigue').hidden = !h; $('b-sigue').classList.toggle('pral', h); $('b-nueva').classList.toggle('pral', !h); if (h) $('b-sigue').textContent = 'Continuar: ' + nombrePunto(p.f, p.h); $('b-dones').textContent = lau.alcanza ? `Laureles y dones (${lau.libres} por gastar)` : 'Laureles y dones'; J?.tomaDones?.(); $('b-nota').textContent = mem.cuenta === 'busca' ? 'Buscando tu partida guardada…' : mem.cuenta === 'si' ? 'La partida se guarda en tu cuenta. Sigue cuando quieras.' : 'La partida se guarda solo en este navegador. Entra en Claude con tu cuenta para no perderla.'; }
// Un canto por dentro: seguir donde se dejó, empezarlo o ir directamente a una de sus misiones
const CANTOS = ['', 'El caballo', 'La toma de Troya', 'Los cícones', 'Los lotófagos', 'Polifemo', 'El odre de los vientos', 'La casa de Circe'];
function abreCanto(n) {
  const p = deCanto(n), L = $('m-lista'), pon = (t, f, pral) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (pral) b.className = 'pral'; b.addEventListener('click', (e) => J.lanza(e, f)); L.append(b); }; $('m-tit').textContent = CANTOS[n]; $('m-canto').textContent = 'Canto ' + ORDINAL[n]; L.replaceChildren(); $('m-lau').textContent = `Laureles: ${lau.canto(n)} de ${topeDe(n)}`; $('m-retos').replaceChildren(...filasRetos(n)); const si = hay(p) && !(p.f === INICIO[n] && p.h?.cine === 1);
  if (si) pon('Continuar: ' + nombrePunto(p.f, p.h), () => J.continua(n), true); pon('Empezar desde el principio', () => J.empieza(INICIO[n]), !si); for (let f = INICIO[n] + 1; f < (INICIO[n + 1] ?? NOMBRES.length); f++) pon(`Misión ${f - INICIO[n] + 1}: ${NOMBRES[f]}`, () => J.empieza(f)); const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Volver'; b.addEventListener('click', () => abre('portada')); L.append(b); abre('misiones');
}
mem.alCambiar = () => { if (J && !J.escenaMenu) return; tomaOp(); if (!J?.jug) return; guardaOp(); if (!$('portada').hidden) actualizaPortada(); if (!$('opciones').hidden) pintaOpciones(); };

async function arranca() {
  const barra = $('carga').querySelector('i span'), txt = $('carga').querySelector('small'); const prueba = document.createElement('canvas').getContext('webgl2'); if (!prueba) { txt.textContent = 'Este navegador no puede mostrar gráficos 3D (WebGL 2). Prueba con uno más reciente.'; return; } prueba.getExtension('WEBGL_lose_context')?.loseContext();
  for (const f of ['400 15px Neo', '700 14px Neo']) document.fonts?.load(f).catch(() => {}); // las usa el lienzo de la interfaz
  J = new Juego($('lienzo')); J.calPedida = op.calidad; await J.carga((p, t) => { barra.style.width = Math.round(p * 100) + '%'; if (t) txt.textContent = t; }); guardaOp(); menus(); J.ent.montaTactil($('tactil')); J.ent.alCambiar = (m) => { document.body.classList.toggle('tactil', m === 'tactil'); $('tactil').hidden = m !== 'tactil'; if (J.hud.tPis > 1) J.hud.ensena(J.hud.pid); }; if (tactil0) J.ent.usa('tactil'); J.ent.alSoltar = () => { if (!J.pausado && !J.cine.activa) J.pausa(true); };
  addEventListener('resize', ajusta); addEventListener('orientationchange', () => setTimeout(ajusta, 250)); vertical.addEventListener?.('change', giro); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!J.escenaMenu && !J.pausado && J.jug.vivo) J.pausa(true); else J.son.ctx?.suspend?.(); } else if (!J.pausado) J.son.ctx?.resume?.(); }); addEventListener('keydown', (e) => { if (J.cine.activa && J.saltable && !J.pausado && (e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); J.cine.salta(); } else if (J.pausado && !J.viajando && e.code === 'Escape' && !e.repeat) { if ($('pausa').hidden) abre('pausa'); else J.pausa(false); } });
  J.lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('carga').classList.remove('fuera'); txt.textContent = 'El móvil ha liberado la memoria del juego. Cierra la página y vuelve a abrirla: tu partida está guardada.'; });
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
