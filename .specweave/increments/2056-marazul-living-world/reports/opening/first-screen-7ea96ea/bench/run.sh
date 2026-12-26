set -eu
dir=$1; shift
unset TB_PRIVATE_DIR
export RESULT_DIR="$dir" npm_config_offline=true npm_config_yes=false
test "$(git rev-parse HEAD)" = "$(cat "$dir/revision")"
uptime >> "$dir/load.log"
fail=0
for name in "$@"; do
  test ! -e "/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/release/BASELINE"
  echo "$name started" >> "$dir/load.log"; uptime >> "$dir/load.log"
  if [ "$name" = typecheck ]; then setrun=(npm run -s typecheck)
  elif [ "$name" = repeat ]; then setrun=(bash "$(dirname "$0")/repeat.sh")
  elif [[ "$name" == */* ]]; then setrun=(node --import tsx "tests/${name%/*}.check.ts" "${name#*/}")
  else setrun=(npm run -s "check:$name"); fi
  rc=0; "${setrun[@]}" > "$dir/${name////-}.log" 2>&1 || rc=$?
  echo "$name exit $rc" | tee -a "$dir/summary.txt"; uptime >> "$dir/load.log"
  if [ "$rc" != 0 ]; then fail=1; tail -6 "$dir/${name////-}.log"; fi
done
test "$(git rev-parse HEAD)" = "$(cat "$dir/revision")"
exit "$fail"
