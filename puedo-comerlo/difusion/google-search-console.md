# Dar de alta la web en Google (Search Console), paso a paso

> **Hecho el 12-12-2026.** Se verificó con el método «Archivo HTML» (`google337d7ed5568bd7b7.html`, en la raíz de la web; **no borrarlo**) y se envió `sitemap.xml`, que Google dio por «Correcto». Queda pendiente el paso 6: mirar «Rendimiento» a las 4–6 semanas.

Para hacerlo **después de publicar** las páginas. Unos 10 minutos. Mejor desde el ordenador, aunque también se puede desde el móvil.

Search Console es una herramienta gratuita de Google. Le dice a Google que la web existe, le enseña la lista de páginas y te muestra qué buscan las personas que llegan a ellas.

## 1. Entrar
1. Abre **https://search.google.com/search-console** con tu cuenta de Google.
2. Pulsa **«Añadir propiedad»**. Si es la primera vez, sale directamente.

## 2. Elegir el tipo: «Prefijo de la URL»
Saldrán dos cajas. Usa la de la **derecha**, «**Prefijo de la URL**». La de la izquierda, «Dominio», no sirve, porque la dirección `vercel.app` no es tuya.

Escribe exactamente:
```
https://puedo-comerlo.vercel.app/
```
y pulsa **Continuar**.

## 3. Demostrar que la web es tuya
Google te ofrece varias formas. La más sencilla para nosotros es la **«Etiqueta HTML»**:
1. Despliega «**Etiqueta HTML**» y pulsa **Copiar**. Es una línea que empieza por `<meta name="google-site-verification" content="…">`.
2. **Pásamela por el chat.** No es una contraseña: es un código público que Google comprueba en la web.
3. Yo la añado a la página principal (es una sola línea y no cambia nada de lo que se ve), paso las pruebas y te pido permiso para publicar.
4. Cuando esté publicada, vuelve a esa pantalla y pulsa **Verificar**.

*Otra opción sin tocar la web:* si ya usas Google Analytics o Google Tag Manager con la misma cuenta, Google puede verificar por ahí. Ahora mismo **no** los usamos, y por privacidad es mejor seguir así.

## 4. Enviar el mapa de la web (sitemap)
1. En el menú de la izquierda, pulsa **«Sitemaps»**.
2. En «Añadir un sitemap nuevo» escribe:
   ```
   sitemap.xml
   ```
3. Pulsa **Enviar**. En unos minutos o en unas horas debe poner «**Correcto**» y unas **148 páginas descubiertas**.

## 5. Darle un empujón a las páginas importantes (opcional)
1. Arriba, en la barra «**Inspeccionar cualquier URL**», pega por ejemplo:
   `https://puedo-comerlo.vercel.app/embarazo/puedo-comer-jamon-serrano`
2. Cuando cargue, pulsa «**Solicitar indexación**».
3. Hazlo con las 10 o 12 de «Prioridad 1» de `palabras-clave.md`. Google deja unas pocas al día; el resto las encuentra solo con el sitemap.

## 6. Qué esperar
- Las primeras páginas suelen aparecer en Google **entre unos días y unas semanas**. No es inmediato.
- A las **4–6 semanas**, mira **«Rendimiento»** y pásame una captura: con eso decido qué reforzar.
- Si en «**Páginas**» aparece algo en rojo, mándame una captura y lo miro.

## Una nota sobre la dirección
`puedo-comerlo.vercel.app` funciona, pero un **dominio propio** (por ejemplo, `puedocomerlo.es`, unos 10 € al año) da más confianza en Google y en redes. Si algún día lo compras, se cambia en un minuto y se repiten estos pasos con la nueva dirección. **No hace falta ahora.**
