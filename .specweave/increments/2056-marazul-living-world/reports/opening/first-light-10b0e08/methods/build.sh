set -eu
P=$1
test ! -e "$P/dist"
node_modules/.bin/vite build --outDir "$P/dist"
( cd "$P"; node "$OLDPWD/tools/share-images.mjs" )
python3 -B - "$P" <<'PY'
from pathlib import Path
from hashlib import sha256
import sys
p=Path(sys.argv[1]);d=p/'dist'
files=sorted(f for f in d.rglob('*') if f.is_file())
assert not any('private' in f.relative_to(d).parts for f in files)
(p/'dist.sha256').write_text(''.join(sha256(f.read_bytes()).hexdigest()+'  '+str(f.relative_to(d))+'\n' for f in files))
print('files',len(files),'total bytes',sum(f.stat().st_size for f in files),'non-film bytes',sum(f.stat().st_size for f in files if 'films' not in f.relative_to(d).parts))
PY
