// Pantalla completa con un solo botón. Quien la pide la conserva: si el sistema la quita (al salir a otra
// aplicación, girar el móvil, recibir una llamada…), el siguiente toque la recupera sin buscar nada.
const d = document, raiz = d.documentElement;
const pide = raiz.requestFullscreen || raiz.webkitRequestFullscreen, deja = d.exitFullscreen || d.webkitExitFullscreen;

export class Pantalla {
  constructor(boton, { quiere = false, alCambiar = null, guarda = null } = {}) {
    this.b = boton; this.quiere = quiere; this.guarda = guarda; this.alCambiar = alCambiar; this.fallos = 0; this.enMarcha = false;
    this.puede = !!pide && (d.fullscreenEnabled ?? d.webkitFullscreenEnabled ?? false); boton.hidden = !this.puede; if (!this.puede) return;
    boton.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); this.alterna(); });
    for (const t of ['fullscreenchange', 'webkitfullscreenchange']) d.addEventListener(t, () => { this.enMarcha = false; this.pinta(); this.alCambiar?.(this.activa); });
    // Al pasar a segundo plano se suelta: si no, algunos móviles vuelven con las barras puestas creyendo que siguen a pantalla completa.
    d.addEventListener('visibilitychange', () => { if (d.hidden && this.activa && this.tactil) { try { deja.call(d)?.catch?.(() => {}); } catch { /* ya no estaba */ } } });
    // En pantallas táctiles, cualquier toque la recupera
    const toca = (e) => { if (this.tactil && this.quiere && !this.activa && !boton.contains(e.target)) this.entra(); }; for (const t of ['touchend', 'click']) d.addEventListener(t, toca, { capture: true, passive: true });
    this.pinta();
  }
  get activa() { return !!(d.fullscreenElement || d.webkitFullscreenElement); }
  // Hay que llamarla desde un toque o una tecla: el navegador no la concede de otra forma.
  entra() {
    if (!this.puede || this.activa || this.enMarcha || this.fallos > 2) return; this.enMarcha = true; const mal = () => { this.enMarcha = false; this.fallos++; this.pinta(); }; clearTimeout(this.plazo); this.plazo = setTimeout(() => { this.enMarcha = false; }, 1500);
    try { const p = pide.call(raiz, { navigationUI: 'hide' }); if (p?.then) p.then(() => { this.fallos = 0; if (this.tactil) try { screen.orientation?.lock?.('landscape')?.catch?.(() => {}); } catch { /* no deja fijar el giro */ } }, mal); } catch { mal(); }
  }
  pon(si) { this.quiere = si; this.guarda?.(si); this.fallos = 0; }
  alterna() { if (this.activa) { this.pon(false); try { deja.call(d)?.catch?.(() => {}); } catch { /* ya no estaba */ } } else { this.pon(true); this.enMarcha = false; this.entra(); } }
  vuelve() { if (this.quiere) this.entra(); }
  pinta() { const a = this.activa; this.b.classList.toggle('puesta', a); this.b.setAttribute('aria-pressed', String(a)); this.b.querySelector('span').textContent = a ? 'Salir de pantalla completa' : 'Pantalla completa'; d.body.classList.toggle('completa', a); }
}
