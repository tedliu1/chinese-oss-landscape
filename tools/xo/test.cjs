const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert')
const els={},el=id=>els[id]??={children:[],classList:{add(){},remove(){}},lastChild:{},blur(){},setAttribute(){},addEventListener(){},replaceChildren(){},insertAdjacentHTML(){},append(){},showModal(){}}
const document={body:el('body'),documentElement:{},getElementById:el,querySelector:el,createElement:tag=>({...el(tag)}),createTreeWalker:()=>({nextNode:()=>false})}
const html=fs.readFileSync(__dirname+'/xO-v0.10.2.html','utf8')
assert.equal(html.split('id="addEntry"').length,2)
assert(html.indexOf('</main>')<html.indexOf('<footer')&&html.split('<footer')[1].split('</footer>')[0].includes('id="addEntry"'))
const code=html.split('<script>')[1].split('</script>')[0]
vm.runInNewContext(code+`
const output=[]
appendAnswer({append:(...parts)=>output.push(...parts)},'[公告](https://tapdata.net/financing-news.html) https://news.sequoiadb.com/cn/detail-id-133。 [假链接](https://example.org/) <b>文字</b>')
assert.deepEqual(output.filter(x=>x.href).map(x=>x.href),['https://tapdata.net/financing-news.html','https://news.sequoiadb.com/cn/detail-id-133'])
assert(output.at(-1).includes('<b>文字</b>'))
output.length=0
const announcement='https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation'
const renderCitation=text=>{output.length=0;appendAnswer({append:(...parts)=>output.push(...parts)},text);return output.filter(x=>x.href)}
const [press,second]=renderCitation('**AAIF**：[Linux Foundation 原始公告（2025-12-09）]('+announcement+')，另见 [文档](https://docs.cncf.io/a_(b)?x=1&y=2#toc)。')
assert.equal(press.href,announcement)
assert.equal(press.textContent,'Linux Foundation 原始公告（2025-12-09）')
assert.equal(press.rel,'noopener noreferrer')
assert.equal(second.href,'https://docs.cncf.io/a_(b)?x=1&y=2#toc')
assert(output.some(x=>x.textContent===' (www.linuxfoundation.org)'))
assert(output.some(x=>x.textContent==='AAIF'))
assert.deepEqual(renderCitation('**[公告]('+announcement+')** 见 https://cncf.io/page。').map(x=>x.href),[announcement,'https://cncf.io/page'])
for(const u of ['javascript:alert(1)','data:text/html,abc','http://apache.org','https://user@apache.org','https://127.0.0.1','https://localhost','https://local.lan','https://foo.test','https://apache.org:9000/path'])assert.equal(renderCitation('[链接]('+u+')').length,0,u)
for(let i=0;i<7;i++){
 runQuery(samples[i][1])
 assert($('answer').innerHTML)
 if(i===4){assert.equal(order,'openrank');assert(cur.every((x,j)=>!j||last(cur[j-1],order)>=last(x,order)))}
}
runQuery('活跃度');assert.equal(order,'activity')
runQuery('健康度');assert.equal(order,'openrank')
for(const t of db.taxonomy){
 runQuery(t)
 assert.strictEqual(cur.length,D.filter(x=>fields(x).includes(t)).length,t)
 assert(cur.length>0)
}
for(const t of ['有哪些 AI 项目？','科学计算','區塊鏈','ABACUS','MinerU','地图收录了多少项目？','DeepSeek、GLM 和 Kimi']){
 runQuery(t)
 console.log(t,cur.length,$('answer').innerHTML.replace(/<[^>]*>/g,'').slice(0,52))
 assert($('answer').innerHTML)
}
for(const [q,total,expected] of [
 ['哪些项目后来成立了公司？',6,'Kyligence'],
 ['JumpServer 被谁收购？',1,'飞致云'],
 ['Kyligence 的融资情况',1,'7000万美元'],
 ['TDengine 融资',1,'4700万美元'],
 ['哪些项目按年订阅？',3,'MeterSphere'],
 ['红杉中国领投了哪些融资？',1,'Timecho'],
 ['TiDB 的客户案例',1,'CAPCOM'],
 ['Milvus 有哪些应用案例？',1,'唯品会'],
 ['Apache IoTDB 天使轮融资',1,'近1亿元人民币'],
 ['有哪些项目获得融资？',22,'44 条融资记录'],
 ['Tapdata 融资',1,'合计'],['巨杉数据库 融资',1,'中金资本'],['Vanus 融资',1,'靖亚资本'],['未来速度 融资',1,'耀途资本'],
 ['MatrixOne 融资',1,'超1000万美元'],
 ['矩阵起源 Pre-A 轮融资',1,'千万美元'],
 ['世纪互联领投了哪些融资？',1,'Honour Base'],
 ['Milvus B 轮融资',1,'6000万美元'],
 ['睿赛德什么时候成立',1,'2011'],
 ['RT-Thread 融资',1,'近1亿元人民币'],
 ['RT-Thread 2020年融资',1,'未披露'],
 ['StarRocks 商业化',1,'镜舟'],
 ['NebulaGraph 融资',1,'时代资本'],
 ['萝博派对 Pre-A 轮融资',1,'近5亿元人民币'],
 ['RoboParty 2026年融资',1,'3 条融资记录'],
 ['具身智能有哪些融资',1,'4 条融资记录'],
 ['潞晨科技种子轮融资',1,'合计'],
 ['ColossalAI A++轮融资',1,'2024-09'],
 ['Dify 融资',1,'3000万美元'],
 ['AutoMQ 融资',1,'近1亿元人民币'],
 ['JuiceFS 融资',1,'华创资本'],
 ['Databend 融资',1,'北京数变科技'],
 ['支流科技 A+ 轮融资',1,'2021-06'],
 ['根本不存在科技融资',0,'暂未匹配'],
 ['Dify 融资',1,'起源待核'],
 ['数变科技融资',1,'2 条融资记录'],
 ['RT-Thread 天使轮融资',1,'近1000万元人民币'],
 ['海外投资方有哪些？',0,'没有足够证据']
]){
 runQuery(q);assert.equal(cur.length,total,q)
 assert($('answer').innerHTML.includes(expected),q)
}
home()
runQuery('Kylin')
const kylin=D.find(x=>x.n==='Apache Kylin')
pick(kylin.i)
assert($('tray').innerHTML.includes('在上方输入框添加项目名称'))
assert(!$('tray').innerHTML.includes('Doris TiDB'))
assert($('tray').innerHTML.includes('onclick="focusComparison()">在上方输入框添加项目名称</button>'))
const focusSteps=[]
for(const key of ['focus','select','scrollIntoView'])field[key]=()=>focusSteps.push(key)
focusComparison()
assert.deepEqual(focusSteps,['focus','select','scrollIntoView'])
runQuery('Doris')
assert.deepEqual(sel.map(x=>short(x.n)),['Kylin','Doris'])
assert($('tray').innerHTML.includes('查看对比'))
compare()
assert($('pop').innerHTML.includes('Kylin')&&$('pop').innerHTML.includes('Doris'))
pick(sel[1].i)
runQuery('Doris TiDB')
assert.deepEqual(sel.map(x=>short(x.n)).sort(),['Doris','TiDB'])
home()
assert.equal(sel.length,0)
const orig=D.find(x=>x.n==='Apache Kylin'), values=catalogValues(orig)
const update={...values,desc:'a&title=bad',domain:''}
const changes=changeList(values,update,new Set())
assert.equal(changes.length,1)
assert.equal(changeList(values,update,new Set(['domain'])).length,2)
const request=requestDraft(orig,update,changes,'https://example.org/')
const url=new URL(request.href)
assert.equal(url.searchParams.get('template'),'correct-entry.yml')
assert.equal(url.searchParams.get('title'),'[Correction] Apache Kylin')
assert(url.searchParams.get('fields').includes('a&title=bad'))
const fresh={...catalogValues(null),name:'A+B',kind:'项目',url:'https://example.org',origin:'说明'}
const add=requestDraft(null,fresh,changeList(catalogValues(null),fresh,new Set()),fresh.url)
assert.equal(new URL(add.href).searchParams.get('name'),'A+B')
assert.equal(new URL(add.href).searchParams.get('template'),'new-entry.yml')
assert(!publicLink('javascript:alert(1)')&&!publicLink('https://a:b@example.org'))
assert(D.every(x=>changeList(catalogValues(x),catalogValues(x),new Set()).length===0))
language('en')
assert.equal($('addEntry').textContent,'Contribute')
assert($('joinHint').textContent.includes('new entry'))
for(const t of domainsEN){runQuery(t);assert(!$('answer').innerHTML.includes('No matches'),t)}
language('zh-TW')
assert.equal($('addEntry').textContent,'參與共建')
assert($('joinHint').textContent.includes('推薦'))
runQuery('有哪些人工智慧專案？')
assert(cur.length>0&&cur.every(x=>x.kind==='项目'&&fields(x).includes('人工智能')))
`,{console,document,assert,URL,URLSearchParams,location:{protocol:'file:'},NodeFilter:{},MutationObserver:class{observe(){}}},{displayErrors:false})
