"""Resume la malla base de MakeHuman (CC0) en un solo archivo pequeño para tools/humano.mjs.
Uso: python3 -I extrae.py <carpeta mpfb2 con 3dobjs, rigs y targets>   ->  humano.json.gz
Solo hace falta si se quieren añadir formas nuevas: el resultado ya está en esta carpeta."""
import gzip, json, os, re, sys

R = sys.argv[1]
FORMAS = [f'macrodetails/caucasian-male-{e}' for e in ('young', 'old')] + ['macrodetails/african-male-young', 'macrodetails/asian-male-young']
FORMAS += [f'macrodetails/universal-male-{e}-{m}muscle-averageweight' for e in ('young', 'old') for m in ('average', 'max')]
FORMAS += ['macrodetails/universal-male-young-maxmuscle-minweight', 'macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions', 'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions']
for d in ('nose', 'mouth', 'chin', 'cheek', 'forehead', 'eyebrows', 'eyes', 'head', 'ears', 'neck'):
    FORMAS += [f'{d}/{f[:-10]}' for f in sorted(os.listdir(f'{R}/targets/{d}')) if f.endswith('.target.gz') and not f.startswith('r-')]
FORMAS += ['torso/torso-vshape-incr', 'torso/torso-muscle-pectoral-incr', 'torso/torso-muscle-dorsi-incr', 'torso/measure-shoulder-dist-incr', 'stomach/stomach-tone-incr']
FORMAS += ['expression/units/caucasian/' + f for f in ('eye-left-closure', 'eye-left-slit', 'eyebrows-left-down', 'mouth-open', 'mouth-compression', 'mouth-parling')]

v, g, cur = [], {}, None
for l in open(f'{R}/3dobjs/base.obj'):
    p = l.split()
    if not p: continue
    if p[0] == 'v': v += [round(float(q), 4) for q in p[1:4]]
    elif p[0] == 'g': cur = p[1]
    elif p[0] == 'f': g.setdefault(cur, []).append([int(q.split('/')[0]) - 1 for q in p[1:]])
rig = json.load(open(f'{R}/rigs/standard/rig.default.json')); rig = rig.get('bones', rig)
pesos = json.load(open(f'{R}/rigs/standard/weights.default.json'))['weights']
sal = {
    'licencia': 'CC0 1.0. Malla, formas y pesos de MakeHuman (makehumancommunity.org)', 'v': v,
    'caras': {k: c for k, c in g.items() if not k.startswith('joint')},
    'cubos': {k: sorted({i for f in c for i in f}) for k, c in g.items() if k.startswith('joint')},
    'huesos': {k: {'p': b['parent'], **{e: ({'c': b[e]['cube_name']} if b[e]['strategy'] == 'CUBE' else {'v': b[e].get('vertex_index', b[e].get('vertex_indices'))}) for e in ('head', 'tail')}} for k, b in rig.items()},
    'pesos': {k: [round(q, 4) if isinstance(q, float) else q for par in w for q in par] for k, w in pesos.items()}, 'formas': {},
}
for n in FORMAS:
    with gzip.open(f'{R}/targets/{n}.target.gz', 'rt') as f:
        q = []
        for l in f:
            p = l.split()
            if len(p) == 4 and p[0].isdigit(): q += [int(p[0])] + [round(float(x), 4) for x in p[1:]]
    sal['formas'][re.sub(r'^(macrodetails/(proportions/)?|expression/units/caucasian/)', '', n)] = q
d = json.dumps(sal, separators=(',', ':')).encode()
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'humano.json.gz'), 'wb').write(gzip.compress(d, 9))
print(len(sal['formas']), 'formas', len(d) // 1024, 'KB')
