// Los que guardan el loto y los que han caído en él.
//  · Hechizado: un compañero que ya no te conoce. Pelea a capricho, y no muere: cae de rodillas y hay que atarlo.
//  · Leteo: el guardián. Primero la maza; luego el humo, y dentro del humo varios como él (solo uno tiene sombra); al final, la furia.
import { Guardia } from './guardia.js';
import { Comandante } from './comandante.js';
import { acercaAng, difAng, limita } from '../nucleo/mates.js';

const az = (k) => (Math.random() - 0.5) * k;
export const petalos = (J, x, y, z, n, k = 1) => { for (let i = 0; i < n; i++) J.fx.una(x + az(0.8 * k), y + az(1.5 * k), z + az(0.8 * k), az(1.6), 0.4 + Math.random() * 0.8, az(1.6), 1.6 + Math.random() * 1.6, 0.016 + Math.random() * 0.020, 0.78, 0.34 + Math.random() * 0.25, 0.52, 0.9, 0.7); };

const CAPRICHOS = [['ataca', 5, 2.4, 2.2], ['furia', 2, 1.6, 1.4], ['rie', 2.2, 1.3, 1.2], ['ronda', 2, 1.2, 1.2], ['huye', 1.2, 0.9, 0.8], ['pasmado', 1.8, 1.4, 1.6]];
export class Hechizado extends Guardia {
  constructor(J, op) { super(J, op); this.nombre = op.nombre || 'Compañero'; this.k = { ...this.k }; this.cap = 'ataca'; this.tCap = 1.5; this.rendido = false; }
  get vivo() { return !this.rendido && super.vivo; }
  sortea() { const ju = this.bl, d = ju ? Math.hypot(ju.p.x - this.p.x, ju.p.z - this.p.z) : 9; let t = 0; const L = CAPRICHOS.filter(([n]) => n !== this.cap && (n !== 'huye' || d < 4)); for (const c of L) t += c[1]; t *= Math.random(); for (const [n, w, a, b] of L) if ((t -= w) <= 0) { this.cap = n; this.tCap = a + Math.random() * b; break; } this.t0 = this.tCap; if (this.cap === 'rie') { this.di('reta', 1); this.J.son.toca('loto', { x: this.p.x, y: this.p.y + 1.5, z: this.p.z, vol: 0.5, tono: 1.4 }); } if (this.cap === 'furia') this.J.son.toca('grunido', { x: this.p.x, y: this.p.y + 1.5, z: this.p.z, vol: 0.9, tono: 1.3 }); }
  e_combate(dt) {
    const A = this.ani, ac = A.enCurso, b = this.bl, p = this.p; if (!ac || ac === 'herido') { this.tCap -= dt; if (this.tCap <= 0) this.sortea(); } const c = this.cap; this.k.corre = c === 'furia' ? 6.2 : 4.8; if (c === 'furia') this.cd = Math.min(this.cd, 0.35);
    if (ac || c === 'ataca' || c === 'furia' || !b || !b.vivo) { this.vendido = c === 'pasmado' ? this.vendido : 0; super.e_combate(dt); return; }
    const dx = b.p.x - p.x, dz = b.p.z - p.z, d = Math.hypot(dx, dz) || 1, an = Math.atan2(dx, dz), f = 1 - Math.exp(-6 * dt), v = (x, z) => { this.vx += (x - this.vx) * f; this.vz += (z - this.vz) * f; }; this.miraA = c !== 'huye';
    if (c === 'ronda') { A.postura(this.k.alerta); this.g = acercaAng(this.g, an, 8, dt); v(dz / d * this.lado * 4.2 + dx / d * (d - 3) * 0.8, -dx / d * this.lado * 4.2 + dz / d * (d - 3) * 0.8); if (d < 2.2 && this.cd <= 0) { this.cap = 'ataca'; this.tCap = 1; } }
    else if (c === 'huye') { A.postura('libre'); this.g = acercaAng(this.g, an + Math.PI, 7, dt); v(-dx / d * 5, -dz / d * 5); }
    else { this.frena(dt, 6); A.postura(c === 'rie' ? 'vitorea' : 'libre'); if (c === 'pasmado') { A.mirada = Math.sin(this.t * 0.8) * 0.8; this.g += Math.sin(this.t * 0.6) * dt * 0.4; if (!this.vendido || this.vendido < 0.3) this.vendido = 0.3; } else this.g = acercaAng(this.g, an + Math.sin(this.t * 3) * 0.5, 4, dt); if (d < 1.7 && this.cd <= 0 && Math.random() < dt * 1.2) { this.cap = 'furia'; this.tCap = 1.6; } }
  }
  recibe(d, x, z, op = {}) { if (this.rendido || this.atado) return; if (op.punal || op.cab) op = { ...op, cab: false }; if (this.cap === 'pasmado' || this.cap === 'rie') { this.cap = 'ataca'; this.tCap = 2; } return super.recibe(d * (op.de ? 0.6 : 1), x, z, op); }
  rematado() { this.estado = 'combate'; this.vida = 0; this.muere(); }
  // No se le mata: se le vence
  muere() {
    const { J } = this; if (this.humo?.()) { this.vida = this.k.vida * 0.4; this.cap = 'furia'; this.tCap = 2; petalos(J, this.p.x, this.p.y + 1.3, this.p.z, 30, 0.8); this.alHumo?.(this); return; } this.vida = 1; this.estado = 'guion'; this.rendido = true; this.tR = 0; this.vendido = 0; this.vx = this.vz = 0; this.fleche(null, 0); this.per.u.uSangre.value = Math.min(0.3, this.per.u.uSangre.value); this.ani.accion = null; this.ani.nombre = null; this.ani.foco = null; if (this.arma && !this.sinArma) { this.sinArma = true; this.arma.visible = false; J.son.toca('choque', { x: this.p.x, y: this.p.y, z: this.p.z, vol: 0.4, tono: 1.1 }); }
    petalos(J, this.p.x, this.p.y + 1.6, this.p.z, 14, 0.6); this.control = (g, dt) => { g.frena(dt, 12); g.ani.postura('vencido'); g.tR += dt; g.ani.mirada = Math.sin(g.tR * 1.3) * 0.25; }; J.son.toca('estertor', { x: this.p.x, y: this.p.y + 1, z: this.p.z, vol: 0.5, tono: 1.1 }); this.alRendir?.(this);
  }
  ata() { this.atado = true; this.rendido = true; }
}

// Uno de los que salen del humo: pega poco, no deja sombra, y al tocarlo se deshace en pétalos
export class Doble extends Guardia {
  constructor(J, op) { super(J, op); this.nombre = 'Leteo'; this.titulo = null; this.per.malla.castShadow = false; for (const m of this.per.armas) m.castShadow = false; this.sinSombra = true; }
  fuerza(b) { return super.fuerza(b) * 0.45; }
  recibe(d, x, z, op = {}) { this.deshace(); if (!op.de && !op.flecha) this.J.hud.marca(false); }
  rematado() { this.deshace(); }
  preso() { this.deshace(); }
  deshace(mudo) { if (this.quitado) return; const { J, p } = this; petalos(J, p.x, p.y + 1.1, p.z, 60); for (let i = 0; i < 14; i++) J.fx.una(p.x + az(0.7), p.y + 0.3 + Math.random() * 1.7, p.z + az(0.7), az(0.8), 0.5, az(0.8), 1.4, 0.20 + Math.random() * 0.20, 0.62, 0.50, 0.60, 0.22, 1.5); if (!mudo) J.son.toca('loto', { x: p.x, y: p.y + 1.4, z: p.z, vol: 0.9, tono: 1.9 }); this.estado = 'muerto'; this.vida = 0; this.quita(); const i = J.guardias.indexOf(this); if (i >= 0) J.guardias.splice(i, 1); this.alDeshacer?.(this); }
  paso(dt) { if (this.quitado) return; super.paso(dt); }
}

export class Leteo extends Comandante {
  constructor(J, op) { super(J, op); for (const m of this.per.armas) if (m.userData.nombre === 'hoz') { this.hoz = m; m.visible = false; } this.arma = this.per.armas.find((m) => m.userData.nombre === 'maza'); this.dobles = []; }
  lanza(n) { super.lanza(n); if (this.etapa === 1 && n === 'mazazo') this.J.hud.pista('mazo'); }
  cambia() {
    this.etapa++; const { J, p } = this; this.vida = Math.min(this.vida, (this.etapa === 2 ? 0.66 : 0.33) * this.k.vida); this.inv = 2.4; this.combo = null; this.trasGolpe = null; this.vendido = 0; this.ani.haz('cuerno', 1.25); this.toco = this.sono = true; J.son.toca('grunido', { x: p.x, y: p.y + 1.6, z: p.z, vol: 1, tono: 0.5, ref: 9 }); J.son.toca('loto', { vol: 0.9, tono: 0.7 });
    if (this.etapa === 2) { if (this.escudo) this.escudo.visible = false; this.arma.visible = false; this.hoz.visible = true; Object.assign(this.k, { ataques: ['tajo', 'reves', 'tajo', 'embiste'], alcance: 2.25, corre: 4.7, escudo: 0.24, aguante: 100 }); this.tHumo = 0.9; }
    else { this.hoz.visible = false; this.arma.visible = true; Object.assign(this.k, { ataques: ['mazazo', 'tajo', 'reves', 'mazazo'], alcance: 2.4, corre: 5.2, escudo: 0.05, aguante: 85 }); this.furia = true; this.disipa(); }
    this.alPasar?.(this.etapa);
  }
  vence() { this.disipa(); super.vence(); }
  disipa() { for (const d of [...this.dobles]) d.deshace(true); this.dobles.length = 0; }
  // Se pierde en el humo y salen varios en corro
  humo() {
    const { J } = this, b = J.jug, n = J.cal.rango < 1 ? 2 : 3, S = this.sitio || { x: 0, z: -104, r: 9 }; this.disipa(); J.son.toca('apagar', { x: this.p.x, y: this.p.y + 1, z: this.p.z, vol: 1, tono: 0.6, ref: 8 }); const nube = (x, y, z) => { for (let i = 0; i < 26; i++) J.fx.una(x + az(1.4), y + Math.random() * 2, z + az(1.4), az(1.4), 0.5 + Math.random() * 0.5, az(1.4), 1.6 + Math.random(), 0.26 + Math.random() * 0.30, 0.60, 0.50, 0.58, 0.30, 1.3); }; nube(this.p.x, this.p.y, this.p.z);
    const a0 = Math.random() * 6.28, L = []; for (let i = 0; i <= n; i++) { const a = a0 + i / (n + 1) * 6.28; let x = b.p.x + Math.sin(a) * 5.2, z = b.p.z + Math.cos(a) * 5.2; const q = Math.hypot(x - S.x, z - S.z); if (q > S.r) { x = S.x + (x - S.x) / q * S.r; z = S.z + (z - S.z) / q * S.r; } const k = J.nav.cerca(x, z, S.y ?? this.p.y, 5); if (k >= 0) { const [u, v] = J.nav.xz(k); L.push([u, J.nav.h[k], v]); } } if (!L.length) return; const m = Math.floor(Math.random() * L.length);
    L.forEach(([x, y, z], i) => { nube(x, y, z); if (i === m) { this.p.x = x; this.p.z = z; this.p.y = y; this.vx = this.vz = 0; this.ruta = null; this.g = Math.atan2(b.p.x - x, b.p.z - z); this.coloca(); } else { const d = new Doble(J, { tipo: 'doble', x, y, z, g: Math.atan2(b.p.x - x, b.p.z - z), clave: 'doble', fijado: true }); d.clave = 'doble'; d.p.y = d.sueloEn(x, z, y + 0.2); d.coloca(); d.cd = 1 + Math.random() * 1.5; d.alDeshacer = (q) => { const j = this.dobles.indexOf(q); if (j >= 0) this.dobles.splice(j, 1); }; J.guardias.push(d); this.dobles.push(d); } }); this.cd = 1.2; this.ani.accion = null; this.ani.nombre = null; J.hud.pista('sombra');
  }
  e_combate(dt) {
    if (this.etapa === 2 && this.ani.enCurso !== 'cuerno') { this.tHumo -= dt * (this.dobles.length ? 0.55 : 1.5); if (this.tHumo <= 0 && !this.ani.enCurso) { this.tHumo = 13; this.humo(); return; } } super.e_combate(dt);
  }
  quita() { this.disipa(); super.quita(); }
}
void difAng; void limita;
