// Flechas y jabalinas: vuelo con caída, impacto en paredes, antorchas, escudos, guardias o en Odiseo.
// Las flechas clavadas se recogen al pasar: del suelo, de los caídos y de los escudos, sean de quien sean.
import * as THREE from '../../vendor/three.min.js';
import { geoArma } from '../personajes/armas.js';
import { materialPersonaje } from '../personajes/modelo.js';
const _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), _d = new THREE.Vector3(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Vector3(), CUPO = 2, AGUANTA = 4.5, ENESCUDO = 14; // flechas que aguanta un escudo antes de soltar la primera; segundos que una flecha dura en el cuerpo de un vivo y en un escudo
// Adónde hay que apuntar para que el tiro llegue a la vez que el blanco: o, quien tira; q, el blanco; v, lo que corre; vel y gr, los del proyectil
export function adelanta(o, q, v, vel, gr) { let t = Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) / vel; const r = { x: 0, y: 0, z: 0, t: 0 }; for (let i = 0; i < 4; i++) { r.x = q.x + v.x * t; r.z = q.z + v.z * t; r.y = q.y + 0.5 * gr * t * t; t = Math.hypot(r.x - o.x, q.y - o.y, r.z - o.z) / vel; } r.t = t; return r; }
export class Proyectiles {
  constructor(J, escena) { this.J = J; this.mat = materialPersonaje({ paleta: { 4: '#5a3d26' }, detalle: false }); this.l = []; const pon = (n, c) => { for (let i = 0; i < c; i++) { const m = new THREE.Mesh(geoArma(n), this.mat); m.visible = false; m.castShadow = true; escena.add(m); this.l.push({ m, n, e: 0, t: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), rel: new THREE.Matrix4() }); } }; pon('flecha', J.cal.rango < 1 ? 48 : 64); pon('lanza', 8); pon('venablo', 14); }
  limpia() { for (const f of this.l) { f.e = 0; f.m.visible = false; f.m.matrixAutoUpdate = true; } }
  dispara(n, x, y, z, dx, dy, dz, vel, dano, de) { let f = null; for (const q of this.l) if (q.n === n && (!f || q.e === 0 && f.e !== 0 || (q.e === f.e && q.t > f.t))) f = q; f.e = 1; f.t = 0; f.p.set(x, y, z); f.v.set(dx * vel, dy * vel, dz * vel); f.dano = dano; f.de = de; f.zum = false; f.m.visible = true; f.m.matrixAutoUpdate = true; f.gu = f.sop = f.cor = null; f.arpon = false; f.m.scale.setScalar(1); this.orienta(f); return f; }
  // Una lanza que se suelta sin arrojarla, o que se vuelve a coger
  deja(p, g) { const f = this.dispara('lanza', p.x + Math.sin(g) * 0.5, p.y + 0.4, p.z + Math.cos(g) * 0.5, Math.sin(g), 0, Math.cos(g), 1, 0, null); this.alSuelo(f); }
  lanzaEn(p, r = 1.9, menos = null) { let m = null, mc = r; for (const f of this.l) if (f !== menos && f.n === 'lanza' && f.e === 2 && (!f.de || f.arpon) && (!f.cor || f.cor.tumbado) && this.esMia(f) && Math.abs(f.p.y - p.y) < 2) { const d = Math.hypot(f.p.x - p.x, f.p.z - p.z); if (d < mc) { mc = d; m = f; } } return m; }
  // La lanza plantada se queda en el caballo que entró en ella
  ensarta(k, g) { const f = this.dispara('lanza', 0, 0, 0, Math.sin(g), 0.12, Math.cos(g), 1, 0, null), r = k.raiz.position; f.p.set(r.x - Math.sin(g) * 0.1, r.y + 1.12, r.z - Math.cos(g) * 0.1); this.orienta(f); f.e = 2; f.t = 0; k.raiz.updateMatrixWorld(); _m.multiplyMatrices(k.raiz.matrixWorld, k.M[1]).invert(); f.m.updateMatrix(); f.rel.multiplyMatrices(_m, f.m.matrix); f.cor = k; f.m.matrixAutoUpdate = false; }
  recoge(f) { f.e = 0; f.m.visible = false; f.gu = f.sop = f.cor = null; }
  orienta(f) { _d.copy(f.v).normalize(); f.m.quaternion.setFromUnitVectors(_z, _d); f.m.position.copy(f.p); }
  paso(dt) {
    const { J } = this, ju = J.jug;
    for (const f of this.l) {
      if (!f.e) continue; f.t += dt;
      if (f.e === 2) { // clavada: sigue al cuerpo o se recoge
        if (f.cor) { if (f.cor.quitado) { f.e = 0; f.m.visible = false; f.cor = null; continue; } f.m.matrix.multiplyMatrices(f.cor.raiz.matrixWorld, f.cor.M[1]).multiply(f.rel); f.m.matrixWorldNeedsUpdate = true; f.p.setFromMatrixPosition(f.m.matrix); continue; } if (f.gu) { if (f.gu.quitado || this.seCae(f)) { this.alSuelo(f); continue; } if (f.sop) f.m.matrix.multiplyMatrices(f.sop.matrixWorld, f.rel); else f.m.matrix.multiplyMatrices(f.gu.per.raiz.matrixWorld, f.gu.per.esq.huesos[f.hu].matrix).multiply(f.rel); f.m.matrixWorldNeedsUpdate = true; f.p.setFromMatrixPosition(f.m.matrix); }
        if (f.n === 'flecha' && f.t > 0.6 && ju.vivo && !J.bloqueo && this.esMia(f)) { const d = (f.p.x - ju.p.x) ** 2 + (f.p.z - ju.p.z) ** 2, y = f.p.y - ju.p.y; if (d < 3.4 && y > -0.9 && y < 2.4) { f.e = 0; f.m.visible = false; f.gu = f.sop = null; ju.flechas++; J.son.toca('cuerda', { vol: 0.35, tono: 1.4 }); J.hud.masFlechas(1); } }
        continue;
      }
      const n = Math.ceil(f.v.length() * dt / 0.9) || 1, h = dt / n;
      for (let i = 0; i < n && f.e === 1; i++) {
        f.v.y -= (f.n !== 'flecha' ? 9.8 : 7.2) * h; const L = f.v.length() * h; _d.copy(f.v).normalize(); const t = J.col.rayo(f.p.x, f.p.y, f.p.z, _d.x, _d.y, _d.z, L); let tb = t, gu = null, cab = false;
        const troya = f.de && f.de.bando !== 'g'; if (!troya) for (const g of J.guardias) { if (g.estado === 'muerto' || g.etereo || Math.abs(g.p.x - f.p.x) > L + 2 || Math.abs(g.p.z - f.p.z) > L + 2) continue; const c = g.cabeza(), r = this.choca(f.p, _d, L, c.x, c.y + (g.bultos ? 0 : 0.07), c.z, g.k.testa || 0.16); if (r < tb) { tb = r; gu = g; cab = true; } if (g.bultos) { for (const b of g.bultos()) { const q = this.choca(f.p, _d, L, b.x, b.y, b.z, b.r); if (q < tb - 0.02) { tb = q; gu = g; cab = false; } } continue; } for (const [hh, rr] of [[1.25, 0.27], [0.95, 0.27], [0.55, 0.22], [0.2, 0.18]]) { const q = this.choca(f.p, _d, L, g.p.x, g.p.y + hh * g.escalaY(), g.p.z, rr); if (q < tb - 0.02) { tb = q; gu = g; cab = false; } } }
        let co = null; if (!f.de) for (const c of J.carros) { if (c.quitado || Math.abs(c.p.x - f.p.x) > L + 3 || Math.abs(c.p.z - f.p.z) > L + 3) continue; for (const b of c.bultosC()) { const q = this.choca(f.p, _d, L, b.x, b.y, b.z, b.r); if (q < tb - 0.02) { tb = q; gu = null; co = { c, i: b.i }; } } for (const b of c.bultosR()) { const q = this.choca(f.p, _d, L, b.x, b.y, b.z, b.r); if (q < tb - 0.02) { tb = q; gu = null; co = { c, i: -1 }; } } }
        if (troya) { if (J.batalla) for (const g of J.tropa.l) { if (!g.vivo || g.estado === 'guion' || Math.abs(g.p.x - f.p.x) > L + 2 || Math.abs(g.p.z - f.p.z) > L + 2) continue; const r = Math.min(this.choca(f.p, _d, L, g.p.x, g.p.y + 1.25, g.p.z, 0.3), this.choca(f.p, _d, L, g.p.x, g.p.y + 0.7, g.p.z, 0.26)); if (r < tb - 0.02) { tb = r; gu = g; } }
          if (ju.vivo) { let r = this.choca(f.p, _d, L, ju.p.x, ju.ojos() - 0.35, ju.p.z, 0.34); r = Math.min(r, this.choca(f.p, _d, L, ju.p.x, ju.p.y + 0.6, ju.p.z, 0.30)); if (r < tb) { gu = null; const q = ju.hiere(f.dano, { x: f.p.x, z: f.p.z }, 'proyectil'); if (q !== 'esquiva') { if (q === 'bloqueo') { f.v.set(-_d.x * 3, 2, -_d.z * 3); f.e = 3; f.t = 0; } else { f.e = 0; f.m.visible = false; } break; } } if (!f.zum && Math.hypot(f.p.x - ju.p.x, f.p.y - ju.ojos(), f.p.z - ju.p.z) < 2.2) { f.zum = true; J.son.toca('silbido', { vol: 0.5, tono: 1.8 }); } } }
        for (const a of J.M.T.antorchas) if (a.apagable && a.luz.on && a.tam < 0.6) { const r = this.choca(f.p, _d, Math.min(L, tb), a.x, a.y + 0.05, a.z, 0.24); if (r < Infinity) J.apaga(a); }
        if (f.e !== 1) break;
        if (co) { f.p.addScaledVector(_d, tb + (f.n === 'lanza' ? -0.95 : 0.1)); this.orienta(f); f.e = 2; f.t = 0; const k = co.i < 0 ? co.c.carro.ancla : co.c.carro.corceles[co.i]; k.raiz.updateMatrixWorld(); _m.multiplyMatrices(k.raiz.matrixWorld, k.M[1]).invert(); f.m.updateMatrix(); f.rel.multiplyMatrices(_m, f.m.matrix); f.cor = k; f.m.matrixAutoUpdate = false; if (co.i < 0) { J.son.toca('flecha_clava', { x: f.p.x, y: f.p.y, z: f.p.z, vol: 1, ref: 8, max: 60 }); J.son.toca('crujido', { x: f.p.x, y: f.p.y, z: f.p.z, vol: 0.5, tono: 1.3, ref: 8, max: 60 }); if (f.n === 'lanza') J.hud.aviso('Clavada en la caja: no hiere a nadie', 1.6); break; } co.c.hiereCaballo(co.i, f.dano, f.p.x - _d.x * 6, f.p.z - _d.z * 6); J.hud.marca(true); break; }
        if (gu && troya && gu.hiere(f.dano, { x: f.p.x - _d.x * 4, z: f.p.z - _d.z * 4 }, 'proyectil') === 'bloqueo') { f.p.addScaledVector(_d, Math.max(0, tb - 0.25)); if (this.enEscudo(f, gu)) break; f.v.set(-_d.x * 3, 2, -_d.z * 3); f.e = 3; f.t = 0; break; }
        if (gu) { f.p.addScaledVector(_d, tb - (f.n === 'lanza' ? 1.05 : f.n === 'venablo' ? 0.55 : 0)); this.orienta(f); f.e = 2; f.t = 0; const r = !troya && gu.recibe(f.dano * (f.de ? (gu.montado ? 0.5 : cab ? 1.3 : 1) : cab ? (gu.k.jefe ? 1.6 : 3.4) : gu.montado || gu.estado === 'combate' ? 1 : 1.9), f.p.x - _d.x * 6, f.p.z - _d.z * 6, { flecha: true, lanza: f.n === 'lanza', cab, desde: J.jug.p, de: f.de, p: f.p }); if (r === 'bloqueo') { if (this.enEscudo(f, gu)) break; if (gu.montado) { f.v.set(-_d.x * 3, 2.4, -_d.z * 3); f.e = 3; f.t = 0; break; } } f.hu = cab ? 4 : gu.bultos ? gu.cual(f.p) : f.p.y - gu.p.y > 0.95 ? 2 : 0; gu.per.raiz.updateMatrixWorld(); _m.multiplyMatrices(gu.per.raiz.matrixWorld, gu.per.esq.huesos[f.hu].matrix).invert(); f.m.updateMatrix(); f.rel.multiplyMatrices(_m, f.m.matrix); this.unaSola(gu); f.gu = gu; f.m.matrixAutoUpdate = false; if (!f.de) J.hud.marca(cab); }
        else if (t !== Infinity) { f.p.addScaledVector(_d, t - (f.n === 'lanza' ? 1.1 : f.n === 'venablo' ? 0.6 : 0.32)); this.orienta(f); f.e = 2; f.t = 0; J.son.toca('flecha_clava', { x: f.p.x, y: f.p.y, z: f.p.z, vol: 0.9 }); J.fx.polvo(f.p.x, f.p.y, f.p.z, 2, 0.4); if (!f.de) J.ruido(f.p.x, f.p.y, f.p.z, 9, 'golpe'); }
        else { f.p.addScaledVector(_d, L); const y = J.col.altura(f.p.x, f.p.z); if (f.p.y < y) { f.p.y = y; f.p.addScaledVector(_d, f.n === 'lanza' ? -1.1 : f.n === 'venablo' ? -0.6 : -0.3); this.orienta(f); f.e = 2; f.t = 0; J.son.toca('flecha_clava', { x: f.p.x, y, z: f.p.z, vol: 0.6, tono: 0.8 }); if (!f.de) J.ruido(f.p.x, y, f.p.z, 8, 'golpe'); } }
      }
      if (f.e === 1) { this.orienta(f); if (f.t > 6) { f.e = 0; f.m.visible = false; } }
      if (f.e === 3) { f.v.y -= 9.8 * dt; f.p.addScaledVector(f.v, dt); f.m.position.copy(f.p); f.m.rotateX(9 * dt); if (f.v.y < 0 && f.p.y < J.col.suelo(f.p.x, f.p.z, f.p.y + 0.3, 0.05, 0.4) + 0.06) this.alSuelo(f); else if (f.t > 4) { f.e = 0; f.m.visible = false; } }
    }
  }
  // Nadie pelea erizado de flechas: a un hombre vivo le queda una como mucho, y se la arranca enseguida. En los caídos se quedan
  hombre(g) { return g.estado !== 'muerto' && !g.bultos && !g.k?.animal; }
  seCae(f) { return f.n === 'flecha' && this.hombre(f.gu) && f.t > (f.sop ? ENESCUDO : AGUANTA); }
  unaSola(g) { if (this.hombre(g)) for (const q of this.l) if (q.e === 2 && q.gu === g && !q.sop && q.n === 'flecha') this.alSuelo(q); }
  // De cualquier caído, sea de quien sea. A un vivo solo se le quitan del escudo, y si es de los tuyos.
  esMia(f) { const g = f.gu; return !g || g.estado === 'muerto' || (!!f.sop && g.bando === 'g'); }
  // Queda tumbada donde cae
  alSuelo(f) { f.gu = f.sop = null; f.e = 2; f.t = 0; f.p.y = this.J.col.suelo(f.p.x, f.p.z, f.p.y + 0.3, 0.05, 0.4) + 0.02; const a = Math.random() * 6.28; f.v.set(Math.sin(a), 0.03, Math.cos(a)); f.m.matrixAutoUpdate = true; this.orienta(f); }
  // Clavada en el escudo de g, donde la trayectoria corta el disco
  enEscudo(f, g) {
    const s = g.escudo; if (!s || !s.visible || f.n !== 'flecha') return false; const M = s.matrixWorld, G = s.geometry; g.per.raiz.updateMatrixWorld(true); if (!G.boundingBox) G.computeBoundingBox(); const b = G.boundingBox, t = b.getSize(_p), eje = t.x < t.y && t.x < t.z ? 0 : t.y < t.z ? 1 : 2, r = Math.max(t.x, t.y, t.z) / 2;
    b.getCenter(_c).applyMatrix4(M); _n.setFromMatrixColumn(M, eje).normalize(); let k = _n.dot(_d); if (k > 0) { _n.negate(); k = -k; } if (k > -0.35) _d.lerp(_n.clone().negate(), 0.7).normalize(); k = _n.dot(_d);
    const h = _p.subVectors(_c, f.p).dot(_n) / k; _p.copy(f.p).addScaledVector(_d, h).sub(_c); const l = _p.length(); if (l > r * 0.72) _p.multiplyScalar(r * (0.25 + 0.45 * Math.random()) / l); f.p.copy(_c).add(_p).addScaledVector(_n, 0.03).addScaledVector(_d, -0.28); f.v.copy(_d); this.orienta(f); f.m.updateMatrix(); f.rel.copy(M).invert().multiply(f.m.matrix);
    let n = 0, v = null; for (const q of this.l) if (q !== f && q.e === 2 && q.sop === s) { n++; if (!v || q.t > v.t) v = q; } if (n >= CUPO) this.alSuelo(v); f.e = 2; f.t = 0; f.gu = g; f.sop = s; f.m.matrixAutoUpdate = false; return true;
  }
  choca(o, d, L, x, y, z, r) { const ax = x - o.x, ay = y - o.y, az = z - o.z, b = ax * d.x + ay * d.y + az * d.z; if (b < -r) return Infinity; const c = ax * ax + ay * ay + az * az - b * b; if (c > r * r) return Infinity; const t = b - Math.sqrt(r * r - c); return t <= L ? Math.max(0, t) : Infinity; }
}
void _q; void _s; void _p;
