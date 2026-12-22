# Librerías incluidas en la app

Se sirven desde nuestro propio dominio, no desde un CDN, para que la app funcione **sin cobertura**:
el service worker (`sw.js`) las guarda en el móvil. Versiones exactas; si se cambian, cambia el nombre de la
carpeta (la caché es larga).

| Carpeta | Qué es | Origen | Licencia |
|---|---|---|---|
| `zxing-wasm-3.1.8/` | Lector de códigos de barras y QR principal donde no hay `BarcodeDetector` (iPhone): zxing-cpp en WebAssembly | `zxing-wasm@3.1.8` (`dist/es/reader/index.js` → `reader.js`, con su `import "../share.js"` cambiado a `"./share.js"`; `dist/es/share.js`; `dist/reader/zxing_reader.wasm`). Paquete comprobado con el shasum del registro de npm | MIT |
| `zxing-0.21.3/` | Lector de respaldo si el WebAssembly no carga | `@zxing/library@0.21.3`, empaquetado en un solo módulo con esbuild | ver `LICENSE.txt` |
| `tesseract-6.0.1/` | Lector de texto de fotos en el propio móvil (respaldo sin internet) | `tesseract.js@6.0.1/dist` | Apache-2.0 |
| `tesseract-core-6.0.0/` | Motor de Tesseract (WebAssembly), con y sin SIMD | `tesseract.js-core@6.0.0` | Apache-2.0 |
| `tesseract-spa-1.0.0/` | Modelo de español | `@tesseract.js-data/spa@1.0.0` (4.0.0_best_int) | Apache-2.0 |

Para regenerar ZXing: `echo "export * from '@zxing/library';" > e.js && npx esbuild e.js --bundle --format=esm --minify --legal-comments=none --outfile=zxing.min.js`.
