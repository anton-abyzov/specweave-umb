set -eu
P=$1
here=$(dirname "$0")
run="$here/../resume/run.sh"
R=$(cat "$P/revision")
base="$here/../../.."
S=$(cd "$base/release-${R:0:10}" && pwd -P)
test "$R" = "$(cat "$S/REV")"
test "$R" = "$(cat "$HOME/.specwithcode/m4/evidence/tidebreak-scenes-${R:0:10}/checked-package")"
test -z "$(git status --porcelain)"
test "$(git rev-parse HEAD)" = "$R"
export TB_CHECK_EXTRA_SCAN="$S/site/dist-b"
printf '%s\n' "$TB_CHECK_EXTRA_SCAN" > "$P/package-path"
node -e 'for(let s of Object.keys(require("./package.json").scripts)) if(s=="typecheck" || (s.startsWith("check:")&&s!="check:all")) console.log(s.replace("check:",""))' > "$P/available"
printf '%s\n' 'ui (headless browser)' 'units (headless browser)' > "$P/not-run"
rc=0
bash "$run" "$P" typecheck rivals || rc=1
for route in side east west; do
 mkdir "$P/$route"; cp "$P/revision" "$P/$route/revision"
 TB_ROUTE=$route bash "$run" "$P/$route" net/journey &
 jobs="${jobs:-} $!"
done
bash "$run" "$P" story & jobs="$jobs $!"
bash "$run" "$P" leads net & jobs="$jobs $!"
bash "$run" "$P" seat models assets air render films scenes lock core layout private audio water city ai combat mission & jobs="$jobs $!"
mkdir "$P/players"; cp "$P/revision" "$P/players/revision"
TB_SEAT_PLAYERS=1 bash "$run" "$P/players" seat || rc=1
mkdir "$P/packed"
cp "$P/revision" "$P/packed/revision"
TB_VEHICLES="$TB_CHECK_EXTRA_SCAN/models/vehicles/manifest.json" TB_MODELS_PUBLIC="$TB_CHECK_EXTRA_SCAN" TB_SEAT_PLAYERS=1 bash "$run" "$P/packed" seat || rc=1
bash "$run" "$P" push repeat || rc=1
TB_CAR_LOG="$P" bash "$run" "$P" people cars cloth || rc=1
for pid in $jobs; do wait "$pid" || rc=1; done
grep -E '^contact: all parts ok in' "$P/people.log" > "$P/contact-receipt" || rc=1
exit "$rc"
