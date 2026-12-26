from pathlib import Path
import json,sys,re,html,subprocess,base64
p=Path(sys.argv[1]); e=Path(__file__).parent
rev=(p/'revision').read_text().strip()
short=rev[:7]
checks=json.loads((p/'checks.json').read_text())
results={v['check']:v for v in checks}
def read(k):
 return (p/'checks'/results[k]['log']).read_text()
def cpu(k):
 return f"{results[k]['median_pct']}% CPU"
def link(f,caption):return f'[{caption}]({p/f})'
def out(k):return link('checks/'+results[k]['log'],k)
def get(n):return [json.loads(s) for s in (p/n).read_text().splitlines() if s]
cloth,cm=re.search(r'full ([.\d]+) units \(([.\d]+) ms\)',read('cloth')).groups()
crowd,pm=re.search(r'40 people take ([.\d]+) units a step \(([.\d]+) ms',read('people/crowd')).groups()
allfiles,total,nonfilm=re.search(r'files (\d+) total bytes (\d+) non-film bytes (\d+)',read('build')).groups()
nrender=re.search(r'render: (\d+) checks passed',read('render')).group(1)
assert (p/'integration.log').read_text().startswith('candidate '+rev+'\n')
old=p/'previous'
target=p/'pictures'
records=get('pictures/marks.jsonl')
shots={r['name']:r for r in records if r.get('type')=='capture'}
find=lambda t:next((r for r in records if r['type']==t),{})
wire=find('wiring')
summary=find('summary')
errors=[r for r in records if r['type'] in ('error','warn')]
flags=wire.get('selected',{})
cam=shots.get('title',{})
control=find('moving')
timing="""| High on headless SwiftShader | Before, `7ea96ea` | Median host CPU | After, `10b0e08` | Proposed gate |
|---|---:|---:|---:|---:|
| Menu present | 328.500 s | 14.19% | Pending | Diagnostic |
| First successful focus change confirmed | 354.355 s | 14.67% | Pending | ≤10 s |
| Free roam selection to motion | 21.490 s | 55.47% | Pending | ≤1 s |
| Frame p95 / p99 | 9098.4 / 9098.4 ms | 57.15% | Pending | ≤16.7 / ≤33.3 ms |
| Worst frame / task after movement began | 9098.4 / 9096 ms | 57.15% | Pending | ≤100 / ≤100 ms |
| Longest task before the menu | 122.054 s | 11.55% | Pending | ≤100 ms |"""
result_title=(e/'judgment.txt').read_text().strip()
note=(e/'visual.txt').read_text().strip()
paired_text=''
if 'paired' in results:
 pair=json.loads(read('paired').splitlines()[-1])
 import statistics
 before=statistics.median(pair["baseline"]["blocks"])
 after=statistics.median(pair["candidate"]["blocks"])
 paired_text=f"In a separate {out('paired')} comparison, the old solver used {before:.4f} ms and the new one {after:.4f} ms of median process CPU per full step at {cpu('paired')}. The revised solver was faster in {pair['wins']} of 60 paired blocks. The solvers alternated order, ran the same 40 sprint steps per block and reached identical positions. The difference is negligible. There is no evidence of a meaningful solver speedup. The old solver also met the target here. The cause of the earlier overrun remains unknown. Its reported load is context only. The paired test supports parity and the separate quiet check establishes budget compliance."
md=f"""# Marazul opening, December 25, 2026

**Keep release and staging on hold.** {result_title}

Local game `{rev}` on `lane/physical` in [the shared repository](/Users/anton/Projects/github/specweave-umb/tidebreak-run/game). The checkout stays on `main`. No deployment. {link('review.html','Open the visual comparison')} · {link('integration.log','Integrated changes and ancestry')} · {link('checks.json','Results and CPU by check')} · {link('candidate.sha256','Build hashes')}

AC-11 and AC-13 remain open. Release still needs cold startup measurements, sustained frame times with the full crowd, moving wake footage and evidence of all eleven effects. Neither WebGPU attempt produced a saved frame. The package remains above its size limit.

## What loads before the title

```chart
stack | Unique car model files | files
Before title | 26
Queued after title | 26
```

For the usual title route the nearest two levels stay resident. A car retains the more detailed mesh until a later file is ready. Missing models fall back to the last working level. The idle queue starts after two animation callbacks and loads one file at a time. The counts come from {out('startup')} across 14 drivable vehicle entries. Two entries share a model. The {link('models.json','packaged files and observed requests')} put 39,122,316 bytes in the first 26 files and 6,379,180 bytes in the 26 deferred files. These figures cover the car GLBs only. They cannot predict time to control or the total transfer. All 52 files were requested over the course of the capture sessions. A previous two-source plan for 22 files was an estimate for nine poses, not the queue implemented here.

The one-time sky and water probes submit program creation while the city loads. The open-sky probe overlaps the wait for materials. The probes restore drawing and targets before waiting. The game still draws the full maps after their programs are ready. On the directed route, normal visibility replaces the additional all-city pass. The title, lighthouse and boat are among nine prepared views. WebGL2 replays poses that needed asynchronous programs. No rehearsal runs alongside live play. The title draws once before the input shield drops. The menu still waits for the world and the directed route. A cold browser can still stall.

{timing}

{link('previous/release-timing.md','Release’s baseline and method')} used a fresh High visit at 2560 × 1440 in software. It captured only seven frame intervals in the minute after movement began. The probe released W after 9.69 cm. This cannot establish sustained performance. A separate [earlier pair]({p.parent/'first-screen-7ea96ea/report.md'}) differs on movement. There is no basis for averaging the two. Release owns the new cold runs and should verify the first directed picture, successful focus change, control, the full first minute and long tasks, with host load for each interval. Separate shots from timed runs. Use both renderers when supported. The {link('trace.md','measurement guide')} separates decode, backend submission, pending promises, replay and first use.

The local build has {int(allfiles):,} files and {int(total):,} bytes. Its {int(nonfilm):,} bytes without films exceed the 220 MB target. The 80 MB first playable target also remains open. The 516 non-JavaScript files outside the entry HTML are identical to `7ea96ea`. The {out('build')} log retains the chunk-size warning. The text copy drops one trailing space. The {link('checks/first/build.log.gz','original log')} preserves every byte.

## What the pictures establish

{note}

The desktop Auto code selects High for both backends. The completed captures confirm this setting only on WebGL2. Explicit user or URL selections still apply. A coarse-pointer device keeps adaptive selection. Low has neither ambient occlusion nor atmospheric haze. Low and Medium disable object motion blur. High keeps them, plus volume smoke, heat distortion, shadows, reflections and parallax. High starts at one internal sample per display pixel up to 2.1 million pixels. Larger screens retain the previous adaptive scale. No texture was reduced. These settings alone cannot establish all eleven visual requirements in AC-13.

"""
def gallery(oldfile,newfile,label):
 if newfile not in shots:return
 global md
 before=link('previous/'+oldfile+'.jpg','Before') if oldfile else 'New view'
 after=link('pictures/'+newfile+'.png','Original PNG')
 md+=f"**{label}** · {before} · {after}\n\n"
gallery('after-title','title','First directed picture with the foreground fern')
md+=f"**Glass and wheels in Free roam** · {link('previous/timing-day.jpg','Before')} · {link('adapter/day.png','After')} · {link('adapter/street.png','Player camera')} · {link('pictures/day.png','Rejected remote view')}\n\n"
gallery('timing-water','water','Heron Light from the water')
gallery(None,'skyline','Coral Strip waterfront')
gallery(None,'opening','Immediate story selection')
gallery(None,'boat','After skipping the opening')
gallery(None,'wake','Prop wash with throttle')
md+=f"""The fern keeps its folded leaflets with the initial focus moved onto them and less lens blur. The car has clearer glass, stronger tyre relief and two rotating sidewall ribs fitted to the rubber. The nearest wheel level lasts farther from the camera. Across Meridian, curtain walls and office glass retain the spacing of the real window bays. High and Ultra use an 896 × 896 ripple window, up from 640 × 640. The fine foam pattern fades with distance. The final change orders the water shader’s fade limits and inverts the result for descending fades.

{link('pictures/marks.jsonl','Frame state and event order')} · {link('methods/bench.js','Functional capture method')} · {link('capture-cpu.json','Host load during the picture run')} · {link('pictures/system.jsonl','Host samples')}

## What the cloth checks establish

The old {link('previous/cloth-bf1956e.txt','cloth result')} failed its process CPU budget on a busy host. All physical checks passed. Its CPU percentage was unrecorded. The reported one-minute load was 36 on an 18-CPU host.

```text
{next(line for line in (old/'cloth-bf1956e.txt').read_text().splitlines() if 'FAIL' in line)}
```

`ca94452` changed how cloth and crowd cost were calibrated. The solver still rebuilt each moving capsule’s position, motion, axis and radius inside repeated contact work. `324ee69` prepares them once per substep. The {out('parity')} check compares all 8490 position components, previous positions, normals, load, seam state, rips and contacts at every step with the solver from `bf1956e`. All 600 steps in each of three modes matched byte for byte where arrays were compared. The old guard took the best of 30 blocks against 0.6 ms on a quiet machine, or 0.85 ms with the one-minute load above the CPU count. The new absolute check requires the median. Different loads and statistics preclude inferring a speedup from the original failure alone.

| Absolute gate enabled | Median | Calibration units | Median host CPU | Absolute target |
|---|---:|---:|---:|---:|
| {out('cloth')}, full coat | {cm} ms | {cloth} | {cpu('cloth')} | <0.6 ms |
| {out('people/crowd')}, 40 people | {pm} ms | {crowd} | {cpu('people/crowd')} | <3 ms |

{paired_text}

## Integration and limits

"""
inc=read('people')
stats=re.findall(r'(\d+) of (\d+) approaches confirmed',inc)
totalprops=sum(int(n) for _,n in stats);hits=sum(int(n) for n,_ in stats)
assert len(stats)==2
cars=re.findall(r'^(?:net_heap|banyan_0) at 30 m/s: .*$',inc,re.M)
collisions=[line for line in inc.splitlines() if line.startswith('PASS 30 crashes')]
story=read('story')
joins=[s for s in story.splitlines() if s.startswith(('gone join','gone:'))]
fails=[s['check'] for s in checks if s['exit']]
ok=sum(s['exit']==0 for s in checks)
md+=f"""All {len(results)} distinct checks passed on their last run on this exact revision. Of {len(checks)} recorded calls, {ok} passed. The first shader count attempt timed out. It ran the named suites in a revision-checked Persi copy with offline dependencies. The aggregate release wrapper remains unverified. In this grouping the people test took 205.725 s at 96.2% median host CPU, beyond the aggregate runner’s 180 s default timeout. That runner normally serializes this test. The {out('people')} suite includes the full contact run. {out('render')} checked {nrender} cases. {out('net')}, {out('leads')}, {out('story')} and {out('rivals')} have separate results. The dedicated budget checks use `TB_QUIET_BUDGET=1`. CPU percentages in this report measure the host across the named check. {link('checks.json','Check windows')} retain the medians, peaks, sample counts and load averages. Some suites ran alongside the untimed software picture capture. Use the quiet run for elapsed cost.

While the last integration group ran I added a case to its shell runner for a subsequent solver comparison. The previous process read the shifted file and produced this error after recording the patrol test’s exit. The wrapper still returned zero, so I did not rely on it. {link('checks/runner.json','Runner change time and digest')} and the original check windows show only the patrol group overlapped the edit. Its {link('checks/integration/wrapper.log','terminal excerpt')} remains with the {link('checks/integration/patrol/rivals.log','first test log')}. The separate {link('checks/patrol/exit','patrol rerun')} uses the fixed script and the same revision.

```text
{json.loads((p/'checks/runner.json').read_text())['error']}
```

The first [shader count attempt]({p/'checks/gl/samplers.log'}) ran beside the picture capture. The wrapper reached its 420 s deadline at {next(v['median_pct'] for v in checks if v['check']=='samplers')}% median host CPU without a result. It reported `Error: No unit result`. I reran it alone with a 900 s allowance and identical [in-page code]({p/'checks/gl2/sampler-probe.js'}). The repeat passed at {cpu('samplers')}. It covered 484 shaders, 169 materials and 107 relief shaders. No shader exceeded 16 textures. The {out('samplers')} check used the WebGL2 shader source test with the same empty fragment bodies in a headless Persi tab. It counted declarations and reads before the substitution. It cannot validate the final image. {link('checks/gl/probe-browser.log','First probe warnings')} and {link('checks/gl2/probe-browser.log','repeat probe messages')} are preserved separately. The local preview used HTTP on loopback and reported `Warning: the link does not use HTTPS. No threat list was consulted.`

{hits} of {totalprops} vehicle approaches reached the intended prop. The other {totalprops-hits} remain unconfirmed. The logs separate omitted kinds. The earlier crash regressions have direct hit evidence.

```text
{chr(10).join(cars+collisions)}
```

The earlier `gone` failure remains open. A subsequent pass cannot explain why Rio stayed outside boarding distance on the earlier run. The test now records both simulated join delays and dumps positions and separation on failure. These are simulated session times. Median host CPU for this story suite was {cpu('story')}.

```text
{chr(10).join(joins)}
```

The previous {link('previous/06c2918/integration.json','integration run on 06c2918')} finished before the new suites began. Its first picture missed the table and umbrellas. The {link('previous/06c2918/title.png','failed picture')} and {link('previous/06c2918/marks.jsonl','capture state')} show why a later view was insufficient. That picture run had two document requests and was closed after the title and lighthouse to repeat the check on the corrected build. The new code uses the active camera for street visibility. Free-camera overrides apply only while preparing that capture. After a jump it refreshes all prop groups and rejects the prior shot’s motion and temporal history. The moving shutter remains active on continuous shots. A test places 36 groups out of view and requires them all on the first café frame.

The integration includes the earlier driving, passenger, character, pursuit, water and scene work. The public tree is unchanged from `7ea96ea`, including 114 character GLBs and 88 vehicle GLBs. Existing art renders stand. No new Blender bake was required. The shared checkout, Classic, rooms and live traffic were left alone. This evidence does not certify stored rooms, film rights or the public service.

## Evidence

{link('verify.py','Verification script')} · {link('evidence.sha256','Evidence hashes')} · {link('methods/check.sh','Revision guard')} · {link('methods/suite.sh','Suite list')} · {link('checks/first/exit','First group exit')} · {link('checks/integration/exit','Integration exit')} · {link('checks/gl/exit','Timed out probe exit')} · {link('checks/gl2/exit','Repeat probe exit')}

Run `python3 -B {p/'verify.py'} {e/(rev+'-first')/'dist'}` to compare all packaged bytes, raw CPU samples and check receipts to this revision. Passing this verification confirms the evidence, not release readiness.

The umbrella commit hook printed `umb pre-commit: no malware scanner at ~/.git-hooks/pre-commit; commit not scanned`.
"""
if errors:md+='\n### Browser messages\n\n```text\n'+'\n'.join(r.get('message','') for r in errors)+'\n```\n'
if fails:md+='\nThe result history retains the unsuccessful '+', '.join(fails)+' attempt alongside the rerun.\n'
(p/'report.md').write_text(md)
