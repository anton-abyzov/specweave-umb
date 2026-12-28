set -eu
for i in 1 2 3;do node --import tsx "$V/first.mjs" > "$V/$1-$i.json" 2>"$V/$1-$i.err" || { tail -8 "$V/$1-$i.err";exit 1; }; tail -1 "$V/$1-$i.json";done
