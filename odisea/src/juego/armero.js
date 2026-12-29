// El cambio de arma, con un solo botón. Un toque pasa a la siguiente; si se mantiene, el tiempo se frena y se elige entre las tres.
// Solo hay algo que elegir cuando se lleva el hacha: hasta entonces, el botón alterna espada y arco sin esperar.
export const ORDEN = ['espada', 'hacha', 'arco'], ESPERA = 0.24, LENTO = 0.28;
const NOMBRE = { espada: 'Espada', hacha: 'Hacha', arco: 'Arco' }, PASO = { teclado: 0.11, mando: 0.36 }, $ = (id) => document.getElementById(id);

export class Armero {
  constructor(J) { this.J = J; this.t = -1; this.abierto = false; this.sel = null; this.x = 0; this.tAb = 0; this.pide = null; this.el = $('elige'); }
  // La que toca después de n, hacia delante o hacia atrás
  sigue(n, s = 1) { const ju = this.J.jug; if (n === 'lanza') return ju.hacha ? 'hacha' : 'espada'; const L = ORDEN.filter((q) => q !== 'hacha' || ju.conHacha), i = L.indexOf(n); return L[(i + s + L.length) % L.length]; }
  toma() { const q = this.pide; this.pide = null; return q; }
  // Antes de que el jugador lea la entrada: con el selector abierto, mirar es elegir
  paso(dt, E, giro) {
    const { J } = this, ju = J.jug; if (!ju.conHacha || J.bloqueo || J.escenaMenu || J.cine.activa || !ju.vivo || ju.modo !== 'pie') { if (this.t >= 0 || this.abierto) this.cierra(); return; }
    if (!this.visto) { this.visto = true; J.luego(4, () => { if (ju.conHacha && ju.vivo) J.hud.pista('tres'); }); }
    if (E.pulsa('cambiar')) { if (this.abierto) { this.cierra(); return; } this.t = 0; }
    if (this.t >= 0) {
      if (E.mantiene('cambiar')) { this.t += dt; if (!this.abierto && this.t > ESPERA) this.abre(); }
      else { const v = this.abierto; this.t = -1; if (!v) this.pide = this.sigue(ju.cola || ju.enMano); else if (this.sel) { this.pide = this.sel; this.cierra(); } else this.tAb = 3; }
    }
    if (!this.abierto) return; const tac = E.modo === 'tactil';
    if (this.t < 0 && (this.tAb -= dt) <= 0) { this.cierra(); return; }
    if (E.pulsa('arma1') || E.pulsa('arma2') || E.pulsa('arma3') || E.pulsa('atacar') || E.pulsa('tiro')) { this.cierra(); this.t = -1; return; }
    if (tac) { const d = E.dedo, b = d && document.elementFromPoint(d.x, d.y)?.closest('#elige [data-n]'); this.marca(b ? b.dataset.n : null); }
    else { this.x += giro.dx; const u = PASO[E.modo] || PASO.teclado; let s = Math.abs(this.x) > u ? Math.sign(this.x) : 0; if (s) this.x = 0; if (giro.rueda) s = Math.sign(giro.rueda); if (s) { const i = ORDEN.indexOf(this.sel) + s; if (i >= 0 && i < ORDEN.length) this.marca(ORDEN[i]); } }
    giro.dx = giro.dy = 0; giro.rueda = 0;
  }
  abre() { const { J } = this, tac = J.ent.modo === 'tactil', casa = $(tac ? 'tactil' : 'hud'); this.abierto = true; this.x = 0; this.sel = null; if (this.el.parentNode !== casa) casa.append(this.el); this.el.hidden = false; if (!tac) this.marca(J.jug.enMano === 'lanza' ? 'espada' : J.jug.enMano); this.viste(); J.son.toca('silbido', { vol: 0.16, tono: 0.7 }); J.hud.visto('elige'); }
  cierra() { this.abierto = false; this.sel = null; this.t = -1; this.el.hidden = true; }
  marca(n) { if (n === this.sel) return; this.sel = n; if (n) this.J.son.toca('choque', { vol: 0.05, tono: 1.9 }); this.viste(); }
  viste() { const m = this.J.jug.enMano; for (const b of this.el.children) { const n = b.dataset.n; b.classList.toggle('si', n === this.sel); b.classList.toggle('mano', n === m); } this.el.dataset.t = NOMBRE[this.sel || m] || ''; }
}
