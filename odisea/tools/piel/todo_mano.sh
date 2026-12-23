# TALLER: carpeta con mhr/ y taller/ · PY: python con numpy, scipy y pillow
O=$(cd "$(dirname "$0")/../.." && pwd); S=${TALLER:?}; PY=${PY:-python3}; cd $S/taller
[ "$1" = h ] && $PY $O/tools/piel/hornea_mano.py | tail -2 && $PY -c "
import numpy as np; z=np.load('mano_esc.npz'); open('mano_esc.txt','w').write(str(float(z['esc'])))" && $PY $O/tools/piel/texturas.py .
$PY $O/tools/piel/brazo.py && $PY $O/tools/piel/suelta_crudo.py && cd $O && node tools/piel/compacta.mjs $S/taller brazo:36000 && node tools/esculpir.mjs brazos munequeras | grep "brazos\|muneq\|total"
