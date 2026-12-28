#!/bin/bash
# guida.sh CARTELLA [da] [a]: fotografa ogni scheda della guida nella pagina aperta su CTL. Per l'altra misura: MIS=1024x768 ./serv.sh accendi piccolo ../.. 8110, poi CTL=8111 ./guida.sh CARTELLA
cd "$(dirname "$0")"; o=$(realpath -m "$1"); mkdir -p "$o"; if [ -z "$2" ]; then ./e.sh eval "window.GUI={solo:'aiuti'}" > /dev/null; ./e.sh evalf guida.js > /dev/null; fi; n=$(./e.sh evalf guida_foto.js)
for i in $(seq ${2:-0} ${3:-$((n - 1))}); do s=$(./e.sh eval "return await T.scena($i)"); case $s in ERRORE*) echo "$i $s";; *) s=$(echo $s | tr -d '"'); ./e.sh shot "$o/$s.jpg" > /dev/null; echo "$s $(./e.sh eval "const E=document.getElementById('guida');return E.hidden||E.style.visibility==='hidden'?'(nascosta)':E.innerText.replace(/\s+/g,' ')")";; esac; done; ./e.sh errs
