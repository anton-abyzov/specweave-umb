set -euo pipefail
rev=$(git rev-parse HEAD)
test "$rev" = "$newrev"
test "$rev" = "$(cat "$out/checks/revision")"
test -z "$(git status --porcelain)"
test "$(git -C "$G" rev-parse lane/physical)" = "$rev"
echo "$rev"
node --version
bash "$V/build.sh" "$rev-rebuild"
test "$rev" = "$(git rev-parse HEAD)"
test -z "$(git status --porcelain)"
python3 - "$out" "$V/$rev-rebuild/dist" <<'PY'
import sys,hashlib,json
from pathlib import Path
root,d=map(Path,sys.argv[1:3])
exact={p:h for h,p in (l.split('  ',1) for l in (root/'candidate.sha256').read_text().splitlines())}
rebuild={str(f.relative_to(d)):hashlib.sha256(f.read_bytes()).hexdigest() for f in d.rglob('*') if f.is_file()}
assert exact==rebuild,[(k,exact.get(k),rebuild.get(k)) for k in exact.keys()|rebuild.keys() if exact.get(k)!=rebuild.get(k)][:5]
print('All',len(exact),'file hashes reproduced from the clean game revision.')
PY
