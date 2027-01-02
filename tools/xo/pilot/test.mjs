import {questions,run,evidence} from './search.mjs'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
const dir=mkdtempSync(tmpdir()+'/xo103-')
try{
 let calls=0
 const send=async(url,opts)=>{
  assert.equal(url,'https://api.perplexity.ai/search')
  const x=JSON.parse(opts.body)
  assert.ok(!x.query.includes('site:'))
  calls++
  return Response.json({results:[{url:'https://'+(x.search_domain_filter?.[0]||'example.org')+'/a',snippet:'sample'}]})
 }
 const opts={dir,key:'mock',send}
 assert.equal(questions.length,30)
 assert.equal((await run(opts)).filter(x=>x.status==='dry-run').length,24)
 assert.equal(calls,0)
 const batch=await run({...opts,limit:24})
 assert.equal(batch.filter(x=>x.status==='found').length,24)
 await run({...opts,limit:24})
 assert.equal(calls,24)
 await run({...opts,mode:'standard',limit:29})
 assert.equal(calls,25)
 assert.equal(evidence([{url:'https://apache.org.invalid/',snippet:'bad'}],['apache.org']).length,0)
 const down=await run({...opts,mode:'standard',limit:144,send:async()=>Response.json({},{status:429})})
 assert.equal(down.at(-1).status,'http-429')
 console.log('30 prompts / 6 local / 24 search. Mock cache, shared budget, domain and rate-limit checks passed.')
}finally{rmSync(dir,{recursive:true,force:true})}
