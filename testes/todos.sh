#!/bin/sh
# npm run build antes. Roda os cinco grupos ao mesmo tempo.
[ -z "$ALVO" ] && { node testes/servidor.mjs & S=$!; sleep 1; }
mkdir -p testes/fotos; rm -f testes/fotos/*.log; R=0; P=""; for t in rosto trava jogos colorir videos; do node testes/$t.mjs > testes/fotos/$t.log 2>&1 & P="$P $!"; done
for p in $P; do wait $p || R=1; done; cat testes/fotos/*.log; [ -n "$S" ] && kill $S; exit $R
