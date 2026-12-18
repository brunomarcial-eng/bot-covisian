# Prompt para el equipo de redes: cómo poner los enlaces

Copia todo lo que hay dentro del bloque y pégalo tal cual a la IA o a la persona que lleva TikTok, Instagram y YouTube.

```
Llevas las redes de «¿Puedo comerlo?». Para saber de qué red llega cada visita, cada red tiene SU enlace. Usa siempre el de la red en la que publicas, sin modificarlo:

- TikTok:    https://puedo-comerlo.vercel.app/?utm_source=tiktok
- Instagram: https://puedo-comerlo.vercel.app/?utm_source=instagram
- YouTube:   https://puedo-comerlo.vercel.app/?utm_source=youtube

Reglas:
1. Pon el enlace de cada red en su bio (TikTok, Instagram) y en la información del canal (YouTube).
2. Si en algún sitio más se puede pulsar un enlace (sticker de enlace en historias de Instagram, descripción de un vídeo largo de YouTube), usa ese mismo enlace de la red. No hagas enlaces distintos por vídeo.
3. En los vídeos y comentarios di «enlace en la bio» en lugar de pegar la dirección.
4. No uses nunca la dirección sin el «?utm_source=...»: esas visitas no se pueden atribuir a ninguna red.
5. Si usas Linktree o un acortador, mete dentro el enlace completo de esa red y comprueba que al pulsarlo la dirección final sigue llevando el «?utm_source=...».
```

## Dónde se ven los datos

Vercel → proyecto **puedo-comerlo** → **Analytics** → apartados **Referrers** (de qué web o red llegan) y **UTM** (la red según el enlace). Si el apartado UTM no sale en tu plan, Referrers da casi lo mismo.

Las visitas se cuentan de forma anónima, sin cookies.
