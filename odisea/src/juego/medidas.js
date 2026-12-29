// Los indicadores del canto séptimo: de dónde sopla el viento, cuánta carne queda, cuánto hilo le queda a la canción y hasta dónde sube el cambio.
import { limita, acerca } from '../nucleo/mates.js';
const CLARO = 'rgba(236,227,208,', VERDE = '#9fd67a', NARANJA = '#ffb04a', ROJO = '#ff5a3a';
const sombra = (c, b = 6) => { c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = b; };
const lema = (c, t, x, y, a = 0.8) => { c.font = '400 14px Neo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; sombra(c, 5); c.fillStyle = `${CLARO}${a})`; c.fillText(t, x, y); c.textAlign = 'left'; };
export const FIGURA = {
  boca(c) { c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-7, -8, -3, -8, 0, -5); c.bezierCurveTo(3, -8, 7, -8, 12, 0); c.bezierCurveTo(6, 9, -6, 9, -12, 0); c.fill(); c.fillStyle = 'rgba(8,8,10,.85)'; c.beginPath(); c.ellipse(0, 0, 6.4, 2.6, 0, 0, 7); c.fill(); },
  balsa(c) { c.lineWidth = 2.6; for (const y of [1, 5]) { c.beginPath(); c.moveTo(-11, y); c.lineTo(11, y); c.stroke(); } c.lineWidth = 2; for (const x of [-6, 0, 6]) { c.beginPath(); c.moveTo(x, -1); c.lineTo(x, 7); c.stroke(); } c.beginPath(); c.arc(0, -8, 2.8, 0, 7); c.fill(); c.beginPath(); c.moveTo(-3.6, -1); c.lineTo(-2.6, -4.6); c.lineTo(2.6, -4.6); c.lineTo(3.6, -1); c.fill(); },
  espada(c) { c.save(); c.rotate(0.785); c.beginPath(); c.moveTo(0, -15); c.lineTo(2.6, -11); c.lineTo(2.2, 5); c.lineTo(-2.2, 5); c.lineTo(-2.6, -11); c.closePath(); c.fill(); c.fillRect(-6, 5, 12, 2.4); c.fillRect(-1.4, 7, 2.8, 7); c.restore(); },
  ciervo(c) { c.beginPath(); c.moveTo(0, 11); c.bezierCurveTo(-5, 8, -5, 1, -3, -2); c.lineTo(3, -2); c.bezierCurveTo(5, 1, 5, 8, 0, 11); c.fill(); c.lineWidth = 1.8; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(2 * s, -2); c.bezierCurveTo(3 * s, -8, 9 * s, -7, 8 * s, -14); c.moveTo(5.4 * s, -7); c.lineTo(3.4 * s, -12); c.moveTo(7.6 * s, -9.4); c.lineTo(12 * s, -11); c.stroke(); } },
  flor(c) { for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.047); c.beginPath(); c.ellipse(0, -6, 2.8, 5, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = '#e8c35a'; c.beginPath(); c.arc(0, 0, 2.4, 0, 7); c.fill(); },
  tarro(c) { c.beginPath(); c.moveTo(-5, -8); c.lineTo(5, -8); c.lineTo(4, -5); c.bezierCurveTo(9, -2, 8, 9, 4, 10); c.lineTo(-4, 10); c.bezierCurveTo(-8, 9, -9, -2, -4, -5); c.closePath(); c.fill(); },
  ojo(c) { c.lineWidth = 2; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(0, -11, 11, 0); c.quadraticCurveTo(0, 11, -11, 0); c.stroke(); c.beginPath(); c.arc(0, 0, 3.6, 0, 7); c.fill(); },
  tea(c) { c.beginPath(); c.moveTo(0, -15); c.bezierCurveTo(7, -7, 7, -2, 4, 2); c.bezierCurveTo(3, 4, -3, 4, -4, 2); c.bezierCurveTo(-7, -2, -4, -6, 0, -15); c.fill(); c.fillRect(-3, 4, 6, 2.4); c.fillRect(-1.6, 6, 3.2, 9); },
  copa(c) { c.beginPath(); c.moveTo(-8, -9); c.lineTo(8, -9); c.bezierCurveTo(8, 0, 4, 3, 1.4, 4); c.lineTo(1.4, 9); c.lineTo(5, 11); c.lineTo(-5, 11); c.lineTo(-1.4, 9); c.lineTo(-1.4, 4); c.bezierCurveTo(-4, 3, -8, 0, -8, -9); c.fill(); },
  almas(c) { for (const [x, y, k] of [[-7, 2, 0.8], [7, 2, 0.8], [0, 0, 1]]) { c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-6, 11); c.bezierCurveTo(-7, 2, -5, 0, -2.4, -1.4); c.bezierCurveTo(-5.4, -4, -4.4, -12, 0, -12); c.bezierCurveTo(4.4, -12, 5.4, -4, 2.4, -1.4); c.bezierCurveTo(5, 0, 7, 2, 6, 11); c.lineTo(3, 8); c.lineTo(0, 11); c.lineTo(-3, 8); c.closePath(); c.fill(); c.restore(); } },
  ola(c) { c.lineWidth = 2.6; c.beginPath(); c.moveTo(-13, 8); c.bezierCurveTo(-7, 8, -6, -9, 3, -9); c.bezierCurveTo(10, -9, 11, -1, 5, -1); c.bezierCurveTo(2, -1, 2, -4, 4, -5); c.moveTo(-3, 8); c.bezierCurveTo(1, 8, 2, 3, 6, 3.5); c.bezierCurveTo(9, 4, 9, 8, 13, 8); c.stroke(); },
  pez(c) { c.beginPath(); c.moveTo(12, 0); c.bezierCurveTo(6, -8, -3, -7, -8, -1); c.lineTo(-13, -6); c.lineTo(-11.5, 0); c.lineTo(-13, 6); c.lineTo(-8, 1); c.bezierCurveTo(-3, 7, 6, 8, 12, 0); c.fill(); },
  cuenco(c) { c.beginPath(); c.moveTo(-11, -1); c.lineTo(11, -1); c.bezierCurveTo(10, 7, 5, 9, 3.5, 9.5); c.lineTo(3.5, 11.5); c.lineTo(-3.5, 11.5); c.lineTo(-3.5, 9.5); c.bezierCurveTo(-5, 9, -10, 7, -11, -1); c.fill(); c.lineWidth = 1.8; for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x, -4); c.quadraticCurveTo(x + 2.6, -7, x, -9.5); c.quadraticCurveTo(x - 2.4, -12, x, -14); c.stroke(); } },
  toro(c) { c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-5, 12, -5, 6, -6, 0); c.lineTo(-10, -1); c.lineTo(-6.5, -4); c.bezierCurveTo(-13, -5, -13, -11, -11, -14); c.bezierCurveTo(-10, -9, -6, -8, 0, -8); c.bezierCurveTo(6, -8, 10, -9, 11, -14); c.bezierCurveTo(13, -11, 13, -5, 6.5, -4); c.lineTo(10, -1); c.lineTo(6, 0); c.bezierCurveTo(5, 6, 5, 12, 0, 12); c.fill(); },
  cadena(c) { c.lineWidth = 2.6; for (const [x, y, a] of [[-6.4, 4.6, -0.62], [0, 0, 0.95], [6.4, -4.6, -0.62]]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 5.8, 3.3, 0, 0, 7); c.stroke(); c.restore(); } },
  mano(c) { c.beginPath(); c.moveTo(-6, 10); c.lineTo(-6, 0); c.bezierCurveTo(-8, -6, -3, -10, -1, -9); c.lineTo(-0.8, -2); c.lineTo(0.8, -2); c.lineTo(1, -9); c.bezierCurveTo(3, -10, 8, -6, 6, 0); c.lineTo(6, 10); c.closePath(); c.fill(); },
};
const S = {}; // valores suavizados entre fotogramas
const sua = (k, v, q, dt) => (S[k] = acerca(S[k] ?? v, v, q, dt));

export const MEDIDAS = {
  // El rumbo de la balsa vista desde arriba: la proa mira a lo alto, la franja es donde tiene que quedar la Osa, o el mochuelo, o la tierra
  osa(H, c, q, X, Y, w, h, dt) {
    const t = H.J.ent.modo === 'tactil', R = t ? 46 : 54, y = h * (t ? 0.60 : 0.72), g = (a) => -1.571 - a, col = q.ok ? VERDE : NARANJA; q.a = sua('osa', q.a, 16, dt); c.translate(X, y); sombra(c); c.fillStyle = 'rgba(8,8,10,.34)'; c.beginPath(); c.arc(0, 0, R + 4, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = `${CLARO}.28)`; c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke(); c.lineWidth = 9; c.strokeStyle = q.ok ? 'rgba(159,214,122,.95)' : `${CLARO}.62)`; c.beginPath(); c.arc(0, 0, R, g(q.a0 + q.an), g(q.a0 - q.an)); c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#e8c06a'; if (q.v > 0.004) { c.beginPath(); c.arc(0, 0, R + 9, -1.571, -1.571 + 6.283 * limita(q.v)); c.stroke(); } c.strokeStyle = c.fillStyle = `${CLARO}.85)`; c.lineWidth = 2; for (const x of [-7, -2.4, 2.4, 7]) { c.beginPath(); c.moveTo(x, -10 + Math.abs(x) * 0.5); c.lineTo(x, 13); c.stroke(); } c.beginPath(); c.moveTo(0, -23); c.lineTo(5, -14); c.lineTo(-5, -14); c.closePath(); c.fill();
    c.translate(-Math.sin(q.a) * R, -Math.cos(q.a) * R); c.fillStyle = 'rgba(8,8,10,.72)'; c.beginPath(); c.arc(0, 0, 15.5, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = c.fillStyle = col; c.beginPath(); c.arc(0, 0, 15.5, 0, 7); c.stroke(); c.shadowBlur = 0; if (q.fig === 'osa') { const P = [[7.5, -4.6], [8, 0.6], [2.4, 2.2], [1.2, -1.8], [-3.4, -2.6], [-7, -3.4], [-10.6, 0.4]]; c.lineWidth = 1.2; c.globalAlpha = 0.7; c.beginPath(); for (const [i, k] of [3, 0, 1, 2, 3, 4, 5, 6].entries()) i ? c.lineTo(...P[k]) : c.moveTo(...P[k]); c.stroke(); c.globalAlpha = 1; for (const [x, z] of P) { c.beginPath(); c.arc(x, z, 1.9, 0, 7); c.fill(); } }
    else if (q.fig === 'buho') { c.beginPath(); c.moveTo(-7, -9); c.quadraticCurveTo(0, -5.4, 7, -9); c.bezierCurveTo(9, 0, 7, 9, 0, 11); c.bezierCurveTo(-7, 9, -9, 0, -7, -9); c.fill(); c.fillStyle = '#14110d'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 3, -2.4, 2.5, 0, 7); c.fill(); } c.fillStyle = '#ffd97a'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 3, -2.4, 1.2, 0, 7); c.fill(); } }
    else { c.beginPath(); c.moveTo(-11, 5); c.bezierCurveTo(-6, 4, -5, -6, 0, -6.4); c.bezierCurveTo(5, -6, 6, 4, 11, 5); c.closePath(); c.fill(); }
  },
  // El rey y los cuatro del acantilado: en claro, los que tiran; tachados, los que han caído; en hueco, a los que ya no les llega
  gigantes(H, c, q, X, Y, w, h) {
    const t = H.J.ent.modo === 'tactil', y = t ? 60 : 64, p = 30, x0 = X - (q.l.length - 1) * p / 2; sombra(c); q.l.forEach((e, i) => {
      c.save(); c.translate(x0 + i * p, y); if (!i) c.scale(1.22, 1.22); c.globalAlpha = e === 1 ? 1 : e === 2 ? 0.45 : 0.30; c.fillStyle = c.strokeStyle = e === 1 ? (i ? '#f0dcb8' : ROJO) : '#cfc6b4'; c.lineWidth = 1.6; const d = () => (e === 2 ? c.stroke() : c.fill());
      c.beginPath(); c.arc(0, -8.4, 3.5, 0, 7); d(); c.beginPath(); c.moveTo(-7, -3.4); c.quadraticCurveTo(0, -6, 7, -3.4); c.lineTo(5.2, 4); c.lineTo(4, 12); c.lineTo(0.9, 12); c.lineTo(0, 6); c.lineTo(-0.9, 12); c.lineTo(-4, 12); c.lineTo(-5.2, 4); c.closePath(); d(); if (!i) { c.beginPath(); c.moveTo(-3.8, -11.4); c.lineTo(-4.4, -16); c.lineTo(-1.8, -13.6); c.lineTo(0, -16.8); c.lineTo(1.8, -13.6); c.lineTo(4.4, -16); c.lineTo(3.8, -11.4); c.closePath(); d(); }
      if (e === 0) { c.globalAlpha = 0.85; c.strokeStyle = ROJO; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-8, 10); c.lineTo(8, -12); c.stroke(); } c.restore();
    });
    if (q.esq) for (let i = 0; i < 3; i++) { const x = X + q.esq * (w * 0.17 + i * 22), yy = h * 0.50; c.globalAlpha = 0.25 + 0.75 * Math.max(0, Math.sin(H.J.t * 9 - i * 1.1)); c.strokeStyle = NARANJA; c.lineWidth = 7; c.beginPath(); c.moveTo(x - q.esq * 9, yy - 17); c.lineTo(x + q.esq * 7, yy); c.lineTo(x - q.esq * 9, yy + 17); c.stroke(); }
  },
  // Una hoja al viento: la flecha dice hacia dónde va el aire; roja, lleva tu olor al ciervo
  soplo(H, c, q, X, Y, w, h, dt) {
    const y = h * (H.J.ent.modo === 'tactil' ? 0.655 : 0.76), v = limita(q.v), co = v > 0.5 ? ROJO : v > 0.12 ? NARANJA : VERDE; c.translate(X, y); sombra(c); c.lineWidth = 2.4; c.strokeStyle = CLARO + '.30)'; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.stroke(); c.rotate(q.a); c.fillStyle = c.strokeStyle = co; c.lineWidth = 2.6;
    const t = (H.J.t * 0.9) % 1; for (const [x, f] of [[-7, 0.35], [0, 0], [7, 0.6]]) { const u = (t + f) % 1; c.globalAlpha = 0.35 + 0.65 * Math.sin(u * Math.PI); c.beginPath(); c.moveTo(x, 12 - u * 8); c.quadraticCurveTo(x + 2.4, 5 - u * 8, x, -2 - u * 8); c.stroke(); } c.globalAlpha = 1; c.beginPath(); c.moveTo(0, -25); c.lineTo(8, -11); c.lineTo(0, -15); c.lineTo(-8, -11); c.closePath(); c.fill(); c.rotate(-q.a); if (q.dia) lema(c, q.dia, 0, 41, 0.85);
  },
  // La vela y el viento: el soplo se mueve a un lado y a otro, y la vela tiene que ir con él
  vela(H, c, q, X, Y, w, h) {
    const t = H.J.t, W = Math.min(300, w * 0.52), y = h * (H.J.ent.modo === 'tactil' ? 0.655 : 0.76), x0 = X - W / 2, d = q.ideal - q.v, ok = Math.abs(d) < q.an, vx = x0 + W * limita(q.ideal), m = x0 + W * limita(q.v), co = ok ? VERDE : NARANJA; sombra(c); c.lineWidth = 3; c.strokeStyle = CLARO + '.28)'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + W, y); c.stroke();
    c.lineWidth = 9; c.strokeStyle = ok ? 'rgba(159,214,122,.85)' : CLARO + '.45)'; c.beginPath(); c.moveTo(x0 + W * limita(q.ideal - q.an), y); c.lineTo(x0 + W * limita(q.ideal + q.an), y); c.stroke();
    c.strokeStyle = CLARO + '.95)'; c.lineWidth = 2.6; for (const [k, a, b] of [[-7, 15, 0], [0, 21, 0.33], [7, 13, 0.66]]) { const u = (t * 0.8 + b) % 1; c.globalAlpha = 0.35 + 0.65 * Math.sin(u * Math.PI); c.beginPath(); c.moveTo(vx - a, y + 21 + k); c.quadraticCurveTo(vx, y + 17 + k + 3 * Math.sin(t * 5 + k), vx + a, y + 21 + k); c.stroke(); } c.globalAlpha = 1;
    c.fillStyle = ok ? '#f3ead6' : co; c.beginPath(); c.moveTo(m, y - 38); c.quadraticCurveTo(m + (ok ? 21 : 6), y - 24, m + 2, y - 9); c.lineTo(m - 3, y - 9); c.lineTo(m - 3, y - 38); c.closePath(); c.fill(); c.fillRect(m - 5, y - 41, 2.4, 47);
    if (!ok) for (let i = 0; i < 3; i++) { const s = Math.sign(d), x = m + s * (24 + i * 15), k = Math.max(0, Math.sin(t * 9 - i * 1.1)); c.globalAlpha = 0.25 + 0.75 * k; c.strokeStyle = NARANJA; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - s * 5, y - 32); c.lineTo(x + s * 4, y - 23); c.lineTo(x - s * 5, y - 14); c.stroke(); } c.globalAlpha = 1; if (q.dia) lema(c, q.dia, X, y + 46, 0.85);
  },
  // Una barra con su dibujo: lo que queda de algo
  barra(H, c, q, X, Y, w, h, dt) {
    const W = Math.min(210, w * 0.40), y = h * (H.J.ent.modo === 'tactil' ? 0.655 : 0.80) + (q.dy || 0), v = sua('b' + q.fig, limita(q.v), 6, dt), baja = v < 0.34, co = q.color || (baja ? ROJO : v < 0.67 ? NARANJA : '#e8dcc0'), x0 = X - W / 2; sombra(c); c.lineWidth = 9; c.strokeStyle = 'rgba(8,8,10,.6)'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + W, y); c.stroke(); c.shadowBlur = 0; if (v > 0.01) { c.lineWidth = 6; c.strokeStyle = co; c.globalAlpha = baja && !q.color ? 0.7 + 0.3 * Math.sin(H.J.t * 9) : 1; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + W * v, y); c.stroke(); c.globalAlpha = 1; }
    if (q.tope !== undefined) { c.lineWidth = 2; c.strokeStyle = '#f3ead6'; c.beginPath(); c.moveTo(x0 + W * q.tope, y - 8); c.lineTo(x0 + W * q.tope, y + 8); c.stroke(); } c.save(); c.translate(x0 - 22, y); c.fillStyle = c.strokeStyle = co; sombra(c, 5); FIGURA[q.fig]?.(c); c.restore(); if (q.dia) lema(c, q.dia, X, y + 21);
  },
  // Las copas de sangre que quedan en el hoyo
  copas(H, c, q, X, Y, w, h) {
    const t = H.J.ent.modo === 'tactil', y = t ? 60 : 64, p = 34, x0 = X - (q.de - 1) * p / 2; for (let i = 0; i < q.de; i++) { const on = i < q.n; c.save(); c.translate(x0 + i * p, y); sombra(c); c.fillStyle = on ? '#c8321f' : 'rgba(236,227,208,.22)'; if (q.pide && on && i === q.n - 1) c.globalAlpha = 0.65 + 0.35 * Math.sin(H.J.t * 6); FIGURA.copa(c); c.restore(); } if (q.dia) lema(c, q.dia, X, y + 25);
  },
  // El hilo de la canción: mientras canta corre dorado del huso; cuando calla se corta y las hebras cuelgan
  hilo(H, c, q, X, Y, w, h, dt) {
    const J = H.J, W = Math.min(300, w * 0.34), y = J.ent.modo === 'tactil' ? 74 : 62, x0 = X - W / 2, on = sua('hilo', q.canta ? 1 : 0, 9, dt), v = limita(q.v), t = J.t; sombra(c);
    const tem = q.canta && v < 0.22 ? 1 : 0, co = q.canta ? `rgba(${255},${Math.round(206 - 90 * tem * (0.5 + 0.5 * Math.sin(t * 13)))},${Math.round(112 - 60 * tem)},` : 'rgba(255,90,58,'; c.lineWidth = 2.2; c.strokeStyle = CLARO + '.16)'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + W, y); c.stroke();
    if (q.canta) { const m = W / 2 * v; c.lineWidth = 3.2; c.strokeStyle = co + '.95)'; c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * 2 - 1, x = X + u * m, a = (1 - u * u) * (4.5 + 3.5 * (q.voz ?? 0.5)) * on; const yy = y + a * Math.sin(u * 9 + t * 7) * Math.sin(t * 2.3 + u * 3); i ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
    else { c.lineWidth = 3; c.strokeStyle = co + '.9)'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X + s * W / 2, y); c.lineTo(X + s * 34, y); c.quadraticCurveTo(X + s * 18, y, X + s * 15, y + 15 + 3 * Math.sin(t * 5 + s)); c.stroke(); } }
    for (const s of [-1, 1]) { c.fillStyle = 'rgba(8,8,10,.65)'; c.beginPath(); c.ellipse(X + s * (W / 2 + 8), y, 6, 12, 0, 0, 7); c.fill(); c.fillStyle = q.canta ? '#e9c46f' : '#8d5a4a'; c.beginPath(); c.ellipse(X + s * (W / 2 + 8), y, 4, 9, 0, 0, 7); c.fill(); } if (q.dia) lema(c, q.dia, X, y + 27, q.canta ? 0.7 : 0.95);
  },
};
