import {run} from './search.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const env=process.env
const enabled=env.CONTEXT==='production' && env.BRANCH==='feat/xo-v0.10.3-search'
  && /^[a-f0-9]{40}$/.test(env.COMMIT_REF||'') && env.PILOT_COMMIT===env.COMMIT_REF
  && Boolean(env.PERPLEXITY_API_KEY)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let html='<!doctype html><meta charset="utf-8"><title>小 O 检索实验</title><h1>小 O 检索实验</h1>'
if(!enabled) html+='<p>未启用，未发出请求。</p>'
else for(const mode of ['fast','standard']){
 const rows=await run({dir:'.xo-pilot',mode,limit:mode==='fast'?24:144,key:env.PERPLEXITY_API_KEY})
 const done=rows.filter(r=>r.ms!=null)
 const times=done.map(r=>r.ms).sort((a,b)=>a-b)
 const error=rows.find(r=>!['snapshot','found','empty'].includes(r.status))
 const summary=mode+' · 完成 '+done.length+'/24 · 有来源 '+done.filter(r=>r.sources.length).length+' · 中位耗时 '+(times.length?Math.round((times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2)+' ms':'—')+' · '+(error?error.status:'完成')
 console.log(summary)
 html+='<h2>'+esc(summary)+'</h2>'
 for(const r of rows.filter(r=>r.status!=='snapshot')){
  html+='<h3>'+r.id+' '+esc(r.question)+' · '+esc(r.status)+'</h3>'
  for(const s of r.sources) html+='<p><a rel="noreferrer" href="'+esc(s.url)+'">'+esc(s.title||s.url)+'</a> '+esc(s.date)+'</p><p>'+esc(s.snippet)+'</p>'
 }
 if(error)break
}
mkdirSync('public',{recursive:true})
writeFileSync('public/index.html',html)
