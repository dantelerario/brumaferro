#!/bin/bash
# serv.sh accendi NOME CARTELLA PORTA [PAGINA] | spegni NOME
cd "$(dirname "$0")"; case $1 in accendi) PAGINA=$5 nohup setsid node srv.mjs $3 $4 ${MIS:-1280x720} > srv_$2.log 2>&1 < /dev/null & echo $! > srv_$2.pid;; spegni) [ -f srv_$2.pid ] && { p=$(cat srv_$2.pid); kill $p 2>/dev/null; sleep 1; kill -9 $p 2>/dev/null; }; rm -f srv_$2.pid;; esac
