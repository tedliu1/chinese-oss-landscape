import assert from 'node:assert/strict'
import ask from './netlify/functions/ask.mjs'
delete process.env.DIFY_API_KEY
delete process.env.XO_MODEL
const origin='https://example.org'
const req=(question,originValue=origin)=>new Request(origin+'/api/xo',{method:'POST',headers:{origin:originValue,'content-type':'application/json'},body:JSON.stringify({question,locale:'zh-CN'})})
assert.equal((await ask(req('TiDB'))).status,503)
process.env.DIFY_API_KEY='test'
assert.equal((await ask(req('TiDB','https://example.net'))).status,403)
assert.equal((await ask(req('a'.repeat(181)))).status,400)
globalThis.fetch=async(url,{body})=>{
 assert.equal(url,'https://api.dify.ai/v1/chat-messages')
 assert.equal(JSON.parse(body).query,'[zh-CN] ABACUS 是什么')
 return Response.json({answer:'mock'})
}
assert.equal((await (await ask(req('ABACUS 是什么'))).json()).answer,'mock')
globalThis.fetch=async()=>Response.json({answer:'<think> <!--dify-deepseek-reasoning-->test\n</think>\n 236'})
assert.deepEqual(await (await ask(req('项目'))).json(),{answer:'236'})
for(const answer of ['<think>incomplete','orphan</think>','<think>only</think>','<!--dify-deepseek-reasoning-->']){
 globalThis.fetch=async()=>Response.json({answer})
 assert.equal((await ask(req('test'))).status,502)
}
globalThis.fetch=async()=>Response.json({answer:''})
assert.equal((await ask(req('TiDB'))).status,502)
delete process.env.DIFY_API_KEY
Object.assign(process.env,{XO_MODEL:'test',OPENAI_API_KEY:'test',OPENAI_BASE_URL:'https://example.org/v1'})
globalThis.fetch=async(url,{body})=>{
 assert.match(JSON.parse(body).messages[0].content,/ABACUS.*第一性原理/)
 return Response.json({choices:[{message:{content:'ok'}}]})
}
assert.equal((await ask(req('ABACUS 是什么'))).status,200)
console.log('mock API checks passed')
