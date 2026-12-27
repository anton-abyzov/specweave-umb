set -euo pipefail
E=$(cd "$(dirname "$0")" && pwd)
REV=$(git rev-parse HEAD)
P=$E/$REV-$1
test ! -e "$E/../../release/BASELINE"
test "$(cat "$P/revision")" = "$REV"
test "$(cat "$P/exit")" = "$REV exit 0"
test ! -s "$P/after.txt"
test -z "$(git status --porcelain)"
test -s "$P/dist.sha256"
unset TB_PRIVATE_DIR
exec node "$E/bench.mjs" "$P/dist" "$E/$REV-pictures" 31582 visual
