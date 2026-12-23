# Graba todas las voces del juego con síntesis libre y las empaqueta en src/datos/voces.js
#   node tools/frases.mjs > $VOCES/frases.json
#   python tools/voces.py graba 0 4      (parte 0 de 4; las partes se pueden lanzar a la vez y retoman lo hecho)
#   python tools/voces.py empaqueta
# $VOCES es una carpeta de trabajo con kokoro/ (kokoro-multi-lang-v1_0, licencia Apache 2.0) y oido/
# (sherpa-onnx-whisper-base), las dos de las descargas de k2-fsa/sherpa-onnx. Hace falta ffmpeg y
# pip install sherpa-onnx numpy scipy pyworld soundfile espeakng-loader phonemizer-fork
# Cada toma se escucha con el reconocedor y se guarda la que mejor se entiende.
import sys, os, re, json, base64, subprocess, unicodedata, zlib
import numpy as np, pyworld as pw, soundfile as sf, sherpa_onnx
from scipy.signal import butter, sosfilt, sosfiltfilt, resample_poly
from scipy.ndimage import gaussian_filter1d, uniform_filter1d
def recorta(x,fs,u=.012):
    e=uniform_filter1d(np.abs(x),int(fs*.01)); q=np.where(e>u*max(1e-6,e.max())/.6)[0]
    if not len(q): return x
    a=max(0,q[0]-int(.02*fs)); b=min(len(x),q[-1]+int(.06*fs)); return x[a:b]
def campana(x,fs,f,db,q=1.0):
    A=10**(db/40); w=2*np.pi*f/fs; al=np.sin(w)/2/q; c=np.cos(w); b=np.array([1+al*A,-2*c,1-al*A]); a=np.array([1+al/A,-2*c,1-al/A]); return sosfilt(np.concatenate([b/a[0],a/a[0]])[None],x)
def grito(x,fs,f0m=1.0,form=1.0,fuerza=1.0,vel=1.0,susurro=0.0,semilla=1):
    """fuerza 0 = hablando, 1 = a pleno pulmón"""
    R=np.random.default_rng(semilla); x=recorta(np.asarray(x,np.float64),fs); f0,t=pw.harvest(x,fs,f0_floor=60,f0_ceil=380,frame_period=5); f0=pw.stonemask(x,f0,t,fs); NF=2048; sp=pw.cheaptrick(x,f0,t,fs,fft_size=NF); ap=pw.d4c(x,f0,t,fs,fft_size=NF)
    v=f0>0
    if v.sum()<6: return x
    med=np.median(f0[v]); n=len(f0); en=np.sqrt(sp.mean(1)); en=en/en.max(); fz=fuerza
    # --- vocales largas: se estiran los tramos sonoros con energía, sobre todo el último
    est=np.ones(n)/vel; voc=gaussian_filter1d((v&(en>.25)).astype(float),3); est*=1+voc*.16*fz
    k=np.where(v&(en>.22))[0]
    if len(k): fin=k[-1]; ini=max(0,fin-26); est[ini:fin]*=1+.55*fz
    pos=np.cumsum(est)-est[0]; m=int(pos[-1])+1; src=np.interp(np.arange(m),pos,np.arange(n)); i0=np.clip(np.floor(src).astype(int),0,n-1); i1=np.clip(i0+1,0,n-1); w=(src-i0)[:,None]
    sp=np.exp(np.log(sp[i0]+1e-16)*(1-w)+np.log(sp[i1]+1e-16)*w); ap=ap[i0]*(1-w)+ap[i1]*w; f=np.where((f0[i0]>0)&(f0[i1]>0),f0[i0]*(1-w[:,0])+f0[i1]*w[:,0],np.where(w[:,0]<.5,f0[i0],f0[i1])); e=np.interp(src,np.arange(n),en)
    # --- tono: más alto, más recorrido, con ataque desde abajo y caída al final de cada golpe de voz
    q=f>0; r=np.where(q,f/med,1.0); arriba=1+.62*fz; nf=med*f0m*arriba*np.power(r,1+.35*fz); u=np.zeros(m); j=0
    while j<m:
        if not q[j]: j+=1; continue
        b=j
        while b<m and q[b]: b+=1
        L=b-j; z=np.linspace(0,1,L); u[j:b]=(-.13*np.exp(-z*L/7)+.05*np.sin(np.pi*z)-.16*np.clip((z-.72)/.28,0,1)**2)*fz if L>12 else 0; j=b
    tem=gaussian_filter1d(R.normal(size=m),2.2)*.022*(.4+fz); nf=np.where(q,np.clip(nf*(1+u+tem),62,150+260*fz if fz>.4 else 260),0.0)
    # --- timbre: formantes (tamaño de la boca), primer formante más abierto y más agudos al gritar
    B=sp.shape[1]; hz=np.arange(B)*fs/2/(B-1); ab=1+.13*fz*np.exp(-((hz-550)/420)**2); de=np.clip(hz/form/ab,0,fs/2)*(B-1)/(fs/2); a0=np.floor(de).astype(int).clip(0,B-1); a1=(a0+1).clip(0,B-1); wb=de-a0; L=np.log(sp+1e-16); L=L[:,a0]*(1-wb)+L[:,a1]*wb
    dB=fz*(np.interp(hz,[0,250,700,1500,3200,5000,12000],[-7,-4,0,6.5,10,7,3])); L+=dB*np.log(10)/10*np.clip(e*2.2,0,1)[:,None]; sp=np.exp(L)
    if susurro: ap=np.clip(ap+(1-ap)*susurro*np.interp(hz,[0,900,2500,12000],[.25,.6,.95,1]),0,1); L=np.log(sp)+np.interp(hz,[0,400,2500,12000],[-4,0,3,3])*susurro*np.log(10)/10; sp=np.exp(L)
    y=pw.synthesize(nf,np.ascontiguousarray(sp),np.ascontiguousarray(ap),fs,5)
    # --- aspereza: el pliegue dobla el periodo cuando se fuerza la voz
    N=len(y); ff=np.interp(np.arange(N)/fs,np.arange(m)*.005,np.where(nf>0,nf,0)); ef=np.interp(np.arange(N)/fs,np.arange(m)*.005,gaussian_filter1d(np.clip((e-.35)*2,0,1),4)); fa=np.cumsum(ff)/fs; rasp=.26*fz*ef*(.6+.4*np.interp(np.arange(N),np.arange(0,N+400,400),R.random(N//400+2)[:len(np.arange(0,N+400,400))])); y=y*(1-rasp*(.5+.5*np.sin(np.pi*fa*2*.5)))
    y=remata(y,fs,fz); return recorta(y,fs,.01)
def remata(y,fs,fz):
    y=sosfiltfilt(butter(2,85+45*fz,'hp',fs=fs,output='sos'),y); y=y/(np.abs(y).max()+1e-9)
    env=np.sqrt(uniform_filter1d(y**2,int(fs*.03))+1e-9); y=y*np.clip((.16/env),.25,3.2)**(.30+.25*fz) # compresión
    y=y/(np.abs(y).max()+1e-9); g=1+1.7*fz; y=np.tanh(y*g)/np.tanh(g); y=campana(y,fs,2700,2.5*fz); y=campana(y,fs,300,-1.5*fz); return y
def nivel(y,fs,obj=-17.0):
    k=sosfilt(butter(2,[180,6000],'bp',fs=fs,output='sos'),y); b=int(.05*fs); q=np.array([np.mean(k[i:i+b]**2) for i in range(0,max(1,len(k)-b),b//2)]); q=q[q>q.max()*.05]; y=y*10**((obj-10*np.log10(q.mean()+1e-12))/20); p=np.abs(y).max()
    if p>.97: y=np.tanh(y/.97*1.0)*.97 if p<1.6 else y*.97/p
    n=min(len(y)//4,int(.006*fs)); y[:n]*=np.linspace(0,1,n); y[-n*3:]*=np.linspace(1,0,n*3) if len(y)>n*6 else 1; return y

V = os.environ.get('VOCES', 'voces'); K = V + '/kokoro/'; W = V + '/oido/base-'; T = V + '/tomas/'
# personaje: voz de Kokoro, tono, tamaño de la garganta, velocidad
VOZ = dict(od=(29, .90, .96, 1.0), di=(43, .90, .93, 1.0), ep=(26, .88, .97, .95), ne=(36, 1.32, 1.05, 1.0), eu=(53, .96, 1.0, 1.02), po=(24, 1.08, 1.04, 1.05), de=(17, .98, .90, .95), me=(41, 1.0, .95, .95),
           ca=(27, .92, .89, .95), na=(25, .86, .95, .92), t0=(41, 1.12, 1.02, 1.05), t1=(44, .98, .97, 1.0), t2=(29, 1.12, 1.06, 1.05), t3=(27, 1.18, 1.05, 1.08), g0=(43, 1.10, 1.03, 1.05), g1=(36, 1.28, .96, 1.02))
QUIEN = {'Odiseo': 'od', 'Diomedes': 'di', 'Epeo': 'ep', 'Neoptólemo': 'ne', 'Euríloco': 'eu', 'Polites': 'po', 'Deífobo': 'de', 'Menelao': 'me', 'Capitán': 'ca', '': 'na', 'Troyano': 't1', 'Centinela': 't3'}
FUERZA = dict(sospecha=.22, investiga=.10, vuelve_t=.05, busca=.30, silbido=.18, ronda=.04, cuerpo=.85)
BAJO = {'¿Y si deciden quemarlo?', 'Entonces arderemos en silencio.', 'Ya no cantan.', 'Esperad. Que muera la última hoguera.', 'Ahora.', 'Ve tú primero. Esperamos tu señal.', 'Solo dejamos un regalo.'}
MEDIO = {'Para eso traemos arcos.', 'Hay arqueros en los tejados, a los dos lados.', 'Uno por arriba o todos de frente. Yo decido.', 'Dos estandartes y un puñado de hombres. Bastará.', 'A la ciudadela, entonces. Hasta el final.', 'Han cerrado las gradas con una empalizada.', 'Yo sostengo la plaza. Tú, a la torre: enciende la señal.', 'Yo entro por el este. Tuyas son la calle y la plaza.', 'Aguantad aquí, con los escudos en alto. Yo subo por los tejados del oeste.'}
def lista():
    F = json.load(open(V + '/frases.json')); L = []; n = {}
    for f in F:
        q, c = f['q'], f['c']; t = f['t']; ex = '¡' in t; fz = FUERZA.get(c + ('_t' if c == 'vuelve' and q == 'troyanos' else ''), .92 if ex else .12)
        if ex and c in ('busca',): fz = .75
        if c == 'dialogo' and not ex: fz = .38 if t in MEDIO else .10
        if q in ('troyanos', 'griegos'): # cada frase, en dos gargantas
            P = ['t0', 't1', 't2', 't3'] if q == 'troyanos' else ['eu', 'po', 'g0', 'g1']; k = n[q + c] = n.get(q + c, -1) + 1; vs = [P[k % 2], P[2 + k % 2]] if c != 'ronda' else [P[k % 4]]
        else: vs = [QUIEN[q]]
        for v in vs: L.append(dict(v=v, t=t, c=c, s=f['s'], fz=fz, bajo=.55 if t in BAJO else 0))
    return L
def clave(l): return l['v'] + '|' + l['t']
def fichero(l): return T + l['v'] + '-%08x-%d' % (zlib.crc32(l['t'].encode()), round(l['fz'] * 100 + l['bajo'] * 1000)) + '.wav'
def nor(s): s = unicodedata.normalize('NFD', s.lower().replace('diez', '10').replace('una', '1').replace('uno', '1')); return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))
def cer(a, b):
    a, b = nor(a), nor(b); d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[len(b)] / max(1, len(a))
def graba(parte, partes):
    import espeakng_loader; from phonemizer.backend.espeak.wrapper import EspeakWrapper; EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path()); from phonemizer.backend import EspeakBackend
    es = EspeakBackend('es', preserve_punctuation=True, with_stress=True); os.makedirs(T, exist_ok=True); L = [l for i, l in enumerate(lista()) if i % partes == parte and not os.path.exists(fichero(l))]; print(parte, 'faltan', len(L), flush=True)
    if not L: return
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=K + 'model.onnx', voices=K + 'voices.bin', tokens=K + 'tokens.txt', data_dir=K + 'espeak-ng-data', lexicon=K + 'lexicon-us-en.txt', lang='es'), num_threads=1)))
    oi = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W + 'encoder.int8.onnx', decoder=W + 'decoder.int8.onnx', tokens=W + 'tokens.txt', language='es', task='transcribe', num_threads=1)
    def oye(x, fs):
        s = oi.create_stream(); z = np.zeros(int(fs * .4), np.float32); s.accept_waveform(fs, np.concatenate([z, x.astype(np.float32), z])); oi.decode_stream(s); return s.result.text.strip()
    for l in L:
        sid, f0, fm, ve = VOZ[l['v']]; fo = re.sub('ð(?=[ !,.?]|$)', 'd', es.phonemize([l['t']])[0].strip()).replace('ʎ', 'ʝ'); mejor = None; vel = ve
        for k, dv in enumerate((1, .92, 1.08, .85)):
            g = sherpa_onnx.GenerationConfig(); g.sid = sid; g.speed = vel * dv; g.phoneme_codepoints = [[ord(c) for c in fo]]
            a = tts.generate(l['t'], g); fs = a.sample_rate; y = nivel(grito(np.asarray(a.samples), fs, f0, fm, l['fz'], 1.0, l['bajo'], sid * 7 + k), fs, -17 if l['fz'] > .5 else -20); d = len(y) / fs; o = oye(y, fs); e = cer(l['t'], o); largo = max(0, d - l['s'] - .05) if l['s'] else 0
            if largo and k == 0: vel = min(1.25, ve * d / max(.5, l['s'] - .1))
            m = e + largo * 1.5
            if mejor is None or m < mejor[0]: mejor = (m, y, o, d, e)
            if m <= .12: break
        sf.write(fichero(l), mejor[1], fs, subtype='PCM_16'); open(fichero(l)[:-3] + 'txt', 'w').write(json.dumps([round(mejor[4], 2), round(mejor[3], 2), l['s'], clave(l), mejor[2]], ensure_ascii=False))
def empaqueta():
    L = lista(); R = {}; tot = 0; seg = 0
    for l in L:
        f = fichero(l); x, fs = sf.read(f); m = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '32k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], capture_output=True, check=True).stdout
        n = int(fs * .05); e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x), n)]); e = np.clip(e / max(.05, np.percentile(e, 92)), 0, 1); R[clave(l)] = [round(len(x) / fs, 2), ''.join('0123456789'[int(v * 9.99)] for v in e), base64.b64encode(m).decode()]; tot += len(m); seg += len(x) / fs
    s = '// Voces grabadas con tools/voces.py (Kokoro, licencia Apache 2.0). [segundos, boca a 20 por segundo, mp3]\nexport default ' + json.dumps(R, ensure_ascii=False, separators=(',', ':')).replace('],"', '],\n"') + ';\n'
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/datos/voces.js'), 'w').write(s); print(len(R), 'voces,', round(seg), 's,', round(tot / 1e6, 2), 'MB de sonido,', round(len(s) / 1e6, 2), 'MB de fichero')
def repasa():
    M = [json.load(open(fichero(l)[:-3] + 'txt')) for l in lista() if os.path.exists(fichero(l))]; print(len(M), 'de', len(lista()), 'error medio', round(float(np.mean([m[0] for m in M])), 3), 'más largas de la cuenta', [(m[3], m[1], m[2]) for m in M if m[2] and m[1] > m[2]])
    for m in sorted(M, key=lambda m: -m[0]):
        if m[0] > .3: print(m)
if __name__ == '__main__': {'graba': lambda: graba(int(sys.argv[2]), int(sys.argv[3])), 'empaqueta': empaqueta, 'repasa': repasa}[sys.argv[1]]()
