set -euo pipefail
u=http://127.0.0.1:18645
stop_pair(){
  if [ -n "${pid:-}" ];then
    kill -TERM "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
    pid=
  fi
}
trap stop_pair EXIT
start_pair(){
  if lsof -n -iTCP:18645 -sTCP:LISTEN >/dev/null 2>&1;then echo "Port 18645 is in use";exit 1;fi
  (cd "$W"; exec wrangler dev --local -c site.toml -c "$1" --persist-to "$S/room-state" --ip 127.0.0.1 --port 18645 --inspector-port 19645 --show-interactive-dev-session=false) > "$E/$2.log" 2>&1 & pid=$!
  for n in {1..90}; do
    kill -0 "$pid" || { tail -25 "$E/$2.log"; exit 1; }
    if curl -m 3 -sf "$u/healthz" | grep -q '"ok":true'; then return; fi
    sleep 1
  done
  tail -20 "$E/$2.log"; exit 1
}
sed "s#^main = .*#main = \"$Y/game/server/worker.mjs\"#" "$W/rooms.toml" > "$W/previous.toml"
start_pair previous.toml old-local-worker
curl -fsm 10 -H "Origin: $u" -H 'Content-Type: application/json' --data '{"mode":"heist"}' "$u/api/rooms" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const c=JSON.parse(s).code;require("node:assert/strict").match(c,/^\w{5}-\w{5}$/);console.log(c)})' > "$S/old-room.txt"
stop_pair
start_pair rooms.toml paired-worker
node "$S/migration.mjs" "$u" heist stored > "$E/stored-room.log" 2>&1
grep -qx PASS "$E/stored-room.log"
node "$W/http-check.mjs" $u > "$E/paired-http.log" 2>&1 || { tail -20 "$E/paired-http.log"; exit 1; }
node "$W/room.mjs" $u > "$E/paired-room.log" 2>&1 || { tail -20 "$E/paired-room.log"; exit 1; }
tail -1 "$E/paired-http.log"; tail -7 "$E/paired-room.log"
for m in heist story; do
  node "$S/migration.mjs" "$u" "$m" > "$E/local-$m.log" 2>&1
  grep -q '^PASS$' "$E/local-$m.log"
done
