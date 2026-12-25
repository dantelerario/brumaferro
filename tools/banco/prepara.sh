#!/bin/bash
# prepara.sh: scarica nel banco three.js, i caratteri e (facoltativo) i movimenti catturati. Va lanciato dentro la cartella del banco, fuori dal repository.
set -e; cd "$(dirname "$0")"
[ -d three ] || { npm pack three@0.180.0 >/dev/null 2>&1; mkdir -p three && tar xzf three-0.180.0.tgz -C three --strip-components=1; }
for k in alegreya-sans grenze-gotisch; do [ -d "$k" ] || { npm pack @fontsource/$k >/dev/null 2>&1; mkdir -p $k && tar xzf fontsource-$k-*.tgz -C $k --strip-components=1; }; done
if [ "$1" = movimenti ]; then # 02_01 cammino, 16_45 corsa, 16_35 trotto, 16_08 arresto, 16_41 e 16_43 svolte a 90 gradi, 02_07 spada, 79_86 arco
  mkdir -p bvh; [ -d cmu ] || git clone -q --depth 1 --filter=blob:none --sparse https://github.com/una-dinosauria/cmu-mocap.git cmu
  for f in ${FILE:-02_01 16_45 16_35 16_08 16_41 16_43 02_07 79_86}; do [ -s bvh/$f.bvh ] || git -C cmu show HEAD:data/0${f%%_*}/$f.bvh | tr -d '\r' | sed '/^$/d' > bvh/$f.bvh; done; fi
echo pronto
