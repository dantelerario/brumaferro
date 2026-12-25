#!/bin/bash
# e.sh eval 'js' | evalf file.js | save uscita.jpg file.js | shot uscita.jpg (con interfaccia) | errs | reload | avvio (attende il titolo e carica gli aiuti)
Q="$(cd "$(dirname "$0")" && pwd)"; U=http://localhost:${CTL:-8101}; c() { curl -s --max-time 590 "$@"; echo; }
case $1 in eval) c --data-binary "$2" $U/eval;; evalf) c --data-binary @"$2" $U/eval;; save) c --data-binary @"$3" "$U/save?o=$(realpath -m "$2")";; shot) c "$U/shot?o=$(realpath -m "$2")";; errs) c $U/errs;; reload) c $U/reload;;
  avvio) for i in $(seq 1 90); do r=$(curl -s --max-time 20 --data-binary "return window.G&&G.state" $U/eval); [ "$r" = '"title"' ] && break; sleep 3; done; echo "$r"; curl -s --data-binary "window.__stop=true;" $U/eval >/dev/null; curl -s --data-binary @"$Q/lib.js" $U/eval >/dev/null; curl -s --data-binary @"$Q/studio.js" $U/eval; echo;; esac
