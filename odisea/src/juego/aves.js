// Las gaviotas de Trinacia: dan vueltas sobre la playa, de vez en cuando se quedan quietas contra el viento y, si les das, caen y se recogen.
// Para las flechas son un blanco como cualquier otro.
import { Gaviota } from '../personajes/menudo.js';
import { acercaAng, difAng, limita } from '../nucleo/mates.js';
import { costa, NIVEL } from '../mundo/trinacia.js';
const hyp = Math.hypot, rnd = Math.random; let nId = 0;

export class Ave {
  constructor(B, i) {
    this.B = B; this.J = B.J; this.i = i; this.id = 'ave' + nId++; this.tipo = 'ave'; this.bando = 't'; this.op = {}; this.k = { lejos: true, animal: true, testa: 0.10, vida: 1, nombre: 'Gaviota' }; this.vida = 1; this.det = 0; this.clave = 'ave'; this.estado = 'guion'; this.dc = 20; this.tVida = 0; this.vendido = 0; this.tam = 1.45; this.cu = new Gaviota(B.J.M.escena, this.tam); this.a = i * 2.4 + rnd(); this.rr = 5.5 + 4.5 * rnd(); this.al = -0.8 + 2.2 * rnd(); this.tC = 3 + rnd() * 6; this.v = { x: 0, y: 0, z: 0 }; this.g = 0; this.lad = 0; this.p = { x: 0, y: 0, z: 0 }; this.meta(this.p); this.cu.g.rotation.order = 'YXZ'; this.per = { raiz: this.cu.g, esq: { huesos: Array.from({ length: 12 }, () => ({ matrix: this.cu.g.matrix.clone().identity() })) } };
  }
  get vivo() { return this.estado !== 'muerto'; } get etereo() { return this.estado === 'muerto'; } get bl() { return null; }
  cabeza() { return { x: this.p.x, y: this.p.y, z: this.p.z }; } ojos() { return this.p.y; } escalaY() { return 0.3; } cual() { return 0; } oye() { } apoyos() { return []; } alerta() { } posa() { }
  bultos() { const { p } = this; return [{ x: p.x, y: p.y, z: p.z, r: (this.J.cal.rango < 1 ? 0.52 : 0.40) * (this.J.dif.vista < 1 ? 1.3 : 1) }]; }
  meta(o) { const { c } = this.B; o.x = c.x + Math.sin(this.a) * this.rr * 1.25; o.z = c.z + Math.cos(this.a) * this.rr * 0.8; o.y = c.y + this.al; return o; }
  recibe() { if (!this.vivo) return 'nada'; const { J, p } = this; this.estado = 'muerto'; this.t = 0; this.v.y = 1.2; this.gir = (rnd() - 0.5) * 9; J.son.toca('pajaro', { x: p.x, y: p.y, z: p.z, vol: 1, tono: 0.55, ref: 12, max: 90 }); J.son.toca('carne', { x: p.x, y: p.y, z: p.z, vol: 0.6, tono: 1.4, ref: 10, max: 80 }); for (let i = 0; i < 16; i++) J.fx.una(p.x, p.y, p.z, (rnd() - 0.5) * 3, rnd() * 1.6, (rnd() - 0.5) * 3, 1.8, 0.05 + rnd() * 0.05, 0.85, 0.85, 0.82, 0.8, 0.9); this.B.dada(this); return 'golpe'; }
  paso(dt) {
    const { p, v, cu, J } = this; if (this.vivo) {
      const M = this.meta(this.q ||= {}); this.tC -= dt; const quieta = this.tC < 0 && this.B.susto <= 0; if (this.tC < -2.8) this.tC = 5 + rnd() * 5; if (!quieta) this.a += dt * (0.52 + 0.05 * this.i % 0.2) * (this.B.susto > 0 ? 1.5 : 1); const k = quieta ? 0.35 : 1.7, dx = M.x - p.x, dy = M.y - p.y + 0.25 * Math.sin(this.a * 3), dz = M.z - p.z, a0 = this.g;
      if (quieta) { v.x += (-v.x) * 2 * dt; v.z += (-v.z) * 2 * dt; v.y += (0.3 * Math.sin(this.a * 5 + this.tC * 3) - v.y) * 2 * dt; this.g = acercaAng(this.g, 0.3, 2, dt); } else { const T = 5.2; v.x += (limita(dx * k, -T, T) - v.x) * 2.2 * dt; v.z += (limita(dz * k, -T, T) - v.z) * 2.2 * dt; v.y += (limita(dy, -2, 2) - v.y) * 2 * dt; if (hyp(v.x, v.z) > 0.4) this.g = acercaAng(this.g, Math.atan2(v.x, v.z), 5, dt); }
      p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt; const gi = difAng(a0, this.g) / Math.max(dt, 0.001); this.lad += (limita(-gi * 0.5, -0.8, 0.8) - this.lad) * Math.min(1, dt * 4); cu.g.position.set(p.x, p.y, p.z); cu.g.rotation.set(limita(-v.y * 0.15 - (quieta ? 0.45 : 0), -0.6, 0.5), this.g, this.lad); cu.paso(dt, quieta ? 1 : v.y > 0.35 || Math.sin(this.a * 2.3 + this.i) > 0.45 ? 0.8 : 0.05);
      if (rnd() < dt * 0.05) J.son.toca('pajaro', { x: p.x, y: p.y, z: p.z, vol: 0.5, tono: 0.62, ref: 10, max: 90 }); return;
    }
    // ya caída: baja dando vueltas y se queda donde da; si es en el agua, la trae la marea
    if (this.suelo) { if (this.flota) { const c = costa(p.x, p.z); this.t += dt; if (c > -0.6) p.z -= dt * 0.9; p.y = Math.max(J.col.altura(p.x, p.z), NIVEL + 0.02) + 0.05 + 0.04 * Math.sin(this.t * 2); cu.g.position.set(p.x, p.y, p.z); } return; }
    v.y -= 8.5 * dt; v.x *= 1 - 0.5 * dt; v.z *= 1 - 0.5 * dt; p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt; this.t += dt; cu.ab = Math.max(0.25, cu.ab - dt * 1.4); cu.pinta(0.75 + 0.25 * Math.sin(this.t * 15)); cu.g.rotation.x += 1.7 * dt; cu.g.rotation.y += this.gir * dt; const h = J.col.altura(p.x, p.z); if (p.y <= Math.max(h, NIVEL) + 0.10) { this.suelo = true; this.flota = h < NIVEL; p.y = Math.max(h, NIVEL) + 0.09; cu.ab = 0.45; cu.pinta(-0.12); cu.g.rotation.set(0.1, cu.g.rotation.y, 0.35); J.son.toca(this.flota ? 'chapoteo' : 'blando', { x: p.x, y: p.y, z: p.z, vol: 0.9, tono: this.flota ? 1.2 : 0.8, ref: 8, max: 60 }); if (!this.flota) J.fx.polvo(p.x, p.y, p.z, 6, 0.6); this.B.cayo(this); }
    cu.g.position.set(p.x, p.y, p.z);
  }
  quita() { if (this.quitado) return; this.quitado = true; this.cu.quita(); }
}

// La bandada entera. alCoger(): cada pieza que Odiseo recoge del suelo
export class Bandada {
  constructor(J, n, alCoger) { this.J = J; this.alCoger = alCoger; this.t = rnd() * 40; this.c = { x: 0, y: 11, z: 39 }; this.susto = 0; this.l = []; this.caidas = []; this.mueve(0); for (let i = 0; i < n; i++) { const a = new Ave(this, i); this.l.push(a); J.guardias.push(a); } }
  mueve(dt) { this.t += dt; this.susto -= dt; const { c } = this; c.x = -3 + 11 * Math.sin(this.t * 0.11); c.z = 36.5 + 3 * Math.cos(this.t * 0.17); c.y += ((this.susto > 0 ? 14.5 : 10.4) - c.y) * Math.min(1, dt * 0.8); }
  dada(a) { this.susto = 4; const { guardias } = this.J, i = guardias.indexOf(a); if (i >= 0) this.J.luego(0, () => { const k = guardias.indexOf(a); if (k >= 0) guardias.splice(k, 1); }); this.caidas.push(a); this.J.cuenta.aves9 = (this.J.cuenta.aves9 || 0) + 1; }
  cayo() { this.J.hud.pista('cae9'); }
  get quedan() { return this.l.filter((a) => a.vivo).length; }
  paso(dt) { this.mueve(dt); const { p } = this.J.jug; for (const a of [...this.caidas]) { a.paso(dt); if (a.suelo && hyp(a.p.x - p.x, a.p.z - p.z) < 1.7 && this.alCoger(a) !== false) { a.quita(); this.caidas.splice(this.caidas.indexOf(a), 1); } } }
  marcas(l) { for (const a of this.caidas) if (a.suelo) l.push({ x: a.p.x, y: a.p.y + 0.6, z: a.p.z, sec: true }); }
  quita() { const { guardias } = this.J; for (const a of this.l) { const i = guardias.indexOf(a); if (i >= 0) guardias.splice(i, 1); a.quita(); } this.l = []; this.caidas = []; }
}
