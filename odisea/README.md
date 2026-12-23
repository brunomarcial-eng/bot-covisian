# Odisea: La caída de Troya

Videojuego en primera persona sobre la *Odisea*. Eres Odiseo. En el primer canto entras en Troya dentro del caballo de madera y abres sus puertas; en el segundo tomas la ciudad al frente de tus hombres. Funciona en el navegador, con teclado y ratón, mando o pantalla táctil.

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

### Mandar a tus hombres

Todo se hace con el botón del silbido. Al pulsarlo se queda encendido en naranja; mientras lo esté, toca la pantalla (o apunta y haz clic) en un enemigo, un tejado, una puerta o un sitio, y tus hombres van. Si lo pulsas otra vez, vuelven a tu lado. Los escudos los levantan solos. Aguantan sin ti, pero no ganan sin ti.

Se guarda el avance al empezar cada parte. En Opciones hay dos dificultades (Relato y Guerra), sensibilidad, eje vertical, volumen y calidad gráfica.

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
| Beber vino | R | LB |
| Silbar: atrae a un guardia (canto primero) o da órdenes (canto segundo) | G | Cruceta abajo |
| Pausa | Esc | Start |

En el móvil hay una palanca a la izquierda, se mira arrastrando a la derecha y los botones aparecen en pantalla.

## Cómo está hecho

- `src/nucleo`: matemáticas, entrada y sonido. Todo el audio se sintetiza en el navegador.
- `src/graficos`: texturas procedurales, materiales, cielo, fuego, haces de luz y posproceso.
- `src/mundo`: Troya, el caballo, la playa, las colisiones y la luz de las antorchas calculada al cargar.
- `src/personajes`: esqueleto de 69 huesos, vestuario, armas, animación con inercia y pies clavados al suelo, y caídas con física.
- `src/juego`: jugador, guardia, flechas, navegación, interfaz, cinemáticas y guion.
- `src/datos/personajes.js`: modelos ya esculpidos. Se generan con `tools/esculpir.mjs` a partir de una base anatómica libre (`tools/base`).
- `src/juego/guerra.js`, `tropa.js`, `ordenes.js` y `comandante.js`: el canto segundo, los hombres de Odiseo, las órdenes y el duelo final.
- `tools/prueba.mjs`: juega partidas completas sola, usando solo los controles. `node tools/prueba.mjs guerra 4 7` empieza en el canto segundo con la semilla 7; las zonas son las fases 4 a 8.

## Derechos

El argumento viene de la tradición homérica, de dominio público. Homero cuenta el caballo y nombra la casa de Deífobo (*Odisea*, VIII); la barricada, las zonas y los combates concretos son invención del juego. Los personajes, sus caras, el vestuario, la arquitectura, los diálogos, la música y el diseño del caballo son originales. No se usa ningún material de películas ni la imagen de ningún actor.

Los cuerpos parten de la malla base de MakeHuman, publicada como dominio público (CC0 1.0), y están modificados: proporciones, rasgos, barbas y peinados son propios. El detalle está en `tools/base/CC0-LICENCIA.md`.

De terceros: [three.js](https://threejs.org) (licencia MIT, en `vendor/`) y las tipografías GFS Didot y GFS Neohellenic (licencia OFL, en `fuentes/`).
