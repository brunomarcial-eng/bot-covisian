// Entrada unificada: teclado y ratón, mando y pantalla táctil producen las mismas acciones.
import { limita } from './mates.js';

const TECLAS = { KeyW: 'ade', ArrowUp: 'ade', KeyS: 'atr', ArrowDown: 'atr', KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der', ShiftLeft: 'correr', ShiftRight: 'correr', KeyC: 'agachar', KeyX: 'agachar', Space: 'saltar', KeyE: 'usar', Enter: 'usar', KeyQ: 'esquivar', AltLeft: 'esquivar', Digit1: 'arma1', Digit2: 'arma2', Digit3: 'arma3', KeyR: 'curar', Escape: 'pausa', KeyP: 'pausa', KeyM: 'sonido', KeyG: 'silbar', Tab: 'cambiar' };
const BOTONES = ['saltar', 'esquivar', 'usar', 'cambiar', 'curar', 'cambiar', 'apuntar', 'atacar', 'mapa', 'pausa', 'correr', 'agachar', 'cambiar', 'silbar', 'arma1', 'arma2'];

const RATON = ['atacar', 'cambiar', 'apuntar', 'cambiar', 'cambiar']; // izquierdo, rueda, derecho y los dos laterales

export class Entrada {
  constructor(lienzo) {
    this.l = lienzo; this.act = {}; this.antes = {}; this.f = {}; this.mx = 0; this.my = 0; this.dx = 0; this.dy = 0; this.tactil = false; this.mando = false; this.sens = 1; this.invertir = false; this.bloqueado = false; this.libre = false; this.enJuego = false; this.rueda = 0; this.orden = false; this.toque = null; this.dedo = null; /* dónde está el dedo que mantiene el botón de cambiar de arma */ // con el silbido encendido, un toque corto en la pantalla es una orden
    const on = (t, e, f, o) => t.addEventListener(e, f, o);
    on(window, 'keydown', (e) => { const a = TECLAS[e.code]; if (!a) return; if (this.enJuego || a === 'pausa') { if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'AltLeft') e.preventDefault(); } if (!e.repeat) this.pon('t:' + e.code, a, true); this.usa('teclado'); });
    on(window, 'keyup', (e) => { const a = TECLAS[e.code]; if (a) this.pon('t:' + e.code, a, false); });
    on(window, 'blur', () => this.suelta());
    on(lienzo, 'mousedown', (e) => { if (this.tactil && performance.now() - this.tUlt < 800) return; this.usa('teclado'); if (!this.enJuego) return; if (!this.bloqueado) this.captura(); if (e.button) e.preventDefault(); this.pon('r' + e.button, RATON[e.button] || 'cambiar', true); });
    on(window, 'mouseup', (e) => { if (this.enJuego && e.button > 2) e.preventDefault(); this.pon('r' + e.button, RATON[e.button] || 'cambiar', false); });
    on(document, 'mousemove', (e) => { if (!this.enJuego || (this.tactil && performance.now() - this.tUlt < 800)) return; if (this.bloqueado || this.libre) { this.dx += limita(e.movementX, -180, 180) * 0.0021 * this.sens; this.dy += limita(e.movementY, -180, 180) * 0.0021 * this.sens; } if (this.libre && !this.bloqueado) { const x = e.clientX / innerWidth; this.borde = x < 0.04 ? -1 : x > 0.96 ? 1 : 0; } });
    on(lienzo, 'contextmenu', (e) => e.preventDefault()); on(lienzo, 'wheel', (e) => { if (this.enJuego) { e.preventDefault(); this.rueda += Math.sign(e.deltaY); } }, { passive: false });
    on(document, 'pointerlockchange', () => { const b = document.pointerLockElement === lienzo; if (this.bloqueado && !b && this.enJuego) this.alSoltar?.(); this.bloqueado = b; if (b) this.libre = false; });
    on(document, 'pointerlockerror', () => { this.libre = true; });
  }
  usa(m) { if (this.modo !== m) { this.modo = m; this.alCambiar?.(m); } }
  // Si el marco no deja capturar el ratón, se juega con el ratón libre.
  captura() { if (this.tactil || this.bloqueado) return; try { const p = this.l.requestPointerLock?.(); if (p?.catch) p.catch(() => { this.libre = true; }); if (!this.l.requestPointerLock) this.libre = true; } catch { this.libre = true; } }
  libera() { this.borde = this.tope = 0; this.bloqueado = false; if (document.pointerLockElement) document.exitPointerLock(); }
  pon(fuente, a, si) { (this.f[a] ||= new Set())[si ? 'add' : 'delete'](fuente); }
  suelta() { this.dedo = null; for (const a in this.f) this.f[a].clear(); this.jx = this.jy = 0; this.borde = this.tope = 0; }
  mantiene(a) { return !!this.act[a]; } pulsa(a) { return !!this.act[a] && !this.antes[a]; } deja(a) { return !this.act[a] && !!this.antes[a]; }

  // Mandos táctiles: palanca a la izquierda, mirada a la derecha, botones con data-a
  montaTactil(raiz) {
    const pal = raiz.querySelector('.palanca'), pom = raiz.querySelector('.pomo'); let idP = null, ox = 0, oy = 0; const miras = new Map(); this.jx = this.jy = 0;
    const toca = new Map(); const activa = () => { this.tUlt = performance.now(); if (!this.tactil) { this.tactil = true; } this.usa('tactil'); };
    addEventListener('touchstart', activa, { passive: true, capture: true });
    raiz.addEventListener('touchstart', (e) => { for (const t of e.changedTouches) { const b = t.target.closest?.('[data-a]'); if (b) { this.pon('d' + t.identifier, b.dataset.a, true); b.classList.add('on'); miras.set(t.identifier, { x: t.clientX, y: t.clientY, b, a: b.dataset.a }); if (b.dataset.a === 'cambiar') this.dedo = { x: t.clientX, y: t.clientY }; } else { toca.set(t.identifier, { x: t.clientX, y: t.clientY, t: performance.now() }); if (t.clientX < innerWidth * 0.42 && idP === null) { idP = t.identifier; ox = t.clientX; oy = t.clientY; pal.style.transform = `translate(${ox}px,${oy}px)`; pal.classList.add('on'); pom.style.transform = ''; } else miras.set(t.identifier, { x: t.clientX, y: t.clientY }); } } if (this.enJuego && e.cancelable) e.preventDefault(); }, { passive: false });
    raiz.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) { if (t.identifier === idP) { let x = t.clientX - ox, y = t.clientY - oy; const d = Math.hypot(x, y), m = 52; if (d > m) { x *= m / d; y *= m / d; } pom.style.transform = `translate(${x}px,${y}px)`; this.jx = x / m; this.jy = -y / m; this.pon('pal', 'correr', d > m * 1.45 && this.jy > 0.5); } else { const q = miras.get(t.identifier); if (q) { const k = 0.0052 * this.sens; this.dx += (t.clientX - q.x) * k; this.dy += (t.clientY - q.y) * k; q.x = t.clientX; q.y = t.clientY; if (q.a === 'cambiar') this.dedo = { x: t.clientX, y: t.clientY }; if (q.b) this.tope = t.clientX > innerWidth - 13 ? 1 : 0; } } } if (this.enJuego && e.cancelable) e.preventDefault(); }, { passive: false });
    const fin = (e) => { for (const t of e.changedTouches) { const to = toca.get(t.identifier); if (to) { toca.delete(t.identifier); if (this.orden && e.type === 'touchend' && performance.now() - to.t < 300 && Math.hypot(t.clientX - to.x, t.clientY - to.y) < 16) this.toque = { x: t.clientX, y: t.clientY }; } if (t.identifier === idP) { idP = null; this.jx = this.jy = 0; pal.classList.remove('on'); this.pon('pal', 'correr', false); } const q = miras.get(t.identifier); if (q) { if (q.b) { this.tope = 0; this.pon('d' + t.identifier, q.a, false); q.b.classList.remove('on'); } miras.delete(t.identifier); } } }; raiz.addEventListener('touchend', fin); raiz.addEventListener('touchcancel', fin);
  }
  lee(dt) {
    this.antes = this.act; const a = {}; for (const k in this.f) if (this.f[k].size) a[k] = true;
    let x = (a.der ? 1 : 0) - (a.izq ? 1 : 0) + (this.jx || 0), y = (a.ade ? 1 : 0) - (a.atr ? 1 : 0) + (this.jy || 0);
    const g = [...(navigator.getGamepads?.() || [])].find((q) => q && q.connected && q.mapping === 'standard');
    if (g) { const z = (v) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84), lx = z(g.axes[0]), ly = z(g.axes[1]), rx = z(g.axes[2]), ry = z(g.axes[3]); if (lx || ly || rx || ry || g.buttons.some((b) => b.pressed)) this.usa('mando'); x += lx; y -= ly; this.dx += rx * Math.abs(rx) * 3.4 * dt * this.sens; this.dy += ry * Math.abs(ry) * 2.4 * dt * this.sens; g.buttons.forEach((b, i) => { if (b.pressed && BOTONES[i]) a[BOTONES[i]] = true; }); }
    if (this.borde && this.libre) this.dx += this.borde * 1.9 * dt; if (this.tope) this.dx += 1.3 * this.sens * dt; // el pulgar, apuntando desde el botón del arma, ha llegado al canto de la pantalla: la vista sigue girando
    if (this.traga) { if (a[this.traga]) delete a[this.traga]; else this.traga = null; } const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } this.mx = x; this.my = y; this.act = a; const r = { dx: this.dx, dy: this.dy * (this.invertir ? -1 : 1), rueda: this.rueda }; this.dx = this.dy = 0; this.rueda = 0; return r;
  }
}
