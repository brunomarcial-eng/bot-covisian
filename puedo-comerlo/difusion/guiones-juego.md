# Guiones del formato JUEGO: «¿Crees que una embarazada puede comer…?»

Fecha: 13-12-2026. Colores, cuenta y etiquetas base: ver `redes.md`.

**Cómo funciona (v2, con voz y dibujos).** Una historia contada por una voz de mujer, con subtítulos palabra a palabra:
1. Restaurante: una embarazada (dibujo) mira la carta. «Cena en un japonés. Y en la carta…»
2. La carta, con el plato rodeado a mano. «¿Crees que una embarazada puede comer…?»
3. Reloj de arena, 5 s, tic-tac y comentarios que van saliendo. «Tienes cinco segundos. Responde en los comentarios.»
4. Sello con la respuesta y su color, con golpe y temblor. «Mejor no.»
5. Lupa sobre el alimento con los microbios moviéndose. La frase de la app y la recomendación de la fuente.
6. «En su lugar»: el plato tachado se va y entran las alternativas.
7. Ella se lo pregunta al camarero (bocadillo con la pregunta de la app).
8. Cierre: «¿No estás de acuerdo? Déjalo en comentarios», fuente y la app en una línea.

**De dónde sale el texto.** Nivel, frase, porqué, alternativa, pregunta y fuente están **copiados de `src/engine/foods.js`**. El script los lee de ahí y se para si el alimento o la palabra no están. La escena del restaurante es ambientación: no dice nada del alimento.

**Personas.** Bruno pidió que salga una mujer en un restaurante: son **dibujos** en el estilo de la app, nunca fotos ni personas reales.

**Voz.** Voz femenina sintética «Dora» (Kokoro, licencia Apache 2.0), generada en el ordenador con `scripts/videos-voz.py`. Efectos y música de fondo generados por el script: nada con derechos.

**Cómo se hace el vídeo.** `node scripts/videos-juego.cjs` (o `… tataki` para uno solo). Sale el MP4 listo para subir y su portada en `difusion/videos/`.

**Común a todos**
- ~35 s, vertical 1080×1920. Libres los 250 px de arriba y los 350 de abajo.
- En pantalla todo el rato: «Orientativa. No sustituye el consejo de tu matrona, ginecólogo o médico.»
- Etiquetas base: `#embarazo #embarazada #primerembarazo #alimentacionembarazo #matrona #mamaprimeriza`.

---

## J1. Tataki de atún · Mejor no

- **Alimento en foods.js:** `pescado-crudo` («Pescado crudo»; «tataki de atún» es uno de sus nombres).
- **Plato ilustrado:** `pescado`. **Color:** vino `#7a332c`.
- **Vídeo:** `difusion/videos/01-tataki-de-atun.mp4` · **Portada:** `01-tataki-de-atun-portada.jpg`
- **Título (YouTube):** ¿Crees que una embarazada puede comer tataki de atún? #shorts #embarazo

| Segundos | En pantalla | Sonido |
|---|---|---|
| 0–3,2 | Crema. «¿Crees que una embarazada puede comer **tataki de atún**?» y el plato de pescado | «pop» suave |
| 3,2–8,2 | Cuenta atrás 5-4-3-2-1 en un reloj que se vacía. «Responde en los comentarios» | tic-tac |
| 8,2–9,4 | La pantalla se tiñe de vino desde el centro: **Mejor no** | campanilla |
| 9,4–12,8 | «Crudo, mejor no: puede llevar listeria y anisakis.» y debajo «AESAN recomienda en el embarazo tomar el pescado bien cocinado.» | «pop» |
| 12,8–16,6 | Tarjeta **En su lugar:** «Pescado hecho a la plancha, o sushi vegetal o con todo cocinado.» Debajo, **Pregunta al pedir:** «¿El pescado va crudo, marinado o hecho del todo?» | «pop» |
| 16,6–20,6 | Salvia claro. «¿No estás de acuerdo?» · «Déjalo en comentarios» · «Fuente: AESAN» · «Respuesta de ¿Puedo comerlo?, app gratis · enlace en la bio» | «pop» |

- **Porqué completo (foods.js, `detail`):** «El sushi, el sashimi, el ceviche, el tataki o el poke llevan pescado sin cocinar. AESAN recomienda en el embarazo tomar el pescado bien cocinado. Congelarlo antes reduce el riesgo de anisakis, pero no el de listeria.»
- **Texto de la publicación:**
  ```
  ¿Crees que una embarazada puede comer tataki de atún? Di tu respuesta antes de ver el final 👀

  → Mejor no. Crudo, mejor no: puede llevar listeria y anisakis.
  El sushi, el sashimi, el ceviche, el tataki o el poke llevan pescado sin cocinar. AESAN recomienda en el embarazo tomar el pescado bien cocinado. Congelarlo antes reduce el riesgo de anisakis, pero no el de listeria.

  En su lugar: pescado hecho a la plancha, o sushi vegetal o con todo cocinado.
  Al pedir: «¿El pescado va crudo, marinado o hecho del todo?»

  Fuente: AESAN.
  Orientativa. No sustituye el consejo de tu matrona, ginecólogo o médico. Si tienes una duda de tu caso, pregúntale a tu matrona.

  ¿No estás de acuerdo? Déjalo en comentarios 👇
  Respuestas de ¿Puedo comerlo?, app gratis: enlace en la bio.
  ```
- **Etiquetas:** base + `#tataki #sushi #listeria`
