set -eu
p=$1;run=$(dirname "$0")/../resume/run.sh; rc=0
node --import tsx tests/startup.check.ts > "$p/startup.log" 2>&1 || rc=$?
echo "startup exit $rc" | tee -a "$p/summary.txt"; cat "$p/startup.log"
bash "$run" "$p" typecheck render core story scenes cars seat city || rc=1
exit "$rc"
