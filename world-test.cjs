// Offline invariants and trade regressions. Run with node world-test.cjs.
const fs=require('fs'), assert=require('node:assert/strict')
global.importScripts=global.postMessage=()=>{}
const code=['common.js','atlas.js','knowledge.js','stories.js','society.js','sim.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')
new Function('assert',code+'\n('+check.toString()+')()')(assert)
// Compare the released numeric prefix with the candidate.
const cp=require('node:child_process')
const parse=s=>new Function(s+'\nreturn atlas7')()
const rows=parse(fs.readFileSync('atlas.js','utf8'))
for(const tag of ['v6.7','v6.8','v6.9']){
 if(cp.spawnSync('git',['rev-parse','--verify','--quiet',tag]).status)continue
 const old=parse(cp.execFileSync('git',['show',tag+':atlas.js'],{encoding:'utf8'}))
 if(old.length<=rows.length)assert.deepEqual(rows.slice(0,old.length),old)
}
function check(){
 const counts=[names7.size,goods7.size]
 assert([[2500,400],[5000,1000],[7500,1500],[10000,2000]].some(pair=>String(pair)===String(counts)))
 assert.equal(new Set(order7).size,graph7.length)
 const edges=[0,0,0,0],seen=new Set()
 for(const i of order7){
  const n=graph7[i]
  assert(n.shape<9&&n.id===i)
  for(const j of [...n.need,...n.any]){
   assert(seen.has(j)&&graph7[j].next.includes(i))
   edges[(graph7[j].shape>=0?2:0)+(n.shape>=0?1:0)]++
  }
  seen.add(i)
 }
 assert(edges.every(n=>n>0))
 assert.throws(()=>validate7([{name:'a',need:[1],any:[]},{name:'b',need:[],any:[0]}]),/Cycle/)
 assert.throws(()=>validate7([{name:'a',need:[1],any:[]}]),/Missing/)
 init(45,null,true)
 const [a,b]=s.towns,plane=goods7.get('动力飞机'),g=names7.get('万有引力')
 const depend=new Set(),trace=i=>{if(depend.has(i))return;depend.add(i);graph7[i].need.forEach(trace)}
 trace(plane);assert(depend.has(g))
 assert(!ready7(a,plane)&&!invent7(a,plane))
 for(const t of [a,b]){t.grid=1;for(const name of ['木材','零件','木板','电力'])gain(t,name,999)}
 for(const key of ['lv','arts','craft','nx'])a[key].fill(16)
 a.arts[3]=6
 assert(!learn7(a,names7.get('飞行动力学')))
 a.arts[3]=16
 for(const id of featured7){
  const n=graph7[id]
  if(n.shape<0){assert(learn7(a,id),n.name);continue}
  assert(invent7(a,id),n.name)
  assert(!condition7(a,id)&&!invent7(a,id))
  s.t+=D;assert(invent7(a,id)&&condition7(a,id),n.name)
 }
 b.airport=true;nation(b).cash=10;s.t=120*D
 trade7(a,b,{war:0});assert(!known7(b,plane))
 trade7(a,b,{war:null});assert(condition7(b,plane))
 assert.equal(b.study7.lots[plane].from,a.id)
 assert(!known7(b,g)&&!invent7(b,plane))
 b.grid=0;assert(!condition7(b,plane))
 b.grid=1;b.study7.lots[plane].life=0;assert(!condition7(b,plane))
 // Topological walk with plentiful material checks every study and prototype gate.
 for(const name of ['木材','零件','木板','电力'])gain(a,name,10000)
 for(const id of order7){
  const n=graph7[id]
  if(n.mode==='site')a.study7.sites[n.plan]=1
  if(n.mode==='stock')gain(a,n.name,10)
  if(known7(a,id))continue
  assert(ready7(a,id),n.name+' missing: '+n.need.filter(i=>!known7(a,i)).map(i=>graph7[i].name))
  if(n.mode==='study')assert(learn7(a,id),n.name)
  if(n.mode==='make'){
   assert(invent7(a,id),n.name)
   s.t+=D;assert(invent7(a,id)&&condition7(a,id),n.name)
  }
  assert(known7(a,id),n.name)
 }
 console.log({counts,edges,flight:depend.size,preModern:graph7.filter(n=>n.shape<0&&n.era<4).length})
}
