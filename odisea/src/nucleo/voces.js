// Voces grabadas. En las cinemáticas habla todo el mundo, narrador y personajes; jugando no hay ninguna voz,
// solo subtítulos y sonidos (de eso se encarga «permiso»). Las grabaciones llegan aparte, cuando la portada ya
// se ve, y se descomprimen al usarlas.
export const QUIEN = { Odiseo: 'od', Diomedes: 'di', Epeo: 'ep', 'Neoptólemo': 'ne', 'Euríloco': 'eu', Polites: 'po', 'Deífobo': 'de', Menelao: 'me', 'Capitán': 'ca', '': 'na', Troyano: 't1', Centinela: 't3', Eufemo: 'ef', 'Marón': 'ma', Cautivo: 'cu', 'Elpénor': 'el', Polifemo: 'pf', 'Cíclope': 'cc', Eolo: 'eo', Heraldo: 'he', 'Antífates': 'an', Hombre: 'ho', Circe: 'ci', Hermes: 'hm', Tiresias: 'ti', Anticlea: 'ct', Aquiles: 'aq', 'Agamenón': 'ag', 'El Sol': 'so', Calipso: 'cp', 'Poseidón': 'ps' };
const TOPE = 48; // tomas descomprimidas a la vez en memoria

export class Voces {
  constructor(son) { this.son = son; this.on = true; this.D = null; this.mem = new Map(); this.canal = new Map(); this.dichas = []; this.permiso = () => true; }
  carga() { return this.pide ||= import('../datos/voces.js').then((m) => { this.D = m.default; }).catch((e) => { this.pide = null; console.warn('Sin voces:', e?.message); }); }
  get lista() { return !!this.D && this.on; }
  tiene(v, t) { return !!this.D && v + '|' + t in this.D; }
  dura(v, t) { return this.lista && this.permiso() && this.tiene(v, t) ? this.D[v + '|' + t][0] : 0; }
  boca(v, t) { return this.dura(v, t) ? this.D[v + '|' + t][1] : null; }
  // Una frase de la lista que no se haya oído hace poco
  elige(v, L) { const l = L, n = l.filter((t) => !this.dichas.includes(t)), m = n.length ? n : l, t = m[Math.floor(Math.random() * m.length)]; this.dichas.push(t); if (this.dichas.length > 14) this.dichas.shift(); return t; }
  hablando(v) { const c = this.canal.get(v); return !!c && c.fin > this.son.ctx.currentTime ? c.tipo : null; }
  // Devuelve lo que dura, o 0 si no hay voz que oír
  di(v, t, op = {}) {
    const d = this.dura(v, t), S = this.son; if (!d || !S.listo) return 0; if (op.x !== undefined && Math.hypot(op.x - (S.ox || 0), op.z - (S.oz || 0)) > (op.max || 42)) return 0;
    this.corta(v); const c = { fin: S.ctx.currentTime + d, tipo: op.tipo || 'grito', n: null, vale: true }; this.canal.set(v, c); if (c.tipo !== 'grito') S.aparta(d); else if ((op.x === undefined ? 0 : Math.hypot(op.x - S.ox, op.z - S.oz)) < 14) S.aparta(d, 0.62, 0.62);
    this.abre(v + '|' + t).then((b) => { if (b && c.vale && S.listo) c.n = S.suelta(b, op); }); return d;
  }
  abre(k) { let q = this.mem.get(k); if (q) { this.mem.delete(k); this.mem.set(k, q); return q; } const s = atob(this.D[k][2]), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); q = this.son.ctx.decodeAudioData(a.buffer).catch((e) => { console.warn('Voz ilegible:', k, e?.message); return null; }); this.mem.set(k, q); if (this.mem.size > TOPE) this.mem.delete(this.mem.keys().next().value); return q; }
  corta(v) { const c = this.canal.get(v); if (!c) return; c.vale = false; c.n?.(); this.canal.delete(v); }
  calla(tipo) { for (const [v, c] of [...this.canal]) if (!tipo || c.tipo === tipo) this.corta(v); }
}
