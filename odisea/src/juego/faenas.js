// Faenas: lo que hacen las manos de Odiseo mientras se mantiene el botón de una acción. Nada de manos quietas:
// cortan, empujan, agarran, clavan, cargan o echan agua, siempre sobre el objeto de verdad y a su ritmo.
// Cada acción declara `faena: { tipo, sitio(), mira(), ... }`; los puntos se dan en el mundo y aquí se
// llevan a la vista de los brazos, que tiene otro campo de visión, para que mano y objeto coincidan en pantalla.
import * as THREE from '../../vendor/three.min.js';
import { pose, OFS, TAM } from '../personajes/esqueleto.js';
import { limita, mezcla, suave } from '../nucleo/mates.js';

const V = () => new THREE.Vector3(), _v = V(), _w = V(), _q = new THREE.Quaternion(), PI = Math.PI;
const ABAJO = pose({ mi: [0.32, -0.42, 0.28], wi: [0, 0.2, 1], pi: [0.7, -1, -0.3], md: [-0.32, -0.42, 0.28], wd: [0, 0.2, 1], pd: [-0.7, -1, -0.3] });
const uni = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }, mas = (a, b, k = 1) => a.map((x, i) => x + b[i] * k), pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sinEje = (a, n) => uni(mas(a, n, -pto(a, n)));

export class Mano {
  constructor(B) { this.B = B; this.P = new Float32Array(TAM); this.dobla = [0, 0]; this.gesto = ['suelta', 'suelta']; this.prop = {}; }
  // [derecha, arriba, delante] desde el ojo; se queda al alcance del brazo sin perder su sitio en pantalla
  ojo(p, max = 0.50, min = 0.22) { const c = this.B.J.cam, k = Math.tan(this.B.camara.fov * PI / 360) / Math.tan(c.fov * PI / 360); _v.set(p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]).applyMatrix4(c.matrixWorldInverse); const z = Math.max(0.12, -_v.z), d = limita(z, min, max); return [_v.x / z * d * k, _v.y / z * d * k, d]; }
  // Al revés que ojo(): de la vista de los brazos al mundo
  mundo(g, sal = {}) { const c = this.B.J.cam, k = Math.tan(this.B.camara.fov * PI / 360) / Math.tan(c.fov * PI / 360); _v.set(g[0] / k, g[1] / k, -g[2]).applyMatrix4(c.matrixWorld); sal.x = _v.x; sal.y = _v.y; sal.z = _v.z; return sal; }
  dir(x, y, z) { _w.set(x, y, z).applyQuaternion(_q.copy(this.B.J.cam.quaternion).invert()); return uni([_w.x, _w.y, -_w.z]); }
  // s: 0 izquierda, 1 derecha; g: centro del puño o de la palma; e: hacia dónde cae el pulgar (el eje de lo que empuña)
  pon(s, g, e, codo) { const n = s ? 'd' : 'i', P = this.P, a = OFS['m' + n], b = OFS['w' + n], c = OFS['p' + n]; P[a] = -g[0]; P[a + 1] = 0.38 + g[1]; P[a + 2] = 0.095 + g[2]; P[b] = -e[0]; P[b + 1] = e[1]; P[b + 2] = e[2]; const k = codo || [s ? 1 : -1, -0.8, -0.2]; P[c] = -k[0]; P[c + 1] = k[1]; P[c + 2] = k[2]; }
  // F: { f, p, t, fin }
  pose(F, dt) { this.P.set(ABAJO); this.dobla[0] = this.dobla[1] = 0; this.gesto[0] = this.gesto[1] = 'suelta'; this.prop = {}; FAENAS[F.f.tipo](this, F.f, F.p, F.t, F.fin, dt); return this.P; }
}

// Ritmo del vaivén al cortar: lo comparten la mano y la soga
export const MACHETE = 0.70, FILO = 0.53, TALA = 1.05, RASCA = 2.5, CAVA = 0.92, CUBO = 1.15, ESCARBA = 0.62, GOLPE = 0.42, UNTA = 1.15, VAIVEN = 11.5, vaiven = (t) => Math.sin(t * VAIVEN);
// Por dónde pasa la mano y hacia dónde apunta la hoja: arriba, al dar y abajo. De derecha a izquierda, del revés, y en reposo
const SIEGA = [[[[0.28, 0.10, 0.33], [0.46, 0.86, -0.22]], [[0.09, -0.05, 0.47], [0.02, 0.28, 0.96]], [[-0.15, -0.22, 0.35], [-0.88, -0.26, 0.42]]], [[[-0.07, 0.00, 0.41], [-0.70, 0.70, 0.12]], [[0.06, -0.06, 0.47], [0.02, 0.24, 0.97]], [[0.33, -0.22, 0.33], [0.86, -0.28, 0.42]]], [[0.24, -0.20, 0.34], [0.10, 0.78, 0.55]]];
const FAENAS = {
  // Puñal sobre una soga: la izquierda la sujeta a un lado del corte, la derecha sierra
  corta(m, f, p, t, fin) {
    const C = f.punto(), T = m.dir(C.tx, C.ty, C.tz), c = m.ojo(C, 0.50, 0.34), h = f.lado ?? (T[0] > 0 ? -1 : 1), k = 0.17 * h, iz = f.izq?.(), a = m.ojo(iz ? iz.p : { x: C.x + C.tx * k, y: C.y + C.ty * k, z: C.z + C.tz * k }, 0.52, 0.32), s = vaiven(t), sale = suave(0, 0.5, fin), entra = 1 - suave(0, 0.22, t);
    const D = sinEje(f.hoja || [-0.62, 0.02, 0.78], T); const L = 0.170 + 0.062 * s, alza = sinEje([0, 1, -0.55], T), g = mas(mas(mas(c, D, -L), alza, 0.010 + 0.10 * entra + 0.03 * sale), [0.05 * sale, -0.09 * sale, -0.03 * sale]);
    m.pon(1, g, D, [1, -0.55, -0.35]); m.pon(0, mas(a, [-0.05 * sale, -0.03 * sale + 0.002 * s, -0.01 * sale]), iz ? m.dir(...iz.e) : T, [-1, -0.75, -0.1]); m.gesto[0] = sale > 0.6 ? 'suelta' : 'puno'; m.gesto[1] = 'puno'; m.prop.punal = true;
  },
  // Las dos palmas contra una superficie. f.manos(): [izquierda, derecha]; f.fuerza(): 0..1 del empellón
  empuja(m, f, p, t, fin) {
    const [a, b] = f.manos(), q = f.fuerza ? f.fuerza() : 0.5 - 0.5 * Math.cos(t * 5.5), e = 0.10 * suave(0, 1, fin), U = f.gira || 0; for (const s of [0, 1]) { const g = m.ojo(s ? b : a, 0.56, 0.24), sg = s ? 1 : -1; g[1] += 0.05 * e; g[2] += 0.012 + e; m.pon(s, g, uni([-sg * (0.93 - U), 0.30, -0.06]), [sg * 1.0, -0.75 - 0.2 * q, -0.15]); m.dobla[s] = 1.02 - 0.18 * q; m.gesto[s] = 'abierta'; }
  },
  // Los dos puños cerrados sobre una barra, un palo o un borde. f.manos() y f.eje(): hacia el pulgar
  agarra(m, f, p, t, fin) { const [a, b] = f.manos(p, t), e = f.eje(p, t), ee = Array.isArray(e[0]) ? e : [e, e], sale = suave(0, 1, fin); for (const s of [0, 1]) { const g = m.ojo(s ? b : a, f.max || 0.52, 0.2), sg = s ? 1 : -1; g[0] += sg * 0.05 * sale; g[2] -= 0.05 * sale; m.pon(s, g, m.dir(...ee[s]), f.codos ? f.codos[s] : null); m.gesto[s] = sale > 0.5 ? 'suelta' : f.gesto || 'puno'; if (f.dobla) m.dobla[s] = f.dobla; } },
  // Pedernal contra pirita sobre la yesca: chispas en cada golpe
  enciende(m, f, p, t) { const c = m.ojo(f.punto(), 0.44, 0.34), u = (t * RASCA) % 1, k = u < 0.62 ? suave(0, 0.62, u) : 1 - suave(0.62, 0.78, u); m.pon(0, [c[0] - 0.075, c[1] + 0.060, c[2] - 0.02], uni([0.80, 0.42, 0.35]), [-1, -0.7, 0]); m.pon(1, [c[0] + 0.055 + 0.10 * k, c[1] + 0.085 + 0.12 * k, c[2] - 0.03 - 0.05 * k], uni([-0.62, 0.35, 0.60]), [1, -0.6, -0.1]); m.gesto[0] = m.gesto[1] = 'puno'; m.prop.piedras = true; },
  // Arrimar la tea a la leña: la izquierda la baja y la pasea por el pie de los palos; la derecha se cubre la cara del calor. f.punto(): donde prende
  prende(m, f, p, t, fin) {
    const c = m.ojo(f.punto(), 0.62, 0.36), en = suave(0, 0.4, t) * (1 - suave(0, 1, fin)), a = t * 2.4, T = [c[0] + 0.05 * Math.sin(a), c[1] - 0.03, c[2] + 0.02 * Math.cos(a)], h = [mezcla(-0.35, T[0] - 0.15, en), mezcla(-0.33, T[1] + 0.16, en), mezcla(0.42, T[2] - 0.30, en)], e = uni([mezcla(-0.14, T[0] - h[0], en), mezcla(1, T[1] - h[1], en), mezcla(0.2, T[2] - h[2], en)]); m.pon(0, h, e, [-1, -0.7, -0.1]); m.gesto[0] = 'puno'; m.prop.tea = { c: h, o: e, k: 1 };
    const q = suave(0.35, 0.8, p) * en; m.pon(1, [mezcla(0.26, 0.17, q), mezcla(-0.42, -0.10, q), mezcla(0.28, 0.34, q)], uni([-0.55, 0.80, 0.05]), [1, -0.7, -0.2]); m.gesto[1] = 'abierta'; m.dobla[1] = 0.3 * q;
  },
  // Cavar con la espada, a dos manos: sube, se hinca y hace palanca. f.punto(): el fondo del hoyo
  cava(m, f, p, t, fin) {
    const c = m.ojo(f.punto(), 1.00, 0.55), u = (t / CAVA) % 1, n = Math.floor(t / CAVA), en = suave(0, 0.35, t), sale = suave(0, 0.8, fin), sube = suave(0, 0.34, u) * (1 - suave(0.37, 0.47, u)), hin = suave(0.40, 0.49, u) * (1 - suave(0.88, 1, u)), pal = suave(0.54, 0.80, u) * (1 - suave(0.86, 1, u)), l = n % 2 ? 1 : -1;
    const G = [0.035 + 0.085 * l * pal, mezcla(-0.075, 0.020, sube) - 0.045 * pal - 0.34 * (1 - en) - 0.30 * sale, mezcla(0.400, 0.330, sube) + 0.045 * hin], D = uni([c[0] - 0.03 * l * pal - G[0], c[1] - 0.05 - G[1], c[2] - G[2]]), g0 = mas(G, D, -0.092); m.pon(1, G, D, [1, -0.75, -0.25]); m.pon(0, g0, D, [-1, -0.75, -0.2]); m.gesto[0] = sale > 0.5 ? 'suelta' : 'puno'; m.gesto[1] = 'puno'; m.prop.espada = true;
  },
  // Libar: la copa ancha entre las dos manos, volcada despacio hacia fuera. f.boca: de dónde cae el chorro
  liba(m, f, p, t, fin) { const e = suave(0, 0.40, t) * (1 - suave(0, 0.7, fin)), v = suave(0.14, 0.52, p) * (1 - fin), g = m.B.J.jug.g, a = Math.sin(g), b = Math.cos(g), G = [0.115 + 0.004 * Math.sin(t * 2.1), mezcla(-0.46, -0.120 + 0.045 * v, e), mezcla(0.34, 0.45, e)], o = m.dir((a * 0.55 + b * 0.95) * v, 1 - 0.72 * v, (b * 0.55 - a * 0.95) * v), c = mas(G, o, 0.078); m.pon(1, G, o, [1, -0.7, -0.15]); m.gesto[1] = 'puno'; m.pon(0, mas(mas(G, o, -0.030), [-0.055, -0.030, 0.012]), uni([0.62, 0.62, 0.30]), [-1, -0.75, 0]); m.gesto[0] = 'abierta'; m.dobla[0] = 0.5; m.prop.copa = { c, o, k: 1.22 }; f.boca = v > 0.5 ? m.mundo(mas(mas(c, o, 0.070), [-0.050, -0.012, 0.018]), f.boca || {}) : null; },
  // La copa en el hoyo: baja, se llena de lado y sube llena, sin prisa
  llenaC(m, f, p, t, fin) { const w = m.ojo(f.punto(), 0.70, 0.42), b = suave(0.05, 0.40, p) * (1 - suave(0.72, 0.98, p)), g = [mezcla(0.13, w[0] + 0.03, b), mezcla(-0.215, w[1] + 0.055, b), mezcla(0.42, w[2] - 0.03, b)], v = suave(0.30, 0.45, p) * (1 - suave(0.55, 0.72, p)), o = uni([-0.72 * v - 0.04, 1 - 0.45 * v, 0.10 + 0.25 * v]); m.pon(1, g, o, [1, -0.6, -0.2]); m.gesto[1] = 'puno'; m.prop.copa = { c: mas(g, o, 0.064), o, k: 1.05 }; m.pon(0, [mezcla(-0.05, w[0] - 0.20, b), mezcla(-0.30, w[1] + 0.05, b), mezcla(0.36, w[2] - 0.08, b)], uni([0.75, 0.45, 0.35]), [-1, -0.7, 0]); m.gesto[0] = 'cerrada'; void fin; },
  // Llevar la copa llena: la derecha la sostiene y la izquierda la guarda por delante. f.pulso(): cuánto se agita
  llevaC(m, f, p, t) { const ju = m.B.J.jug, b = ju.bob || 0, w = ju.fase * PI, q = f.pulso?.() || 0, e = suave(0, 0.35, t), g = [0.105 + 0.010 * b * Math.sin(w) + 0.012 * q * Math.sin(t * 17), mezcla(-0.42, -0.190, e) + 0.010 * b * Math.sin(w * 2) + 0.010 * q * Math.sin(t * 23), 0.42], o = uni([0.05 * b * Math.cos(w) + 0.22 * q * Math.sin(t * 15), 1, 0.05 * b * Math.sin(w * 2) + 0.18 * q * Math.sin(t * 19)]); m.pon(1, g, o, [1, -0.6, -0.15]); m.gesto[1] = 'puno'; m.prop.copa = { c: mas(g, o, 0.064), o, k: 1.05 }; m.pon(0, [-0.035 - 0.05 * (1 - e), mezcla(-0.45, -0.150, e) + 0.008 * b * Math.sin(w * 2), 0.47], uni([0.35, 0.90, 0.10]), [-1, -0.75, 0]); m.gesto[0] = 'abierta'; m.dobla[0] = 0.55; },
  // Ofrecer la copa a otras manos. f.punto(): los labios o las manos de quien bebe
  ofrece(m, f, p, t, fin) { const w = m.ojo(f.punto(), 0.70, 0.40), a = suave(0, 0.55, p), v = suave(0.6, 1, p), g = [mezcla(0.105, w[0] + 0.04, a), mezcla(-0.19, w[1] - 0.07, a) - 0.2 * fin, mezcla(0.42, w[2] - 0.06, a)], o = uni([-0.04, 1 - 0.35 * v, 0.05 + 0.60 * v]); m.pon(1, g, o, [1, -0.7, -0.1]); m.gesto[1] = 'puno'; if (fin < 0.3) m.prop.copa = { c: mas(g, o, 0.064), o, k: 1.05 }; m.pon(0, mas(mas(g, [-0.10, 0.015, 0.01]), [-0.03 * (1 - a), -0.03 * (1 - a), 0]), uni([0.45, 0.85, 0.15]), [-1, -0.7, 0]); m.gesto[0] = 'abarca'; m.dobla[0] = 0.3; },
  // Darle algo de comer a quien puede llevarse la mano: la torta en la palma, el brazo entero por delante y el otro atrás. f.punto(): la boca
  convida(m, f, p, t, fin) {
    const w = m.ojo(f.punto(), 0.80, 0.42), a = suave(0.10, 0.62, p), l = suave(0.80, 0.96, p), tem = 0.004 * a * (1 - l), g = [mezcla(0.17, w[0], a) + tem * Math.sin(t * 37), mezcla(-0.27, w[1] - 0.06, a) - 0.10 * l - 0.25 * fin + tem * Math.sin(t * 29), mezcla(0.34, w[2] - 0.07, a) - 0.20 * l - 0.05 * fin], o = uni([-0.05, 1, mezcla(0.05, 0.32, a)]);
    m.pon(1, g, uni([-0.30, 0.10, 1]), [0.55, -1, 0]); m.gesto[1] = l > 0.3 ? 'suelta' : 'abierta'; m.dobla[1] = 0.22; if (l < 0.35 && fin < 0.2) m.prop.torta = { c: mas(g, [-0.012, 0.050, 0.052]), o, k: 1.15 };
    m.pon(0, [mezcla(-0.25, -0.31, a), mezcla(-0.32, -0.20, a), mezcla(0.30, 0.20, a)], uni([0.35, 0.90, 0.25]), [-1, -0.6, -0.2]); m.gesto[0] = 'suelta';
  },
  // Abrazar lo que ya no tiene cuerpo: los brazos se abren, se cierran, y no encuentran nada
  abraza(m, f, p, t, fin) { const w = m.ojo(f.punto(), 0.60, 0.42), a = suave(0, 0.42, p) * (1 - fin), c = suave(0.46, 0.86, p), y = mezcla(-0.42, w[1] - 0.03, a), z = mezcla(0.30, w[2] - 0.02, a); for (const s of [0, 1]) { const sg = s ? 1 : -1, x = mezcla(0.30, 0.33, a) * (1 - c) - 0.055 * c; m.pon(s, [w[0] * a + sg * x, y - 0.045 * s * c - 0.06 * fin, z - 0.10 * c - 0.02 * s], uni([-sg * mezcla(0.15, 0.96, c), mezcla(0.95, 0.24, c), 0.10]), [sg * 1.1, -0.45, 0.1]); m.gesto[s] = 'abierta'; m.dobla[s] = 0.15 + 0.35 * c; } },
  // Bajar la espada delante de quien no la va a bajar: la punta al suelo y la otra mano vacía
  rinde(m, f, p, t, fin) { const a = suave(0.05, 0.62, p), b = suave(0.30, 0.80, p), R = [0.195, -0.168, 0.43], g = [mezcla(R[0], 0.225, a), mezcla(R[1], -0.335, a) - 0.10 * fin, mezcla(R[2], 0.40, a)], D = uni([mezcla(-0.30, 0.10, a), mezcla(0.78, -0.80, a), mezcla(0.52, 0.60, a) + 0.5 * Math.sin(a * PI)]); m.pon(1, g, D, [1, -0.6, -0.3]); m.gesto[1] = 'puno'; m.prop.espada = true; m.pon(0, [mezcla(-0.28, -0.20, b), mezcla(-0.46, -0.205, b) - 0.25 * fin, mezcla(0.28, 0.44, b)], uni([-0.80, 0.55, 0.10]), [-1, -0.75, 0]); m.gesto[0] = 'abierta'; m.dobla[0] = 0.35 * b; },
  // Agarrar por los brazos al que está en el suelo o sentado y ponerlo en pie. f.punto(s): su brazo de ese lado (1, el que queda a la derecha), que sube con él
  levanta(m, f, p, t, fin) {
    const a = suave(0, 0.30, p), b = suave(0.42, 1, p), s = 1 - suave(0, 0.8, fin), q = Math.sin(t * 13) * 0.007 * Math.sin(p * PI);
    for (const [i, e] of [[0, -1], [1, 1]]) { const w = m.ojo(f.punto(e), 0.66, 0.34), k = a * s, g = [mezcla(e * 0.28, w[0] + e * 0.03, k), mezcla(-0.46, w[1] + q - 0.03 * b, k), mezcla(0.28, w[2] - 0.045 - 0.05 * b, k)]; m.pon(i, g, uni([-e * 0.16, 0.90, 0.40]), [e, -0.75, -0.2]); m.gesto[i] = p > 0.26 && fin < 0.4 ? 'cerrada' : 'abierta'; }
  },
  // Echar agua con un cubo de cuero: se carga abajo, a un lado, y se lanza al frente
  agua(m, f, p, t) {
    const u = (t / CUBO) % 1, a = suave(0.02, 0.36, u) * (1 - suave(0.42, 0.55, u)), b = suave(0.42, 0.55, u) * (1 - suave(0.70, 1, u)), mz = (x, y, z) => x.map((v, i) => v + (y[i] - v) * a + (z[i] - v) * b);
    const c = mz([0.08, -0.27, 0.42], [0.23, -0.25, 0.32], [0.02, -0.17, 0.58]), o = uni(mz([-0.10, 0.80, 0.55], [0.30, 0.92, 0.10], [-0.06, 0.12, 1])), l = sinEje([1, 0.1, -0.1], o), h = [o[1] * l[2] - o[2] * l[1], o[2] * l[0] - o[0] * l[2], o[0] * l[1] - o[1] * l[0]], ab = h[1] > 0 ? -1 : 1;
    m.pon(1, mas(mas(c, l, 0.150), o, 0.07), o, [1, -0.6, -0.3]); m.pon(0, mas(mas(mas(c, l, -0.085), o, -0.10), h, 0.085 * ab), uni(mas(o, l, -0.5)), [-1, -0.7, 0]); m.gesto[1] = 'cerrada'; m.gesto[0] = 'abarca'; m.prop.cubo = { c, o };
  },
  // El odre bajo el agua: se hunde de boca, burbujea y sale pesado
  llena(m, f, p, t, fin) {
    const w = m.ojo(f.punto(), 0.68, 0.40), b = suave(0.15, 0.75, t) * (1 - suave(0.86, 0.98, p)), y = mezcla(w[1] + 0.20, w[1] + 0.004 + 0.016 * Math.sin(t * 4.6), b), c = [w[0] + 0.02, y, w[2]], o = uni([-0.62, mezcla(0.72, -0.04 + 0.05 * Math.sin(t * 2.3), b), 0.50]), pesa = 0.03 * p * (1 - b);
    m.pon(0, mas(c, o, 0.095), uni(mas(o, [0, 0.5, 0.2])), [-1, -0.6, 0]); m.pon(1, mas(mas(c, o, -0.055), [0.030, -0.008 - pesa, -0.030]), uni([-0.35, 0.25, 0.9]), [1, -0.8, -0.2]); m.gesto[0] = 'puno'; m.gesto[1] = 'abarca'; m.prop.odreL = { c: [c[0], c[1] - pesa, c[2]], o, k: 1.25 };
  },
  // El odre volcado sobre un cuenco: la izquierda lleva el cuello, la derecha alza la panza según se vacía
  vierte(m, f, p, t, fin) {
    const w = m.ojo(f.punto(), 0.74, 0.46), e = suave(0, 0.45, t) * (1 - suave(0, 0.7, fin)), q = f.lleno ? f.lleno() : p, bo = [mezcla(0.05, w[0], 0.75), mezcla(-0.02, Math.max(w[1] + 0.26, -0.16), 0.9), mezcla(0.42, w[2] - 0.06, 0.6)], o = uni([-0.10, mezcla(0.75, -0.30 - 0.35 * q, e) + 0.03 * Math.sin(t * 3.1), mezcla(0.45, 0.92, e)]), c = mas(bo, o, -0.24); c[1] += 0.012 * Math.sin(t * 2.2) - 0.16 * (1 - e);
    m.pon(0, mas(c, o, 0.095), uni(mas(o, [0, 0.6, 0.1])), [-1, -0.6, 0]); m.pon(1, mas(mas(c, o, -0.075), [0.030, -0.030, -0.020]), uni([-0.35, 0.35, 0.85]), [1, -0.7, -0.2]); m.gesto[0] = 'puno'; m.gesto[1] = 'abarca'; m.prop.odreL = { c, o, k: 1.25 }; f.boca = e > 0.8 ? m.mundo(mas(c, o, 0.23), f.boca || {}) : null;
  },
  // Soga a las muñecas: la izquierda sujeta el cabo, la derecha da vueltas y al final las dos tiran del nudo
  ata(m, f, p, t, fin) {
    const w = m.ojo(f.punto(), 0.54, 0.34), a = t * 6.8, u = suave(0.05, 0.22, p), z = suave(0.78, 0.90, p) * (1 - suave(0.93, 1, p) * 0.4), v = u * (1 - suave(0.74, 0.80, p)), sale = suave(0, 1, fin), g = [w[0] + 0.115 + 0.075 * Math.cos(a) * v + 0.075 * z + 0.05 * sale, w[1] - 0.02 + 0.075 * Math.sin(a) * v - 0.05 * sale, w[2] - 0.045 + 0.05 * Math.sin(a) * v];
    m.pon(1, g, uni([-0.75, 0.55, 0.25]), [1, -0.7, -0.2]); m.pon(0, [w[0] - 0.125 - 0.070 * z - 0.05 * sale, w[1] - 0.045 - 0.04 * sale, w[2] - 0.035], uni([0.75, 0.55, 0.25]), [-1, -0.7, -0.2]); m.gesto[0] = m.gesto[1] = sale > 0.5 ? 'suelta' : 'puno'; if (p < 1) m.prop.lazada = { c: mas(mas(g, [0.02, -0.02, 0], 1 - u), mas(w, g, -1), u), o: uni([0.10, 0.50, 0.85]), k: f.fina || 1 };
  },
  // De un tirón: la derecha va a la flor, la coge y la arranca
  quita(m, f, p, t, fin) {
    const w = m.ojo(f.punto(), 0.58, 0.30), a = suave(0, 0.45, p), b = suave(0.55, 0.95, p), c = [mezcla(mezcla(0.24, w[0] + 0.012, a), 0.30, b), mezcla(mezcla(-0.34, w[1] - 0.05, a), -0.20 - 0.25 * fin, b), mezcla(mezcla(0.28, w[2] - 0.02, a), 0.32, b)], q = suave(0, 0.5, p) * (1 - b);
    m.pon(1, c, uni([-0.35, 0.90, 0.25]), [1, -0.6, -0.2]); m.gesto[1] = p > 0.44 && fin < 0.4 ? 'puno' : 'abierta'; if (p > 0.5) m.prop.florM = { c: mas(c, [-0.01, 0.10 - 0.3 * fin, 0.02]), o: uni([-0.35 + 0.8 * b, 0.90, 0.25]), k: 1 }; m.pon(0, [mezcla(-0.26, w[0] - 0.13, q), mezcla(-0.40, w[1] - 0.17, q), mezcla(0.26, w[2] - 0.06, q)], uni([0.55, 0.75, 0.2]), [-1, -0.7, -0.2]); m.gesto[0] = q > 0.4 ? 'cerrada' : 'suelta';
  },
  // La espada como hacha: arriba con las dos manos y abajo de golpe
  tala(m, f, p, t, fin) {
    const c = m.ojo(f.punto(), 0.70, 0.52), u = (t / TALA) % 1, a = suave(0.02, 0.50, u) * (1 - suave(0.56, 0.68, u)), reb = suave(0.68, 0.74, u) * (1 - suave(0.74, 0.90, u)), g1 = [0.13, -0.15 + 0.02 * reb, 0.27], D1 = uni([c[0] - g1[0], c[1] - g1[1] + 0.05 * reb, c[2] - g1[2]]), g0 = [0.15, 0.13, 0.27], D0 = uni([-0.10, 0.80, -0.42]), sale = suave(0, 1, fin), g = g1.map((x, i) => mezcla(x, g0[i], a) - (i === 1 ? 0.12 * sale : 0)), D = uni(D1.map((x, i) => mezcla(x, D0[i], a) + (i === 2 ? 0.9 * a * (1 - a) : 0)));
    m.pon(1, g, D, [1, -0.5, -0.3]); m.pon(0, mas(g, D, -0.092), D, [-1, -0.6, -0.2]); m.gesto[0] = sale > 0.5 ? 'suelta' : 'puno'; m.gesto[1] = 'puno'; m.prop.espada = true;
  },
  // La espada a modo de machete: tajos amplios en diagonal, uno de cada lado, y la izquierda aparta lo que queda colgando
  machete(m, f, p, t, fin) {
    const T = Math.min(t, f.n() * MACHETE - 0.002), n = Math.floor(T / MACHETE), u = T / MACHETE - n, s = n % 2, [A, M, B] = SIEGA[s], O = n ? SIEGA[1 - s][2] : SIEGA[2], sube = suave(0, 0.40, u), k = limita((u - 0.42) / 0.24), w = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), sale = suave(0.2, 1, fin);
    const cur = (i) => A[i].map((a, j) => { const c = 2 * M[i][j] - (a + B[i][j]) / 2, v = 1 - w, x = v * v * a + 2 * v * w * c + w * w * B[i][j]; return mezcla(O[i][j], u < 0.42 ? a : x, u < 0.42 ? sube : 1); }), g = cur(0), D = cur(1); if (u < 0.42) { g[2] -= 0.05 * Math.sin(sube * PI); D[2] += 0.7 * Math.sin(sube * PI); }
    m.pon(1, mas(g, [0.06 * sale, -0.24 * sale, -0.03 * sale]), uni(D), [1, -0.55, -0.35]); const q = suave(0.62, 0.86, u) * (s ? 0.5 : 1) + (n ? suave(0.34, 0.06, u) * (s ? 1 : 0.5) : 0), ap = Math.min(1, q) * (1 - sale), c = !s ? suave(0.30, 0.46, u) * (1 - suave(0.62, 0.78, u)) : 0;
    m.pon(0, [-0.25 - 0.10 * ap - 0.03 * c, -0.25 + 0.17 * ap - 0.10 * c - 0.12 * sale, 0.34 + 0.13 * ap - 0.09 * c], uni([0.55 - 0.5 * ap, 0.80, 0.25]), [-1, -0.7, -0.2]); m.dobla[0] = 0.75 * ap; m.gesto[0] = 'abierta'; m.gesto[1] = 'puno'; m.prop.espada = true; m.prop.estela = !fin && u > 0.43 && u < 0.68;
  },
  // Un cuenco lleno entre las dos manos: se anda despacio y oscila
  lleva(m, f, p, t) {
    const J = m.B.J, b = J.jug.bob || 0, w = J.jug.fase * PI, y = -0.178 + 0.010 * b * Math.sin(w * 2) + 0.05 * (f.alza || 0), x = 0.012 * b * Math.sin(w), z = 0.46 + 0.08 * (f.alza || 0), c = [x, y, z], o = uni([0.10 * b * Math.cos(w), 1, 0.06 * b * Math.sin(w * 2)]);
    for (const s of [0, 1]) { const sg = s ? 1 : -1; m.pon(s, [x + sg * 0.128, y - 0.028, z - 0.035], uni([-sg * 0.35, 0.86, 0.35]), [sg, -0.8, -0.2]); m.gesto[s] = 'abarca'; m.dobla[s] = 0.35; } m.prop.cuenco = { c, o, k: 1 };
  },
  // Leer una huella: los dedos la recorren y la palma mide lo hondo que pisó
  palpa(m, f, p, t, fin) { const w = m.ojo(f.punto(), 0.56, 0.34), a = suave(0, 0.35, t) * (1 - suave(0, 0.9, fin)), u = t * 2.1, c = [mezcla(0.24, w[0] + 0.045 * Math.sin(u), a), mezcla(-0.42, w[1] + 0.050 + 0.010 * Math.sin(u * 1.7), a), mezcla(0.26, w[2] - 0.03 + 0.035 * Math.cos(u), a)]; m.pon(1, c, uni([-0.80, 0.30, 0.50]), [1, -0.55, -0.25]); m.gesto[1] = 'abierta'; m.dobla[1] = 0.35; m.pon(0, [mezcla(-0.28, w[0] - 0.26, a), mezcla(-0.44, w[1] - 0.02, a), mezcla(0.24, 0.30, a)], uni([0.6, 0.5, 0.5]), [-1, -0.6, -0.2]); m.gesto[0] = 'cerrada'; },
  // Con el ciervo a la espalda: la izquierda le sujeta las patas contra el pecho y la derecha se apoya en la lanza, que también sirve de tranca. f.barre(): 0..1 del barrido o null
  carga(m, f, p, t) {
    const J = m.B.J, ju = J.jug, b = ju.bob || 0, w = ju.fase * PI, e = suave(0, 1, f.en ? f.en() : 1), u = f.barre?.(), pesa = 0.012 * b * Math.abs(Math.cos(w)), L = f.patas ? m.ojo(f.patas(), 0.42, 0.26) : [-0.17, -0.19, 0.34]; m.pon(0, [L[0] + 0.004 * Math.sin(w), mezcla(-0.5, L[1], e) - pesa, L[2]], uni([0.92, 0.30, 0.10]), [-1, -0.75, 0.05]); m.gesto[0] = 'puno';
    if (u === null || u === undefined) { const q = (ju.fase * 0.5) % 1, s = b > 0.1 ? suave(0.52, 0.80, q) * (1 - suave(0.88, 1, q)) : 0; m.pon(1, [0.27, mezcla(-0.55, -0.19, e) + 0.045 * s - pesa, 0.36 + 0.10 * s - 0.05 * (b > 0.1 ? Math.min(1, q * 1.8) : 0)], uni([-0.06, 1, 0.12 + 0.16 * s]), [1, -0.8, -0.2]); }
    else { const a = suave(0, 0.26, u), g = suave(0.26, 0.56, u), h = suave(0.72, 1, u), mz = (x, y, z, v) => { const r = x.map((n, i) => mezcla(mezcla(n, y[i], a), z[i], g)); return r.map((n, i) => mezcla(n, v[i], h)); }; m.pon(1, mz([0.27, -0.19, 0.36], [0.36, -0.10, 0.26], [-0.06, -0.16, 0.46], [0.27, -0.19, 0.36]), uni(mz([-0.06, 1, 0.12], [0.85, 0.42, 0.45], [-0.72, -0.05, 0.75], [-0.06, 1, 0.12])), [1, -0.6, -0.3]); }
    m.gesto[1] = 'puno'; m.prop.lanza = true;
  },
  // Escarbar con el puñal: la punta entra, hace palanca y la izquierda aparta la tierra
  escarba(m, f, p, t, fin) {
    const c = m.ojo(f.punto(), 0.54, 0.32), u = (t / ESCARBA) % 1, sube = suave(0, 0.30, u) * (1 - suave(0.34, 0.46, u)), hin = suave(0.36, 0.48, u) * (1 - suave(0.74, 1, u)), pal = suave(0.50, 0.74, u) * (1 - suave(0.80, 1, u)), sale = suave(0, 0.8, fin), en = suave(0, 0.30, t);
    const D = uni([-0.18 + 0.10 * pal, -0.80 + 0.34 * pal, 0.56 + 0.10 * pal]), L = 0.215 - 0.060 * hin, g = mas(mas(c, D, -L), [0.025 + 0.02 * pal, 0.055 * sube + 0.02 - 0.14 * sale - 0.20 * (1 - en), -0.02 * pal - 0.05 * sale]); m.pon(1, g, D, [1, -0.5, -0.35]); m.gesto[1] = 'puno'; m.prop.punal = true;
    const v = suave(0.66, 0.92, u) * (1 - suave(0.94, 1, u)), q = [c[0] - 0.095 - 0.085 * v, c[1] + 0.045 - 0.012 * (1 - v) - 0.16 * sale - 0.2 * (1 - en), c[2] - 0.045 - 0.03 * v]; m.pon(0, q, uni([0.78, 0.34, 0.42]), [-1, -0.65, -0.2]); m.gesto[0] = 'cerrada'; m.dobla[0] = 0.55 + 0.25 * v;
  },
  // Sacar una raíz de cuajo sin soltarla: la izquierda no abre el puño; la derecha ayuda, y si hace falta empuña la espada y siega lo que se viene encima.
  // f.punto(): el cuello de la raíz · f.ten(): cuánto se tira · f.arma(): 0 las dos manos en la raíz, 1 la espada en alto · f.tajo(): 0..1 o null · f.lado(): 1 derecha, -1 izquierda · f.fuera(): la raíz ya está en la mano
  arranca(m, f, p, t) {
    const c = m.ojo(f.punto(), 0.54, 0.30), q = f.ten(), a = f.arma(), w = f.fuera(), tem = q * q * 0.0055, vi = [tem * Math.sin(t * 41), tem * Math.sin(t * 33 + 1), 0], alza = suave(0, 1, w), L = mas([mezcla(c[0] - 0.006, -0.035, alza), mezcla(c[1] + 0.010, -0.115, alza), mezcla(c[2] - 0.015, 0.40, alza)], vi);
    const eI = uni([mezcla(0.10, 0.20, alza), 1, mezcla(-0.12, -0.10, alza)]); m.pon(0, L, eI, [-1, -0.75, -0.1]); m.gesto[0] = 'puno'; if (w > 0.02 || f.enMano?.()) m.prop.moly = { c: mas(L, eI, 0.012), o: eI, k: 1.15 };
    const J = [c[0] + 0.012, c[1] - 0.062, c[2] - 0.010], G = [0.27, -0.155, 0.36], b = suave(0, 1, a), baja = Math.sin(b * PI) * 0.30 + 0.45 * alza, u = f.tajo(), s = f.lado(); let g = J.map((v, i) => mezcla(v, G[i], b)), D = [mezcla(0.06, -0.10, b), mezcla(1, 0.80, b), mezcla(-0.10, 0.58, b)];
    if (u !== null && u !== undefined) { const A = s > 0 ? [0.12, 0.02, 0.36] : [0.33, 0.06, 0.32], B = s > 0 ? [0.40, -0.10, 0.38] : [-0.02, -0.10, 0.46], dA = s > 0 ? [-0.55, 0.80, 0.30] : [0.55, 0.80, 0.05], dB = s > 0 ? [0.86, 0.25, 0.50] : [-0.86, 0.20, 0.50], e = suave(0, 0.30, u), k = suave(0.28, 0.58, u), z = suave(0.70, 1, u), mz = (x, y, v, o) => x.map((n, i) => mezcla(mezcla(mezcla(n, y[i], e), v[i], k), o[i], z)); g = mz(G, A, B, G); g[2] += 0.07 * Math.sin(k * PI); D = mz([-0.10, 0.80, 0.58], dA, dB, [-0.10, 0.80, 0.58]); D[2] += 0.7 * Math.sin(k * PI); m.prop.estela = u > 0.28 && u < 0.60; }
    g[1] -= baja; m.pon(1, b < 0.3 ? mas(g, vi) : g, uni(D), [1, -0.55, -0.35]); m.gesto[1] = 'puno'; m.prop.espada = b > 0.5 && alza < 0.5;
  },
  // Llamar a una puerta con los nudillos, tres veces
  llama(m, f, p, t, fin) { const c = m.ojo(f.punto(), 0.56, 0.36), en = suave(0, 0.25, t) * (1 - suave(0, 0.9, fin)), u = (Math.max(0, t - 0.25) / GOLPE) % 1, k = u < 0.55 ? 1 - suave(0, 0.55, u) : suave(0.55, 0.72, u), g = [mezcla(0.24, c[0] + 0.02, en), mezcla(-0.44, c[1], en), mezcla(0.28, c[2] - 0.075 - 0.13 * (1 - k), en)]; m.pon(1, g, uni([-0.25, 0.92, -0.22]), [1, -0.7, -0.25]); m.gesto[1] = 'puno'; },
  // Beber de la copa de oro: sube del regazo a los labios y se vuelca despacio
  brinda(m, f, p, t) {
    const s = suave(0, 0.24, p) * (1 - suave(0.93, 1, p)), b = suave(0.24, 0.86, p) * (1 - suave(0.92, 0.97, p)), tr = b > 0 ? 0.004 * Math.sin(t * 7.5) : 0, g = [mezcla(0.115, 0.020, s), mezcla(-0.240, -0.145, s) + 0.010 * b + tr, mezcla(0.400, 0.265, s) + 0.004 * Math.sin(t * 1.4)], o = uni([mezcla(-0.10, -0.02, s), mezcla(1, 0.42, b), mezcla(0.05, -0.92, b)]);
    m.pon(1, g, o, [1, -0.55, -0.1]); m.gesto[1] = 'puno'; m.prop.copa = { c: mas(g, o, 0.064), o, k: 1.05 }; m.pon(0, [-0.16, -0.300, 0.38], uni([0.75, 0.45, 0.35]), [-1, -0.7, 0]); m.gesto[0] = 'cerrada';
  },
  // El cambio: la derecha delante de los ojos, volviéndose lo que no es; la izquierda aprieta la hierba. Y al alzarse la vara, la espada
  muda(m, f, p, t) {
    const k = f.k(), q = f.aprieta(), z = f.saca(), v = 0.0025 + 0.010 * k, tem = [v * Math.sin(t * 37), v * Math.sin(t * 29 + 1), 0], gi = Math.sin(t * 0.55) * 0.55, a = suave(0, 0.42, z), b = suave(0.36, 1, z), baja = Math.sin(t * 0.9) * 0.012;
    const D0 = [0.105 + 0.02 * Math.sin(t * 0.7), -0.128 + baja, 0.43], VA = [-0.185, -0.330, 0.27], G = [0.195, -0.168, 0.43], g = D0.map((x, i) => mezcla(mezcla(x + tem[i], VA[i], a), G[i], b)), e = uni([mezcla(mezcla(-0.86 * Math.cos(gi), -0.55, a), -0.30, b), mezcla(mezcla(0.30 + 0.62 * Math.sin(gi), 0.35, a), 0.78, b), mezcla(mezcla(0.26, 0.75, a), 0.52, b)]);
    g[2] += 0.09 * Math.sin(b * PI); m.pon(1, g, e, [1, -0.95, -0.15]); m.gesto[1] = z > 0.1 ? 'puno' : 'cerrada'; m.prop.espada = z > 0.34; m.prop.estela = z > 0.45 && z < 0.85;
    const eI = uni([0.34, 0.90, -0.10]), L = [-0.128 + 0.004 * q * Math.sin(t * 47), mezcla(-0.205, -0.46, a) + 0.012 * q, 0.385 - 0.010 * q]; m.pon(0, L, eI, [-1, -0.8, -0.05]); m.gesto[0] = 'puno'; if (z < 0.3) m.prop.moly = { c: mas(L, eI, 0.010), o: eI, k: 1.0 };
  },
  // La punta de la espada en el cuello, sin temblar. f.punto(): la garganta
  cuello(m, f, p, t, fin) {
    const n = m.ojo(f.punto(), 0.98, 0.55), w = suave(0, 0.42, t) * (1 - suave(0, 0.8, fin)), T = [n[0] + 0.030, n[1] - 0.010, n[2] - 0.055], S = [0.225, -0.175, 0.30], D = uni(T.map((x, i) => x - S[i])), G = T.map((x, i) => x - D[i] * 0.665), R = [0.195, -0.168, 0.43], g = R.map((x, i) => mezcla(x, G[i], w)), e = uni([mezcla(-0.30, D[0], w), mezcla(0.78, D[1], w), mezcla(0.52, D[2], w)]); m.pon(1, g, e, [1, -0.7, -0.3]); m.gesto[1] = 'puno'; m.prop.espada = true; m.pon(0, [-0.24, -0.34, 0.30], uni([0.5, 0.4, 0.75]), [-1, -0.7, 0]); m.gesto[0] = 'cerrada';
  },
  // Tomar algo pequeño de otra mano y traérselo al pecho
  recibe(m, f, p, t, fin) { const w = m.ojo(f.punto(), 0.58, 0.32), a = suave(0, 0.48, p), b = suave(0.56, 1, p), c = [mezcla(mezcla(0.24, w[0] + 0.02, a), 0.07, b), mezcla(mezcla(-0.42, w[1] - 0.01, a), -0.215 - 0.30 * fin, b), mezcla(mezcla(0.26, w[2] - 0.02, a), 0.38, b)], o = uni([-0.10, 1, 0.05]); m.pon(1, c, o, [1, -0.7, -0.2]); m.gesto[1] = p > 0.46 ? 'puno' : 'abierta'; if (p > 0.5) m.prop.tarro = { c: mas(c, o, 0.030), o, k: 1.05 }; m.pon(0, [mezcla(-0.26, -0.075, b), mezcla(-0.46, -0.285 - 0.25 * fin, b), mezcla(0.26, 0.36, b)], uni([0.80, 0.35, 0.40]), [-1, -0.7, -0.2]); m.gesto[0] = b > 0.4 ? 'abarca' : 'suelta'; },
  // El ungüento: la izquierda sostiene el tarro; la derecha moja los dedos y los pasa por el lomo, largo y despacio. f.punto(): el lomo · f.a_lo_largo(): su dirección
  unta(m, f, p, t, fin) {
    const w = m.ojo(f.punto(), 0.58, 0.32), T = m.dir(...f.a_lo_largo()), en = suave(0, 0.24, t) * (1 - suave(0, 0.85, fin)), U = (t / UNTA) % 1, mj = t < UNTA ? 1 - suave(0.20, 0.40, U) : Math.max(suave(0.84, 1, U), 1 - suave(0.14, 0.34, U)); // mj: 1 con los dedos en el tarro
    const L = [-0.150, mezcla(-0.52, -0.232, en), 0.375 + 0.004 * Math.sin(t * 2.1)], o = uni([0.16, 1, 0.02]); m.pon(0, L, o, [-1, -0.75, -0.1]); m.gesto[0] = 'puno'; m.prop.tarro = { c: mas(L, o, 0.034), o, k: 1.05 };
    const s = mezcla(-0.085, 0.105, suave(0.34, 0.86, U)), A = mas(mas(w, T, s), [0.030, 0.034, -0.030]), B = mas(mas(L, o, 0.150), [0.040, 0, -0.020]), c = A.map((x, i) => mezcla(mezcla([0.25, -0.44, 0.26][i], x, en), mezcla([0.25, -0.44, 0.26][i], B[i], en), mj)); c[1] += 0.055 * Math.sin(PI * mj); const e = uni([mezcla(-0.80, -0.72, mj), mezcla(0.32, 0.66, mj), mezcla(0.46, 0.18, mj)]);
    m.pon(1, c, e, [1, -0.6, -0.25]); m.gesto[1] = mj > 0.5 ? 'cerrada' : 'abierta'; m.dobla[1] = mezcla(0.42, 1.05, mj);
  },
  // Ahogar una llama con un paño mojado
  // Amasar la cera entre las palmas: ruedan una contra otra y la bola gira en medio. f.bola: dónde está, en el mundo
  amasa(m, f, p, t, fin) { const e = suave(0, 0.35, t) * (1 - suave(0, 0.9, fin)), a = t * 7.5, x = 0.020 * Math.sin(a), y = 0.026 * Math.cos(a), c = [0.012, mezcla(-0.46, -0.150, e), mezcla(0.32, 0.42, e)]; m.pon(0, [c[0] - 0.050 + x * 0.4, c[1] - y, c[2] + x], uni([-0.10, 0.62, 0.78]), [-1, -0.7, 0]); m.pon(1, [c[0] + 0.050 + x * 0.4, c[1] + y, c[2] - x], uni([0.10, 0.62, 0.78]), [1, -0.7, 0]); m.gesto[0] = m.gesto[1] = 'cerrada'; m.dobla[0] = m.dobla[1] = 0.25; f.bola = m.mundo(c, f.bola || {}); f.gira = a; },
  // Taponar los oídos de otro: las dos manos a los lados de la cabeza, y los pulgares aprietan. f.punto(s): su oído de ese lado (-1, el que queda a la izquierda)
  tapa(m, f, p, t, fin) { const e = suave(0, 0.45, t) * (1 - suave(0, 0.9, fin)), q = 0.006 * Math.sin(t * 11) * e; for (const [i, l] of [[0, -1], [1, 1]]) { const w = m.ojo(f.punto(l), 0.62, 0.36); m.pon(i, [mezcla(l * 0.27, w[0] + l * (0.030 + q), e), mezcla(-0.44, w[1] - 0.012, e), mezcla(0.30, w[2] - 0.045, e)], uni([-l * 0.55, 0.55, 0.62]), [l, -0.55, -0.15]); m.gesto[i] = 'cerrada'; m.dobla[i] = 0.55 * e; } },
  // Atado: los brazos atrás, contra el palo; a veces, un tirón
  // Una mano en la boca y la otra en el hombro, contra uno que forcejea
  calla(m, f, p, t, fin) { const e = suave(0, 0.28, t) * (1 - suave(0, 0.9, fin)), q = f.tira?.() || 0, c = m.ojo(f.punto(), 0.62, 0.34), b = m.ojo(f.nuca(), 0.66, 0.36), x = 0.007 * q * Math.sin(t * 23) + 0.012 * q * Math.sin(t * 5.1), y = 0.007 * q * Math.sin(t * 17); m.pon(1, [mezcla(0.28, c[0] + 0.030 + x, e), mezcla(-0.44, c[1] - 0.078 + y, e), mezcla(0.28, c[2] - 0.022, e)], uni([-0.36, -0.93, -0.05]), [1, -0.55, -0.15]); m.gesto[1] = 'suelta'; m.dobla[1] = 0.70 * e; m.pon(0, [mezcla(-0.28, b[0] - 0.02 + x * 0.5, e), mezcla(-0.44, b[1] + 0.05, e), mezcla(0.28, b[2] - 0.04, e)], uni([0.86, 0.42, -0.04]), [-1, -0.75, -0.15]); m.gesto[0] = 'abierta'; m.dobla[0] = 0.8 * e; },
  atado(m, f, p, t) { const q = f.tira?.() || 0; for (const [i, l] of [[0, -1], [1, 1]]) { m.pon(i, [l * (0.30 - 0.03 * q), -0.60 + 0.05 * q + 0.004 * Math.sin(t * 19) * q, -0.10], uni([0, 0.3, 1]), [l, -0.6, -0.4]); m.gesto[i] = 'puno'; } },
  sofoca(m, f, p, t, fin) { const c = m.ojo(f.punto(), 0.52, 0.42), u = suave(0, 0.26, t) * (1 - suave(0, 0.9, fin)), ap = suave(0.24, 0.42, t), g = [mezcla(0.26, c[0], u), mezcla(-0.42, c[1] + 0.02 - 0.035 * ap, u), mezcla(0.30, c[2] - 0.02 + 0.02 * ap, u)]; m.pon(1, mas(g, [0.035, -0.035, -0.03]), uni([-0.88, 0.42, -0.05]), [1, -0.7, -0.15]); m.gesto[1] = 'abierta'; m.dobla[1] = 0.80; m.prop.pano = { c: g, o: uni([0.12, 0.35, -1]) }; },
};
// Avance a tirones: n empujones seguidos con su respiro
export const tirones = (p, n) => { const u = limita(p) * n, i = Math.min(n - 1, Math.floor(u)); return (i + suave(0.12, 0.80, u - i)) / n; };
// Lo que salta alrededor: hebras de una soga, agua de un cubo
const az = (k) => (Math.random() - 0.5) * k;
export const hebras = (J, p, n, k) => { for (let i = 0; i < n; i++) J.fx.una(p.x, p.y, p.z, az(k), az(k) + 0.4 * k, az(k), 0.5 + Math.random() * 0.6, 0.006 + Math.random() * 0.010, 0.20, 0.15, 0.085, 0.9, 5); };
export const cubazo = (J) => { const ju = J.jug, s = Math.sin(ju.g), k = Math.cos(ju.g), y = ju.ojos() - 0.22; for (let i = 0; i < 130; i++) { const v = 2.2 + Math.random() * 3.8; J.fx.una(ju.p.x + s * 0.6 + az(0.2), y + az(0.16), ju.p.z + k * 0.6 + az(0.2), s * v + az(1.5), 1.0 + Math.random() * 1.7, k * v + az(1.5), 0.5 + Math.random() * 0.5, 0.014 + Math.random() ** 2 * 0.075, 0.42, 0.50, 0.56, 0.42, 9); } J.son.toca('silbido', { vol: 0.5, tono: 0.55 }); J.son.toca('apagar', { vol: 0.75, tono: 1.1, en: 0.18 }); };
