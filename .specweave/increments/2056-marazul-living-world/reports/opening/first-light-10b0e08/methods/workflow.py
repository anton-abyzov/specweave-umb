from pathlib import Path
import json,sys,shutil
p=Path(sys.argv[1])
e=Path(__file__).parent
rev=(p/'revision').read_text().strip()
shutil.copyfile(e/'validate_frame.py',p/'validate_frame.py')
for file in (e/(rev+'-default')).iterdir():
 d=p/'default-attempt'
 d.mkdir(exist_ok=True)
 shutil.copyfile(file,d/file.name)
for f in ['models.py','finish.sh','adapter.js','adapter.mjs','paired.mjs','audit.py','report.py','page.py','prep.py','bind.py','workflow.py','judgment.txt','visual.txt','short.txt']:
 if (e/f).exists():shutil.copyfile(e/f,p/'methods'/f)

shutil.copyfile(e/'check_near.py',p/'check_near.py')
for file in (e/(rev+'-adapter')).iterdir():
 d=p/'adapter'
 d.mkdir(exist_ok=True)
 shutil.copyfile(file,d/file.name)
