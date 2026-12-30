// Para qué sirve hacerlo bien. Cada canto tiene unos retos; cada reto cumplido da laureles, y la gloria ganada peleando, hasta tres más.
// Con los laureles se eligen dones: ventajas que Odiseo lleva puestas en todos los cantos, también en los que vengan.
// Un reto se gana una vez para siempre: repetir un canto solo puede sumar. Los laureles se pueden recoger y repartir de otra manera.
// En cada reto: t, lo que se lee; ok(c), si se ha cumplido (o cuántos laureles, si da más de uno: n); de, la última misión
// desde la que se puede empezar para que cuente. Sin «de», hay que jugar el canto entero; con de: 99, cuenta siempre.
const HOMBRES = { t: 'No pierdas a ningún hombre', ok: (c) => !c.perdidos }, CAER = { t: 'Termina el canto sin caer', ok: (c) => !c.muertes };
export const RETOS = {
  1: [{ t: 'Que nadie te descubra antes de la señal', ok: (c) => !!c.sinAlarma }, { t: 'Elimina a seis guardias en silencio', ok: (c) => c.sigilo >= 6, de: 99 }, { t: 'Cae desde lo alto sobre un guardia', ok: (c) => c.aereos > 0, de: 99 }, { t: 'Salta desde la torre al carro de paja', ok: (c) => !!c.salto, de: 99 }, CAER, { t: 'Deja encerrada a la guardia del cuartel', ok: (c) => !!c.cuartel, de: 2 }],
  2: [HOMBRES, { t: 'Que no caiga ningún estandarte', ok: (c) => !c.estandartes }, { t: 'Desvía diez golpes', ok: (c) => c.paradas >= 10, de: 99 }, { t: 'Derriba a cinco con el escudo', ok: (c) => c.escudazos >= 5, de: 99 }, CAER, { t: 'Que nadie hiera a Anténor, tu huésped', ok: (c) => !!c.antenor, de: 6 }],
  3: [HOMBRES, { t: 'Salva las naves: un laurel por cada una', n: 3, ok: (c) => 3 - (c.naves || 0), de: 11 }, { t: 'Detén tres carros', ok: (c) => c.carros >= 3, de: 99 }, { t: 'Que no te atropelle ningún carro', ok: (c) => !c.atropellos, de: 11 }, CAER, { t: 'Que nadie se quede en la playa', ok: (c) => !!c.rezagos, de: 13 }],
  4: [HOMBRES, { t: 'Que nadie de la tripulación pruebe la flor', ok: (c) => !c.sometidos }, { t: 'No olvides nunca el camino a casa', ok: (c) => !c.olvidos }, { t: 'Vuelca los siete pebeteros', ok: (c) => c.pebeteros >= 7, de: 99 }, CAER, { t: 'Mata al señor de la laguna sin que te muerda', ok: (c) => c.saurio > 0 && !c.mordiscos, de: 16 }],
  5: [HOMBRES, { t: 'Que el cíclope no te vea en la ladera', ok: (c) => !c.vistos }, { t: 'Aciértale tres veces en el ojo', ok: (c) => c.ojos >= 3, de: 99 }, { t: 'Hazlo ir a tres calderos', ok: (c) => c.calderos >= 3, de: 99 }, CAER, { t: 'Llénale los tres cuencos sin que te vea', ok: (c) => !c.pillado, de: 22 }, { t: 'A oscuras, que no te oiga ni una vez', ok: (c) => !c.oido, de: 22 }],
  6: [{ t: 'Que no se te escape ningún viento', ok: (c) => !c.escapes }, { t: 'Echa a los tuyos del odre las tres veces', ok: (c) => (c.odre || 0) >= 3, de: 25 }, { t: 'Que nadie se quede en el agua en la tempestad', ok: (c) => !c.ahogados, de: 26 }, { t: 'Llega a la fuente sin que te vea nadie', ok: (c) => !!c.callada, de: 27 }, { t: 'Derriba a los cuatro gigantes del acantilado', ok: (c) => c.filo >= 4, de: 28 }, { t: 'Recoge a seis náufragos', ok: (c) => c.naufragos >= 6, de: 99 }, { t: 'Sal del puerto con el casco entero', ok: (c) => !c.casco, de: 28 }, { t: 'Échale al despensero las tres cargas encima', ok: (c) => c.cargas >= 3, de: 27 }],
  7: [{ t: 'Abate al ciervo de una sola lanzada', ok: (c) => c.ciervo === 1 }, { t: 'Llega a la nave sin soltar el ciervo', ok: (c) => !!c.entero }, { t: 'No mates a ningún lobo ni león en todo el canto', ok: (c) => !c.fieras }, { t: 'Cruza el bosque sin que te rodeen', ok: (c) => !!c.manso, de: 30 }, { t: 'Saca la raíz entera a la primera', ok: (c) => c.raiz === 1, de: 31 }, { t: 'Que el cambio no te pase de las muñecas', ok: (c) => !!c.munecas, de: 32 }, { t: 'Reconoce a los seis sin equivocarte', ok: (c) => c.nombres >= 6 && !c.confunde, de: 33 }, { t: 'Deja marchar a la osa', ok: (c) => !!c.osa7, de: 33 }],
  8: [{ t: 'Llega a la peña sin que te quiten el carnero', ok: (c) => !!c.carnero }, { t: 'Que ninguna sombra pruebe la sangre antes que Tiresias', ok: (c) => !!c.limpia8, de: 35 }, { t: 'No levantes la espada contra Elpénor ni contra tu madre', ok: (c) => !c.tocados8, de: 35 }, { t: 'Da de beber a los tres', ok: (c) => c.dados8 >= 3, de: 36 }, { t: 'Aguanta a Áyax sin herirlo', ok: (c) => !!c.ayax8, de: 36 }, { t: 'Sube la cuesta sin que la peña te roce', ok: (c) => !!c.pena8, de: 37 }, { t: 'Duerme a Cerbero sin herirlo', ok: (c) => !!c.perro8, de: 37 }, { t: 'Llega a la nave sin mirar atrás', ok: (c) => !!c.atras8, de: 38 }],
  9: [{ t: 'Tapa todos los oídos antes de la primera nota', ok: (c) => !!c.cera }, { t: 'Pasa los escollos sin un golpe en el casco', ok: (c) => !!c.casco }, { t: 'Arranca a hombres de las bocas de Escila', n: 2, ok: (c) => Math.floor((c.escila9 || 0) / 3), de: 40 }, { t: 'Que nadie toque una vaca mientras estés despierto', ok: (c) => !!c.vacas9, de: 41 }, { t: 'Encierra al toro del Sol sin herirlo', ok: (c) => !!c.toro9, de: 42 }, { t: 'Aguanta en la higuera sin caer al remolino', ok: (c) => !!c.higuera9, de: 43 }],
  10: [{ t: 'Llega a la cala sin que te vea ningún búho', ok: (c) => !!c.sinBuhos }, { t: 'Aplasta a tres guardianes con árboles', n: 3, ok: (c) => c.aplasta10 || 0, de: 45 }, { t: 'Parte cinco escudos con el hacha', n: 5, ok: (c) => c.escudos || 0, de: 45 }, { t: 'La balsa entera tras la última noche', ok: (c) => !!c.balsa10, de: 46 }, { t: 'No pierdas la Osa en toda la travesía', ok: (c) => !!c.osa10, de: 47 }, { t: 'Llega al río sin soltarte de la roca', ok: (c) => !!c.roca10, de: 48 }],
};
// Gloria que hace falta en cada canto para el primer laurel, el segundo y el tercero
export const GLORIA = { 1: [100, 200, 320], 2: [250, 500, 800], 3: [200, 400, 650], 4: [180, 350, 550], 5: [120, 240, 400], 6: [350, 650, 950], 7: [320, 580, 850], 8: [340, 640, 940], 9: [350, 650, 950], 10: [260, 480, 720] };
const INICIO = { 1: 0, 2: 4, 3: 9, 4: 14, 5: 19, 6: 24, 7: 29, 8: 34, 9: 39, 10: 44 };
export const cuenta = (n, q, c) => ((c.desde ?? 0) <= (q.de ?? INICIO[n]) ? Math.max(0, Math.min(q.n || 1, +q.ok(c) || 0)) : 0);
export const deGloria = (n, g) => GLORIA[n].filter((x) => (g || 0) >= x).length;
export const topeDe = (n) => RETOS[n].reduce((s, q) => s + (q.n || 1), 0) + 3;
const suma = (l) => l.reduce((a, b) => a + (b || 0), 0);

// Cada don tiene tres grados, que cuestan uno, dos y tres laureles
export const DONES = [
  { id: 'piel', n: 'Piel de bronce', t: (k) => `Recibes un ${k * 12}% menos de daño` },
  { id: 'brazo', n: 'Brazo de hierro', t: (k) => `Tus golpes hacen un ${k * 12}% más de daño` },
  { id: 'furia', n: 'Furia', t: (k) => `El golpe brutal se carga un ${k * 15}% antes` },
  { id: 'aliento', n: 'Aliento largo', t: (k) => `Correr, esquivar y golpear cansa un ${k * 15}% menos` },
  { id: 'elixir', n: 'Elixir puro', t: (k) => (k > 2 ? 'Un trago devuelve toda la vida' : `Cada trago devuelve un ${[27, 55][k - 1]}% más de vida`) },
  { id: 'tropa', n: 'Tropa curtida', t: (k) => `Tus hombres aguantan un ${k * 25}% más` },
  { id: 'aviso', n: 'El aviso de Tiresias', t: (k) => ['Un destello te dice de dónde viene el próximo golpe', 'El destello llega antes, y también avisa de las flechas', 'El destello llega con tiempo de sobra para parar el golpe'][k - 1] },
];
export const TOPE = 3, AQUILES = 20;
// d: la partida guardada. d.lau[n] = { r: lo mejor en cada reto, g: laureles de gloria }; d.don = { l: { piel: 2… }, t }
export class Laureles {
  constructor(mem) { this.mem = mem; }
  de(n) { return this.mem.d.lau?.[n] || null; }
  // Los de un canto. Quien lo terminó antes de que hubiera laureles empieza con dos
  canto(n) { const q = this.de(n); return q ? Math.max(q.p || 0, suma(q.r) + (q.g || 0)) : 0; }
  get ganados() { return suma([1, 2, 3, 4, 5, 6, 7, 8].map((n) => this.canto(n))); }
  grado(id) { return Math.min(TOPE, this.mem.d.don?.l?.[id] || 0); }
  get gastados() { return suma(DONES.map((d) => { const k = this.grado(d.id); return k * (k + 1) / 2; })); }
  get libres() { return Math.max(0, this.ganados - this.gastados); }
  get aquiles() { return this.ganados >= AQUILES; }
  puede(id) { const k = this.grado(id); return k < TOPE && this.libres > k; }
  get alcanza() { return DONES.some((d) => this.puede(d.id)); }
  elige(id) { if (!this.puede(id)) return false; this.mem.dones({ ...this.mem.d.don?.l, [id]: this.grado(id) + 1 }); return true; }
  recoge() { this.mem.dones({}); }
  // Al terminar un canto: apunta lo mejor de esta vez y de las anteriores, y dice cuántos laureles son nuevos
  termina(n, c) { const antes = this.canto(n), q = this.de(n), r = RETOS[n].map((x, i) => Math.max(q?.r?.[i] || 0, cuenta(n, x, c))); this.mem.laurel(n, { r, g: Math.max(q?.g || 0, deGloria(n, c.gloria)), p: q?.p || 0 }); return this.canto(n) - antes; }
  // Lo que cambia en el juego
  get efecto() { const g = (id) => this.grado(id); return { piel: 1 - 0.12 * g('piel'), brazo: 1 + 0.12 * g('brazo'), furia: 1 / (1 - 0.15 * g('furia')), aliento: 1 - 0.15 * g('aliento'), elixir: [55, 70, 85, 100][g('elixir')], tropa: 1 / (1 + 0.25 * g('tropa')), aviso: g('aviso'), aquiles: this.aquiles }; }
}
