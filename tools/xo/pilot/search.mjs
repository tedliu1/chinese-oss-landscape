import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
export const questions=JSON.parse(readFileSync(new URL('questions.json',import.meta.url)))
export function payload(keyword,mode){
 if(!['fast','standard'].includes(mode))throw Error('unknown mode')
 const domain=keyword.match(/\bsite:([a-z0-9.-]+)/i)
 const query=keyword.replace(domain?.[0]||'','').trim()
 return {query,max_results:5,...(domain?{search_domain_filter:[domain[1]]}:{}),...(mode==='fast'?{search_type:'fast'}:{})}
}
export function evidence(results,allowed=[]){
 const seen=new Set(), out=[]
 for(const r of results){
  let u
  try{u=new URL(r.url)}catch{continue}
  if(u.protocol!=='https:'||u.username||u.password||u.port||u.href.length>550||!r.snippet)continue
  if(allowed.length&&!allowed.some(d=>u.hostname===d||u.hostname.endsWith('.'+d)))continue
  u.hash=''
  if(seen.has(u.href))continue
  seen.add(u.href)
  const clean=(x,n)=>String(x??'').replace(/\s+/g,' ').slice(0,n)
  out.push({url:u.href,title:clean(r.title,120),date:clean(r.date,32),snippet:clean(r.snippet,600)})
  if(out.length===5)break
 }
 return out
}
// One experiment directory per budget. Reserve each call before dispatch, even if it times out.
export async function run({dir,mode='fast',limit=0,key,send=fetch}){
 if(!Number.isInteger(limit)||limit<0||limit>144)throw Error('budget must be 0..144 mills')
 mkdirSync(dir,{recursive:true})
 const list=[]
 for(const [i,[question,keyword]] of questions.entries()){
  const row={id:i+1,question,mode,status:'snapshot',sources:[]}
  list.push(row)
  if(!keyword)continue
  const body=JSON.stringify(payload(keyword,mode))
  const id=createHash('sha256').update(body).digest('hex')
  const path=dir+'/'+id+'.json'
  if(existsSync(path)){Object.assign(row,JSON.parse(readFileSync(path)),{cached:true});continue}
  if(!key||!limit){row.status='dry-run';continue}
  const cost=mode==='fast'?1:5
  let slot
  for(let j=0;j+cost<=limit;j++){
   const slots=Array.from({length:cost},(_,k)=>dir+'/reserved-'+(j+k))
   if(slots.some(s=>existsSync(s)))continue
   for(const s of slots)writeFileSync(s,id,{flag:'wx'})
   slot=j;break
  }
  if(slot===undefined){row.status='budget';continue}
  const t=Date.now()
  try{
   const res=await send('https://api.perplexity.ai/search',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body,signal:AbortSignal.timeout(8000),redirect:'error'})
   if(!res.ok){row.status='http-'+res.status;break}
   const sources=evidence((await res.json()).results,JSON.parse(body).search_domain_filter)
   const record={status:sources.length?'found':'empty',ms:Date.now()-t,at:new Date().toISOString(),sources}
   writeFileSync(path,JSON.stringify(record),{flag:'wx'})
   Object.assign(row,record)
  }catch{row.status='unavailable';break}
 }
 return list
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [mode='fast',cap='0']=process.argv.slice(2)
 const list=await run({dir:'.xo-pilot',mode,limit:Number(cap),key:process.env.PERPLEXITY_API_KEY})
 console.log(JSON.stringify(list,null,2))
}
