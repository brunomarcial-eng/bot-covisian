#!/usr/bin/env python3
"""Voz de los vídeos: una voz femenina sintética (Kokoro, voz «ef_dora», licencia Apache 2.0).

Uso (lo llama videos-juego.cjs):
    python3 scripts/videos-voz.py frases.json salida/

frases.json: [{"id": "pregunta", "text": "¿Crees que…?"}, …]
Escribe salida/<id>.wav (44 100 Hz, 16 bits, mono) y saca por pantalla {"<id>": duración_en_segundos}.
Guarda en caché: si el texto no cambia, no se vuelve a generar.

Necesita: pip install kokoro-onnx soundfile scipy
y los ficheros del modelo (kokoro-v1.0.onnx y voices-v1.0.bin, de
https://github.com/thewh1teagle/kokoro-onnx/releases) en la carpeta que diga KOKORO_DIR.
"""
import hashlib
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

VOZ = os.environ.get('VOZ', 'ef_dora')
VELOCIDAD = float(os.environ.get('VOZ_VELOCIDAD', '1.08'))
SR = 44100


def main():
    frases = json.load(open(sys.argv[1], encoding='utf-8'))
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    kokoro = None
    durs = {}
    for f in frases:
        huella = hashlib.sha256(f"{VOZ}|{VELOCIDAD}|{f['text']}".encode()).hexdigest()[:16]
        wav = os.path.join(out, f"{f['id']}.wav")
        marca = wav + '.huella'
        if not (os.path.exists(wav) and os.path.exists(marca) and open(marca).read() == huella):
            if kokoro is None:
                from kokoro_onnx import Kokoro
                d = os.environ.get('KOKORO_DIR', '.')
                kokoro = Kokoro(os.path.join(d, 'kokoro-v1.0.onnx'), os.path.join(d, 'voices-v1.0.bin'))
            audio, sr = kokoro.create(f['text'], voice=VOZ, speed=VELOCIDAD, lang='es')
            audio = resample_poly(audio, SR, sr)
            # quita silencios del principio y del final
            umbral = 0.01 * np.max(np.abs(audio))
            idx = np.where(np.abs(audio) > umbral)[0]
            audio = audio[max(0, idx[0] - 3000): idx[-1] + 2500]
            audio = audio / max(1e-6, np.max(np.abs(audio))) * 0.92
            sf.write(wav, audio, SR, subtype='PCM_16')
            open(marca, 'w').write(huella)
        durs[f['id']] = round(sf.info(wav).duration, 3)
    print(json.dumps(durs))


if __name__ == '__main__':
    main()
