#!/bin/bash
# vol.sh USCITA "VOLTI js" [angoli] [colonne] [lato]
cd "$(dirname "$0")"; { echo "window.VOLTI=$2;window.VAN=${3:-[0,.7]};window.VC=${4:-2};window.VW=${5:-760};"; cat v3.js; } > /tmp/v3x.js; ./st.sh /tmp/v3x.js $1
