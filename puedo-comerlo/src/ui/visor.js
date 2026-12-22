// Visor de cámara compartido (código de barras y fotos): marco con la imagen, botones de zoom (1×, 2×, 3×),
// pellizco para ampliar, linterna si el móvil la deja usar desde el navegador y enfoque al tocar.
// Si la cámara tiene zoom de verdad se usa ese; si no, se amplía recortando el centro de la imagen, y el escáner y
// la foto leen exactamente ese trozo (getZoom → camera.visibleRect).

import { h } from './dom.js';

const PASOS = [1, 2, 3];
const MAX_ZOOM = 4;

export function visor({ kind = 'foto', label = 'Vista de la cámara' } = {}) {
  const video = h('video', { playsinline: true, muted: true, autoplay: true, 'aria-label': label });
  video.muted = true;
  const ring = h('span', { class: 'visor-foco', 'aria-hidden': 'true' });
  const guide = kind === 'codigo' ? h('div', { class: 'scan-guide', 'aria-hidden': 'true' }) : null;
  const zoomBtns = PASOS.map((n) =>
    h('button', { type: 'button', class: 'visor-btn', 'data-zoom': String(n), 'aria-pressed': 'false', 'aria-label': `Zoom ${n} aumentos` }, `${n}×`),
  );
  const luz = h('button', { type: 'button', class: 'visor-btn visor-luz', 'aria-pressed': 'false', hidden: true }, 'Luz');
  const bar = h('div', { class: 'visor-bar', hidden: true }, h('div', { class: 'visor-zoom', role: 'group', 'aria-label': 'Zoom' }, zoomBtns), luz);
  const frame = h('div', { class: `camera-frame visor visor--${kind}` }, video, guide, ring, bar);

  let controls = null;
  let total = 1; // zoom total pedido
  let digital = 1; // parte que se hace recortando
  let hwBusy = false;
  let hwWant = null;
  let hwFailed = false;
  let torchOn = false;

  // Al zoom de la cámara se le manda solo el último valor pedido (el pellizco pide muchos seguidos).
  async function pushHardware() {
    if (hwBusy) return;
    hwBusy = true;
    while (hwWant != null) {
      const v = hwWant;
      hwWant = null;
      const ok = await controls.setZoom(v);
      if (!ok) {
        hwFailed = true; // no se deja: a partir de ahora, todo recortando
        setZoom(total);
        break;
      }
    }
    hwBusy = false;
  }

  function paintButtons() {
    for (const b of zoomBtns) b.setAttribute('aria-pressed', String(Math.abs(Number(b.dataset.zoom) - total) < 0.25));
  }

  function setZoom(z) {
    total = Math.min(MAX_ZOOM, Math.max(1, z));
    const hw = hwFailed ? null : controls?.zoom;
    if (hw) {
      const want = Math.min(hw.max, Math.max(Math.max(1, hw.min), total));
      digital = total / want;
      hwWant = want;
      pushHardware();
    } else {
      digital = total;
    }
    paintZoom();
    paintButtons();
  }

  function paintZoom() {
    video.style.transform = digital > 1.001 ? `scale(${digital})` : '';
  }

  for (const b of zoomBtns) b.addEventListener('click', (e) => {
    e.stopPropagation();
    setZoom(Number(b.dataset.zoom));
  });
  luz.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (!controls?.torch) return;
    torchOn = !torchOn;
    const ok = await controls.setTorch(torchOn);
    if (!ok) torchOn = false;
    luz.setAttribute('aria-pressed', String(torchOn));
  });

  // Pellizco con dos dedos para ampliar o reducir.
  const pointers = new Map();
  let pinch = null;
  frame.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.visor-bar')) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: total };
    }
  });
  frame.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      setZoom((pinch.z * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.d);
    }
  });
  const up = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
  };
  frame.addEventListener('pointerup', up);
  frame.addEventListener('pointercancel', up);

  // Tocar para enfocar en ese punto (si el móvil lo deja hacer desde el navegador).
  frame.addEventListener('click', (e) => {
    if (e.target.closest('.visor-bar') || !controls?.canFocus || !video.videoWidth) return;
    const rect = frame.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / rect.width;
    const cy = (e.clientY - rect.top) / rect.height;
    // Del punto del marco al punto de la imagen de la cámara (recorte del marco y zoom recortando).
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const s = Math.max(rect.width / vw, rect.height / vh);
    const w = rect.width / s / digital;
    const hgt = rect.height / s / digital;
    const x = ((vw - w) / 2 + w * cx) / vw;
    const y = ((vh - hgt) / 2 + hgt * cy) / vh;
    controls.focusAt(Math.min(1, Math.max(0, x)), Math.min(1, Math.max(0, y)));
    ring.style.left = `${cx * 100}%`;
    ring.style.top = `${cy * 100}%`;
    ring.classList.remove('is-on');
    void ring.offsetWidth;
    ring.classList.add('is-on');
  });

  return {
    el: frame,
    video,
    // Cuando la cámara ya está abierta: qué deja ajustar. El código empieza con 2× (se apunta desde un palmo,
    // donde los móviles enfocan bien, y el código se ve grande); la foto, con 1×.
    attach(cameraControls) {
      controls = cameraControls || null;
      bar.hidden = false;
      luz.hidden = !controls?.torch;
      setZoom(kind === 'codigo' ? 2 : 1);
    },
    getZoom: () => digital,
    setZoom,
  };
}

// <input type="file"> oculto que abre la cámara del propio móvil (con su enfoque, zoom y flash).
export function nativeCameraInput(onFile) {
  const input = h('input', {
    type: 'file',
    accept: 'image/*',
    capture: 'environment',
    class: 'visually-hidden',
    tabindex: '-1',
    'aria-hidden': 'true',
    dataset: { role: 'camara-movil' },
  });
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    input.value = '';
    if (file) onFile(file);
  });
  return input;
}
