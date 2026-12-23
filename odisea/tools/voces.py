# Graba al narrador de las cinemáticas con síntesis libre y lo empaqueta en src/datos/voces.js
#   node tools/frases.mjs > $VOCES/frases.json
#   python tools/voces.py graba 0 3        (parte 0 de 3; se pueden lanzar a la vez)
#   python tools/voces.py empaqueta
# $VOCES es una carpeta de trabajo con narrador/ (sherpa-onnx-supertonic-3-tts-int8-2026-05-11) y oido/
# (sherpa-onnx-whisper-base), las dos de las descargas de k2-fsa/sherpa-onnx. Hace falta ffmpeg y
# pip install sherpa-onnx numpy scipy soundfile
# De cada frase se graban varias tomas, se escuchan con el reconocedor y se guarda la que mejor se entiende.
import sys, os, re, json, base64, subprocess, unicodedata, zlib
import numpy as np, soundfile as sf, sherpa_onnx as so
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly
from scipy.ndimage import uniform_filter1d
V = os.environ.get('VOCES', 'voces'); M = V + '/narrador/'; P = V + '/oido/base-'; GARGANTA, VELOCIDAD, TOMAS = 9, 0.93, 6
T = V + '/narracion-%d/' % GARGANTA

def motor():
    c = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=M + 'duration_predictor.int8.onnx', text_encoder=M + 'text_encoder.int8.onnx', vector_estimator=M + 'vector_estimator.int8.onnx', vocoder=M + 'vocoder.int8.onnx', tts_json=M + 'tts.json', unicode_indexer=M + 'unicode_indexer.bin', voice_style=M + 'voice.bin'), num_threads=3, provider='cpu')); assert c.validate(); return so.OfflineTts(c)
def di(t, txt, vel):
    g = so.GenerationConfig(); g.sid = GARGANTA; g.speed = vel; g.num_steps = 20; g.extra = {'lang': 'es'}; a = t.generate(txt, g); return np.array(a.samples, np.float64), a.sample_rate
def oidor():
    r = so.OfflineRecognizer.from_whisper(encoder=P + 'encoder.int8.onnx', decoder=P + 'decoder.int8.onnx', tokens=P + 'tokens.txt', language='es', task='transcribe', num_threads=2)
    def oye(x): s = r.create_stream(); s.accept_waveform(16000, np.concatenate([np.zeros(4000), resample_poly(x, 160, 441), np.zeros(8000)]).astype(np.float32)); r.decode_stream(s); return s.result.text.strip()
    return oye
limpio = lambda t: re.sub(r'[^a-z ]', '', ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if unicodedata.category(c) != 'Mn'))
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
clave = lambda t: '%08x-%d' % (zlib.crc32(t.encode()), len(t))
def graba(k=0, n=1):
    os.makedirs(T, exist_ok=True); L = [f for f in json.load(open(V + '/frases.json')) if not os.path.exists(T + clave(f['t']) + '.json')][int(k)::int(n)]
    if not L: return
    t = motor(); oye = oidor()
    for f in L:
        m = None
        for i in range(TOMAS):
            x, fs = di(t, f['t'], VELOCIDAD + .02 * (i % 3 - 1)); x = estudio(x, fs); o = oye(x); e = error(f['t'], o) + .02 * max(0, len(x) / fs - f['s'] - .4)
            if m is None or e < m[0] - 1e-6: m = (e, x, o)
        sf.write(T + clave(f['t']) + '.wav', m[1], fs); json.dump({**f, 'e': m[0], 'o': m[2], 'd': len(m[1]) / fs}, open(T + clave(f['t']) + '.json', 'w')); print(round(m[0], 2), round(len(m[1]) / fs, 2), 'de', f['s'], 's |', m[2], flush=True)
def empaqueta():
    D = {}; kb = 0
    for f in json.load(open(V + '/frases.json')):
        w = T + clave(f['t']) + '.wav'; x, fs = sf.read(w); e = uniform_filter1d(np.abs(x), int(fs * .05))[::fs // 20]; b = ''.join(str(min(9, int(9.9 * v / e.max()))) for v in e); mp = subprocess.run(['ffmpeg', '-v', 'error', '-i', w, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', '-f', 'mp3', '-'], capture_output=True, check=True).stdout
        D['na|' + f['t']] = [round(len(x) / fs, 2), b, base64.b64encode(mp).decode()]; kb += len(mp)
    s = '// Generado por tools/voces.py: voz sintética del narrador. No editar a mano.\nexport default ' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'; open(os.path.dirname(os.path.abspath(__file__)) + '/../src/datos/voces.js', 'w').write(s); print(len(D), 'frases,', round(kb / 1024), 'KB de sonido')
{'graba': graba, 'empaqueta': empaqueta}[sys.argv[1]](*sys.argv[2:])
