import http from 'node:http'
import {createReadStream,readFileSync,writeFileSync,existsSync,statSync,appendFileSync,mkdirSync} from 'node:fs'
import {resolve,extname,sep,join} from 'node:path'
import {cpus,loadavg,freemem} from 'node:os'
import {createHash} from 'node:crypto'
const [root,dir,port,mode]=process.argv.slice(2)
mkdirSync(dir)
const guard=await import(process.cwd()+'/tools/lock.mjs'),unlock=await guard.heavy()
const save=(k,x)=>appendFileSync(join(dir,k),JSON.stringify(x)+'\n')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml','.mp4':'video/mp4','.mp3':'audio/mpeg','.bin':'application/octet-stream'}
let prev=null
const load=()=>{const t=cpus().reduce((a,b)=>[a[0]+b.times.idle,a[1]+Object.values(b.times).reduce((x,y)=>x+y,0)],[0,0]);save('system.jsonl',{at:Date.now(),load:loadavg(),free:freemem(),busy:prev?1-(t[0]-prev[0])/(t[1]-prev[1]):null});prev=t}
load();const timer=setInterval(load,2000)
const server=http.createServer((q,r)=>{
 const u=decodeURIComponent(new URL(q.url,'http://localhost').pathname)
 if(q.method==='POST'&&u==='/bench-log') {
   let s='';q.on('data',v=>{if(s.length<3000000)s+=v});q.on('end',()=>{try{let b=JSON.parse(s);save('marks.jsonl',b);if(b.type==='done')console.log('finished',new Date().toISOString())}catch{}r.writeHead(204).end()});return
 }
 if(q.method==='POST'&&/^\/frame\/(title|street|water|day|dusk|fern|sun|boat|wake|skyline|opening)$/.test(u)){
  const chunks=[];let n=0
  q.on('data',b=>{n+=b.length;if(n<=25000000)chunks.push(b)})
  q.on('end',()=>{const file=join(dir,u.slice(7)+'.png'),data=Buffer.concat(chunks);if(n>25000000||data.readUInt32BE(0)!==0x89504e47||existsSync(file)){r.writeHead(400).end();return}
   writeFileSync(file,data,{flag:'wx'});r.writeHead(204).end()});return
 }
 if(u==='/start'){r.writeHead(200,{'content-type':'text/html','cache-control':'no-store'}).end('<title>Starting the visual check</title><script>setTimeout(()=>location.replace("/"),1800)</script>');return}
 if(u==='/complete'){r.writeHead(200,{'content-type':'text/html'}).end('<title>Views saved</title>Views saved.');setTimeout(()=>{server.close();clearInterval(timer);unlock();process.exit(0)},1200);return}
 const f=resolve(root,'.'+(u==='/'?'/index.html':u))
 if(!f.startsWith(resolve(root)+sep)||!existsSync(f)||!statSync(f).isFile()){r.writeHead(404).end();return}
 const br=(q.headers['accept-encoding']??'').includes('br')&&existsSync(f+'.br')
 const file=br?f+'.br':f, n=statSync(file).size
 r.writeHead(200,{'content-type':types[extname(f)]??'application/octet-stream','cache-control':'no-store',...(br?{'content-encoding':'br'}:{})})
 r.on('finish',()=>save('served.jsonl',{at:Date.now(),u,n:q.method==="HEAD"?0:n,method:q.method}))
 if(q.method==='HEAD'){r.end();return}
 if(u==='/') {
   const orig=readFileSync(f,'utf8');save('source.jsonl',{root,mode,at:Date.now(),hash:createHash('sha256').update(orig).digest('hex')})
   r.end(orig.replace('<head>',()=>'<head><script>const TEST='+JSON.stringify(mode)+';'+readFileSync(join(dir,'..','adapter.js'),'utf8')+'<\/script>'))
 }else createReadStream(file).pipe(r)
})
server.listen(+port,'127.0.0.1',()=>console.log('READY',port,process.pid))
