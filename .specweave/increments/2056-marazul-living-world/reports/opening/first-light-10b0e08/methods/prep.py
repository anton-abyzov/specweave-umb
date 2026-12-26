from pathlib import Path
import sys,shutil
p=Path(sys.argv[1])
e=Path(__file__).parent
old='06c29189dfae15471c3b5ed145c306dffe0f8c34'
for file in ['title.png','source.jsonl','system.jsonl','marks.jsonl']:
 shutil.copyfile(e/(old+'-pictures')/file,p/'previous/06c2918'/file)
for file in ['first-probe.js','first-server.mjs']:
 shutil.copyfile(e/file,p/'previous/06c2918'/file)
