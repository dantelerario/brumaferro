#!/bin/bash
# imprese.sh [gruppo: true|false] [regola: tipi di obiettivo, es. sco,dif,ins] : prova le missioni senza uccisioni dei tre regni
cd "$(dirname "$0")"; g=${1:-true}; t=${2:-rac,sco,dif,ins,sce}
for r in dun:quercia:gaelt wea:tumulo:saxe ska:hersir:nord; do IFS=: read k c z <<<"$r"
  ./e.sh reload >/dev/null; ./e.sh avvio >/dev/null; ./e.sh evalf imprese.js >/dev/null
  for id in $(node -e "import('$PWD/../../js/data.js').then(D=>console.log(D.QUESTS['$k'].filter(q=>'$t'.split(',').some(t=>q.goal[t])).map(q=>q.id+':'+q.lv).join(' ')))"); do
    ./e.sh eval "const l=${id#*:}; if(!window.LV||LV!==l){ await T.nuovo('$k','$c','$z',0,l,$g); window.LV=l; } return await impresa('${id%:*}')"; done; ./e.sh errs; done
