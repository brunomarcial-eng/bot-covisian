// Configuración pública de la app. Nada de aquí es secreto.
//
// Catálogo compartido de productos (Supabase): solo lectura con la clave publicable. La tabla solo tiene datos
// de productos (código, nombre, ingredientes); escribir exige la clave del servidor (APORTE_TOKEN).
export const SUPABASE_URL = 'https://ddnutpbjwlsmnpqjxpat.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_lFe3gk4T4bLCRfAuh4FswA_5roFW6FS';

// Instantánea del catálogo que el móvil se descarga una vez (carpeta servida por nuestra web, la escribe
// scripts/catalogo/instantanea.mjs). Al cambiarla, los móviles se descargan la nueva.
export const CATALOGO_INSTANTANEA = 'catalogo/es-20261208';

// Recuento anónimo de visitas (Vercel Web Analytics): sin cookies ni nada guardado en el móvil. Solo en estas
// direcciones (la web publicada), nunca en local ni en las pruebas. Al tener dominio propio, se añade aquí.
export const ANALITICA_HOSTS = Object.freeze(['puedo-comerlo.vercel.app']);
