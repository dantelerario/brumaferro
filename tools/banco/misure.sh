#!/bin/bash
# misure.sh CARTELLA [nomi...]: rifà le misure del banco e le salva in CARTELLA/nome.json
D=$1; shift; mkdir -p $D; for m in "$@"; do case $m in
 luce) ./e.sh eval "G.state='title';await T.nuovo('dun','quercia','gaelt',0,40,true);T.studio(false);G.ui.closeAll();await T.wait(5000);T.run(1);return 1">/dev/null; ./e.sh evalf luce.js > $D/luce.json;;
 piedi|transizioni|gesti) ./e.sh evalf $m.js > $D/$m.json;;
 battaglia) ./e.sh eval "await T.nuovo('dun','quercia','gaelt',0,40,true)">/dev/null; ./e.sh evalf battaglia.js > $D/battaglia.json; ./e.sh evalf triangoli.js > $D/triangoli.json; ./e.sh eval "const q=G.opt.q,o=[];for(const v of [0,1,2,3]){G.opt.q=v;G.size?.();T.game();T.game();o.push(T.info());}G.opt.q=q;G.size?.();return o" > $D/qualita.json;;
 coperto) ./e.sh eval "await T.nuovo('dun','quercia','gaelt',0,40,true)">/dev/null; ./e.sh evalf coperto.js > $D/coperto.json;;
 difficolta) ./e.sh evalf difficolta.js > $D/difficolta.json;;
 esac; echo "== $m"; head -c 1800 $D/$m.json; echo; done; cat $D/qualita.json 2>/dev/null
