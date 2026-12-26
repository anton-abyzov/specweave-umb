set -euo pipefail
root=$(python3 "$X/package.py")
echo "$root"
. "$root/env.sh"
test "$REV" = "$(git -C "$L" rev-parse HEAD)"
bash "$S/build.sh"
python3 "$S/steps.py" > "$E/steps.log"
tail -1 "$E/steps.log"
for stage in a b; do
 (cd "$S/site/dist-$stage"; shasum -a 256 -c "$E/hosted-$stage.sha256") > "$E/verify-$stage.log"
 wc -l "$E/verify-$stage.log"
done
(cd "$S"; shasum -a 256 site/site.mjs site/site.toml site/site-a.toml site/site-b.toml site/rooms.toml game/server/worker.mjs) > "$E/workers.sha256"
echo "$REV" > "$E/checked-package"
