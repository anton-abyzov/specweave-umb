from pathlib import Path
import json,sys,base64,subprocess,html,re
p=Path(sys.argv[1]);e=Path(__file__).parent
T=Path('/Users/anton/.agents/skills/html-report/template.html').read_text()
html1=T[:T.index('  <dl class="props">')].replace('REPORT TITLE','Marazul · First light').replace('</style>',"""
.report{margin:auto;padding:14px 12px 24px;max-width:850px}
.report p,h1,h2{font-family:var(--r-sans)}
h1,h2{font-weight:620} h1{font-size:27px;margin:12px 0 8px}
h2{font-size:19px;margin-top:24px}
.report p{font-size:15.5px;line-height:1.5}
figcaption{line-height:1.45} .shots{gap:11px}
small{color:var(--r-muted)} .stamp{display:flex;gap:10px;align-items:center}
.num{font-variant-numeric:tabular-nums} a{color:var(--r-fg)}
:focus-visible{outline:2px solid var(--ring,#6691dd);outline-offset:3px}
.meter{display:flex;gap:3px;height:14px;margin-top:12px}
.meter div{flex:1;border-radius:3px;background:var(--chart-1,#329a88)}
.meter div+div{background:var(--chart-2,#d89546)}
.labels{display:flex;justify-content:space-between;font-size:13px;gap:6px;margin:5px 0 14px}
#shots img{cursor:zoom-in}.links{line-height:1.9;font-size:14px;margin-top:12px}
@media(max-width:490px){.report{padding:8px 5px 20px}th,td{font-size:12.2px;padding-right:4px}h1{font-size:24px}}
</style>""")
def a(f,s):return f'<a href="{p/f}">{html.escape(s)}</a>'
def thumb(path,label,wide=False):
 f=p/path
 work=e/'thumbs'/('wide-' if wide else 'pair-')
 dest=work.with_name(work.name+f.parent.name+'-'+f.stem+'.jpg')
 if not dest.exists() or dest.stat().st_mtime<f.stat().st_mtime:
  subprocess.run(['sips','--resampleWidth','940' if wide else '680','-s','format','jpeg','-s','formatOptions','89',str(f),'--out',str(dest)],check=True,stdout=subprocess.DEVNULL)
 data=base64.b64encode(dest.read_bytes()).decode('ascii')
 return f'<figure><img src="data:image/jpeg;base64,{data}" alt="{html.escape(label)}"><figcaption>{html.escape(label)}</figcaption></figure>\n'
def pair(before,after,a,b):
 return '<div class="shots">'+thumb(before,a)+thumb(after,b)+'</div>\n'
def detail(title,body):return '<details><summary>'+title+'</summary>'+body+'</details>\n'
checks=json.loads((p/'checks.json').read_text())
rows={r['check']:r for r in checks}
def log(k):return (p/'checks'/rows[k]['log']).read_text()
cloth=re.search(r'full [.\d]+ units \(([.\d]+) ms\)',log('cloth')).group(1)
crowd=re.search(r'40 people take [.\d]+ units a step \(([.\d]+) ms',log('people/crowd')).group(1)
c=rows['cloth']['median_pct'];u=rows['people/crowd']['median_pct']
nonfilm=int(re.search(r'non-film bytes (\d+)',log('build')).group(1))/1000000
shots={x.stem for x in (p/'pictures').glob('*.png')}
body=html1+"""<div class="stamp"><span class="pill warn">Release held</span><small>Marazul · December 25, 2026 · 10b0e08</small></div>
<h1>The first frame at the café</h1>
"""
if 'title' in shots:
 body+=pair('previous/06c2918/title.png','pictures/title.png','06c2918 · First draw, missing table','10b0e08 · First draw after the camera fix')
 body+=f"""<p>{html.escape((e/'short.txt').read_text().strip())}</p>"""
 body+=detail('See the earlier baseline and the full first frame',thumb('previous/after-title.jpg','7ea96ea · Earlier title, captured on a subsequent draw',True)+thumb('pictures/title.png','10b0e08 · At menu readiness',True))
comparisons=''
for prev,now,name in [('timing-day','day','Daylight car'),('timing-water','water','Light across the bay')]:
 if now in shots:comparisons+=pair('previous/'+prev+'.jpg',('adapter/' if now=='day' else 'pictures/')+now+'.png','7ea96ea · '+name,'10b0e08 · '+name)
comparisons+=pair('pictures/day.png','adapter/street.png','Rejected · Player still at sea, remote camera uses distant mesh','Accepted · First player frame on foot, finest model selected')
if (p/'adapter/skyline.png').exists():comparisons+=thumb('adapter/skyline.png','Meridian across the bay',True)
if comparisons:body+=detail('Compare the car and bay',comparisons+'<p>The close cars share a camera pose. The new shot uses a verified near model. Paint, traffic, waves and weather differ. The first attempt used the wrong vehicle detail level because the player stayed at sea.</p>')
stills=''.join(thumb('pictures/'+f+'.png',label) for f,label in [('opening','First story shot'),('boat','After skip'),('wake','Wake under throttle'),('skyline','Coral Strip waterfront')] if f in shots)
if stills:body+=detail('Story, wake and skyline',f'<div class="shots">{stills}</div><p>The story uses simulated input and fixed steps. The wake and skyline use staged cameras.</p>')
body+=f"""<h2>What can wait until after the title</h2>
<div class="meter" role="img" aria-label="Of 52 vehicle model files, 26 load before the title and 26 queue afterwards."><div></div><div></div></div>
<div class="labels"><span>26 before the title</span><span>26 after the title</span></div>
<p>The deferred half of the files accounts for 6.38 MB of 45.50 MB. Nearby cars retain both fine levels. The renderer prepares the lighthouse and boat before play and starts work on cloud and water shaders while the city loads.</p>
<details><summary>File counts and limits</summary>
<table><thead><tr><th>Stage</th><th class="num">Model files</th></tr></thead><tbody><tr><td>Initial</td><td class="num">26</td></tr><tr><td>Queued</td><td class="num">26</td></tr></tbody></table>
<p>Counts cover 14 drivable vehicles. File counts cannot predict time saved. At {nonfilm:.2f} MB without films, the build exceeds the 220 MB limit.</p></details>
<h2>Release still needs a clean run</h2>
<p>The previous build missed every timing gate on SwiftShader. Release owns the new measurements. The WebGL2 pictures were captured separately. A WebGPU picture remains unverified.</p>
<table><thead><tr><th>Measure</th><th class="num">7ea96ea</th><th class="num">CPU</th><th class="num">Target</th></tr></thead><tbody>
<tr><td>Confirm focus</td><td class="num">354.355 s</td><td class="num">14.67%</td><td class="num">≤10 s</td></tr>
<tr><td>Move</td><td class="num">21.490 s</td><td class="num">55.47%</td><td class="num">≤1 s</td></tr>
<tr><td>Frame p95</td><td class="num">9098.4 ms</td><td class="num">57.15%</td><td class="num">≤16.7 ms</td></tr>
<tr><td>Frame p99</td><td class="num">9098.4 ms</td><td class="num">57.15%</td><td class="num">≤33.3 ms</td></tr>
<tr><td>Worst play task</td><td class="num">9096 ms</td><td class="num">57.15%</td><td class="num">≤100 ms</td></tr>
</tbody></table>
<small>Median host CPU per interval. Only seven frame intervals after movement began. Input stopped after 9.69 cm.</small>
<h2>Cloth and crowd checks</h2>
<p>The coat matched the original solver on all 1,800 steps. It passed on a quiet machine. Paired runs found no material speedup. The absolute limits remain in force beside the load-adjusted checks.</p>
<table><thead><tr><th>10b0e08</th><th class="num">Median</th><th class="num">CPU</th><th class="num">Limit</th></tr></thead><tbody>
<tr><td>Full coat</td><td class="num">{cloth} ms</td><td class="num">{c}%</td><td class="num">&lt;0.6 ms</td></tr>
<tr><td>40 people</td><td class="num">{crowd} ms</td><td class="num">{u}%</td><td class="num">&lt;3 ms</td></tr>
</tbody></table>
<p>{html.escape((e/'judgment.txt').read_text().strip())}</p>
<div class="links">{a('report.md','Full report')} · {a('trace.md','Timing guide')} · {a('checks.json','Test results')} · {a('previous/release-timing.md','Release baseline')} · {a('pictures/marks.jsonl','Capture log')}</div>
</article></body></html>"""
(p/'review.html').write_text(body)
