set -euo pipefail
u=http://127.0.0.1:18652
export SAMPLE_A="$(uuidgen)" SAMPLE_B="$(uuidgen)"
test "$ROOT" = "$(pwd)" 
test ! -e "$E/wallet-restart.log"
scratch=$(mktemp -d "$S/wallet-test.XXXXXXXX")
stop_pair(){
  if [ -n "${pid:-}" ];then
    kill -TERM "$pid" 2>/dev/null || true
    wait "$pid" 2>/dev/null || true
    pid=
  fi
}
trap stop_pair EXIT
start_pair(){
  if lsof -n -iTCP:18652 -sTCP:LISTEN >/dev/null 2>&1;then echo "Port 18652 is in use";exit 1;fi
  (cd "$W"; exec wrangler dev --local -c site.toml -c "$1" --persist-to "$scratch/room-state" --ip 127.0.0.1 --port 18652 --inspector-port 19652 --show-interactive-dev-session=false) > "$scratch/$2.log" 2>&1 & pid=$!
  for n in {1..90}; do
    kill -0 "$pid" || { tail -25 "$scratch/$2.log"; exit 1; }
    if curl -m 3 -sf "$u/healthz" | grep -q '"ok":true'; then return; fi
    sleep 1
  done
  tail -20 "$scratch/$2.log"; exit 1
}
{
  echo "$REV"
  start_pair previous.toml previous
  node "$S/wallet-local.mjs" before
  stop_pair
  start_pair rooms.toml current
  node "$S/wallet-local.mjs" after
  stop_pair
  start_pair rooms.toml restarted
  node "$S/wallet-local.mjs" confirm
  stop_pair
  echo PASS
} > "$scratch/output.log" 2>&1
cp "$scratch/output.log" "$E/wallet-restart.log"
cat "$E/wallet-restart.log"
