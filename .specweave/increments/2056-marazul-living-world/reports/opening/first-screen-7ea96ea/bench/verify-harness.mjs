import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const text=readFileSync('timing.js','utf8')
const seen=[],closed={},listeners={}
let t=1,raf,wait,menuOpen=true,readback=false
const view={width:2981,height:1677,toBlob(){readback=true;throw Error('later portrait mock')}}
const pos={x:4,y:0,z:3,clone(){return {...this}},toArray(){return [this.x,this.y,this.z]}}
const button={textContent:'Free roam',click(){menuOpen=false}}
const state={
 TEST:'roam',performance:{now:()=>t,setResourceTimingBufferSize(){},getEntriesByType:()=>[],getEntriesByName:()=>[]},
 PerformanceObserver:{supportedEntryTypes:[]},navigator:{userAgent:'fixture'},HTMLCanvasElement:function(){},
 addEventListener:(k,f)=>{listeners[k]=f},innerWidth:2560,innerHeight:1440,devicePixelRatio:2,
 fetch:async(u,q)=>{if(u==='/bench-log')seen.push(JSON.parse(q.body));return {ok:true}},
 setInterval:f=>{wait=f},clearInterval(){},setTimeout:f=>{f()},requestAnimationFrame:f=>{raf=f},
 MutationObserver:class{observe(){}},dispatchEvent:()=>{},KeyboardEvent:class{},location:{replace(p){closed.at=p}},
 document:{visibilityState:'visible',documentElement:{dataset:{}},getElementById:k=>k==='boot'?{dataset:{}}:null,querySelector:()=>menuOpen?{querySelectorAll:()=>[button]}:null}
}
state.window=state
runInNewContext(text,state)
state.tb={game:{loop:{tick(){state.tb.ctx.renderer._pipelines.caches.set('a',{})}}},errors:new Set(),stats:()=>({}),ctx:{camera:{position:pos,quaternion:pos,fov:28},scene:{getObjectByName:()=>({visible:true})},me:{pos},render:{tier:'high',pace:()=>({})},renderer:{_pipelines:{caches:new Map()},backend:{isWebGLBackend:true},async setAnimationLoop(){assert.equal(seen.at(-1).type,'done');throw Error('stop at portrait boundary')}},story:{},mission:{phase:'roam'},clock:{}}}
state.document.getElementById=k=>k==='view'?view:{dataset:{step:'ready'}}
state.document.documentElement.dataset.ready='1';listeners.DOMContentLoaded()
t=100;raf();state.tb.game.loop.tick(.016); t=33201;raf();pos.x+=.1;t=33301;raf(); t=93310;raf()
await new Promise(r=>setImmediate(r))
assert.deepEqual(seen.map(s=>s.type).slice(0,-1),['nav','step','ready','menu','action','control','done'])
const end=seen.at(-2)
assert.equal(end.controlled-end.action,100)
assert.equal(end.poses[0].newCacheEntries,1);assert.equal(end.poses[0].fern,true);assert.equal(end.menu,100);assert.equal(readback,false);assert.equal(closed.at,'/complete')
assert.equal(seen.at(-1).message,'Error: stop at portrait boundary')
console.log('Fixture passed. No canvas at script parse, menu observed, Free roam selected, W advances over 6 cm, one minute logged, no readback through done.')
