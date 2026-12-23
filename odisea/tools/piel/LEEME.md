# Manos, caras y textura de la piel

Las manos y las caras de alta resolución se obtienen a partir de [MHR (Momentum Human Rig)](https://github.com/facebookresearch/MHR),
de Meta, con licencia Apache 2.0 (copia en `vendor/MHR.LICENSE.txt`). Aquí se han modificado: medidas, rasgos, venas, nudillos,
uñas, pelo, barba y poses son de este juego, y ninguna cara representa a una persona real.

1. Descarga el modelo y extrae sus tablas a `$TALLER/mhr/l0.npz` (puntos, triángulos, huesos y pesos). Crea `$TALLER/taller/`.
2. `TALLER=… bash todo_mano.sh h` esculpe y hornea la mano; sin `h`, solo rehace el brazo.
3. `TALLER=… bash todo_cara.sh h cabeza_a` hornea las caras y rehace las piezas que se le digan.

El resultado queda en `src/datos/piel.js` (texturas) y `src/datos/personajes.js` (mallas).
