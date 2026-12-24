// La partida guardada. Vive en dos sitios a la vez: en este navegador, al instante, y en la cuenta de quien juega,
// que es la que aguanta días: un móvil puede tirar lo que guarda una página en cuanto se cierra.
// Cada cosa lleva su hora (t) y siempre gana la más reciente, venga de donde venga.
//   punto: por dónde se iba { f: fase, h: hito, c: cuenta, t }; con f = -1, nada que continuar
//   cantos: lo mismo, canto por canto, para poder volver a cualquiera sin perder los demás
//   op: opciones, una copia para pantalla táctil y otra para teclado o mando
const LLAVE = 'odisea.partida', lee = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const hora = (q) => +q?.t || 0, copia = (q) => JSON.parse(JSON.stringify(q)), sellos = (d) => JSON.stringify([hora(d?.punto), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => hora(d?.cantos?.[n])), hora(d?.op?.tactil), hora(d?.op?.raton)]);
export class Memoria {
  constructor() {
    this.d = { punto: null, cantos: {}, op: {} }; this.cuenta = 'busca'; this.alCambiar = null; this.leida = false; this.junta(lee(LLAVE));
    const p = lee('odisea.punto'), o = lee('odisea.opciones'); if (p && p.f >= 0 && !this.d.punto) this.d.punto = { ...p, t: 1 }; if (o) for (const k of ['tactil', 'raton']) this.d.op[k] ||= { ...o, t: 1 }; // lo guardado por versiones anteriores
  }
  // Suma otra copia de la partida. Devuelve si trae algo más nuevo que lo que había
  junta(o) {
    if (!o || typeof o !== 'object') return false; let n = false; const d = this.d; if (hora(o.punto) > hora(d.punto)) { d.punto = copia(o.punto); n = true; }
    for (const g of ['cantos', 'op']) for (const k in o[g] || {}) if (hora(o[g][k]) > hora(d[g][k])) { d[g][k] = copia(o[g][k]); n = true; } return n;
  }
  ahora(q) { return Math.max(Date.now(), hora(q) + 1); }
  apunta(n, p) { const q = copia({ ...p, t: this.ahora(this.d.punto) }); this.d.punto = q; if (n) this.d.cantos[n] = q; this.escribe(); }
  acaba(n) { this.d.cantos[n] = { f: -1, t: this.ahora(this.d.cantos[n]) }; }
  opciones(k, o) { this.d.op[k] = copia({ ...o, t: this.ahora(this.d.op[k]) }); this.escribe(); }
  escribe() { try { localStorage.setItem(LLAVE, JSON.stringify(this.d)); } catch { /* este navegador no deja guardar: queda la cuenta */ } this.sube(); }

  // ------------------------------------------------------------ la copia en la cuenta
  async conecta() {
    const C = window.claude, no = () => { this.cuenta = 'no'; this.avisa(); }; if (!C?.use) return no(); setTimeout(() => { if (this.cuenta === 'busca') no(); }, 12000);
    try {
      const [db, quien] = await Promise.all([C.use('db'), C.use('user')]), id = db && await quien?.id(); if (!id || await quien.can?.('data.write') === false) return no(); this.doc = db.doc(`data/users/${id}/partida`);
      this.doc.onSnapshot((s) => {
        const r = s.exists ? s.data() : null, n = this.junta(r); if (n) { try { localStorage.setItem(LLAVE, JSON.stringify(this.d)); } catch { /* igual */ } } if (s.metadata?.fromCache) { if (n) this.avisa(); return; }
        const antes = this.cuenta; if (!this.leida && !this.vetada) this.cuenta = 'si'; this.leida = true; if (n || antes !== this.cuenta) this.avisa(); if (sellos(r) !== sellos(this.d) && !s.metadata?.hasPendingWrites) this.sube();
      }, () => { this.leida = false; no(); });
    } catch { no(); }
  }
  avisa() { this.alCambiar?.(); }
  // De una en una, y nunca antes de haber leído lo que ya había allí
  async sube() {
    if (!this.doc || !this.leida || this.vetada) return; if (this.subiendo) { this.falta = true; return; } this.subiendo = true; let espera = 0;
    try { await this.doc.set(copia(this.d)); this.cuenta = 'si'; } catch (e) { if (e?.code === 'unavailable' || e?.code === 'resource_exhausted') espera = 4000 + Math.random() * 3000; else { this.vetada = true; this.cuenta = 'no'; this.avisa(); } }
    if (espera) { this.falta = true; await new Promise((r) => setTimeout(r, espera)); } this.subiendo = false; if (this.falta) { this.falta = false; this.sube(); }
  }
}
