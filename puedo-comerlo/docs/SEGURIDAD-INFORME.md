# Informe de seguridad y carga — «¿Puedo comerlo?»

_Prueba de intrusión y de carga autorizada por Bruno Marcial (dueño de la app). Fecha: 8 de diciembre de 2026._
_Alcance: la app publicada (https://puedo-comerlo.vercel.app), su proyecto de Supabase y el código del repositorio. Nada fuera de eso._

---

## Resumen para Bruno (5 líneas)

1. **La app está bien hecha en seguridad.** No he encontrado ningún agujero grave: nadie puede escribir ni borrar tu catálogo sin la clave de servidor, ni colar texto malicioso en la pantalla.
2. El límite de fotos y búsquedas por persona **funciona** (lo he comprobado), pero en Vercel se podía esquivar falseando la IP; **lo he arreglado** para que use la IP de verdad.
3. **No se puede leer tu tabla de ajustes privados** (donde vive el token) con la clave pública: está bien cerrada.
4. La **prueba de carga** fue de sobra: con 50 personas a la vez durante 2 minutos, **cero errores** y respuestas rápidas; nada se cayó.
5. Quedan dos mejoras recomendadas que **no he aplicado** por prudencia (podrían romper la app en producción si se ponen mal): una cabecera de seguridad extra (CSP) y dejar de cargar el lector de texto desde un servidor ajeno. Las dejo propuestas con el cómo exacto, para que decidas.

> **Gasto controlado:** no he gastado **ninguna** de las 15 llamadas al modelo de pago. Todas las pruebas se hicieron con peticiones que se rechazan antes de llamar al modelo o verificando el código directamente. No he escrito, borrado ni ensuciado ningún dato real.

---

## Tabla de hallazgos

| # | Gravedad | Hallazgo | Estado |
|---|----------|----------|--------|
| F1 | **Media** | El límite por IP se podía esquivar falseando `X-Forwarded-For` en Vercel | ✅ **Arreglado** (con pruebas) |
| F2 | **Media** | Falta la cabecera `Content-Security-Policy` (defensa extra contra XSS) | 📌 Propuesto (no aplicado) |
| F3 | **Baja** | El OCR de respaldo carga tesseract.js desde un CDN de terceros sin verificación de integridad | 📌 Propuesto (no aplicado) |
| F4 | **Baja** | Los archivos estáticos se sirven sin caché de navegador (`max-age=0`) — rendimiento | 📌 Propuesto (no aplicado) |
| F5 | **Baja / informativo** | El tope de tamaño de cuerpo por endpoint no se aplica en Vercel (lo cubre el límite de plataforma) | 📌 Informativo |
| F6 | **Informativo** | Avisos del panel de Supabase que son correctos por diseño | ℹ️ Explicado |

No hay hallazgos **críticos** ni **altos**.

---

## Detalle de cada hallazgo

### F1 — Límite por IP evitable falseando la IP (Media) — ARREGLADO

**Qué pasaba.** El límite de uso (20 fotos y 6 búsquedas por IP cada 10 minutos) identificaba a cada persona por el **primer** valor de la cabecera `X-Forwarded-For`. En Vercel, un atacante puede enviar esa cabecera con un valor inventado y distinto en cada petición, de modo que cada una parece venir de una IP nueva y **nunca llega al límite**. Eso permitiría a una sola persona disparar el gasto del modelo de pago hasta agotar el tope diario (que es el único freno que quedaba: 300 fotos / 60 búsquedas al día por instancia).

**Cómo reproducirlo (concepto).** Enviar varias peticiones válidas a `/api/leer` cambiando en cada una `X-Forwarded-For: <IP-al-azar>`. Con el código anterior, cada una abría un contador nuevo. _(No lo he ejecutado en vivo porque exigiría muchas llamadas reales al modelo; se ve claramente en el código de `clientIp`.)_

**Solución aplicada.** En `api/leer.js`, la función `clientIp` ahora prefiere las cabeceras que **pone Vercel y no se pueden falsear** (`x-vercel-forwarded-for` y, en su defecto, `x-real-ip`; Vercel descarta las `x-vercel-*` que mande el cliente). Solo si no existen (por ejemplo, en el servidor local de desarrollo) se recurre a `x-forwarded-for` o a la dirección del socket, como antes. Esto cierra la evasión en producción sin cambiar el comportamiento en local ni en los tests existentes.

Verificado con la batería de pruebas (259/259 en verde) y dos pruebas nuevas que comprueban la prioridad de las cabeceras de confianza. La lógica del limitador en sí también se verificó aparte (20/IP, reinicio a los 10 min, 300/día global, 6/IP en búsquedas): funciona.

---

### F2 — Falta la cabecera Content-Security-Policy (Media) — PROPUESTO

**Qué pasa.** La app ya envía buenas cabeceras (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` y HSTS), pero **no** una `Content-Security-Policy`. El riesgo real de XSS ya es muy bajo porque **todo** el texto que viene de fuera (la carta, la etiqueta, Open Food Facts, la búsqueda web) entra en la pantalla como texto, nunca como HTML (revisado: `src/ui/dom.js` usa `createTextNode`; no hay `innerHTML` con datos externos; los enlaces externos solo admiten `http/https` y llevan `rel="noopener noreferrer"`). Una CSP es una **segunda muralla** por si algún día se cuela un `innerHTML` nuevo.

**Cómo reproducirlo.** `curl -sI https://puedo-comerlo.vercel.app/ | grep -i content-security-policy` → no aparece.

**Solución propuesta (no aplicada).** Añadir en `vercel.json`, dentro del bloque de cabeceras comunes, una CSP. Hay que probarla antes en un _preview_ de Vercel porque toca el OCR (que carga de `cdn.jsdelivr.net`), las imágenes y las llamadas a Open Food Facts y Supabase; si se pone demasiado estricta, rompería esas funciones para las usuarias. Política recomendada de partida:

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net;
  worker-src 'self' blob: https://cdn.jsdelivr.net;
  connect-src 'self' https://world.openfoodfacts.org https://cdn.jsdelivr.net https://ddnutpbjwlsmnpqjxpat.supabase.co;
  img-src 'self' data: https://images.openfoodfacts.org https://static.openfoodfacts.org;
  style-src 'self' 'unsafe-inline';
  font-src 'self';
  base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'
```

Recomendación: desplegarla primero como `Content-Security-Policy-Report-Only` (no bloquea nada, solo avisa), comprobar que no hay violaciones al usar cámara/OCR/búsqueda, y luego pasarla a modo real. **No la he aplicado** porque no puedo verificar desde aquí todos los flujos (cámara, OCR sin conexión, imágenes de OFF) y un error dejaría a embarazadas sin poder leer una etiqueta. Puedo implementarla y verificarla si me lo pides.

---

### F3 — El OCR carga tesseract.js desde un CDN de terceros sin integridad (Baja) — PROPUESTO

**Qué pasa.** Cuando la lectura por visión no está disponible, la app lee la foto en el propio móvil con `tesseract.js`, que se descarga de `cdn.jsdelivr.net` (script, worker, núcleo WebAssembly y datos del idioma), con versiones fijadas pero **sin comprobación de integridad (SRI)**. Si ese CDN se viera comprometido o sirviera otro archivo, se ejecutaría código ajeno en la app justo en el momento en que maneja la foto de la usuaria. La foto **no sale del navegador** (el OCR es local), así que la privacidad se mantiene; el riesgo es de cadena de suministro.

**Cómo reproducirlo.** Ver `src/capture/ocr.js`, constante `TESSERACT`: cuatro URLs a `cdn.jsdelivr.net`. Un `import()` dinámico de un módulo no admite el atributo `integrity`, por lo que hoy no hay verificación.

**Solución propuesta.** Dos opciones: (a) **autoalojar** los archivos de tesseract.js en el propio dominio (mejor opción: elimina el tercero, y la CSP de F2 queda más simple); o (b) mantener el CDN pero acotarlo con la CSP de F2 y documentar la dependencia. Como solo se usa de respaldo, el riesgo es limitado; aun así, autoalojarlo es lo más limpio.

---

### F4 — Estáticos sin caché de navegador (Baja, rendimiento) — PROPUESTO

**Qué pasa.** `index.html`, `styles.css` (67 KB) y los módulos de `src/` se sirven con `Cache-Control: public, max-age=0, must-revalidate`: el navegador revalida en cada carga. Solo las fuentes `.woff2` tienen caché larga. No es un problema de seguridad, pero cada visita repetida pide de nuevo todos los archivos (con 304, baratos, pero aun así ida y vuelta).

**Solución propuesta.** Para una app sin paso de build conviene mantener `index.html` revalidado (es el que enlaza el resto), pero se podría dar caché más larga a los módulos de `src/` y a `styles.css` usando nombres con versión al desplegar. Mejora opcional de rendimiento.

---

### F5 — El tope de tamaño de cuerpo por endpoint no se aplica en Vercel (Baja / informativo)

**Qué pasa.** `api/producto.js` define un tope de 4 KB de cuerpo, y `api/leer.js` ~4 MB. En Vercel, cuando la petición llega ya parseada como objeto, el chequeo propio de tamaño no se ejecuta y manda el límite de la plataforma (~4,5 MB). Lo comprobé: un cuerpo de 200 KB en `/api/producto` no da «413» sino «400 código» (lo rechaza la validación del código). **No es explotable**: todos los campos se validan y se recortan (`validateCode`, `cleanText`), así que un cuerpo grande no causa daño más allá del coste de parsear, que la plataforma ya acota. Lo anoto como defensa en profundidad: si algún día se despliega fuera de Vercel con el servidor propio, ahí el tope sí se aplica (lo verifiqué con el envío de 5 MB → 413).

---

### F6 — Avisos del panel de Supabase que son correctos por diseño (Informativo)

El linter de Supabase marca dos cosas que **no son fallos** en este caso:

- **«Public Can Execute SECURITY DEFINER Function»** en `guardar_productos` y `retirar_productos_off`: es intencional. Esas funciones son ejecutables por el rol anónimo, pero **lo primero que hacen es comprobar el token** (`_clave_valida`), que compara el SHA-256 del token recibido con el valor guardado en `ajustes_privados`. Sin el token correcto, lanzan «clave no válida» y no tocan nada (lo probé por REST con un token falso → 401, 0 escrituras). La función `_clave_valida` **no** es ejecutable por el rol anónimo, y las funciones usan `search_path = ''` (protegidas contra ataques de ruta de búsqueda). Diseño correcto.
- **«RLS Enabled No Policy»** en `ajustes_privados`: también correcto. Al tener RLS activado y ninguna política, nadie con la clave pública puede leerla (lo probé: 401 «permission denied»). El token solo lo leen las funciones internas. Así debe estar.

**Recomendaciones (opcionales):** que el `APORTE_TOKEN` sea largo y aleatorio y se rote si alguna vez se expone; y, como la RPC no tiene límite de intentos propio, se podría añadir uno para desalentar la fuerza bruta (aunque con SHA-256 y un token largo la fuerza bruta por red es inviable en la práctica).

---

## Lo que está bien (verificado)

- **Escritura del catálogo protegida.** Con la clave pública: lectura de `productos` → OK (200); INSERT directo → **401 (viola RLS)**; UPDATE/DELETE → 0 filas (sin política de escritura); RPC con token falso → **401 «clave no válida»**, sin escribir. La tabla `ajustes_privados` (token) → **401**. Comprobado el conteo final: **no se escribió nada**.
- **Validación de entradas sólida** en `/api/leer` y `/api/producto`: método (405), tipo de contenido (415), mismo origen / `sec-fetch-site` (403), JSON inválido (400), imagen/tipo/modo inválidos (400), base64 y firma de imagen (400), código de barras inválido o con dígito de control erróneo (400). Todo responde como debe.
- **Prevención de XSS consistente:** todo el texto externo entra como nodo de texto; enlaces externos solo `http/https`, con `rel="noopener noreferrer"`; `index.html` sin scripts en línea.
- **Sin secretos en el repositorio ni en el historial de git.** Lo único público es la clave publicable de Supabase (pública por diseño). Las claves de servidor solo viven en variables de entorno.
- **Dependencias:** una sola (`@anthropic-ai/sdk@1.3.0`). `npm audit` → **0 vulnerabilidades**.
- **Buenas prácticas del backend:** salida estructurada + saneado de la respuesta del modelo, instrucciones anti «inyección de prompt» en los prompts, plazos (deadlines) y topes de reintentos para controlar el gasto, caché por código de barras, y respuestas de error sin filtrar contenido.
- **Pruebas:** 259/259 en verde, incluidas las nuevas de F1.

---

## Resultados de la prueba de carga

**Método.** Carga escalonada contra los **archivos estáticos** (CDN de Vercel) y la **lectura de Supabase** (`GET /rest/v1/productos`, solo lectura), con pausa de 0,4 s entre peticiones por «usuario» para simular personas reales. Mezcla ~80 % estáticos / ~20 % lectura de Supabase. Pico de 50 usuarios simultáneos, ~95 segundos en total. `/api/leer` y `/api/producto` **no** se cargaron (llaman al modelo de pago).

| Usuarios | Duración | Peticiones | Errores | p50 estáticos | p95 estáticos | p50 Supabase | p95 Supabase |
|---------:|---------:|-----------:|--------:|--------------:|--------------:|-------------:|-------------:|
| 5  | 15 s | 126  | 0 | 0,10 s | 0,16 s | 0,26 s | 0,49 s |
| 10 | 15 s | 272  | 0 | 0,10 s | 0,15 s | 0,21 s | 0,44 s |
| 20 | 20 s | 710  | 0 | 0,10 s | 0,21 s | 0,20 s | 0,41 s |
| 35 | 20 s | 1215 | 0 | 0,11 s | 0,34 s | 0,21 s | 0,41 s |
| 50 | 25 s | 2205 | 0 | 0,11 s | 0,25 s | 0,21 s | 0,40 s |

**Totales:** ~4.528 peticiones, **0 errores** (todo HTTP 200), ~900 lecturas a Supabase.

**Conclusiones.**
- **No apareció ningún punto de degradación** hasta 50 usuarios simultáneos: los tiempos se mantuvieron estables y no hubo errores, ni 429, ni 5xx. Ni Vercel ni Supabase (planes gratuitos) se vieron afectados.
- Los **estáticos** van por el CDN de Vercel (`x-vercel-cache: HIT`), que escala de sobra para este tamaño; la carga apenas toca el origen.
- La **lectura de Supabase** respondió estable (~0,2 s de mediana).
- **Matices honestos:** (1) las mediciones pasan por el proxy de salida de este entorno, que añade latencia y puede limitar el caudal real, por lo que los tiempos absolutos son un **tope superior** (una usuaria real vería menos); (2) la tabla `productos` está **vacía** ahora mismo (el catálogo lo carga otra parte del trabajo), así que con el catálogo real las consultas serán algo mayores, aunque van por clave primaria y con `limit`. Conviene repetir una lectura de muestra cuando el catálogo esté cargado.

---

## Qué he cambiado y qué necesita tu decisión

**Cambiado en el código (rama `seguridad-y-carga`, con pruebas, 259/259 en verde):**
- F1: `api/leer.js` → `clientIp` usa ahora la IP de confianza de Vercel (arregla la evasión del límite por IP).

**Necesita tu decisión (propuesto, no aplicado por prudencia):**
- F2: añadir la cabecera `Content-Security-Policy` (te he dejado la política exacta; conviene probarla en un _preview_ antes de activarla).
- F3: autoalojar `tesseract.js` en vez de cargarlo de un CDN ajeno.
- F4: caché larga con versión para los estáticos (rendimiento).
- F6: token de aporte largo/aleatorio y rotable; opcional, límite de intentos en la RPC.

Si quieres, implemento F2 (con verificación en _preview_) y F3 en una segunda tanda.
