# Graba las voces de las cinemáticas (narrador y personajes) con síntesis libre y lo empaqueta en src/datos/voces.js
#   node tools/frases.mjs > $VOCES/frases.json
#   python tools/voces.py graba 0 3        (parte 0 de 3; se pueden lanzar a la vez)
#   python tools/voces.py empaqueta
# $VOCES es una carpeta de trabajo con narrador/ (sherpa-onnx-supertonic-3-tts-int8-2026-05-11) y oido/
# (sherpa-onnx-whisper-base), las dos de las descargas de k2-fsa/sherpa-onnx. Hace falta ffmpeg y
# pip install sherpa-onnx numpy scipy soundfile
# Odiseo (od) y Polifemo (pf) ya no salen de aquí: se graban con Qwen3-TTS, pasan por mesa.py y se dejan en $VOCES/elenco con el mismo nombre.
# De cada frase se graban varias tomas, se escuchan con el reconocedor y se guarda la que mejor se entiende.
import sys, os, re, json, base64, subprocess, unicodedata, zlib
import numpy as np, soundfile as sf, sherpa_onnx as so
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly, fftconvolve
from scipy.ndimage import uniform_filter1d
V = os.environ.get('VOCES', 'voces'); M = V + '/narrador/'; P = V + '/oido/base-'; TOMAS = 6; T = V + '/elenco/'
# Reparto: garganta del modelo, tono (1 = tal cual; mueve a la vez tono y timbre) y ritmo. Las gargantas 5, 6 y 9 distinguen
# la z a la española; la 7 y la 8 sesean, así que sus personajes no tienen palabras con z, ce ni ci.
ELENCO = {'na': (9, 1, .93), 'od': (0, .94, .92), 'eu': (8, .97, 1), 'po': (8, 1.08, 1.04), 'ma': (7, .95, .86), 'ef': (6, .92, .92), 'de': (7, 1.05, .95), 'me': (6, 1.06, .95), 'di': (6, 1.13, 1.02), 'el': (5, 1.16, .88), 'ep': (8, .90, .9), 'ne': (8, 1.12, 1.03), 't1': (5, 1.07, 1.04), 't3': (7, 1.12, 1.05), 'pf': (0, .76, .90), 'cc': (5, .74, .92), 'ho': (5, .98, 1.0)}

# Odiseo tiene una garganta que no es de nadie: mezcla de la 6, la 9 y la 5, alejada del centro para que gane gravedad (la eligió el usuario entre tres)
# Polifemo, otra mezcla que tampoco es de nadie, dos palmos más abajo: el tamaño se oye en la garganta
MEZCLAS = {'od': ({6: .35, 9: .45, 5: .2}, .35), 'pf': ({6: .55, 5: .45}, .45)}
def mezcla(q):
    b = open(M + 'voice.bin', 'rb').read(); f = np.frombuffer(b[48:], '<f4').astype(float); n = 10 * 50 * 256; t = f[:n].reshape(10, -1).copy(); d = f[n:].reshape(10, -1).copy(); W, al = MEZCLAS[q]; a = sum(w * t[i] for i, w in W.items()); t0 = t[:5].mean(0); d[0] = sum(w * d[i] for i, w in W.items()); t[0] = a + al * .8 * (a - t0); r = V + '/voz-' + q + '.bin'; open(r, 'wb').write(b[:48] + t.astype('<f4').tobytes() + d.astype('<f4').tobytes()); return r
def motor(q=None):
    c = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=M + 'duration_predictor.int8.onnx', text_encoder=M + 'text_encoder.int8.onnx', vector_estimator=M + 'vector_estimator.int8.onnx', vocoder=M + 'vocoder.int8.onnx', tts_json=M + 'tts.json', unicode_indexer=M + 'unicode_indexer.bin', voice_style=mezcla(q) if q in MEZCLAS else M + 'voice.bin'), num_threads=int(os.environ.get('HILOS', 3)), provider='cpu')); assert c.validate(); return so.OfflineTts(c)
def di(t, txt, q, v=0):
    sid, k, vel = ELENCO[q]; g = so.GenerationConfig(); g.sid = sid; g.speed = (vel + v) / k; g.num_steps = 20; g.extra = {'lang': 'es'}; a = t.generate(txt, g); x = np.array(a.samples, np.float64); n = round(100 * k); return (x if n == 100 else resample_poly(x, 100, n)), a.sample_rate
def oidor():
    r = so.OfflineRecognizer.from_whisper(encoder=P + 'encoder.int8.onnx', decoder=P + 'decoder.int8.onnx', tokens=P + 'tokens.txt', language='es', task='transcribe', num_threads=2)
    def oye(x): s = r.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(4000), resample_poly(x, 160, 441), np.zeros(8000)]).astype(np.float32)); r.decode_stream(s); return s.result.text.strip()
    return oye
limpio = lambda t: re.sub(r'[^a-z ]', '', ''.join(c for c in unicodedata.normalize('NFD', t.lower().replace('10', 'diez')) if unicodedata.category(c) != 'Mn'))
def error(a, b):
    a, b = limpio(a), limpio(b); d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1] / max(1, len(a))
def campana(x, fs, f, db, q=0.9):
    A = 10 ** (db / 40); w = 2 * np.pi * f / fs; al = np.sin(w) / 2 / q; c = np.cos(w); b = np.array([1 + al * A, -2 * c, 1 - al * A]); a = np.array([1 + al / A, -2 * c, 1 - al / A]); return sosfilt(np.concatenate([b / a[0], a / a[0]])[None], x)
# Tratamiento de estudio, muy suave: sin retumbes, algo más de cuerpo, menos siseo y volumen parejo
def estudio(x, fs):
    e = uniform_filter1d(np.abs(x), int(fs * .01)); q = np.where(e > .015 * e.max())[0]; x = x[max(0, q[0] - int(.03 * fs)):q[-1] + int(.18 * fs)]
    x = sosfiltfilt(butter(2, 65, 'hp', fs=fs, output='sos'), x); x = campana(x, fs, 160, 2.0); x = campana(x, fs, 7200, -2.5, 1.2); env = np.sqrt(uniform_filter1d(x ** 2, int(fs * .06)) + 1e-9); r = np.sqrt(np.mean(x[env > .1 * env.max()] ** 2)); x = x * np.clip(r / env, .5, 1.6) ** .25
    x *= 10 ** (-20 / 20) / np.sqrt(np.mean(x[env > .1 * env.max()] ** 2)); p = np.abs(x).max(); x = x * min(1, .92 / p); n = int(.012 * fs); x[:n] *= np.linspace(0, 1, n); x[-n * 6:] *= np.linspace(1, 0, n * 6); return x
# La voz del héroe: más pecho, un punto de aspereza y el eco corto de una sala de piedra
def heroe(x, fs):
    x = campana(x, fs, 125, 3.5, .8); x = campana(x, fs, 330, -1.5, 1); x = campana(x, fs, 2700, 2.0, .9); r = np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)); x = .75 * x + .25 * r * 2.2 * np.tanh(x / (r * 2.2)) * 1.25; e = np.random.default_rng(7); n = int(.42 * fs); h = e.normal(size=n) * np.exp(-np.arange(n) / fs / .085); h[:int(.011 * fs)] = 0; h = sosfilt(butter(1, [180, 3600], 'bp', fs=fs, output='sos'), h); h /= np.sqrt((h ** 2).sum()); y = np.concatenate([x, np.zeros(n)]); y = y + .13 * fftconvolve(y, h)[:len(y)]; y *= 10 ** (-19.6 / 20) / np.sqrt(np.mean(y[np.abs(y) > .02] ** 2)) ; p = np.abs(y).max(); y *= min(1, .93 / p); y = y[:len(x) + int(.22 * fs)]; m = int(.12 * fs); y[-m:] *= np.linspace(1, 0, m); return y
# La voz de un gigante: mucho pecho, una octava de sombra por debajo, ronquera y la piedra de la cueva devolviéndola
def gigante(x, fs, lejos=0):
    x = campana(x, fs, 85, 5, .8); x = campana(x, fs, 240, -2, 1); x = campana(x, fs, 2300, 2.5, .8); r = np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)); b = sosfiltfilt(butter(2, 170, 'lp', fs=fs, output='sos'), x); s = np.sign(b); c = np.cumsum(np.concatenate([[0], (s[1:] > 0) & (s[:-1] <= 0)])) % 2 * 2 - 1; sub = sosfiltfilt(butter(2, [38, 110], 'bp', fs=fs, output='sos'), b * c); x = .7 * x + .35 * r * 2 * np.tanh(x / (r * 1.6)) + .55 * sub
    e = np.random.default_rng(11); n = int(.9 * fs); h = e.normal(size=n) * np.exp(-np.arange(n) / fs / .19); h[:int(.024 * fs)] = 0; h = sosfilt(butter(1, [120, 2600], 'bp', fs=fs, output='sos'), h); h /= np.sqrt((h ** 2).sum()); y = np.concatenate([x, np.zeros(n)]); y = y * (1 - .35 * lejos) + (.20 + .22 * lejos) * fftconvolve(y, h)[:len(y)]; y *= 10 ** (-19.2 / 20) / np.sqrt(np.mean(y[np.abs(y) > .02] ** 2)); y = .93 * np.tanh(y / .93); y = y[:len(x) + int(.45 * fs)]; m = int(.35 * fs); y[-m:] *= np.linspace(1, 0, m); return y
clave = lambda f: '%s-%08x-%d' % (f['q'], zlib.crc32(f['t'].encode()), len(f['t']))
def graba(k=0, n=1):
    os.makedirs(T, exist_ok=True); L = [f for f in json.load(open(V + '/frases.json')) if not os.path.exists(T + clave(f) + '.json')][int(k)::int(n)]
    if not L: return
    ts = {}; oye = oidor()
    for f in L:
        m = None; q = f['q'] if f['q'] in MEZCLAS else None; t = ts.get(q) or ts.setdefault(q, motor(q))
        for i in range(TOMAS):
            x, fs = di(t, f['t'], f['q'], .02 * (i % 3 - 1)); x = estudio(x, fs); x = heroe(x, fs) if f['q'] == 'od' else gigante(x, fs, f['q'] == 'cc') if f['q'] in ('pf', 'cc') else x; o = oye(x); e = error(f['t'], o) + .02 * max(0, len(x) / fs - f['s'] - .4)
            if m is None or e < m[0] - 1e-6: m = (e, x, o)
            if m[0] < 1e-6: break
        sf.write(T + clave(f) + '.wav', m[1], fs); json.dump({**f, 'e': m[0], 'o': m[2], 'd': len(m[1]) / fs}, open(T + clave(f) + '.json', 'w')); print(f['q'], round(m[0], 2), round(len(m[1]) / fs, 2), 'de', f['s'], 's |', m[2], flush=True)
def empaqueta():
    D = {}; kb = 0
    for f in json.load(open(V + '/frases.json')):
        w = T + clave(f) + '.wav'; x, fs = sf.read(w); e = uniform_filter1d(np.abs(x), int(fs * .05))[::fs // 20]; b = ''.join(str(min(9, int(9.9 * v / e.max()))) for v in e); mp = subprocess.run(['ffmpeg', '-v', 'error', '-i', w, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', '-f', 'mp3', '-'], capture_output=True, check=True).stdout
        D[f['q'] + '|' + f['t']] = [round(len(x) / fs, 2), b, base64.b64encode(mp).decode()]; kb += len(mp)
    s = '// Generado por tools/voces.py: voces sintéticas de las cinemáticas. No editar a mano.\nexport default ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'; open(os.path.dirname(os.path.abspath(__file__)) + '/../src/datos/voces.js', 'w').write(s); print(len(D), 'frases,', round(kb / 1024), 'KB de sonido')
{'graba': graba, 'empaqueta': empaqueta}[sys.argv[1]](*sys.argv[2:])
