set -eu
p=$1
d=$(cd "$(dirname "$0")" && pwd)
# Run the two absolute simulation targets alone first. Keep the later tests
# separate from browser work and capture all return codes against one commit.
function run_suite_group {
  group=$1; shift
  dir=$p/$group
  mkdir "$dir"
  cp "$p/revision" "$dir/revision"
  bash "$d/run.sh" "$dir" "$@"
}
fail=0
run_suite_group passengers people cars &
passengers=$!
run_suite_group network net &
network=$!
run_suite_group campaign story &
story=$!
run_suite_group leads leads &
leads=$!
run_suite_group world seat city models air assets films scenes ui core audio private layout lock combat mission ai push || fail=1
wait "$story" || fail=1
wait "$leads" || fail=1
wait "$network" || fail=1
wait "$passengers" || fail=1
run_suite_group patrol rivals || fail=1
exit "$fail"
