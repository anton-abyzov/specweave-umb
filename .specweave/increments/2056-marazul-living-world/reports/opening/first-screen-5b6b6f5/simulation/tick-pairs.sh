set -eu
base=$V/../../release-d9081b5696/game
candidate=$PWD
oldrev=$(cat "$base/../REV")
test "$oldrev" = d9081b56961c8c06b2d94bef437dcf9a7508bac2
test "$(git rev-parse HEAD)" = "$newrev"
test -z "$(git status --porcelain)"
python3 - "$base" "$oldrev" <<'PY'
import subprocess,pathlib,sys,hashlib
r=pathlib.Path(sys.argv[1]);n=0
for row in subprocess.check_output(['git','ls-tree','-r',sys.argv[2],'--','src','public/motion','public/models/vehicles/manifest.json','package-lock.json']).decode().splitlines():
 meta,f=row.split('\t')
 data=(r/f).read_bytes()
 assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==meta.split()[-1],f
 n+=1
print(n,'unchanged baseline inputs')
PY
for variant in base candidate candidate base base candidate;do
 if [ "$variant" = base ];then cd "$base"; export REVISION=$oldrev;else cd "$candidate";export REVISION=$newrev;fi
 node --import tsx "$V/paired.mjs" >> "$V/tick-pairs.jsonl"
done
