import {readFile} from 'node:fs/promises'
export async function load(url,ctx,next){
 const name=url.split('?')[0]
 if(!name.endsWith('/src/world/props/solid.ts'))return next(url,ctx)
 let code=await readFile(new URL(name),'utf8')
 const mark=(from,key)=>{if(!code.includes(from))throw Error('missing '+from);code=code.replace(from,"lap('"+key+"');\n  "+from)}
 const from='  const { R, physics } = ctx, again ='
 code=code.replace(from,`  let time = performance.now()
 const lap = (id: string) => { const now=performance.now();console.log(again, id, (now-time).toFixed(3)); time=now }
`+from)
 mark('const carried =','rocks')
 mark('const wait = again','logs')
 mark('const joined =','trees')
 mark('kit.fillers.length = 0','gather')
 const needle='\n}\nconst street'
 if(code.includes(needle))code=code.replace(needle,"\n  lap('end')"+needle)
 return {shortCircuit:true,format:'module',source:code}
}
