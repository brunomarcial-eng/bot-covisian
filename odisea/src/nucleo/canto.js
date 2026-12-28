// La canción de Circe: una voz de mujer hecha aquí mismo, sin grabación. Fuente glotal, vibrato, cinco resonancias que cambian de vocal, aliento y sala.
// No tiene letra. Melodía propia, en el mismo modo frigio sobre re que la música del juego. Se puede cortar en cualquier instante: cuando cambia el hilo, calla.
const N = (s) => 293.66 * Math.pow(2, s / 12);
// Frases: [semitonos sobre re4, segundos, vocal]; null, respirar
const FRASES = [
  [[7, 1.5, 'a'], [8, 0.42, 'a'], [7, 0.62, 'o'], [5, 0.9, 'o'], [3, 0.5, 'u'], [5, 1.9, 'a'], null],
  [[3, 0.6, 'o'], [5, 0.5, 'o'], [7, 1.25, 'a'], [10, 0.75, 'a'], [8, 0.5, 'e'], [7, 2.0, 'a'], null],
  [[7, 0.5, 'u'], [10, 0.62, 'o'], [12, 1.9, 'a'], [10, 0.4, 'a'], [8, 0.42, 'e'], [10, 0.9, 'o'], [7, 1.7, 'u'], null],
  [[5, 0.62, 'o'], [3, 0.5, 'o'], [1, 1.35, 'u'], [3, 0.42, 'u'], [0, 2.4, 'o'], null],
  [[0, 0.7, 'u'], [7, 1.7, 'o'], [5, 0.4, 'o'], [7, 0.4, 'a'], [8, 1.2, 'a'], [5, 0.7, 'o'], [7, 1.8, 'a'], null],
  [[12, 1.3, 'a'], [13, 0.4, 'e'], [12, 0.6, 'a'], [10, 0.55, 'o'], [8, 0.5, 'o'], [7, 0.8, 'o'], [3, 0.6, 'u'], [5, 2.2, 'a'], null],
];
// Resonancias de cada vocal: frecuencias; y cuánto pesa cada una
const VOCAL = { a: [800, 1180, 2900, 3650, 4900], e: [480, 1980, 2900, 3700, 4900], o: [460, 830, 2830, 3600, 4900], u: [350, 720, 2700, 3500, 4900] };
const PESO = { a: [1, 0.62, 0.20, 0.10, 0.035], e: [1, 0.36, 0.22, 0.10, 0.03], o: [1, 0.42, 0.12, 0.07, 0.02], u: [1, 0.26, 0.08, 0.045, 0.015] }, ANCHO = [85, 95, 150, 190, 240];

// Las Sirenas: la misma escala, pero más arriba, con saltos y notas que no se acaban. Cantan dos; la segunda, una cuarta por encima
export const SIRENAS = [
  [[12, 2.6, 'a'], [10, 0.5, 'a'], [8, 0.5, 'e'], [7, 2.2, 'o'], null],
  [[0, 0.8, 'u'], [12, 2.9, 'a'], [13, 0.45, 'a'], [12, 0.7, 'o'], [8, 1.9, 'o'], null],
  [[7, 0.6, 'o'], [8, 0.4, 'o'], [10, 0.4, 'a'], [12, 0.5, 'a'], [15, 3.1, 'a'], [13, 0.5, 'e'], [12, 2.0, 'a'], null],
  [[10, 1.1, 'o'], [7, 0.5, 'o'], [3, 0.8, 'u'], [5, 0.5, 'u'], [7, 2.7, 'o'], null],
];
export class Cancion {
  // ctx, a dónde sale y a qué sala; en: de dónde viene la voz
  constructor(ctx, sale, sala, en = null, op = {}) {
    this.c = ctx; this.F = op.frases || FRASES; this.k = op.sube || 0; this.on = false; this.f = 0; this.i = 0; this.sig = 0; this.fu = 1; const c = ctx, G = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
    const re = new Float32Array(48), im = new Float32Array(48); for (let n = 1; n < 48; n++) im[n] = Math.pow(n, -1.32) * (n % 2 ? 1 : 0.92) * (1 / (1 + Math.pow(n / 26, 4))); const onda = c.createPeriodicWave(re, im);
    // de la garganta a la boca
    this.tubo = G(1); this.res = ANCHO.map((w, k) => { const b = c.createBiquadFilter(), g = G(PESO.a[k]); b.type = 'bandpass'; b.frequency.value = VOCAL.a[k]; b.Q.value = VOCAL.a[k] / w; this.tubo.connect(b); b.connect(g); return { b, g, w }; }); this.boca = G(0); for (const q of this.res) q.g.connect(this.boca); const cuerpo = G(0.10); this.tubo.connect(cuerpo); cuerpo.connect(this.boca);
    // la voz y su sombra, que la sigue una tercera o una cuarta por debajo
    const osc = (v, des) => { const o = c.createOscillator(), g = G(v); o.setPeriodicWave(onda); o.frequency.value = N(7); o.detune.value = des + this.k * 100; o.connect(g); g.connect(this.tubo); o.start(); return o; }; this.voz = [osc(0.62, 0), osc(0.26, 7)]; this.som = [osc(0.0, -4)]; this.gS = G(0.17); this.som[0].disconnect(); this.som[0].connect(this.gS); this.gS.connect(this.tubo);
    const lfo = (f, v) => { const o = c.createOscillator(), g = G(v); o.frequency.value = f; o.connect(g); o.start(); return { o, g }; }; this.vib = lfo(5.35, 0); this.der = lfo(0.83, 5); this.der2 = lfo(1.91, 3.5); for (const o of [...this.voz, ...this.som]) for (const l of [this.vib, this.der, this.der2]) l.g.connect(o.detune); this.temblor = lfo(5.35, 0.05); this.temblor.g.connect(this.boca.gain);
    // el aliento
    const L = c.sampleRate * 2 | 0, b = c.createBuffer(1, L, c.sampleRate), d = b.getChannelData(0); let a0 = 0; for (let i = 0; i < L; i++) { const w = Math.random() * 2 - 1; a0 += (w - a0) * 0.35; d[i] = w - a0; } const ru = this.ru = c.createBufferSource(); ru.buffer = b; ru.loop = true; const pa = c.createBiquadFilter(); pa.type = 'bandpass'; pa.frequency.value = 3200; pa.Q.value = 0.5; this.aire = G(0); ru.connect(pa); pa.connect(this.aire); ru.start();
    // dobla la voz un poco después, como si la cantaran las piedras
    this.sal = G(1); this.boca.connect(this.sal); this.aire.connect(this.sal); const pas = c.createBiquadFilter(); pas.type = 'highpass'; pas.frequency.value = 170; this.sal.connect(pas); this.vol = G(0.0001); pas.connect(this.vol); const halo = G(0.30); for (const [t, k] of [[0.031, 0.9], [0.047, 0.8], [0.29, 0.42]]) { const r = c.createDelay(1), g = G(k), l = lfo(0.21 + t, 0.0011); r.delayTime.value = t; l.g.connect(r.delayTime); pas.connect(r); r.connect(g); g.connect(halo); } halo.connect(this.vol);
    let fin = this.vol; if (en) { const p = this.pan = c.createPanner(); p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = en.ref ?? 15; p.rolloffFactor = en.cae ?? 0.55; this.pon(en.x, en.y, en.z); this.vol.connect(p); fin = p; } this.fin = fin; fin.connect(sale); if (sala) { const g = this.eco = G(en ? 1.5 : 0.8); fin.connect(g); g.connect(sala); }
  }
  pon(x, y, z) { const p = this.pan; if (!p) return; if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z; } else p.setPosition(x, y, z); }
  fuerza(v) { this.fu = v; if (this.on || v === 0) this.vol.gain.setTargetAtTime(Math.max(0.0001, v), this.c.currentTime, 0.12); }
  // Rompe a cantar por el principio de la frase siguiente, o calla de golpe a mitad de nota
  canta(si) {
    if (si === this.on) return; this.on = si; const c = this.c, t = c.currentTime; if (si) { this.vol.gain.cancelScheduledValues(t); this.vol.gain.setTargetAtTime(Math.max(0.0001, this.fu), t, 0.05); this.i = 0; this.sig = t + 0.05; return; }
    for (const p of [this.boca.gain, this.aire.gain, this.vib.g.gain, ...this.voz.map((o) => o.frequency), ...this.som.map((o) => o.frequency)]) p.cancelScheduledValues(t); this.boca.gain.setTargetAtTime(0, t, 0.028); this.aire.gain.setTargetAtTime(0, t, 0.05); for (const o of this.voz) o.frequency.setTargetAtTime(N(this.nota ?? 5) * 0.93, t, 0.05); this.f = (this.f + 1) % this.F.length;
  }
  paso() {
    if (!this.on) return; const c = this.c; if (this.sig < c.currentTime - 0.5) this.sig = c.currentTime + 0.02; while (this.sig < c.currentTime + 0.22) {
      const F = this.F[this.f], q = F[this.i], t = Math.max(this.sig, c.currentTime); if (!q) { this.boca.gain.setTargetAtTime(0, t - 0.10, 0.07); this.aire.gain.setTargetAtTime(0.02, t + 0.02, 0.05); this.aire.gain.setTargetAtTime(0.0, t + 0.34, 0.03); this.sig = t + 0.48; this.i = 0; this.f = (this.f + 1) % this.F.length; continue; }
      const [s, d, v] = q, f = N(s), pri = this.i === 0, lar = d > 1; this.nota = s; const so = [7, 12, 10].includes(s) ? s - 4 - (s === 12 ? 1 : 0) : s - 5; /* la sombra: tercera o cuarta por debajo */
      for (const o of this.voz) { if (pri) { o.frequency.setValueAtTime(f * 0.955, t); o.frequency.setTargetAtTime(f, t, 0.045); } else o.frequency.setTargetAtTime(f, t, 0.034); } for (const o of this.som) o.frequency.setTargetAtTime(N(so), t + 0.03, 0.05);
      this.vib.g.gain.setTargetAtTime(lar ? 6 : 10, t, 0.05); if (lar) this.vib.g.gain.setTargetAtTime(44, t + 0.32, 0.28); const al = 0.62 + 0.026 * s; if (pri) this.boca.gain.setTargetAtTime(al * 0.85, t, 0.075); else this.boca.gain.setTargetAtTime(al * (lar ? 0.95 : 0.8), t, 0.09); if (lar) { this.boca.gain.setTargetAtTime(al * 1.08, t + 0.2, d * 0.22); this.boca.gain.setTargetAtTime(al * 0.74, t + d * 0.66, d * 0.2); } this.aire.gain.setTargetAtTime(0.0075, t, 0.1);
      const V = VOCAL[v], P = PESO[v]; this.res.forEach((r, k) => { const x = k ? V[k] : Math.max(V[0], f * Math.pow(2, this.k / 12) * 1.02); r.b.frequency.setTargetAtTime(x, t, 0.07); r.b.Q.setTargetAtTime(x / r.w, t, 0.07); r.g.gain.setTargetAtTime(P[k], t, 0.07); }); this.sig = t + d; this.i++;
    }
  }
  quita() { const t = this.c.currentTime; this.on = false; this.vol.gain.cancelScheduledValues(t); this.vol.gain.setTargetAtTime(0, t, 0.05); setTimeout(() => { for (const o of [...this.voz, ...this.som, this.ru, this.vib.o, this.der.o, this.der2.o, this.temblor.o]) try { o.stop(); } catch { /* ya parado */ } this.fin.disconnect(); }, 400); }
}
