// Escáner de códigos de barras (EAN-13, EAN-8, UPC-A, UPC-E) con la cámara trasera.
// Lector: BarcodeDetector si el navegador lo trae (Chrome Android) y, si no (Safari iOS), zxing-cpp en
// WebAssembly (vendor/zxing-wasm), que lee códigos pequeños, algo borrosos o torcidos mucho mejor que el ZXing de
// JavaScript; este queda solo de respaldo. Todo se sirve desde la propia app para que funcione sin cobertura.
// Se lee el trozo de imagen que se ve en el marco (con el zoom aplicado), a la resolución de la cámara.
// También lee los QR de producto «GS1 Digital Link», que llevan dentro el mismo número que el código de barras.
// Llama a onCode(code) una sola vez y apaga la cámara.
// Errores al arrancar con .code: 'no-camera' | 'denied' | 'error' (cámara) o 'no-scanner' (no hay lector).
import { openVideo, visibleRect } from './camera.js';

export const ZXING_URL = new URL('../../vendor/zxing-0.21.3/zxing.min.js', import.meta.url).href;
export const ZXING_WASM_URL = new URL('../../vendor/zxing-wasm-3.1.8/reader.js', import.meta.url).href;
export const ZXING_WASM_BIN = new URL('../../vendor/zxing-wasm-3.1.8/zxing_reader.wasm', import.meta.url).href;
const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code'];
const WASM_FORMATS = ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'QRCode'];
const SCAN_PAUSE_MS = 60; // descanso entre intentos (cada intento tarda lo suyo)
const MAX_SIDE = 1600; // el trozo que se lee, como mucho de este ancho (más píxeles por barra = lee de más lejos)
const MIN_SIDE = 720; // y si es más pequeño (mucho zoom), se amplía hasta aquí

export function isValidCode(s) {
  return typeof s === 'string' && /^\d{8,14}$/.test(s);
}

// Deja solo los dígitos de lo que se teclea («8 410000 00001 7» → «8410000000017»).
export function cleanCode(s) {
  return String(s ?? '').replace(/[\s.-]/g, '');
}

// Código de producto a partir de lo leído: un código de barras, o un QR GS1 (Digital Link
// «https://…/01/08410000000017/…» o cadena de elementos «(01)08410000000017» / «0108410000000017…»).
// Un GTIN-14 que empieza por 0 es el EAN-13 de siempre. Lo que no es un producto → ''.
export function codeFromScan(raw) {
  const s = String(raw ?? '').trim();
  const plain = cleanCode(s);
  if (isValidCode(plain)) return plain;
  const m =
    s.match(/^https?:\/\/[^\s?#]*?\/01\/(\d{14})(?:[/?#]|$)/i) ||
    s.match(/^\(01\)(\d{14})/) ||
    s.match(/^\x1d?01(\d{14})/);
  if (!m) return '';
  const gtin = m[1];
  return gtin.startsWith('0') ? gtin.slice(1) : gtin;
}

function scannerError(code, cause) {
  const err = new Error(code === 'no-scanner' ? 'No puedo leer códigos en este navegador.' : 'No se ha podido escanear.');
  err.code = code;
  if (cause) err.cause = cause;
  return err;
}

// Pinta en un lienzo el trozo de imagen que se quiere leer, a buen tamaño: ni enorme (lento) ni diminuto.
function cropTo(canvas, ctx, source, r) {
  const scale = Math.min(MAX_SIDE / r.w, Math.max(1, MIN_SIDE / r.w), 2);
  const w = Math.max(1, Math.round(r.w * scale));
  const h = Math.max(1, Math.round(r.h * scale));
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, r.x, r.y, r.w, r.h, 0, 0, w, h);
}

// Más nitidez para códigos algo desenfocados: pasa la imagen a grises y refuerza los bordes en horizontal (las
// barras son verticales; tryRotate cubre el código girado). Con esto se leen el doble de códigos borrosos.
export function sharpen(canvas, amount = 1.5, radius = 2) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const W = canvas.width;
  const H = canvas.height;
  if (!ctx || !W || !H) return canvas;
  const im = ctx.getImageData(0, 0, W, H);
  const d = im.data;
  const lum = new Float32Array(W * H);
  for (let i = 0, j = 0; i < d.length; i += 4, j++) lum[j] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  const span = 2 * radius + 1;
  for (let y = 0; y < H; y++) {
    const row = y * W;
    let acc = 0;
    for (let x = -radius; x <= radius; x++) acc += lum[row + Math.min(W - 1, Math.max(0, x))];
    for (let x = 0; x < W; x++) {
      const v = lum[row + x];
      const out = v + amount * (v - acc / span);
      const k = (row + x) * 4;
      d[k] = d[k + 1] = d[k + 2] = out < 0 ? 0 : out > 255 ? 255 : out;
      acc += lum[row + Math.min(W - 1, x + radius + 1)] - lum[row + Math.max(0, x - radius)];
    }
  }
  ctx.putImageData(im, 0, 0);
  return canvas;
}

// Lectores: reciben un lienzo y devuelven el código o null.
async function nativeReader() {
  const BD = globalThis.BarcodeDetector;
  if (typeof BD !== 'function') return null;
  let formats = FORMATS;
  try {
    if (typeof BD.getSupportedFormats === 'function') {
      const supported = await BD.getSupportedFormats();
      formats = FORMATS.filter((f) => supported.includes(f));
    }
  } catch {
    return null;
  }
  if (!formats.length) return null;
  let detector;
  try {
    detector = new BD({ formats });
  } catch {
    return null;
  }
  return async (canvas) => {
    const found = await detector.detect(canvas);
    for (const b of found ?? []) {
      const code = codeFromScan(b?.rawValue);
      if (code) return code;
    }
    return null;
  };
}

let wasmPromise = null;
export function loadZXingWasm() {
  if (!wasmPromise) {
    wasmPromise = (async () => {
      const Z = await import(/* @vite-ignore */ ZXING_WASM_URL);
      await Z.prepareZXingModule({
        overrides: { locateFile: (file, prefix) => (file.endsWith('.wasm') ? ZXING_WASM_BIN : prefix + file) },
        fireImmediately: true,
      });
      return Z;
    })().catch((err) => {
      wasmPromise = null;
      throw err;
    });
  }
  return wasmPromise;
}

async function wasmReader() {
  let Z;
  try {
    Z = await loadZXingWasm();
  } catch {
    return null;
  }
  const options = {
    formats: WASM_FORMATS,
    tryHarder: true,
    tryRotate: true,
    tryInvert: false,
    tryDownscale: true,
    maxNumberOfSymbols: 1,
  };
  return async (canvas) => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const results = await Z.readBarcodes(img, options);
    for (const r of results ?? []) {
      if (!r?.isValid) continue;
      const code = codeFromScan(r.text);
      if (code) return code;
    }
    return null;
  };
}

let zxingPromise = null;

function loadZXing() {
  if (!zxingPromise) {
    zxingPromise = import(/* @vite-ignore */ ZXING_URL).catch((err) => {
      zxingPromise = null;
      throw err;
    });
  }
  return zxingPromise;
}

// Respaldo: el ZXing de JavaScript de siempre, por si el WebAssembly no carga.
async function jsReader() {
  let Z;
  try {
    Z = await loadZXing();
  } catch {
    return null;
  }
  const reader = new Z.MultiFormatReader();
  const hints = new Map();
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [
    Z.BarcodeFormat.EAN_13,
    Z.BarcodeFormat.EAN_8,
    Z.BarcodeFormat.UPC_A,
    Z.BarcodeFormat.UPC_E,
    Z.BarcodeFormat.QR_CODE,
  ]);
  hints.set(Z.DecodeHintType.TRY_HARDER, true);
  reader.setHints(hints);
  return async (canvas) => {
    try {
      const source = new Z.HTMLCanvasElementLuminanceSource(canvas);
      const bitmap = new Z.BinaryBitmap(new Z.HybridBinarizer(source));
      const result = reader.decodeWithState(bitmap);
      return codeFromScan(result?.getText?.()) || null;
    } catch {
      return null; // NotFoundException en casi todos los fotogramas: es lo normal
    } finally {
      reader.reset?.();
    }
  };
}

// El mejor lector disponible: el del navegador y, detrás, zxing-cpp (o el de JavaScript si no carga).
// Devuelve una función que prueba los lectores en orden, o null si no hay ninguno.
export async function bestReader() {
  const readers = [await nativeReader(), (await wasmReader()) ?? (await jsReader())].filter(Boolean);
  if (!readers.length) return null;
  return async (canvas) => {
    for (const read of readers) {
      let code = null;
      try {
        code = await read(canvas);
      } catch {
        code = null;
      }
      if (code) return code;
    }
    return null;
  };
}

// Lee un código en una foto ya hecha (la cámara del móvil o la galería): toda la foto y, si no sale,
// el centro ampliado. Devuelve el código o null.
export async function decodeImage(blob, { maxSide = 2400 } = {}) {
  const read = await bestReader();
  if (!read) throw scannerError('no-scanner');
  let bmp;
  try {
    bmp = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  } catch {
    bmp = await createImageBitmap(blob);
  }
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  try {
    const W = bmp.width;
    const H = bmp.height;
    // Toda la foto y, si no sale, trozos del centro a resolución completa (el código suele estar en medio y
    // ocupar poco de una foto de 12 megapíxeles).
    const tries = [
      { x: 0, y: 0, w: W, h: H },
      { x: W * 0.2, y: H * 0.2, w: W * 0.6, h: H * 0.6 },
      { x: W * 0.05, y: H * 0.3, w: W * 0.9, h: H * 0.4 },
      { x: W * 0.3, y: H * 0.3, w: W * 0.4, h: H * 0.4 },
    ];
    for (const r of tries) {
      const scale = Math.min(1.5, maxSide / Math.max(r.w, r.h));
      canvas.width = Math.max(1, Math.round(r.w * scale));
      canvas.height = Math.max(1, Math.round(r.h * scale));
      for (const amount of [0, 1.5, 2.5]) {
        ctx.drawImage(bmp, r.x, r.y, r.w, r.h, 0, 0, canvas.width, canvas.height);
        if (amount) sharpen(canvas, amount, amount > 2 ? 3 : 2);
        const code = await read(canvas);
        if (code) return code;
      }
    }
    return null;
  } finally {
    bmp.close?.();
    canvas.width = 0;
    canvas.height = 0;
  }
}

// `getZoom()`: el zoom que hace el visor recortando (1 si no hay), para leer justo lo que se ve.
export async function startScanner(videoEl, onCode, { getZoom = () => 1 } = {}) {
  // Más resolución = más píxeles por barra: el código se lee desde más lejos, donde el móvil sí enfoca.
  const video = await openVideo(videoEl, { width: { ideal: 2560 }, height: { ideal: 1440 } }); // lanza con .code si no hay cámara
  let read = null;
  let timer = null;
  let stopped = false;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearTimeout(timer);
    video.stop();
    canvas.width = 0;
    canvas.height = 0;
  };

  try {
    read = await bestReader();
  } catch (err) {
    stop();
    throw err?.code ? err : scannerError('error', err);
  }
  if (!read || !ctx) {
    stop();
    throw scannerError('no-scanner');
  }
  if (stopped) return { stop, controls: video.controls };

  // Se alterna entre la franja central del marco (donde se apunta) y el marco entero, con y sin más nitidez.
  const PLAN = [
    { band: true, sharp: 0 },
    { band: true, sharp: 1.5 },
    { band: false, sharp: 0 },
    { band: true, sharp: 2.5 },
  ];
  let turn = 0;
  let misses = 0;
  const tick = async () => {
    if (stopped) return;
    if (video.isStopped()) {
      stop(); // la cámara se apagó (p. ej. el <video> salió de la página)
      return;
    }
    let code = null;
    if (videoEl.readyState >= 2 && videoEl.videoWidth) {
      const r = visibleRect(videoEl, getZoom());
      const step = PLAN[turn % PLAN.length];
      const area = step.band ? { x: r.x, y: r.y + r.h * 0.2, w: r.w, h: r.h * 0.6 } : r;
      turn += 1;
      try {
        cropTo(canvas, ctx, videoEl, area);
        if (step.sharp) sharpen(canvas, step.sharp, step.sharp > 2 ? 3 : 2);
        code = await read(canvas);
      } catch {
        code = null;
      }
    }
    if (stopped) return;
    if (code) {
      stop();
      try {
        onCode?.(code);
      } catch {
        /* nada */
      }
      return;
    }
    // Cada ~3 s sin leer, un toque de enfoque: hay móviles que se quedan desenfocados de cerca.
    misses += 1;
    if (misses % 30 === 0) video.controls.nudgeFocus().catch(() => {});
    timer = setTimeout(tick, SCAN_PAUSE_MS);
  };
  tick();

  return { stop, controls: video.controls };
}
