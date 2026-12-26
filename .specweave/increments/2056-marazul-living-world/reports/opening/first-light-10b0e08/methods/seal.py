from pathlib import Path
import hashlib,sys
q=Path(sys.argv[1])
assert (q/'revision').is_file() and (q/'report.md').is_file()
f=q/'evidence.sha256'
files=sorted(p for p in q.rglob('*') if p.is_file() and p!=f)
for p in files:
 if p.stat().st_size>50000000:raise RuntimeError(p)
f.write_text(''.join(hashlib.sha256(p.read_bytes()).hexdigest()+'  '+str(p.relative_to(q))+'\n' for p in files))
print(len(files))
