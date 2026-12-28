import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read = n => readFileSync(new URL(n,import.meta.url))
const page=read('study.html').toString()
assert.doesNotMatch(page,/@[A-Z]/,'Unresolved icon placeholder')
for (const selector of ['prefers-reduced-motion','prefers-reduced-transparency','forced-colors',':focus-visible','aria-current','aria-label','showModal','aria-pressed']) assert(page.includes(selector))
for(const name of ['current-dark','current-light','proposed-light','proposed-dark','search-light']){
 const png=read(name+'.png')
 assert.equal(png.readUInt32BE(16),1280)
 assert.equal(png.readUInt32BE(20),800)
 if(name.startsWith('current'))assert(page.includes(png.toString('base64')))
}
const rgb=hex=>hex.match(/../g).map(c=>parseInt(c,16))
function lum(hex){
 return rgb(hex).reduce((sum,c,i)=>{
 const n=c/255
 return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
 },0)
}
function contrast(a,b){
 const [high,low]=[lum(a),lum(b)].sort((x,y)=>y-x)
 return (high+.05)/(low+.05)
}
// Extremes measured in headless Chromium with only pane children hidden.
const samples={"dark0":["1c1b23","16151c"],"dark1":["38324c","282434"],"dark2":["463e62","2f293f"],"light0":["f7f6f8","fcfbfa"],"light1":["ddd6ea","ede8f2"],"light2":["cfc5e3","e5dfef"]}
for(const [mode,panes] of Object.entries(samples)){
 const css=page.split(mode.startsWith('dark')?'#view{':'#view.light{')[1].split('}')[0]
 const token=n=>css.match(new RegExp('--'+n+':#([a-f0-9]+)'))[1].replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3')
 const blend=bg=>Buffer.from(rgb(bg).map((c,i)=>Math.round(.93*c+.07*rgb(token('fg'))[i]))).toString('hex')
 const minimum=(key,bgs)=>Math.min(...bgs.map(bg=>contrast(token(key),bg)))
 const all=[...panes,...panes.map(blend),token('plate')]
 const scores=[minimum('fg',all),minimum('sub',all),minimum('ring',all),minimum('gold',[blend(panes[0])]),minimum('field',[panes[1],token('plate')]),contrast(token('iris'),token('on'))]
 console.log(mode,...scores.map(n=>n.toFixed(2)))
 scores.forEach((n,i)=>assert(n>=[7,4.5,3,3,3,4.5][i],mode+' '+i+' '+n))
}
