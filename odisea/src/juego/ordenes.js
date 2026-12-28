// Mandar con un solo botón: Odiseo llama a los suyos y se toca un sitio, una puerta o un enemigo.
// Volver a pulsarlo encendido llama a todos de vuelta.
import * as THREE from '../../vendor/three.min.js';
import { uGlobal } from '../personajes/modelo.js';
import { ODISEO as VOZ } from '../datos/frases.js';

const _v = new THREE.Vector3(), _o = new THREE.Vector3();

export class Ordenes {
  constructor(J, escena) {
    this.J = J; this.on = false; this.apunta = false; this.marca = null; this.tM = 0; this.dadas = 0;
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTiempo: uGlobal.uTiempo, uA: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float uTiempo,uA; void main(){ float d=length(v), a=atan(v.y,v.x); float an=smoothstep(.05,.0,abs(d-.80))*.9+smoothstep(.02,.0,abs(d-.60))*.5*step(.2,fract(a*1.2732+uTiempo*.35)); float on=smoothstep(.10,.0,abs(d-fract(uTiempo*.7)))*(1.-fract(uTiempo*.7))*.6; gl_FragColor=vec4(vec3(1.,.46,.13)*(an+on)*uA*1.7,1.); }' });
    this.aro = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), mat); this.aro.visible = false; this.aro.renderOrder = 9; escena.add(this.aro);
  }
  // Odiseo da la voz; si no hay voces (o está hablando en un diálogo) queda el silbido de siempre
  voz(L, s, silbo) { const { J } = this, V = J.voces, t = V.elige('od', L), d = V.lista && V.hablando('od') !== 'dialogo' ? V.di('od', t, { tipo: 'orden', vol: 0.95 }) : 0; if (!d && silbo) J.son.toca('llamada', silbo); if (s) J.hud.grito('Odiseo', t, Math.max(s, d)); return d; }
  limpia() { this.on = this.apunta = false; this.marca = null; this.aro.visible = false; this.pinta(); }
  pinta() { this.J.hud.mando(this.on, this.apunta); }
  // Pulsar el botón: encender o, si ya lo está, llamar a todos
  pulsa() {
    const { J } = this; if (this.on && (this.apunta || J.ent.modo === 'tactil')) { this.vuelve(true); return; }
    this.on = this.apunta = true; this.voz(VOZ.llama, 0, { vol: 0.7 }); J.jug.silba?.(); J.hud.pista(J.ent.modo === 'tactil' ? 'ordenT' : 'orden'); this.pinta();
  }
  vuelve(voz) { const { J } = this; this.on = this.apunta = false; this.marca = null; const d = voz ? this.voz(VOZ.vuelve, 1.6, { vol: 0.6, tono: 0.8 }) : 0; J.tropa.ordena({ tipo: 'sigue' }, d); if (voz) J.hud.aviso('A tu lado', 1.2); this.pinta(); }
  cumplida() { if (this.J.tropa.orden.tipo === 'sigue') return; this.vuelve(false); this.J.hud.aviso('Objetivo caído. Vuelven contigo.', 1.6); }
  // Tocar la pantalla en (px, py) con el botón encendido
  da(px, py) {
    const { J } = this; if (!this.on || !J.tropa.l.length) return false; const cam = J.cam, W = innerWidth, H = innerHeight, tac = J.ent.modo === 'tactil', iman = Math.min(W, H) * (tac ? 0.17 : 0.12); let m = null, mc = 1e9;
    // 1. ¿un enemigo cerca del dedo?
    for (const g of J.guardias) { if (!g.vivo || (g.estado === 'guion' && !g.atacable)) continue; let c = 1e9; for (const h of [0.5, 1.1, 1.6]) { const q = J.hud.proyecta(g.p.x, g.p.y + h * g.k.paso, g.p.z); if (q.d) c = Math.min(c, Math.hypot(q.x - px, q.y - py)); } if (c > iman) continue; const v = J.col.libre(cam.position.x, cam.position.y, cam.position.z, g.p.x, g.ojos(), g.p.z); c += v ? 0 : iman * 0.7; if (c > iman * 1.15) continue; if (c < mc) { mc = c; m = { g }; } }
    // 2. ¿una puerta, una barricada, un estandarte?
    for (const L of J.guion.lugares?.() || []) { const q = J.hud.proyecta(L.x, L.y ?? 1, L.z); if (!q.d) continue; const c = Math.hypot(q.x - px, q.y - py) * 0.85, r = Math.max(iman * 1.1, (L.r || 1.5) / Math.max(1, J.hud.dist(L.x, L.y ?? 1, L.z)) * H * 0.8); if (c < r && c < mc) { mc = c; m = { L }; } }
    if (m?.g) return this.aEnemigo(m.g); if (m?.L) return this.aLugar(m.L.sx ?? m.L.x, m.L.sz ?? m.L.z, m.L);
    // 3. el suelo, o el pie de la pared tocada
    _v.set(px / W * 2 - 1, 1 - py / H * 2, 0.5).unproject(cam); const d = _v.sub(cam.position).normalize(), o = _o.copy(cam.position); let t = J.col.rayo(o.x, o.y, o.z, d.x, d.y, d.z, 60); if (d.y < 0.05) for (let s = 0.5; s < 60 && s < t; s += 0.35) if (o.y + d.y * s < J.col.altura(o.x + d.x * s, o.z + d.z * s)) { t = s; break; } if (!(t < 60)) { let b = null, bc = 0.30; for (const g of J.guardias) { if (!g.vivo) continue; const x = g.p.x - o.x, y = g.ojos() - o.y, z = g.p.z - o.z, l = Math.hypot(x, y, z), a = Math.acos(Math.min(1, (x * d.x + y * d.y + z * d.z) / l)); if (a < bc) { bc = a; b = g; } } if (b) return this.aEnemigo(b); J.hud.aviso('Ahí no hay nada', 1); return false; }
    t = Math.max(0.5, t - 0.4); return this.aLugar(o.x + d.x * t, o.z + d.z * t, null, o.y + d.y * t);
  }
  aEnemigo(g) {
    const { J } = this, carro = !!g.montado, alto = carro || (g.p.y - (J.tropa.suelo?.y ?? 0) > 1.7 && !J.alcanzable(g)), grupo = carro ? [g, g.montado.auriga].filter((q, i, l) => q.vivo && l.indexOf(q) === i) : alto || g.k.lejos ? J.guardias.filter((q) => q.vivo && !q.montado && Math.abs(q.p.y - g.p.y) < 1.5 && Math.hypot(q.p.x - g.p.x, q.p.z - g.p.z) < 9 && q.k.lejos === g.k.lejos) : null;
    this.pon({ tipo: 'blanco', obj: g, grupo, alto }, carro ? VOZ.carro : alto ? VOZ[J.M.n > 2 ? 'alto3' : 'alto'] : VOZ.blanco, carro ? 'Disparan al carro' : alto ? 'Disparan arriba' : 'Van a por él'); this.marca = { g, t: alto ? 'Disparad' : 'Atacad' }; return true;
  }
  aLugar(x, z, L, y = null) {
    const { J } = this, W = J.guion.guerra, hueco = !!W?.hueco; if (hueco) { [x, z] = W.centra(x, z); y = null; } const k = J.nav.cerca(x, z, y !== null && (y > 1.2 || J.M.n > 2) ? y : L?.sy ?? (y !== null ? Math.max(0, y) : null), 9); if (k < 0) { J.hud.aviso('No pueden llegar ahí', 1.2); return false; } const q = J.nav.xz(k), sy = J.nav.h[k], s = J.tropa.suelo || J.jug.p, g = L?.g ?? Math.atan2(q[0] - s.x, q[1] - s.z);
    const muro = (!L || L.muro || L.nave && !L.nave.arde) && !!J.guion.guerra?.muro && J.tropa.nm > 1; if (muro) J.hud.visto('muro');
    this.pon({ tipo: 'lugar', muro, hueco: hueco && muro, x: L?.empuja ? x : q[0], y: sy, z: L?.empuja ? z : q[1], g, empuja: !!L?.empuja, movil: L?.movil, L }, L?.empuja ? VOZ[L.voz || 'empuja'] : VOZ.lugar, muro ? 'Muro de escudos' : L ? L.nombre : 'Van hacia allí'); this.marca = { x: q[0], y: sy, z: q[1], t: muro ? hueco ? 'Tu sitio' : 'Muro' : L?.corto || 'Aquí', L }; this.aro.position.set(q[0], sy + 0.06, q[1]); return true;
  }
  pon(o, voz, txt) { const { J } = this; this.dadas++; this.apunta = false; this.tM = 0; J.tropa.ordena(o, this.voz(voz, 1.8)); J.hud.aviso(txt, 1.3); J.son.toca('tambor', { vol: 0.5, tono: 1.3 }); J.hud.visto?.('orden'); J.hud.visto?.('ordenT'); this.pinta(); }
  paso(dt) {
    this.tM += dt; const a = this.aro, M = this.marca, u = a.material.uniforms.uA, meta = M && M.x !== undefined ? 1 : 0; u.value += (meta - u.value) * (1 - Math.exp(-8 * dt)); a.visible = u.value > 0.02; if (M && M.g && !M.g.vivo) this.marca = this.J.tropa.orden.obj?.vivo ? { ...M, g: this.J.tropa.orden.obj } : null;
  }
}
