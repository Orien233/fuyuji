const fs=require('fs'),assert=require('node:assert/strict'),cp=require('node:child_process')
global.importScripts=global.postMessage=()=>{}
const current=['common.js','stories.js','society.js','sim.js'].map(k=>fs.readFileSync(k,'utf8')).join('\n')
const old=(v,k)=>cp.execFileSync('git',['show',v+':'+k],{encoding:'utf8'})
for(const tag of ['v5.1','v5.2','v6.0','v6.1','v6.2','v6.3']){
 const html=tag==='v5.1'?old(tag,'index.html'):''
 const code=html?html.split('<script id="common">')[1].split('</script>')[0]+'\n'+html.split('<script id="sim" type="text/plain">')[1].split('</script>')[0]:
 (['v6.2','v6.3'].includes(tag)?['common.js','stories.js','society.js','sim.js']:['common.js','sim.js']).map(k=>old(tag,k)).join('\n')
 const [world,map]=new Function(code+'\ninit(13,null,true);advance(48*D);return [JSON.stringify(s),m.z]')()
 new Function('assert','world','map',current+'\n'+`
  init(13,JSON.parse(world));assert.deepEqual(m.z,map)
  advance(120*D);assert(total5()>0)
  for(let t of s.towns.filter(t=>t.pop&&t.city)){
   assert(t.city.voices.every(Number.isFinite))
   assert(Number.isFinite(t.city.need+t.unrest+t.city.rent))
  }
 `)(assert,world,map)
 console.log(tag,'migrated')
}
new Function('assert',current+'\n('+verify.toString()+')()')(assert)
function verify(){
 init(813,null,true);advance(12*D)
 assert.equal(tales.length,120)
 const ids=new Set(),texts=new Set()
 for(const b of tales){
  assert(!ids.has(b.id));ids.add(b.id)
  assert.equal(b.nodes.length,5)
  for(let [,body] of b.nodes){assert(!texts.has(body));texts.add(body)}
  assert(taleIndex[b.min].includes(b))
 }
 let t=s.towns[0],n=nation(t),o=nation(s.towns[1])
 const seedState=JSON.stringify(s)
 for(const path of [1,2]){
  init(813,JSON.parse(seedState));t=s.towns[0]
  t.city.thread={id:'1-0',actor:0,step:0};t.city.next=0
  chronicle(t)
  s.t+=12*D;t.city.thread.path=path;t.city.thread.step=2
  chronicle(t);assert(!t.city.thread)
  assert(s.archive.at(-1).txt.includes(tales.find(x=>x.id==='1-0').nodes[path+2][0]))
 }
 n=nation(t);o=nation(s.towns[1])
 const total=total5(),cash=n.cash+o.cash
 reunite(n,o)
 assert.equal(total,total5());assert.equal(t.country,s.towns[1].country)
 assert.equal(cash,n.cash+o.cash)
 console.log('catalog, outcomes and unification passed')
}
