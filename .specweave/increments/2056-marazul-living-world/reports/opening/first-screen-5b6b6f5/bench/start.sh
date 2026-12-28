set -eu
name=$1; port=$2; mode=$3; root=$4
test ! -e "$V/$name"
node tools/lock.mjs --who
node "$V/bench.mjs" "$root" "$V/$name" "$port" "$mode" > "$V/$name.server" 2>&1 &
pid=$!
echo "$pid" > "$V/$name.pid"
wait "$pid"
