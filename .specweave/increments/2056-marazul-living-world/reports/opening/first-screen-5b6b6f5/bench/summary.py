from pathlib import Path
import sys,os,statistics,json
out=Path(os.environ['out'])
bench=out/'bench'
s=Path(os.environ['V'])
base='d9081b5'
rev=os.environ['newrev']
curr=rev[:7]
data=json.loads((out/'results.json').read_text())
b,x,y,c=[data[name] for name in ('d9081b5-high','draft1-high','final-high',curr+'-high')]
pairs=list(map(json.loads,(out/'simulation/tick-pairs.jsonl').read_text().splitlines()))
def med(key,k):return statistics.median(r[k] for r in pairs if r['rev'].startswith(key))
time=lambda ms: 'unobserved' if ms is None else f'{ms/1000:.2f} s'
mb=lambda n:f'{n/1000000:.2f}'
loads=list(map(json.loads,(bench/'load-31835.jsonl').read_text().splitlines()))
active=[n['activeRuns'] for n in loads]
cpu=lambda n:f"{n['cpuMedian']}% / {n['cpuMax']}%"
minfo=lambda r:f"| {time(r['ready'])} | {time(r['menu'])} | {time(r['initial']['maxTask'])} | {r['transferToMenuOrTimeout']/1e6:.3f} MB | {cpu(r)} |"
payload={s.split('\t')[0]:int(s.split('\t')[2]) for s in (out/'payloads.tsv').read_text().splitlines()[1:]}
events=list(map(json.loads,(bench/(curr+'-high')/'marks.jsonl').read_text().splitlines()))
actions={e['type']:e for e in events if e['type'] in {'action','control','done'}}
assert actions['action']['menuClosed']
moved=sum((actions['control']['position'][i]-actions['action']['position'][i])**2 for i in (0,2))**.5
assert moved>.06
first=med(base,'first');last=med(curr,'first');wf=med(base,'world');wl=med(curr,'world')
w=c['sharedBytes'];v=b['sharedBytes']
assert c['menu'] and c['ready'] and c['action']
a=c['play']
assert a and a['samples'] and c['durationAfterControl']>=60000
def fmt(t):return f'{t:,.1f}'
def bar(name,left,right,unit):
 return f"""\n```chart
bars | {name} | {unit}
{base} | {left:.2f}
{curr} | {right:.2f}
```\n"""
def fmtrow(name,a,b):return f'| {name} | {a} | {b} |'
link=lambda name,p:f'[{name}]({out}/{p})'
prev=out.parent/'release-d9081b5'
repo='/Users/anton/Projects/github/specweave-umb/tidebreak-run'
home=repo+'/.specweave/reports/threads/2026-12-25-tidebreak-run-'
u=f"""# Tidebreak Run first screen

**Hold the release.** December 25, 2026 on M5. [Local game]({repo}/game) branch `lane/physical` at `{rev}`. The shared checkout stays on `main`. Nothing was deployed. The {link('build inventory','candidate.sha256')} covers a local game build. A {link('second build','bench/rebuilt.txt')} reproduced all 536 file hashes from this revision. This is not a new two-Worker release package.

{bar('First simulation step, median of three runs',first,last,'ms')}
The world portion of the first step dropped from {wf:.1f} to {wl:.1f} ms. The entire step dropped {(1-last/first)*100:.1f}%. A wait of over 100 ms here still matters. This measurement omits drawing and network time.

{bar('Responses for 45 shared vehicle pictures',v/1e6,w/1e6,'MB')}
The same 45 image URLs produced {b['sharedRequests']} server responses before and {c['sharedRequests']} after. The no-store test saved {v-w:,} bytes. This measures duplicate response bodies. It does not measure GPU residency or the memory of a Safari tab with its own cache.

## Acceptance checks

| Target | Candidate observation | Outcome |
|---|---|---|
| Cold menu within 10 s | Menu first observed at {time(c['menu'])}. The DOM readiness flag appeared at {time(c['ready'])}. | Missed in software |
| Movement within 1 s | {time(c['controlDelay'])} from choosing Free roam and pressing W to horizontal movement over 6 cm | Missed in software |
| 16.7 ms p95, 33.3 ms p99 at 2560×1440 High | {a['samples']} frame intervals beginning in the first minute after movement. Nearest-rank p95 {fmt(a['p95'])} ms, p99 {fmt(a['p99'])} ms | Insufficient samples for a hardware or fixed-route result |
| No frame or task above 100 ms | Worst measured gameplay interval {fmt(a['worst'])} ms. Longest pre-menu task {fmt(c['initial']['maxTask'])} ms. | Missed in software |
| First view under 80 MB | Browser resource entries through menu total {c['transferToMenuOrTimeout']:,} bytes, including the browser’s header estimates. | Over budget even before counting omitted requests |
| Whole game under 220 MB without films | 529 local files, 329,449,526 bytes. Base stage excluding Classic and films had 530 files, 329,446,670 bytes. | Over budget on disk |
| Story starts and hands off within 90 s and 2 s | 24 shots and 87.151 s of authored time. | Both wall-clock limits open |

The entry was `/?tier=high`, at 2560×1440 CSS pixels and DPR 2. Persi ran headless Chromium in a background-only tab. The page reported visible. The adapter reported ANGLE SwiftShader WebGL2. It did not expose Metal or WebGPU. The M5 label identifies the machine. CPU rendering cannot establish hardware timing or explain the owner's roughly 23 s wait and mid-run stall. AC-11 and AC-13 stay open. The earlier 58.22 MB texture subtotal grew to {payload['textures']/1e6:.2f} MB by the time the menu appeared.

The harness waited at least 33 seconds after the first menu observation before choosing Free roam. It confirmed the menu closed, detected {moved*100:.1f} cm of horizontal travel and measured a minute after movement. The last callback arrived {c['durationAfterControl']/1000:.2f} s after movement. By then the simulation clock had advanced only {actions['done']['game']['clock']-actions['control']['game']['clock']:.2f} s. There were {c['title']['samples']} intervals in the title window. Long stalls mean 33 seconds of wall time cannot prove a full camera loop. Movement used synthesized controls. The run did not drive the full route or start a chapter. {link('Frame intervals, long tasks over 50 ms, movement and loading marks','bench/'+curr+'-high/marks.jsonl')} · {link('Server responses','bench/'+curr+'-high/served.jsonl')} · {link('CPU load','bench/'+curr+'-high/system.jsonl')}

## What crossed the loopback server

**Correction.** The original server recorded file sizes for bodyless `HEAD` requests. The [recalculation]({out}/bench/payloads.py) matches zero-byte browser entries to the rock, mooring post and effects probes. Removing 13 such entries lowers the candidate by 13,127,463 bytes to 225,782,611 bytes through the menu. The earlier baseline had 12 such entries. The vehicle image result is unchanged. The raw traces remain intact.

The [response ledger]({out}/payloads.tsv) counts local payloads through the menu timestamp. The baseline column ends at timeout. The server clock and browser timeline differ by the initial request time. Navigation and instrumentation are excluded. The local server reports no-store bodies, so the total differs from the browser’s resource timing estimate.

```chart
stack | Local assets served through the menu | MB
Vehicles | {payload['/models/vehicles']/1e6:.3f}
Textures | {payload['textures']/1e6:.3f}
Props | {payload['/models/props']/1e6:.3f}
Effects | {payload['fx']/1e6:.3f}
Motion | {payload['motion']/1e6:.3f}
Other assets | {(payload['Total']-sum(payload[k] for k in ['/models/vehicles','textures','/models/props','fx','motion']))/1e6:.3f}
```

Vehicle files plus world textures already exceed 80 MB. Overlapping these requests changes their order. It does not reduce the bytes for the detail levels loaded before a player chooses a mode. The next measurement should hold close-range detail fixed and identify which distant levels can arrive after a choice without popping into view.

## Why the timing experiments differ

| Build | Graphics ready | First menu | Worst pre-menu task | Resource transfer through menu or timeout | CPU median / peak |
|---|---:|---:|---:|---:|---:|
| `d9081b5` stage B, 200 s deadline {minfo(b)}
| Uncommitted early experiment {minfo(x)}
| `0eb26aa` eager GL draws {minfo(y)}
| `{curr}` actual camera draws {minfo(c)}

Archive names follow the order of the experiments. `bench/final-high` is the discarded eager drawing trial on `0eb26aa`. The release-line measurement is in `bench/5b6b6f5-high`.

The baseline never reported readiness before its deadline. The original adapter string was not recorded. The same hidden tab reported SwiftShader on all later runs. The baseline, intermediate runs and new build came from separate loopback ports. The server used no-store responses. Shader caches and machine load were not controlled. Other checks overlapped the earlier runs. The early experiment lacked the final foreground plant and image sharing. Its early timing cannot stand in for the final build. The owner’s `b750f7d` observation used another build. No reliable percentage change in menu latency follows from these data.

For the eager GL pass the whole-city rehearsal finished at {time(y['marks']['tb:warm:city'])}. The final run reached that point at {time(c['marks']['tb:warm:city'])}. Those times are measured from navigation. Camera preparation then took {time(y['marks']['tb:warm:views']-y['marks']['tb:warm:city'])} in the eager run and {time(c['marks']['tb:warm:views']-c['marks']['tb:warm:city'])} on the final commit. Much of the work moved later. The full set of views finished at {time(y['marks']['tb:warm:views'])} and {time(c['marks']['tb:warm:views'])}, respectively.

I began the last run after the nine checks and six simulation probes exited. The [host log]({out}/bench/load-31835.jsonl) shows {min(active)} to {max(active)} active runs including this task. The first sample measured {loads[0]['cpuUtilization']*100:.1f}% CPU busy. Persi reported `quiet=false` at navigation. CPU readings use [two-second samples]({out}/bench/{curr}-high/system.jsonl) from navigation through the end. The browser transfer values cover completed resource entries, excluding instrumentation and navigation. Audio worklets and pending requests can be absent. Server payload totals include completed responses throughout each run, excluding navigation. They cover different time windows and do not measure HTTP headers. The 45 shared images have identical hashes in both runs. {link('All measurements','results.json')} · {link('Browser probe','bench/bench.js')} · {link('Serving and sampling code','bench/bench.mjs')}

"""
u+=f"""## What changed

The [release thread’s audit]({home}physical-improvements-4467a7-917e01.md) and [startup observations]({home}m5-startup-observations-4467a7-c80bcf.md) cover the owner’s original report. The wider picture invalidated the lamp grid and rebuilt shaders. A pier cut waited on 12 new pipelines. The [previous trace]({out}/bench/prior/gpu-before.out) counted 600 builds. [Sizing the grid once]({out}/bench/prior/gpu-grid.out) cut that to 221. [Async pipelines and rehearsal]({out}/bench/prior/gpu-warm-2.out) recorded 133. Different load averages and build revisions prevent a direct timing comparison. The evidence points to the grid and blocking pipelines. It does not implicate the wet-ground mirror.

The {link('ancestry check','ancestors.txt')} confirms `b5f3c54`, `247a9d7` and the CPU texture release in `09b9a72` already preceded this change. The [previous Safari loss]({home}m5-startup-observations-4467a7-c80bcf.md) exceeded its 4 GB inactive limit. I have no new Safari memory result.

- `d716d6a` indexes expanded walkway edges, reuses tree outlines and ends a clearance search only when the current angle cannot win. Ordering of colliders, physics and actor creation stays intact. An experimental early finish changed the collider count to 29,992. I discarded it.
- It also starts car and motion asset reads during world setup and removes a duplicate buffer copy for read-only clips. The WebP cache only handles images named by their SHA-256. GPU textures must match the sampler, color space and UV transform. Named URLs keep the normal loader. GLTFLoader still chooses its browser fallback.
- The {link('first startup assertion','checks/d716d6a-failure.log')} on `d716d6a` found 56 model references to 52 files. `0eb26aa` requests the four levels shared by Marlin and Corsa once. The build found 47 shared images across 205 references. The measured route requested 45 of them.
- The renderer prepares the three actual title cameras and the same fern used in play, then rehearses the six existing views. Only hidden preparation uses a 320-pixel long edge. The final three frames use the selected quality. `5b6b6f5` limits real GL priming draws to camera views. The unculled pass prepares programs, bindings and meshes. One-shot maps still draw. Warm-up restores the backend on failure. These checks exercise the code paths. They do not establish visual parity on a real GPU.

## Checks on `{curr}`

The nine checks cover startup, TypeScript, rendering, core simulation, Story, scene definitions, car behavior, seating and city geometry. The Story suite completed in 220 s. The scene check covered 1,075 facts. The seat fixture exercised 120 entry and exit cycles. T-20 has receipt `c4fc4ce5a`. T-03 and T-21 remain open for the performance and visual work.

## Reproduction and limits

The checks copy used the existing dependency tree, with lockfile verification and offline npm. Vite warned that some chunks exceeded 6,000 kB after minification. The existing umbrella hook has reported `umb pre-commit: no malware scanner at ~/.git-hooks/pre-commit; commit not scanned`. {link('Result list','checks/summary.txt')} · {link('Build transcript','bench/5b6b6f5.build')} · {link('File inventory','inventory.json')} · {link('Check wrapper','checks/check.sh')} · {link('Verification','verified.txt')}

Each of six fresh Node processes used the same physics setup. The order was base, candidate, candidate, base, base, candidate. Each run created a game, stepped once, hashed tree positions, rotations, scales and collider handles, and hashed collider types, poses, collision groups and triangle mesh data. Signatures matched across 186 trees and 29,944 colliders. The test does not hash every collider shape parameter. The following 180 steps contain no graphics. {link('Paired simulation measurements','simulation/tick-pairs.jsonl')} · {link('Probe','simulation/paired.mjs')}

I rechecked the [older physical evidence]({prev}/integration.md) on `d9081b5`. All 30 pair replays recorded instantaneous peaks and the four-step statistic. The single-step peak was 27.27 cm against a parked van at 30 m/s. The sustained peak was 4.95 cm against a parked sedan at 15 m/s. Archived approach coordinates are rounded. The edge test attempted 704 pushes and sampled hazards every six ticks. A separate replay recorded two neighboring pedestrians within 3 m at each of four impacts and actual AI calls on each of the 6, 12 and 24 tick schedules. {link('Impact trace','physical/pairs.log')} · {link('Crowd trace','physical/pressure.log')} · {link('Instrumentation','physical/observe-source.mjs')}

To check this archive, run `python3 {out}/verify.py {rev}`. Append `{s}/{curr}/dist` to verify the local files against the captured hashes.

## Still required before release

Use an accelerated browser for cold and cached visits, input, the entire title loop, the opening, the fixed full-crowd route and the first minute. Confirm wall-clock handover, images, shader activity and peak memory on the intended engines. The release line still needs complete final-candidate tests, package verification, mixed Story compatibility, generation-time voice and effects rights and the campaign film decision. Earlier live service and heist results cannot certify this build. Keep production and the public source unchanged.
"""
(out/'integration.md').write_text('\n'.join(line.rstrip() for line in u.splitlines())+'\n')
def plot(label,left,right,suffix):
 return f"""<section aria-label="{label}"><h2>{label}</h2>
 <div class="lane"><code>d9081b5</code><span><i style="width:100%"></i></span><b>{left:.2f} {suffix}</b></div>
 <div class="lane after"><code>{curr}</code><span><i style="width:{100*right/left:.4f}%"></i></span><b>{right:.2f} {suffix}</b></div>
 </section>"""
h=f"""<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tidebreak Run • Startup on M5</title>
<style>
*{{box-sizing:border-box}}body{{margin:0;padding:clamp(15px,3.2vw,26px);background:var(--background,#fbfaf6);color:var(--foreground,#202524);font:15px/1.48 var(--font-sans,system-ui);font-variant-numeric:tabular-nums}}
main{{max-width:805px;margin:auto}}p{{margin:10px 0}}header{{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;color:var(--muted-foreground,#455b57);font-weight:600;font-size:12px;letter-spacing:.035em}}header strong{{font-weight:700;letter-spacing:.1em;color:var(--warning-foreground,#8c410f);background:var(--warning-surface,#ffeddc);border-radius:5px;padding:5px 9px}}
h1{{font-size:clamp(24px,4.5vw,30px);font-weight:660;line-height:1.17;letter-spacing:-.035em;margin:18px 0}}
section{{border-top:1px solid var(--border,#d2d9d8);padding:14px 0 15px}}
h2{{font-size:15px;line-height:1.4;margin:0 0 10px}}.lane{{display:grid;grid-template-columns:68px 1fr 92px;align-items:center;gap:10px;font-size:14px;min-height:27px}}code{{font-size:13px;font-family:var(--font-mono,monospace)}}.lane span{{background:var(--secondary,#e4e9ec);border-radius:3px}}.lane b{{text-align:right;white-space:nowrap;font-size:14px}}.lane i{{background:var(--muted-foreground,#66747d);display:block;height:13px;border-radius:3px}}.lane.after i{{background:var(--chart-2,#117f74)}}.faint,small{{font-size:13px;color:var(--muted-foreground,#516661)}}
aside{{padding-left:14px;border-left:3px solid var(--warning,#d48429);margin:12px 0 16px}}
table{{border-collapse:collapse;width:100%;font-size:14px}}th,td{{text-align:right;padding:8px 1px;border-bottom:1px solid var(--border,#d2d9d8);vertical-align:top}}th:first-child,td:first-child{{text-align:left}}summary{{cursor:pointer;font-weight:600;font-size:14px;padding:10px 0}}summary:focus-visible,a:focus-visible{{outline:2px solid var(--ring,#147377)}}a{{color:inherit;text-underline-offset:3px}}footer{{font-size:13px;display:flex;gap:16px;flex-wrap:wrap;margin-top:12px}}
@media(max-width:450px){{body{{padding:14px}}.lane{{grid-template-columns:60px 1fr 84px;gap:7px}}.lane b,td,th{{font-size:13px}}.lane code{{font-size:12px}}}}
</style><main><header><span>TIDEBREAK RUN &nbsp; / &nbsp; M5 &nbsp; · &nbsp; DECEMBER 25, 2026</span><strong>RELEASE HELD</strong></header>
<h1>A faster first step still misses the budget</h1>
{plot('First simulation step · median of three runs',first,last,'ms')}
{plot('Response bodies for the same 45 vehicle images',v/1e6,w/1e6,'MB')}
<p>The first step took {first-last:.1f} ms less. All 186 tree poses and 29,944 collider signatures matched. Sharing images removed {b['sharedRequests']-c['sharedRequests']} repeat requests.</p>
<aside><b>The menu missed its 10-second target.</b> It appeared after {time(c['menu'])} with SwiftShader. The owner’s 23-second wait came from another build. Software rendering cannot establish whether the M5 GPU got faster.</aside>
<table><thead><tr><th>First visit</th><th>Measured</th><th>Target</th></tr></thead><tbody>
<tr><td>Free roam movement</td><td>{time(c['controlDelay'])}</td><td>≤ 1 s</td></tr>
<tr><td>Through menu</td><td>{mb(c['transferToMenuOrTimeout'])} MB</td><td>&lt; 80 MB</td></tr>
<tr><td>On disk, films excluded</td><td>329.45 MB</td><td>&lt; 220 MB</td></tr>
</tbody></table>
<p class="faint">Browser resource timings omit some requests. The first minute supplied {a['samples']} frame intervals. M5 GPU performance, the fixed route and Safari memory remain unverified.</p>
<details><summary>Checks, data and limits</summary><table><thead><tr><th>Build</th><th>First step</th><th>Image bytes</th></tr></thead><tbody>
<tr><td>d9081b5</td><td>{first:.2f} ms</td><td>{v:,}</td></tr>
<tr><td>{curr}</td><td>{last:.2f} ms</td><td>{w:,}</td></tr>
</tbody></table>
<p>All nine selected checks passed on <code>{curr}</code>. The build matches 536 recorded hashes. The original browser run reached its 200-second deadline before the menu, so a menu speedup cannot be calculated.</p>
<p>The single-step vehicle overlap on <code>d9081b5</code> reached 27.27 cm. The four-step peak was 4.95 cm. The corrected report separates both measurements.</p></details>
<footer><a href="{out}/integration.md">Full results</a><a href="{out}/verified.txt">Checks</a><a href="{out}/results.json">Timings</a><a href="{prev}/integration.md">Contact correction</a></footer>
</main></html>"""
(out/'report.html').write_text(h)
