set -euo pipefail
D=$(cd "$(dirname "$0")" && pwd)
G=/Users/anton/Projects/github/specweave-umb/tidebreak-run/game
CLI=/Applications/Persi.app/Contents/Resources/cli/persi
rev=$(git rev-parse HEAD)
P=$D/$rev-$1
mkdir "$P"
test ! -s "$P/revision"
test -z "$(git status --porcelain)"
test ! -e "/Users/anton/.specwithcode/m4/scratch/2026-12-25-tidebreak-campaign/release/BASELINE"
test -d "$HOME/.specwithcode/verify/game/node_modules"
node -e "const fs = require('node:fs');const h=require('node:crypto').createHash('sha256').update(fs.readFileSync('package-lock.json')).digest('hex');if(h!==JSON.parse(fs.readFileSync(process.env.HOME+'/.specwithcode/verify/game/.git/specwithcode-verify.json')).lockfileHash)process.exit(1); console.log(h)" > "$P/lockfile"
git -C "$G" fetch -q --no-tags "$PWD" refs/heads/lane/physical:refs/heads/lane/physical
export npm_config_offline=true npm_config_yes=false TB_SEAT_TRACE=1
unset TB_PRIVATE_DIR
copy=$("$CLI" checks copy "$G" --ref "$rev")
cd "$copy"
test "$(git rev-parse HEAD)" = "$rev"
test -z "$(git status --porcelain)"
echo "$rev" > "$P/revision"; uptime > "$P/load.log"
shift
result=0
"$CLI" checks run --label "Marazul physical release ${rev:0:7}" --expect-ref "$rev" -- bash "$D/$1.sh" "$P" "${@:2}" || result=$?
test "$(git rev-parse HEAD)" = "$rev"
git status --porcelain > "$P/after.txt"; test ! -s "$P/after.txt"
echo "$rev exit $result" | tee "$P/exit"
exit "$result"
