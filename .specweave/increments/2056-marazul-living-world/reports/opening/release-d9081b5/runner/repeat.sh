set -eu
fail=0
D=$(dirname "$0")
uptime
test ! -e "$D/../../../release/BASELINE"
export SPEEDS=$(node -p "Array(8).fill('30,22,15').join(',')")
for list in barrel_rust,barrel_steel barrel_wood,net_rack,trap_wall,banyan_0,forklift,barrier_a; do
  out="${RESULT_DIR:-$D}/${list%%,*}.clean.log"
  barrier=0
  if [ "${list%%,*}" = barrel_wood ]; then barrier=1; fi
  TB_BARRIER_REPLAY=$barrier SCAN=$list node --import tsx tests/contact.check.ts cars1 > "$out" 2>&1 || { fail=1; tail -15 "$out"; }
  grep -e 'Confirmed dock barrier' -e '^FAIL' -e '^PASS' -e 'from -581.8,2.1,-3.0' -e 'from -263.6,2.1,-440.1' "$out"
  if grep -q "^FAIL" "$out" || ! grep -q "^PASS" "$out"; then fail=1; fi
done
uptime
exit "$fail"
