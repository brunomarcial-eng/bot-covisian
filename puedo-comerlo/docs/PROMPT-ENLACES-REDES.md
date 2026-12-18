# Prompt para el equipo de redes: cómo poner los enlaces

Copia todo lo que hay dentro del bloque y pégalo tal cual a la IA o a la persona que lleva TikTok, Instagram y YouTube.

```
Llevas las redes de «¿Puedo comerlo?» (https://puedo-comerlo.vercel.app). Medimos de qué red llega cada visita con etiquetas en el enlace (UTM). Un enlace sin etiquetas cuenta como «origen desconocido», así que estas reglas son obligatorias.

1) ENLACES DE LA BIO (pon exactamente estos, uno en cada red):
- TikTok:    https://puedo-comerlo.vercel.app/?utm_source=tiktok&utm_medium=bio
- Instagram: https://puedo-comerlo.vercel.app/?utm_source=instagram&utm_medium=bio
- YouTube:   https://puedo-comerlo.vercel.app/?utm_source=youtube&utm_medium=bio

2) ENLACES DE CADA VÍDEO O PUBLICACIÓN
Formato:
https://puedo-comerlo.vercel.app/embarazo/<pagina>?utm_source=<red>&utm_medium=<sitio>&utm_campaign=<campaña>&utm_content=<video>

- <pagina>: la ficha pública del alimento del vídeo. Lista completa en https://puedo-comerlo.vercel.app/embarazo/ (ejemplos: puedo-comer-sushi, puedo-comer-jamon-serrano, puedo-tomar-cafe). Si el vídeo no va de un alimento concreto, usa la portada: https://puedo-comerlo.vercel.app/?...
- utm_source (la red), solo uno de estos: tiktok | instagram | youtube
- utm_medium (dónde está el enlace), solo uno de estos: bio | video | story | descripcion | comentario
- utm_campaign: serie-puedo-comer (o el nombre de la campaña que te indiquemos)
- utm_content: el vídeo, con tema y número: sushi-01, jamon-02, cafe-03...

Ejemplos listos:
- TikTok, comentario fijado del vídeo 1 (sushi):
  https://puedo-comerlo.vercel.app/embarazo/puedo-comer-sushi?utm_source=tiktok&utm_medium=comentario&utm_campaign=serie-puedo-comer&utm_content=sushi-01
- Instagram, historia con sticker de enlace (jamón):
  https://puedo-comerlo.vercel.app/embarazo/puedo-comer-jamon-serrano?utm_source=instagram&utm_medium=story&utm_campaign=serie-puedo-comer&utm_content=jamon-02
- YouTube, descripción del vídeo (café):
  https://puedo-comerlo.vercel.app/embarazo/puedo-tomar-cafe?utm_source=youtube&utm_medium=descripcion&utm_campaign=serie-puedo-comer&utm_content=cafe-03

3) REGLAS
- Nunca publiques un enlace a la web sin estas etiquetas.
- Todo en minúsculas, sin espacios, sin tildes ni eñes (jamon, no jamón).
- No cambies los nombres de las redes ni de los sitios: siempre tiktok, instagram, youtube. Nunca «TikTok», «ig», «yt» ni «insta».
- No metas nunca datos personales en los enlaces (nombres, correos, usuarios).
- Si usas un acortador o una página de «link in bio» (Linktree o similar), mete dentro el enlace completo con etiquetas y comprueba que al pulsarlo la dirección final sigue llevando el «?utm_source=...».
- Antes de publicar, abre el enlace en el móvil y comprueba que carga la página correcta.
- Cada plataforma decide dónde se puede pulsar un enlace y lo cambia a menudo: revisa sus normas actuales. Por lo general, en Instagram los enlaces solo funcionan en la bio y en el sticker de enlace de las historias; en los Shorts de YouTube la descripción puede no ser pulsable, así que remite al enlace del canal; en TikTok el enlace de la bio puede depender del tipo de cuenta o de los seguidores. Si un sitio no admite enlace, di «enlace en la bio» y no pegues la dirección en el texto.

4) REGISTRO
Lleva una tabla y compártela cada semana:
fecha | red | vídeo o publicación (utm_content) | dónde va el enlace (utm_medium) | enlace exacto
```

## Dónde se ven los datos

Vercel → proyecto **puedo-comerlo** → **Analytics**:

- **Referrers:** webs y redes de origen.
- **UTM:** `utm_source`, `utm_medium`, `utm_campaign` y `utm_content`. Si este panel no sale en tu plan, las columnas de origen (Referrers) y de páginas (Pages) dan casi lo mismo.
- **Pages:** fichas públicas y pantallas de la app.
- **Visitors:** visitantes por día.
- **Countries / Devices:** país y tipo de móvil.

Las visitas se cuentan de forma anónima, sin cookies.
