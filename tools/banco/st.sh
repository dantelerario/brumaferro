#!/bin/bash
# st.sh FOGLIO USCITA: ricarica lo studio leggero (porta 8400) e salva un foglio; FOGLIO è un file js oppure rassegna|volti|movimenti
cd "$(dirname "$0")"; export CTL=8401; ./e.sh reload >/dev/null; for i in $(seq 1 60); do r=$(curl -s --max-time 20 --data-binary "return window.pronto" http://localhost:8401/eval); [ "$r" = null ] || break; sleep .5; done; [ "$r" = 1 ] || echo "$r"
./e.sh evalf lib.js >/dev/null; ./e.sh evalf studio.js >/dev/null; if [ -f "$1" ]; then ./e.sh save $2 $1; else ./e.sh eval "window.FOGLIO='$1'" >/dev/null; ./e.sh save $2 fogli.js; fi; ./e.sh errs
