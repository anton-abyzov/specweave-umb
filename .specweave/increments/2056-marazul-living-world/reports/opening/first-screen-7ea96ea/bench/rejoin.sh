set -euo pipefail
dir=$1
test "$(git rev-parse HEAD)" = "$(cat "$dir/revision")"
unset TB_PRIVATE_DIR
export npm_config_offline=true npm_config_yes=false
rc=0
for i in 1 2 3; do
 ret=0; STORY_LOG=1 node --import tsx tests/story.check.ts gone > "$dir/gone-$i.log" 2>&1 || ret=$?
 echo "story/gone run $i exit $ret" |tee -a "$dir/summary.txt"
 if [ "$ret" != 0 ]; then rc=1; fi
done
exit "$rc"
