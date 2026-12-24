# Odisea

Videojuego en primera persona sobre la *Odisea*. Eres Odiseo. En el primer canto entras en Troya dentro del caballo de madera y abres sus puertas; en el segundo tomas la ciudad al frente de tus hombres; en el tercero saqueas la tierra de los cícones y aprendes lo que cuesta no marcharse a tiempo. Funciona en el navegador, con teclado y ratón, mando o pantalla táctil.

## Jugar

No hay nada que compilar. Sirve la carpeta con cualquier servidor estático y abre la página:

```
cd odisea
python3 -m http.server 8000
```

Después entra en `http://localhost:8000`. Abrir `index.html` con doble clic no sirve, porque los módulos necesitan un servidor.

## Canto primero: El caballo (5 a 8 minutos)

1. **El vientre del caballo.** Quita la tranca, abre la trampilla y baja por la cuerda.
2. **La plaza.** Elimina a los tres guardias. Hay otros dos dormidos: déjalos o no, tú decides.
3. **La torre.** Cruza la ciudad, sube a la muralla y enciende la señal para la flota.
4. **Las Puertas Esceas.** Gira el cabrestante tres veces mientras resistes a la guardia y a su capitán.

## Canto segundo: La toma de Troya (unos 10 a 15 minutos)

1. **La calle de las flechas.** Abre paso en el patio, acalla a los arqueros de la torre y echa abajo la barricada.
2. **La plaza del caballo.** Limpia la plaza y los tejados y clava tu estandarte.
3. **El contraataque.** Defiende a la vez la calle y la plaza.
4. **Las gradas.** Trepa por los tejados, corta las sogas de la empalizada y sube hasta el palacio.
5. **La casa de Deífobo.** Duelo contra el comandante troyano, en tres etapas.

## Canto tercero: Los cícones (unos 10 a 15 minutos)

1. **El desembarco.** Despeja el llano y lleva el ariete hasta la puerta de Ísmaro bajo las flechas de la muralla.
2. **Ísmaro.** Libera a los cautivos del corral, carga el botín de tres almacenes y respeta al sacerdote Marón, que te lo pagará en vino.
3. **Las naves.** Al alba vuelven los cícones: defiende tres barcos de los hombres con teas y de los carros de guerra, y apaga lo que arda.
4. **El jefe de los cícones.** Eufemo, primero en su carro y luego a pie.
5. **Al mar.** Has ganado la batalla y no sirve de nada: corre a la playa, empuja la nave y zarpa.

A un carro no se le para: se esquiva de lado y se tira al auriga, tú o tus arqueros si se lo señalas con una orden.

### Mandar a tus hombres

Todo se hace con el botón de las ondas. Al pulsarlo, Odiseo llama a los suyos y el botón se queda encendido en naranja; mientras lo esté, toca la pantalla (o apunta y haz clic) en un enemigo, un tejado, una puerta o un sitio, y tus hombres van. Si lo pulsas otra vez, vuelven a tu lado. Los escudos los levantan solos. Aguantan sin ti, pero no ganan sin ti.

La partida se guarda sola: al empezar cada cinemática y en cada hito de las misiones (una puerta que cae, una oleada rechazada, una soga cortada…). Arriba aparece «Partida guardada». Si caes, o si vuelves otro día y pulsas Continuar, sigues desde ese momento con la vida llena.

En Opciones hay dos dificultades (Relato y Guerra), sensibilidad, eje vertical, volumen, voces de las cinemáticas (sí o no) y calidad gráfica.

### Vida y flechas

La vida es el casco de la esquina: se vacía de arriba abajo y, cuando queda poca, su borde late en rojo. Las flechas clavadas se recogen con solo pasar cerca: del suelo, de las paredes, de cualquier caído y de los escudos de tus hombres, las haya disparado quien las haya disparado. A un compañero vivo no se le arrancan del cuerpo.

## Controles

| Acción | Teclado y ratón | Mando |
| --- | --- | --- |
| Moverse y mirar | W A S D y ratón | Palancas |
| Correr | Mayús | L3 |
| Agacharse | C | R3 |
| Saltar y trepar | Espacio | A |
| Esquivar | Q | B |
| Usar | E | X |
| Atacar (mantener: tajo cargado o tensar el arco) | Clic | RT |
| Bloquear o cubrirse con el escudo; apuntar con el arco | Clic derecho | LT |
| Empujón con el escudo | Atacar mientras te cubres | Igual |
| Alternar espada y arco | Rueda o Tab (1 y 2, directo) | Y |
| Puñal: golpe rápido sin soltar el arma, o eliminar en silencio | F | RB |
| Beber elixir | R | LB |
| Silbar a un guardia (canto primero) o dar órdenes (cantos segundo y tercero) | G | Cruceta abajo |
| Pausa | Esc | Start |

En el móvil hay una palanca a la izquierda, se mira arrastrando a la derecha y los botones aparecen en pantalla.

## Cómo está hecho

- `src/nucleo`: matemáticas, entrada, pantalla completa, sonido y voces. Efectos y música se sintetizan en el navegador; las voces están grabadas y se cargan aparte. Solo suenan en las cinemáticas, donde habla todo el mundo; jugando, los diálogos van con subtítulos.
- `src/graficos`: texturas procedurales, materiales, cielo, fuego, haces de luz y posproceso.
- `src/mundo`: Troya, el caballo, la playa, Ísmaro y las naves, las colisiones y la luz de las antorchas calculada al cargar.
- `src/personajes`: esqueleto de 69 huesos, vestuario, armas, movimiento humano capturado y adaptado (`clips.js`), con pies clavados al suelo, y caídas con física.
- `src/juego`: jugador, guardia, flechas, navegación, interfaz, cinemáticas y guion.
- `src/datos/personajes.js`: modelos ya esculpidos. Se generan con `tools/esculpir.mjs` a partir de una base anatómica libre (`tools/base`), en cuatro niveles de detalle.
- `src/datos/corcel.js`: los caballos de los carros. Se esculpen con `tools/corcel.mjs`.
- `src/datos/movimiento.js`: movimientos capturados, preparados con `tools/movimiento.mjs`.
- `src/datos/frases.js`: lo que se grita en combate, solo en subtítulos.
- `src/datos/voces.js`: las grabaciones de las cinemáticas, narrador y personajes. Se hacen con `tools/frases.mjs` y `tools/voces.py`; si cambias una frase, hay que volver a grabarla. Cada plano dura al menos lo que se dice en él.
- `src/juego/guerra.js`, `tropa.js`, `ordenes.js` y `comandante.js`: el canto segundo, los hombres de Odiseo, las órdenes y el duelo final.
- `src/juego/saqueo.js`, `carro.js`, `carros.js` y `cine3.js`: el canto tercero, los carros y sus cinemáticas. Ísmaro se carga la primera vez que se entra.
- `tools/prueba.mjs`: juega partidas completas sola, usando solo los controles. `node tools/prueba.mjs guerra 4 7` empieza en el canto segundo con la semilla 7; las zonas son las fases 4 a 8, y las del canto tercero, 9 a 13.

## Derechos

El argumento viene de la tradición homérica, de dominio público. Homero cuenta el caballo y nombra la casa de Deífobo (*Odisea*, VIII); la barricada, las zonas y los combates concretos son invención del juego. El canto tercero sigue la *Odisea*, IX, 39-61: el saqueo de Ísmaro, los hombres que no quisieron marcharse, los refuerzos que llegan al alba, los seis caídos de cada nave y la triple llamada a los muertos; Marón y su vino están en IX, 196-211. Eufemo aparece en la *Ilíada* (II, 846) como jefe de los cícones aliados de Troya; que vuelva a casa a tiempo de esta batalla, el ariete, los cautivos y el duelo son añadidos. Los personajes, sus caras, el vestuario, la arquitectura, los diálogos, la música y el diseño del caballo son originales. No se usa ningún material de películas ni la imagen de ningún actor.

Los cuerpos parten de la malla base de MakeHuman, publicada como dominio público (CC0 1.0), y están modificados: proporciones, rasgos, barbas y peinados son propios. El detalle está en `tools/base/CC0-LICENCIA.md`.

Las manos de Odiseo y las caras parten de [MHR](https://github.com/facebookresearch/MHR), de Meta (licencia Apache 2.0, copia en `vendor/MHR.LICENSE.txt`), y están modificadas; el proceso está en `tools/piel/LEEME.md`. Ninguna cara representa a una persona real.

Movimiento: parte de los clips viene de [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-app) (CC0 1.0) y parte de la base de captura de movimiento de Carnegie Mellon, de uso libre. *The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.*

Voces: son sintéticas, generadas con el modelo [Supertonic 3](https://github.com/supertone-inc/supertonic) (código con licencia MIT, modelo con licencia OpenRAIL-M). No imitan a ninguna persona.

De terceros: [three.js](https://threejs.org) (licencia MIT, en `vendor/`) y las tipografías GFS Didot y GFS Neohellenic (licencia OFL, en `fuentes/`).
