// A oscuras con un ciego. Lo que queda de la cueva después de la estaca: él gime y anda, y mientras gime no oye; de pronto calla
// y escucha, y entonces hasta una rama es demasiado. Hay que juntar a los tres que se han quedado sueltos y robarle de la cama los
// mimbres con que se atará a los hombres bajo los carneros. Y los vecinos, que han acudido a los gritos, miran desde el agujero del humo.
import * as THREE from '../../vendor/three.min.js';
import { limita, mezcla, suave } from '../nucleo/mates.js';
import { PISO, SALA, enSala } from '../mundo/antro.js';

const hyp = Math.hypot, az = (k) => (Math.random() - 0.5) * k, TIRON = 1.7, LECHO = { x: 2.4, z: -59.7 }, HUMO = [0.2, PISO + 12.6, -46];
const _y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
const luzTea = (cono) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: cono ? THREE.DoubleSide : THREE.FrontSide, uniforms: { uF: { value: 0 }, uT: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: cono ? 'varying vec2 vUv; uniform float uF,uT; void main(){ float p=.86+.14*sin(uT*11.+vUv.x*6.3); gl_FragColor=vec4(vec3(1.,.50,.18)*.085*uF*p*smoothstep(0.,.25,vUv.y)*(.35+.65*vUv.y),1.); }' : 'varying vec2 vUv; uniform float uF,uT; void main(){ float d=length(vUv-.5)*2., p=.88+.12*sin(uT*9.); gl_FragColor=vec4(vec3(1.,.48,.16)*.62*uF*p*(smoothstep(1.,.72,d)*.55+smoothstep(1.,.93,d)*smoothstep(.80,.93,d)*.75),1.); }' });

export class Oscuras {
  constructor(S, h) {
    const { J } = S; this.S = S; this.J = J; this.haz3 = S.hechos.includes(3) ? 3 : 0; this.tir = 0; this.cr = 0; this.ax = null; this.t = 0; J.M.mimbres.forEach((m, i) => { m.visible = i >= this.haz3; }); this.V = []; if (!h?.v && !S.hechos.length) this.vecinos(); const q = S.pol; q.alLanzarse = () => { J.cuenta.oido = (J.cuenta.oido || 0) + 1; J.hud.aviso('¡Te ha oído!', 1.5); S.di('oy1', ['Odiseo', 'Quieto. Que golpee el aire.', 2]); };
  }
  // ------------------------------------------------------------ las teas del agujero del humo
  vecinos() {
    const { J } = this; this.tV = 46; this.V = [0, 1].map((i) => { const disco = new THREE.Mesh(new THREE.CircleGeometry(1, 44), luzTea(false)), cono = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 1, 1, 30, 1, true), luzTea(true)); disco.rotation.x = -Math.PI / 2; disco.renderOrder = 3; cono.renderOrder = 4; J.M.escena.add(disco, cono); const luz = { x: 0, y: PISO + 2.2, z: -46, f: 0, c: [1, 0.50, 0.20], on: true, dia: true }; J.lucesDin.push(luz); const x = i ? 4 : -2, z = i ? -36 : -52; return { i, disco, cono, luz, x, z, dx: x, dz: z, esp: 1 + i, f: 0, v: 0, h: [HUMO[0] + (i ? 0.9 : -0.9), HUMO[1], HUMO[2] + (i ? 0.7 : -0.7)] }; });
    J.luego(5.5, () => { if (this.V.length) J.hud.dialogo([['Un vecino', '¿Nadie, dices? Aparta, que alumbre.', 2.6], ['Un vecino', 'Si hay alguien ahí abajo, lo veremos.', 2.4]]); }); J.luego(8, () => this.V.length && J.hud.pista('teas'));
  }
  quitaV() { const { J } = this; for (const v of this.V) { J.M.escena.remove(v.disco, v.cono); for (const m of [v.disco, v.cono]) { m.geometry.dispose(); m.material.dispose(); } const i = J.lucesDin.indexOf(v.luz); if (i >= 0) J.lucesDin.splice(i, 1); } this.V = []; }
  alumbran(dt) {
    const { J, S } = this, ju = J.jug; if (!this.V.length) return; this.tV -= dt; const va = this.tV < 0;
    if (va && !this.adios) { this.adios = true; J.hud.dialogo([['Un vecino', 'Aquí no hay nadie. Será mal de los dioses.', 2.8], ['Un vecino', 'Rézale a tu padre, Poseidón. Nosotros nos volvemos a dormir.', 3.4]]); this.marca = true; J.luego(6.4, () => { if (S.fase === 22 && ju.vivo) S.guarda22(); }); }
    for (const v of this.V) {
      v.f = limita(v.f + (va ? -0.7 : 0.8) * dt); if ((v.esp -= dt) <= 0) { for (let k = 0; k < 9; k++) { const cer = Math.random() < 0.55, a = Math.random() * 6.28, r = cer ? 2.2 + Math.random() * 4.5 : 4 + Math.random() * 11, x = (cer ? ju.p.x : SALA.x) + Math.sin(a) * r, z = (cer ? ju.p.z : SALA.z) + Math.cos(a) * r * (cer ? 1 : 1.15); if (enSala(x, z) < 0.86 && hyp(x - this.S.pol.p.x, z - this.S.pol.p.z) > 1.5) { v.dx = x; v.dz = z; break; } } v.esp = 1.2 + Math.random() * 1.4 + hyp(v.dx - v.x, v.dz - v.z) / 2.1; }
      const dx = v.dx - v.x, dz = v.dz - v.z, d = hyp(dx, dz), m = Math.min(d, 2.1 * dt * suave(0, 1.2, d + 0.15)); if (d > 0.02) { v.x += dx / d * m; v.z += dz / d * m; } const R = 1.9, y = PISO + 0.05 + 0.03 * v.i, u = v.disco.material.uniforms; v.disco.position.set(v.x, S.suelo(v.x, v.z) + 0.05, v.z); v.disco.scale.setScalar(R); u.uF.value = v.f; u.uT.value = this.t + v.i * 2; v.cono.material.uniforms.uF.value = v.f; v.cono.material.uniforms.uT.value = this.t + v.i * 2;
      _d.set(v.h[0] - v.x, v.h[1] - y, v.h[2] - v.z); const l = _d.length(); _d.divideScalar(l); v.cono.position.set((v.h[0] + v.x) / 2, (v.h[1] + y) / 2, (v.h[2] + v.z) / 2); v.cono.quaternion.setFromUnitVectors(_y, _d); v.cono.scale.set(R, l, R); v.luz.x = v.x; v.luz.z = v.z; v.luz.f = 5.5 * v.f * (0.9 + 0.1 * Math.sin(this.t * 9 + v.i)); if (Math.random() < dt * 2.5 * v.f) J.fx.chispas(v.h[0], v.h[1] - 1, v.h[2], 0, -0.4, 0, 1);
      const dj = hyp(ju.p.x - v.x, ju.p.z - v.z), da = !va && v.f > 0.7 && ju.vivo && dj < R * 0.92 && J.col.libre(v.h[0], v.h[1] - 0.4, v.h[2], ju.p.x, ju.ojos(), ju.p.z); v.v = limita(v.v + (da ? 2.3 : -1.5) * dt); if (v.v >= 1 && !(this.tG > J.t)) { this.tG = J.t + 7; J.cuenta.alumbrado = (J.cuenta.alumbrado || 0) + 1; J.hud.subtitulo('Un vecino', ['¡Ahí! ¡Algo se mueve a tus pies!', '¡Junto a ti, Polifemo!', '¡Lo veo! ¡Ahí, ahí!'][Math.floor(Math.random() * 3)], 2); S.pol.oido = { x: ju.p.x + az(1), z: ju.p.z + az(1), r: 40, t: J.t }; v.v = 0; v.esp = 0; }
    }
    if (va && this.V.every((v) => v.f <= 0)) this.quitaV();
  }

  // ------------------------------------------------------------ lo que cruje
  crujen(dt) {
    const { J, S } = this, ju = J.jug, p = ju.p; if (!ju.vivo || !ju.suelo) return; if (!this.ax) { this.ax = { x: p.x, z: p.z }; return; } const d = hyp(p.x - this.ax.x, p.z - this.ax.z); this.ax.x = p.x; this.ax.z = p.z; if (d > 1) return; const c = J.M.cruje.find(([x, z, r]) => hyp(x - p.x, z - p.z) < r + 0.1); if (!c) { this.cr = Math.min(this.cr, 0.3); return; }
    if ((this.cr -= d) > 0) return; this.cr = 0.62; const f = ju.agachado ? 0 : 1; J.son.toca('crujido', { x: p.x, y: p.y, z: p.z, vol: 0.55 + 0.4 * f, tono: 1.9 + Math.random() * 0.4 }); for (let i = 0; i < 6; i++) J.fx.una(p.x + az(0.4), p.y + 0.05, p.z + az(0.4), az(1.4), 0.8 + Math.random(), az(1.4), 0.5, 0.012, 0.5, 0.38, 0.24, 0.9, 9); J.ruido(p.x, p.y, p.z, f ? 16 : 9, 'rama'); J.cuenta.ramas = (J.cuenta.ramas || 0) + 1; S.di('rama', ['Odiseo', 'Leña seca y huesos. Hay que rodearlos.', 2.2]);
  }
  // El paso agachado también cuenta: aquí no hay ruido pequeño
  paso(dt) { this.t += dt; this.alumbran(dt); this.crujen(dt); if (this.S.pol?.cic) { const e = this.S.pol.cic.e; if (e !== this.eA) { this.eA = e; if (e === 'avisa') this.S.di('calla', ['Odiseo', 'Se ha callado. Escucha. Quietos.', 2]); this.S.texto(); } } }

  // ------------------------------------------------------------ los mimbres de la cama
  usables(U) {
    const { J, S } = this; if (this.haz3 > 2) return; const m = () => J.M.mimbres[Math.min(2, this.haz3)].position;
    U.push({ x: LECHO.x, y: PISO + 1, z: LECHO.z, r: 2.9, texto: 'Sacar los mimbres', mant: 99, guarda: true, faena: { tipo: 'agarra', max: 0.60, baja: () => 0.80, sitio: () => ({ x: m().x, z: m().z + 1.12 }), mira: () => ({ x: m().x, y: PISO + 0.42, z: m().z }), manos: () => { const q = m(), y = PISO + 0.46 + 0.05 * Math.sin(this.t * 5), z = q.z + 0.07; return [[q.x - 0.24, y, z], [q.x + 0.24, y, z]]; }, eje: () => [[1, 0.15, 0], [-1, 0.15, 0]], avance: () => -0.12 * this.tir }, ok: () => this.haz3 < 3, mientras: (_, dt) => {
      const g = J.M.mimbres[this.haz3], e = S.pol.cic?.e, mal = e === 'escucha' || e === 'avisa'; this.tir = Math.min(1, this.tir + dt / TIRON); J.usoP = (this.haz3 + this.tir) / 3; g.z0 ??= g.position.z; g.position.z = g.z0 + 0.42 * this.tir; g.rotation.x = 0.12 * Math.sin(this.t * 14) * this.tir; if ((this.tR = (this.tR || 0) - dt) <= 0) { this.tR = 0.42; J.son.toca('hojas', { x: g.position.x, y: PISO + 0.4, z: g.position.z, vol: mal ? 0.7 : 0.35, tono: 1.2 }); J.ruido(LECHO.x, PISO, LECHO.z, mal ? 7.5 : 2, 'mimbre'); } if (mal) S.di('mimbre', ['Odiseo', 'Solo cuando gime. Así no lo oye.', 2.2]);
      if (this.tir >= 1) { g.visible = false; g.position.z = g.z0; g.rotation.x = 0; this.tir = 0; this.haz3++; J.son.toca('cuerda', { vol: 0.5, tono: 0.9 }); if (this.haz3 > 2) { J.cola(0.3); S.hechos.push(3); S.junta22('los mimbres de su cama', [LECHO.x, LECHO.z + 0.8]); J.hud.subtitulo('Odiseo', 'Con esto se ata a un hombre bajo un carnero.', 2.6); } else S.texto(); }
    }, haz() { } });
  }
  marcas(l) { if (this.haz3 < 3) l.push({ x: LECHO.x, y: PISO + 1.8, z: LECHO.z - 0.8 }); for (const v of this.V) if (v.v > 0.05) l.push({ x: v.x, y: PISO + 0.6, z: v.z, color: '#ff7a2a', sec: true }); }
  // Una oreja sobre su cabeza: verde mientras gime, roja cuando escucha
  medidor() { const q = this.S.pol; if (!q) return null; const o = q.cabeza(), e = q.cic?.e || 'gime'; return { x: o.x, y: o.y + 1.35, z: o.z, tipo: 'oreja', v: e === 'escucha' ? 1 - limita(q.cic.t / q.cic.d) : e === 'avisa' ? 1 : e === 'ataca' ? 1 : 0, e, alerta: e === 'escucha' || e === 'ataca' || e === 'avisa' }; }
  acaba() { this.quitaV(); for (const m of this.J.M.mimbres) if (m.z0 !== undefined) m.position.z = m.z0; }
}
void mezcla;
