from pathlib import Path
import sys,json,hashlib
e=Path(__file__).parent
q=Path(sys.argv[1]); rev=(q/'revision').read_text().strip()
i=e/(rev+'-integration')
at=(e/'run.sh').stat().st_mtime_ns//1000000
overlap=[]
for w in sorted(i.rglob('windows.txt')):
 for row in w.read_text().splitlines():
  k,a,b,exitcode=row.split()
  if int(a)<=at<=int(b):overlap.append(k)
assert overlap==['rivals'],overlap
assert (e/'current-run.sha256').read_text().split()[0]==hashlib.sha256((e/'run.sh').read_bytes()).hexdigest()
(q/'methods/integration-run.sh').write_bytes((e/'integration-run.sh').read_bytes())
(q/'checks/runner.json').write_text(json.dumps({'modified':at,'overlap':overlap,'revision':rev,'rerunDigest':hashlib.sha256((e/'run.sh').read_bytes()).hexdigest(),'error':(i/'wrapper.log').read_text().splitlines()[1]},indent=2)+'\n')
