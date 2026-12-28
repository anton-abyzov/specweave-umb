// Same local source checks, with Persi's background tab supplying the browser.
// Keep the stock shader-count test separate from every visual comparison.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const d=process.env.RESULT_DIR
const file=readFileSync('tests/units.check.mjs','utf8'),port=31581
const between=(a,b)=>{ const x=file.indexOf(a),y=file.indexOf(b,x+a.length);assert(x>=0&&y>x);return file.slice(x+a.length,y) }
const init=between('await page.addInitScript(() => {','\n  })\n  await page.route')
const checks=between('// What only appears','\n} finally { await browser.close()')
const body=`
${init}
const results=[]
const save=async(ok,reason)=>{await fetch('/units-result',{method:'POST',body:JSON.stringify({ok,reason,results})});document.title=ok?'Passed':'Failed'}
const page={evaluate:async f=>f()}
const assert={ok(a,msg){if(!a)throw Error(msg)},deepEqual(a,b,msg){if(JSON.stringify(a)!==JSON.stringify(b))throw Error(msg+' '+JSON.stringify(a))}}
const LIMIT=16,least=Infinity
async function finish(){
const console={log:s=>results.push(s)}
// What only appears${checks}
}
const timer=setInterval(async()=>{
 const state=document.documentElement.dataset.ready
 if(!state)return
 clearInterval(timer)
 try{
 if(state!=='1')throw Error(document.querySelector('#boot').dataset.error)
 await finish()
 await save(true,null)
 }catch(e){await save(false,e.stack)}
},150)
`
writeFileSync(join(d,'sampler-probe.js'),body)
const {createServer}=await import(join(process.cwd(),'node_modules/vite/dist/node/index.js'))
const {heavy}=await import(join(process.cwd(),'tools/lock.mjs'))
const release=await heavy()
let done
const answer=new Promise(f=>done=f)
const vite=await createServer({root:process.cwd(),cacheDir:join(d,'.vite'),logLevel:'warn',
 server:{host:'127.0.0.1',port,strictPort:true,hmr:false,watch:null,open:false},
 plugins:[{name:'persi-count-samplers',enforce:'pre',
 transform(s,id){
 if(!id.endsWith('/src/main.ts'))return
 const changed=s.replace('await renderer.init()','await renderer.init(); window.__count(renderer)')
 assert.notEqual(changed,s)
 return changed
 },
 transformIndexHtml(){return [{tag:'script',children:body,injectTo:'head-prepend'}]},
 configureServer(server){
 server.middlewares.use('/units-result',(req,res)=>{
 if(req.method!=='POST'){res.statusCode=404;res.end();return}
 let buf='';req.on('data',part=>{if(buf.length<1000000)buf+=part})
 req.on('end',()=>{res.statusCode=204;res.end();done(JSON.parse(buf))})
 })
 }
 }]})
let limit
try {
 await vite.listen()
 console.log('READY http://127.0.0.1:'+port+'/?webgl&manual&tier=high')
 const result=await Promise.race([answer,new Promise((_,r)=>{limit=setTimeout(()=>r(Error('No unit result')),420000)})])
 console.log(JSON.stringify(result))
 assert(result.ok && result.results.length>=2)
}finally{clearTimeout(limit);await vite.close();release()}
