// Pescar con sedal y anzuelo de hueso, a mano, desde la roca. Se echa, se espera, se clava y se recoge cuando el pez cede; cuando tira, se suelta o se rompe.
import * as THREE from '../../vendor/three.min.js';
import { PI, az } from './etapa.js';
import { Cabo } from '../graficos/vela.js';
import { Pez } from '../personajes/menudo.js';
import { limita, mezcla, suave } from '../nucleo/mates.js';
const rnd = Math.random, ESPUMA = [0.72, 0.80, 0.83];

export class Pesca {
  // alPescar(): un pez en la mano · alDejar(): se levanta y se va · frio: cuánto tardan en picar (1, lo normal)
  constructor(S, { alPescar, alDejar, frio = 1 }) {
    this.S = S; this.J = S.J; this.alPescar = alPescar; this.alDejar = alDejar; this.frio = frio; this.e = 'nada'; this.t = 0; this.ten = 0; this.d = 1; this.tiron = 0; const { J } = this, g = J.M.escena; this.hilo = new Cabo(g, null, 0.0045, 26); this.hilo.fino = -2.6; this.hilo.m.material.color.set(0xf4ecd8); this.hilo.m.material.emissive.set(0x4a443a); this.hilo.m.castShadow = false; this.hilo.ve = false; this.pez = new Pez(g, 1.45);
    this.corcho = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14).scale(1, 0.85, 1), new THREE.MeshStandardMaterial({ color: 0xd9552e, roughness: 0.6 })); { const v = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.42, 8).translate(0, 0.27, 0), new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.7, emissive: 0x3a3833 })); this.corcho.add(v); } this.corcho.visible = false; g.add(this.corcho); this.aro = { x: 0, z: 0 };
  }
  get activa() { return this.e !== 'nada'; }
  entra(q) { const { J } = this, ju = J.jug; this.q = q; ju.coloca(q.x, J.M.altura(q.x, q.z), q.z, q.g, -0.16); ju.modo = 'guion'; ju.tirando = false; ju.bloquea = false; document.body.classList.add('bogando'); this.echa(); }
  sale() { const { J, S } = this; if (!this.activa) return; this.e = 'nada'; S.porte = S.accion = null; if (J.jug.modo === 'guion') J.jug.modo = 'pie'; document.body.classList.remove('bogando'); this.hilo.ve = this.corcho.visible = this.pez.g.visible = false; this.alDejar?.(); }
  pon(e) { this.e = e; this.t = 0; }
  echa() { const { q } = this, l = 8.5 + 2.5 * rnd(), a = q.g + az(0.35); this.ax = q.x + Math.sin(a) * l; this.az = q.z + Math.cos(a) * l; this.d = 1; this.ten = 0.15; this.espera = (1.5 + 2.2 * rnd()) * this.frio; this.pez.g.visible = false; this.pon('echa'); this.J.son.toca('silbido', { vol: 0.4, tono: 1.5, en: 0.38 }); }
  salpica(n, f = 1) { const { J } = this; for (let i = 0; i < n; i++) J.fx.una(this.aro.x + az(0.4), 0.05, this.aro.z + az(0.4), az(2.4) * f, (1 + rnd() * 2) * f, az(2.4) * f, 0.7, 0.04 + rnd() * 0.05, ...ESPUMA, 0.6, 9.8); }
  suena(n, vol, tono) { this.J.son.toca(n, { x: this.aro.x, y: 0, z: this.aro.z, vol, tono, ref: 9, max: 60 }); }
  paso(dt) {
    if (!this.activa) return; const { J, S } = this, E = J.ent, ju = J.jug, usa = E.mantiene('usar'), toca = usa && !this.usaba; this.usaba = usa; this.t += dt; ju.v.x = ju.v.z = 0; ju.bob = 0; const t = this.t, e = this.e;
    this.tSal = Math.hypot(E.mx || 0, E.my || 0) > 0.55 ? (this.tSal || 0) + dt : 0; if (this.tSal > 0.22 || !ju.vivo) { this.sale(); return; }
    if (e === 'echa') { S.accion = { texto: 'Echando el sedal' }; if (t > 0.95) { this.pon('espera'); this.salpica(8, 0.6); this.suena('chapoteo', 0.35, 1.8); } }
    else if (e === 'espera') { S.accion = { texto: 'Espera a que pique' }; if (t > this.espera) { this.pon('pica'); this.salpica(16); this.suena('chapoteo', 0.8, 1.5); J.son.toca('cuerda', { vol: 0.7, tono: 1.5 }); ju.tiembla(0.02); } else if (toca && t > 0.3) this.espera = Math.max(this.espera, t + 0.9); }
    else if (e === 'pica') { S.accion = { texto: '¡Ha picado! Tira' }; if (usa) { this.pon('lucha'); this.cede = 1.1 + rnd() * 0.7; this.tiraP = false; J.son.toca('grunido', { vol: 0.25, tono: 1.1 }); } else if (t > 1.7 / (J.dif.ritmo || 1)) { J.hud.aviso('Se ha soltado', 1.4); this.espera = 1.2 + 1.4 * rnd(); this.pon('espera'); } }
    else if (e === 'lucha') {
      this.cede -= dt; if (this.cede <= 0) { this.tiraP = !this.tiraP; this.cede = this.tiraP ? 0.75 + rnd() * 0.5 : 1.15 + rnd() * 0.9; if (this.tiraP) { this.salpica(12); this.suena('chapoteo', 0.7, 1.3); J.son.toca('cuerda', { vol: 0.6, tono: 1.8 }); ju.tiembla(0.018); } } const f = this.tiraP;
      if (usa) { this.d -= dt * (f ? 0.03 : 0.34); this.ten += dt * (f ? 0.95 * (J.dif.ritmo || 1) : this.ten > 0.45 ? -0.35 : 0.25); if (Math.floor(t * 3) !== Math.floor((t - dt) * 3)) J.son.toca('cuerda', { vol: 0.25, tono: 1.3 + this.ten * 0.5 }); } else { this.d = Math.min(1, this.d + dt * (f ? 0.10 : 0.02)); this.ten = Math.max(0.05, this.ten - dt * 1.3); }
      S.accion = { texto: f ? '¡Suelta, que se rompe!' : 'Recoge' }; if (this.ten >= 1) { J.son.toca('arco_suelta', { vol: 0.9, tono: 1.5 }); J.hud.aviso('Se ha roto el sedal', 1.6); J.cuenta.roto9 = (J.cuenta.roto9 || 0) + 1; this.salpica(10); this.pon('rota'); } else if (this.d <= 0) { this.pon('saca'); this.salpica(26, 1.3); this.suena('chapoteo', 1, 1.1); }
    } else if (e === 'rota') { S.accion = { texto: 'Atando otro anzuelo' }; if (t > 1.5) this.echa(); }
    else if (e === 'saca') { S.accion = null; if (t > 1.35) { this.pez.g.visible = false; J.son.toca('blando', { vol: 0.6, tono: 1.4 }); const sigue = this.alPescar(); if (this.e === 'saca') sigue === false ? this.sale() : this.echa(); } }
    if (this.activa) this.dibuja(dt);
  }
  dibuja(dt) {
    const { J, S, e, t, q } = this, ju = J.jug, B = J.brazos.faena, usa = J.ent.mantiene('usar'); if (!B) return; J.cam.updateMatrixWorld(true); const lu = e === 'lucha', k = lu ? this.d : 1, s = Math.sin(q.g), c = Math.cos(q.g), y = J.M.altura(q.x, q.z);
    const bx = mezcla(q.x + s * 2.6, this.ax, k), bz = mezcla(q.z + c * 2.6, this.az, k), w = lu ? 0.7 : 0.05; this.aro.x = bx + w * Math.sin(this.t * 2.3) * k; this.aro.z = bz + w * Math.cos(this.t * 1.9) * k; const pica = e === 'pica' || lu;
    // la mano izquierda guía el sedal; la derecha lo lanza por encima del hombro, lo sostiene o cobra a tirones
    this.brazo = ((this.brazo || 0) + (lu && usa && !this.tiraP ? dt * 1.5 : 0)) % 1; const u = this.brazo, co = u < 0.62 ? suave(0, 0.62, u) : 1 - suave(0.62, 1, u), a = e === 'echa' ? suave(0, 0.32, t) * (1 - suave(0.36, 0.55, t)) : 0, vi = (lu && this.tiraP ? 0.010 : 0) * Math.sin(J.t * 47), su = lu && !usa ? 0.05 : 0;
    const L = B.mundo([-0.045, -0.150 - su + vi, 0.46], this.L ||= {}), R = B.mundo([mezcla(0.075, 0.26, a) + 0.02 * co, mezcla(-0.165 - su, 0.10, a) - 0.045 * co + vi, mezcla(0.43, 0.24, a) - 0.13 * co], this.R_ ||= {}); let dx = this.aro.x - L.x, dy = -L.y, dz = this.aro.z - L.z; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    this.P ||= { f: { tipo: 'agarra', ocupa: true, max: 0.52, manos: () => [[this.L.x, this.L.y, this.L.z], [this.R_.x, this.R_.y, this.R_.z]], eje: () => [this.DL, this.DR] }, p: 0, t: 0, fin: 0 }; this.DL = [dx, dy, dz]; this.DR = a > 0.05 ? [0, 0.6, 0.8] : [-dx * 0.2 + 0.1, 0.35, -dz * 0.4]; this.P.t += dt; S.porte = e === 'rota' ? null : this.P;
    let fx = this.aro.x, fy = 0.02 + 0.03 * Math.sin(J.t * 2.1), fz = this.aro.z; if (e === 'echa') { const v = suave(0.40, 0.95, t); fx = mezcla(R.x, this.ax, v); fz = mezcla(R.z, this.az, v); fy = mezcla(R.y, 0, v) + 5.2 * v * (1 - v); } else if (e === 'espera') { const f = this.espera - t; if (f < 0.9 && f > 0.55) fy -= 0.05; } else if (pica) fy = -0.12;
    if (e === 'saca') { const v = suave(0, 0.75, t), z = this.pez.g; z.visible = true; fx = mezcla(this.aro.x, L.x + s * 0.35, v); fz = mezcla(this.aro.z, L.z + c * 0.35, v); fy = mezcla(-0.1, L.y - 0.16, v) + 1.9 * v * (1 - v) + y * 0; z.position.set(fx, fy, fz); z.rotation.order = 'YXZ'; z.rotation.x = -1.15; this.pez.gy = q.g + 1.35; this.pez.paso(dt, 1.4 - 0.6 * v); fy += 0.30; if (rnd() < dt * 40) J.fx.una(fx, fy - 0.3, fz, az(1), 0.3, az(1), 0.6, 0.04, ...ESPUMA, 0.6, 9.8); }
    else if (lu && Math.sin(this.t * 5) > 0.2 && rnd() < dt * 12) this.salpica(2, 0.7);
    this.corcho.visible = e !== 'rota' && e !== 'saca' && !pica; this.corcho.position.set(fx, fy, fz); this.hilo.ve = e !== 'rota' && !(e === 'echa' && t < 0.36); this.hilo.pon(L, { x: fx, y: fy, z: fz }, e === 'espera' ? 0.55 : e === 'echa' ? 0.3 : mezcla(0.5, 0, limita(this.ten * 2)), lu ? 0.012 * this.ten : 0); void PI;
  }
  medidor() { if (this.e !== 'lucha') return null; const t = this.ten; return { tipo: 'barra', fig: 'pez', v: t, color: t > 0.72 ? '#ff5a3a' : t > 0.45 ? '#ffb04a' : '#9fd67a', dia: this.tiraP ? 'Tira: suelta el sedal' : 'Cede: recoge' }; }
  quita() { this.sale(); this.hilo.quita(); this.pez.quita(); this.corcho.removeFromParent(); this.corcho.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); }
}
