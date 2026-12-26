. "$(dirname "$0")/env.sh"
test ! -e "$S/game"; test ! -e "$S/site"; test ! -e "$E/revision"
test ! -e "$E/round.log"
mkdir game site
git -C "$L" archive $REV | tar -x -C game; test -d "$L/node_modules"; test ! -L "$L/node_modules"; cp -cR "$L/node_modules" game/node_modules
(cd game; nice -n 10 ./node_modules/.bin/vite build && node tools/share-images.mjs) > "$E/build.log" 2>&1 || { tail -30 "$E/build.log"; exit 1; }
cp "$Y/site/site.mjs" "$Y/site/site.toml" "$Y/site/http-check.mjs" "$Y/site/room.mjs" site/; cp -cR "$Y/site/dist" site/dist
sed "s#^main = .*#main = \"$S/game/server/worker.mjs\"#" "$Y/site/rooms.toml" > site/rooms.toml
python3 - <<'PY' | tee "$E/package.log"
import hashlib,os,shutil
from pathlib import Path
S,E,Y,YE=(Path(os.environ[k]) for k in ('S','E','Y','YE'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
old={k:v for v,k in (l.split('  ',1) for l in (YE/'hosted.sha256').read_text().splitlines())}
d,n=S/'site/dist',S/'game/dist'
oldgame=Y/'game/dist'; og={str(p.relative_to(oldgame)) for p in oldgame.rglob('*') if p.is_file()}
assert {str(p.relative_to(d)):sha(p) for p in d.rglob('*') if p.is_file()}==old,'baseline differs from the live inventory'
classic=set(old)-og; assert len(classic)==137,len(classic)
new={str(p.relative_to(n)) for p in n.rglob('*') if p.is_file()}
assert not new&classic,new&classic
for k in og:(d/k).unlink()
for k in new:
    (d/k).parent.mkdir(parents=True,exist_ok=True); shutil.copyfile(n/k,d/k)
h=(n/'index.html').read_text(); assert h.count('<script type="module"')==1
r="""<script>if (/^#[a-g0-9][a-f0-9]{5}$/i.test(location.hash) && !new URLSearchParams(location.search).has('room')) location.replace('/classic'+location.search+location.hash)</script>
  <script type="module\""""
(d/'index.html').write_text(h.replace('<script type="module"',r))
def redirect(x): return x[x.index('<script>if (/^#'):x.index('</script>',x.index('<script>if (/^#'))]
assert redirect((d/'index.html').read_text())==redirect((Y/'site/dist/index.html').read_text())
live={str(p.relative_to(d)):sha(p) for p in d.rglob('*') if p.is_file()}
assert not any(p.is_symlink() for p in d.rglob('*'))
assert set(live)==classic|new and all(live[k]==old[k] for k in classic)
media={k for k in live if k.endswith(('.mp3','.mp4')) and k not in classic}
allowed={'voices/opening.mp3','voices/the_log.mp3','voices/street.mp3',
         'films/opening/2.mp4','films/opening/4.mp4','films/opening/5b.mp4','films/opening/8c.mp4','films/opening/9b.mp4',
         'films/the_log/1.mp4','films/the_log/7.mp4'}
assert media==allowed,media^allowed
assert all(live[k]==sha(S/'game/public'/k) for k in allowed)
(E/'media.sha256').write_text(''.join(f'{live[k]}  {k}\n' for k in sorted(media)))
assert not any(k.startswith(('private/','music/','.')) or k.endswith(('.map','.blend')) for k in live)
big=max((p.stat().st_size,str(p.relative_to(d))) for p in d.rglob('*') if p.is_file()); assert big[0]<25*1024*1024,big
assert not any(b'/Users/' in (d/k).read_bytes() for k in new if k.endswith(('.js','.html','.json','.css')))
delta=sorted(k for k in live.keys()|old.keys() if live.get(k)!=old.get(k))
(E/'hosted.sha256').write_text(''.join(f'{live[k]}  {k}\n' for k in sorted(live))); (E/'delta.txt').write_text('\n'.join(delta)+'\n')
print(len(live),'files,',len(classic),'identical Classic,',len(new),'Marazul,',len(delta),'changed paths, largest',big, 'total MB',round(sum(p.stat().st_size for p in d.rglob('*') if p.is_file())/1e6)); print('PASS')
PY
grep -qx PASS "$E/package.log"
printf '%s\n' "$REV" > "$E/revision.tmp"
mv "$E/revision.tmp" "$E/revision"
