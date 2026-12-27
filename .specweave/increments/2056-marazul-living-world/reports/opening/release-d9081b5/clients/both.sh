set -eu
. "$1/env.sh"
D="$X/both-${REV:0:10}"
cd "$S/game"
mkdir "$D"
printf '%s\n' "$REV" > "$D/revision"
for m in heist story;do
 for host in old new current;do
  if [[ $m == heist && $host == current ]];then continue; fi
  rc=0
  node --import tsx "$X/both.mjs" "$Y/game" "$S/game" "$m" "$host" > "$D/$m-$host.log" 2>&1 || rc=$?
  echo "$m $host exit $rc" |tee -a "$D/summary.txt"
 done
done
