#!/bin/bash
# rehace caras: [h] hornea textura · resto: piezas a esculpir
# TALLER: carpeta con mhr/ y taller/ · PY: python con numpy, scipy y pillow
O=$(cd "$(dirname "$0")/../.." && pwd); S=${TALLER:?}; PY=${PY:-python3}; cd $S/taller
if [ "$1" = h ]; then shift; $PY $O/tools/piel/hornea_cara.py | tail -1 & fi; $PY $O/tools/piel/saca_caras.py | grep -c cara_; wait
cd $O && node tools/piel/compacta.mjs $S/taller cara_{a,b,c,d,e,f}:26000 | tail -1 && $PY tools/piel/texturas.py $S/taller && node tools/esculpir.mjs "$@" | grep -E "cabeza|barba|pelo|ceja|total|Error"
