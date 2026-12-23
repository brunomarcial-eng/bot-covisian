# Empaqueta las texturas de la piel (relieve, huecos y color de manos y cara) en src/datos/piel.js
#   python tools/piel/texturas.py carpeta     (lee <zona>_n.png, <zona>_c.png y <zona>_esc.txt)
import sys, base64, io, os
import numpy as np
from PIL import Image
dir_ = sys.argv[1]; aqui = os.path.dirname(os.path.abspath(__file__)); sal = {}
def web(im, q): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return base64.b64encode(b.getvalue()).decode()
for z in ('mano', 'cara'):
    if not os.path.exists(f'{dir_}/{z}_n.png'): continue
    n = np.asarray(Image.open(f'{dir_}/{z}_n.png').convert('RGB')); c = Image.open(f'{dir_}/{z}_c.png').convert('RGB')
    r = Image.fromarray(np.concatenate([n[..., 0], n[..., 1], n[..., 2]], 1)) # las dos pendientes y los huecos, en gris: así la compresión no las mezcla
    sal[z] = (float(open(f'{dir_}/{z}_esc.txt').read()), web(r.convert('RGB'), 90), web(c, 88)); print(z, [len(q) // 1024 for q in sal[z][1:]], 'KB')
with open(aqui + '/../../src/datos/piel.js', 'w') as f:
    f.write('// Generado por tools/piel/texturas.py. No editar a mano.\nexport const PIEL = {\n' + ''.join(f"  {z}: {{ esc: {v[0]:.3f}, r: '{v[1]}', c: '{v[2]}' }},\n" for z, v in sal.items()) + '};\n')
