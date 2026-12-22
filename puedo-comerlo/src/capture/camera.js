// Cámara trasera con getUserMedia. Nada se graba: capture() devuelve un único fotograma en memoria, recortado
// a lo que se ve en el marco de la pantalla.
// Errores con .code: 'no-camera' (no hay cámara o no hay mediaDevices), 'denied' (permiso denegado o
// contexto no seguro), 'error' (cualquier otra cosa).

import { canvasToBlob } from './image.js';

const MESSAGES = {
  'no-camera': 'No encuentro una cámara en este dispositivo.',
  denied: 'No hay permiso para usar la cámara.',
  error: 'No se ha podido abrir la cámara.',
};

export function cameraError(code, cause) {
  const err = new Error(MESSAGES[code] ?? MESSAGES.error);
  err.code = MESSAGES[code] ? code : 'error';
  if (cause) err.cause = cause;
  return err;
}

// Traduce un DOMException de getUserMedia a nuestro código.
export function mapCameraError(err) {
  switch (err?.name) {
    case 'NotFoundError':
    case 'DevicesNotFoundError':
    case 'OverconstrainedError':
    case 'ConstraintNotSatisfiedError':
      return 'no-camera';
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return 'denied';
    default:
      return 'error';
  }
}

export function cameraAvailable() {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  );
}

function waitForMetadata(videoEl, timeoutMs = 10000) {
  if (videoEl.readyState >= 1 && videoEl.videoWidth) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('timeout'));
    }, timeoutMs);
    const onReady = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('video'));
    };
    function cleanup() {
      clearTimeout(timer);
      videoEl.removeEventListener('loadedmetadata', onReady);
      videoEl.removeEventListener('error', onError);
    }
    videoEl.addEventListener('loadedmetadata', onReady);
    videoEl.addEventListener('error', onError);
  });
}

async function requestStream(width, height) {
  const video = { facingMode: { ideal: 'environment' }, width };
  if (height) video.height = height;
  const constraints = { video, audio: false };
  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (err) {
    // Algún navegador rechaza las restricciones aunque sean «ideal»: un intento con lo mínimo.
    if (err?.name === 'OverconstrainedError' || err?.name === 'ConstraintNotSatisfiedError') {
      try {
        return await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } catch (err2) {
        throw cameraError(mapCameraError(err2), err2);
      }
    }
    throw cameraError(mapCameraError(err), err);
  }
}

const safe = (fn) => {
  try {
    return fn();
  } catch {
    return null;
  }
};

// Lo que la cámara deja ajustar desde el navegador (cada móvil y navegador distinto): zoom de verdad, linterna y
// enfoque en un punto. Lo que no se pueda, no se ofrece: el zoom se hace entonces recortando la imagen (visor.js).
export function cameraControls(track) {
  const caps = (track && safe(() => track.getCapabilities?.())) || {};
  const focusModes = Array.isArray(caps.focusMode) ? caps.focusMode : [];
  const z = caps.zoom;
  const zoom = z && Number.isFinite(z.max) && Number.isFinite(z.min) && z.max > z.min ? { min: z.min, max: z.max, step: z.step || 0.1 } : null;
  const apply = async (c) => {
    try {
      await track.applyConstraints({ advanced: [c] });
      return true;
    } catch {
      return false;
    }
  };
  const canFocus = focusModes.includes('single-shot') || 'pointsOfInterest' in caps;
  let refocusTimer = null;
  return {
    zoom,
    async setZoom(value) {
      if (!zoom) return false;
      const v = Math.min(zoom.max, Math.max(zoom.min, value));
      return apply({ zoom: v });
    },
    torch: caps.torch === true || (Array.isArray(caps.torch) && caps.torch.includes(true)),
    async setTorch(on) {
      return apply({ torch: !!on });
    },
    canFocus,
    // Enfoca en un punto (x, y de 0 a 1 sobre la imagen de la cámara) y vuelve después al enfoque continuo.
    async focusAt(x, y) {
      if (!canFocus) return false;
      clearTimeout(refocusTimer);
      const c = {};
      if ('pointsOfInterest' in caps) c.pointsOfInterest = [{ x, y }];
      if (focusModes.includes('single-shot')) c.focusMode = 'single-shot';
      const ok = await apply(c);
      if (focusModes.includes('continuous')) refocusTimer = setTimeout(() => apply({ focusMode: 'continuous' }), 2500);
      return ok;
    },
    // Un toque de enfoque sin punto: algunos móviles se quedan desenfocados y así lo recuperan.
    async nudgeFocus() {
      if (!focusModes.includes('single-shot')) return false;
      const ok = await apply({ focusMode: 'single-shot' });
      if (focusModes.includes('continuous')) setTimeout(() => apply({ focusMode: 'continuous' }), 1200);
      return ok;
    },
    release() {
      clearTimeout(refocusTimer);
    },
  };
}

// Ajustes de partida: enfoque, exposición y balance de blancos automáticos y continuos donde se pueda elegir.
async function tune(track) {
  const caps = safe(() => track.getCapabilities?.()) || {};
  const want = {};
  if (Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) want.focusMode = 'continuous';
  if (Array.isArray(caps.exposureMode) && caps.exposureMode.includes('continuous')) want.exposureMode = 'continuous';
  if (Array.isArray(caps.whiteBalanceMode) && caps.whiteBalanceMode.includes('continuous')) want.whiteBalanceMode = 'continuous';
  if (!Object.keys(want).length) return;
  try {
    await track.applyConstraints({ advanced: [want] });
  } catch {
    /* si no se deja, se queda como estaba */
  }
}

// El trozo de la imagen de la cámara que se ve en pantalla: el <video> la recorta para llenar el marco
// (object-fit: cover) y el zoom sin hardware la amplía desde el centro. En píxeles de la imagen.
export function visibleRect(videoEl, digitalZoom = 1) {
  const vw = videoEl.videoWidth;
  const vh = videoEl.videoHeight;
  const cw = videoEl.clientWidth || vw;
  const ch = videoEl.clientHeight || vh;
  const s = Math.max(cw / vw, ch / vh);
  const z = Math.max(1, Number(digitalZoom) || 1);
  const w = Math.min(vw, cw / s) / z;
  const h = Math.min(vh, ch / s) / z;
  return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
}

// Abre la cámara trasera en <video> y devuelve { stream, track, controls, stop }. Lo usan openCamera y el escáner.
export async function openVideo(videoEl, { width = { ideal: 1920 }, height = null } = {}) {
  if (!cameraAvailable()) throw cameraError('no-camera');
  if (!videoEl) throw cameraError('error');
  const stream = await requestStream(width, height);
  const track = stream.getVideoTracks()[0] || null;
  if (track) await tune(track);
  const controls = cameraControls(track);

  // iOS Safari: sin playsinline abre el vídeo a pantalla completa; sin muted no reproduce solo.
  videoEl.setAttribute('playsinline', '');
  videoEl.setAttribute('webkit-playsinline', '');
  videoEl.setAttribute('muted', '');
  videoEl.muted = true;
  videoEl.autoplay = true;
  videoEl.srcObject = stream;

  let stopped = false;
  let watchdog = null;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearInterval(watchdog);
    controls.release();
    for (const t of stream.getTracks()) t.stop();
    if (videoEl.srcObject === stream) {
      try {
        videoEl.pause();
      } catch {
        /* nada */
      }
      videoEl.srcObject = null;
    }
  };

  try {
    await waitForMetadata(videoEl);
    await videoEl.play();
  } catch (err) {
    stop();
    throw cameraError(err?.name === 'NotAllowedError' ? 'denied' : 'error', err);
  }

  // Red de seguridad: si la interfaz quita el <video> del documento sin llamar a stop(), se apaga la cámara.
  let wasConnected = videoEl.isConnected;
  watchdog = setInterval(() => {
    if (videoEl.isConnected) wasConnected = true;
    else if (wasConnected) stop();
    if (stream.getVideoTracks().every((t) => t.readyState === 'ended')) stop();
  }, 1000);

  return { stream, track, controls, stop, isStopped: () => stopped };
}

export async function openCamera(videoEl) {
  // Lo más nítido que dé la cámara: la foto se recorta después a lo que se ve en el marco.
  const video = await openVideo(videoEl, { width: { ideal: 2560 }, height: { ideal: 1440 } });
  return {
    stop: video.stop,
    controls: video.controls,
    // `digitalZoom`: el zoom que el visor hace recortando. La foto es exactamente lo que se ve en el marco.
    async capture({ digitalZoom = 1 } = {}) {
      if (video.isStopped()) throw cameraError('error');
      if (!videoEl.videoWidth || !videoEl.videoHeight) throw cameraError('error');
      const r = visibleRect(videoEl, digitalZoom);
      const width = Math.max(1, Math.round(r.w));
      const height = Math.max(1, Math.round(r.h));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) throw cameraError('error');
      ctx.drawImage(videoEl, r.x, r.y, r.w, r.h, 0, 0, width, height);
      try {
        // Calidad alta aquí: compressImage la reduce después a 1280 px y 0.7.
        return await canvasToBlob(canvas, 'image/jpeg', 0.92);
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    },
  };
}
