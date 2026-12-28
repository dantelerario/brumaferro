#!/bin/bash
# pubblica.sh VERSIONE "messaggio": versione nuova, controllo dei moduli, commit, prova su una copia pulita del commit, push
set -e; B="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$B/../.." && pwd)"; cd $R
sed -i "s/^window.V = '.*';/window.V = '$1';/" index.html; python3 tools/controlla.py; for f in js/*.js; do node --check --input-type=module < $f; done
git add -A; git commit -q -m "$2" -m "Co-Authored-By: Claude <noreply@anthropic.com>" || echo "niente da registrare"
rm -rf $B/pulita; mkdir $B/pulita; git archive HEAD | tar x -C $B/pulita; cd $B; ./serv.sh spegni pulita || true; ./serv.sh accendi pulita $B/pulita 8300; sleep 5
export CTL=8301; timeout 200 ./e.sh avvio; r=$(timeout 400 ./e.sh evalf prova.js); echo "$r"; k=$(timeout 400 ./e.sh evalf correzioni.js); echo "$k"; g=$(timeout 400 ./e.sh evalf regole.js); echo "$g"; u=$(timeout 580 ./e.sh evalf guida.js); echo "$u"; e=$(./e.sh errs); echo "errori: $e"; ./serv.sh spegni pulita
case "$r" in ERRORE*|"") echo "PROVA FALLITA"; exit 1;; esac; case "$k" in '{"ok":true'*) ;; *) echo "UN DIFETTO CORRETTO È TORNATO"; exit 1;; esac; case "$g" in '{"ok":true'*) ;; *) echo "UNA REGOLA DI GUERRA NON TIENE"; exit 1;; esac; case "$u" in '{"ok":true'*) ;; *) echo "LA GUIDA SI PERDE"; exit 1;; esac; [ "$(echo $e | tr -d ' \n')" = "[]" ] || { echo "CI SONO ERRORI"; exit 1; }
cd $R; git push origin HEAD:main 2>&1 | tail -2
