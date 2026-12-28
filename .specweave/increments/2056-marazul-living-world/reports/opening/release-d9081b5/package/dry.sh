set -euo pipefail
cd "$W"
for i in rooms site-a site-b; do
 test ! -e "$T/out-$i"
 wrangler deploy --dry-run --config "$W/$i.toml" --outdir "$T/out-$i" > "$T/$i.log" 2>&1 || { echo "$i failed";exit 1; }
done
