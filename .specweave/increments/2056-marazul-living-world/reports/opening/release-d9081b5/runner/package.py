from pathlib import Path
import subprocess,os
D=Path(os.environ['S'])
t=D/'release-final'
rev=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
assert not subprocess.check_output(['git','status','--porcelain'])
assert subprocess.run(['git','merge-base','--is-ancestor','b750f7d',rev]).returncode==0
r=D/('release-'+rev[:10])
e=Path.home()/'.specwithcode/m4/evidence'/('tidebreak-scenes-'+rev[:10])
assert not r.exists() and not e.exists()
r.mkdir();e.mkdir()
(r/'REV').write_text(rev+'\n')
(e/'HOLD').write_text('Physical integration only. Uncertified. No upload or deploy.\n')
for f in ['env.sh','build.sh','steps.py']:
 s=(t/f).read_text().replace(str(t),str(r)).replace('tidebreak-scenes-final-dec25',e.name).replace(str(D/'lanes/scenes'),str(Path.cwd()))
 if f=='build.sh':
  a=s.index('assert media==');b=s.index('\n',a)
  s=s[:a]+"""allowed={'voices/opening.mp3','voices/the_log.mp3','voices/street.mp3',
         'films/opening/2.mp4','films/opening/4.mp4','films/opening/5b.mp4','films/opening/8c.mp4','films/opening/9b.mp4',
         'films/the_log/1.mp4','films/the_log/7.mp4'}
assert media==allowed,media^allowed
assert all(live[k]==sha(S/'game/public'/k) for k in allowed)
(E/'media.sha256').write_text(''.join(f'{live[k]}  {k}\\n' for k in sorted(media)))"""+s[b:]
  s=s.replace('cp -cR "$L/node_modules"', 'test -d "$L/node_modules"; test ! -L "$L/node_modules"; cp -cR "$L/node_modules"')
 (r/f).write_text(s)
(r/'HOLD').write_text((e/'HOLD').read_text())
print(r)
