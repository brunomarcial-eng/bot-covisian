// La partida guardada. Vive en dos sitios a la vez: en este navegador, al instante, y en la cuenta de quien juega,
// que es la que aguanta días: un móvil puede tirar lo que guarda una página en cuanto se cierra.
// Cada cosa lleva su hora (t) y siempre gana la más reciente, venga de donde venga.
//   punto: por dónde se iba { f: fase, h: hito, c: cuenta, t }; con f = -1, nada que continuar
//   cantos: lo mismo, canto por canto, para poder volver a cualquiera sin perder los demás
//   lau: los laureles ganados en cada canto; no caducan ni se pisan: de dos copias se queda lo mejor de ambas
//   don: en qué se han gastado { l: { don: grado }, t }
//   op: opciones, una copia para pantalla táctil y otra para teclado o mando
const TODOS = Array.from({ length: 24 }, (_, i) => i + 1), LLAVE = 'odisea.partida', lee = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const hora = (q) => +q?.t || 0, copia = (q) => JSON.parse(JSON.stringify(q)), sellos = (d) => JSON.stringify([hora(d?.punto), ...TODOS.map((n) => hora(d?.cantos?.[n])), hora(d?.op?.tactil), hora(d?.op?.raton), hora(d?.don), TODOS.map((n) => { const q = d?.lau?.[n]; return q ? [...(q.r || []), 'g', q.g || 0, q.p || 0] : 0; })]);
export class Memoria {
  constructor() {
    this.d = { punto: null, cantos: {}, op: {}, lau: {}, don: null }; this.cuenta = 'busca'; this.alCambiar = null; this.leida = false; this.junta(lee(LLAVE));
    const p = lee('odisea.punto'), o = lee('odisea.opciones'); if (p && p.f >= 0 && !this.d.punto) this.d.punto = { ...p, t: 1 }; if (o) for (const k of ['tactil', 'raton']) this.d.op[k] ||= { ...o, t: 1 }; this.siembra(); // lo guardado por versiones anteriores
  }
  // Suma otra copia de la partida. Devuelve si trae algo más nuevo que lo que había
  junta(o) {
    if (!o || typeof o !== 'object') return false; let n = false; const d = this.d; if (hora(o.punto) > hora(d.punto)) { d.punto = copia(o.punto); n = true; }
    for (const g of ['cantos', 'op']) for (const k in o[g] || {}) if (hora(o[g][k]) > hora(d[g][k])) { d[g][k] = copia(o[g][k]); n = true; }
    if (hora(o.don) > hora(d.don)) { d.don = copia(o.don); n = true; }
    for (const k in o.lau || {}) { const a = d.lau[k], b = o.lau[k]; if (!Array.isArray(b?.r)) continue; const m = Array.isArray(a?.r) ? { r: Array.from({ length: Math.max(a.r.length, b.r.length) }, (_, i) => Math.max(+a.r[i] || 0, +b.r[i] || 0)), g: Math.max(a.g || 0, b.g || 0), p: Math.max(a.p || 0, b.p || 0) } : copia(b); if (JSON.stringify(m) !== JSON.stringify(a)) { d.lau[k] = m; n = true; } } return n;
  }
  // Quien ya había terminado cantos antes de que hubiera laureles empieza con dos por cada uno
  siembra() { for (const n in this.d.cantos) if (this.d.cantos[n]?.f === -1 && !this.d.lau[n]) this.d.lau[n] = { r: [], g: 0, p: 2 }; }
  // El hacha se gana en el canto décimo, y desde entonces va con quien juega a todos los demás
  get hacha() { const d = this.d, l = d.lau[10], c = d.cantos[10]; return !!(l && (l.p || l.r?.some((v) => v > 0))) || !!c && (c.f === -1 || c.f > 44); }
  ahora(q) { return Math.max(Date.now(), hora(q) + 1); }
  apunta(n, p) { const q = copia({ ...p, t: this.ahora(this.d.punto) }); this.d.punto = q; if (n) this.d.cantos[n] = q; this.escribe(); }
  acaba(n) { this.d.lau[n] ||= { r: [], g: 0, p: 0 }; this.d.cantos[n] = { f: -1, t: this.ahora(this.d.cantos[n]) }; }
  laurel(n, q) { this.d.lau[n] = copia(q); this.escribe(); }
  dones(l) { this.d.don = { l: copia(l), t: this.ahora(this.d.don) }; this.escribe(); }
  opciones(k, o) { this.d.op[k] = copia({ ...o, t: this.ahora(this.d.op[k]) }); this.escribe(); }
  escribe() { try { localStorage.setItem(LLAVE, JSON.stringify(this.d)); } catch { /* este navegador no deja guardar: queda la cuenta */ } this.sube(); }

  // ------------------------------------------------------------ la copia en la cuenta
  async conecta() {
    const C = window.claude, no = () => { this.cuenta = 'no'; this.avisa(); }; if (!C?.use) return no(); setTimeout(() => { if (this.cuenta === 'busca') no(); }, 12000);
    try {
      const [db, quien] = await Promise.all([C.use('db'), C.use('user')]), id = db && await quien?.id(); if (!id || await quien.can?.('data.write') === false) return no(); this.doc = db.doc(`data/users/${id}/partida`);
      this.doc.onSnapshot((s) => {
        const r = s.exists ? s.data() : null, n = this.junta(r); this.siembra(); if (n) { try { localStorage.setItem(LLAVE, JSON.stringify(this.d)); } catch { /* igual */ } } if (s.metadata?.fromCache) { if (n) this.avisa(); return; }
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
