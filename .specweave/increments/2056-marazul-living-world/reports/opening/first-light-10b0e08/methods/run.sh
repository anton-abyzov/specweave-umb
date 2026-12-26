set -eu
dir=$1; shift
e=$(cd "$(dirname "$0")" && pwd)
unset TB_PRIVATE_DIR
export TB_CAR_LOG="$dir" RESULT_DIR="$dir" npm_config_offline=true npm_config_yes=false
test "$(git rev-parse HEAD)" = "$(cat "$dir/revision")"
uptime >> "$dir/load.log"
fail=0
node "$e/cpu.mjs" "$dir/cpu.jsonl" &
pid=$!
trap 'kill -TERM "$pid" 2>/dev/null || true; wait "$pid" || true' EXIT
for name in "$@"; do
  test ! -e "/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/release/BASELINE"
  echo "$name started" >> "$dir/load.log"; uptime >> "$dir/load.log"
  unset TB_QUIET_BUDGET
  case "$name" in
    typecheck) setrun=(npm run -s typecheck);;
    samplers) setrun=(node "$e/units.mjs");;
    startup) setrun=(node --import tsx tests/startup.check.ts);;
    paired) setrun=(node --import tsx "$e/paired.mjs");;
    parity) setrun=(node --import tsx "$e/parity.mjs");;
    build) setrun=(bash "$e/build.sh" "$dir");;
    cloth) export TB_QUIET_BUDGET=1; setrun=(npm run -s "check:$name");;
    people/crowd|cloth/budget) export TB_QUIET_BUDGET=1; setrun=(node --import tsx "tests/${name%/*}.check.ts" "${name#*/}");;
    */*) setrun=(node --import tsx "tests/${name%/*}.check.ts" "${name#*/}");;
    *) setrun=(npm run -s "check:$name");;
  esac
  start=$(node -p 'Date.now()')
  rc=0; "${setrun[@]}" > "$dir/${name////-}.log" 2>&1 || rc=$?
  printf '%s %s %s %s\n' "$name" "$start" "$(node -p 'Date.now()')" "$rc" >> "$dir/windows.txt"
  echo "$name exit $rc" | tee -a "$dir/summary.txt"; uptime >> "$dir/load.log"
  if [ "$rc" != 0 ]; then fail=1; tail -8 "$dir/${name////-}.log"; fi
done
test "$(git rev-parse HEAD)" = "$(cat "$dir/revision")"
exit "$fail"
