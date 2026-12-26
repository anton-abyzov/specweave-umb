set -euo pipefail
umask 077
root=$1; code=$2; KIT=$3; shift 3
. "$root/env.sh"
test "$(cat "$E/checked-package")" = "$REV"
test -s "$E/HOLD"
test -x /usr/bin/sandbox-exec
test "$(node -v)" = "v22.20.0"
test "$(node -p "require('$HOME/.npm-global/lib/node_modules/wrangler/package.json').version")" = 4.171.0
(cd "$KIT"; shasum -a 256 -c kit.sha256)
if ! test -e "$W/previous.toml"; then
 sed "s#^main = .*#main = \"$Y/game/server/worker.mjs\"#" "$W/rooms.toml" > "$W/previous.toml"
fi
cmp "$code/previous.toml" "$W/previous.toml"
T=$(mktemp -d "$X/workers-${REV:0:10}.XXXXXXXX")
echo "$T"
echo "$REV" > "$T/revision"
mkdir "$T/home" "$T/registry" "$T/cache" "$T/tmp" "$T/logs" "$T/results"
shasum -a 256 "$KIT/kit.sha256" > "$T/kit-hash.txt"
printf '%s\n' 'Local inputs only. No release certification. Node 22.20.0. Wrangler 4.171.0.' > "$T/LABEL.txt"
cat > "$T/dry.sh" <<'DRY'
set -euo pipefail
cd "$W"
for i in rooms site-a site-b; do
 test ! -e "$T/out-$i"
 wrangler deploy --dry-run --config "$W/$i.toml" --outdir "$T/out-$i" > "$T/$i.log" 2>&1 || { echo "$i failed";exit 1; }
done
DRY
cat "$KIT/local.sb" > "$T/compiler.sb"
printf '\n(allow file-write* (subpath "%s/.wrangler/tmp"))\n' "$W" >> "$T/compiler.sb"
env -i HOME="$T/home" PATH="$PATH" USER="$USER" TMPDIR="$T/tmp" WRANGLER_REGISTRY_PATH="$T/registry" WRANGLER_CACHE_DIR="$T/cache" WRANGLER_LOG_PATH="$T/logs" WRANGLER_SEND_METRICS=false CI=1 npm_config_offline=true npm_config_yes=false T="$T" W="$W" /usr/bin/sandbox-exec -D STAGE="$S" -D OLD="$Y" -D PROJECT="/Users/anton/Projects/github/specweave-umb/tidebreak-run" -D CERT="$E" -D CERT_OUT="$L" -D WR_HOME="$HOME/.wrangler" -D WR_PREFS="$HOME/Library/Preferences/.wrangler" -f "$T/compiler.sb" /bin/bash "$T/dry.sh"
python3 "$KIT/inventory.py" "$T" "$T/results/raw.json" > "$T/results/inventory.json"
for f in raw inventory;do
 test ! -e "$E/certified-$f.json"
 cp "$T/results/$f.json" "$E/certified-$f.json"
done
cp "$T/kit-hash.txt" "$T/LABEL.txt" "$E/"
echo "$T" > "$E/CERT_OUT"
echo "Offline package inventory passed"
